// @vitest-environment jsdom
// Row ZL-7: the photos an owner sent, on the screen: seen, put into a unit, and what is said when one cannot be.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";

import { pressesKeepTime } from "../../../../../tests/event-clock";

import type { PhotoLine } from "../../photo-groups";
import { InboxDrafts } from "./drafts";
import { PHOTO_WORDS as W, problemSentence } from "./photo-copy";
import { AddsNotHeard, PhotoDoorsContext, type PhotoDoors } from "./photo-doors";
import { PhotoGroup, type PhotoUnit } from "./photo-group";

const redraw = vi.hoisted(() => vi.fn());
vi.mock("@/modules/listings/ui", () => ({ redraw }));
const told = vi.hoisted(() => vi.fn());
vi.mock("@/components/templates/notify", () => ({ notifyResult: told }));

pressesKeepTime();
/**
 * The clock stands still until it is told to go on, so how busy the machine is decides nothing: a press right after
 * something came up is right after it. What came up is drawn first.
 */
function standingClock() {
  let now = 1000;
  vi.spyOn(performance, "now").mockImplementation(() => now);
  return async (ms: number) => {
    await act(async () => void (await new Promise((drawn) => requestAnimationFrame(drawn))));
    now += ms;
  };
}

const ONE: PhotoUnit = { listingId: "1", unitCode: "S1.01-0905", listPrice: 4_200_000_000 };
const TWO: PhotoUnit = { listingId: "2", unitCode: "S1.01-1101", listPrice: null };
const inUnit = (unit: PhotoUnit) => ({ listingId: unit.listingId, code: unit.unitCode });
const line = (n: number, photo: Partial<PhotoLine["photo"]> = {}): PhotoLine => ({
  id: `p${n}`,
  seq: n,
  kind: "in",
  body: "photo",
  wroteAt: "2026-12-25T01:10:00.000Z",
  photo: { units: [], ...photo },
});
const three = (photo: Partial<PhotoLine["photo"]> = {}) => [1, 2, 3].map((n) => line(n, photo));
const name = (n: number, of = 3) => `Ảnh ${n}/${of} chủ nhà gửi lúc 08:10`;

