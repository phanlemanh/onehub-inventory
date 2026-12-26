// @vitest-environment jsdom
// What the screen's own tests do not show of the second press (row ZL-3): a button drawn again between two presses, and the keyboard
// right after the mouse. Neither may lose a press.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it } from "vitest";

import { Button } from "@/components/ui/button";

import { useSecondPress } from "./second-press";

afterEach(cleanup);

function Counter() {
  const press = useSecondPress();
  const [n, setN] = useState(0);
  return (
    <div {...press}>
      <Button onClick={() => setN(n + 1)}>{n}</Button>
      <Button onClick={() => setN(n + 10)}>ten</Button>
    </div>
  );
}
const at = { clientX: 300, clientY: 600 };
const press = (what: Element) => {
  fireEvent.pointerDown(what, at);
  fireEvent.click(what, { ...at, detail: 1 });
};

it("the same button, drawn again by the first press, takes the second too", () => {
  render(<Counter />);
  press(screen.getByRole("button", { name: "0" }));
  press(screen.getByRole("button", { name: "1" }));
  expect(screen.getByRole("button", { name: "2" })).toBeDefined();
});

it("the keyboard right after the mouse is a press of its own, on another button too", () => {
  render(<Counter />);
  press(screen.getByRole("button", { name: "0" }));
  const ten = screen.getByRole("button", { name: "ten" });
  fireEvent.keyDown(ten, { key: "Enter" });
  fireEvent.click(ten);
  expect(screen.getByRole("button", { name: "11" })).toBeDefined();
});
