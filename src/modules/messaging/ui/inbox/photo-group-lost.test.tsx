// @vitest-environment jsdom
// Row ZL-7: an add whose answer was lost may have put the photo in. From every place a photo is added from, the next answer
// is told by what is known by then: never that the photo is not in, nor that it has to be sent again, while nobody knows.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { PhotoLine } from "../../photo-groups";
import { InboxDrafts } from "./drafts";
import { PHOTO_WORDS as W, problemSentence } from "./photo-copy";
import { AddsNotHeard, PhotoDoorsContext, type AddEnd, type PhotoDoors } from "./photo-doors";
import { PhotoGroup, type PhotoUnit } from "./photo-group";

const redraw = vi.hoisted(() => vi.fn());
vi.mock("@/modules/listings/ui", () => ({ redraw }));
const told = vi.hoisted(() => vi.fn());
vi.mock("@/components/templates/notify", () => ({ notifyResult: told }));

const ONE: PhotoUnit = { listingId: "1", unitCode: "S1.01-0905", listPrice: 4_200_000_000 };
const TWO: PhotoUnit = { listingId: "2", unitCode: "S1.01-1101", listPrice: null };
const line = (n: number): PhotoLine => ({
  id: `p${n}`,
  seq: n,
  kind: "in",
  body: "photo",
  wroteAt: "2026-12-25T01:10:00.000Z",
  photo: { units: [] },
});
const picture = vi.fn<PhotoDoors["picture"]>();
const add = vi.fn<PhotoDoors["add"]>();
let doors: PhotoDoors;
beforeEach(() => {
  doors = { picture, add, notHeard: new AddsNotHeard() };
  told.mockReset();
  picture.mockReset().mockImplementation(async (id) => ({ ok: true, body: new Blob([id]) }));
  add.mockReset().mockResolvedValue({ ok: true });
  redraw.mockReset().mockResolvedValue({ ok: true, full: new Blob(), thumb: new Blob() });
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:1");
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

/** `read` changes when the conversation is read again and its groups are made anew. */
const drawn = (lines: PhotoLine[], units: PhotoUnit[], read: number) => (
  <InboxDrafts owner="g A">
    <PhotoDoorsContext value={doors}>
      <PhotoGroup key={read} lines={lines} units={units} />
    </PhotoDoorsContext>
  </InboxDrafts>
);
const settle = () => act(async () => {});
const show = async (lines: PhotoLine[], units = [ONE]) => {
  const view = render(drawn(lines, units, 0));
  await settle();
  let read = 0;
  return async (next = lines) => {
    view.rerender(drawn(next, units, (read += 1)));
    await settle();
  };
};
const click = async (of: HTMLElement) => {
  fireEvent.click(of);
  await settle();
};
/** Whatever is open on top is what the person can press. */
const top = () => screen.queryByRole("dialog") ?? document.body;
const press = (of: string) => click(within(top()).getByRole("button", { name: of }));
const openLarge = (n = 1) => click(screen.getByRole("button", { name: new RegExp(`^Ảnh ${n}/`) }));
const pick = async (unit: PhotoUnit) => {
  await press(W.addThis(null));
  await click(await screen.findByRole("menuitem", { name: new RegExp(unit.unitCode) }));
};
const lose = () => add.mockResolvedValueOnce({ ok: false, why: "unsure" });
const goneOnce = () => picture.mockResolvedValueOnce({ ok: false, why: "gone" });
const THIS = W.addThis(ONE.unitCode);

const NOT_KNOWN = problemSentence("unsure");
const everyone = (why: AddEnd) => () => void add.mockResolvedValue(why);
/** Of the photo whose answer was lost, and of no other. */
const unread = (why: "gone" | "bad" | "too-large") => () =>
  void picture.mockImplementation(async (id) =>
    id === "p1" ? { ok: false, why } : { ok: true, body: new Blob([id]) },
  );
/** What the next answer is, what is said then, and what would be said too soon or too late. */
const ENDS: [string, () => void, string, string | null][] = [
  ["it is in", everyone({ ok: true }), "", NOT_KNOWN],
  ["the tab is full", everyone({ ok: false, why: "full" }), W.full, NOT_KNOWN],
  ["the unit went away", everyone({ ok: false, why: "not-mine" }), W.notMineUnsure, W.notMine],
  ["the picture is gone", unread("gone"), NOT_KNOWN, problemSentence("gone")],
  ["it cannot be drawn", unread("bad"), NOT_KNOWN, problemSentence("bad")],
  ["it is too large", unread("too-large"), NOT_KNOWN, problemSentence("too-large")],
  ["that answer is lost too", everyone({ ok: false, why: "unsure" }), NOT_KNOWN, null],
];
/** `lost` loses the answer about the first photo at one place, and gives the press that comes after. */
const everyEnd = (forgotten: string, lost: () => Promise<() => Promise<void>>) =>
  it.each(ENDS)("%s", async (_, next, said, wrong) => {
    const again = await lost();
    next();
    await again();
    const all = document.body.textContent ?? "";
    expect(all, forgotten).toContain(said);
    if (wrong) expect(all, forgotten).not.toContain(wrong);
    expect(told.mock.calls.length > 0, "said to be added").toBe(said === "");
  });

describe("lost, then one photo under the group", () => {
  everyEnd("one photo is asked for anew", async () => {
    await show([line(1)]);
    lose();
    await press(THIS);
    goneOnce();
    await press(W.again);
    return () => press(THIS);
  });
});
describe("lost, then the whole group", () => {
  everyEnd("the group is asked for anew", async () => {
    await show([line(1), line(2)]);
    lose();
    add.mockResolvedValueOnce({ ok: false, why: "not-mine" });
    await press(W.addAll(2, ONE.unitCode));
    return () => press(W.addAll(2, ONE.unitCode));
  });
});
describe("lost, then the large photo alone", () => {
  everyEnd("the large one is asked for anew", async () => {
    await show([line(1), line(2)]);
    await openLarge();
    lose();
    await press(THIS);
    goneOnce();
    await press(W.again);
    return () => press(THIS);
  });
});
describe("lost, then tried again", () => {
  everyEnd("trying again forgets", async () => {
    await show([line(1)]);
    lose();
    await press(THIS);
    return () => press(W.again);
  });
});
describe("lost, then another unit and the first one again", () => {
  everyEnd("the other unit wipes it out", async () => {
    await show([line(1), line(2)], [ONE, TWO]);
    await openLarge();
    lose();
    await pick(ONE);
    await press(W.addThis(TWO.unitCode));
    told.mockClear();
    return () => pick(ONE);
  });
});
describe("lost, then the large photo closed and opened again", () => {
  everyEnd("closing it forgets", async () => {
    await show([line(1), line(2)]);
    await openLarge();
    lose();
    await press(THIS);
    fireEvent.keyDown(top(), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    // Its small one only says that it is not known: the way back is through the next one.
    await openLarge(2);
    await press(W.before);
    expect(top().textContent, "closing it forgets").toContain(NOT_KNOWN);
    return () => press(W.again);
  });
});
describe("lost, then the conversation is read again", () => {
  everyEnd("reading again forgets", async () => {
    const readAgain = await show([line(1)]);
    lose();
    await press(THIS);
    await readAgain();
    return () => press(THIS);
  });
});
describe("read again before the answer came", () => {
  everyEnd("the one on its way is forgotten", async () => {
    const readAgain = await show([line(1)]);
    add.mockReturnValueOnce(new Promise(() => {}));
    await press(THIS);
    await readAgain();
    return () => press(THIS);
  });
});

describe("while «try again» is there", () => {
  it("the large photo does not offer the same unit beside it", async () => {
    await show([line(1), line(2)]);
    await openLarge();
    lose();
    await press(THIS);
    expect(within(top()).getByRole("button", { name: W.again })).toBeTruthy();
    expect(
      within(top()).queryByRole("button", { name: /^Thêm / }),
      "two buttons ask for the same",
    ).toBeNull();
  });
  it("another unit can still take it", async () => {
    add.mockResolvedValueOnce({ ok: false, why: "full" });
    await show([line(1), line(2)], [ONE, TWO]);
    await openLarge();
    await pick(ONE);
    await press(W.addThis(TWO.unitCode));
    expect(add.mock.calls.map(([id, unit]) => [id, unit])).toEqual([
      ["p1", "1"],
      ["p1", "2"],
    ]);
  });
});

describe("what is known by now", () => {
  it("a photo that was never sent is said not to be in", async () => {
    await show([line(1)]);
    everyone({ ok: false, why: "not-mine" })();
    await press(THIS);
    expect(document.body.textContent).toContain(W.notMine);
    expect(document.body.textContent).not.toContain(NOT_KNOWN);
  });
  it("once seen in the unit and taken out again, a refusal says that it is not in", async () => {
    const readAgain = await show([line(1)]);
    lose();
    await press(THIS);
    await readAgain([{ ...line(1), photo: { units: [{ listingId: "1", code: ONE.unitCode }] } }]);
    await readAgain([line(1)]);
    everyone({ ok: false, why: "not-mine" })();
    await press(THIS);
    expect(document.body.textContent, "not known for ever").toContain(W.notMine);
  });
});