const picture = vi.fn<PhotoDoors["picture"]>();
const add = vi.fn<PhotoDoors["add"]>();
let doors: PhotoDoors;
beforeEach(() => {
  doors = { picture, add, notHeard: new AddsNotHeard() };
  told.mockReset();
  picture.mockReset().mockImplementation(async (id) => ({ ok: true, body: new Blob([id]) }));
  add.mockReset().mockResolvedValue({ ok: true });
  redraw.mockReset().mockResolvedValue({ ok: true, full: new Blob(), thumb: new Blob() });
  let made = 0;
  vi.spyOn(URL, "createObjectURL").mockImplementation(() => `blob:${(made += 1)}`);
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** `owner`: the person and the company the page is drawn for. */
const drawn = (lines: PhotoLine[], units: PhotoUnit[], owner = "g A") => (
  <InboxDrafts owner={owner}>
    <PhotoDoorsContext value={doors}>
      <PhotoGroup lines={lines} units={units} />
    </PhotoDoorsContext>
  </InboxDrafts>
);
const show = async (lines = three(), units = [ONE]) => {
  const view = render(drawn(lines, units));
  await act(async () => {});
  return { ...view, again: (next: PhotoLine[]) => view.rerender(drawn(next, units)) };
};
const button = (of: string) => screen.getByRole("button", { name: of });
const noButton = (of: string | RegExp) =>
  expect(screen.queryByRole("button", { name: of })).toBeNull();
const press = async (of: string) => {
  fireEvent.click(button(of));
  await act(async () => {});
};
const text = (container: HTMLElement) => container.textContent ?? "";
const ANY_ADD = /^Thêm /;

describe("seeing them", () => {
  it("each by its place and hour; the small ones only", async () => {
    await show();
    for (const n of [1, 2, 3]) expect(button(name(n)).querySelector("img")).toBeTruthy();
    expect(picture.mock.calls).toEqual([
      ["p1", "small"],
      ["p2", "small"],
      ["p3", "small"],
    ]);
  });
  it("one is asked for only when it is scrolled to", async () => {
    let seen: (entries: { isIntersecting: boolean }[]) => void = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(then: typeof seen) {
          seen = then;
        }
        observe() {}
        disconnect() {}
      },
    );
    await show([line(1)]);
    expect(picture).not.toHaveBeenCalled();
    await act(async () => seen([{ isIntersecting: false }]));
    expect(picture).not.toHaveBeenCalled();
    await act(async () => seen([{ isIntersecting: true }]));
    expect(picture).toHaveBeenCalledOnce();
  });
  it("twelve: nine places, the last says how many more, and all twelve open large", async () => {
    await show(Array.from({ length: 12 }, (_, n) => line(n + 1)));
    expect(screen.getAllByRole("listitem")).toHaveLength(9);
    expect(text(screen.getAllByRole("listitem")[8]!)).toBe("+3");
    fireEvent.click(within(screen.getAllByRole("listitem")[8]!).getByRole("button"));
    await press(W.next);
    expect(screen.getByRole("dialog", { name: name(10, 12) })).toBeTruthy();
  });
  it("the words that came with one are text and nothing else", async () => {
    const caption = '<img src=x onerror="alert(1)"> phòng khách';
    const { container } = await show([line(1, { caption }), line(2)]);
    expect(text(container)).toContain(caption);
    expect(container.querySelector("[onerror]")).toBeNull();
  });
  it.each(["gone", "failed", "bad", "too-large"] as const)(
    "one is %s: it says so there",
    async (why) => {
      picture.mockImplementation(async (id) =>
        id === "p2" ? { ok: false, why } : { ok: true, body: new Blob() },
      );
      await show();
      const [first, second] = screen.getAllByRole("listitem");
      expect(text(second!)).toContain(problemSentence(why));
      expect(text(first!)).toBe("");
      expect(within(second!).queryByRole("button", { name: W.again }) !== null).toBe(
        why === "failed",
      );
    },
  );
  it("one that did not come is asked for again", async () => {
    picture.mockResolvedValueOnce({ ok: false, why: "failed" });
    await show([line(1)]);
    await press(W.again);
    expect(button(name(1, 1)).querySelector("img")).toBeTruthy();
  });
  it("one the chat app no longer has is not asked for", async () => {
    const { container } = await show([line(1, { gone: true })]);
    expect(picture).not.toHaveBeenCalled();
    expect(text(container)).toContain(problemSentence("gone"));
    noButton(ANY_ADD);
  });
  it("bytes that are no picture", async () => {
    const { container } = await show([line(1)]);
    fireEvent.error(container.querySelector("img")!);
    expect(text(container)).toContain(problemSentence("bad"));
  });
});

