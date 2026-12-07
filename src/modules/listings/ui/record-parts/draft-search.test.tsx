// @vitest-environment jsdom
// Row 12 (them-can), the unit-code search behind the draft's code input (design doc §4): nothing is searched for an
// empty or overlong code; the search goes out 250 ms after typing stops, says «Đang tìm…» only after a second, keeps a
// failed or unreadable answer as «failed», and «Thử lại» sends the same code again.
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SEARCH_CODE_LIMIT, type UnitSearch } from "../../unit-search-types";

import { SEARCH_DELAY_MS, SLOW_AFTER_MS, useUnitSearch } from "./draft-search";

const FOUND: UnitSearch = { code: "S1.01-1202", units: [], near: [] };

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
    const fetch = vi.fn(() => Promise.resolve(answer(FOUND)));
    vi.stubGlobal("fetch", fetch);
    const heard = vi.fn();
    const { result } = renderHook(() => useUnitSearch(" S1.01-1202 ", heard));
    expect(result.current.view).toEqual({ status: "waiting" });
    await after(SEARCH_DELAY_MS);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith("/api/v1/catalog/units?code=S1.01-1202", expect.anything());
    expect(result.current.view).toEqual({ status: "done", result: FOUND });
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
    const fetch = vi.fn(reply);
    vi.stubGlobal("fetch", fetch);
    const heard = vi.fn();
    const { result } = renderHook(() => useUnitSearch("S1.01", heard));
    await after(SEARCH_DELAY_MS);
    expect(result.current.view).toEqual({ status: "failed" });
    expect(heard).not.toHaveBeenCalled();
    fetch.mockImplementation(() => Promise.resolve(answer(FOUND)));
    act(() => result.current.retry());
    expect(result.current.view).toEqual({ status: "waiting" });
    await after(SEARCH_DELAY_MS);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(result.current.view).toEqual({ status: "done", result: FOUND });
  });

  it("a newer code cancels the older search: its slow answer never shows", async () => {
    let finish: (r: Response) => void = () => {};
    const fetch = vi
      .fn()
      .mockImplementationOnce(() => new Promise<Response>((done) => (finish = done)))
      .mockImplementation(() => Promise.resolve(answer({ ...FOUND, code: "S1.02" })));
    vi.stubGlobal("fetch", fetch);
    const { result, rerender } = renderHook(({ code }) => useUnitSearch(code), {
      initialProps: { code: "S1.01" },
    });
    await after(SEARCH_DELAY_MS);
    rerender({ code: "S1.02" });
    await after(SEARCH_DELAY_MS);
    await act(async () => finish(answer(FOUND)));
    expect(result.current.view).toEqual({
      status: "done",
      result: { ...FOUND, code: "S1.02" },
    });
  });
});
