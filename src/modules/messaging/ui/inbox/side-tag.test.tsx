// @vitest-environment jsdom
// Row ZL-8a, AC-12 (ST-inbox-chua-ro-phia): a line of somebody who sells and buys at once, and the two buttons a team lead has.
import { readFileSync } from "node:fs";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";

import { SideTag } from "./side-tag";

afterEach(cleanup);
const UNCLEAR = LABELS.EntrySideUnclear.pref;
const OWN = LABELS.EntryAboutOwnUnit.pref;
const BUYING = LABELS.EntryAboutBuying.pref;
/** 09:12 in Vietnam. */
const AT = "2026-12-24T02:12:00.000Z";

const show = (side: "unclear" | "list" | "buyer", onTag = vi.fn().mockResolvedValue(undefined)) => {
  render(<SideTag side={side} at={AT} onTag={onTag} />);
  return onTag;
};
const button = (name: string) => screen.getByRole("button", { name });
const pressed = () => [OWN, BUYING].map((name) => button(name).getAttribute("aria-pressed"));

it("says the approved words, and which message it is about to whoever hears it", () => {
  show("unclear");
  // The words are labels; the owner approved them in this row of the design's state table.
  const design = readFileSync("_acceptance/ket-ban-va-nhan-tin-khach/design.md", "utf8");
  const row = design.split("\n").find((one) => one.startsWith("| ST-inbox-chua-ro-phia "));
  for (const words of [UNCLEAR, OWN, BUYING]) expect(row).toContain(`«${words}»`);
  expect(screen.getByText(UNCLEAR).closest(".invisible, [aria-hidden=true]")).toBeNull();
  expect(screen.getByRole("group", { name: `${UNCLEAR}, tin lúc 09:12` })).toBeTruthy();
  expect(pressed()).toEqual(["false", "false"]);
});

it.each([
  ["list", ["true", "false"]],
  ["buyer", ["false", "true"]],
] as const)("placed on the %s side: the mark goes, both buttons stay", (side, which) => {
  show(side);
  // It keeps its room, and nobody sees or hears it.
  const mark = screen.getByText(UNCLEAR);
  expect(mark.closest(".invisible"), "the mark is still seen").not.toBeNull();
  expect(mark.closest("[aria-hidden=true]"), "the mark is still heard").not.toBeNull();
  expect(pressed()).toEqual(which);
});

it.each([
  [OWN, "list"],
  [BUYING, "buyer"],
] as const)(
  "«%s» places it on the %s side, once however often it is pressed",
  async (name, side) => {
    let end = () => {};
    const onTag = show(
      "unclear",
      vi.fn(() => new Promise<void>((resolve) => (end = resolve))),
    );
    const [one, other] = [button(name), button(name === OWN ? BUYING : OWN)];
    // Two presses before the screen is drawn again, then one more on each while the answer is on its way.
    act(() => {
      one.click();
      one.click();
    });
    fireEvent.click(one);
    fireEvent.click(other);
    expect(onTag.mock.calls).toEqual([[side]]);
    await act(async () => end());
  },
);

it("a wrong choice is put right by the other button, and the same one again does nothing", async () => {
  const onTag = show("list");
  await act(async () => void fireEvent.click(button(OWN)));
  expect(onTag).not.toHaveBeenCalled();
  await act(async () => void fireEvent.click(button(BUYING)));
  expect(onTag.mock.calls).toEqual([["buyer"]]);
});

it("a press that placed nothing can be made again", async () => {
  const onTag = show("unclear");
  await act(async () => void fireEvent.click(button(OWN)));
  await act(async () => void fireEvent.click(button(OWN)));
  expect(onTag).toHaveBeenCalledTimes(2);
});

it("on a narrow phone the mark takes a line of its own and the two buttons stay side by side", () => {
  show("unclear");
  const pair = button(OWN).closest("[data-slot=side-choices]");
  expect(pair?.contains(button(BUYING))).toBe(true);
  expect(pair?.contains(screen.getByText(UNCLEAR))).toBe(false);
});

it("no button is ever out of reach of the keyboard", () => {
  show(
    "unclear",
    vi.fn(() => new Promise(() => {})),
  );
  fireEvent.click(button(OWN));
  for (const one of screen.getAllByRole("button")) expect(one.hasAttribute("disabled")).toBe(false);
});

// Two clicks in one breath: the line is placed by the first, and the second must find the same button under the mouse, or it places a
// line of the owner on the side of whoever looks after the buyers. Nothing that goes may therefore stand before the two buttons.
it("nothing before the two buttons goes when the line is placed", () => {
  const before = () => {
    const pair = button(OWN).closest("[data-slot=side-choices]")!;
    return [...pair.parentElement!.children]
      .slice(0, [...pair.parentElement!.children].indexOf(pair))
      .map((one) => one.tagName);
  };
  const { rerender } = render(<SideTag side="unclear" at={AT} onTag={vi.fn()} />);
  const first = before();
  rerender(<SideTag side="list" at={AT} onTag={vi.fn()} />);
  expect(before(), "the buttons moved under the mouse").toEqual(first);
});
