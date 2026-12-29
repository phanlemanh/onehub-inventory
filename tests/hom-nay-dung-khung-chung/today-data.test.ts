// Row hom-nay-dung-khung-chung, the rules behind the screen: a unit reads the same on Today as on the inventory, the page of Today
// carries only the units it can open, and a saved call says which row the person goes on with.
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import type { TodayItem, TodayQueue, TodayReminder } from "@/modules/listings";
import { afterCall, rowAfter } from "@/modules/workspace/ui/today-state";

import { withFees } from "../../src/app/(app)/inventory-fees";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { recordsOf, rowsOf } from "../../src/app/(app)/inventory-view";
import { noActivateOf } from "../../src/app/(app)/record-words";
import { listedOn, listUnits, unitsOf } from "../../src/app/(app)/list-units";

const UNREAD = { kind: "unreadable" };
const PERSON = { roles: ["ListAgent"], userId: "agent-a", company: { id: "co-a" } };
const source = vi.hoisted(() => ({ read: async (): Promise<unknown> => null }));
const server = vi.hoisted(() => ({ fees: vi.fn(), sent: vi.fn(), session: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("../../src/modules/company-config/server", () => ({ myFeeSchedule: server.fees }));
vi.mock("../../src/modules/identity/server", () => ({ currentSession: server.session }));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: server.sent }));
vi.mock("../../src/app/(app)/inventory-source", () => ({ inventorySource: () => source.read() }));

const NOW = new Date("2026-12-28T03:00:00Z");
const TODAY = "2026-12-28";
const DATA = sampleInventoryData();
const RECORDS = recordsOf(DATA, NOW);
/** A unit with an earlier listing, whose record turns to it, and one without. */
const AGAIN = DATA.current.find((l) => (RECORDS[l.id]?.listings.length ?? 0) > 1)!;
const ONCE = DATA.current.find((l) => RECORDS[l.id]?.listings.length === 1)!;
const GIVEN = {
  overrides: {},
  fees: null,
  sent: [],
  activate: "own" as const,
  live: true,
  now: NOW,
  owner: "agent-a co-a",
  viewer: "agent-a",
};
const its = (...ids: string[]) => DATA.current.filter((l) => ids.includes(l.id));

beforeEach(() => {
  source.read = async () => ({ kind: "ready", data: DATA, live: true });
  server.fees.mockReset().mockResolvedValue(null);
  server.sent.mockReset().mockImplementation(async (ids: readonly string[]) => ids.slice(0, 1));
  server.session.mockReset().mockResolvedValue(PERSON);
});

