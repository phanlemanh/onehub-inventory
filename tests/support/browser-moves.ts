// The browser's back and forward as a browser tells them, in a file that imports this. An event sent to the window itself is
// told to the window's listeners in the order they came, whether they capture or not (measured in Chromium 158,
// 2026-12-28); jsdom tells those that capture first, so one that comes after the app's router looks heard in time there.
// The router's own is here from the start of the file, as in the app: after src/instrumentation-client.ts, before any page.
import { afterEach, beforeEach } from "vitest";

import "../../src/instrumentation-client";

const inTurn =
  (as: typeof window.addEventListener) =>
  (type: string, hear: EventListener, how?: boolean | AddEventListenerOptions): void =>
    as(type, hear, type === "popstate" ? { ...Object(how), capture: false } : how);
Object.assign(window, {
  addEventListener: inTurn(window.addEventListener),
  removeEventListener: inTurn(window.removeEventListener),
});

let router: (() => void) | null = null;
window.addEventListener("popstate", () => router?.());

/** `hears` is what the app's router does with a move of the browser that nobody kept from it. */
export function withRouter(hears: () => void): void {
  beforeEach(() => void (router = hears));
  afterEach(() => void (router = null));
}
