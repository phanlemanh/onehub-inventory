// Row NQ-C (don-mot-khoi-mot-kieu, AC-6, E5) in the database: a call whose answer was lost is pressed again with the
// very same request. A result that changes the listing is refused the second time and leaves nothing; a call only noted
// is kept twice, which is why the screen says to look first. Sample data only: [Tên].
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { ListingStandardStatus, OwnerCallOutcome } from "@/generated/ontology";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { withCompany } from "@/modules/identity/with-company";
import { OUTCOMES_BY_STATUS, RECORD_ONLY_OUTCOMES } from "@/modules/listings";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import type { ListingChange } from "@/modules/listings/save-door";

import { dropWorld, world, type World } from "./bang-quyen-world";
import { cookie, doorOf, offer, send } from "./can-cu-tra-gia-world";

vi.mock("server-only", () => ({}));

const URL_OF = (id: string) => `http://127.0.0.1:3489/api/v1/listings/${id}`;
const units = sampleCatalog().units;
let nextUnit = 0;
let w: World;
beforeAll(async () => {
  w = await world(`dmk_goi_${process.pid}`);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

/** A listing in `status`, version 1, with all it needs to go on sale. */
async function listing(status: ListingStandardStatus): Promise<string> {
  const id = await offer(w, units[nextUnit++]!.upi, { status });
  await w.db.owner.query(
    `update listings set legal_status = 'Sổ hồng', furnished = 'Furnished', occupant_type = 'Owner' where id = $1`,
    [id],
  );
  return id;
}

/** The same request, version 1, sent as the listing's keeper. */
async function press(id: string, change: ListingChange): Promise<number> {
  const h = createListingsHandlers({ door: doorOf(w), withCompany });
  const body = { version: 1, change };
  return (await h.change(send(URL_OF(id), "PATCH", body, await cookie(w, "LA")), id)).status;
}

/** Everything a second save could write: the listing, its history, its calls. */
async function kept(id: string) {
  const read = async (sql: string) => (await w.db.owner.query(sql, [id])).rows as { r: unknown }[];
  return {
    row: (await read("select row_to_json(l) as r from listings l where id = $1"))[0]!.r as {
      version: number;
    },
    events: await read(
      "select row_to_json(e) as r from listing_events e where listing_id = $1 order by seq",
    ),
    calls: await read(
      "select row_to_json(c) as r from owner_calls c where listing_id = $1 order by c.id",
    ),
  };
}

/** What an outcome carries besides itself. */
const PART: Partial<Record<OwnerCallOutcome, object>> = {
  PriceLowered: { listPrice: 3_900_000_000 },
  SoldHere: { closePrice: 3_850_000_000, closeDate: "2026-12-18" },
};
// Every outcome of every status, from the rule itself: a new outcome is asked here without anyone adding it.
const CALLS = (Object.keys(OUTCOMES_BY_STATUS) as ListingStandardStatus[]).flatMap((status) =>
  OUTCOMES_BY_STATUS[status].map((outcome) => ({ status, outcome })),
);
const call = (outcome: OwnerCallOutcome): ListingChange =>
  ({ field: "call", outcome, ...PART[outcome] }) as ListingChange;

/** Pressed twice: the first is kept and moves the version, the second is refused and writes nothing. */
async function refusedTwice(status: ListingStandardStatus, change: ListingChange) {
  const id = await listing(status);
  expect(await press(id, change)).toBe(200);
  const first = await kept(id);
  expect(first.row.version, "the first save left the version as it was").toBe(2);
  expect(await press(id, change), "the same result was kept twice").toBe(409);
  expect(await kept(id), "a refused second save wrote something").toEqual(first);
  return first;
}

describe("the same result pressed again after a lost answer", () => {
  const moves = CALLS.filter((c) => !RECORD_ONLY_OUTCOMES.has(c.outcome));
  const notes = CALLS.filter((c) => RECORD_ONLY_OUTCOMES.has(c.outcome));
  it("asks every outcome: 16 change the listing, 15 are only noted", () =>
    expect([moves.length, notes.length]).toEqual([16, 15]));

  it.each(moves)("$status · $outcome: the second is refused, one call kept", async (c) => {
    expect((await refusedTwice(c.status, call(c.outcome))).calls).toHaveLength(1);
  });

  // Today's queue saves the change itself, not a call.
  it.each<[string, ListingChange]>([
    ["price kept", { field: "ownerConfirmed" }],
    ["price lowered", { field: "listPrice", listPrice: 3_900_000_000 }],
    ["deposited", { field: "standardStatus", standardStatus: "Pending" }],
    [
      "sold here",
      {
        field: "standardStatus",
        standardStatus: "Closed",
        closePrice: 3_850_000_000,
        closeDate: "2026-12-18",
      },
    ],
    [
      "sold elsewhere",
      { field: "standardStatus", standardStatus: "Withdrawn", withdrawnReason: "sold_elsewhere" },
    ],
  ])("Today's queue · %s: the second is refused", async (_, change) => {
    await refusedTwice("Active", change);
  });

  it.each(notes)("$status · $outcome, only noted: the server keeps both", async (c) => {
    const id = await listing(c.status);
    expect(await press(id, call(c.outcome))).toBe(200);
    expect(await press(id, call(c.outcome))).toBe(200);
    const after = await kept(id);
    expect(after.row.version).toBe(1);
    expect(after.calls).toHaveLength(2);
  });
});