describe("the units Today can open", () => {
  it("read as the inventory reads them: the same row, the same record with every listing of the unit", () => {
    const units = unitsOf(DATA, its(AGAIN.id, ONCE.id), GIVEN);
    const rows = withFees(rowsOf(DATA), DATA.current, null, undefined);
    expect(units.rows).toEqual(rows.filter((row) => row.id === AGAIN.id || row.id === ONCE.id));
    expect(units.fullRecord.records).toEqual({
      [AGAIN.id]: RECORDS[AGAIN.id],
      [ONCE.id]: RECORDS[ONCE.id],
    });
    expect(units.listings.map((l) => l.id).toSorted()).toEqual([AGAIN.id, ONCE.id].toSorted());
  });

  it("carry nothing of another unit of the company to the page", () => {
    const units = unitsOf(DATA, its(AGAIN.id), GIVEN);
    const sent = JSON.stringify(units);
    const own = new Set(RECORDS[AGAIN.id]!.listings.map((l) => l.id));
    const others = [...DATA.current, ...DATA.earlier].filter((l) => !own.has(l.id));
    expect(others.length).toBeGreaterThan(5);
    const carried = others.filter((l) => sent.includes(`"${l.id}"`)).map((l) => l.id);
    expect(carried, "trang mang hồ sơ của căn khác").toEqual([]);
  });

  it("are those of both frames and the one the address names, which may have left the list", () => {
    const queue: TodayQueue = {
      held: 1,
      due: 1,
      items: [item("a")],
      reminders: { kept: 1, asked: 0, items: [reminder("b")] },
    };
    expect(ids(listedOn(queue).map((l) => ({ listing: l })))).toEqual(["a", "b"]);
    const opened = (named?: string) =>
      unitsOf(DATA, its(ONCE.id), { ...GIVEN, named })
        .rows.map((row) => row.id)
        .toSorted();
    expect(opened()).toEqual([ONCE.id]);
    expect(opened(ONCE.id)).toEqual([ONCE.id]);
    expect(opened(AGAIN.id)).toEqual([AGAIN.id, ONCE.id].toSorted());
    // A name the company has no unit of opens nothing.
    expect(unitsOf(DATA, [], { ...GIVEN, named: "khong-co" })).toMatchObject({
      rows: [],
      listings: [],
    });
  });

  it("say when the one the address names can no longer be read, and only then", () => {
    const read = (named?: string) => unitsOf(DATA, its(ONCE.id), { ...GIVEN, named });
    expect(read("khong-co").gone).toBe("khong-co");
    expect(read(ONCE.id)).not.toHaveProperty("gone");
    expect(read()).not.toHaveProperty("gone");
    // An earlier listing of a unit is no row of its own, and is still in that unit's record.
    const earlier = DATA.earlier.find((l) =>
      RECORDS[AGAIN.id]!.listings.some((x) => x.id === l.id),
    )!;
    expect(read(earlier.id)).not.toHaveProperty("gone");
  });

  it("are read with who reads them, their fees and what was sent of them", async () => {
    const units = await listUnits(its(ONCE.id), AGAIN.id, {}, null);
    expect(Object.keys(units.fullRecord.records).toSorted()).toEqual(
      [AGAIN.id, ONCE.id].toSorted(),
    );
    expect(units.fullRecord.sent).toHaveLength(1);
    expect(units).toMatchObject({ live: true, owner: "agent-a co-a" });
  });

  it("the one the reading lacks opens on what the list holds of it, and says that its record was not read", () => {
    const { buildingName, listPrice } = ONCE;
    const joined = {
      ...listing("moi", { buildingName, listPrice, unitNumber: "M-01" }),
      version: 6,
    };
    const units = unitsOf(DATA, [...its(ONCE.id), joined], GIVEN);
    expect(units.rows.find((row) => row.id === "moi")).toMatchObject({
      "Listing.unitNumber": "M-01",
      "Listing.buildingName": buildingName,
      "Listing.standardStatus": "Active",
      "Listing.listPrice": listPrice,
    });
    const record = units.fullRecord.records["moi"]!;
    expect(record.unread, "không nói là chưa đọc được hồ sơ").toBe(true);
    expect(record.listings).toMatchObject([{ id: "moi", version: 6, listPrice }]);
    expect(units.fullRecord.keepers).toMatchObject({ moi: { kind: "viewer" } });
    expect(units.fullRecord.records[ONCE.id]).toEqual(RECORDS[ONCE.id]);
    expect(unitsOf(DATA, [joined], { ...GIVEN, named: "moi" })).not.toHaveProperty("gone");
  });

  it("where the inventory cannot be read, each of the list says so, and nothing more is asked of the server", async () => {
    source.read = async () => UNREAD;
    const units = await listUnits(its(ONCE.id, AGAIN.id), "khong-co", {}, null);
    expect(units.rows).toHaveLength(2);
    expect(Object.values(units.fullRecord.records).map((record) => record.unread)).toEqual([
      true,
      true,
    ]);
    // It did not tell whether the one in the address is still there.
    expect(units).not.toHaveProperty("gone");
    expect(units.live).toBe(true);
    expect([server.fees.mock.calls, server.sent.mock.calls]).toEqual([[], []]);
    server.session.mockResolvedValue(null);
    expect((await listUnits(its(ONCE.id), undefined, {}, null)).owner).toBe("");
  });

  it.each([
    { scope: "company" as const, held: [] },
    { scope: "own" as const, held: ["other"] },
    { scope: null, held: ["mine", "other", "none"] },
  ])("may not be moved to Active under the scope $scope: $held", ({ scope, held }) => {
    const current = ["mine", "other", "none"].map((id) => ({ id })) as Listing[];
    const keepers = { mine: { kind: "viewer" }, other: { kind: "other", name: "[Tên]" } };
    expect(noActivateOf({ current, keepers } as never, scope)).toEqual(held);
  });
});

