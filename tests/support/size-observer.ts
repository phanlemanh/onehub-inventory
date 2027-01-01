// A browser's ResizeObserver, which jsdom lacks (row hom-nay-dung-khung-chung). An empty one would hide every fault of a
// frame that measures the list beside it, so this one tells what a browser tells: the size of a watched element once it has
// one, and again each time that size is another. jsdom lays nothing out: a size is what the element's own
// `getBoundingClientRect` says, and it is read again where a browser would lay the page out anew: once the element is
// watched, when the page changes and when the window does.
import { act } from "@testing-library/react";

type Size = Pick<ResizeObserverSize, "inlineSize" | "blockSize">;
const NONE: Size = { inlineSize: 0, blockSize: 0 };

const sizeOf = (el: Element): Size => {
  const { width = 0, height = 0 } = el.getBoundingClientRect();
  return { inlineSize: width, blockSize: height };
};
const same = (a: Size, b: Size) => a.inlineSize === b.inlineSize && a.blockSize === b.blockSize;

export class SizeObserver implements ResizeObserver {
  /** The watched elements, each with the size last told of it. */
  #told = new Map<Element, Size>();
  #page = new MutationObserver(() => this.#measure());
  #onResize = () => this.#measure();

  constructor(private readonly tell: ResizeObserverCallback) {}

  observe(el: Element): void {
    if (this.#told.size === 0) {
      this.#page.observe(document, { attributes: true, childList: true, subtree: true });
      window.addEventListener("resize", this.#onResize);
    }
    this.#told.set(el, NONE);
    queueMicrotask(this.#onResize);
  }

  unobserve(el: Element): void {
    this.#told.delete(el);
    if (this.#told.size === 0) this.disconnect();
  }

  disconnect(): void {
    this.#told.clear();
    this.#page.disconnect();
    window.removeEventListener("resize", this.#onResize);
  }

  #measure(): void {
    const changed = [...this.#told]
      .map(([target, told]) => ({ target, told, now: sizeOf(target) }))
      .filter(({ told, now }) => !same(told, now));
    if (changed.length === 0) return;
    for (const { target, now } of changed) this.#told.set(target, now);
    const entries = changed.map(({ target, now }): ResizeObserverEntry => ({
      target,
      contentRect: target.getBoundingClientRect(),
      borderBoxSize: [now],
      contentBoxSize: [now],
      devicePixelContentBoxSize: [now],
    }));
    act(() => this.tell(entries, this));
  }
}

/** Gives the page a ResizeObserver where the browser of the test has none. */
export function watchesSizes(): void {
  globalThis.ResizeObserver ??= SizeObserver;
}
