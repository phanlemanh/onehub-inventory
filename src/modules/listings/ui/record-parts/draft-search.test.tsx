// @vitest-environment jsdom
// Row 12 (them-can), the unit-code search behind the draft's code input (design doc §4): nothing is searched for an
// empty or overlong code; the search goes out 250 ms after typing stops, says «Đang tìm…» only after a second, keeps a
// failed or unreadable answer as «failed», and «Thử lại» sends the same code again. Row DT-6: the text is asked as a code
// and as words, a unit with the code does not wait for the words, and an old answer never wins, in the steps too.
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  SEARCH_CODE_LIMIT,
  type FoundUnit,
  type PlaceSearch,
  type UnitSearch,
} from "../../unit-search-types";

import { projectQuery, usePlaceBuildings, usePlaceUnits } from "./draft-place-search";
import { SEARCH_DELAY_MS, SLOW_AFTER_MS, useUnitSearch } from "./draft-search";

const FOUND: UnitSearch = { code: "S1.01-1202", units: [], near: [] };

const WORDS: PlaceSearch = {
  text: "S1.01-1202",
  projects: [],
  buildings: [],
  units: [],
  more: false,
  keepers: {},
};
const UNIT: FoundUnit = {
  kind: "unit",
  unitKey: "k",
  upi: "u",
  unitNumber: "1202",
  buildingName: "S1.01",
  subdivisionName: "P1",
  propertySubType: "Condominium",
};

/** A door that answers a code with `code` and words with `words`. */
const door = (code: () => Promise<Response>, words = () => Promise.resolve(answer(WORDS))) =>
  vi.fn((url: string) => (url.includes("?code=") ? code() : words()));

const answer = (body: unknown, ok = true): Response =>
  ({ ok, json: () => Promise.resolve(body) }) as unknown as Response;

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** Lets the timers and the answer's promises run. */
async function after(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

describe("draft code search (them-can AC-2, AC-3)", () => {
  it("does not search an empty or overlong code", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const empty = renderHook(() => useUnitSearch("   "));
    const long = renderHook(() => useUnitSearch("x".repeat(SEARCH_CODE_LIMIT + 1)));
    await after(SLOW_AFTER_MS * 2);
    expect(empty.result.current.view).toEqual({ status: "idle" });
    expect(long.result.current.view).toEqual({ status: "idle" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("waits, then answers once the search returns, and tells the draft", async () => {
    const fetch = door(() => Promise.resolve(answer(FOUND)));
    vi.stubGlobal("fetch", fetch);
    const heard = vi.fn();
    const { result } = renderHook(() => useUnitSearch(" S1.01-1202 ", heard));
    expect(result.current.view).toEqual({ status: "waiting" });
    await after(SEARCH_DELAY_MS);
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      "/api/v1/catalog/units?code=S1.01-1202",
      "/api/v1/catalog/units?text=S1.01-1202",
    ]);
    expect(result.current.view).toEqual({ status: "done", result: FOUND, places: WORDS });
    expect(heard).toHaveBeenCalledWith(FOUND);
  });

  it("says «Đang tìm…» once a second has gone by without an answer", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>(() => {})),
    );
    const { result } = renderHook(() => useUnitSearch("S1.01"));
    await after(SLOW_AFTER_MS - 1);
    expect(result.current.view).toEqual({ status: "waiting" });
    await after(1);
    expect(result.current.view).toEqual({ status: "slow" });
  });

  it.each([
    ["a refused answer", () => Promise.resolve(answer(FOUND, false))],
    ["an answer that is not a search", () => Promise.resolve(answer({ code: "S1.01" }))],
    ["no network", () => Promise.reject(new TypeError("offline"))],
  ])("%s is a failed search, and «Thử lại» sends the code again", async (_, reply) => {
    let code: () => Promise<Response> = reply;
    const fetch = door(() => code());
    vi.stubGlobal("fetch", fetch);
    const heard = vi.fn();
    const { result } = renderHook(() => useUnitSearch("S1.01", heard));
    await after(SEARCH_DELAY_MS);
    expect(result.current.view).toEqual({ status: "failed" });
    expect(heard).not.toHaveBeenCalled();
    code = () => Promise.resolve(answer(FOUND));
    act(() => result.current.retry());
    expect(result.current.view).toEqual({ status: "waiting" });
    await after(SEARCH_DELAY_MS);
    expect(fetch.mock.calls.filter(([url]) => url.includes("?code="))).toHaveLength(2);
    expect(result.current.view).toEqual({ status: "done", result: FOUND, places: WORDS });
  });

  it("a unit with the code answers at once, without waiting for the words", async () => {
    const found = { ...FOUND, units: [UNIT] };
    vi.stubGlobal(
      "fetch",
      door(
        () => Promise.resolve(answer(found)),
        () => new Promise<Response>(() => {}),
      ),
    );
    const { result } = renderHook(() => useUnitSearch("S1.01-1202"));
    await after(SEARCH_DELAY_MS);
    expect(result.current.view).toEqual({ status: "done", result: found, places: null });
  });

  it("words that could not be asked leave the code's own answer, marked as not whole", async () => {
    vi.stubGlobal(
      "fetch",
      door(
        () => Promise.resolve(answer(FOUND)),
        () => Promise.resolve(answer({ code: "S1.01", units: [], near: [] })),
      ),
    );
    const { result } = renderHook(() => useUnitSearch("S1.01-1202"));
    await after(SEARCH_DELAY_MS);
    expect(result.current.view).toEqual({ status: "done", result: FOUND, places: null });
  });

  it.each(["code", "text"])(
    "a newer text cancels the older search: its slow answer to ?%s= never shows",
    async (slow) => {
      let finish: (r: Response) => void = () => {};
      const old = slow === "code" ? { ...FOUND, units: [UNIT] } : { ...WORDS, units: [UNIT] };
      const next = { ...FOUND, code: "S1.02" };
      vi.stubGlobal(
        "fetch",
        vi.fn((url: string) =>
          url.endsWith(`?${slow}=S1.01`)
            ? new Promise<Response>((done) => (finish = done))
            : Promise.resolve(answer(url.includes("?code=") ? next : WORDS)),
        ),
      );
      const heard = vi.fn();
      const { result, rerender } = renderHook(({ code }) => useUnitSearch(code, heard), {
        initialProps: { code: "S1.01" },
      });
      await after(SEARCH_DELAY_MS);
      rerender({ code: "S1.02" });
      await after(SEARCH_DELAY_MS);
      await act(async () => finish(answer(old)));
      expect(result.current.view, "an old answer won").toEqual({
        status: "done",
        result: next,
        places: WORDS,
      });
      expect(heard.mock.calls, "an old answer chose a unit").toEqual([[next]]);
    },
  );
});

