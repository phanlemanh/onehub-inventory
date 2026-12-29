// Rows ZL-7 (the-can-va-anh-chu-gui, E9) and ZL-8a (ket-ban-va-nhan-tin-khach, E10): the inbox on a screen too low for its column.
import { expect, type Page } from "@playwright/test";

/** A phone with its keyboard open leaves about as much as the first two; the last is a phone on its side. */
export const LOW = [
  [390, 430],
  [360, 400],
  [667, 375],
] as const;
const column = (page: Page) =>
  page
    .getByRole("textbox", { name: "Tin nhắn", includeHidden: true })
    .locator("xpath=ancestor::section[1]");
export const over = (page: Page) =>
  column(page).evaluate((el) => el.scrollHeight - el.clientHeight);
/** Whether a finger put on the middle of «Gửi» would land on it, all of it on the part of the page that shows. */
export const sendShows = (page: Page) =>
  page.getByRole("button", { name: "Gửi", exact: true }).evaluate((el) => {
    const { x, y, width, height, bottom } = el.getBoundingClientRect();
    const hit = document.elementFromPoint(x + width / 2, y + height / 2);
    return (
      bottom <= (window.visualViewport?.height ?? innerHeight) && hit !== null && el.contains(hit)
    );
  });

/**
 * Rolls down over the part of the column that shows until «Gửi» does. A tall card takes the first roll for itself, as it does a
 * finger. Not by hover(): that one moves even what a hand cannot.
 */
export async function rollToSend(page: Page, message: string): Promise<void> {
  const { x, width: w } = (await column(page).boundingBox())!;
  const high = await page.evaluate(() => window.visualViewport?.height ?? innerHeight);
  await page.mouse.move(x + w / 2, high * 0.75);
  const roll = async () => {
    if (await sendShows(page)) return true;
    await page.mouse.wheel(0, 2_000);
    return false;
  };
  await expect.poll(roll, { intervals: [600], timeout: 5_000, message }).toBe(true);
}
