// The two shared waits as they were at 51ea28c0a (tools/e2e_templates/settle.ts), copied verbatim and renamed: the control
// of cho-ngan-mo-xong-that. A case runs the old function on the same page as the new one, so the measure shows the old
// one fails where the new one holds (E2, E3, E5, E6). Only tests/e2e/settle.spec.ts imports it.
import { expect, type Locator, type Page } from "@playwright/test";

import { SETTLE_MS, SHEET, SHEET_BUTTON } from "../../../tools/e2e_templates/settle";

export async function openSheetCu(page: Page): Promise<void> {
  const sheet = page.locator(SHEET);
  const button = page.getByRole("button", { name: SHEET_BUTTON }).first();
  try {
    await expect(async () => {
      if (!(await sheet.first().isVisible())) await button.click({ timeout: 2000 });
      await expect(sheet.first()).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: SETTLE_MS });
  } catch {
    throw new Error("ngan khong mo");
  }
  try {
    await page.waitForFunction(
      () => document.getAnimations().every((a) => a.playState !== "running"),
      undefined,
      { timeout: SETTLE_MS },
    );
  } catch {
    throw new Error("ngan chua dung");
  }
}

export async function shownCu(locator: Locator, name: string): Promise<void> {
  try {
    await expect(locator).toBeVisible({ timeout: SETTLE_MS });
  } catch {
    throw new Error(`${name}: khong hien`);
  }
  try {
    await expect
      .poll(
        () =>
          locator.evaluate(
            (el) =>
              el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
          ),
        { timeout: SETTLE_MS },
      )
      .toBe(0);
  } catch {
    throw new Error(`${name}: chua dung`);
  }
}
