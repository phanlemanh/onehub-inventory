// Row mot-lan-luu-mot-dong in the database: migration 089 while people are saving calls. It waits a short time for the table
// and then gives up whole, so nobody queues behind it for long; and its limit is its own, not the next file's.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { migrate, scratchDb, type ScratchDb } from "./helpers";

const DIR = join(process.cwd(), "db/migrations");
const FILE = readdirSync(DIR).find((f) => f.startsWith("089_"))!;
const SQL = readFileSync(join(DIR, FILE), "utf8");

const open: ScratchDb[] = [];
let before: ScratchDb;
let after: ScratchDb;
beforeAll(async () => {
  before = await scratchDb(`nang_cho_${process.pid}`, undefined, { prefix: "mot_lan", upTo: 88 });
  open.push(before);
  after = await scratchDb(`nang_gioi_han_${process.pid}`, undefined, {
    prefix: "mot_lan",
    upTo: 88,
  });
  open.push(after);
}, 180_000);
afterAll(async () => {
  for (const db of open) await db.drop();
});

/** What 089 leaves in the table, and whether the ledger holds it. */
async function traces(db: ScratchDb) {
  const names = async (sql: string, values: string[] = []) =>
    (await db.owner.query<{ name: string }>(sql, values)).rows.map((r) => r.name);
  return {
    columns: await names(
      `select column_name as name from information_schema.columns
        where table_name = 'owner_calls' and column_name in ('request_key', 'left_version') order by 1`,
    ),
    index: await names(
      "select indexname as name from pg_indexes where indexname = 'owner_calls_one_press'",
    ),
    ledger: await names("select name from public.schema_migrations where name = $1", [FILE]),
  };
}
const NOTHING = { columns: [], index: [], ledger: [] };
const ALL = {
  columns: ["left_version", "request_key"],
  index: ["owner_calls_one_press"],
  ledger: [FILE],
};

describe("migration 089 while the table is in use", () => {
  it("held longer than its limit: stops, says so, leaves nothing; run again it is done", async () => {
    expect(await traces(before)).toEqual(NOTHING);
    const busy = new pg.Client({ connectionString: before.url });
    // Let go by the server itself after a while: with no limit in 089 the case goes red instead of waiting for ever.
    busy.on("error", () => {});
    await busy.connect();
    try {
      await busy.query("set idle_in_transaction_session_timeout = '15s'");
      await busy.query("begin");
      await busy.query("select count(*) from owner_calls");
      const from = Date.now();
      let said = "";
      try {
        migrate(before.name, 89);
      } catch (error) {
        said = String((error as { stderr?: Buffer }).stderr);
      }
      const waited = Date.now() - from;
      expect(said, "089 did not give up the wait").toContain("lock timeout");
      expect(said).toContain(FILE);
      expect(waited, "gave up before its limit").toBeGreaterThanOrEqual(5_000);
      expect(waited, "kept people waiting behind it").toBeLessThan(20_000);
      expect(await traces(before), "a stopped 089 left something behind").toEqual(NOTHING);
    } finally {
      await busy.query("rollback").catch(() => {});
      await busy.end().catch(() => {});
    }
    migrate(before.name, 89);
    expect(await traces(before)).toEqual(ALL);
  });

  it("its limit ends with its transaction: the same connection has the one it had", async () => {
    const limit = async () =>
      (await after.owner.query<{ lock_timeout: string }>("show lock_timeout")).rows[0]!
        .lock_timeout;
    const was = await limit();
    expect(was).not.toBe("5s");
    for (const [own, end] of [
      [was, "rollback"],
      ["7s", "commit"],
    ] as const) {
      await after.owner.query("select set_config('lock_timeout', $1, false)", [own]);
      await after.owner.query("begin");
      await after.owner.query(SQL);
      expect(await limit(), "089 sets no limit").toBe("5s");
      await after.owner.query(end);
      expect(await limit(), `the limit of 089 outlived it, after ${end}`).toBe(own);
    }
    expect((await traces(after)).columns).toEqual(ALL.columns);
  });
});
