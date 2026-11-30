export type SqlParam = string | number | boolean | null;

/**
 * The one database interface the app uses. Real Postgres (Supabase) at runtime,
 * in-memory PGlite in tests; repositories never know which.
 */
export interface Db {
  query<T = Record<string, unknown>>(text: string, params?: SqlParam[]): Promise<T[]>;
  /** Runs `fn` in a transaction. Already inside one, it just runs `fn`. */
  transaction<T>(fn: (tx: Db) => Promise<T>): Promise<T>;
  /** Several statements at once, without parameters. Used for migrations. */
  exec(text: string): Promise<void>;
  end(): Promise<void>;
}

/** Wraps a value for a `$n::text::jsonb` parameter. */
export const json = (value: unknown): string => JSON.stringify(value);
