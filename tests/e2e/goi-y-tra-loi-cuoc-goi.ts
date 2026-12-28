// Where «Sửa» takes the call (decision 0024), for every browser test of row ZL-6: on a phone the sheet, on a computer the unit's
// record in its call mode. The place goes by the width of the window, so a call that opens in the other one is red everywhere.
import { expect, type Page } from "@playwright/test";

import { dungYen } from "./dung-yen";

const PHONE_BELOW = 768;
const isPhone = (page: Page) => page.viewportSize()!.width < PHONE_BELOW;
const sheet = (page: Page) => page.getByRole("dialog", { name: /^Kết quả cuộc gọi · / });
const record = (page: Page) => page.locator('[data-slot="record-panel"]');
const calls = (page: Page) => page.locator('[data-slot="call-mode"]');

/** The call, where a person at this size takes it. */
export const panel = (page: Page) =>
  isPhone(page) ? sheet(page) : record(page).filter({ has: calls(page) });
/** Its «Lưu», which the record calls «Lưu cuộc gọi». */
export const saveCall = (page: Page) =>
  panel(page).getByRole("button", { name: /^Lưu( cuộc gọi)?$/ });

/** Every place a call stands in now, in words: a red run says what it found, and each fault has words of its own. */
async function placesOf(page: Page): Promise<string> {
  const inSheet = (await sheet(page).count()) > 0;
  const inRecord =
    (await record(page)
      .filter({ has: calls(page) })
      .count()) > 0;
  if (inSheet && inRecord) return "in the sheet and in the record";
  if (inSheet) return "in the sheet";
  return inRecord ? "in the record" : "nowhere";
}

/** The call stands where this size takes it, and nowhere else. */
export async function callOpens(page: Page): Promise<void> {
  const [here, what] = [
    isPhone(page) ? "in the sheet" : "in the record",
    "the call is not where this size takes it",
  ];
  await expect.poll(() => placesOf(page), what).toBe(here);
  // Asked again once nothing moves: a second place may come a moment after the first.
  await dungYen(page);
  expect(await placesOf(page), what).toBe(here);
  await expect(panel(page), what).toBeVisible();
  // On a phone no record stands there at all, with a call in it or not.
  if (isPhone(page)) await expect(record(page), "a record stands behind the sheet").toHaveCount(0);
}
/** Neither the call nor the record it stood in is left. The frame of Today stays, as long as it shows the drawer. */
export async function callGone(page: Page): Promise<void> {
  await expect(sheet(page), "the sheet stays open after the call").toHaveCount(0);
  // Asked by itself: a frame that shows the drawer again is passed over below, whatever else still stands in it.
  await expect(calls(page), "the call stays in the frame").toHaveCount(0);
  const drawer = page.locator('[data-slot="ask-panel"]').filter({ visible: true });
  await expect(
    record(page).filter({ hasNot: drawer }),
    "the record stays open after the call",
  ).toHaveCount(0);
}
