// Row luoi-cao-het-man-dien-thoai (owner, 09/12/2026, on the test build): below 1024 the grid stood at a fixed 384 px,
// leaving an empty band under it on a phone (Đã gửi at 375) and on a tablet (768). Now it runs from its top on screen to
// the foot of the work area, the page still does not scroll, and the band is gone. From 1024 the grid's height is
// measured by khung-luoi-nut.spec.ts (Q2) and is not touched by this row.
import { expect, test, type Page } from "@playwright/test";

import { regionReady } from "./phone-list";
import { themKieu } from "./sua-trang";

/** Each size is set here, so the cases run once, in one project, whatever sizes the config lists. */
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== "1440", "khổ đặt trong bài");
});

type Fit = { extra: number; gap: number; scroll: number };

/**
 * How the grid sits on the screen: how far the page scrolls (extra), how far the grid's frame ends above the foot of the
 * work area (gap: the bottom bar's top on a phone, the work area's bottom on a tablet) and the grid's own height.
 */
async function gridFit(page: Page): Promise<Fit> {
  return page.evaluate(() => {
    const region = [...document.querySelectorAll<HTMLElement>('[data-slot="data-region"]')].find(
      (e) => e.checkVisibility(),
    )!;
    const scroll = region.querySelector('[data-slot="data-grid-scroll-area"]')!;
    const bar = document.querySelector('[data-slot="app-shell-bottom-bar"]');
    const barTop = bar && bar.checkVisibility() ? bar.getBoundingClientRect().top : null;
    const area = document.querySelector('[data-slot="sidebar-inset"]')!.getBoundingClientRect();
    const foot = barTop ?? Math.min(area.bottom, window.innerHeight);
    const scroller = document.scrollingElement!;
    return {
      extra: scroller.scrollHeight - scroller.clientHeight,
      gap: Math.round(foot - region.getBoundingClientRect().bottom),
      scroll: Math.round(scroll.getBoundingClientRect().height),
    };
  });
}

/**
 * The page does not scroll, and the grid's frame ends between `least` and `most` px above the foot: never under it, and
 * never so close that it no longer keeps the work area's margin.
 */
function assertFills(fit: Fit, most: number, least = 0): void {
  if (fit.extra > 1) throw new Error(`page scrolls ${fit.extra}px below the grid`);
  if (fit.gap < least)
    throw new Error(`grid runs ${least - fit.gap}px under the foot of the work area`);
  if (fit.gap > most) throw new Error(`grid ends ${fit.gap}px above the foot of the work area`);
}

async function open(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await regionReady(page);
  await page.locator('[data-slot="data-region"]:visible tbody tr').first().waitFor();
}

// Phone: the frame ends above the room kept for the bottom bar (content padding 16 + room 64 over a 53 px bar = 27 px).
const PHONE_MOST = 32;
// Tablet: 16 px (±4) above the work area's bottom, as from 1024 (Q2 of khung-luoi-nut.spec.ts).
const TABLET_MOST = 20;
const TABLET_LEAST = 12;

test.describe("phone 375 · Đã gửi", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("the grid runs down to the bottom bar; the page does not scroll", async ({ page }) => {
    await open(page, "/sent?role=ListAgent");
    await expect(async () => assertFills(await gridFit(page), PHONE_MOST)).toPass({
      timeout: 3000,
    });
  });

  test("break: the old fixed 384 px height is caught", async ({ page }) => {
    await open(page, "/sent?role=ListAgent");
    await themKieu(page, {
      content: '[data-slot="data-grid-scroll-area"] { height: 24rem !important; }',
    });
    await page.waitForTimeout(300);
    const fit = await gridFit(page);
    expect(fit.scroll).toBe(384);
    expect(() => assertFills(fit, PHONE_MOST)).toThrow("grid ends");
  });

  test("break: a grid taller than the screen is caught", async ({ page }) => {
    await open(page, "/sent?role=ListAgent");
    await themKieu(page, {
      content: '[data-slot="data-grid-scroll-area"] { height: 120vh !important; }',
    });
    await page.waitForTimeout(300);
    const fit = await gridFit(page);
    expect(() => assertFills(fit, PHONE_MOST)).toThrow("page scrolls");
  });
});

