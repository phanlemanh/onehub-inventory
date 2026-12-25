// decision:record-panel
// Row VP10-3 (record _acceptance/khung-luoi-va-ngan-chi-tiet-3), the browser lane without a database: the grid's one
// frame and its heights (AC-1), the toolbar's order (AC-2), the sideways track and the right-edge fade (AC-3), the phone
// card (AC-4), Căn always pinned (AC-6) and «Các lần chào» one line from 360 (AC-8). Every measure is a function that
// returns what is wrong; each one has a red case on the real page with the message pinned, and every test counts its
// cases against the matrix written here.
import { expect, test, type Page } from "@playwright/test";

import { DISPLAY, openDisplay } from "./bang-hang-mot-dong-cong-cu-buoc";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, suaTrang } from "./sua-trang";

import { sampleUnits, subdivisionNameOf } from "../../src/modules/catalog/sample";
import { formatMoney, statusLabel } from "../../src/lib/format";
import { label } from "../../src/modules/company-config";
import { PRICE_CEILING } from "../../src/modules/listings/edit-rules";
import { listingsOfUnit } from "../../src/modules/listings/record";
import {
  SAMPLE_COMPANY,
  STANDARD_STATUSES,
  buildSampleListings,
  sampleEarlierListings,
} from "../../src/modules/listings/sample";

// A press that finds nothing fails in 30 s, not when the test's own budget runs out (the first browser run of 2026-12-12
// waited 600 s on a pin button that was never drawn).
test.use({ actionTimeout: 30_000 });

const SCHEMES = ["light", "dark"] as const;
type Scheme = (typeof SCHEMES)[number];
const SCREENS = { inventory: "/inventory", sent: "/sent", contacts: "/contacts" } as const;
type Screen = keyof typeof SCREENS;
const HEIGHT = { 320: 760, 360: 780, 414: 860, 1024: 768, 1440: 900 } as const;
type Width = keyof typeof HEIGHT;

/**
 * Height of the grid's scroll area on main f1a80b3e, the same page and size (AC-1): 900 − 246 − 72 = 582 at 1440 × 900,
 * measured on the scope gate's clickable build drawing main's code (ban=truoc, 2026-12-12); at 1024 × 768 the same 246
 * px of chrome and the strip measured there give 435. The first S3 run on a worktree at main writes the measure into
 * evidence/truoc/do-tren-main.txt.
 */
const MAIN_SCROLL_HEIGHT = { 1024: 435, 1440: 582 } as const;
const GROWTH_PX = 32;
/**
 * The grid ends 16 px above the work area's bottom (rule Q2, owner, BH session 2026-11-27), and the work area keeps the
 * inset's 8 px margin above the screen's bottom: 24 px from the screen's bottom, and the page never scrolls.
 */
const BOTTOM_GAP_PX = 24;

// Every test walks its own matrix of widths and themes, so it runs once, in the 1440 project.
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== "1440", "the matrix sets its own widths");
});

function assertCount(measured: number, wanted: number): void {
  if (measured !== wanted) throw new Error(`measured ${measured} of ${wanted} cases`);
}

/**
 * The App Shell's second column: below 1200 px a case that pins the record folds it first, as ghim-ngan.spec.ts does —
 * open at 1024 it leaves the region under 800 px and the record cannot pin (row 3a, D-1411-5). Every other case opens
 * the page as a person finds it.
 */
const SECOND_COLUMN_COOKIE = "app_shell_cot2";
const PIN_FOLDS_BELOW = 1200;

/**
 * The region has drawn its first row: a card where the phone list is drawn, a table row anywhere else. The shared
 * rowsShown waits for cards at every phone width, but «Đã gửi» and «Liên hệ» draw a table there (first browser run of
 * 2026-12-12: the wait never ended on /sent at 360).
 */
async function rowsDrawn(page: Page): Promise<void> {
  await regionReady(page);
  await page
    .locator('[data-slot="phone-card"]:visible, [data-slot="data-region"] tbody tr:visible')
    .first()
    .waitFor();
}

async function open(
  page: Page,
  path: string,
  width: Width,
  scheme: Scheme = "light",
  height: number = HEIGHT[width],
  forPin = false,
): Promise<void> {
  await page.context().clearCookies({ name: SECOND_COLUMN_COOKIE });
  if (forPin && width < PIN_FOLDS_BELOW)
    await page
      .context()
      .addCookies([{ name: SECOND_COLUMN_COOKIE, value: "0", url: "http://127.0.0.1" }]);
  await page.emulateMedia({ colorScheme: scheme });
  await page.setViewportSize({ width, height });
  await page.goto(path);
  await rowsDrawn(page);
  await pageReady(page);
}

// ─── AC-1 · one frame ────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * The words each screen's region is named by: the title its page gives the region (not the page head's), from the
 * label table, «Hàng» on the inventory (finding t8 of S4 round 1: the measure only asked for a name that is not empty).
 */
const REGION_NAME: Record<Screen, string> = {
  inventory: label("Listing"),
  sent: label("ShareLink"),
  contacts: label("Contact"),
};

/** What is wrong with the region's frame on the page as drawn: titles, frame layers, name, row count. */
async function frameProblems(page: Page, screen: Screen, width: number): Promise<string[]> {
  return page.evaluate(
    ({ screen, width, name }) => {
      const out: string[] = [];
      const region = document.querySelector<HTMLElement>('[data-slot="data-region"]');
      if (!region) return [`no region on ${screen} ${width}`];
      const isShownBox = (e: Element) => {
        const b = e.getBoundingClientRect();
        return b.width > 0 && b.height > 0;
      };
      const srOnly = (e: Element) => {
        const b = e.getBoundingClientRect();
        const c = getComputedStyle(e);
        return (b.width <= 1 && b.height <= 1) || c.clipPath === "inset(50%)";
      };
      const headings = [...region.querySelectorAll("h1,h2,h3,h4,h5,h6,[role=heading]")];
      for (const h of headings.filter((h) => isShownBox(h) && !srOnly(h)))
        out.push(`region on ${screen} ${width} shows a visible title «${h.textContent?.trim()}»`);
      const forReaders = headings.filter((h) => isShownBox(h) && srOnly(h));
      if (forReaders.length !== 1)
        out.push(`region on ${screen} ${width} has ${forReaders.length} titles for screen readers`);
      const named = document.getElementById(region.getAttribute("aria-labelledby") ?? "");
      const nameWords = named?.textContent?.trim() ?? "";
      if (nameWords === "") out.push(`region on ${screen} ${width} has no name`);
      else if (nameWords !== name)
        out.push(`region on ${screen} ${width} is named «${nameWords}», wanted «${name}»`);
      const visible = (sel: string) =>
        [...region.querySelectorAll(sel)].find((e) => isShownBox(e)) as HTMLElement | undefined;
      const bar = visible('[data-slot="phone-toolbar"]') ?? visible('[data-slot="region-toolbar"]');
      const body =
        visible('[data-slot="phone-list"]') ?? visible('[data-slot="data-grid-scroll-area"]');
      if (!bar || !body) return [...out, `region on ${screen} ${width} has no toolbar or body`];
      const t = bar.getBoundingClientRect();
      const g = body.getBoundingClientRect();
      const layered = (e: Element) => {
        const c = getComputedStyle(e);
        const border = (["Top", "Right", "Bottom", "Left"] as const).some(
          (s) =>
            parseFloat(c.getPropertyValue(`border-${s.toLowerCase()}-width`)) > 0 &&
            c.getPropertyValue(`border-${s.toLowerCase()}-style`) !== "none",
        );
        const ground =
          c.backgroundColor !== "rgba(0, 0, 0, 0)" && c.backgroundColor !== "transparent";
        return border || c.boxShadow !== "none" || ground;
      };
      const wraps = (e: Element) => {
        const b = e.getBoundingClientRect();
        return (
          b.left <= Math.min(t.left, g.left) + 0.5 &&
          b.top <= t.top + 0.5 &&
          b.right >= Math.max(t.right, g.right) - 0.5 &&
          b.bottom >= g.bottom - 0.5
        );
      };
      const layers = [...region.querySelectorAll("*")].filter((e) => wraps(e) && layered(e)).length;
      // One layer on a desktop; a phone keeps its list without a frame (owner 2026-12-12, AC-1), so at most one.
      const phone = width < 768;
      if (phone ? layers > 1 : layers !== 1)
        out.push(`region on ${screen} ${width} has ${layers} frame layers`);
      const drawnIn = (sel: string, root: Element = region) =>
        [...root.querySelectorAll(sel)].filter(isShownBox);
      const COUNT = '[data-slot="region-count"], [data-slot="region-footer-count"]';
      const counts = drawnIn(COUNT);
      if (counts.length !== 1) out.push(`row count shown ${counts.length} times at ${width}`);
      else if (!/^\d+( \/ \d+)? dòng$/.test(counts[0]!.textContent?.trim() ?? ""))
        out.push(`row count reads «${counts[0]!.textContent?.trim()}» at ${width}`);
      // Where the count is, not only how many (finding t4 of S4 round 1): a phone list keeps it in its own toolbar row;
      // a table, on a desktop and on «Đã gửi» and «Liên hệ» at a phone width, keeps none in its toolbar and one under
      // the grid.
      const phoneBar = visible('[data-slot="phone-toolbar"]');
      if (phoneBar) {
        if (drawnIn(COUNT, phoneBar).length !== 1)
          out.push(`row count is not in the phone toolbar at ${width}`);
      } else {
        if (drawnIn('[data-slot="region-count"]').length > 0)
          out.push(`row count is in the toolbar at ${width}`);
        const under = drawnIn('[data-slot="region-footer-count"]').filter(
          (c) => !c.closest('[data-slot="region-toolbar"]'),
        );
        if (under.length !== 1) out.push(`row count is not under the grid at ${width}`);
      }
      return out;
    },
    { screen, width, name: REGION_NAME[screen] },
  );
}

/** Selects two cells of the unit code column, as a person does: the footer then shows «2 ô đã chọn». */
async function selectTwoCells(page: Page): Promise<void> {
  const cell = page
    .locator('[data-slot="data-region"] tbody tr:visible')
    .nth(2)
    .locator("td")
    .nth(1);
  await cell.click({ position: { x: 3, y: 3 } });
  await page.keyboard.press("Shift+ArrowDown");
  await expect(page.locator('[data-slot="region-selection"]')).toContainText("2 ô đã chọn");
}