describe("the steps of a place (DT-6, AC-4)", () => {
  it("a project is asked by where it lives; one not made yet has nothing to ask", () => {
    expect(projectQuery({ subdivisionKey: "p1" })).toBe("catalog:p1");
    expect(projectQuery({ pendingSubdivisionId: "s1" })).toBe("company:s1");
    expect(projectQuery({ newSubdivisionName: "Khu Lạ" })).toBeNull();
    expect(projectQuery(null)).toBeNull();
  });

  it("no project, no question; an empty tower asks for the units without one", async () => {
    const fetch = vi.fn(() => Promise.resolve(answer({ units: [], keepers: {} })));
    vi.stubGlobal("fetch", fetch);
    renderHook(() => usePlaceBuildings(null));
    renderHook(() => usePlaceUnits(null, "A"));
    await after(SEARCH_DELAY_MS);
    expect(fetch).not.toHaveBeenCalled();
    renderHook(() => usePlaceUnits("catalog:p1", " "));
    await after(SEARCH_DELAY_MS);
    expect(fetch.mock.calls).toEqual([
      ["/api/v1/catalog/units?project=catalog%3Ap1&building=", expect.anything()],
    ]);
  });

  it("the project changed while the towers of the old one load: the late answer never fills the list", async () => {
    let finish: (r: Response) => void = () => {};
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) =>
        url.includes("p1")
          ? new Promise<Response>((done) => (finish = done))
          : Promise.resolve(answer({ buildings: ["B2"] })),
      ),
    );
    const { result, rerender } = renderHook(({ at }) => usePlaceBuildings(at), {
      initialProps: { at: "catalog:p1" },
    });
    await after(SEARCH_DELAY_MS);
    rerender({ at: "catalog:p2" });
    await after(SEARCH_DELAY_MS);
    await act(async () => finish(answer({ buildings: ["A1"] })));
    expect(result.current.view, "an old answer won").toEqual({
      status: "done",
      answer: { buildings: ["B2"] },
    });
  });

  it("a step that failed keeps its place and is asked again on «Thử lại»", async () => {
    let up = false;
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(answer({ units: [UNIT], keepers: {} }, up))),
    );
    const heard = vi.fn();
    const { result } = renderHook(() => usePlaceUnits("catalog:p1", "S1.01", heard));
    await after(SEARCH_DELAY_MS);
    expect(result.current.view).toEqual({ status: "failed" });
    up = true;
    act(() => result.current.retry());
    await after(SEARCH_DELAY_MS);
    expect(heard).toHaveBeenCalledWith({ units: [UNIT], keepers: {} });
  });
});
