import type BetterSqlite3 from "better-sqlite3";
import type { Db, SqlParam } from "@/lib/db/sql";

type Row = Record<string, unknown>;

interface TableCopy {
  table: string;
  columns: string[];
  /** Postgres casts for columns that changed type (text JSON → jsonb). */
  casts?: Record<string, string>;
  /** SQLite stored booleans as 0/1. */
  booleans?: string[];
  /** Identity column to move past the copied ids. */
  identity?: string;
}

// Parents before children, so foreign keys are satisfied.
const TABLES: TableCopy[] = [
  {
    table: "listings",
    columns: [
      "address_key", "address", "city", "state", "zip", "price", "beds", "baths", "sqft", "hoa_monthly",
      "status", "urls", "photo_url", "sources", "price_history", "first_seen_at", "last_seen_at",
    ],
    casts: { urls: "text::jsonb", sources: "text::jsonb", price_history: "text::jsonb" },
  },
  { table: "sightings", columns: ["source", "source_ref", "address_key", "seen_at", "payload"], casts: { payload: "text::jsonb" } },
  { table: "settings", columns: ["key", "value"], casts: { value: "text::jsonb" } },
  { table: "income_sources", columns: ["id", "name", "projected_monthly", "actual_monthly", "notes"], identity: "id" },
  {
    table: "budget_items",
    columns: ["id", "group_name", "name", "amount", "every_count", "every_unit", "bucket", "is_housing", "notes"],
    booleans: ["is_housing"],
    identity: "id",
  },
  { table: "listing_notes", columns: ["address_key", "favorite", "note", "updated_at"], booleans: ["favorite"] },
  { table: "listing_locations", columns: ["address_key", "status", "lat", "lng", "checked_at"] },
];

const tableExists = (sqlite: BetterSqlite3.Database, table: string) =>
  Boolean(sqlite.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(table));

function toParams(row: Row, spec: TableCopy): SqlParam[] {
  return spec.columns.map((column) => {
    const value = row[column] ?? null;
    if (spec.booleans?.includes(column)) return value === 1 || value === true;
    return value as SqlParam;
  });
}

function insertSql(spec: TableCopy): string {
  const placeholders = spec.columns.map((column, index) => {
    const cast = spec.casts?.[column];
    return `$${index + 1}${cast ? `::${cast}` : ""}`;
  });
  return `INSERT INTO ${spec.table} (${spec.columns.join(", ")}) VALUES (${placeholders.join(", ")})`;
}

export type CopyCounts = Record<string, number>;

/**
 * Copies every table from the old local SQLite file into Postgres in one
 * transaction: either everything lands or nothing does. Refuses to run into a
 * database that already has listings or a budget, so it can't double up.
 */
export async function copyFromSqlite(sqlite: BetterSqlite3.Database, db: Db): Promise<CopyCounts> {
  const [{ count }] = await db.query<{ count: number }>(
    "SELECT ((SELECT count(*) FROM listings) + (SELECT count(*) FROM income_sources) + (SELECT count(*) FROM budget_items))::int AS count",
  );
  if (count > 0) throw new Error("Supabase already has data, so nothing was copied (to avoid duplicates).");

  return db.transaction(async (tx) => {
    const counts: CopyCounts = {};
    for (const spec of TABLES) {
      // Older local databases may predate some tables (e.g. map locations).
      const rows = tableExists(sqlite, spec.table) ? (sqlite.prepare(`SELECT * FROM ${spec.table}`).all() as Row[]) : [];
      const sql = insertSql(spec);
      for (const row of rows) await tx.query(sql, toParams(row, spec));
      if (spec.identity) {
        await tx.query(
          `SELECT setval(pg_get_serial_sequence('${spec.table}', '${spec.identity}'),
                         coalesce((SELECT max(${spec.identity}) FROM ${spec.table}), 0) + 1, false)`,
        );
      }
      counts[spec.table] = rows.length;
    }
    return counts;
  });
}
