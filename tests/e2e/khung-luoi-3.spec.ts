// decision:record-panel
// Row VP10-3 (record _acceptance/khung-luoi-va-ngan-chi-tiet-3), the browser lane without a database: the grid's one
// frame and its heights (AC-1), the toolbar's order (AC-2), the sideways track and the right-edge fade (AC-3), the phone
// card (AC-4), Căn always pinned (AC-6) and «Các lần chào» one line from 360 (AC-8). Every measure is a function that
// returns what is wrong; each one has a red case on the real page with the message pinned, and every test counts its
// cases against the matrix written here.
import { expect, test, type Page } from "@playwright/test";

import { rowsShown } from "./phone-list";
import { pageReady, suaTrang } from "./sua-trang";

import { sampleUnits, subdivisionNameOf } from "../../src/modules/catalog/sample";
import { listingsOfUnit } from "../../src/modules/listings/record";
import {
  SAMPLE_COMPANY,
  buildSampleListings,
  sampleEarlierListings,
} from "../../src/modules/listings/sample";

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
const BOTTOM_GAP_PX = 16;

// Every test walks its own matrix of widths and themes, so it runs once, in the 1440 project.
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== "1440", "the matrix sets its own widths");
});

function assertCount(measured: number, wanted: number): void {
  if (measured !== wanted) throw new Error(`measured ${measured} of ${wanted} cases`);
}

async function open(
  page: Page,
  path: string,
  width: Width,
  scheme: Scheme = "light",
  height: number = HEIGHT[width],
): Promise<void> {
  await page.emulateMedia({ colorScheme: scheme });
  await page.setViewportSize({ width, height });
  await page.goto(path);
  await rowsShown(page);
  await pageReady(page);
}

// ─── AC-1 · one frame ────────────────────────────────────────────────────────────────────────────────────────────────

/** What is wrong with the region's frame on the page as drawn: titles, frame layers, name, row count. */
async function frameProblems(page: Page, screen: Screen, width: number): Promise<string[]> {
  return page.evaluate(
    ({ screen, width }) => {
      const out: string[] = [];
      const region = document.querySelector<HTMLElement>('[data-slot="data-region"]');
      if (!region) return [`no region on ${screen} ${width}`];
      const shown = (e: Element) => {
        const b = e.getBoundingClientRect();
        return b.width > 0 && b.height > 0;
      };
      const srOnly = (e: Element) => {
        const b = e.getBoundingClientRect();
        const c = getComputedStyle(e);
        return (b.width <= 1 && b.height <= 1) || c.clipPath === "inset(50%)";
      };
      const headings = [...region.querySelectorAll("h1,h2,h3,h4,h5,h6,[role=heading]")];
      for (const h of headings.filter((h) => shown(h) && !srOnly(h)))
        out.push(`region on ${screen} ${width} shows a visible title «${h.textContent?.trim()}»`);
      const forReaders = headings.filter((h) => shown(h) && srOnly(h));
      if (forReaders.length !== 1)
        out.push(`region on ${screen} ${width} has ${forReaders.length} titles for screen readers`);
      const named = document.getElementById(region.getAttribute("aria-labelledby") ?? "");
      if (!named || named.textContent?.trim() === "")
        out.push(`region on ${screen} ${width} has no name`);
      const visible = (sel: string) =>
        [...region.querySelectorAll(sel)].find((e) => shown(e)) as HTMLElement | undefined;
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
      if (layers !== 1) out.push(`region on ${screen} ${width} has ${layers} frame layers`);
      const counts = [
        ...region.querySelectorAll('[data-slot="region-count"], [data-slot="region-footer-count"]'),
      ].filter(shown);
      if (counts.length !== 1) out.push(`row count shown ${counts.length} times at ${width}`);
      else if (!/^\d+( \/ \d+)? dòng$/.test(counts[0]!.textContent?.trim() ?? ""))
        out.push(`row count reads «${counts[0]!.textContent?.trim()}» at ${width}`);
      return out;
    },
    { screen, width },
  );
}

