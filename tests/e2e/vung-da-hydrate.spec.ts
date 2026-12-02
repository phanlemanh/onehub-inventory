// decision:hydrated-probe-reads-the-grid
// The «region hydrated» probe of the browser tests (tests/e2e/phone-list.ts regionHydrated, and openSent in
// tests/e2e/screens/sent.spec.ts) reads the grid's table, not its scroll area. Base UI gives the scroll area tabindex 0
// only while its content overflows: after the OneHub DS type change the Sent grid fits its area at 1440 on Linux, the
// scroll area reads -1, and four tests failed on main although the page was live (_acceptance/do-hydrate-khong-theo-tran).
// Two ways: a live region that fits its area passes; a region whose script never runs fails.
import { expect, test } from "@playwright/test";

import { gridTable, isPhone, regionHydrated } from "./phone-list";

const viewport = (page: import("@playwright/test").Page) =>
  page.locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]').first();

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
