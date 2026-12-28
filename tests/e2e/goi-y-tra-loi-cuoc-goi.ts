// Where «Sửa» takes the call (decision 0024), for every browser test of row ZL-6: on a phone the sheet, on a computer the unit's
// record in its call mode. The place goes by the width of the window, so a call that opens in the other one is red everywhere.
import { expect, type Page } from "@playwright/test";

const PHONE_BELOW = 768;
const isPhone = (page: Page) => page.viewportSize()!.width < PHONE_BELOW;
const sheet = (page: Page) => page.getByRole("dialog", { name: /^Kết quả cuộc gọi · / });
const record = (page: Page) => page.locator('[data-slot="record-panel"]');

/** The call, where a person at this size takes it. */
export const panel = (page: Page) =>
  isPhone(page)
    ? sheet(page)
    : record(page).filter({ has: page.locator('[data-slot="call-mode"]') });
/** Its «Lưu», which the record calls «Lưu cuộc gọi». */
export const saveCall = (page: Page) =>
  panel(page).getByRole("button", { name: /^Lưu( cuộc gọi)?$/ });

/** The call stands where this size takes it, and nowhere else. */
export async function callOpens(page: Page): Promise<void> {
  await expect(panel(page), "the call is not where this size takes it").toBeVisible();
  const elsewhere = isPhone(page) ? record(page) : sheet(page);
  await expect(elsewhere, "the call stands in the place of another size too").toHaveCount(0);
}
/** Neither the call nor the record it stood in is left. The frame of Today stays, as long as it shows the drawer. */
export async function callGone(page: Page): Promise<void> {
  await expect(sheet(page), "the sheet stays open after the call").toHaveCount(0);
  const drawer = page.locator('[data-slot="ask-panel"]').filter({ visible: true });
  await expect(
    record(page).filter({ hasNot: drawer }),
    "the record stays open after the call",
  ).toHaveCount(0);
}