/** Bottom gap, page scroll and grid height on the inventory screen (AC-1). */
async function heightProblems(page: Page, width: 1024 | 1440): Promise<string[]> {
  const got = await page.evaluate(() => {
    const region = document.querySelector('[data-slot="data-region"]')!;
    const area = [...region.querySelectorAll('[data-slot="data-grid-scroll-area"]')].find(
      (e) => e.getBoundingClientRect().height > 0,
    )!;
    const scroller = document.scrollingElement!;
    return {
      gap: innerHeight - region.getBoundingClientRect().bottom,
      body: area.getBoundingClientRect().height,
      scroll: scroller.scrollHeight - scroller.clientHeight,
    };
  });
  const out: string[] = [];
  if (Math.abs(got.gap - BOTTOM_GAP_PX) > 1)
    out.push(`bottom gap is ${Math.round(got.gap)} px at ${width}, wanted ${BOTTOM_GAP_PX}`);
  if (got.scroll > 1) out.push(`page scrolls ${Math.round(got.scroll)} px at ${width}`);
  const least = MAIN_SCROLL_HEIGHT[width] + GROWTH_PX;
  if (got.body < least)
    out.push(`grid body is ${Math.round(got.body)} px, wanted at least ${least} px`);
  return out;
}

test.describe("AC-1 · one frame", () => {
  test("AC-1 · one frame, no title, one row count and the grid's height", async ({ page }) => {
    test.setTimeout(600_000);
    let measured = 0;
    for (const screen of Object.keys(SCREENS) as Screen[])
      for (const width of [360, 414, 1024, 1440] as const)
        for (const scheme of SCHEMES) {
          await open(page, SCREENS[screen], width, scheme);
          expect(await frameProblems(page, screen, width)).toEqual([]);
          measured += 1;
        }
    for (const width of [1024, 1440] as const) {
      await open(page, SCREENS.inventory, width);
      expect(await heightProblems(page, width)).toEqual([]);
      // The same with cells selected: the footer's selection hint must not grow the page (B1 of the full e2e run).
      await selectTwoCells(page);
      expect(await heightProblems(page, width)).toEqual([]);
      measured += 1;
    }
    assertCount(measured, 26);
  });

  test("AC-1 · red: the same measures fail on a broken page", async ({ page }) => {
    test.setTimeout(90_000);
    await open(page, SCREENS.inventory, 1440);
    await suaTrang(page, () => {
      const title = document.querySelector('[data-slot="data-region"] h2.sr-only')!;
      title.classList.remove("sr-only");
    });
    expect(await frameProblems(page, "inventory", 1440)).toContain(
      "region on inventory 1440 shows a visible title «Hàng»",
    );
    await open(page, SCREENS.inventory, 1440);
    await suaTrang(page, () => {
      (document.querySelector('[data-slot="frame"]') as HTMLElement).style.border = "1px solid";
    });
    expect(await frameProblems(page, "inventory", 1440)).toContain(
      "region on inventory 1440 has 2 frame layers",
    );
    // A phone may draw no frame, never two: the phone body (which runs to the screen's edges) and a box inside it, both
    // bordered, fail the same measure at 360.
    await open(page, SCREENS.inventory, 360);
    await suaTrang(page, () => {
      const body = [
        ...document.querySelectorAll<HTMLElement>('[data-slot="data-region-body"]'),
      ].find((e) => e.getBoundingClientRect().height > 0)!;
      const inner = document.createElement("div");
      body.style.border = "1px solid";
      inner.style.border = "1px solid";
      while (body.firstChild) inner.append(body.firstChild);
      body.append(inner);
    });
    expect(await frameProblems(page, "inventory", 360)).toContain(
      "region on inventory 360 has 2 frame layers",
    );
    await open(page, SCREENS.inventory, 1440);
    await suaTrang(page, () => {
      const count = document.createElement("span");
      count.dataset.slot = "region-count";
      count.textContent = "60 dòng";
      document.querySelector('[data-slot="region-toolbar"]')!.append(count);
    });
    expect(await frameProblems(page, "inventory", 1440)).toContain(
      "row count shown 2 times at 1440",
    );
    // Finding t4: one count in the wrong place fails too — moved up into the toolbar on a desktop, out of the phone
    // toolbar on a phone.
    await open(page, SCREENS.inventory, 1440);
    await suaTrang(page, () => {
      const footer = [
        ...document.querySelectorAll<HTMLElement>('[data-slot="region-footer-count"]'),
      ].find((e) => e.getBoundingClientRect().height > 0)!;
      footer.dataset.slot = "region-count";
      document.querySelector('[data-slot="region-toolbar"]')!.append(footer);
    });
    const moved = await frameProblems(page, "inventory", 1440);
    expect(moved).not.toContain("row count shown 2 times at 1440");
    expect(moved).toContain("row count is in the toolbar at 1440");
    expect(moved).toContain("row count is not under the grid at 1440");
    await open(page, SCREENS.inventory, 360);
    await suaTrang(page, () => {
      const bar = [...document.querySelectorAll<HTMLElement>('[data-slot="phone-toolbar"]')].find(
        (e) => e.getBoundingClientRect().height > 0,
      )!;
      bar.after(bar.querySelector('[data-slot="region-footer-count"]')!);
    });
    expect(await frameProblems(page, "inventory", 360)).toContain(
      "row count is not in the phone toolbar at 360",
    );
    // Finding t8: the region is named by its screen's words, not by any words.
    await open(page, SCREENS.inventory, 1440);
    await suaTrang(page, () => {
      document.querySelector('[data-slot="data-region"] h2.sr-only')!.textContent = "Vùng";
    });
    expect(await frameProblems(page, "inventory", 1440)).toContain(
      `region on inventory 1440 is named «Vùng», wanted «${label("Listing")}»`,
    );
    await open(page, SCREENS.inventory, 1440);
    await suaTrang(page, () => {
      const area = [
        ...document.querySelectorAll<HTMLElement>('[data-slot="data-grid-scroll-area"]'),
      ].find((e) => e.getBoundingClientRect().height > 0)!;
      // Row BH-4: with the strip gone the grid stands taller, so 32 px off no longer reaches under the floor; the break
      // takes the body under it outright (the floor itself is unchanged).
      area.style.height = `${Math.min(area.getBoundingClientRect().height - 32, 600)}px`;
    });
    const short = await heightProblems(page, 1440);
    expect(short.some((p) => /^grid body is \d+ px, wanted at least 614 px$/.test(p))).toBe(true);
    await open(page, SCREENS.inventory, 1440);
    await suaTrang(page, () => {
      (document.querySelector('[data-slot="data-region"]') as HTMLElement).style.marginBottom =
        "32px";
    });
    expect(await heightProblems(page, 1440)).toContainEqual(
      expect.stringMatching(/^page scrolls \d+ px at 1440$/),
    );
    expect(() => assertCount(24, 26)).toThrow("measured 24 of 26 cases");
  });
});

// ─── AC-2 · toolbar order ────────────────────────────────────────────────────────────────────────────────────────────

/**
 * The one order of every grid's toolbar, left to right (AC-2; rows BH-4 and BH-7): the status button at its left where
 * the grid has one, then the views and «Hiển thị» together in one group, then full screen. «Hiển thị» holds what the
 * grouping and columns buttons did.
 */
const STATUS_WORDS = label("StandardStatus");
const TOOLBAR_ORDER = [
  STATUS_WORDS,
  "Góc nhìn",
  "Thêm góc nhìn",
  "Lưu thay đổi",
  "Lưu thành mới",
  DISPLAY,
  "Toàn màn hình",
] as const;

interface ToolbarRead {
  names: string[];
  shownWords: string[];
  /** From «Hiển thị» to the full screen button; null when one of them is not there. */
  gapDisplayToFull: number | null;
  /** Whether «Góc nhìn» and «Hiển thị» stand in one group; null when one of them is not there. */
  viewsBesideDisplay: boolean | null;
}

async function readToolbar(page: Page): Promise<ToolbarRead> {
  return page.evaluate(() => {
    const bar = [...document.querySelectorAll('[data-slot="region-toolbar"]')].find(
      (e) => e.getBoundingClientRect().height > 0,
    )!;
    const buttons = [
      ...bar.querySelectorAll<HTMLButtonElement>('button:not([data-slot="type-scope"] *)'),
    ]
      .filter((b) => b.getBoundingClientRect().width > 0)
      .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    const name = (b: HTMLElement) =>
      (b.getAttribute("aria-label") ?? b.textContent ?? "").trim().replace(/\s+/g, " ");
    // Words a person sees: the button's text without the parts kept for screen readers. Read from the computed style, as
    // frameProblems does: a label hidden by a variant (`in-data-record-beside:sr-only`) never carries the class `sr-only`.
    const forReaders = (e: Element) => {
      const c = getComputedStyle(e);
      const box = e.getBoundingClientRect();
      return (
        c.display === "none" ||
        c.visibility === "hidden" ||
        c.clipPath === "inset(50%)" ||
        (c.position === "absolute" && box.width <= 1 && box.height <= 1)
      );
    };
    const seen = (b: HTMLElement) => {
      const walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      let words = "";
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        let hidden = false;
        for (let e = n.parentElement; e && e !== b.parentElement; e = e.parentElement)
          if (forReaders(e)) {
            hidden = true;
            break;
          }
        if (!hidden) words += n.textContent ?? "";
      }
      return words.trim();
    };
    const views = buttons.find((b) => /góc nhìn/i.test(name(b)));
    const display = bar.querySelector('[data-slot="display-menu"]');
    const full = bar.querySelector('[data-slot="full-screen-toggle"]');
    const group = (e: Element) => e.closest('[role="group"]');
    return {
      names: buttons.map(name),
      shownWords: buttons.map(seen),
      gapDisplayToFull:
        display && full
          ? full.getBoundingClientRect().left - display.getBoundingClientRect().right
          : null,
      viewsBesideDisplay:
        views && display ? group(views) !== null && group(views) === group(display) : null,
    };
  });
}

/** What is wrong with the toolbar as read: order, full screen last and icon only, words while the record is beside. */
/**
 * The whole toolbar of «Bảng hàng» for a role that may save views, left to right (AC-2, E2): every one must be there.
 * «Đã gửi» and «Liên hệ» have no status filter and no views: the two buttons of every grid (row BH-7).
 */
