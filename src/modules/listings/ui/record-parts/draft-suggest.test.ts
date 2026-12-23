// @vitest-environment jsdom
// Row 12 (them-can), the unit-code input's list (AC-2, AC-11; states ST-inventory-them-can-*): the units of the code with
// none chosen, the near group with its title and the way to the three fields, the search's own line, and the sole unit the
// search chooses by itself. The move dialog offers catalog units only and no place to point at.
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { label } from "@/modules/company-config";

import type { FoundUnit, PlaceSearch, UnitSearch } from "../../unit-search-types";

import { DRAFT_COPY } from "./draft-copy";
import { SEARCH_DELAY_MS, useUnitSearch } from "./draft-search";
import { PLACE_COPY } from "../place-copy";
import {
  isUnitSearch,
  soleUnit,
  statusLine,
  suggestionGroups,
  suggestionText,
  type SearchView,
} from "./draft-suggest";

const catalog = (upi: string, building: string): FoundUnit => ({
  kind: "unit",
  unitKey: `k-${upi}`,
  upi,
  unitNumber: "1202",
  buildingName: building,
  subdivisionName: "P1",
  propertySubType: "Condominium",
});
const pending: FoundUnit = { kind: "pending", pendingId: "p1", rawCode: "ZZ-12.08" };

/** The search by words found nothing. */
const NOTHING: PlaceSearch = {
  text: "1202",
  projects: [],
  buildings: [],
  units: [],
  more: false,
  keepers: {},
};

const done = (result: Partial<UnitSearch>): SearchView => ({
  status: "done",
  result: { code: "1202", units: [], near: [], ...result },
  places: NOTHING,
});

describe("suggestion list (them-can)", () => {
  it("several units: all listed, untitled, in the server's order", () => {
    const groups = suggestionGroups(
      done({ units: [catalog("A", "S1"), catalog("B", "S2"), catalog("C", "S3")] }),
      "1202",
      true,
    );
    expect(groups).toHaveLength(1);
    expect(groups[0]!.label).toBeNull();
    expect(groups[0]!.items.map((i) => i.key)).toEqual(["unit:A", "unit:B", "unit:C"]);
  });

  it("no unit, near units: the titled group, its last row the way to point at the place", () => {
    const near = [{ ...catalog("A", "S1"), code: "12O2" }];
    const [group] = suggestionGroups(done({ near }), "1202", true);
    expect(group!.label).toBe(label("IsThisTheUnit"));
    expect(group!.items.map((i) => i.kind)).toEqual(["unit", "place"]);
    expect(suggestionText(group!.items[1]!)).toBe(PLACE_COPY.pointAt());
    expect(group!.items[0]).toMatchObject({ code: "12O2" });
  });

  it("nothing: the catalog has no such unit, and the way to point at the place", () => {
    const view = done({});
    expect(statusLine(view, "1202", true)).toBe(DRAFT_COPY.notInCatalog("1202"));
    const [group] = suggestionGroups(view, "1202", true);
    expect(group!.items.map((i) => (i.kind === "place" ? i.text : i.kind))).toEqual([
      PLACE_COPY.pointAt(),
    ]);
  });

  it("the move: catalog units only, never a place to point at", async () => {
    // The state is the one the search itself gives the move, never one written here.
    vi.useFakeTimers();
    vi.stubGlobal("fetch", (url: string) =>
      Promise.resolve(
        Response.json(
          url.includes("?code=") ? { code: "ZZ-12.08", units: [pending], near: [] } : NOTHING,
        ),
      ),
    );
    try {
      const { result, unmount } = renderHook(() => useUnitSearch("ZZ-12.08", undefined, false));
      await act(async () => void (await vi.advanceTimersByTimeAsync(SEARCH_DELAY_MS)));
      const { view } = result.current;
      expect(view.status).toBe("done");
      expect(suggestionGroups(view, "ZZ-12.08", false)).toEqual([]);
      expect(statusLine(view, "ZZ-12.08", false)).toBe(DRAFT_COPY.notInCatalog("ZZ-12.08"));
      unmount();
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });

  it("the search's own line: searching after a second, failed with «Thử lại», nothing while waiting", () => {
    expect(statusLine({ status: "waiting" }, "1202", true)).toBeNull();
    expect(statusLine({ status: "slow" }, "1202", true)).toBe(DRAFT_COPY.searching);
    expect(statusLine({ status: "failed" }, "1202", true)).toBe(DRAFT_COPY.searchFailed);
    const [retry] = suggestionGroups({ status: "failed" }, "1202", true);
    expect(retry!.items.map(suggestionText)).toEqual([DRAFT_COPY.retry]);
  });

  it("a row reads code · tower · project, a pending unit its code and the pending label", () => {
    const [group] = suggestionGroups(done({ units: [catalog("A", "S1"), pending] }), "1202", true);
    expect(group!.items.map(suggestionText)).toEqual([
      "1202 · S1 · P1",
      `ZZ-12.08 · ${label("PendingUnit")}`,
    ]);
  });

  it("a sole unit is chosen by itself only for the code still typed, and never one of several", () => {
    const one: UnitSearch = { code: "1202", units: [catalog("A", "S1")], near: [] };
    expect(soleUnit(one, " 1202 ", true)).toMatchObject({ upi: "A" });
    expect(soleUnit(one, "1203", true)).toBeNull();
    expect(
      soleUnit({ ...one, units: [catalog("A", "S1"), catalog("B", "S2")] }, "1202", true),
    ).toBeNull();
    expect(soleUnit({ ...one, units: [pending] }, "1202", false)).toBeNull();
  });

  it("an answer that is not a search reads as failed", () => {
    expect(isUnitSearch({ code: "1", units: [], near: [] })).toBe(true);
    expect(isUnitSearch({ code: "1", units: [{ kind: "x" }], near: [] })).toBe(false);
    expect(isUnitSearch({ error: "bad-request" })).toBe(false);
    expect(isUnitSearch(null)).toBe(false);
  });
});
