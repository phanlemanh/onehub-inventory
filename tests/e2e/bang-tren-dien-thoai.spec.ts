// Row NQ-E: the screens whose shared grid has no phone cards draw their table on a phone too, and that table reads its
// width there as on a desk: its columns get the room the screen has, and the region says it is ready. The screen is
// drawn inside the app, by Back: on a page just loaded the table is measured once before the phone is known, so a table
// that is never measured on a phone passes there. The settings' grid (company-config/ui/layer-screen.tsx) needs a
// signed-in person: «pending · 360» and «pending · 414» of tests/e2e-db/bam-quay-lai.spec.ts come back to it the same
// way. The inventory and the project link show cards instead.
import { expect, test } from "@playwright/test";

import { isPhone, regionReady } from "./phone-list";
import { pageReady, suaTrang } from "./sua-trang";

for (const path of ["/contacts", "/sent"])
  test(`${path}: the table on a phone reads its width, drawn inside the app`, async ({ page }) => {
    test.skip(!isPhone(page), "a desk draws a table on every screen");
    const region = page.locator('[data-slot="data-region"]');
    await page.goto(path);
    await regionReady(page);
    await suaTrang(page, () => document.documentElement.setAttribute("data-same-page", ""));
    await page.locator('a[href="/"]:visible').first().click();
    await page.waitForURL((url) => url.pathname === "/");
    await pageReady(page);
    await expect(region, "the scene: the table never left").toHaveCount(0);
    await page.goBack();
    await page.waitForURL((url) => url.pathname === path);
    await expect(region.locator("tbody tr").first(), "the scene: no table").toBeVisible();
    await expect(page.locator('[data-slot="phone-card"]'), "the scene: cards").toHaveCount(0);
    await expect(page.locator("html"), "the scene: the page was loaded again").toHaveAttribute(
      "data-same-page",
      "",
    );
    await regionReady(page);
  });