const INVENTORY_TOOLBAR = [
  STATUS_WORDS,
  "Góc nhìn",
  "Thêm góc nhìn",
  DISPLAY,
  "Toàn màn hình",
] as const;
const PLAIN_TOOLBAR = [DISPLAY, "Toàn màn hình"] as const;

function toolbarProblems(
  read: ToolbarRead,
  opts: { iconsOnly: boolean; fullScreen?: boolean; whole?: readonly string[] },
): string[] {
  const out: string[] = [];
  // Pressed, the full screen button reads «Thoát toàn màn hình» (AC-2) and keeps its place: measured as the same button.
  const pressed = opts.fullScreen ? "Thoát toàn màn hình" : null;
  // Row BH-4: the status button is named by what it filters («Trạng thái: Đang bán»), measured as the same button.
  const names = read.names.map((n) =>
    n === pressed ? "Toàn màn hình" : n.startsWith(`${STATUS_WORDS}:`) ? STATUS_WORDS : n,
  );
  const order: readonly string[] = TOOLBAR_ORDER;
  // Finding t5 of S4 round 1: a button that is gone left the order of the others intact and passed. Where the toolbar is
  // known whole, each of its buttons is asked for, and no gap is skipped for want of a button.
  for (const want of opts.whole ?? [])
    if (!names.includes(want)) out.push(`toolbar is missing «${want}»`);
  const known = names.filter((n) => order.includes(n));
  const wanted = order.filter((n) => known.includes(n));
  if (known.join("|") !== wanted.join("|"))
    out.push(
      `toolbar order is ${known.map((n) => `«${n}»`).join(", ")} wanted ${wanted.map((n) => `«${n}»`).join(", ")}`,
    );
  const unknown = names.filter((n) => !order.includes(n));
  if (unknown.length > 0) out.push(`toolbar has buttons out of the order: ${unknown.join(", ")}`);
  const full = names.indexOf("Toàn màn hình");
  if (full !== names.length - 1) out.push("«Toàn màn hình» is not the rightmost button");
  if (full >= 0 && read.shownWords[full] !== "")
    out.push(`full screen shows the words «${read.shownWords[full]}»`);
  // The status button keeps its words beside the record: they are the filter it says (row BH-4, the owner's trial).
  if (opts.iconsOnly)
    read.shownWords.forEach((w, i) => {
      if (w !== "" && names[i] !== STATUS_WORDS)
        out.push(`«${read.names[i]}» shows words while the record is beside the grid`);
    });
  if (read.viewsBesideDisplay === null) {
    if (opts.whole?.includes(DISPLAY) && opts.whole.includes("Góc nhìn"))
      out.push(`no «${DISPLAY}» beside the views to measure`);
  } else if (!read.viewsBesideDisplay) out.push(`«Góc nhìn» and «${DISPLAY}» are not in one group`);
  // «Hiển thị» at the left of the line keeps the order of a toolbar of two buttons, so the gap is read too (row BH-7).
  if (read.gapDisplayToFull === null) {
    if (opts.whole?.includes(DISPLAY))
      out.push(`no gap from «${DISPLAY}» to full screen to measure`);
  } else if (read.gapDisplayToFull > 24)
    out.push(
      `«${DISPLAY}» is ${Math.round(read.gapDisplayToFull)} px from full screen, wanted 24 at most`,
    );
  return out;
}

const RECORD_ID = "4d415500-0001-4000-8000-000000000001";

test.describe("AC-2 · toolbar order", () => {
  test("AC-2 · toolbar order on the three grid screens, record closed, floating and pinned", async ({
    page,
  }) => {
    test.setTimeout(600_000);
    let measured = 0;
    for (const width of [1024, 1440] as const) {
      // A role that may save views, so «Thêm góc nhìn» is on the toolbar (as in cot-thu-hai-chi-noi-chon.spec.ts).
      for (const panel of ["closed", "floating", "pinned"] as const) {
        const record = panel === "closed" ? "" : `&record=${RECORD_ID}`;
        await open(
          page,
          `/inventory?role=BuyerAgent${record}`,
          width,
          "light",
          HEIGHT[width],
          panel === "pinned",
        );
        if (panel === "pinned") await page.locator('[data-slot="record-pin"]').first().click();
        // The record marks the page once it stands beside the grid; the toolbar then drops its words. Wait for that mark,
        // then read until the toolbar settles: a single read right after opening raced the panel (full run, 12/12).
        if (panel !== "closed") await expect(page.locator("[data-record-beside]")).toHaveCount(1);
        await expect(async () =>
          expect(
            toolbarProblems(await readToolbar(page), {
              iconsOnly: panel !== "closed",
              whole: INVENTORY_TOOLBAR,
            }),
          ).toEqual([]),
        ).toPass({ timeout: 5000 });
        measured += 1;
      }
      for (const screen of ["sent", "contacts"] as const) {
        await open(page, SCREENS[screen], width);
        expect(
          toolbarProblems(await readToolbar(page), { iconsOnly: false, whole: PLAIN_TOOLBAR }),
        ).toEqual([]);
        measured += 1;
      }
    }
    // Full screen: icon only, its hint on hover, and its name changes once pressed.
    await open(page, "/inventory", 1440);
    const toggle = page.locator('[data-slot="full-screen-toggle"]:visible');
    await toggle.hover();
    // The shadcn tooltip's popup carries no role of its own: read it as tests/e2e/nut-cho-do.ts does.
    await expect(
      page
        .locator('[role="tooltip"], [data-slot="tooltip-content"]')
        .filter({ visible: true })
        .last(),
    ).toContainText("Toàn màn hình");
    await toggle.click();
    await expect(toggle).toHaveAccessibleName("Thoát toàn màn hình");
    expect(
      toolbarProblems(await readToolbar(page), { iconsOnly: false, fullScreen: true }),
    ).toEqual([]);
    assertCount(measured, 10);
  });

  test("AC-2 · red: the same measure fails on a broken toolbar", async ({ page }) => {
    await open(page, "/inventory?role=BuyerAgent", 1440);
    await suaTrang(page, () => {
      const full = document.querySelector('[data-slot="full-screen-toggle"]')!;
      const bar = full.closest('[data-slot="region-toolbar"]')!;
      bar.prepend(full);
    });
    expect(toolbarProblems(await readToolbar(page), { iconsOnly: false })).toContain(
      `toolbar order is «Toàn màn hình», «${STATUS_WORDS}», «Góc nhìn», «Thêm góc nhìn», «${DISPLAY}» wanted «${STATUS_WORDS}», «Góc nhìn», «Thêm góc nhìn», «${DISPLAY}», «Toàn màn hình»`,
    );
    await open(page, "/inventory", 1440);
    await suaTrang(page, () => {
      const words = document.createElement("span");
      words.textContent = "Toàn màn hình";
      document.querySelector('[data-slot="full-screen-toggle"]')!.append(words);
    });
    expect(toolbarProblems(await readToolbar(page), { iconsOnly: false })).toContain(
      "full screen shows the words «Toàn màn hình»",
    );
    // With the record closed «Hiển thị» does show its words: the reading that wants icons only must see them.
    await open(page, "/inventory", 1440);
    expect(toolbarProblems(await readToolbar(page), { iconsOnly: true })).toContain(
      `«${DISPLAY}» shows words while the record is beside the grid`,
    );
    // Finding t5: «Hiển thị» gone, the buttons left still in order — the whole toolbar is asked for, so it fails.
    await open(page, "/inventory?role=BuyerAgent", 1440);
    await suaTrang(page, () => {
      document.querySelector('[data-slot="region-toolbar"] [data-slot="display-menu"]')!.remove();
    });
    const gone = toolbarProblems(await readToolbar(page), {
      iconsOnly: false,
      whole: INVENTORY_TOOLBAR,
    });
    expect(gone.some((p) => p.startsWith("toolbar order is"))).toBe(false);
    expect(gone).toContain(`toolbar is missing «${DISPLAY}»`);
    expect(gone).toContain(`no «${DISPLAY}» beside the views to measure`);
    // Row BH-7: «Hiển thị» back at the left of a grid with no filter, as «Cột» stood.
    await open(page, "/contacts", 1440);
    await suaTrang(page, () => {
      const display = document.querySelector(
        '[data-slot="region-toolbar"] [data-slot="display-menu"]',
      )!;
      display.closest('[data-slot="region-toolbar"]')!.querySelector(".mr-auto")!.append(display);
    });
    expect(
      toolbarProblems(await readToolbar(page), { iconsOnly: false, whole: PLAIN_TOOLBAR }),
    ).toContainEqual(
      expect.stringMatching(/^«Hiển thị» is \d+ px from full screen, wanted 24 at most$/),
    );
    expect(() => assertCount(9, 10)).toThrow("measured 9 of 10 cases");
  });
});

// ─── AC-3 · scroll track ─────────────────────────────────────────────────────────────────────────────────────────────

interface TrackRead {
  overflow: number;
  track: number;
  trackTop: number;
  lastRowBottom: number;
  fade: { opacity: number; pointer: string; rightGap: number } | null;
}

async function readTrack(page: Page): Promise<TrackRead> {
  return page.evaluate(() => {
    const grid = [...document.querySelectorAll('[data-slot="data-region-grid"]')].find(
      (e) => e.getBoundingClientRect().height > 0,
    )!;
    const viewport = grid.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]')!;
    const v = viewport.getBoundingClientRect();
    const bar = grid.querySelector(
      '[data-slot="data-grid-scrollbar"][data-orientation="horizontal"]',
    );
    const b = bar?.getBoundingClientRect();
    const rows = [...viewport.querySelectorAll("tbody tr")]
      .map((r) => r.getBoundingClientRect())
      .filter((r) => r.top < v.bottom && r.bottom > v.top);
    const fade = grid.querySelector('[data-slot="scroll-fade-end"]');
    const f = fade?.getBoundingClientRect();
    return {
      overflow: viewport.scrollWidth - viewport.clientWidth,
      track: b && b.height > 0 ? b.height : 0,
      trackTop: b?.top ?? 0,
      lastRowBottom: Math.min(rows.at(-1)?.bottom ?? 0, v.bottom),
      fade:
        fade && f
          ? {
              opacity: Number(getComputedStyle(fade).opacity),
              pointer: getComputedStyle(fade).pointerEvents,
              // The right edge of the columns that scroll: the viewport's, less the columns pinned at its end.
              rightGap:
                v.right -
                [
                  ...(viewport
                    .querySelector("thead tr")
                    ?.querySelectorAll<HTMLElement>('[data-pinned="end"]') ?? []),
                ].reduce((sum, cell) => sum + cell.getBoundingClientRect().width, 0) -
                f.right,
            }
          : null,
    };
  });
}

