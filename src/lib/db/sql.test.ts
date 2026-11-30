import { describe, expect, it } from "vitest";
import { makeTestDb } from "./testDb";
import { migrate } from "./migrations";

describe("test database", () => {
  it("migrates once and rolls back failed transactions", async () => {
    const db = await makeTestDb();
    expect(await migrate(db)).toBe(0);

    await expect(
      db.transaction(async (tx) => {
        await tx.query("INSERT INTO settings (key, value) VALUES ($1, $2::text::jsonb)", ["k", "1"]);
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
    expect(await db.query("SELECT * FROM settings")).toEqual([]);
  });
});