describe("putting them into a unit", () => {
  it("one unit: its code is on the button, and there is no menu", async () => {
    await show();
    await press(W.addAll(3, "S1.01-0905"));
    expect(add.mock.calls.map(([id, unit]) => [id, unit])).toEqual([
      ["p1", "1"],
      ["p2", "1"],
      ["p3", "1"],
    ]);
    expect(told).toHaveBeenCalledExactlyOnceWith({ message: W.added(3, "S1.01-0905") });
  });
  it("several: a menu of them and of nothing else", async () => {
    await show(three(), [ONE, TWO]);
    await press(W.addAll(3, null));
    const items = await screen.findAllByRole("menuitem");
    expect(items.map(text)).toEqual(["S1.01-0905 · 4,2 tỷ", "S1.01-1101 · Chưa có giá"]);
    fireEvent.click(items[1]!);
    await waitFor(() => expect(add).toHaveBeenCalledTimes(3));
    expect(add.mock.calls.every(([, unit]) => unit === "2")).toBe(true);
  });
  it("who keeps no unit of this owner only looks: no button, not even a dimmed one", async () => {
    await show(three(), []);
    noButton(ANY_ADD);
    fireEvent.click(button(name(1)));
    await screen.findByRole("dialog");
    noButton(ANY_ADD);
  });
  it("says how far it is, and nothing else can be pressed meanwhile", async () => {
    let answer!: (end: { ok: true }) => void;
    add.mockReturnValueOnce(new Promise((done) => (answer = done)));
    await show();
    await press(W.addAll(3, "S1.01-0905"));
    expect(text(screen.getByRole("status"))).toBe(W.adding(1, 3));
    noButton(ANY_ADD);
    await act(async () => answer({ ok: true }));
  });
  it.each([
    ["still theirs", "g A", 1],
    ["another company's", "g B", 0],
    ["another person's", "h A", 0],
  ])(
    "in, and the page is %s by then: the unit is named to nobody else",
    async (_, owner, times) => {
      let answer!: (end: { ok: true }) => void;
      add.mockReturnValueOnce(new Promise((done) => (answer = done)));
      const { rerender } = await show([line(1)]);
      await press(W.addAll(1, "S1.01-0905"));
      rerender(drawn([line(1)], [ONE], owner));
      await act(async () => answer({ ok: true }));
      expect(told, "the unit is named to somebody else").toHaveBeenCalledTimes(times);
    },
  );
  it("one gone before the press is not counted on the button", async () => {
    await show([line(1), line(2, { gone: true }), line(3)]);
    await press(W.addAll(2, "S1.01-0905"));
    expect(add.mock.calls.map(([id]) => id)).toEqual(["p1", "p3"]);
  });
  it("two of three: says so, why at the one, and tries only that one again", async () => {
    add.mockResolvedValueOnce({ ok: true }).mockResolvedValueOnce({ ok: false, why: "failed" });
    const { again } = await show();
    await press(W.addAll(3, "S1.01-0905"));
    expect(told).not.toHaveBeenCalled();
    again([line(1, { units: [inUnit(ONE)] }), line(2), line(3, { units: [inUnit(ONE)] })]);
    expect(text(screen.getByRole("status"))).toContain(W.partly(2, 3));
    expect(text(screen.getAllByRole("listitem")[1]!)).toContain(problemSentence("failed"));
    add.mockClear();
    await press(W.again);
    expect(add.mock.calls.map(([id]) => id)).toEqual(["p2"]);
    expect(told).toHaveBeenCalledExactlyOnceWith({ message: W.added(3, "S1.01-0905") });
  });
  it.each([
    ["the tab is full", "full", W.full, true],
    ["the unit is not theirs any more", "not-mine", W.notMine, false],
  ] as const)("%s: one sentence", async (_, why, sentence, again) => {
    add.mockResolvedValue({ ok: false, why });
    await show();
    await press(W.addAll(3, "S1.01-0905"));
    expect(text(screen.getByRole("status"))).toContain(sentence);
    expect(screen.queryByRole("button", { name: W.again }) !== null).toBe(again);
    // Nothing went in: another unit may still take them all.
    expect(screen.queryByRole("button", { name: ANY_ADD }) !== null).toBe(!again);
  });
});

describe("the answer of an add was lost", () => {
  it("only that it is not known, at the one, and it may be tried again", async () => {
    add.mockResolvedValueOnce({ ok: true }).mockResolvedValueOnce({ ok: false, why: "unsure" });
    await show();
    await press(W.addAll(3, "S1.01-0905"));
    const second = text(screen.getAllByRole("listitem")[1]!);
    expect(second, "says the photo did not load, and it did").toContain("Chưa rõ ảnh đã vào chưa.");
    expect(second).not.toContain(problemSentence("failed"));
    expect(button(W.again)).toBeTruthy();
  });
  it("then the unit is somebody else's: not said that the photo is not in", async () => {
    add.mockResolvedValueOnce({ ok: false, why: "unsure" });
    await show([line(1)]);
    await press(W.addThis("S1.01-0905"));
    expect(text(screen.getByRole("status"))).toContain(problemSentence("unsure"));
    add.mockResolvedValue({ ok: false, why: "not-mine" });
    await press(W.again);
    const said = text(screen.getByRole("status"));
    expect(said, "says the photo is not in, and nobody knows").not.toContain(W.notMine);
    expect(said).toContain(W.notMineUnsure);
    noButton(W.again);
  });
  it("in the same press: one is lost, and the next hears of the unit", async () => {
    add
      .mockResolvedValueOnce({ ok: false, why: "unsure" })
      .mockResolvedValueOnce({ ok: false, why: "not-mine" });
    await show();
    await press(W.addAll(3, "S1.01-0905"));
    const said = text(screen.getByRole("status"));
    expect(said, "says the photo is not in, and nobody knows").not.toContain(W.notMine);
    expect(said).toContain(W.notMineUnsure);
  });
});