/** Bottom gap and grid height on the inventory screen (AC-1). */
async function heightProblems(page: Page, width: 1024 | 1440): Promise<string[]> {
  const got = await page.evaluate(() => {
    const region = document.querySelector('[data-slot="data-region"]')!;
    const area = [...region.querySelectorAll('[data-slot="data-grid-scroll-area"]')].find(
      (e) => e.getBoundingClientRect().height > 0,
    )!;
    return {
      gap: innerHeight - region.getBoundingClientRect().bottom,
      body: area.getBoundingClientRect().height,
    };
  });
  const out: string[] = [];
  if (Math.abs(got.gap - BOTTOM_GAP_PX) > 1)
    out.push(`bottom gap is ${Math.round(got.gap)} px at ${width}, wanted ${BOTTOM_GAP_PX}`);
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
      measured += 1;
    }
    assertCount(measured, 26);
  });

  test("AC-1 · red: the same measures fail on a broken page", async ({ page }) => {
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
    await open(page, SCREENS.inventory, 1440);
    await suaTrang(page, () => {
      const area = [
        ...document.querySelectorAll<HTMLElement>('[data-slot="data-grid-scroll-area"]'),
      ].find((e) => e.getBoundingClientRect().height > 0)!;
      area.style.height = `${area.getBoundingClientRect().height - 32}px`;
    });
    const short = await heightProblems(page, 1440);
    expect(short.some((p) => /^grid body is \d+ px, wanted at least 614 px$/.test(p))).toBe(true);
    expect(() => assertCount(24, 26)).toThrow("measured 24 of 26 cases");
  });
});

// ─── AC-2 · toolbar order ────────────────────────────────────────────────────────────────────────────────────────────

/** The order AC-2 sets, left to right; «Góc nhìn» is the views button of row IA-3 beside the save button. */
const TOOLBAR_ORDER = [
  "Nhóm theo Toà",
  "Cột",
  "Góc nhìn",
  "Thêm góc nhìn",
  "Lưu thay đổi",
  "Lưu thành mới",
  "Toàn màn hình",
] as const;

interface ToolbarRead {
  names: string[];
  shownWords: string[];
  gapColumnsToViews: number | null;
}

async function readToolbar(page: Page): Promise<ToolbarRead> {
  return page.evaluate(() => {
    const bar = [...document.querySelectorAll('[data-slot="region-toolbar"]')].find(
      (e) => e.getBoundingClientRect().height > 0,
    )!;
    const buttons = [...bar.querySelectorAll<HTMLButtonElement>("button")]
      .filter((b) => b.getBoundingClientRect().width > 0)
      .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    const name = (b: HTMLElement) =>
      (b.getAttribute("aria-label") ?? b.textContent ?? "").trim().replace(/\s+/g, " ");
    // Words a person sees: the button's text without the parts kept for screen readers.
    const seen = (b: HTMLElement) => {
      const copy = b.cloneNode(true) as HTMLElement;
      copy.querySelectorAll(".sr-only").forEach((e) => e.remove());
      return (copy.textContent ?? "").trim();
    };
    const columns = buttons.find((b) => name(b) === "Cột");
    const views = buttons.find((b) => /góc nhìn/i.test(name(b)));
    return {
      names: buttons.map(name),
      shownWords: buttons.map(seen),
      gapColumnsToViews:
        columns && views
          ? views.getBoundingClientRect().left - columns.getBoundingClientRect().right
          : null,
    };
  });
}

