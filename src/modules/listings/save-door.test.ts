// Row 4 (sua-tren-o) eval E7, door layer: the save door's four outcomes on the sample listings, the failure shapes of
// the real write path, and undo as a save like any other. Case names are the pinned messages.
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "../../generated/ontology";
import { writeFetch } from "../../lib/write-failure";
import {
  applyChange,
  failureOutcome,
  sampleSaveDoor,
  undoRecord,
  type ListingChange,
  type RecordChange,
} from "./index";

const AT = "2026-11-13T09:00:00.000Z";

const listing = (over: Partial<Listing> = {}): Listing => ({
  id: "4d415500-0001-4000-8000-000000000002",
  companyId: "4d415500-0000-4000-8000-000000000001",
  buildingName: "S1.01",
  unitNumber: "1101",
  standardStatus: "Active",
  listPrice: 2_710_000_000,
  version: 1,
  ...over,
});

describe("cong-luu", () => {
  it("cong-luu: saved — the price changes, the version moves on and the edit counts as confirmed", async () => {
    const door = sampleSaveDoor([listing()]);
    const out = await door.save({
      id: listing().id,
      version: 1,
      change: { field: "listPrice", listPrice: 2_800_000_000 },
      at: AT,
    });
    expect(out).toMatchObject({
      kind: "saved",
      listing: { listPrice: 2_800_000_000, version: 2, lastConfirmedAt: AT },
    });
    expect(door.current(listing().id)?.listPrice).toBe(2_800_000_000);
  });

  it("cong-luu: offline — nothing is written while the device has no network", async () => {
    const door = sampleSaveDoor([listing()], { online: () => false });
    const out = await door.save({
      id: listing().id,
      version: 1,
      change: { field: "listPrice", listPrice: 2_800_000_000 },
      at: AT,
    });
    expect(out).toEqual({ kind: "offline" });
    expect(door.current(listing().id)?.listPrice).toBe(2_710_000_000);
  });

  it("cong-luu: conflict — a save on an old version names the current listing and writes nothing", async () => {
    const door = sampleSaveDoor([listing({ version: 3, listPrice: 3_000_000_000 })]);
    const out = await door.save({
      id: listing().id,
      version: 1,
      change: { field: "listPrice", listPrice: 2_800_000_000 },
      at: AT,
    });
    expect(out).toMatchObject({
      kind: "conflict",
      current: { version: 3, listPrice: 3_000_000_000 },
    });
    expect(door.current(listing().id)?.listPrice).toBe(3_000_000_000);
  });

  it("cong-luu: conflict — a removed listing has no current", async () => {
    const door = sampleSaveDoor([]);
    const out = await door.save({
      id: listing().id,
      version: 1,
      change: { field: "listPrice", listPrice: 2_800_000_000 },
      at: AT,
    });
    expect(out).toEqual({ kind: "conflict" });
  });

  it("cong-luu: undo is a save back to the old value, on the new version", async () => {
    const door = sampleSaveDoor([listing()]);
    await door.save({
      id: listing().id,
      version: 1,
      change: { field: "listPrice", listPrice: 2_800_000_000 },
      at: AT,
    });
    const undo = await door.save({
      id: listing().id,
      version: 2,
      change: { field: "listPrice", listPrice: 2_710_000_000 },
      at: AT,
    });
    expect(undo).toMatchObject({
      kind: "saved",
      listing: { listPrice: 2_710_000_000, version: 3 },
    });
  });

  it("cong-luu: an undo after the device went offline is refused as offline, the new value stays", async () => {
    let online = true;
    const door = sampleSaveDoor([listing()], { online: () => online });
    await door.save({
      id: listing().id,
      version: 1,
      change: { field: "listPrice", listPrice: 2_800_000_000 },
      at: AT,
    });
    online = false;
    const undo = await door.save({
      id: listing().id,
      version: 2,
      change: { field: "listPrice", listPrice: 2_710_000_000 },
      at: AT,
    });
    expect(undo).toEqual({ kind: "offline" });
    expect(door.current(listing().id)?.listPrice).toBe(2_800_000_000);
  });
});