type TrackStep = "start" | "end" | "fits";

function trackProblems(read: TrackRead, step: TrackStep): string[] {
  const out: string[] = [];
  if (step === "fits") {
    if (read.track > 0) out.push(`a track of ${Math.round(read.track)} px while every column fits`);
    if (read.fade && read.fade.opacity > 0) out.push("a fade while every column fits");
    return out;
  }
  if (Math.abs(read.track - 12) > 1)
    out.push(`scroll track is ${Math.round(read.track)} px, wanted 12`);
  // The track's top px is its own transparent border: rows stop at or above its thumb.
  if (read.lastRowBottom > read.trackTop + 1)
    out.push(
      `scroll bar covers the last row by ${Math.round(read.lastRowBottom - read.trackTop)} px`,
    );
  if (step === "start") {
    if (!read.fade || read.fade.opacity === 0)
      out.push(`no fade at the end while ${Math.round(read.overflow)} px of columns are hidden`);
    else {
      if (read.fade.pointer !== "none") out.push("the fade takes the pointer");
      // «At the right edge» (finding t6 of S4 round 1: rightGap was read and never compared).
      if (Math.abs(read.fade.rightGap) > 1)
        out.push(`the fade is ${Math.round(read.fade.rightGap)} px off the right edge`);
    }
  } else if (read.fade && read.fade.opacity > 0) out.push("a fade at the end of the scroll");
  return out;
}

async function scrollGrid(page: Page, to: "end" | "start"): Promise<void> {
  await page.evaluate((to) => {
    const viewport = [...document.querySelectorAll<HTMLElement>('[data-slot="data-region-grid"]')]
      .find((e) => e.getBoundingClientRect().height > 0)!
      .querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]')!;
    viewport.scrollLeft = to === "end" ? viewport.scrollWidth : 0;
  }, to);
  await page.waitForTimeout(150);
}

/** Hides columns from «Hiển thị», last first, until every column left fits. */
async function hideUntilFits(page: Page): Promise<void> {
  // «Hiển thị» stays open between ticks (AC-6 of row BH-4): it is opened once and shut at the end, not pressed again
  // while it shuts. Every grid since row BH-7.
  for (let i = 0; i < 40 && (await readTrack(page)).overflow > 1; i++) {
    await openDisplay(page);
    const shown = page.getByRole("menuitemcheckbox", { checked: true });
    await shown.last().click();
    await page.waitForTimeout(100);
  }
  await page.keyboard.press("Escape");
}

test.describe("AC-3 · scroll track", () => {
  test("AC-3 · scroll track and right-edge fade, start, end and all columns shown", async ({
    page,
  }) => {
    test.setTimeout(600_000);
    let measured = 0;
    for (const screen of Object.keys(SCREENS) as Screen[])
      for (const width of [1024, 1440] as const)
        for (const scheme of SCHEMES) {
          await open(page, SCREENS[screen], width, scheme);
          // A screen whose columns all fit at this width is narrowed until they do not (written down in AC-3).
          for (let w: number = width; (await readTrack(page)).overflow <= 1 && w > 768;) {
            w -= 96;
            await page.setViewportSize({ width: w, height: HEIGHT[width] });
            await page.waitForTimeout(150);
          }
          expect(trackProblems(await readTrack(page), "start")).toEqual([]);
          measured += 1;
          await scrollGrid(page, "end");
          expect(trackProblems(await readTrack(page), "end")).toEqual([]);
          measured += 1;
          await scrollGrid(page, "start");
          await hideUntilFits(page);
          expect(trackProblems(await readTrack(page), "fits")).toEqual([]);
          measured += 1;
        }
    assertCount(measured, 36);
  });

  test("AC-3 · red: the same measure fails with the bar on the rows and no fade", async ({
    page,
  }) => {
    await open(page, "/inventory", 1024);
    await suaTrang(page, () => {
      document
        .querySelectorAll<HTMLElement>(
          '[data-slot="data-region-grid"] [data-slot="scroll-fade-end"]',
        )
        .forEach((e) => e.remove());
      document
        .querySelectorAll<HTMLElement>(
          '[data-slot="data-region-grid"] [data-slot="data-grid-scroll-area"]',
        )
        .forEach((e) => (e.style.paddingBottom = "0px"));
    });
    const broken = trackProblems(await readTrack(page), "start");
    expect(broken.some((p) => /^scroll bar covers the last row by \d+ px$/.test(p))).toBe(true);
    expect(
      broken.some((p) => /^no fade at the end while \d+ px of columns are hidden$/.test(p)),
    ).toBe(true);
    // Finding t6: a fade that is there but stands away from the right edge fails.
    await open(page, "/inventory", 1024);
    await suaTrang(page, () => {
      document
        .querySelectorAll<HTMLElement>(
          '[data-slot="data-region-grid"] [data-slot="scroll-fade-end"]',
        )
        .forEach((e) => (e.style.translate = "-40px 0"));
    });
    expect(trackProblems(await readTrack(page), "start")).toContain(
      "the fade is 40 px off the right edge",
    );
    expect(() => assertCount(35, 36)).toThrow("measured 35 of 36 cases");
  });
});

// ─── AC-4 · phone card ───────────────────────────────────────────────────────────────────────────────────────────────

/** What the grid shows for one row: the card on a phone says the same (AC-4). */
interface RowTruth {
  price: string;
  place: string;
}

/**
 * The grid at 1440 read row by row, scrolling its virtual body to the end: the price cell's words and «<toà> · <dự án>»
 * from the building and project cells, by row id. The card measure compares against this, never against words typed
 * in the test (S4 round 1, finding t3: the card was only checked for having a price and a line 2).
 */
async function gridTruth(page: Page): Promise<Record<string, RowTruth>> {
  await open(page, "/inventory", 1440);
  const read = await page.evaluate(async () => {
    const grid = [...document.querySelectorAll<HTMLElement>('[data-slot="data-region-grid"]')].find(
      (e) => e.getBoundingClientRect().height > 0,
    );
    const viewport = grid?.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]');
    if (!viewport) return { rows: {}, missing: ["the grid at 1440"] };
    const rows: Record<string, { price: string; place: string }> = {};
    const missing = new Set<string>();
    // Words a person sees: a locked cell also carries words for screen readers («Ô đang khoá: …»), never shown.
    const seen = (root: HTMLElement | null) => {
      if (!root) return "";
      const hidden = (e: Element) => {
        const c = getComputedStyle(e);
        return c.display === "none" || c.visibility === "hidden" || c.clipPath === "inset(50%)";
      };
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let out = "";
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        let shown = true;
        for (let e = n.parentElement; e && e !== root.parentElement; e = e.parentElement)
          if (hidden(e)) shown = false;
        if (shown) out += ` ${n.textContent ?? ""}`;
      }
      return out.replace(/\s+/g, " ").trim();
    };
    const words = (tr: Element, column: string) => {
      const td = tr.querySelector<HTMLElement>(`td[data-col-id="${column}"]`);
      if (!td) missing.add(column);
      return seen(td);
    };
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    viewport.scrollTop = 0;
    await frame();
    for (let step = 0; step < 400; step++) {
      for (const tr of viewport.querySelectorAll("tbody tr[data-row-id]")) {
        const id = tr.getAttribute("data-row-id")!;
        if (rows[id] || !tr.querySelector('td[data-col-id="Listing.unitNumber"]')) continue;
        rows[id] = {
          price: words(tr, "Listing.listPrice"),
          place: [words(tr, "Listing.buildingName"), words(tr, "Listing.subdivisionName")]
            .filter((part) => part !== "")
            .join(" · "),
        };
      }
      if (viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 1) break;
      viewport.scrollTop += Math.max(1, Math.floor(viewport.clientHeight * 0.7));
      await frame();
    }
    return { rows, missing: [...missing] };
  });
  if (read.missing.length > 0)
    throw new Error(`the grid at 1440 shows no column ${read.missing.join(", ")}`);
  return read.rows;
}

/**
 * Every card shown against its grid row: the building tile gone, the status on line 1, the price's words equal to the
 * grid's price cell at the end of line 1 (a row has a price when its cell is neither empty nor the empty-value dash),
 * line 2 reading «<toà> · <dự án>» of the row on one line and running to the card's edge when cut.
 */