test.describe("tablet 768 · Bảng hàng and Đã gửi", () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test("Bảng hàng, its toolbar on two lines: the grid ends 16 px above the bottom", async ({
    page,
  }) => {
    await open(page, "/inventory?role=ListAgent");
    await expect(async () => assertFills(await gridFit(page), TABLET_MOST, TABLET_LEAST)).toPass({
      timeout: 3000,
    });
  });

  test("Đã gửi: the grid ends 16 px above the bottom", async ({ page }) => {
    await open(page, "/sent?role=ListAgent");
    await expect(async () => assertFills(await gridFit(page), TABLET_MOST, TABLET_LEAST)).toPass({
      timeout: 3000,
    });
  });

  test("a taller head moves the grid's top and the grid still ends on the bottom", async ({
    page,
  }) => {
    await open(page, "/inventory?role=ListAgent");
    const before = await gridFit(page);
    await themKieu(page, { content: '[data-slot="region-toolbar"] { min-height: 8rem; }' });
    await expect(async () => {
      const after = await gridFit(page);
      if (after.scroll >= before.scroll)
        throw new Error("grid kept its height under a taller head");
      assertFills(after, TABLET_MOST, TABLET_LEAST);
    }).toPass({ timeout: 3000 });
  });

  test("break: the old fixed 384 px height is caught", async ({ page }) => {
    await open(page, "/inventory?role=ListAgent");
    await themKieu(page, {
      content: '[data-slot="data-grid-scroll-area"] { height: 24rem !important; }',
    });
    await page.waitForTimeout(300);
    const fit = await gridFit(page);
    expect(() => assertFills(fit, TABLET_MOST, TABLET_LEAST)).toThrow("grid ends");
  });

  test("a filter turned on after the grid shows: the «Đang lọc» strip pushes the grid down and it still ends on the bottom", async ({
    page,
  }) => {
    await open(page, "/inventory?role=ListAgent");
    const before = await gridFit(page);
    await page.getByLabel("Lọc cột Căn").fill("1");
    await expect(
      page.locator('[data-slot="filter-strip"]').filter({ visible: true }),
    ).toBeVisible();
    await expect(async () => {
      const after = await gridFit(page);
      if (after.scroll >= before.scroll) throw new Error("grid kept its height under the strip");
      assertFills(after, TABLET_MOST, TABLET_LEAST);
    }).toPass({ timeout: 3000 });
  });

  test("no row matches the filter: the empty grid still ends on the bottom", async ({ page }) => {
    await open(page, "/inventory?role=ListAgent");
    await page.getByLabel("Lọc cột Căn").fill("zzz-khong-co");
    await expect(
      page.locator('[data-slot="region-state"][data-kind="no-match"]').filter({ visible: true }),
    ).toBeVisible();
    await expect(async () => assertFills(await gridFit(page), TABLET_MOST, TABLET_LEAST)).toPass({
      timeout: 3000,
    });
  });

  test("break: a grid top measured once, before the strip, is caught", async ({ page }) => {
    await open(page, "/inventory?role=ListAgent");
    const top = await page.evaluate(() =>
      Math.round(
        [...document.querySelectorAll<HTMLElement>('[data-slot="data-grid-scroll-area"]')]
          .find((e) => e.checkVisibility())!
          .getBoundingClientRect().top + window.scrollY,
      ),
    );
    await themKieu(page, {
      content: `[data-slot="data-region"] { --grid-top: ${top}px !important; }`,
    });
    await page.getByLabel("Lọc cột Căn").fill("1");
    await expect(
      page.locator('[data-slot="filter-strip"]').filter({ visible: true }),
    ).toBeVisible();
    await page.waitForTimeout(300);
    const fit = await gridFit(page);
    expect(() => assertFills(fit, TABLET_MOST, TABLET_LEAST)).toThrow(
      /page scrolls|under the foot/,
    );
  });
});

// ---- the floor: a short screen keeps 16rem of rows and lets the page scroll instead -----------------------------------

const FLOOR_PX = 256;

function assertFloor(fit: Fit): void {
  if (fit.scroll < FLOOR_PX - 1) throw new Error(`grid under 16rem: ${fit.scroll}px`);
}

/**
 * A short phone: 375 × 540. Row VP10-3 (D1) took the region's visible title away, so the grid now starts at 177 px
 * (`--grid-top`) and on 375 × 560 the phone line gives 560 − 177 − 122 = 261 px, above the floor: that screen is no
 * longer short. At 540 the line gives 241 px, 15 px under the floor, so the floor holds on main and on the row alike.
 */
