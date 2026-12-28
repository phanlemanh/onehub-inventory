// Where «Sửa» takes the call (decision 0024), for every browser test of row ZL-6: on a phone the sheet, on a computer the unit's
// record in its call mode. The place goes by the width of the window, so a call that opens in the other one is red everywhere.
import { expect, type Page } from "@playwright/test";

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

/** The call stands where this size takes it, and nowhere else. */
export async function callOpens(page: Page): Promise<void> {
  // First that one opens at all: a dead «Sửa» is not a call in the wrong place, and says so in other words.
  await expect(
    sheet(page)
      .or(record(page).filter({ has: calls(page) }))
      .first(),
    "no call opens",
  ).toBeVisible();
  const elsewhere = isPhone(page) ? record(page) : sheet(page);
  await expect(elsewhere, "the call stands in the place of another size").toHaveCount(0);
  await expect(panel(page), "the call is not where this size takes it").toBeVisible();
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