const listing = (id: string, extra: Partial<Listing> = {}) =>
  ({
    id,
    companyId: "co-a",
    standardStatus: "Active",
    listPrice: 3_000_000_000,
    listAgentKey: "agent-a",
    version: 1,
    ...extra,
  }) as Listing;
function item(id: string): TodayItem {
  return { listing: listing(id), heldDays: null, reason: "never-confirmed", revealedAt: null };
}
function reminder(id: string): TodayReminder {
  const kept = listing(id, { standardStatus: "Hold" });
  return { listing: kept, status: "Hold", days: 40, revealedAt: null };
}
const queue = (items: string[], waiting: string[] = []): TodayQueue => ({
  held: items.length,
  due: items.length,
  items: items.map(item),
  reminders: { kept: waiting.length, asked: 0, items: waiting.map(reminder) },
});
const ids = (items: readonly { listing: Listing }[] | undefined) =>
  (items ?? []).map((i) => i.listing.id);

describe("the list once a call is saved", () => {
  const confirmed = (id: string) => listing(id, { version: 2, lastConfirmedAt: NOW.toISOString() });

  it("a unit whose price was confirmed leaves «Gọi chỉnh giá»; one nobody answered for stays, in its place", () => {
    const before = queue(["a", "b", "c"]);
    const kept = afterCall(before, { listing: confirmed("b"), outcome: "PriceKept" }, TODAY);
    expect(ids(kept.items)).toEqual(["a", "c"]);
    expect([kept.held, kept.due]).toEqual([3, 2]);
    const missed = afterCall(before, { listing: listing("b"), outcome: "NoAnswer" }, TODAY);
    expect(ids(missed.items)).toEqual(["a", "b", "c"]);
    expect([missed.held, missed.due]).toEqual([3, 3]);
  });

  it("a unit someone answered for leaves «Hỏi lại» and counts as asked; one nobody answered for stays", () => {
    const before = queue([], ["w", "x"]);
    const held = listing("w", { standardStatus: "Hold" });
    const answered = afterCall(before, { listing: held, outcome: "StillPaused" }, TODAY);
    expect(ids(answered.reminders?.items)).toEqual(["x"]);
    expect([answered.reminders?.kept, answered.reminders?.asked]).toEqual([2, 1]);
    const missed = afterCall(before, { listing: held, outcome: "NoAnswer" }, TODAY);
    expect(ids(missed.reminders?.items)).toEqual(["w", "x"]);
    expect([missed.reminders?.kept, missed.reminders?.asked]).toEqual([2, 0]);
  });
});

describe("the row the person goes on with", () => {
  const asRead = (items: readonly (TodayItem | TodayReminder)[]) => items;
  it.each([
    {
      what: "its own while it stays",
      before: queue(["a", "b"]),
      after: queue(["a", "b"]),
      id: "b",
      next: "b",
    },
    {
      what: "the one that took its place",
      before: queue(["a", "b", "c"]),
      after: queue(["a", "c"]),
      id: "b",
      next: "c",
    },
    {
      what: "the one now last",
      before: queue(["a", "b"]),
      after: queue(["a"]),
      id: "b",
      next: "a",
    },
    {
      what: "the first of the other frame",
      before: queue(["a"], ["w", "x"]),
      after: queue([], ["w", "x"]),
      id: "a",
      next: "w",
    },
    {
      what: "the next of its own frame first",
      before: queue(["a"], ["w", "x"]),
      after: queue(["a"], ["x"]),
      id: "w",
      next: "x",
    },
    {
      what: "the list, after the last reminder",
      before: queue(["a"], ["w"]),
      after: queue(["a"]),
      id: "w",
      next: "a",
    },
    {
      what: "nobody, with nothing left to call",
      before: queue(["a"]),
      after: queue([]),
      id: "a",
      next: null,
    },
  ])("is $what", ({ before, after, id, next }) => {
    expect(rowAfter(before, after, id, asRead)).toBe(next);
  });

  it("follows the order the screen draws, not the one the list was read in", () => {
    const upside = (items: readonly (TodayItem | TodayReminder)[]) => items.toReversed();
    expect(rowAfter(queue(["a", "b", "c"]), queue(["a", "c"]), "b", upside)).toBe("a");
  });
});