async function cardProblems(
  page: Page,
  truth: Record<string, RowTruth>,
): Promise<{ cards: number; problems: string[] }> {
  return page.evaluate((truth) => {
    const out: string[] = [];
    const cards = [
      ...document.querySelectorAll<HTMLElement>('[data-slot="listing-card"][data-layout="row"]'),
    ].filter((c) => c.getBoundingClientRect().height > 0);
    const list = document.querySelector('[data-slot="phone-list"]');
    if (list && list.scrollWidth > innerWidth)
      out.push(`card list overflows ${innerWidth} by ${list.scrollWidth - innerWidth} px`);
    const priced = (words: string | undefined) =>
      words !== undefined && words !== "" && words !== "—";
    let cardsWithPrice = 0;
    let rowsWithPrice = 0;
    for (const card of cards) {
      const part = (slot: string) => card.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
      const code = part("listing-card-unit")?.textContent?.trim() ?? "?";
      const row = truth[card.dataset.listingId ?? ""];
      if (!row) out.push(`card «${code}» has no row in the grid`);
      if (
        card.parentElement?.querySelector(
          '[data-slot="building-tile"], .bg-muted[aria-hidden="true"]',
        )
      )
        out.push(`card «${code}» still shows the building tile`);
      const unit = part("listing-card-unit")!.getBoundingClientRect();
      const status = part("listing-card-status")?.getBoundingClientRect();
      if (!status || Math.abs(status.top - unit.top) > 4 || status.left < unit.right)
        out.push(`status of «${code}» is not on line 1`);
      const price = part("listing-card-price");
      const priceWords = (price?.innerText ?? "").replace(/\s+/g, " ").trim();
      if (priced(priceWords)) cardsWithPrice += 1;
      if (priced(row?.price)) rowsWithPrice += 1;
      if (row && priced(row.price) && !priced(priceWords))
        out.push(`card «${code}» shows no price, wanted «${row.price}»`);
      else if (row && priceWords !== row.price)
        out.push(`price of «${code}» reads «${priceWords}», wanted «${row.price}»`);
      if (price && priced(priceWords)) {
        const p = price.getBoundingClientRect();
        const lineOne = [...(price.parentElement?.children ?? [])].map(
          (e) => e.getBoundingClientRect().right,
        );
        if (Math.abs(p.top - unit.top) > 4 || p.right < Math.max(...lineOne) - 0.5)
          out.push(`price of «${code}» is not at the end of line 1`);
      }
      const place = part("listing-card-place");
      if (!place) {
        out.push(`card «${code}» has no line 2`);
        continue;
      }
      const placeWords = (place.textContent ?? "").replace(/\s+/g, " ").trim();
      if (row && placeWords !== row.place)
        out.push(`line 2 of «${code}» reads «${placeWords}», wanted «${row.place}»`);
      const lineHeight = parseFloat(getComputedStyle(place).lineHeight);
      if (place.getBoundingClientRect().height > lineHeight + 1)
        out.push(`line 2 of «${code}» takes more than one line`);
      // Cut with an ellipsis: line 2 runs to the right edge of the card's words, not short of it.
      if (place.scrollWidth > place.clientWidth + 1) {
        const short =
          place.parentElement!.getBoundingClientRect().right - place.getBoundingClientRect().right;
        if (short > 1)
          out.push(`line 2 of «${code}» is cut ${Math.round(short)} px short of the card's edge`);
      }
    }
    if (cardsWithPrice !== rowsWithPrice)
      out.push(`${cardsWithPrice} cards show a price, ${rowsWithPrice} of their rows have one`);
    return { cards: cards.length, problems: out };
  }, truth);
}

test.describe("AC-4 · phone card", () => {
  test("AC-4 · phone card without the grey tile, status on line 1, price at its end, fits 320", async ({
    page,
  }) => {
    test.setTimeout(300_000);
    const truth = await gridTruth(page);
    let measured = 0;
    for (const width of [320, 360, 414] as const)
      for (const scheme of SCHEMES) {
        await open(page, "/inventory", width, scheme);
        const read = await cardProblems(page, truth);
        expect(read.cards).toBeGreaterThanOrEqual(5);
        expect(read.problems).toEqual([]);
        measured += 1;
      }
    // Hỏi-1 (a): with a role that may send, a card without a photo has a 44 px tick box at its top left; a tap on it
    // ticks the unit and opens no record.
    await open(page, "/inventory?role=BuyerAgent", 360);
    const box = page.locator('[data-slot="phone-card-select"]').first();
    const size = await box.boundingBox();
    expect(size && size.width >= 44 && size.height >= 44).toBe(true);
    const tick = box.getByRole("checkbox");
    await box.click({ position: { x: 4, y: 4 } });
    await expect(tick).toBeChecked();
    await expect(page).not.toHaveURL(/record=/);
    assertCount(measured, 6);
  });

  test("AC-4 · red: the same measure fails on a broken card", async ({ page }) => {
    const truth = await gridTruth(page);
    await open(page, "/inventory", 360);
    await suaTrang(page, () => {
      const card = document.querySelector('[data-slot="listing-card"][data-layout="row"]')!;
      const tile = document.createElement("span");
      tile.dataset.slot = "building-tile";
      card.prepend(tile);
      const status = card.querySelector('[data-slot="listing-card-status"]')!;
      card.querySelector('[data-slot="listing-card-place"]')!.after(status);
    });
    const { problems } = await cardProblems(page, truth);
    expect(problems.some((p) => /^card «.+» still shows the building tile$/.test(p))).toBe(true);
    expect(problems.some((p) => /^status of «.+» is not on line 1$/.test(p))).toBe(true);
    // Finding t3: the price and line 2 are compared with the grid's row, one break on each of five priced cards.
    await open(page, "/inventory", 360);
    const broken = await suaTrang(
      page,
      (priced: string[]) => {
        const cards = [
          ...document.querySelectorAll<HTMLElement>(
            '[data-slot="listing-card"][data-layout="row"]',
          ),
        ].filter((c) => priced.includes(c.dataset.listingId ?? ""));
        const code = (c: HTMLElement) =>
          c.querySelector('[data-slot="listing-card-unit"]')!.textContent!.trim();
        const part = (c: HTMLElement, slot: string) =>
          c.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!;
        part(cards[0]!, "listing-card-price").remove();
        part(cards[1]!, "listing-card-price").textContent = "1 đồng";
        part(cards[2]!, "listing-card-place").textContent = "Toà khác · Dự án khác";
        part(cards[3]!, "listing-card-place").remove();
        part(cards[4]!, "listing-card-place").style.width = "40%";
        return cards.slice(0, 5).map(code);
      },
      Object.keys(truth).filter((id) => truth[id]!.price !== "" && truth[id]!.price !== "—"),
    );
    const breaks = (await cardProblems(page, truth)).problems;
    const [noPrice, wrongPrice, wrongPlace, noPlace, cut] = broken;
    expect(breaks.some((p) => p.startsWith(`card «${noPrice}» shows no price, wanted «`))).toBe(
      true,
    );
    expect(
      breaks.some((p) => p.startsWith(`price of «${wrongPrice}» reads «1 đồng», wanted «`)),
    ).toBe(true);
    expect(
      breaks.some((p) => p.startsWith(`line 2 of «${wrongPlace}» reads «Toà khác · Dự án khác»`)),
    ).toBe(true);
    expect(breaks).toContain(`card «${noPlace}» has no line 2`);
    expect(breaks.some((p) => new RegExp(`^line 2 of «${cut}» is cut \\d+ px short`).test(p))).toBe(
      true,
    );
    expect(breaks.some((p) => /^\d+ cards show a price, \d+ of their rows have one$/.test(p))).toBe(
      true,
    );
    await open(page, "/inventory", 320);
    await suaTrang(page, () => {
      (document.querySelector('[data-slot="phone-list"]') as HTMLElement).style.width = "330px";
    });
    expect((await cardProblems(page, truth)).problems).toContain(
      "card list overflows 320 by 10 px",
    );
    expect(() => assertCount(5, 6)).toThrow("measured 5 of 6 cases");
  });
});

// ─── AC-6 · Căn stays pinned ─────────────────────────────────────────────────────────────────────────────────────────

async function pinProblems(page: Page, width: number): Promise<string[]> {
  return page.evaluate((width) => {
    const region = document.querySelector('[data-slot="data-region"]')!;
    const cards = [...region.querySelectorAll('[data-slot="phone-card"]')].filter(
      (c) => c.getBoundingClientRect().height > 0,
    );
    if (cards.length > 0) {
      // A phone draws cards, not the table: the unit code is the card's first words.
      const first = cards[0]!.querySelector('[data-slot="listing-card-unit"]');
      return first && cards[0]!.textContent?.trim().startsWith(first.textContent?.trim() ?? "?")
        ? []
        : [`card does not open with the unit code at ${width}`];
    }
    const heads = [...region.querySelectorAll("thead tr:first-child th")].filter(
      (h) => h.getBoundingClientRect().width > 0,
    );
    const can = heads[1];
    if (!can || !can.textContent?.includes("Căn"))
      return [`column «Căn» is not second at ${width}`];
    return can.getAttribute("data-pinned") === "start" &&
      heads[0]?.getAttribute("data-pinned") === "start"
      ? []
      : [`column «Căn» is not pinned at ${width}`];
  }, width);
}

/** A visible header cell of the grid, by its column's words. */
function headerCell(page: Page, column: string) {
  return page
    .locator('[data-slot="data-region"] thead tr:first-child th:visible')
    .filter({ hasText: column })
    .first();
}

/**
 * The items of a column's header menu, each with whether it is ticked; null when the header has no menu at all. Read
 * from the structure, not from a wait for something that may not come: a header with a menu has a trigger that says so
 * (`aria-haspopup="menu"`, set by Base UI's menu trigger). ReUI draws a sortable column that may not be pinned as a
 * plain sort button, which is what Hỏi-8 makes of «Căn» (first browser run of 2026-12-12).
 */
async function menuOf(
  page: Page,
  column: string,
): Promise<{ name: string; ticked: boolean }[] | null> {
  const trigger = headerCell(page, column).locator(
    '[data-slot="sheet-header"] button[aria-haspopup="menu"]',
  );
  if ((await trigger.count()) === 0) return null;
  await trigger.first().click();
  const menu = page.getByRole("menu");
  await expect(menu.getByRole("menuitem").first()).toBeVisible();
  const items = await menu.getByRole("menuitem").evaluateAll((els) =>
    els.map((e) => ({
      name: (e.textContent ?? "").trim(),
      ticked: e.querySelector("svg.lucide-check") !== null,
    })),
  );
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  return items;
}

/** The pin items a column's header menu offers (none when it has no menu). */
function pinItems(menu: { name: string }[] | null): string[] {
  return (menu ?? []).map((i) => i.name).filter((n) => /^Ghim bên (trái|phải)$/.test(n));
}

/** The order a header cell's sort walks through as its button is pressed three times. */
const SORT_WALK = ["ascending", "descending", "none"] as const;

/**
 * What is wrong with the «Căn» header (owner 2026-12-12, AC-6): it has no menu, so nothing offers to unpin it, and a
 * press on it sorts by Căn — up, down, then not sorted — read from the header cell's aria-sort. Both said positively:
 * the first run's check passed on an empty reading.
 */
async function canHeaderProblems(page: Page): Promise<string[]> {
  const out: string[] = [];
  const cell = headerCell(page, "Căn");
  if ((await cell.locator('button[aria-haspopup="menu"]').count()) > 0)
    out.push("column «Căn» has a header menu");
  const walk: string[] = [];
  for (let press = 0; press < SORT_WALK.length; press += 1) {
    await cell.locator('[data-slot="sheet-header"] button').first().click();
    await expect(page.getByRole("menu")).toHaveCount(0);
    walk.push((await cell.getAttribute("aria-sort")) ?? "");
  }
  if (walk.join(",") !== SORT_WALK.join(","))
    out.push(`column «Căn» sorts ${walk.join(" → ")}, wanted ${SORT_WALK.join(" → ")}`);
  return out;
}