describe("cong-luu-luat", () => {
  it("cong-luu-luat: Closed needs the close price and date", () => {
    const out = applyChange(listing(), { field: "standardStatus", standardStatus: "Closed" }, AT);
    expect(out).toEqual({ ok: false, why: { rule: "needs", needs: ["closePrice", "closeDate"] } });
    const done = applyChange(
      listing(),
      {
        field: "standardStatus",
        standardStatus: "Closed",
        closePrice: 2_700_000_000,
        closeDate: "2026-11-13",
      },
      AT,
    );
    expect(done).toMatchObject({
      ok: true,
      listing: { standardStatus: "Closed", closePrice: 2_700_000_000, closeDate: "2026-11-13" },
    });
  });

  it("cong-luu-luat: a move outside the 12 is refused", () => {
    expect(
      applyChange(
        listing({ standardStatus: "Hold" }),
        { field: "standardStatus", standardStatus: "Pending" },
        AT,
      ),
    ).toEqual({ ok: false, why: { rule: "move", from: "Hold", to: "Pending" } });
  });

  it("cong-luu-luat: a Closed listing keeps its price and status", () => {
    const closed = listing({ standardStatus: "Closed" });
    expect(applyChange(closed, { field: "listPrice", listPrice: 3_000_000_000 }, AT)).toEqual({
      ok: false,
      why: { rule: "locked" },
    });
    expect(applyChange(closed, { field: "standardStatus", standardStatus: "Active" }, AT)).toEqual({
      ok: false,
      why: { rule: "locked" },
    });
  });

  it("cong-luu-luat: a Withdrawn listing keeps its status, its price may change", () => {
    const withdrawn = listing({ standardStatus: "Withdrawn", withdrawnReason: "unreachable" });
    expect(
      applyChange(withdrawn, { field: "listPrice", listPrice: 2_500_000_000 }, AT),
    ).toMatchObject({
      ok: true,
    });
    expect(
      applyChange(withdrawn, { field: "standardStatus", standardStatus: "Active" }, AT),
    ).toEqual({ ok: false, why: { rule: "locked" } });
  });

  it("cong-luu-luat: a price outside the readable range is refused", () => {
    expect(applyChange(listing(), { field: "listPrice", listPrice: 0 }, AT)).toEqual({
      ok: false,
      why: { rule: "price" },
    });
    expect(applyChange(listing(), { field: "listPrice", listPrice: 4.5 }, AT)).toEqual({
      ok: false,
      why: { rule: "price" },
    });
  });
});

describe("khuon-loi-that", () => {
  // The failures come out of the write path itself (writeFetch over a fetch that answers as the server would), not
  // from objects the test shapes to fit the reader.
  const answering = (answer: () => Promise<Response>) => {
    vi.stubGlobal("fetch", vi.fn(answer));
    return writeFetch("/api/v1/listings/x", { method: "PATCH", body: "{}" }).then(
      () => "saved" as const,
      (failure: unknown) => failureOutcome(failure),
    );
  };
  afterEach(() => vi.unstubAllGlobals());

  it("khuon-loi-that: fetch's TypeError is offline", async () => {
    expect(await answering(() => Promise.reject(new TypeError("Failed to fetch")))).toBe("offline");
  });
  it("khuon-loi-that: a 403 response is refused, a 409 response is conflict", async () => {
    expect(await answering(async () => new Response(null, { status: 403 }))).toBe("refused");
    expect(await answering(async () => new Response(null, { status: 409 }))).toBe("conflict");
  });
  it("khuon-loi-that: anything else is not one of the door's outcomes", async () => {
    expect(await answering(async () => new Response(null, { status: 500 }))).toBeNull();
    expect(await answering(async () => new Response("{}", { status: 200 }))).toBe("saved");
    expect(failureOutcome(new Error("boom"))).toBeNull();
    expect(failureOutcome(undefined)).toBeNull();
  });
});

