// Row 16 (gui-link) in the browser: ticking units on Inventory and the stand-in device, shared by the sample company's
// spec (tests/e2e/gui-link.spec.ts) and the lane's Postgres spec (tests/e2e-db/gui-link.spec.ts).
import type { Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { SEND_COPY } from "../../src/modules/sharing/ui/send-copy";

const UNIT = label("Unit").toLocaleLowerCase("vi");
export const PICK_PREFIX = SEND_COPY.pickLabel("", UNIT);

/** How the stand-in device answers «Gửi»: its share sheet sends, is closed, or there is none (the clipboard copies). */
export type DeviceAnswer = "share" | "cancel" | "copy";

/** Puts the stand-in share sheet and clipboard on every page load; `answer` sets how the next «Gửi» goes. */
export async function standInDevice(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __answer: string; __seen: { kind: string; url?: string }[] };
    w.__answer = "share";
    w.__seen = [];
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => void w.__seen.push({ kind: "copy", url: text }) },
    });
    const share = async (data: { url?: string }) => {
      w.__seen.push({ kind: "share", url: data.url });
      if (w.__answer === "cancel") throw new DOMException("closed", "AbortError");
    };
    Object.defineProperty(navigator, "share", {
      configurable: true,
      get: () => (w.__answer === "copy" ? undefined : share),
    });
  });
}
export const answer = (page: Page, how: DeviceAnswer) =>
  page.evaluate((how) => {
    (window as unknown as { __answer: string }).__answer = how;
  }, how);
export const seen = (page: Page) =>
  page.evaluate(() => (window as unknown as { __seen: { kind: string; url?: string }[] }).__seen);

export const tickOf = (page: Page, code: string) =>
  page
    .getByRole("checkbox", { name: SEND_COPY.pickLabel(code, UNIT), exact: true })
    .filter({ visible: true });
/** The codes of the units whose tick boxes are on the page, in the order shown. */
export async function shownCodes(page: Page): Promise<string[]> {
  const names = await page
    .getByRole("checkbox", { name: new RegExp(`^${PICK_PREFIX}`) })
    .filter({ visible: true })
    .evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? ""));
  return names.map((n) => n.slice(PICK_PREFIX.length));
}
/** The strip under the toolbar on a computer, the bar above the bottom bar on a phone. */
export const stripOf = (page: Page, phone: boolean) =>
  page.locator(`[data-slot="send-strip"][data-place="${phone ? "bar" : "strip"}"]`);
export const panelOf = (page: Page) =>
  page.locator('[data-slot="send-panel"]').filter({ visible: true });
