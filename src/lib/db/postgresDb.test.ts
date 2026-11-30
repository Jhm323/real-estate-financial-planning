import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { migrate } from "./migrations";
import { createPostgresDb } from "./postgresDb";
import { getSectionOrder, saveSectionOrder } from "./settingsRepo";
import { listListings, recordSighting } from "./listingsRepo";
import type { Db } from "./sql";

// Same driver as production (pg over TCP), talking to an in-memory Postgres.
// Catches driver behaviour the direct PGlite adapter can't, like how parameters are typed.
const PORT = 55432;
let server: PGLiteSocketServer;
let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = new PGlite();
  // Several connections, like the real pool opens; the server queues their queries.
  server = new PGLiteSocketServer({ db: pg, port: PORT, host: "127.0.0.1", maxConnections: 10 });
  await server.start();
  db = createPostgresDb(`postgres://postgres@127.0.0.1:${PORT}/postgres`);
  await migrate(db);
});

afterAll(async () => {
  await db.end();
  await server.stop();
  await pg.close();
});

describe("pg adapter", () => {
  it("stores jsonb as structured data, not as a JSON string", async () => {
    await recordSighting(db, {
      source: "redfin",
      sourceRef: "m1",
      seenAt: "2026-11-01T00:00:00Z",
      address: "1 Elm St",
      zip: "28146",
      price: 300_000,
      url: "https://x.example/1",
    });
    const [types] = await db.query<Record<string, string>>(
      "SELECT jsonb_typeof(urls) AS urls, jsonb_typeof(sources) AS sources, jsonb_typeof(price_history) AS history FROM listings",
    );
    expect(types).toEqual({ urls: "array", sources: "array", history: "array" });
    expect((await listListings(db))[0].urls).toEqual(["https://x.example/1"]);
  });

  it("round-trips settings", async () => {
    await saveSectionOrder(db, ["mortgage", "overview", "buckets", "income", "bills", "spending", "deductions", "goals"]);
    expect((await getSectionOrder(db))[0]).toBe("mortgage");
    const [row] = await db.query<{ kind: string }>("SELECT jsonb_typeof(value) AS kind FROM settings");
    expect(row.kind).toBe("array");
  });

  it("answers more parallel queries than the pool has connections", async () => {
    const results = await Promise.all(Array.from({ length: 12 }, (_, i) => db.query<{ n: number }>("SELECT $1::int AS n", [i])));
    expect(results.map(([row]) => row.n)).toEqual(Array.from({ length: 12 }, (_, i) => i));
  });

  it("rolls back a failed transaction", async () => {
    await db.query("DELETE FROM settings");
    await expect(
      db.transaction(async (tx) => {
        await tx.query("INSERT INTO settings (key, value) VALUES ('k', '1')");
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
    expect(await db.query("SELECT key FROM settings")).toEqual([]);
  });
});
