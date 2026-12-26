// @vitest-environment jsdom
// The second press of a double one belongs to what the first landed on (second-press.ts), and to nothing else on the screen.
import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";

import { pressedAt, pressesKeepTime } from "../../../tests/event-clock";
import { OWN_PRESS_MS } from "./own-press";
import { useSecondPress } from "./second-press";
import { TouchTarget } from "./touch-target";

pressesKeepTime();
const sent = vi.fn();
beforeEach(() => {
  vi.useFakeTimers();
  sent.mockReset();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const by = (name: string) => screen.getByTestId(name);
const down = (on: Element, x = 100, y = 100) =>
  act(async () => void fireEvent.pointerDown(on, { clientX: x, clientY: y }));
const up = (on: Element) => act(async () => void fireEvent.click(on, { detail: 1 }));
const press = async (on: Element, x?: number, y?: number) => (await down(on, x, y), up(on));

/** One place on the screen: what is pressed goes, and «send» stands there. */
function Screen() {
  const [open, setOpen] = useState(false);
  const goes = () => setOpen(true);
  return (
    <div {...useSecondPress()}>
      {open ? (
        <TouchTarget key="another button, not the same one drawn again">
          <Button data-testid="send" onClick={sent}>
            send
          </Button>
        </TouchTarget>
      ) : (
        <>
          <TouchTarget>
            <Button data-testid="row" onClick={goes} />
          </TouchTarget>
          <div role="menuitem" data-testid="item" onClick={goes} />
          <div data-slot="dialog-overlay" data-testid="backdrop" onClick={goes} />
          <p data-testid="words" onClick={goes} />
        </>
      )}
    </div>
  );
}
const edge = (name: string) => by(name).parentElement!;

it.each([
  ["button, then button", () => by("row"), () => by("send")],
  ["button, then the edge of a button", () => by("row"), () => edge("send")],
  ["the edge of a button, then button", () => edge("row"), () => by("send")],
  ["edge, then edge", () => edge("row"), () => edge("send")],
  ["an item of a menu, then button", () => by("item"), () => by("send")],
  ["what is behind a dialog, then button", () => by("backdrop"), () => by("send")],
])("%s: the second press presses nothing", async (_, first, second) => {
  render(<Screen />);
  await press(first());
  await pass(150);
  await press(second(), 110, 95);
  expect(sent, "the second press landed on another button").not.toHaveBeenCalled();
  await pass(150);
  await press(second());
  expect(sent, "a third one belongs to the first too").not.toHaveBeenCalled();
  await pass(OWN_PRESS_MS);
  await press(second());
  expect(sent, "a press of its own is lost").toHaveBeenCalledOnce();
});
it("the first was held: the time counts from when it was let go", async () => {
  render(<Screen />);
  await down(by("row"));
  await pass(OWN_PRESS_MS + 100);
  await up(by("row"));
  await pass(150);
  await press(by("send"));
  expect(sent).not.toHaveBeenCalled();
});
it("the page was busy and heard of the second one late", async () => {
  render(<Screen />);
  await press(by("row"));
  const at = performance.now() + 150;
  await pass(OWN_PRESS_MS + 100);
  const on = by("send");
  await act(async () => {
    fireEvent(on, pressedAt(createEvent.pointerDown(on, { clientX: 100, clientY: 100 }), at));
    fireEvent(on, pressedAt(createEvent.click(on, { detail: 2 }), at + 80));
  });
  expect(sent, "made at once, heard late, taken for a new one").not.toHaveBeenCalled();
});
it.each([
  ["somewhere else", () => by("row"), 200],
  ["after a tap beside every button", () => by("words"), 100],
])("%s, it is a press of its own", async (_, first, x) => {
  render(<Screen />);
  await press(first());
  await pass(150);
  await press(by("send"), x);
  expect(sent, "a press of its own is lost").toHaveBeenCalledOnce();
});
it("a finger that went on to scroll pressed nothing", async () => {
  render(<Screen />);
  await press(by("row"), 100, 300);
  await down(by("send"));
  await act(async () => void fireEvent.pointerCancel(by("send")));
  await pass(150);
  await press(by("send"));
  expect(sent, "a press after scrolling is lost").toHaveBeenCalledOnce();
});
it("a finger that went on to scroll from one button leaves the next one free", async () => {
  render(<Screen />);
  await down(by("row"));
  await act(async () => void fireEvent.pointerCancel(by("row")));
  await pass(150);
  await press(by("item"));
  expect(screen.queryByTestId("send"), "a press after scrolling is lost").not.toBeNull();
});
it("the keyboard is never held back", async () => {
  render(<Screen />);
  await press(by("row"));
  await down(by("send"));
  await act(async () => {
    fireEvent.keyDown(by("send"), { key: "Enter" });
    fireEvent.click(by("send"), { detail: 0 });
  });
  expect(sent).toHaveBeenCalledOnce();
});
it("the same button pressed twice is pressed twice, drawn again in between or not", async () => {
  function Counts() {
    const [n, setN] = useState(0);
    return (
      <div {...useSecondPress()}>
        <Button data-testid="same" onClick={() => setN(n + 1)}>
          {n}
        </Button>
      </div>
    );
  }
  render(<Counts />);
  await press(by("same"));
  await pass(100);
  await press(by("same"));
  expect(by("same").textContent, "a press on the same button is lost").toBe("2");
});