// VP10-4 (khuon-tao-moi-va-luat-truong) eval E6, door layer: one «Lưu» of the record in edit is one record change —
// price, unit attributes and details applied together, or none of them. The checks run on an apply handed in, so the
// break pair runs them on a copy that keeps the parts before the one that breaks (the partial write AC-6 forbids).
describe("record change", () => {
  type Apply = typeof applyChange;
  const before = listing({
    livingArea: 70,
    livingAreaSource: "File",
    legalStatus: "Sổ hồng",
    version: 4,
  });
  const whole: RecordChange = {
    field: "record",
    listPrice: 2_800_000_000,
    unitAttributes: { livingArea: 72.5, floor: "15A" },
    details: { legalStatus: "Hợp đồng mua bán", furnished: "Furnished" },
  };
  const badAttributes: RecordChange = { ...whole, unitAttributes: { bedroomsTotal: -1 } };

  /** What is wrong with one apply of the record change, as pinned messages; none when it is right. */
  function recordFailures(apply: Apply): string[] {
    const out: string[] = [];
    const saved = apply(before, whole, AT);
    if (!saved.ok) out.push(`a whole record change was refused: ${JSON.stringify(saved.why)}`);
    else {
      const l = saved.listing;
      if (l.listPrice !== 2_800_000_000) out.push("record change: listPrice not applied");
      if (l.livingArea !== 72.5 || l.livingAreaSource !== "Typed" || l.floor !== "15A")
        out.push("record change: attributes not applied");
      if (l.legalStatus !== "Hợp đồng mua bán" || l.furnished !== "Furnished")
        out.push("record change: details not applied");
      if (l.version !== before.version + 1)
        out.push(`version rose by ${l.version - before.version}, wants 1`);
      if (l.lastConfirmedAt !== AT) out.push("record change: not confirmed at the edit");
    }
    const refused = apply(before, badAttributes, AT);
    if (refused.ok) {
      if (refused.listing.listPrice !== before.listPrice)
        out.push("partial write: listPrice changed while attributes invalid");
      else out.push("an invalid record change was saved");
    } else if (
      JSON.stringify(refused.why) !==
      JSON.stringify({ rule: "record", part: "unitAttributes", why: { rule: "attributes" } })
    )
      out.push(`an invalid record change answered ${JSON.stringify(refused.why)}`);
    return out;
  }

  /** The break: each part applied on its own, keeping the parts before one that breaks. */
  const oneByOne: Apply = (l, change, at, custom) => {
    if (change.field !== "record") return applyChange(l, change, at, custom);
    let next = l;
    const parts: ListingChange[] = [];
    if (change.listPrice !== undefined)
      parts.push({ field: "listPrice", listPrice: change.listPrice });
    if (change.unitAttributes) parts.push({ field: "unitAttributes", ...change.unitAttributes });
    if (change.details) parts.push({ field: "details", ...change.details });
    for (const part of parts) {
      const one = applyChange(next, part, at);
      if (one.ok) next = one.listing;
    }
    return { ok: true, listing: { ...next, version: l.version + 1, lastConfirmedAt: at } };
  };

  it("record change: price, attributes and details are applied together and the version rises by one", () => {
    expect(recordFailures(applyChange)).toEqual([]);
  });

  it("record change: break pair — parts applied one by one is a partial write", () => {
    expect(recordFailures(oneByOne)).toEqual([
      "partial write: listPrice changed while attributes invalid",
    ]);
  });

  it("record change: one invalid part answers that part's invalid and nothing is applied", () => {
    const copy = structuredClone(before);
    expect(applyChange(before, { ...whole, listPrice: 4.5 }, AT)).toEqual({
      ok: false,
      why: { rule: "record", part: "listPrice", why: { rule: "price" } },
    });
    expect(applyChange(before, badAttributes, AT)).toEqual({
      ok: false,
      why: { rule: "record", part: "unitAttributes", why: { rule: "attributes" } },
    });
    expect(applyChange(before, { ...whole, details: { furnished: "Gold" as never } }, AT)).toEqual({
      ok: false,
      why: { rule: "record", part: "details", why: { rule: "details" } },
    });
    expect(before).toEqual(copy);
  });

  it("record change: a locked listing is locked; a record naming no part is refused", () => {
    expect(applyChange(listing({ standardStatus: "Closed" }), whole, AT)).toEqual({
      ok: false,
      why: { rule: "locked" },
    });
    // A withdrawn listing's price may change but its attributes and details may not: the whole change is locked.
    const withdrawn = listing({ standardStatus: "Withdrawn", withdrawnReason: "unreachable" });
    expect(applyChange(withdrawn, whole, AT)).toEqual({ ok: false, why: { rule: "locked" } });
    expect(applyChange(before, { field: "record" }, AT)).toEqual({
      ok: false,
      why: { rule: "record-empty" },
    });
  });

  it("record change: its undo is one record change that puts back all three parts", () => {
    const undo = undoRecord(before, whole);
    expect(undo).toEqual({
      field: "record",
      listPrice: 2_710_000_000,
      unitAttributes: { livingArea: 70, floor: null, sources: { livingArea: "File" } },
      details: { legalStatus: "Sổ hồng", furnished: null },
    });
    const saved = applyChange(before, whole, AT);
    if (!saved.ok) throw new Error("a whole record change was refused");
    const back = applyChange(saved.listing, undo, AT);
    expect(back).toMatchObject({ ok: true, listing: { version: before.version + 2 } });
    if (!back.ok) return;
    const { version: _v, lastConfirmedAt: _c, ...restored } = back.listing;
    const { version: _bv, ...was } = before;
    expect(restored).toEqual(was);
  });

  // Row DT-5: the project of a pending unit is a part of the record, though it is the unit's and not the listing's.
  it("record change: a project alone is a change; a locked listing keeps its unit's project", () => {
    const only: RecordChange = { field: "record", project: { newSubdivisionName: "[Khu thử]" } };
    expect(applyChange(before, only, AT)).toEqual({
      ok: true,
      listing: { ...before, version: before.version + 1, lastConfirmedAt: AT },
    });
    expect(applyChange(before, { field: "record", project: null }, AT).ok).toBe(true);
    for (const standardStatus of ["Closed", "Withdrawn"] as const)
      expect(applyChange(listing({ standardStatus }), only, AT)).toEqual({
        ok: false,
        why: { rule: "locked" },
      });
  });

  it("record change: its undo puts back the project the unit had, none included", () => {
    const change: RecordChange = {
      field: "record",
      listPrice: 2_800_000_000,
      project: { newSubdivisionName: "[Khu thử]" },
    };
    const was = { subdivisionKey: "khu-cu" };
    expect(undoRecord(before, change, { project: was })).toEqual({
      field: "record",
      listPrice: 2_710_000_000,
      project: was,
    });
    expect(undoRecord(before, change, { project: null })).toHaveProperty("project", null);
    // Not told what it was — the save matched the unit, so its project is the catalog's now — the price still goes back.
    expect(undoRecord(before, change)).toEqual({ field: "record", listPrice: 2_710_000_000 });
  });
});
