// VP11-2 chuan-hoa-he-design-2, AC-2 on a signed-in company: the places of the second column exist only there (row 2d),
// so the case «status shortcut then a place» runs on this lane's Postgres. The sample grid's cases are in
// tests/e2e/chuan-hoa-mo-can.spec.ts; both read the link with the same check.
import { expect, test, type Page } from "@playwright/test";

import { regionReady } from "../e2e/phone-list";
import { checkLink } from "../e2e/support/mo-can";

import { chuanHoaPerson, makeChuanHoaCompany } from "./chuan-hoa-san";
import { signInWithCode } from "./dang-nhap-vai";

const secondColumn = (page: Page) => page.locator('[data-slot="app-shell-second-column"]');

test.describe("AC-2 · unit code is a real link", () => {
  test("status shortcut then a place of the second column: the code links to that page with the record", async ({
    page,
  }) => {
    test.skip(test.info().project.name !== "1440");
    await makeChuanHoaCompany();
    await signInWithCode(page, chuanHoaPerson("ListAgent").email);
    await page.goto("/inventory");
    await regionReady(page);
    // Row IA-3: the status shortcut is a chip above the grid; the places stay in the second column.
    await page
      .locator('[data-slot="status-strip"]:visible')
      .getByRole("button", { name: "Đang bán" })
      .click();
    await page.waitForURL(/status=/);
    await regionReady(page);
    const place = secondColumn(page).locator('a[href*="place="]').first();
    await expect(place, "no place in the second column").toBeVisible();
    await place.click();
    await page.waitForURL(/place=.*status=|status=.*place=/);
    await regionReady(page);
    const code = page
      .locator('[data-slot="data-region-body"] tbody tr[data-row-id] [data-record-open]')
      .first();
    const id = (await code.getAttribute("data-record-open")) ?? "";
    const seen = await code.evaluate((el) => ({
      tag: el.tagName.toLowerCase(),
      href: el.getAttribute("href"),
      tabIndex: (el as HTMLElement).tabIndex,
    }));
    checkLink(seen, page.url(), id);
    await code.click();
    await expect(page.locator('[data-slot="record-panel"]')).toHaveAttribute("data-record-id", id);
  });
});
