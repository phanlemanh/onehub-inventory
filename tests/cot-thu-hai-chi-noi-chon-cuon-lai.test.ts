// @vitest-environment jsdom
/**
 * Round 5 of IA-3, E12 at 1024 (tests/e2e/chuan-hoa-mo-can.spec.ts:752): a row opened from the address was scrolled into
 * view, then the region measured its toolbar and status chips into `--strip-height` and the viewport shrank under the
 * row. The browser case depends on timing; this one does not: the viewport's height and its resize are driven by hand.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { scrollRowIntoView } from "../src/components/candidate/data-region";

/** The resize observers the code under test made, so a case can say «the viewport changed size now». */
const observers: { fire: () => void; on: boolean }[] = [];

class FakeResizeObserver {
  private readonly entry: { fire: () => void; on: boolean };
  constructor(callback: () => void) {
    this.entry = { fire: callback, on: false };
    observers.push(this.entry);
  }
  observe() {
    this.entry.on = true;
  }
  unobserve() {}
  disconnect() {
    this.entry.on = false;
  }
}

/** Tells every observer still watching that the viewport changed size. */
const resized = () => observers.filter((o) => o.on).forEach((o) => o.fire());

/** A region box: its grid viewport of a height the case sets, with one drawn cell per row id. */
function regionWith(rowIds: string[]) {
  let height = 480;
  const box = document.createElement("div");
  const viewport = document.createElement("div");
  viewport.setAttribute("data-slot", "scroll-area-viewport");
  Object.defineProperty(viewport, "clientHeight", { get: () => height });
  const body = document.createElement("tbody");
  const cells = new Map<string, { scrollIntoView: ReturnType<typeof vi.fn> }>();
  for (const id of rowIds) {
    const tr = document.createElement("tr");
    tr.setAttribute("data-row-id", id);
    const td = document.createElement("td");
    td.setAttribute("data-col-id", "c");
    const scroll = vi.fn();
    td.scrollIntoView = scroll;
    cells.set(id, { scrollIntoView: scroll });
    tr.append(td);
    body.append(tr);
  }
  viewport.append(body);
  box.append(viewport);
  document.body.append(box);
  return {
    box,
    viewport,
    scrolls: (id: string) => cells.get(id)!.scrollIntoView.mock.calls.length,
    setHeight: (h: number) => {
      height = h;
      resized();
    },
  };
}

describe("a row opened from the address stays in view while the region settles its height", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    observers.length = 0;
    document.body.replaceChildren();
  });

  it("the viewport shrinks after the first scroll: the row is brought back into view", () => {
    const region = regionWith(["r"]);
    scrollRowIntoView(region.box, "r", "c", () => 0);
    expect(region.scrolls("r")).toBe(1);
    region.setHeight(444);
    expect(region.scrolls("r")).toBe(2);
  });

  it("a viewport that does not shrink causes no extra scroll", () => {
    const region = regionWith(["r"]);
    scrollRowIntoView(region.box, "r", "c", () => 0);
    region.setHeight(480);
    region.setHeight(520);
    expect(region.scrolls("r")).toBe(1);
  });

  it("a person's own move ends the hold: the grid is theirs to scroll", () => {
    for (const move of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      const region = regionWith(["r"]);
      scrollRowIntoView(region.box, "r", "c", () => 0);
      region.viewport.dispatchEvent(new Event(move, { bubbles: true }));
      region.setHeight(400);
      expect(region.scrolls("r"), move).toBe(1);
    }
  });

  it("the hold ends after one second", () => {
    const region = regionWith(["r"]);
    scrollRowIntoView(region.box, "r", "c", () => 0);
    vi.advanceTimersByTime(1000);
    region.setHeight(400);
    expect(region.scrolls("r")).toBe(1);
  });

  it("opening another row ends the hold of the row before", () => {
    const region = regionWith(["r", "s"]);
    scrollRowIntoView(region.box, "r", "c", () => 0);
    scrollRowIntoView(region.box, "s", "c", () => 1);
    region.setHeight(400);
    expect(region.scrolls("r")).toBe(1);
    expect(region.scrolls("s")).toBe(2);
  });
});