test.describe("short phone 375×540 · Đã gửi", () => {
  test.use({ viewport: { width: 375, height: 540 } });

  test("the grid keeps 16rem of rows; the page scrolls instead", async ({ page }) => {
    await open(page, "/sent?role=ListAgent");
    await expect(async () => {
      const fit = await gridFit(page);
      assertFloor(fit);
      if (fit.scroll > FLOOR_PX + 1) throw new Error(`grid ${fit.scroll}px on a short phone`);
      if (fit.extra < 1) throw new Error("the page does not scroll to the grid's foot");
    }).toPass({ timeout: 3000 });
    await page.evaluate(() => window.scrollTo(0, document.scrollingElement!.scrollHeight));
    const footer = page
      .locator('[data-slot="region-footer-count"]')
      .filter({ visible: true })
      .first();
    await expect(footer).toBeInViewport();
  });

  test("break: a phone line without its floor is caught", async ({ page }) => {
    await open(page, "/sent?role=ListAgent");
    await themKieu(page, {
      content:
        '[data-slot="data-region"] { --region-phone-height: calc(100dvh - var(--grid-top) - 7.625rem) !important; }',
    });
    await page.waitForTimeout(300);
    const fit = await gridFit(page);
    expect(() => assertFloor(fit)).toThrow("grid under 16rem");
  });
});

/** 375 × 560 since row VP10-3: the phone line gives the grid more than the floor and the page does not scroll. */
test.describe("phone 375×560 · Đã gửi", () => {
  test.use({ viewport: { width: 375, height: 560 } });

  test("the grid follows the phone line, above the floor, and the page does not scroll", async ({
    page,
  }) => {
    await open(page, "/sent?role=ListAgent");
    await expect(async () => {
      const fit = await gridFit(page);
      assertFloor(fit);
      if (fit.scroll <= FLOOR_PX + 1)
        throw new Error(`grid ${fit.scroll}px held at the floor on 375×560`);
      if (fit.extra > 1) throw new Error(`page scrolls ${fit.extra}px on 375×560`);
    }).toPass({ timeout: 3000 });
  });
});

test.describe("phone on its side 812×375 · Đã gửi", () => {
  test.use({ viewport: { width: 812, height: 375 } });

  test("the grid keeps 16rem of rows", async ({ page }) => {
    await open(page, "/sent?role=ListAgent");
    await expect(async () => assertFloor(await gridFit(page))).toPass({ timeout: 3000 });
  });

  test("break: a tablet line without its floor is caught", async ({ page }) => {
    await open(page, "/sent?role=ListAgent");
    await themKieu(page, {
      content:
        '[data-slot="data-region"] { --region-tablet-height: calc(100dvh - var(--grid-top) - 4.125rem) !important; }',
    });
    await page.waitForTimeout(300);
    const fit = await gridFit(page);
    expect(() => assertFloor(fit)).toThrow("grid under 16rem");
  });
});

// ---- the edges: each rule holds on its side of the line and stops on the other -------------------------------------

test.describe("edge AC-2 · 767 and 768", () => {
  test("at 767 the tablet line does not apply: Đã gửi keeps the phone room over the bottom bar", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 767, height: 1024 });
    await open(page, "/sent?role=ListAgent");
    await expect(page.locator('[data-slot="app-shell-bottom-bar"]')).toBeVisible();
    await expect(async () => assertFills(await gridFit(page), PHONE_MOST)).toPass({
      timeout: 3000,
    });
  });

  test("at 768 there is no bottom bar and the grid ends 16 px above the bottom", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await open(page, "/sent?role=ListAgent");
    await expect(page.locator('[data-slot="app-shell-bottom-bar"]')).toBeHidden();
    await expect(async () => assertFills(await gridFit(page), TABLET_MOST, TABLET_LEAST)).toPass({
      timeout: 3000,
    });
  });
});

test.describe("edge AC-3 · 1023 and 1024", () => {
  const taller = '[data-slot="region-toolbar"] { min-height: 8rem; }';

  test("at 1023 a taller head shrinks the grid and it still ends on the bottom", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1023, height: 900 });
    await open(page, "/inventory?role=ListAgent");
    const before = await gridFit(page);
    await themKieu(page, { content: taller });
    await expect(async () => {
      const after = await gridFit(page);
      if (after.scroll >= before.scroll)
        throw new Error("grid kept its height under a taller head");
      assertFills(after, TABLET_MOST, TABLET_LEAST);
    }).toPass({ timeout: 3000 });
  });

  // The row's two lines read the grid's measured top; from 1024 the grid's height must not depend on it. A top forced far
  // down would shrink the grid by hundreds of px if a line below 1024 still applied. (A taller toolbar no longer serves:
  // from #249 the lines at 1024 take the measured toolbar off too, by their own rule.)
  const topFarDown = '[data-slot="data-region"] { --grid-top: 700px !important; }';

  test("at 1024 the row's lines do not apply: the grid's height does not follow the measured top", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await open(page, "/inventory?role=ListAgent");
    const before = await gridFit(page);
    await themKieu(page, { content: topFarDown });
    await page.waitForTimeout(300);
    const after = await gridFit(page);
    expect(after.scroll).toBe(before.scroll);
  });

  test("break: at 1023 the same forced top does move the grid", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 900 });
    await open(page, "/inventory?role=ListAgent");
    const before = await gridFit(page);
    await themKieu(page, { content: topFarDown });
    await expect(async () => {
      const after = await gridFit(page);
      if (after.scroll >= before.scroll)
        throw new Error("forced top did not move the grid at 1023");
    }).toPass({ timeout: 3000 });
  });
});