/**
 * What is wrong with the first data column of a grid other than the inventory (AC-6 names Căn on the inventory alone;
 * design.md, Hỏi-8: «cột khác giữ ghim/bỏ ghim»): its header keeps the menu, the menu's «Ghim bên trái» is ticked, and
 * pressing it unpins the column. Read after the run of 2026-12-12 found the lock on every grid's first column.
 */
async function otherFirstColumnProblems(
  page: Page,
  screen: string,
  width: number,
): Promise<string[]> {
  const first = page.locator('[data-slot="data-region"] thead tr:first-child th:visible').nth(1);
  const name = ((await first.textContent()) ?? "").trim();
  const trigger = first.locator('[data-slot="sheet-header"] button[aria-haspopup="menu"]');
  if ((await trigger.count()) === 0)
    return [`first column «${name}» on ${screen} ${width} has no header menu`];
  await trigger.first().click();
  const pin = page.getByRole("menuitem", { name: "Ghim bên trái" });
  await expect(pin).toBeVisible();
  if ((await pin.locator("svg.lucide-check").count()) === 0) {
    await page.keyboard.press("Escape");
    return [`first column «${name}» on ${screen} ${width} is not pinned`];
  }
  // Read the header by its name: once unpinned it leaves the frozen columns, so its place in the row changes.
  const id = await first.getAttribute("data-col-id");
  await pin.click();
  await expect(
    page.locator(`[data-slot="data-region"] thead tr:first-child th[data-col-id="${id}"]:visible`),
  ).not.toHaveAttribute("data-pinned", /.+/);
  return [];
}

test.describe("AC-6 · Căn stays pinned", () => {
  test("AC-6 · Căn stays pinned, record closed and pinned", async ({ page }) => {
    test.setTimeout(300_000);
    let measured = 0;
    for (const width of [360, 414, 1024, 1440] as const)
      for (const panel of ["closed", "pinned"] as const) {
        await open(
          page,
          panel === "closed" ? "/inventory" : `/inventory?record=${RECORD_ID}`,
          width,
          "light",
          HEIGHT[width],
          panel === "pinned" && width >= 1024,
        );
        if (panel === "pinned" && width >= 1024)
          await page.locator('[data-slot="record-pin"]').first().click();
        expect(await pinProblems(page, width)).toEqual([]);
        if (width >= 1024 && panel === "closed") {
          expect(await canHeaderProblems(page)).toEqual([]);
          const toa = await menuOf(page, "Toà");
          expect(toa?.find((i) => i.name === "Ghim bên trái")?.ticked).toBe(true);
        }
        measured += 1;
      }
    // Unpinning Toà with its ticked «Ghim bên trái» (L4: no header carries a «Bỏ ghim» button) leaves Căn pinned.
    await open(page, "/inventory", 1440);
    await headerCell(page, "Toà")
      .locator('[data-slot="sheet-header"] button[aria-haspopup="menu"]')
      .first()
      .click();
    await page.getByRole("menuitem", { name: "Ghim bên trái" }).click();
    await expect(headerCell(page, "Toà")).not.toHaveAttribute("data-pinned", /.+/);
    expect(await pinProblems(page, 1440)).toEqual([]);
    assertCount(measured, 8);
  });

  test("AC-6 · red: an unpinned Căn fails the same measure", async ({ page }) => {
    await open(page, "/inventory", 1440);
    await suaTrang(page, () => {
      document
        .querySelector('[data-slot="data-region"] thead tr:first-child th:nth-child(2)')!
        .removeAttribute("data-pinned");
    });
    expect(await pinProblems(page, 1440)).toContain("column «Căn» is not pinned at 1440");
    // A menu trigger on the «Căn» header fails the same measure.
    await open(page, "/inventory", 1440);
    await suaTrang(page, () => {
      const header = [
        ...document.querySelectorAll('[data-slot="data-region"] thead tr:first-child th'),
      ].find((h) => h.textContent?.includes("Căn"))!;
      header.querySelector("button")!.setAttribute("aria-haspopup", "menu");
    });
    expect(await canHeaderProblems(page)).toContain("column «Căn» has a header menu");
    // The pin-item reading sees pin items where a menu has them (Toà).
    await open(page, "/inventory", 1440);
    expect(pinItems(await menuOf(page, "Toà"))).toEqual(["Ghim bên trái", "Ghim bên phải"]);
    expect(() => assertCount(7, 8)).toThrow("measured 7 of 8 cases");
  });

  test("AC-6 · the other grids keep the menu that unpins their first column", async ({ page }) => {
    test.setTimeout(300_000);
    for (const screen of ["/contacts", "/sent"] as const)
      for (const width of [1024, 1440] as const) {
        await open(page, screen, width);
        expect(await otherFirstColumnProblems(page, screen, width)).toEqual([]);
      }
    // Red: a first column drawn as the inventory's (no menu) fails the same measure.
    await open(page, "/contacts", 1440);
    await suaTrang(page, () => {
      const header = document.querySelectorAll(
        '[data-slot="data-region"] thead tr:first-child th',
      )[1]!;
      header.querySelectorAll("[aria-haspopup]").forEach((b) => b.removeAttribute("aria-haspopup"));
    });
    expect((await otherFirstColumnProblems(page, "/contacts", 1440))[0]).toMatch(
      /^first column «.+» on \/contacts 1440 has no header menu$/,
    );
  });
});

// ─── AC-8 · listings one line ────────────────────────────────────────────────────────────────────────────────────────

const units = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));
const current = buildSampleListings({ companyId: SAMPLE_COMPANY.id, units });
const earlier = sampleEarlierListings(current);
const all = [...current.listings, ...earlier.listings];
const links = [...current.listingUnits, ...earlier.listingUnits];
/** A unit with three listings, read from the sample data, never typed by hand. */
const THREE = current.listings.find(
  (l) =>
    listingsOfUnit(current.listingUnits.find((x) => x.listingId === l.id)!.upi, all, links)
      .length === 3,
)!.id;

/**
 * From this width each listing is one line, its price and day shown whole; below it each takes two even lines (row VP10-3
 * round 4, h-103: at 360 the line «Lần <n> · đang xem», the status and the price and day do not fit, measured 398 px of 328).
 */
const ONE_LINE_FROM = 414;

interface ListingLine {
  label: string;
  tops: number[];
  height: number;
  current: boolean;
  link: boolean;
  /** The price and day are cut short (their box is narrower than their words). */
  cut: boolean;
}

async function readListings(page: Page): Promise<ListingLine[]> {
  return page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="listings-of-unit"] li[data-listing-id]',
      ),
    ].map((li) => {
      // Every text box of the item, so a line broken inside one span still counts as two.
      const tops = new Set<number>();
      const walk = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects())
          if (r.width > 0) tops.add(Math.round(r.top / 3) * 3);
      }
      const label = li.querySelector('[data-slot="listing-in-view"], [data-slot="listing-other"]');
      const priceDay = li.querySelector<HTMLElement>('[data-slot="listing-price-day"]');
      return {
        label: label?.textContent?.trim() ?? "",
        tops: [...tops].sort((a, b) => a - b),
        height: li.getBoundingClientRect().height,
        current: label?.getAttribute("aria-current") === "true",
        link:
          label?.getAttribute("data-slot") === "listing-other" &&
          label.querySelector("svg") !== null,
        cut: priceDay === null || priceDay.scrollWidth > priceDay.clientWidth + 0.5,
      };
    }),
  );
}

function listingProblems(lines: ListingLine[], width: number): string[] {
  const out: string[] = [];
  if (lines.length !== 3) return [`${lines.length} listings isShownBox, wanted 3`];
  const lineCount = (l: ListingLine) =>
    l.tops.filter((t, i) => i === 0 || t - l.tops[i - 1]! > 3).length;
  for (const l of lines) {
    const n = lineCount(l);
    if (width >= ONE_LINE_FROM && n > 1)
      out.push(`listing «${l.label}» wraps to ${n} lines at ${width}`);
    if (width < ONE_LINE_FROM && n !== 2)
      out.push(`listing «${l.label}» is ${n === 1 ? "one line" : `${n} lines`} at ${width}`);
    if (l.cut) out.push(`listing «${l.label}» cuts its price and day at ${width}`);
  }
  if (width < ONE_LINE_FROM) {
    const heights = lines.map((l) => Math.round(l.height));
    if (Math.max(...heights) - Math.min(...heights) > 1)
      out.push(`listing heights differ at ${width}: ${heights.join(", ")}`);
  }
  const shown = lines.filter((l) => l.current);
  if (shown.length !== 1 || !/^Lần \d+ · đang xem$/.test(shown[0]!.label))
    out.push("the listing in view does not read «Lần <n> · đang xem»");
  if (lines.filter((l) => !l.current).some((l) => !l.link))
    out.push("an earlier listing is not a link with an arrow");
  return out;
}