describe("photos that are in a unit", () => {
  it("all of them: one line that opens the record, and no button for the group", async () => {
    const { container } = await show(three({ units: [inUnit(ONE)] }));
    expect(text(container)).toContain(`${W.allIn}S1.01-0905`);
    expect(
      screen.getByRole("link", { name: "Mở hồ sơ S1.01-0905" }).getAttribute("href"),
    ).toContain("1");
    noButton(ANY_ADD);
    expect(container.querySelectorAll("[data-slot=photo-in]")).toHaveLength(3);
  });
  it("some, in two units: a line for each, and the mark only on those", async () => {
    const { container } = await show(
      [line(1, { units: [inUnit(ONE), inUnit(TWO)] }), line(2, { units: [inUnit(ONE)] }), line(3)],
      [ONE, TWO],
    );
    expect(text(container)).toContain(`${W.someIn(2, 3)}S1.01-0905`);
    expect(text(container)).toContain(`${W.someIn(1, 3)}S1.01-1101`);
    expect(container.querySelectorAll("[data-slot=photo-in]")).toHaveLength(2);
    noButton(ANY_ADD);
  });
  it("in a unit of somebody else: said without its code, and no button for the group", async () => {
    const { container } = await show([line(1, { elsewhere: true }), line(2), line(3)]);
    expect(text(container)).toContain(W.elsewhere);
    expect(screen.queryByRole("link")).toBeNull();
    expect(container.querySelectorAll("[data-slot=photo-in]")).toHaveLength(1);
    noButton(ANY_ADD);
  });
});

