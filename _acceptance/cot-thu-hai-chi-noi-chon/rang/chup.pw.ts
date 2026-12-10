// Frames for E11, the same screens, sizes and sample data before and after row IA-3:
//   CHUP_DIR=<folder> npx playwright test -c _acceptance/cot-thu-hai-chi-noi-chon/rang/chup.config.ts
// Run on main 870dec6d (CHUP_DIR=…/evidence/truoc) and on this branch (…/evidence/sau). The views menu frame
// (goc-nhin-1440-sang) needs saved views, so it comes from the database run of tests/e2e-db/goc-nhin.spec.ts, «E15
// frames» (GOC_NHIN_ANH=1); this file takes the eight frames the sample data shows. Every selector here exists on both
// trees: the fold, its edge and the phone sheet kept their slots through the round.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { openSheet } from "../../../tools/e2e_templates/settle";

const DIR = process.env.CHUP_DIR ?? "_acceptance/cot-thu-hai-chi-noi-chon/evidence/sau";
const COLUMN = '[data-slot="app-shell-second-column"]';
const EDGE = '[data-slot="app-shell-second-column-edge"]';
const FOLD = '[data-slot="second-column-rail"]';

async function open(page: Page, width: number, height: number, scheme: "light" | "dark") {
  await page.context().clearCookies();
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: scheme });
  await page.goto("/inventory?role=ListAgent");
  await expect(page.locator('[data-slot="data-region"][data-hydrated]').first()).toBeAttached();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(400);
}

const shot = (page: Page, name: string) => page.screenshot({ path: join(DIR, `${name}.png`) });

test("frames", async ({ page }) => {
  test.setTimeout(180_000);
  mkdirSync(DIR, { recursive: true });

  await open(page, 1440, 900, "light");
  await shot(page, "bang-hang-1440-sang");
  await open(page, 1440, 900, "dark");
  await shot(page, "bang-hang-1440-toi");
  await open(page, 1024, 768, "light");
  await shot(page, "bang-hang-1024-sang");
  await open(page, 414, 896, "light");
  await shot(page, "bang-hang-414-sang");

  await open(page, 360, 800, "light");
  await openSheet(page);
  await page.waitForTimeout(300);
  await shot(page, "ngan-360-sang");

  // The fold: the pointer on it, then pressed. The hint shows at once after the round; before it, after its delay.
  await open(page, 1440, 900, "light");
  await expect(page.locator(COLUMN)).toHaveAttribute("data-state", "open");
  await page.locator(FOLD).hover();
  await page.waitForTimeout(1200);
  await shot(page, "gap-hover-1440-sang");
  await page.locator(FOLD).click();
  await expect(page.locator(COLUMN)).not.toHaveAttribute("data-state", "open");
  await page.mouse.move(720, 450);
  await page.waitForTimeout(400);
  await shot(page, "gap-dong-1440-sang");

  // The edge dragged 60 px to the right. Before the round the edge did not drag, so that frame shows the column as it was.
  await open(page, 1440, 900, "light");
  const edge = (await page.locator(EDGE).boundingBox())!;
  const x = edge.x + edge.width - 1;
  const y = edge.y + 60;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 30, y, { steps: 4 });
  await page.mouse.move(x + 60, y, { steps: 4 });
  await page.mouse.up();
  await page.mouse.move(720, 450);
  await page.waitForTimeout(400);
  await shot(page, "keo-1440-sang");
});
