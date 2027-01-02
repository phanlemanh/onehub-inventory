// The columns that wait on the column step (row nap-tep-cot-la-cho-bam-giu), pressed as a person presses them. The browser
// cases written before that row measure what comes after a file's columns are in, so they answer the block first.
import { expect, type Locator, type Page } from "@playwright/test";

export const waitingBlock = (page: Page): Locator => page.locator('[data-slot="cot-chua-vao"]');
export const waitingLines = (page: Page): Locator => page.locator('[data-slot="cot-cho"]');
export const waitingLine = (page: Page, name: string): Locator =>
  waitingLines(page).filter({ has: page.locator("span:first-child", { hasText: name }) });
/** The one press for every column not asked by itself: «Giữ cả N cột», or «Bỏ cả N cột». */
export const togetherButton = (page: Page, what: "giu-ca" | "bo-ca"): Locator =>
  waitingBlock(page).locator(`[data-nut="${what}"]`);

/** On the column step: «Giữ» on every column that waits, the ones asked by themselves first. None waits: no press. */
export async function keepWaiting(page: Page): Promise<void> {
  await expect(page.locator('[data-slot="ghep-cot-chuan"]')).toBeVisible({ timeout: 30_000 });
  const lines = waitingLines(page);
  for (let left = await lines.count(); left > 0; left = await lines.count()) {
    const alone = lines.and(page.locator('[data-nhom="nguoi"]'));
    const isAlone = (await alone.count()) > 0;
    await (
      isAlone ? alone.first().getByRole("button").first() : togetherButton(page, "giu-ca")
    ).click();
    // The next press waits for the server's new table: counting before it comes back finds the line just answered.
    await expect(lines).toHaveCount(isAlone ? left - 1 : 0, { timeout: 30_000 });
  }
}
