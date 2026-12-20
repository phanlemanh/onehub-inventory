// decision:hydrated-probe-reads-the-grid
// The «region hydrated» probe of the browser tests (tests/e2e/phone-list.ts regionHydrated, and openSent in
// tests/e2e/screens/sent.spec.ts) reads the grid's table, not its scroll area. Base UI gives the scroll area tabindex 0
// only while its content overflows: after the OneHub DS type change the Sent grid fits its area at 1440 on Linux, the
// scroll area reads -1, and four tests failed on main although the page was live (_acceptance/do-hydrate-khong-theo-tran).
// Two ways: a live region that fits its area passes; a region whose script never runs fails.
import { expect, test } from "@playwright/test";

import { gridTable, isPhone, regionHydrated, rowsShown } from "./phone-list";
import { suaTrang } from "./sua-trang";

const viewport = (page: import("@playwright/test").Page) =>
  page.locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]').first();

// Round 2 of _acceptance/bang-hang-loc-nguoi-giu: one case red at 360 because the probe read while the page still held
// the server's hidden copy of the region. Two ways: a copy that leaves is waited out, one that stays is red.
test.describe("region hydrated on a phone, with a second copy of the region on the page", () => {
  test.skip(({ page }) => !isPhone(page), "a desktop reads the grid's table");

  const copy = (page: import("@playwright/test").Page, leavesAfter: number | null) =>
    suaTrang(
      page.locator('[data-slot="phone-filter-button"]'),
      (button, after: number | null) => {
        const twin = document.createElement("div");
        twin.hidden = true;
        twin.append(button.cloneNode(true));
        document.body.append(twin);
        if (after !== null) setTimeout(() => twin.remove(), after);
        return document.querySelectorAll('[data-slot="phone-filter-button"]').length;
      },
      leavesAfter,
    );

  test("a copy that leaves a moment later is waited out", async ({ page }) => {
    await page.goto("/inventory");
    await rowsShown(page);
    await regionHydrated(page);
    expect(await copy(page, 1500)).toBe(2);
    await regionHydrated(page);
    await expect(page.locator('[data-slot="phone-filter-button"]')).toHaveCount(1);
  });

  test("break: a copy that stays is not hydrated", async ({ page }) => {
    await page.goto("/inventory");
    await rowsShown(page);
    await regionHydrated(page);
    expect(await copy(page, null)).toBe(2);
    await expect(regionHydrated(page)).rejects.toThrow(/toHaveCount/);
  });
});

test.describe("region hydrated, whether or not the grid overflows", () => {
  test.skip(
    ({ page }) => isPhone(page),
    "the table probe is the desktop one; phones read the filter button",
  );

  test("a live grid that fits its scroll area is hydrated", async ({ page }) => {
    // Wide and tall enough that the Sent grid fits both ways: the case that broke the scroll-area probe.
    await page.setViewportSize({ width: 1920, height: 2400 });
    await page.goto("/sent");
    await page.locator('[data-slot="data-region"] tbody tr').first().waitFor();
    await regionHydrated(page);
    // The precondition holds: Base UI measured no overflow and gave the scroll area -1, the value the old probe failed on.
    await expect(viewport(page)).toHaveAttribute("tabindex", "-1");
    await expect(gridTable(page)).toHaveAttribute("tabindex", "0");
  });

  test("break: a region whose script never runs is not hydrated", async ({ browser }, info) => {
    const width = Number(info.project.name);
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    try {
      // Without its script the region never draws its rows nor gives the table focus.
      await page.goto("/sent");
      // Positive control: the server draws the table; only the script that gives it keyboard focus is missing.
      await expect(gridTable(page)).toHaveCount(1);
      await expect(gridTable(page)).not.toHaveAttribute("tabindex", "0");
      await expect(regionHydrated(page)).rejects.toThrow(/data-grid-table/);
    } finally {
      await context.close();
    }
  });
});
