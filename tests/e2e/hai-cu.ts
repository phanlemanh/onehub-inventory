// Two presses one after the other, for every test that says something about a double click, a double tap or a key pressed
// twice. The page tells such a pair by the time of the presses themselves (src/components/candidate/own-press.ts and
// second-press.ts), so a test that only waits between them measures how busy the machine is: 400 ms asked for came to more
// than 600 on GitHub (27/12/2026), and the second press was rightly taken for one of its own. Here the time is written into
// the press: however late the machine sends it, the page hears of the pair the test meant. Never presses again by itself.
import { expect as asFast, type Page, type TestInfo } from "@playwright/test";

export interface Spot {
  x: number;
  y: number;
}
/** `after`: ms from the first press, or from the time the hand was given; `held`: how long it stays down. */
export type PacedPress = (at: Spot, after?: number, held?: number) => Promise<void>;

/** How many times slower the page runs, to see that a case does not go by the machine; unset, as it is. */
export const SLOW = Number(process.env["CPU_RATE"] ?? 1);
/** What a page slowed on purpose shows comes as much later: every wait of its cases is that much longer, 5 seconds as it is. */
export const expect = asFast.configure({ timeout: 5_000 * SLOW });
export async function slowed(page: Page, info: TestInfo): Promise<void> {
  if (SLOW === 1) return;
  info.setTimeout(info.timeout * SLOW);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
}

/** Seconds since 1970, as the browser wants them, `after` ms from the first press. */
function clock(from?: number) {
  let first = from;
  return (after: number) => ((first ??= Date.now()) + after) / 1000;
}

export async function pacedMouse(page: Page, from?: number): Promise<PacedPress> {
  const cdp = await page.context().newCDPSession(page);
  const at = clock(from);
  return async ({ x, y }, after = 0, held = 0) => {
    await page.mouse.move(x, y);
    const send = "Input.dispatchMouseEvent";
    const one = { x, y, button: "left", clickCount: 1 } as const;
    await cdp.send(send, { type: "mousePressed", ...one, timestamp: at(after) });
    if (held > 0) await page.waitForTimeout(held);
    await cdp.send(send, { type: "mouseReleased", ...one, timestamp: at(after + held) });
  };
}

/** The page needs `hasTouch`. */
export async function pacedFinger(page: Page, from?: number): Promise<PacedPress> {
  const cdp = await page.context().newCDPSession(page);
  const at = clock(from);
  return async ({ x, y }, after = 0, held = 0) => {
    const send = "Input.dispatchTouchEvent";
    await cdp.send(send, { type: "touchStart", touchPoints: [{ x, y }], timestamp: at(after) });
    if (held > 0) await page.waitForTimeout(held);
    await cdp.send(send, { type: "touchEnd", touchPoints: [], timestamp: at(after + held) });
  };
}

const KEYS = {
  Enter: { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" },
  Space: { key: " ", code: "Space", windowsVirtualKeyCode: 32, text: " " },
};
/** A key; `held`: how long it stays down, by the machine and by the time written into it. */
export async function pacedKey(page: Page, name: keyof typeof KEYS, from?: number) {
  const cdp = await page.context().newCDPSession(page);
  const at = clock(from);
  const { text, ...key } = KEYS[name];
  return async (after = 0, held = 0) => {
    const send = "Input.dispatchKeyEvent";
    await cdp.send(send, { type: "keyDown", ...key, text, timestamp: at(after) });
    if (held > 0) await page.waitForTimeout(held);
    await cdp.send(send, { type: "keyUp", ...key, timestamp: at(after + held) });
  };
}

/**
 * Listens for something to come up, before the press that brings it: the answer gives when it did, since 1970. A second press
 * on what a server's answer brought is timed from there.
 */
export async function comesUp(
  page: Page,
  selector: string,
  words = "",
): Promise<() => Promise<number>> {
  const seen = await page.evaluateHandle(
    ([selector, words]) => {
      const up = () =>
        [...document.querySelectorAll(selector!)].some((el) => el.textContent!.includes(words!));
      const now = () => performance.timeOrigin + performance.now();
      return {
        at: new Promise<number>((done) => {
          if (up()) throw new Error(`it is up already: ${selector} ${words}`);
          const look = new MutationObserver(() => {
            if (!up()) return;
            look.disconnect();
            done(now());
          });
          look.observe(document, { subtree: true, childList: true, characterData: true });
        }),
      };
    },
    [selector, words],
  );
  return () => seen.evaluate(({ at }) => at);
}
