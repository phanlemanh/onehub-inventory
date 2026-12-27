// @vitest-environment jsdom
// Row ZL-2: a screen that fills the App Shell. jsdom lays nothing out, so here: the marks the frame's styles read, that they leave
// with the screen, and what the phone's keyboard does. The heights themselves are measured in tests/e2e/app-shell.spec.ts.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FillFrame } from "./fill-frame";

class Viewport extends EventTarget {
  height = 800;
  scale = 1;
  offsetTop = 0;
}
let viewport: Viewport;
const scrolled = vi.fn();
beforeEach(() => {
  viewport = new Viewport();
  vi.stubGlobal("visualViewport", viewport);
  vi.stubGlobal("innerHeight", 800);
  vi.stubGlobal("scrollTo", scrolled);
  scrolled.mockClear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const height = () => document.documentElement.style.getPropertyValue("--fill-height");
const change = (to: Partial<Pick<Viewport, "height" | "scale" | "offsetTop">>) =>
  act(() => {
    Object.assign(viewport, to);
    viewport.dispatchEvent(new Event("resize"));
  });

it("the styles of the frame are not in a browser-only file: the server draws the shell", () => {
  const file = (name: string) => readFileSync(join(__dirname, name), "utf8");
  expect(file("app-shell.tsx")).toContain('from "./filled"');
  expect(file("filled.ts")).not.toContain("use client");
});

describe("FillFrame", () => {
  it("marks the page as filled, and as covering the bottom bar only when asked", () => {
    const { rerender, container } = render(<FillFrame>a</FillFrame>);
    const frame = container.firstElementChild!;
    expect(frame.getAttribute("data-slot")).toBe("fill-frame");
    expect(frame.hasAttribute("data-covers")).toBe(false);
    rerender(<FillFrame covers>a</FillFrame>);
    expect(frame.hasAttribute("data-covers")).toBe(true);
  });

  it("follows the room the phone's keyboard leaves, and lets go when it closes", () => {
    render(<FillFrame>a</FillFrame>);
    expect(height()).toBe("");
    change({ height: 420, offsetTop: 90 });
    expect(height()).toBe("420px");
    expect(document.querySelector("[data-slot=fill-frame][data-keyboard]")).not.toBeNull();
    expect(scrolled).toHaveBeenCalledWith(0, 0);
    change({ height: 800, offsetTop: 0 });
    expect(height()).toBe("");
    expect(document.querySelector("[data-keyboard]")).toBeNull();
  });

  it("a page made larger with two fingers is not a keyboard", () => {
    render(<FillFrame>a</FillFrame>);
    change({ height: 400, scale: 2, offsetTop: 50 });
    expect(height()).toBe("");
    expect(scrolled).not.toHaveBeenCalled();
  });

  it("leaves nothing behind for the next screen", () => {
    const { unmount } = render(<FillFrame>a</FillFrame>);
    change({ height: 420 });
    unmount();
    expect(height()).toBe("");
    change({ height: 300 });
    expect(height()).toBe("");
  });

  it("works in a browser without a visual viewport", () => {
    vi.stubGlobal("visualViewport", null);
    render(<FillFrame>a</FillFrame>);
    expect(height()).toBe("");
  });
});
