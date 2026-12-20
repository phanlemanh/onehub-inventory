// Row BH-6, AC-8: the code that opens a record stands the same on the three grids that have one (Bảng hàng, Liên hệ, Đã
// gửi). `ma-thang-le`: its letters start where the next column's start, the focus ring fits beside it, and a press
// answers at least as wide as before its side padding went. On a phone Bảng hàng is a list of cards, whose code is not a
// link of its own: there the case measures that no card cuts its code, and that no grid link is left behind.
import { expect, test } from "@playwright/test";

import { OLD_PADDING, cardCodesCut, checkStands, codeCells } from "./ma-can-khong-cat-do";
import { isPhone, regionHydrated, regionReady } from "./phone-list";
import { pageReady, themKieu } from "./sua-trang";

/** The grids a phone shows as cards. */
const CARDS_ON_PHONE = ["Bảng hàng"];
const GRIDS = { "Bảng hàng": "/inventory", "Liên hệ": "/contacts", "Đã gửi": "/sent" } as const;

for (const [name, path] of Object.entries(GRIDS))
  test(`ma-thang-le: ${name}`, async ({ page }) => {
    await page.goto(path);
    await regionReady(page);
    await pageReady(page);
    const links = page.locator('[data-slot="record-code"]');
    const cards = page.locator('[data-slot="phone-card"]');
    await expect(links.or(cards).first()).toBeVisible();
    if (isPhone(page) && CARDS_ON_PHONE.includes(name)) {
      const whole = await cardCodesCut(page);
      expect(whole.cut).toEqual([]);
      expect(whole.seen).toBe(await cards.count());
      expect(whole.seen).toBeGreaterThan(5);
      expect(await links.count()).toBe(0);
      // Red twin: a code held to a box narrower than its letters is named, on every card.
      await themKieu(page, {
        content:
          '[data-slot="listing-card-unit"] { width: 12px; overflow: hidden; white-space: nowrap; word-break: normal; }',
      });
      expect((await cardCodesCut(page)).cut).toHaveLength(whole.seen);
      return;
    }
    expect(await cards.count(), `${name} draws cards at this width`).toBe(0);
    if (!isPhone(page)) await regionHydrated(page);
    await expect(links.first()).toBeVisible();
    const cells = await codeCells(page);
    checkStands(cells);
    // Red twins: the padding back moves the code off the column's edge; a link with no wider press area is narrower.
    await themKieu(page, { content: OLD_PADDING });
    const padded = await codeCells(page);
    expect(() => checkStands(padded)).toThrow(/starts .* px into its cell/);
    expect(() => checkStands(cells.map((c) => ({ ...c, hit: c.text })))).toThrow(/press area of/);
    expect(() => checkStands(cells.map((c) => ({ ...c, ringLeft: 0 })))).toThrow(/focus ring of/);
    expect(() => checkStands(cells.map((c) => ({ ...c, spills: true })))).toThrow(
      /answers a press outside its words/,
    );
  });
