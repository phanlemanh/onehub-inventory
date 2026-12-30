// @vitest-environment jsdom
// Row hom-nay-dung-khung-chung: the ResizeObserver that Today's older tests are given (tests/hom-nay-kho.ts) tells what a browser
// tells. One that says nothing would leave every measure of the record frame untested there.
import { act, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { setWidth } from "../hom-nay-kho";
import { SizeObserver } from "../support/size-observer";

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
});

/** An element that is `width` wide until a case says another. */
function region(width: number) {
  const el = document.createElement("div");
  document.body.append(el);
  const at = { width };
  el.getBoundingClientRect = () => ({ width: at.width, height: 40 }) as DOMRect;
  return { el, at };
}
const laidOut = () => act(async () => {});

describe("the size of a region, as a page hears of it", () => {
  /** Every width it was told, in turn. */
  function watched(width: number) {
    const { el, at } = region(width);
    const told: number[] = [];
    const observer = new SizeObserver(([entry]) => told.push(entry!.contentRect.width));
    observer.observe(el);
    return { el, at, told, observer };
  }

  it("is told once it is watched, and again after the window or the page changed it", async () => {
    const { el, at, told } = watched(1100);
    expect(told, "a browser never answers before the page is laid out").toEqual([]);
    await laidOut();
    expect(told).toEqual([1100]);
    at.width = 800;
    window.dispatchEvent(new Event("resize"));
    expect(told).toEqual([1100, 800]);
    at.width = 480;
    el.style.marginRight = "320px";
    await laidOut();
    expect(told).toEqual([1100, 800, 480]);
  });

  it("is not told while it stays the same, nor of a region that has none", async () => {
    const [same, none] = [watched(1100), region(0)];
    none.el.getBoundingClientRect = () => ({ width: 0, height: 0 }) as DOMRect;
    const heard = vi.fn();
    new SizeObserver(heard).observe(none.el);
    await laidOut();
    window.dispatchEvent(new Event("resize"));
    same.el.dataset["open"] = "true";
    await laidOut();
    expect(same.told).toEqual([1100]);
    expect(heard).not.toHaveBeenCalled();
  });

  it.each(["unobserve", "disconnect"] as const)("is not told after %s", async (way) => {
    const { el, at, told, observer } = watched(1100);
    await laidOut();
    observer[way](el);
    at.width = 480;
    window.dispatchEvent(new Event("resize"));
    el.style.marginRight = "320px";
    await laidOut();
    expect(told).toEqual([1100]);
  });
});

it("a test that sets the window's width has one, and keeps the browser's own where there is one", () => {
  vi.stubGlobal("ResizeObserver", undefined);
  setWidth(false);
  expect(globalThis.ResizeObserver).toBe(SizeObserver);
  class Own extends SizeObserver {}
  vi.stubGlobal("ResizeObserver", Own);
  setWidth(true);
  expect(globalThis.ResizeObserver).toBe(Own);
  vi.unstubAllGlobals();
});
