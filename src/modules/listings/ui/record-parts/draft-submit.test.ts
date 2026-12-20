// Row 12 (them-can), saving the draft (AC-1, AC-3, AC-4, AC-7, the value matrix of «Xem trước rồi ghi»): what the draft
// sends for a catalog unit, a pending unit and a unit by hand; where each answer lands (the open-listing sentence under
// the code, row 4's price sentence under the price, any other failure on one line with «Thử lại»); no request while
// offline; the record of the new listing opened on 201. Every typed value stays after a failure.
import { afterEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";

import { openListingRefusal } from "../../messages";
import type { FoundUnit } from "../../unit-search-types";
import { CELL_EDIT_COPY } from "../cell-edit-copy";

import { DRAFT_COPY } from "./draft-copy";
import {
  chooseUnit,
  EMPTY_DRAFT,
  offlineRefusal,
  setKeeper,
  setText,
  startManual,
} from "./draft-rules";
import { readDraft, resetDraft, updateDraft } from "./draft-state";
import { outcomeOf, requestOf, submitDraft, type SubmitDeps } from "./draft-submit";

vi.mock("server-only", () => ({}));
vi.mock("@/components/candidate/data-region", () => ({ openRecordAddress: vi.fn() }));

const unit: FoundUnit = {
  kind: "unit",
  unitKey: "k1",
  upi: "UPI-1",
  unitNumber: "S1.05-1260",
  buildingName: "S1",
  subdivisionName: "P1",
  propertySubType: "Condominium",
};

afterEach(resetDraft);

const answer = (status: number, body: unknown) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

const deps = (over: Partial<SubmitDeps> = {}): SubmitDeps => ({
  fetch: answer(201, { id: "new-1", code: "S1.05-1260" }),
  online: () => true,
  open: vi.fn(),
  ...over,
});

describe("what the draft sends (them-can)", () => {
  it("a catalog unit: its upi and the typed code, the keeper, the price as typed", () => {
    const s = setText(setKeeper(chooseUnit(EMPTY_DRAFT, unit, "1260"), "u-2"), "price", "4,65 tỷ");
    expect(requestOf(s, { code: "1260", listPrice: "4,65 tỷ" })).toEqual({
      ok: true,
      body: { unit: { upi: "UPI-1", code: "1260" }, listAgentUserId: "u-2", listPrice: "4,65 tỷ" },
    });
  });

  it("a pending unit: its id; a unit by hand: the code, tower and unit typed; reuse only with a closed listing", () => {
    const p: FoundUnit = { kind: "pending", pendingId: "p1", rawCode: "ZZ-1" };
    expect(requestOf(chooseUnit(EMPTY_DRAFT, p, "ZZ-1"), { code: "ZZ-1" })).toEqual({
      ok: true,
      body: { unit: { pendingUnitId: "p1" } },
    });
    expect(
      requestOf(startManual(EMPTY_DRAFT, "ZZ-2"), { code: "ZZ-2", buildingText: "Z" }),
    ).toEqual({ ok: true, body: { unit: { code: "ZZ-2", buildingText: "Z" } } });
    const withPrevious = chooseUnit(
      EMPTY_DRAFT,
      {
        ...unit,
        previous: {
          id: "o",
          standardStatus: "Closed",
          on: "2026-01-02",
          listPrice: null,
          reuseByDefault: false,
        },
      },
      "1260",
    );
    expect(requestOf(withPrevious, { code: "1260" })).toMatchObject({ body: { reuse: false } });
  });

  it("nothing is sent for a unit already listed, nor for a code with no unit chosen", () => {
    const listed = chooseUnit(EMPTY_DRAFT, { ...unit, openListingId: "l-9" }, "1260");
    expect(requestOf(listed, { code: "1260" })).toEqual({
      ok: false,
      field: "code",
      message: openListingRefusal("1260"),
    });
    expect(requestOf({ ...EMPTY_DRAFT, code: "1260" }, { code: "1260" })).toEqual({
      ok: false,
      field: "code",
      message: DRAFT_COPY.notChosen(),
    });
  });
});

describe("where each answer lands", () => {
  const s = setText(chooseUnit(EMPTY_DRAFT, unit, "1260"), "price", "abc");
  const ok = (status: number) => ({ ok: status >= 200 && status < 300, status });

  it("201 is added; 409 is the open-listing sentence under the code, with the listing to open", () => {
    expect(outcomeOf(ok(201), { id: "n" }, s, "1260")).toEqual({ kind: "added", id: "n" });
    expect(
      outcomeOf(
        ok(409),
        { error: "conflict", message: "1260 đã có tin đang mở.", listingId: "l" },
        s,
        "1260",
      ),
    ).toEqual({ kind: "field", field: "code", message: "1260 đã có tin đang mở.", listingId: "l" });
  });

  it("400 price is row 4's sentence under the price; 403 the frame's refusal, no retry; 500 one line with retry", () => {
    expect(outcomeOf(ok(400), { error: "invalid", why: "price" }, s, "1260")).toEqual({
      kind: "field",
      field: "price",
      message: CELL_EDIT_COPY.notUnderstood("abc"),
    });
    expect(outcomeOf(ok(403), { error: "forbidden" }, s, "1260")).toEqual({
      kind: "failed",
      message: FRAME_COPY.refusedAction,
      retry: false,
    });
    expect(outcomeOf(ok(500), null, s, "1260")).toEqual({
      kind: "failed",
      message: DRAFT_COPY.saveFailed("fault"),
      retry: true,
    });
  });

  // DT-7, S4 round 5: the add door refuses a typed unit value with why «unit-attribute»; the draft says so for the unit's
  // values, never as a wrong code under the code input.
  it("400 unit-attribute is one line about the unit's values, not a refusal of the code", () => {
    const out = outcomeOf(ok(400), { error: "invalid", why: "unit-attribute" }, s, "1260");
    expect(out, "a refused unit value is not named under the code").not.toMatchObject({
      kind: "field",
      field: "code",
    });
    expect(out).toEqual({ kind: "failed", message: DRAFT_COPY.unitValueRefused(), retry: false });
  });

  it("401 is the session ended: sign in again, then «Thử lại» with every typed value still there", async () => {
    expect(outcomeOf(ok(401), { error: "unauthenticated" }, s, "1260")).toEqual({
      kind: "failed",
      message: DRAFT_COPY.saveFailed("expired"),
      retry: true,
    });
    updateDraft(() => setText(startManual(EMPTY_DRAFT, "ZZ-1"), "buildingText", "Z"));
    await submitDraft(deps({ fetch: answer(401, { error: "unauthenticated" }) }));
    expect(readDraft()).toMatchObject({
      code: "ZZ-1",
      buildingText: "Z",
      manual: true,
      submitError: { message: DRAFT_COPY.saveFailed("expired"), retry: true },
    });
  });
});

describe("submitDraft", () => {
  it("offline: no request, every value kept; the line is the device's own state, so nothing stays once online", async () => {
    updateDraft(() => setText(chooseUnit(EMPTY_DRAFT, unit, "1260"), "price", "4 tỷ"));
    const d = deps({ online: () => false });
    await submitDraft(d);
    expect(d.fetch).not.toHaveBeenCalled();
    expect(offlineRefusal(false)).toBe(DRAFT_COPY.needsNetwork());
    // The e2e «loi va mat mang» found «Cần mạng để thêm căn» still standing after the network came back.
    expect(readDraft().submitError).toBeNull();
    expect(readDraft()).toMatchObject({ code: "1260", price: "4 tỷ", saving: false });
  });

  it("a session that adds for others: no request until it chose the keeper, the sentence under the keeper row", async () => {
    updateDraft(() => setText(chooseUnit(EMPTY_DRAFT, unit, "1260"), "price", "4 tỷ"));
    const d = deps({ keeperRequired: true });
    await submitDraft(d);
    expect(d.fetch).not.toHaveBeenCalled();
    expect(readDraft().errors.keeper).toBe(DRAFT_COPY.keeperMissing());
    updateDraft((s) => setKeeper(s, "u-2"));
    expect(readDraft().errors.keeper).toBeUndefined();
    await submitDraft(d);
    expect(d.fetch).toHaveBeenCalledTimes(1);
  });

  it("a value its rule refuses and no keeper: both sentences at once, no request", async () => {
    updateDraft(() => setText(chooseUnit(EMPTY_DRAFT, unit, "1260"), "price", "abc"));
    const d = deps({ keeperRequired: true });
    await submitDraft(d);
    expect(d.fetch).not.toHaveBeenCalled();
    expect(readDraft().errors).toMatchObject({
      price: CELL_EDIT_COPY.notUnderstood("abc"),
      keeper: DRAFT_COPY.keeperMissing(),
    });
  });

  it("a value its rule refuses: no request, the sentence under its input", async () => {
    updateDraft(() => setText(chooseUnit(EMPTY_DRAFT, unit, "1260"), "price", "abc"));
    const d = deps();
    await submitDraft(d);
    expect(d.fetch).not.toHaveBeenCalled();
    expect(readDraft().errors.price).toBe(CELL_EDIT_COPY.notUnderstood("abc"));
  });

  it("201: one request, then the new listing's record opens", async () => {
    updateDraft(() => chooseUnit(EMPTY_DRAFT, unit, "1260"));
    const d = deps();
    await submitDraft(d);
    expect(d.fetch).toHaveBeenCalledTimes(1);
    expect(d.open).toHaveBeenCalledWith("new-1");
    expect(readDraft().saving).toBe(false);
  });

  it("a failure keeps every typed value and offers «Thử lại»; a dropped connection reads as offline", async () => {
    updateDraft(() => setText(startManual(EMPTY_DRAFT, "ZZ-1"), "buildingText", "Z"));
    await submitDraft(deps({ fetch: answer(500, { error: "server-error" }) }));
    expect(readDraft()).toMatchObject({
      code: "ZZ-1",
      buildingText: "Z",
      manual: true,
      submitError: { message: DRAFT_COPY.saveFailed("fault"), retry: true },
    });
    const dropped = vi.fn(async () => {
      throw new TypeError("network");
    }) as unknown as typeof fetch;
    await submitDraft(deps({ fetch: dropped }));
    expect(readDraft().submitError).toEqual({
      message: DRAFT_COPY.saveFailed("offline"),
      retry: true,
    });
  });

  it("409 at the same moment: the sentence under the code and the record of the listing that won", async () => {
    updateDraft(() => chooseUnit(EMPTY_DRAFT, unit, "1260"));
    const message = openListingRefusal("1260");
    await submitDraft(
      deps({ fetch: answer(409, { error: "conflict", message, listingId: "l-7" }) }),
    );
    expect(readDraft()).toMatchObject({ errors: { code: message }, refusedListingId: "l-7" });
  });
});