describe("one large", () => {
  const open = async (n = 1) => {
    fireEvent.click(button(name(n)));
    await act(async () => {});
    return screen.getByRole("dialog");
  };
  it("the large picture, forward and back with the buttons and the arrows, around the ends", async () => {
    await show();
    const large = await open();
    expect(picture).toHaveBeenLastCalledWith("p1", "large");
    await press(W.next);
    expect(screen.getByRole("dialog", { name: name(2) })).toBeTruthy();
    await press(W.before);
    fireEvent.keyDown(large, { key: "ArrowLeft" });
    expect(screen.getByRole("dialog", { name: name(3) })).toBeTruthy();
    fireEvent.keyDown(large, { key: "ArrowRight" });
    expect(screen.getByRole("dialog", { name: name(1) })).toBeTruthy();
  });
  it("Esc closes it, and the focus is on the photo that was open last", async () => {
    await show();
    const large = await open();
    await press(W.next);
    fireEvent.keyDown(large, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(button(name(2))));
  });
  it.each([
    ["the only one", 1, 1],
    ["the last of three", 3, 3],
    ["the first of three", 1, 3],
  ])("%s did not go in: closed, the focus is where its photo was", async (_, n, of) => {
    add.mockResolvedValue({ ok: false, why: "failed" });
    await show(Array.from({ length: of }, (_, at) => line(at + 1)));
    fireEvent.click(button(name(n, of)));
    await act(async () => {});
    await press(W.addThis("S1.01-0905"));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() =>
      expect(
        screen.getAllByRole("listitem")[n - 1]!.contains(document.activeElement),
        "the focus is nowhere",
      ).toBe(true),
    );
  });
  it("the buttons before and after are the same ones on every photo: Enter twice walks two", async () => {
    await show();
    await open();
    for (const [of, at] of [
      [W.next, 2],
      [W.before, 1],
    ] as const) {
      const walk = button(of);
      walk.focus();
      await press(of);
      expect(screen.getByRole("dialog", { name: name(at) })).toBeTruthy();
      expect(document.activeElement, "the button was drawn again").toBe(walk);
    }
  });
  it("how the one before did not go in is not said of the next one", async () => {
    add.mockResolvedValue({ ok: false, why: "not-mine" });
    await show();
    const large = await open();
    await press(W.addThis("S1.01-0905"));
    expect(text(large)).toContain(W.notMine);
    await press(W.next);
    expect(text(large), "said of another photo").not.toContain(W.notMine);
    expect(within(large).getByRole("button", { name: W.addThis("S1.01-0905") })).toBeTruthy();
    await press(W.before);
    expect(text(large)).toContain(W.notMine);
  });
  it("the picture of the one before is not shown as the next one", async () => {
    await show();
    const large = await open();
    let end!: (got: Awaited<ReturnType<PhotoDoors["picture"]>>) => void;
    picture.mockReturnValueOnce(new Promise((r) => (end = r)));
    await press(W.next);
    expect(large.querySelector("img"), "the photo before under the name of this one").toBeNull();
    noButton(ANY_ADD);
    await act(async () => end({ ok: false, why: "failed" }));
    expect(text(large)).toContain(problemSentence("failed"));
    await press(W.next);
    expect(large.querySelector("img")).toBeTruthy();
  });
  it("adds that one alone, also when others of the group are in", async () => {
    await show([line(1, { units: [inUnit(ONE)] }), line(2), line(3)]);
    await open(2);
    await press(W.addThis("S1.01-0905"));
    expect(add.mock.calls.map(([id, unit]) => [id, unit])).toEqual([["p2", "1"]]);
    expect(told).toHaveBeenCalledExactlyOnceWith({ message: W.added(1, "S1.01-0905") });
  });
  it("offers only the units it is not in", async () => {
    await show(three({ units: [inUnit(ONE)] }), [ONE, TWO]);
    const large = await open();
    expect(text(large)).toContain(`${W.allIn}S1.01-0905`);
    expect(within(large).getByRole("button", { name: W.addThis("S1.01-1101") })).toBeTruthy();
  });
  it("in one unit, the button turns to the other: a tap still meant for the first puts it nowhere", async () => {
    const pass = standingClock();
    const { again } = await show([line(1)], [ONE, TWO]);
    fireEvent.click(button(name(1, 1)));
    await act(async () => {});
    await pass(OWN_PRESS_MS);
    again([line(1, { units: [inUnit(ONE)] })]);
    await act(async () => {});
    const other = button(W.addThis(TWO.unitCode));
    fireEvent.pointerDown(other);
    fireEvent.click(other, { detail: 1 });
    await act(async () => {});
    expect(add, "put into a unit nobody chose").not.toHaveBeenCalled();
    await pass(OWN_PRESS_MS);
    fireEvent.pointerDown(other);
    fireEvent.click(other, { detail: 1 });
    await act(async () => {});
    expect(add, "no press gets through any more").toHaveBeenCalledOnce();
  });
  it("the button comes up with the photo: a second tap on «next» puts it nowhere", async () => {
    const pass = standingClock();
    await show();
    await open();
    await pass(OWN_PRESS_MS);
    let end!: (got: Awaited<ReturnType<PhotoDoors["picture"]>>) => void;
    picture.mockReturnValueOnce(new Promise((r) => (end = r)));
    await press(W.next);
    noButton(ANY_ADD);
    await act(async () => end({ ok: true, body: new Blob(["p2"]) }));
    const came = button(W.addThis("S1.01-0905"));
    fireEvent.pointerDown(came);
    fireEvent.click(came, { detail: 1 });
    await act(async () => {});
    expect(add, "a tap on «next» put the photo into a unit").not.toHaveBeenCalled();
    await pass(OWN_PRESS_MS);
    fireEvent.pointerDown(came);
    fireEvent.click(came, { detail: 1 });
    await act(async () => {});
    expect(add.mock.calls.map(([id, unit]) => [id, unit])).toEqual([["p2", "1"]]);
  });
  it("one that cannot be shown cannot be added; one that did not come can be asked for again", async () => {
    await show();
    picture.mockResolvedValueOnce({ ok: false, why: "too-large" });
    const large = await open();
    expect(text(large)).toContain(problemSentence("too-large"));
    noButton(ANY_ADD);
    picture.mockResolvedValueOnce({ ok: false, why: "failed" });
    await press(W.next);
    expect(text(large)).toContain(problemSentence("failed"));
    await press(W.again);
    expect(large.querySelector("img")).toBeTruthy();
  });
  it("a refusal is said there", async () => {
    add.mockResolvedValue({ ok: false, why: "not-mine" });
    await show();
    const large = await open();
    await press(W.addThis("S1.01-0905"));
    expect(text(large)).toContain(W.notMine);
  });
  it("one alone has nothing before or after it", async () => {
    await show([line(1)]);
    fireEvent.click(button(name(1, 1)));
    await screen.findByRole("dialog");
    noButton(W.next);
  });
});
