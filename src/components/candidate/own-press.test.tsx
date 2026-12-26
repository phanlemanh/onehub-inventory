// @vitest-environment jsdom
// The press that brings a question up is not its answer (own-press.ts): counted by the clock of the press, from when the
// question is drawn, and again for each new one.
import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { FRAME_MS, pressedAt, pressesKeepTime } from "../../../tests/event-clock";
import { OWN_PRESS_MS, useOwnPress } from "./own-press";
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
const answer = () => screen.getByRole("button", { name: "send" });
const point = (on: Element = answer()) =>
  act(async () => {
    fireEvent.pointerDown(on);
    fireEvent.click(on, { detail: 1 });
  });

function Asked({ by, children }: { by: string | null; children?: ReactNode }) {
  const press = useOwnPress(by);
  return <span {...press.guard}>{children ?? <Button onClick={() => sent(by)}>send</Button>}</span>;
}

it("asks one thing, then another in the same place: each is read before it is answered", async () => {
  const { rerender } = render(<Asked by="A" />);
  await point();
  expect(sent, "answered by the press that asked").not.toHaveBeenCalled();
  await pass(OWN_PRESS_MS + FRAME_MS);
  rerender(<Asked by="B" />);
  await point();
  expect(sent, "the new question answered by a press on the old one").not.toHaveBeenCalled();
  await pass(OWN_PRESS_MS + FRAME_MS);
  await point();
  expect(sent).toHaveBeenCalledExactlyOnceWith("B");
});
it("the same question drawn again does not start the time again", async () => {
  const { rerender } = render(<Asked by="A" />);
  await pass(OWN_PRESS_MS + FRAME_MS);
  rerender(<Asked by="A" />);
  await point();
  expect(sent, "a press after reading is lost").toHaveBeenCalledOnce();
});
it("nothing is asked: a press goes at once", async () => {
  const { rerender } = render(<Asked by="A" />);
  rerender(<Asked by={null} />);
  await point();
  expect(sent).toHaveBeenCalledOnce();
});
it("a button that stays and means something else is told so", async () => {
  function Stays() {
    const press = useOwnPress("A");
    return (
      <span {...press.guard}>
        <Button onClick={() => (sent(), press.shown())}>send</Button>
      </span>
    );
  }
  render(<Stays />);
  await pass(OWN_PRESS_MS + FRAME_MS);
  await point();
  await point();
  expect(sent, "pressed again before it was read").toHaveBeenCalledOnce();
});

// The time of the press is what counts: the page, busy with the first press, hears of the second long after.
it("a second press the page heard of late is still the second press", async () => {
  render(<Asked by="A" />);
  await pass(FRAME_MS);
  const at = performance.now() + 150;
  await pass(OWN_PRESS_MS + 100);
  await act(async () => {
    fireEvent(answer(), pressedAt(createEvent.pointerDown(answer()), at));
    fireEvent(answer(), pressedAt(createEvent.click(answer(), { detail: 2 }), at + 80));
  });
  expect(sent, "a press made at once, heard late, was taken for a new one").not.toHaveBeenCalled();
});
it("a question that takes long to be drawn is not read meanwhile", async () => {
  const frames: FrameRequestCallback[] = [];
  vi.stubGlobal("requestAnimationFrame", (draw: FrameRequestCallback) => frames.push(draw));
  render(<Asked by="A" />);
  await pass(OWN_PRESS_MS + 100);
  await point();
  frames.forEach((draw) => draw(performance.now()));
  await point();
  vi.unstubAllGlobals();
  expect(sent, "pressed before, or just as, it was drawn").not.toHaveBeenCalled();
  await pass(OWN_PRESS_MS);
  await point();
  expect(sent).toHaveBeenCalledOnce();
});