test.describe("AC-8 · listings one line", () => {
  test("AC-8 · listings one line from 414, two even lines below, price and day whole", async ({
    page,
  }) => {
    test.setTimeout(300_000);
    let measured = 0;
    for (const width of [320, 360, 414, 1024, 1440] as const)
      for (const scheme of SCHEMES) {
        await open(page, `/inventory?record=${THREE}`, width, scheme);
        await page.locator('[data-slot="listings-of-unit"] li').nth(2).waitFor();
        expect(listingProblems(await readListings(page), width)).toEqual([]);
        measured += 1;
      }
    assertCount(measured, 10);
  });

  test("AC-8 · red: a wider price block wraps at 414, one-line items at 320, price and day cut", async ({
    page,
  }) => {
    await open(page, `/inventory?record=${THREE}`, 414);
    await page.locator('[data-slot="listings-of-unit"] li').nth(2).waitFor();
    await suaTrang(page, () => {
      document.querySelectorAll<HTMLElement>('[data-slot="listings-of-unit"] li').forEach((li) => {
        li.style.flexWrap = "wrap";
        (li.lastElementChild as HTMLElement).style.minWidth = "100%";
      });
    });
    const wrapped = listingProblems(await readListings(page), 414);
    expect(
      wrapped.some((p) => /^listing «Lần \d+ · đang xem» wraps to 2 lines at 414$/.test(p)),
    ).toBe(true);
    await open(page, `/inventory?record=${THREE}`, 320);
    await page.locator('[data-slot="listings-of-unit"] li').nth(2).waitFor();
    await suaTrang(page, () => {
      document.querySelectorAll<HTMLElement>('[data-slot="listings-of-unit"] li').forEach((li) => {
        li.style.flexWrap = "nowrap";
        (li.firstElementChild as HTMLElement).style.width = "auto";
      });
    });
    const oneLine = listingProblems(await readListings(page), 320);
    expect(oneLine.some((p) => /^listing «Lần \d+ · đang xem» is one line at 320$/.test(p))).toBe(
      true,
    );
    // Cut short: the price and day of every listing squeezed to 40 px at 414.
    await open(page, `/inventory?record=${THREE}`, 414);
    await page.locator('[data-slot="listings-of-unit"] li').nth(2).waitFor();
    await suaTrang(page, () => {
      document
        .querySelectorAll<HTMLElement>('[data-slot="listing-price-day"]')
        .forEach((el) => (el.style.maxWidth = "40px"));
    });
    const cut = listingProblems(await readListings(page), 414);
    expect(
      cut.some((p) => /^listing «Lần \d+ · đang xem» cuts its price and day at 414$/.test(p)),
    ).toBe(true);
    expect(() => assertCount(9, 10)).toThrow("measured 9 of 10 cases");
  });
});

// ─── Record sua-tin-rao-cat-gia-1024 · the listings follow the record's width, not the screen's ──────────────────────

/** Where the record is opened: whole on a phone, floating beside the grid, or pinned as a column. */
type Layout = "phone" | "floating" | "pinned";
const RECORD_LAYOUT: Record<Layout, string> = {
  phone: "screen",
  floating: "float",
  pinned: "pinned",
};
interface Place {
  layout: Layout;
  width: 320 | 360 | 412 | 414 | 768 | 1024 | 1440;
  /** The list's own width there, written from the record's width less its padding and border (px, ±1). */
  inner: number;
  lines: 1 | 2;
}

/** From this width of the list itself each listing is one line; below it two even lines. */
const LIST_ONE_LINE_FROM = 376;
const PLACES: readonly Place[] = [
  { layout: "phone", width: 320, inner: 288, lines: 2 },
  { layout: "phone", width: 360, inner: 328, lines: 2 },
  { layout: "phone", width: 412, inner: 380, lines: 1 },
  { layout: "phone", width: 414, inner: 382, lines: 1 },
  { layout: "floating", width: 768, inner: 287, lines: 2 },
  { layout: "floating", width: 1024, inner: 376.6, lines: 1 },
  { layout: "floating", width: 1440, inner: 479, lines: 1 },
  { layout: "pinned", width: 1024, inner: 288, lines: 2 },
  { layout: "pinned", width: 1440, inner: 288, lines: 2 },
];
const placeName = (p: Place) => `${p.layout} ${p.width}`;
const NARROW_PIN = 320;
const PIN_COOKIE_NAME = "ho_so_ghim";
const LISTINGS = '[data-slot="listings-of-unit"]';

async function openAt(page: Page, place: Place, scheme: Scheme = "light"): Promise<void> {
  const pinned = place.layout === "pinned";
  await page.context().clearCookies();
  await page.context().addCookies([
    { name: PIN_COOKIE_NAME, value: `${pinned ? 1 : 0}:${NARROW_PIN}`, url: "http://127.0.0.1" },
    // Under 1200 px the record cannot pin while the App Shell's second column is open.
    { name: SECOND_COLUMN_COOKIE, value: place.width < 1200 ? "0" : "1", url: "http://127.0.0.1" },
  ]);
  await page.emulateMedia({ colorScheme: scheme });
  await page.setViewportSize({ width: place.width, height: 900 });
  await page.goto(`/inventory?record=${THREE}`);
  await rowsDrawn(page);
  await pageReady(page);
  await page.locator(`${LISTINGS} li`).nth(2).waitFor();
  await expect(page.locator("[data-record-layout]")).toHaveAttribute(
    "data-record-layout",
    RECORD_LAYOUT[place.layout],
  );
}

interface ListingBox {
  label: string;
  /** How far the middle of «Lần <n>» stands from the middle of its status: 0 when both are on one line. */
  labelOff: number;
  /** Top of the status and of the price and day, and how tall the listing is. */
  statusTop: number;
  statusBottom: number;
  priceTop: number;
  priceLeft: number;
  priceRight: number;
  priceLines: number;
  height: number;
  cut: boolean;
  outside: boolean;
}
interface ListingsRead {
  inner: number;
  scrolls: boolean;
  items: ListingBox[];
}

async function readList(page: Page): Promise<ListingsRead> {
  return page.evaluate((scope) => {
    const ul = document.querySelector<HTMLElement>(`${scope} ul`);
    if (!ul) throw new Error("no list of listings");
    const list = ul.getBoundingClientRect();
    let scroller: HTMLElement | null = ul;
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY))
      scroller = scroller.parentElement;
    return {
      inner: list.width,
      scrolls: scroller !== null && scroller.scrollWidth > scroller.clientWidth,
      items: [...ul.querySelectorAll<HTMLElement>("li[data-listing-id]")].map((li) => {
        const price = li.querySelector<HTMLElement>('[data-slot="listing-price-day"]');
        const status = li.querySelector<HTMLElement>("[data-status]");
        if (!price || !status) throw new Error("a listing without its status or its price and day");
        const words = document.createRange();
        words.selectNodeContents(price);
        const text = words.getBoundingClientRect();
        const box = price.getBoundingClientRect();
        const badge = status.getBoundingClientRect();
        const name = li.querySelector('[data-slot="listing-in-view"], [data-slot="listing-other"]');
        if (!name) throw new Error("a listing without its number");
        const number = name.getBoundingClientRect();
        const priceTops = [...words.getClientRects()].map((r) => Math.round(r.top / 3));
        return {
          label: name.textContent?.trim() ?? "",
          labelOff: Math.abs((number.top + number.bottom - badge.top - badge.bottom) / 2),
          statusTop: badge.top,
          statusBottom: badge.bottom,
          priceTop: text.top,
          priceLeft: text.left,
          priceRight: text.right,
          priceLines: new Set(priceTops).size,
          height: li.getBoundingClientRect().height,
          cut: text.width > box.width + 0.5 || price.scrollWidth > price.clientWidth + 1,
          outside: text.right > list.right + 0.5 || text.left < list.left - 0.5,
        };
      }),
    };
  }, LISTINGS);
}

/** The price and day of a listing not shown whole: holds at any letter width, so it never asks for a line count. */
function cutProblems(read: ListingsRead, name: string): string[] {
  const out: string[] = [];
  if (read.items.length !== 3) return [`${read.items.length} listings at ${name}, wanted 3`];
  for (const l of read.items) {
    if (l.cut) out.push(`listing «${l.label}» cuts its price and day at ${name}`);
    if (l.outside) out.push(`listing «${l.label}» runs out of the record at ${name}`);
    if (l.priceLines !== 1) out.push(`listing «${l.label}» breaks its price and day at ${name}`);
  }
  if (read.scrolls) out.push(`the record scrolls sideways at ${name}`);
  return out;
}

function lineProblems(read: ListingsRead, lines: 1 | 2, name: string): string[] {
  const out = cutProblems(read, name);
  for (const l of read.items) {
    const below = l.priceTop >= l.statusBottom - 1;
    if (l.labelOff > 3) out.push(`listing «${l.label}» stands apart from its status at ${name}`);
    if (lines === 1 && below) out.push(`listing «${l.label}» wraps to 2 lines at ${name}`);
    if (lines === 2 && !below) out.push(`listing «${l.label}» is one line at ${name}`);
  }
  const heights = read.items.map((l) => Math.round(l.height));
  if (Math.max(...heights) - Math.min(...heights) > 1)
    out.push(`listing heights differ at ${name}: ${heights.join(", ")}`);
  // One line: the three prices end on one edge. Two lines: they start on one.
  const edges = read.items.map((l) => (lines === 1 ? l.priceRight : l.priceLeft));
  if (Math.max(...edges) - Math.min(...edges) > 1) out.push(`the prices do not line up at ${name}`);
  return out;
}

/** The list as it was before this record: one line whose price and day are cut short. */
async function oldOneLine(page: Page): Promise<void> {
  await suaTrang(
    page,
    (scope) => {
      document.querySelectorAll<HTMLElement>(`${scope} li`).forEach((li) => {
        li.style.flexWrap = "nowrap";
        (li.firstElementChild as HTMLElement).style.width = "auto";
        const price = li.querySelector<HTMLElement>('[data-slot="listing-price-day"]')!;
        Object.assign(price.style, {
          minWidth: "0",
          flexShrink: "1",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        });
      });
    },
    LISTINGS,
  );
}

test.describe("LC-1 · listings by the record's width", () => {
  test("LC-1 · one line from 376 px of record, two even lines below, price and day whole", async ({
    page,
  }) => {
    test.setTimeout(400_000);
    const problems: string[] = [];
    let measured = 0;
    for (const place of PLACES)
      for (const scheme of SCHEMES) {
        await openAt(page, place, scheme);
        const read = await readList(page);
        const name = placeName(place);
        if (Math.abs(read.inner - place.inner) > 1)
          problems.push(`the list is ${read.inner} px at ${name}, wanted ${place.inner}`);
        if (read.inner >= LIST_ONE_LINE_FROM !== (place.lines === 1))
          problems.push(`the list's width ${read.inner} and its line count disagree at ${name}`);
        problems.push(...lineProblems(read, place.lines, name));
        measured += 1;
      }
    expect(problems).toEqual([]);
    assertCount(measured, 18);
  });

  test("LC-1 · red: one line with a cut price at 768 and pinned, a wrapped line at 1440", async ({
    page,
  }) => {
    const at = (layout: Layout, width: number) =>
      PLACES.find((p) => p.layout === layout && p.width === width)!;
    await openAt(page, at("floating", 768));
    await oldOneLine(page);
    expect(lineProblems(await readList(page), 2, "floating 768")).toContain(
      "listing «Lần 3 · đang xem» cuts its price and day at floating 768",
    );
    await openAt(page, at("pinned", 1440));
    await oldOneLine(page);
    expect(lineProblems(await readList(page), 2, "pinned 1440")).toContain(
      "listing «Lần 3 · đang xem» is one line at pinned 1440",
    );
    await openAt(page, at("floating", 1440));
    await suaTrang(
      page,
      (scope) => {
        document.querySelectorAll<HTMLElement>(`${scope} li`).forEach((li) => {
          li.style.flexWrap = "wrap";
          (li.lastElementChild as HTMLElement).style.minWidth = "100%";
        });
      },
      LISTINGS,
    );
    expect(lineProblems(await readList(page), 1, "floating 1440")).toContain(
      "listing «Lần 3 · đang xem» wraps to 2 lines at floating 1440",
    );
    expect(() => assertCount(17, 18)).toThrow("measured 17 of 18 cases");
  });
});

