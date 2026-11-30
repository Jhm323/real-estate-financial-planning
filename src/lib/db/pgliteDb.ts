import { PGlite, type Transaction } from "@electric-sql/pglite";
import type { Db } from "./sql";

function wrap(pg: PGlite | Transaction, end: () => Promise<void>): Db {
  const db: Db = {
    query: async (text, params = []) => (await pg.query(text, params)).rows as never[],
    transaction: (fn) => ("transaction" in pg ? pg.transaction((tx) => fn(wrap(tx, end))) : fn(db)),
    exec: async (text) => {
      await pg.exec(text);
    },
    end,
  };
  return db;
}

/** In-memory Postgres for tests. */
export function createPgliteDb(): Db {
  const pg = new PGlite();
  return wrap(pg, () => pg.close());
}