it("a button that sends a form sends nothing early, and once later", async () => {
  render(
    <form onSubmit={(e) => (e.preventDefault(), sent())}>
      <Asked by="A">
        <Button type="submit">send</Button>
      </Asked>
    </form>,
  );
  await point();
  expect(sent, "the browser sent the form by itself").not.toHaveBeenCalled();
  await pass(OWN_PRESS_MS + FRAME_MS);
  await point();
  expect(sent).toHaveBeenCalledOnce();
});
it("the empty edge of a touch target is the button, early and later", async () => {
  render(
    <Asked by="A">
      <TouchTarget>
        <Button onClick={sent}>send</Button>
      </TouchTarget>
    </Asked>,
  );
  const edge = answer().parentElement!;
  await point(edge);
  expect(sent, "a tap on the edge went through").not.toHaveBeenCalled();
  await pass(OWN_PRESS_MS + FRAME_MS);
  await point(edge);
  expect(sent).toHaveBeenCalledOnce();
});

// Row NQ-C: a space typed in the box before was taken for a press of Space on the button that came later.
function Typed() {
  const [open, setOpen] = useState(false);
  const press = useOwnPress(open);
  return (
    <div {...press.guard}>
      <Input onKeyDown={(e) => e.key === "Enter" && !press.key(e) && setOpen(true)} />
      {open && <Button onClick={() => sent()}>send</Button>}
    </div>
  );
}
it.each([
  ["without a space, then Enter", ["2"], true],
  ["with a space, then Enter", ["2", " ", "t"], true],
  ["with a space, then a screen reader's press", ["2", " ", "t"], false],
])("typed %s: one press after reading sends once", async (_, keys, enter) => {
  render(<Typed />);
  for (const key of [...keys, "Enter"])
    await act(async () => void fireEvent.keyDown(screen.getByRole("textbox"), { key }));
  await pass(OWN_PRESS_MS + FRAME_MS);
  await act(async () => {
    if (enter) expect(fireEvent.keyDown(answer(), { key: "Enter" })).toBe(true);
    fireEvent.click(answer(), { detail: 0 });
  });
  expect(sent, "a press after reading is lost").toHaveBeenCalledOnce();
});
it("Space pressed again at once, and held, is stopped as it comes up", async () => {
  render(<Asked by="A" />);
  await act(async () => void fireEvent.keyDown(answer(), { key: " " }));
  await pass(OWN_PRESS_MS + 100);
  await act(async () => {
    fireEvent.keyDown(answer(), { key: " ", repeat: true });
    fireEvent.click(answer(), { detail: 0 });
  });
  expect(sent).not.toHaveBeenCalled();
});
it("a button that was away comes back: read again before it is pressed, also with words of one's own beside it", async () => {
  function Comes({ here }: { here: boolean }) {
    const [typed, setTyped] = useState("");
    const press = useOwnPress(typed ? null : "A", here);
    return (
      <>
        <Input aria-label="words" value={typed} onChange={(e) => setTyped(e.target.value)} />
        <span {...press.guard}>
          {here ? <Button onClick={() => sent(typed)}>send</Button> : null}
        </span>
      </>
    );
  }
  const type = (value: string) =>
    act(async () => void fireEvent.change(screen.getByLabelText("words"), { target: { value } }));
  const { rerender } = render(<Comes here />);
  await type("a");
  await point();
  expect(sent, "a button that never went away waits").toHaveBeenCalledOnce();
  sent.mockReset();
  rerender(<Comes here={false} />);
  await pass(5_000);
  rerender(<Comes here />);
  await pass(100);
  await point();
  expect(sent, "sent by the press that was for what stood there").not.toHaveBeenCalled();
  await type("ab");
  await point();
  expect(sent, "a letter typed gives the press away").not.toHaveBeenCalled();
  await pass(OWN_PRESS_MS + FRAME_MS - 100);
  await type("abc");
  await point();
  expect(sent, "a letter typed starts the time again").toHaveBeenCalledExactlyOnceWith("abc");
});