/**
 * The most «Lần 3 · đang xem» can need on CI's Linux without the side padding of its number: on d6a708b56 the line fits
 * 382 px of list (414) and is cut at 376.6 (1024), CI run 49434451437, and 20 px of it were that padding. The padding is
 * left out so that the component's own adds to it: put back, the line no longer fits.
 */
const LINUX_WORDS_AT_MOST = 362;

/** Widens the words of the listing in view to `to` px, its number's own padding apart; returns what they needed. */
async function widenWords(page: Page, to: number): Promise<number> {
  return suaTrang(
    page,
    ({ scope, to }) => {
      const number = document.querySelector<HTMLElement>(`${scope} [aria-current="true"]`)!;
      const li = number.closest("li")!;
      const price = li.querySelector<HTMLElement>('[data-slot="listing-price-day"]')!;
      const left = li.firstElementChild!.getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(li).columnGap);
      const { paddingLeft, paddingRight } = getComputedStyle(number);
      const padding = parseFloat(paddingLeft) + parseFloat(paddingRight);
      const need = left + gap + price.getBoundingClientRect().width - padding;
      price.style.paddingLeft = `${Math.max(0, to - need)}px`;
      return need;
    },
    { scope: LISTINGS, to },
  );
}

test.describe("LC-2 · room for the letters of CI's Linux", () => {
  const AT_1024 = PLACES.find((p) => p.layout === "floating" && p.width === 1024)!;

  test("LC-2 · words as wide as Linux's still leave one line at 1024", async ({ page }) => {
    await openAt(page, AT_1024);
    const need = await widenWords(page, LINUX_WORDS_AT_MOST);
    expect(need, "the words need more than planned for").toBeLessThanOrEqual(LINUX_WORDS_AT_MOST);
    expect(lineProblems(await readList(page), 1, "floating 1024")).toEqual([]);
  });

  test("LC-2 · red: the number's old padding on both sides no longer fits", async ({ page }) => {
    await openAt(page, AT_1024);
    await suaTrang(
      page,
      (scope) => {
        const number = document.querySelector<HTMLElement>(`${scope} [aria-current="true"]`)!;
        number.style.paddingRight = getComputedStyle(number).paddingLeft;
      },
      LISTINGS,
    );
    await widenWords(page, LINUX_WORDS_AT_MOST);
    expect(lineProblems(await readList(page), 1, "floating 1024")).toContain(
      "listing «Lần 3 · đang xem» wraps to 2 lines at floating 1024",
    );
  });
});

test.describe("LC-3 · the listings follow the divider", () => {
  const PINNED = PLACES.find((p) => p.layout === "pinned" && p.width === 1440)!;

  /**
   * Drags the divider until the list itself is `inner` px wide. The split rounds the column, so one drag may land a pixel
   * off: it is dragged again from where it stands, and the width must end within a pixel of `inner` all the same.
   */
  async function dragListTo(page: Page, inner: number): Promise<ListingsRead> {
    let read = await readList(page);
    for (let drags = 0; drags < 4 && Math.abs(read.inner - inner) >= 1; drags += 1) {
      const d = await page.getByRole("separator", { name: "Đổi rộng hồ sơ" }).boundingBox();
      if (!d) throw new Error("no divider");
      const [x, y] = [d.x + d.width / 2, d.y + d.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + read.inner - inner, y, { steps: 10 });
      await page.mouse.up();
      read = await readList(page);
    }
    expect(Math.abs(read.inner - inner), `the list is ${read.inner} px`).toBeLessThan(1);
    return read;
  }

  test("LC-3 · two lines up to 375 px, one from 377, both ways, without a reload", async ({
    page,
  }) => {
    await openAt(page, PINNED);
    await page.evaluate(() => Object.assign(window, { lcSamePage: true }));
    for (const [inner, lines] of [
      [LIST_ONE_LINE_FROM - 1, 2],
      [LIST_ONE_LINE_FROM + 1, 1],
      [480, 1],
      [LIST_ONE_LINE_FROM - 1, 2],
      [288, 2],
    ] as const)
      expect(lineProblems(await dragListTo(page, inner), lines, `list ${inner}`)).toEqual([]);
    expect(await page.evaluate(() => "lcSamePage" in window)).toBe(true);
  });

  test("LC-3 · red: a list that stays one line under 376 px", async ({ page }) => {
    await openAt(page, PINNED);
    await dragListTo(page, LIST_ONE_LINE_FROM - 1);
    await oldOneLine(page);
    expect(lineProblems(await readList(page), 2, "list 375")).toContain(
      "listing «Lần 3 · đang xem» is one line at list 375",
    );
  });
});

/** Letters wider than this machine's, and the longest words the list can show. */
const LETTER_SPACING_PX = [0.25, 0.5, 1, 2] as const;
const longest = (words: string[]) => words.reduce((a, b) => (b.length > a.length ? b : a));
const LONGEST_STATUS = longest(
  STANDARD_STATUSES.flatMap((s) => [statusLabel(s, "sale"), statusLabel(s, "lease")]),
);
/** The longest price the price field takes: the top of each way formatMoney writes one («999,9 triệu» is the longest). */
const LONGEST_PRICE = longest(
  [PRICE_CEILING, PRICE_CEILING - 10_000_000, 999_900_000, 999_999].map(formatMoney),
);
interface Wording {
  spacing?: number;
  status?: string;
  price?: string;
}
const WORDINGS: readonly Wording[] = [
  ...LETTER_SPACING_PX.map((spacing) => ({ spacing })),
  { status: LONGEST_STATUS },
  { price: LONGEST_PRICE },
  { spacing: 2, status: LONGEST_STATUS, price: LONGEST_PRICE },
];

async function reword(page: Page, wording: Wording): Promise<void> {
  await suaTrang(
    page,
    ({ scope, wording }) => {
      const ul = document.querySelector<HTMLElement>(`${scope} ul`)!;
      const { spacing, status, price } = wording;
      if (status) ul.querySelectorAll("[data-status]").forEach((el) => (el.textContent = status));
      if (price)
        ul.querySelectorAll('[data-slot="listing-price-day"]').forEach((el) => {
          const day = el.textContent?.split(" · ").at(-1) ?? "";
          el.textContent = `${price} · ${day}`;
        });
      // On every box of words: a button or a badge may set its own letter spacing.
      if (spacing)
        ul.querySelectorAll<HTMLElement>("*").forEach(
          (el) => (el.style.letterSpacing = `${spacing}px`),
        );
    },
    { scope: LISTINGS, wording },
  );
}

test.describe("LC-4 · price and day are never cut", () => {
  test("LC-4 · wider letters and the longest words, at every place of the record", async ({
    page,
  }) => {
    test.setTimeout(600_000);
    const problems: string[] = [];
    let measured = 0;
    for (const place of PLACES)
      for (const wording of WORDINGS) {
        await openAt(page, place);
        await reword(page, wording);
        const name = `${placeName(place)} ${JSON.stringify(wording)}`;
        problems.push(...cutProblems(await readList(page), name));
        measured += 1;
      }
    expect(problems).toEqual([]);
    assertCount(measured, 63);
  });

  test("LC-4 · red: the old cut line at 1024, and pinned at 320 px", async ({ page }) => {
    await openAt(
      page,
      PLACES.find((p) => p.layout === "floating" && p.width === 1024)!,
    );
    await reword(page, { spacing: 1 });
    await oldOneLine(page);
    expect(cutProblems(await readList(page), "floating 1024")).toContain(
      "listing «Lần 3 · đang xem» cuts its price and day at floating 1024",
    );
    await openAt(
      page,
      PLACES.find((p) => p.layout === "pinned" && p.width === 1440)!,
    );
    await oldOneLine(page);
    expect(cutProblems(await readList(page), "pinned 1440")).toContain(
      "listing «Lần 3 · đang xem» cuts its price and day at pinned 1440",
    );
    expect(() => assertCount(62, 63)).toThrow("measured 62 of 63 cases");
  });
});

/** Pictures for the person who decides, taken only on request (LC_ANH names the version: truoc or sau). */
const PICTURES = process.env.LC_ANH;
const SHOTS: readonly { place: string; scheme: Scheme; wording?: Wording }[] = [
  { place: "floating 768", scheme: "light" },
  { place: "floating 1024", scheme: "light" },
  { place: "floating 1024", scheme: "dark" },
  { place: "pinned 1440", scheme: "light" },
  { place: "phone 360", scheme: "light" },
  { place: "phone 412", scheme: "light" },
  { place: "phone 414", scheme: "dark" },
  { place: "floating 1024", scheme: "light", wording: { spacing: 1 } },
];
test("LC-anh · pictures of the listings", async ({ page }) => {
  test.skip(!process.env.LC_ANH, "only on request");
  test.setTimeout(300_000);
  let taken = 0;
  for (const { place, scheme, wording } of SHOTS) {
    await openAt(
      page,
      PLACES.find((p) => placeName(p) === place)!,
      scheme,
    );
    if (wording) await reword(page, wording);
    const name = `${PICTURES}-${place.replace(" ", "-")}-${scheme}${wording ? "-chu-rong" : ""}`;
    await chupAnh(page.locator(LISTINGS), {
      path: `_acceptance/sua-tin-rao-cat-gia-1024/evidence/${name}.png`,
    });
    taken += 1;
  }
  assertCount(taken, 8);
});
