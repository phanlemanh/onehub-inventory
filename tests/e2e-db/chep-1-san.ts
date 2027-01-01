// Row chep-1-o-gui-khach, signed in: what the two browser tests share. The sentence is written by hand from the page the owner of the
// product approved, never read from the code. Pictures are kept only where CHEP_1_ANH names a folder. Test data only.
import { mkdirSync } from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page } from "@playwright/test";

import { dungYen } from "../e2e/dung-yen";
import { chupAnh } from "../e2e/sua-trang";

export const TYPED = "S1, chị Mẫu 0900 000 012";
export const RAW = /Mẫu|0900|900[. ]?000[. ]?012/;
export const SAID = "Không gửi Toà của căn này: ô ấy có số điện thoại, email hoặc dãy số dài.";
export const note = (within: Page | Locator) => within.locator('[data-slot="held-back"]');

export const AREA = "Không gửi Diện tích của căn này: số quá lớn.";

type Rows = (sql: string, values?: unknown[]) => Promise<unknown[]>;
/** What a person typed into the field of the building. */
export const typeBuilding = (rows: Rows, listing: string, building: string) =>
  rows(
    `update company_pending_units set building_text = $2
      where id = (select pending_unit_id from listing_pending_units where listing_id = $1 and open) returning id`,
    [listing, building],
  );

const WIDTHS = [
  [360, 800],
  [414, 896],
  [1024, 768],
  [1440, 900],
] as const;

/** An area no home has: nine digits, as a phone typed into that field reads. */
export const typeArea = (rows: Rows, listing: string) =>
  rows(
    "update listings set living_area = 900000012, living_area_source = 'Typed' where id = $1 returning id",
    [listing],
  );

/**
 * The note is read whole, between the text and the button, at the four widths and in both schemes, with no serious fault of access. The
 * world of these tests is made at 1440 alone, so one page is drawn at each width in turn; it ends at 1440 again.
 */
export async function wellPlaced(
  page: Page,
  name: string,
  {
    text,
    of,
    button,
    scrolls = false,
  }: { text: Locator; of: Locator; button: Locator; scrolls?: boolean },
): Promise<void> {
  for (const [width, height] of WIDTHS) {
    await page.setViewportSize({ width, height });
    for (const scheme of ["light", "dark"] as const) {
      const at = `${name} at ${width}, ${scheme}`;
      await page.emulateMedia({ colorScheme: scheme });
      await expect(of, at).toBeVisible();
      // A body that scrolls as a whole is the person's to scroll; what stands beside the button has to be seen as it is.
      if (scrolls) await of.scrollIntoViewIfNeeded();
      await dungYen(page);
      await expect(of, `the note is out of sight: ${at}`).toBeInViewport({ ratio: 1 });
      const box = async (one: Locator) => (await one.boundingBox())!;
      const [above, here, below] = [await box(text), await box(of), await box(button)];
      expect(here.y, `the note stands over the text: ${at}`).toBeGreaterThanOrEqual(
        above.y + above.height - 1,
      );
      expect(below.y, `the button stands over the note: ${at}`).toBeGreaterThanOrEqual(
        here.y + here.height - 1,
      );
      expect(here.x, `the note is cut at the left: ${at}`).toBeGreaterThanOrEqual(0);
      expect(here.x + here.width, `the note is cut at the right: ${at}`).toBeLessThanOrEqual(width);
      expect(
        await of.evaluate((el) => el.scrollWidth - el.clientWidth),
        `the note runs over its box: ${at}`,
      ).toBeLessThanOrEqual(0);
      const axe = await new AxeBuilder({ page }).include('[data-slot="held-back"]').analyze();
      const serious = axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      );
      expect(
        serious.map((v) => v.id),
        at,
      ).toEqual([]);
      const folder = process.env["CHEP_1_ANH"];
      if (folder) {
        mkdirSync(folder, { recursive: true });
        await chupAnh(page, { path: `${folder}/${name}-${width}-${scheme}.png` });
      }
    }
  }
  await page.emulateMedia({ colorScheme: "light" });
}
