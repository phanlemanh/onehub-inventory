// doc-moc-nhac-nhanh-e10-cua (Hỏi-2, OOS-2 opened by the owner): Today's status read was rewritten as one LATERAL per
// listing so the planner keeps the per-listing event index after 063. The rewrite must return exactly the rows of the
// DISTINCT ON read it replaces, in the same order. The test catches the SQL that readReminderMarks really sends and runs
// it beside the old read on hard cases. Test data only.
import { afterAll, beforeAll, expect, it, vi } from "vitest";

import type { DbClient } from "@/modules/identity/server";
import { readReminderMarks } from "@/modules/listings/today-read";
import type { Listing } from "@/generated/ontology";

import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

/** The read before this row, kept as the reference the new one must match. */
const OLD = `
  select distinct on (listing_id, change -> 'standardStatus' ->> 'to')
         listing_id::text as id, change -> 'standardStatus' ->> 'to' as status, occurred_at as at
    from listing_events
   where listing_id = any($1::uuid[]) and kind = 'StatusChanged' and change ? 'standardStatus'
   order by listing_id, change -> 'standardStatus' ->> 'to', occurred_at desc, seq desc`;

type Row = [string, string | null, string];

let w: World;
let ids: string[] = [];

beforeAll(async () => {
  w = await world(`doc_trang_thai_${process.pid}`);
  const o = w.db.owner;
  const listing = async (company: string) =>
    (
      (
        await o.query(
          `insert into listings (id, company_id, standard_status, list_price, original_entry_timestamp)
           values (gen_random_uuid(), $1, 'Active', 3000000000, now()) returning id`,
          [company],
        )
      ).rows[0] as { id: string }
    ).id;
  const a = [await listing(w.A), await listing(w.A), await listing(w.A), await listing(w.A)];
  const b = await listing(w.B);
  const ev = (company: string, id: string, kind: string, change: string, at: string) =>
    o.query(
      `insert into listing_events (company_id, listing_id, kind, change, actor_user_id, actor_roles, occurred_at)
       values ($1, $2, $3, $4::jsonb, $5, array['ListAgent'], $6::timestamptz)`,
      [company, id, kind, change, w.id.LA, at],
    );
  const to = (from: string, t: string) => JSON.stringify({ standardStatus: { from, to: t } });
  // a0: three statuses, Pending twice (the latest wins).
  await ev(w.A, a[0]!, "StatusChanged", to("Active", "Pending"), "2026-01-01T00:00:00Z");
  await ev(w.A, a[0]!, "StatusChanged", to("Pending", "Hold"), "2026-02-01T00:00:00Z");
  await ev(w.A, a[0]!, "StatusChanged", to("Hold", "Pending"), "2026-03-01T00:00:00Z");
  // a1: two events at the same instant, seq breaks the tie.
  await ev(w.A, a[1]!, "StatusChanged", to("Active", "Pending"), "2026-04-01T00:00:00Z");
  await ev(w.A, a[1]!, "StatusChanged", to("Active", "Hold"), "2026-04-01T00:00:00Z");
  await ev(w.A, a[1]!, "StatusChanged", to("Hold", "Pending"), "2026-04-01T00:00:00Z");
  // a2: only other kinds, and a status change without standardStatus.
  await ev(
    w.A,
    a[2]!,
    "PriceChanged",
    JSON.stringify({ listPrice: { from: 1, to: 2 } }),
    "2026-05-01T00:00:00Z",
  );
  await ev(w.A, a[2]!, "StatusChanged", JSON.stringify({ note: "x" }), "2026-05-02T00:00:00Z");
  // a3: a status change whose target is missing.
  await ev(
    w.A,
    a[3]!,
    "StatusChanged",
    JSON.stringify({ standardStatus: { from: "Active" } }),
    "2026-06-01T00:00:00Z",
  );
  // b: another company's history, asked for by id.
  await ev(w.B, b, "StatusChanged", to("Active", "Hold"), "2026-07-01T00:00:00Z");
  ids = [...a, b, "00000000-0000-4000-8000-0000000000ff"];
}, 120_000);

afterAll(async () => {
  if (w) await dropWorld(w);
});

const rowsOf = (rows: unknown[]): Row[] =>
  (rows as { id: string; status: string | null; at: Date }[]).map((r) => [
    r.id,
    r.status,
    new Date(r.at).toISOString(),
  ]);

/** Runs readReminderMarks as LA in A, and returns the status-read SQL it sent with the rows that SQL gave. */
async function shipped(): Promise<{ sql: string; rows: Row[] }> {
  return asPerson(w, "LA", w.A, async (c) => {
    let caught: { sql: string; rows: Row[] } | undefined;
    const spy: DbClient = {
      release: () => c.release(),
      query: async (text, params) => {
        const result = await c.query(text, params);
        if (/from listing_events/.test(text)) caught = { sql: text, rows: rowsOf(result.rows) };
        return result;
      },
    };
    const listings = ids.map(
      (id) =>
        ({
          id,
          standardStatus: "Pending",
          originalEntryTimestamp: "2026-01-01T00:00:00Z",
        }) as unknown as Listing,
    );
    await readReminderMarks(spy, listings);
    if (!caught) throw new Error("doc-trang-thai: readReminderMarks did not read listing_events");
    return caught;
  });
}

it("doc-trang-thai: the status read of Today returns the rows of the old DISTINCT ON read, in order", async () => {
  const now = await shipped();
  const before = await asPerson(w, "LA", w.A, async (c) =>
    rowsOf((await c.query(OLD, [ids])).rows),
  );
  expect(before.length, "doc-trang-thai: the hard cases gave no rows").toBeGreaterThan(3);
  expect(now.sql, "doc-trang-thai: Today still sends the old read").not.toContain(
    "distinct on (listing_id,",
  );
  expect(now.rows, "doc-trang-thai: the status read differs from the old read").toEqual(before);
});