test.describe("edge AC-5 · just above and just below the floor", () => {
  /** The screen height at which the phone line gives the grid `rows` px, from where its top sits now. */
  async function heightFor(page: Page, rows: number): Promise<number> {
    const top = await page.evaluate(() =>
      Math.round(
        [...document.querySelectorAll<HTMLElement>('[data-slot="data-grid-scroll-area"]')]
          .find((e) => e.checkVisibility())!
          .getBoundingClientRect().top + window.scrollY,
      ),
    );
    return top + 122 + rows;
  }

  test("just above the floor the grid follows the screen and the page does not scroll", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await open(page, "/sent?role=ListAgent");
    await page.setViewportSize({ width: 375, height: await heightFor(page, FLOOR_PX + 24) });
    await expect(async () => {
      const fit = await gridFit(page);
      if (fit.scroll < FLOOR_PX + 20)
        throw new Error(`grid held at ${fit.scroll}px above the floor`);
      assertFills(fit, PHONE_MOST);
    }).toPass({ timeout: 3000 });
  });

  test("just below the floor the grid stops at 256 px and the page scrolls", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await open(page, "/sent?role=ListAgent");
    await page.setViewportSize({ width: 375, height: await heightFor(page, FLOOR_PX - 24) });
    await expect(async () => {
      const fit = await gridFit(page);
      assertFloor(fit);
      if (fit.scroll > FLOOR_PX + 1) throw new Error(`grid ${fit.scroll}px under the floor line`);
      if (fit.extra < 1) throw new Error("the page does not scroll to the grid's foot");
    }).toPass({ timeout: 3000 });
  });
});

// ---- a row named in the address stays in view while the grid's top is measured (from PR #249 round 5) -----------------
// The grid's height is set again once its top is measured, after the first paint: the row a link or a reload scrolled to
// must not be cut off by that change.

/** Whether the row `id` lies inside the grid's viewport. */
async function rowInView(page: Page, id: string): Promise<boolean> {
  return page.evaluate((rowId) => {
    const body = document.querySelector('[data-slot="data-region-body"]');
    const tr = body?.querySelector(`tr[data-row-id="${CSS.escape(rowId)}"]`);
    const box = body?.querySelector('[data-slot="scroll-area-viewport"]');
    const a = tr?.getBoundingClientRect();
    const b = box?.getBoundingClientRect();
    return !!a && !!b && a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
  }, id);
}

async function lastRowId(page: Page): Promise<string> {
  const scroller = page
    .locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]')
    .first();
  await scroller.evaluate((el) => (el.scrollTop = el.scrollHeight));
  const id =
    (await page
      .locator('[data-slot="data-region-body"] tbody tr[data-row-id]')
      .last()
      .getAttribute("data-row-id")) ?? "";
  expect(id).not.toBe("");
  return id;
}

test.describe("row from the address · tablet 768", () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test("a link to the last row, then a reload: the row stays in the grid's view", async ({
    page,
  }) => {
    await open(page, "/inventory?role=ListAgent");
    const id = await lastRowId(page);
    for (const how of ["link", "reload"] as const) {
      if (how === "link")
        await page.goto(`/inventory?role=ListAgent&record=${encodeURIComponent(id)}`);
      else await page.reload();
      await regionReady(page);
      await expect
        .poll(() => rowInView(page, id), { timeout: 5_000, message: `${how}: row in view` })
        .toBe(true);
      // Hold for a moment: a late change of the grid's height would cut the row off now.
      await page.waitForTimeout(500);
      expect(await rowInView(page, id), `${how}: row still in view`).toBe(true);
    }
  });

  test("break: the grid shrinking after the row was scrolled to is caught", async ({ page }) => {
    await open(page, "/inventory?role=ListAgent");
    const id = await lastRowId(page);
    await page.goto(`/inventory?role=ListAgent&record=${encodeURIComponent(id)}`);
    await regionReady(page);
    await expect.poll(() => rowInView(page, id), { timeout: 5_000 }).toBe(true);
    // Past the second in which the grid holds a row just brought into view (#249): a shrink now is nobody's to undo.
    await page.waitForTimeout(1_200);
    await themKieu(page, {
      content: '[data-slot="data-grid-scroll-area"] { height: 12rem !important; }',
    });
    await page.waitForTimeout(300);
    expect(await rowInView(page, id)).toBe(false);
  });
});