/** What is wrong with the toolbar as read: order, full screen last and icon only, words while the record is beside. */
function toolbarProblems(read: ToolbarRead, opts: { iconsOnly: boolean }): string[] {
  const out: string[] = [];
  const known = read.names.filter((n) => (TOOLBAR_ORDER as readonly string[]).includes(n));
  const wanted = TOOLBAR_ORDER.filter((n) => known.includes(n));
  if (known.join("|") !== wanted.join("|"))
    out.push(
      `toolbar order is ${known.map((n) => `«${n}»`).join(", ")} wanted ${wanted.map((n) => `«${n}»`).join(", ")}`,
    );
  const unknown = read.names.filter((n) => !(TOOLBAR_ORDER as readonly string[]).includes(n));
  if (unknown.length > 0) out.push(`toolbar has buttons out of the order: ${unknown.join(", ")}`);
  const full = read.names.indexOf("Toàn màn hình");
  if (full !== read.names.length - 1) out.push("«Toàn màn hình» is not the rightmost button");
  if (full >= 0 && read.shownWords[full] !== "")
    out.push(`full screen shows the words «${read.shownWords[full]}»`);
  if (opts.iconsOnly)
    read.shownWords.forEach((w, i) => {
      if (w !== "") out.push(`«${read.names[i]}» shows words while the record is beside the grid`);
    });
  if (read.gapColumnsToViews !== null && read.gapColumnsToViews <= 24)
    out.push(
      `gap from «Cột» to the views is ${Math.round(read.gapColumnsToViews)} px, wanted more than 24`,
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
        await open(page, `/inventory?role=BuyerAgent${record}`, width);
        if (panel === "pinned") await page.locator('[data-slot="record-pin"]').first().click();
        expect(toolbarProblems(await readToolbar(page), { iconsOnly: panel !== "closed" })).toEqual(
          [],
        );
        measured += 1;
      }
      for (const screen of ["sent", "contacts"] as const) {
        await open(page, SCREENS[screen], width);
        expect(toolbarProblems(await readToolbar(page), { iconsOnly: false })).toEqual([]);
        measured += 1;
      }
    }
    // Full screen: icon only, its hint on hover, and its name changes once pressed.
    await open(page, "/inventory", 1440);
    const toggle = page.locator('[data-slot="full-screen-toggle"]:visible');
    await toggle.hover();
    await expect(page.getByRole("tooltip")).toContainText("Toàn màn hình");
    await toggle.click();
    await expect(toggle).toHaveAccessibleName("Thoát toàn màn hình");
    expect(toolbarProblems(await readToolbar(page), { iconsOnly: false })).toEqual([]);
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
      "toolbar order is «Toàn màn hình», «Nhóm theo Toà», «Cột», «Góc nhìn», «Thêm góc nhìn» wanted «Nhóm theo Toà», «Cột», «Góc nhìn», «Thêm góc nhìn», «Toàn màn hình»",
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
              rightGap: grid.getBoundingClientRect().right - f.right,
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
    else if (read.fade.pointer !== "none") out.push("the fade takes the pointer");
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

/** Hides columns from the «Cột» menu, last first, until every column left fits. */
async function hideUntilFits(page: Page): Promise<void> {
  for (let i = 0; i < 40 && (await readTrack(page)).overflow > 1; i++) {
    await page.locator('[data-slot="columns-toggle"]:visible').click();
    const shown = page.getByRole("menuitemcheckbox", { checked: true });
    await shown.last().click();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
  }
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
    expect(() => assertCount(35, 36)).toThrow("measured 35 of 36 cases");
  });
});

// ─── AC-4 · phone card ───────────────────────────────────────────────────────────────────────────────────────────────

async function cardProblems(page: Page): Promise<{ cards: number; problems: string[] }> {
  return page.evaluate(() => {
    const out: string[] = [];
    const cards = [
      ...document.querySelectorAll<HTMLElement>('[data-slot="listing-card"][data-layout="row"]'),
    ].filter((c) => c.getBoundingClientRect().height > 0);
    const list = document.querySelector('[data-slot="phone-list"]');
    if (list && list.scrollWidth > innerWidth)
      out.push(`card list overflows ${innerWidth} by ${list.scrollWidth - innerWidth} px`);
    for (const card of cards) {
      const part = (slot: string) => card.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
      const code = part("listing-card-unit")?.textContent?.trim() ?? "?";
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
      if (price) {
        const p = price.getBoundingClientRect();
        const lineOne = [...(price.parentElement?.children ?? [])].map(
          (e) => e.getBoundingClientRect().right,
        );
        if (Math.abs(p.top - unit.top) > 4 || p.right < Math.max(...lineOne) - 0.5)
          out.push(`price of «${code}» is not at the end of line 1`);
      } else out.push(`card «${code}» shows no price`);
      const place = part("listing-card-place");
      if (place) {
        const lineHeight = parseFloat(getComputedStyle(place).lineHeight);
        if (place.getBoundingClientRect().height > lineHeight + 1)
          out.push(`line 2 of «${code}» takes more than one line`);
      }
    }
    return { cards: cards.length, problems: out };
  });
}

