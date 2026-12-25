// @vitest-environment jsdom
// Row ZL-7: photos go into a unit one after another; one that cannot does not stop the rest, and nothing is said to be in
// that is not.
import { act, cleanup, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { PhotoLine } from "../../photo-groups";
import {
  AddsNotHeard,
  PhotoDoorsContext,
  type AddEnd,
  type PhotoDoors,
  type PictureEnd,
} from "./photo-doors";
import { useAddPhotos } from "./use-add-photos";

const redraw = vi.hoisted(() => vi.fn());
vi.mock("@/modules/listings/ui", () => ({ redraw }));

const UNIT = { listingId: "1", code: "S1.01-0905" };
const OTHER = { listingId: "2", code: "S1.01-1101" };
const line = (id: string, units: (typeof UNIT)[] = []): PhotoLine => ({
  id,
  seq: 1,
  kind: "in",
  body: "photo",
  wroteAt: "2026-12-25T01:10:00.000Z",
  photo: { units },
});
const FULL = new Blob(["full"]);
const THUMB = new Blob(["thumb"]);
const picture = vi.fn<PhotoDoors["picture"]>();
const add = vi.fn<PhotoDoors["add"]>();
let doors: PhotoDoors;
beforeEach(() => {
  doors = { picture, add, notHeard: new AddsNotHeard() };
  picture.mockReset().mockImplementation(async (id) => ({ ok: true, body: new Blob([id]) }));
  add.mockReset().mockResolvedValue({ ok: true });
  redraw.mockReset().mockResolvedValue({ ok: true, full: FULL, thumb: THUMB });
});
afterEach(cleanup);
const wrapper = ({ children }: { children: ReactNode }) => (
  <PhotoDoorsContext value={doors}>{children}</PhotoDoorsContext>
);
const show = (lines = [line("a"), line("b"), line("c")]) =>
  renderHook((now: PhotoLine[]) => useAddPhotos(now), { wrapper, initialProps: lines });
const ALL = ["a", "b", "c"];
const went = () => add.mock.calls.map(([id]) => id);
const later = <T,>() => {
  let answer!: (value: T) => void;
  return {
    promise: new Promise<T>((done) => (answer = done)),
    answer: (value: T) => answer(value),
  };
};

it("draws each large picture again and sends the two copies, one photo after another", async () => {
  const first = later<AddEnd>();
  add.mockReturnValueOnce(first.promise);
  const { result } = show();
  let end: Promise<boolean>;
  await act(async () => void (end = result.current.add(ALL, UNIT)));
  expect(picture).toHaveBeenCalledExactlyOnceWith("a", "large");
  expect(add).toHaveBeenCalledExactlyOnceWith("a", "1", { full: FULL, thumb: THUMB });
  expect(result.current.progress).toEqual({ at: 1, of: 3 });
  await act(async () => first.answer({ ok: true }));
  expect(await end!).toBe(true);
  expect(went()).toEqual(ALL);
  expect(result.current.progress).toBeUndefined();
  expect(result.current.end).toMatchObject({ unit: UNIT, in: 3, of: 3 });
});

it("pressed twice, it goes once", async () => {
  const { result } = show();
  await act(async () => {
    void result.current.add(ALL, UNIT);
    void result.current.add(ALL, UNIT);
  });
  expect(went()).toEqual(ALL);
});

it("one that somebody put in meanwhile is not sent, and counts as in", async () => {
  const first = later<AddEnd>();
  add.mockReturnValueOnce(first.promise);
  const { result, rerender } = show();
  let end: Promise<boolean>;
  await act(async () => void (end = result.current.add(ALL, UNIT)));
  rerender([line("a"), line("b", [UNIT]), line("c")]);
  await act(async () => first.answer({ ok: true }));
  expect(went()).toEqual(["a", "c"]);
  expect(await end!).toBe(true);
});

describe("one that cannot", () => {
  it.each([
    ["is gone", () => picture.mockResolvedValueOnce({ ok: false, why: "gone" }), "gone"],
    ["does not come", () => picture.mockResolvedValueOnce({ ok: false, why: "failed" }), "failed"],
    [
      "is too large",
      () => picture.mockResolvedValueOnce({ ok: false, why: "too-large" }),
      "too-large",
    ],
    ["cannot be drawn", () => redraw.mockResolvedValueOnce({ ok: false }), "bad"],
    ["is not stored", () => add.mockResolvedValueOnce({ ok: false, why: "failed" }), "failed"],
    ["loses its answer", () => add.mockResolvedValueOnce({ ok: false, why: "unsure" }), "unsure"],
    ["breaks on its way", () => add.mockRejectedValueOnce(new Error("gone")), "unsure"],
    ["breaks the drawing", () => redraw.mockRejectedValueOnce(new Error("no memory")), "failed"],
  ] as const)("%s: the rest go in, and it says which and why", async (_, breaks, why) => {
    breaks();
    const { result } = show();
    let all: boolean | undefined;
    await act(async () => void (all = await result.current.add(ALL, UNIT)));
    expect(all, "said all were added").toBe(false);
    expect(result.current.end, "said all were added").toMatchObject({ in: 2, of: 3 });
    expect([...result.current.end!.problems], "said all were added").toEqual([["a", why]]);
    expect(result.current.end!.again).toBe(why === "failed" || why === "unsure");
  });
});

describe("tried again", () => {
  it("sends only what is not in, and counts the whole", async () => {
    add.mockResolvedValueOnce({ ok: true }).mockResolvedValueOnce({ ok: false, why: "failed" });
    const { result } = show();
    await act(async () => void (await result.current.add(ALL, UNIT)));
    add.mockClear();
    let all: boolean | undefined;
    await act(async () => void (all = await result.current.retry()));
    expect(went()).toEqual(["b"]);
    expect(all).toBe(true);
    expect(result.current.end).toMatchObject({ in: 3, of: 3, again: false });
  });
  it("leaves out one whose answer was lost and that turned out to be in", async () => {
    add.mockResolvedValue({ ok: false, why: "failed" });
    const { result, rerender } = show();
    await act(async () => void (await result.current.add(ALL, UNIT)));
    rerender([line("a", [UNIT]), line("b"), line("c", [OTHER])]);
    expect(result.current.end).toMatchObject({ in: 1, of: 3 });
    expect([...result.current.end!.problems.keys()]).toEqual(["b", "c"]);
    add.mockClear();
    await act(async () => void (await result.current.retry()));
    expect(went()).toEqual(["b", "c"]);
  });
  it("the picture does not come the second time: whether it is in is as little known as before", async () => {
    add.mockResolvedValueOnce({ ok: false, why: "unsure" });
    const { result } = show([line("a")]);
    await act(async () => void (await result.current.add(["a"], UNIT)));
    picture.mockResolvedValueOnce({ ok: false, why: "failed" });
    await act(async () => void (await result.current.retry()));
    expect([...result.current.end!.problems], "a lost answer is forgotten").toEqual([
      ["a", "unsure"],
    ]);
    await act(async () => void (await result.current.retry()));
    expect(result.current.end).toMatchObject({ in: 1, of: 1, unsure: false });
  });
  it.each(["gone", "bad", "too-large"] as const)(
    "the picture is %s the second time: still not known whether it is in, and it is not tried again",
    async (why) => {
      add.mockResolvedValueOnce({ ok: false, why: "unsure" });
      const { result } = show([line("a")]);
      await act(async () => void (await result.current.add(["a"], UNIT)));
      expect(result.current.end!.again).toBe(true);
      picture.mockResolvedValueOnce({ ok: false, why });
      await act(async () => void (await result.current.retry()));
      expect([...result.current.end!.problems]).toEqual([["a", "unsure"]]);
      expect(result.current.end).toMatchObject({ unsure: true, again: false });
    },
  );
  it("a lost answer, then a picture that is gone: not said to be sent again", async () => {
    add.mockResolvedValueOnce({ ok: false, why: "unsure" });
    const { result } = show([line("a")]);
    await act(async () => void (await result.current.add(["a"], UNIT)));
    picture.mockResolvedValueOnce({ ok: false, why: "gone" });
    await act(async () => void (await result.current.retry()));
    expect(
      [...result.current.end!.problems],
      "asks the owner to send again one that may be in",
    ).toEqual([["a", "unsure"]]);
    expect(result.current.end!.again, "tried again for ever").toBe(false);
  });
  it("leaves out one that can never go", async () => {
    picture.mockResolvedValueOnce({ ok: false, why: "gone" });
    add.mockResolvedValueOnce({ ok: false, why: "failed" });
    const { result } = show();
    await act(async () => void (await result.current.add(ALL, UNIT)));
    picture.mockClear();
    await act(async () => void (await result.current.retry()));
    expect(picture.mock.calls).toEqual([["b", "large"]]);
    expect([...result.current.end!.problems]).toEqual([["a", "gone"]]);
    expect(result.current.end!.again).toBe(false);
  });
});

describe("what stops the rest", () => {
  it("the tab is full: nothing more is asked, and it can go on once there is room", async () => {
    add.mockResolvedValueOnce({ ok: true }).mockResolvedValueOnce({ ok: false, why: "full" });
    const { result } = show();
    await act(async () => void (await result.current.add(ALL, UNIT)));
    expect(went()).toEqual(["a", "b"]);
    expect(result.current.end).toMatchObject({ stop: "full", in: 1, of: 3, again: true });
    add.mockClear();
    await act(async () => void (await result.current.retry()));
    expect(went()).toEqual(["b", "c"]);
    expect(result.current.end!.stop).toBeUndefined();
  });
  it("the unit is someone else's by now: nothing more is asked, and it is not tried again", async () => {
    add.mockResolvedValue({ ok: false, why: "not-mine" });
    const { result } = show();
    await act(async () => void (await result.current.add(ALL, UNIT)));
    expect(went()).toEqual(["a"]);
    expect(result.current.end).toMatchObject({ stop: "not-mine", in: 0, of: 3, again: false });
  });
  it("the unit is someone else's when a lost answer is asked again: which one is not known is still said", async () => {
    add
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ ok: false, why: "unsure" })
      .mockResolvedValueOnce({ ok: true });
    const { result } = show();
    await act(async () => void (await result.current.add(ALL, UNIT)));
    expect(result.current.end).toMatchObject({ in: 2, unsure: true, again: true });
    add.mockResolvedValue({ ok: false, why: "not-mine" });
    await act(async () => void (await result.current.retry()));
    expect(result.current.end, "a lost answer is forgotten").toMatchObject({
      stop: "not-mine",
      unsure: true,
      again: false,
    });
    expect([...result.current.end!.problems]).toEqual([["b", "unsure"]]);
  });
  it("the tab is full when a lost answer is asked again: that one is known not to be in", async () => {
    add.mockResolvedValueOnce({ ok: false, why: "unsure" });
    const { result } = show([line("a")]);
    await act(async () => void (await result.current.add(["a"], UNIT)));
    add.mockResolvedValueOnce({ ok: false, why: "full" });
    await act(async () => void (await result.current.retry()));
    expect(result.current.end).toMatchObject({ stop: "full", unsure: false, again: true });
  });
  it("shut out: nothing more is asked and nothing is said here", async () => {
    add.mockResolvedValueOnce({ ok: false, why: "shut" });
    const { result } = show();
    await act(async () => void (await result.current.add(ALL, UNIT)));
    expect(went()).toEqual(["a"]);
    expect(result.current.end).toBeUndefined();
  });
  it.each(["the picture", "the store"])("they left while it waited for %s", async (at) => {
    const slow = later<PictureEnd>();
    const stored = later<AddEnd>();
    if (at === "the picture") picture.mockReturnValueOnce(slow.promise);
    else add.mockReturnValueOnce(stored.promise);
    const { result, unmount } = show();
    let all: Promise<boolean>;
    await act(async () => void (all = result.current.add(ALL, UNIT)));
    unmount();
    await act(async () => {
      slow.answer({ ok: true, body: new Blob(["x"]) });
      stored.answer({ ok: true });
    });
    expect(await all!).toBe(false);
    expect(went()).toEqual(at === "the picture" ? [] : ["a"]);
  });
});
