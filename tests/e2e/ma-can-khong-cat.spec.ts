// Row BH-6, AC-8: the code that opens a record stands the same on the three grids that have one (Bảng hàng, Liên hệ, Đã
// gửi). `ma-thang-le`: its letters start where the next column's start, the focus ring fits beside it, and a press
// answers at least as wide as before its side padding went. On a phone Bảng hàng and the others draw what they draw:
// a grid of cards has no such link, and is counted as such.
import { expect, test } from "@playwright/test";

import { OLD_PADDING, checkStands, codeCells } from "./ma-can-khong-cat-do";
import { isPhone, regionHydrated, regionReady } from "./phone-list";
import { pageReady, themKieu } from "./sua-trang";

const GRIDS = { "Bảng hàng": "/inventory", "Liên hệ": "/contacts", "Đã gửi": "/sent" } as const;

for (const [name, path] of Object.entries(GRIDS))
  test(`ma-thang-le: ${name}`, async ({ page }) => {
    await page.goto(path);
    await regionReady(page);
    await pageReady(page);
    const links = page.locator('[data-slot="record-code"]');
    const cards = page.locator('[data-slot="phone-card"]');
    await expect(links.or(cards).first()).toBeVisible();
    if (isPhone(page) && (await links.count()) === 0) return;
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