test.describe("AC-4 · phone card", () => {
  test("AC-4 · phone card without the grey tile, status on line 1, price at its end, fits 320", async ({
    page,
  }) => {
    test.setTimeout(300_000);
    let measured = 0;
    for (const width of [320, 360, 414] as const)
      for (const scheme of SCHEMES) {
        await open(page, "/inventory", width, scheme);
        const read = await cardProblems(page);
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
    await open(page, "/inventory", 360);
    await suaTrang(page, () => {
      const card = document.querySelector('[data-slot="listing-card"][data-layout="row"]')!;
      const tile = document.createElement("span");
      tile.dataset.slot = "building-tile";
      card.prepend(tile);
      const status = card.querySelector('[data-slot="listing-card-status"]')!;
      card.querySelector('[data-slot="listing-card-place"]')!.after(status);
    });
    const { problems } = await cardProblems(page);
    expect(problems.some((p) => /^card «.+» still shows the building tile$/.test(p))).toBe(true);
    expect(problems.some((p) => /^status of «.+» is not on line 1$/.test(p))).toBe(true);
    await open(page, "/inventory", 320);
    await suaTrang(page, () => {
      (document.querySelector('[data-slot="phone-list"]') as HTMLElement).style.width = "330px";
    });
    expect((await cardProblems(page)).problems).toContain("card list overflows 320 by 10 px");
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

async function menuItems(page: Page, column: string): Promise<string[]> {
  const header = page
    .locator('[data-slot="data-region"] thead tr:first-child th:visible')
    .filter({ hasText: column })
    .first();
  await header.locator('[data-slot="sheet-header"] button').first().click();
  const items = await page.getByRole("menu").getByRole("menuitem").allInnerTexts();
  await page.keyboard.press("Escape");
  return items.map((t) => t.trim());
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
        );
        if (panel === "pinned" && width >= 1024)
          await page.locator('[data-slot="record-pin"]').first().click();
        expect(await pinProblems(page, width)).toEqual([]);
        if (width >= 1024 && panel === "closed") {
          const can = await menuItems(page, "Căn");
          expect(can.filter((t) => /^Ghim bên (trái|phải)$/.test(t))).toEqual([]);
          const toa = await menuItems(page, "Toà");
          expect(toa).toContain("Ghim bên trái");
        }
        measured += 1;
      }
    // Unpinning Toà leaves Căn pinned.
    await open(page, "/inventory", 1440);
    await page
      .locator('[data-slot="data-region"] thead tr:first-child th:visible')
      .filter({ hasText: "Toà" })
      .first()
      .getByRole("button", { name: /Bỏ ghim/ })
      .click();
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
    expect(() => assertCount(7, 8)).toThrow("measured 7 of 8 cases");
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

interface ListingLine {
  label: string;
  tops: number[];
  height: number;
  current: boolean;
  link: boolean;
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
      return {
        label: label?.textContent?.trim() ?? "",
        tops: [...tops].sort((a, b) => a - b),
        height: li.getBoundingClientRect().height,
        current: label?.getAttribute("aria-current") === "true",
        link:
          label?.getAttribute("data-slot") === "listing-other" &&
          label.querySelector("svg") !== null,
      };
    }),
  );
}

function listingProblems(lines: ListingLine[], width: number): string[] {
  const out: string[] = [];
  if (lines.length !== 3) return [`${lines.length} listings shown, wanted 3`];
  const lineCount = (l: ListingLine) =>
    l.tops.filter((t, i) => i === 0 || t - l.tops[i - 1]! > 3).length;
  for (const l of lines) {
    const n = lineCount(l);
    if (width >= 360 && n > 1) out.push(`listing «${l.label}» wraps to ${n} lines at ${width}`);
    if (width < 360 && n !== 2)
      out.push(`listing «${l.label}» is ${n === 1 ? "one line" : `${n} lines`} at ${width}`);
  }
  if (width < 360) {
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
  test("AC-8 · listings one line from 360, two even lines at 320", async ({ page }) => {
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

  test("AC-8 · red: a wider price block wraps at 414, one-line items at 320", async ({ page }) => {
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
    expect(() => assertCount(9, 10)).toThrow("measured 9 of 10 cases");
  });
});
