// decision:record-panel
// decision:wcag-aa
// decision:no-sideways-scroll
// One listing's record beside the inventory grid (roadmap row 3, _acceptance/ho-so-can): the floating panel under the
// App Shell's top bar (E2), the columns left beside it (E3), the address (E4), the full-screen record on a phone (E7)
// and an accessibility scan with the record open (E9). Every check has a break case with a pinned message.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { dungYen } from "./dung-yen";
import { regionHydrated, rowsShown } from "./phone-list";
import { chupAnh, suaTrang, themKieu } from "./sua-trang";

const URL = "/inventory";
const WIDE = new Set(["1440", "1024"]);
const PHONE = new Set(["414", "360"]);
/**
 * Data columns fully in view left of the open record, at least (AC-3). 4 and 2 since the coordinator's ruling
 * D-1211-12: the first 5/3 was pinned before the owner chose a floating panel two fifths wide. 3 and 1 since the
 * coordinator's rulings K-1411-1 and K-1411-2 (row 2e, «sửa sau Cổng Phạm vi», the owner signs at row 2e's evidence
 * gate): the filter row is always shown (owner 2026-11-13), so a number column is at least 11 ch, a text column 8.3
 * ch and the first column fits its title and sort button — the unit code shows whole; the first column, always frozen,
 * has no «Bỏ ghim» button (K-1411-7), and at 1440 the columns from Căn to Về tay stay in view (row 19).
 */
const MIN_VISIBLE: Readonly<Record<string, number>> = { "1440": 3, "1024": 1 };
const FROZEN = ["#", "Căn", "Toà"];
const DATA_HEADERS = [
  "Căn",
  "Toà",
  "Dự án",
  "Trạng thái",
  "Giá chào",
  "Diện tích",
  "Phòng ngủ",
  "Xác nhận lúc",
];

const panel = (page: Page) => page.locator('[data-slot="record-panel"]');
const openers = (page: Page) => page.locator("[data-record-open]");

/** Adds a style to the page before it loads: how a break case changes the real page. */
async function injectStyle(page: Page, css: string): Promise<void> {
  await page.addInitScript((text) => {
    document.addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style");
      style.textContent = text;
      document.head.append(style);
    });
  }, css);
}

async function openInventory(page: Page, query = ""): Promise<void> {
  await page.goto(`${URL}${query}`);
  // Table rows from 768 px, listing cards below it (row 2b).
  await rowsShown(page);
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  // Hydrated: the grid's sideways scroll area takes keyboard focus (on a phone, the filter button answers).
  await regionHydrated(page);
}

/** Opens the fifth listing by its unit code and returns that row's id and unit. */
async function openFifth(page: Page): Promise<{ id: string; unit: string }> {
  const opener = openers(page).nth(4);
  const id = (await opener.getAttribute("data-record-open")) ?? "";
  // On a phone the opener is the whole card (row 2b): its unit code is the card's unit slot.
  const code = opener.locator('[data-slot="listing-card-unit"]');
  const unit = (
    ((await code.count()) > 0 ? await code.textContent() : await opener.textContent()) ?? ""
  ).trim();
  await opener.click();
  await expect(panel(page)).toHaveAttribute("data-record-id", id);
  return { id, unit };
}

// ---- checks shared by a case and its break -------------------------------------------------------------------------

type Box = { top: number; bottom: number; left: number; right: number; width: number };

/** Where the floating record stands against the top bar, the work area and the window. */
async function floatGeometry(page: Page): Promise<{
  aside: Box;
  barBottom: number | null;
  toolsRight: number | null;
  areaBottom: number;
  viewport: number;
  viewportHeight: number;
  searchHit: boolean;
  filterHit: boolean;
  accountHit: boolean;
  overflow: number;
}> {
  return page.evaluate(() => {
    const rect = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width };
    };
    const record = document.querySelector('[data-slot="record-panel"]');
    const aside = record?.closest('[role="dialog"]');
    if (!record || !aside) throw new Error("no floating record");
    const bar = document.querySelector<HTMLElement>('[data-slot="app-shell-top-bar"]');
    const shown = bar && bar.offsetParent !== null ? bar : null;
    const area = document.querySelector('[data-slot="sidebar-inset"]')!;
    const hits = (el: Element | null) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return top !== null && (top === el || el.contains(top));
    };
    const body = record.querySelector('[data-slot="record-panel-body"]')!;
    return {
      aside: rect(aside),
      barBottom: shown ? shown.getBoundingClientRect().bottom : null,
      // The toolbar's last control: it ends before the floating record (owner, BH session 2026-11-27).
      toolsRight: (() => {
        const controls = [
          ...document.querySelectorAll(
            '[data-slot="region-toolbar"] button, [data-slot="region-toolbar"] a',
          ),
        ].filter((el) => (el as HTMLElement).offsetParent !== null);
        return controls.length === 0
          ? null
          : Math.max(...controls.map((el) => el.getBoundingClientRect().right));
      })(),
      areaBottom: area.getBoundingClientRect().bottom,
      viewport: window.innerWidth,
      viewportHeight: window.innerHeight,
      // Row 2e: searching lives in the top bar's ⌘K box, and the region is typed into through its filter boxes.
      searchHit: hits(document.querySelector('[data-slot="unit-jump"] button')),
      filterHit: hits(
        document.querySelector('[data-slot="data-region"] [data-slot="column-filter"] input'),
      ),
      accountHit: hits(
        // The account menu sits at the foot of the rail since app-shell-khuon-dau-trang (owner, 2026-11-17).
        document.querySelector('[data-slot="app-shell-account"] [data-slot^="account"]'),
      ),
      overflow: Math.max(
        aside.scrollWidth - aside.clientWidth,
        body.scrollWidth - body.clientWidth,
      ),
    };
  });
}

/**
 * The record runs from just under the App Shell's top bar — or from the window's top when there is no top bar — to the
 * bottom of the work area or the window (owner, BH session 2026-11-27, «Chốt cả bốn»: back to decision 0024's «Trừ
 * thanh trên»; this replaces row 3a's AC-4, which stood the record under the region's toolbar). The region's toolbar
 * then ends 16 px short of the record, so none of its buttons sits under it.
 */
function assertEdges(g: Awaited<ReturnType<typeof floatGeometry>>): void {
  if (g.barBottom !== null && g.aside.top < g.barBottom - 2)
    throw new Error("record covers the top bar");
  const under = Math.max(0, g.barBottom ?? 0);
  if (Math.abs(g.aside.top - under) > 2) {
    throw new Error(`record top ${g.aside.top} not under the top bar ${under}`);
  }
  // The work area may run below the window (the page scrolls): the record stops at whichever comes first.
  const bottom = Math.min(g.areaBottom, g.viewportHeight);
  if (Math.abs(g.aside.bottom - bottom) > 2) {
    throw new Error(`record bottom ${g.aside.bottom} not at the work area's bottom ${bottom}`);
  }
}

function assertFloat(g: Awaited<ReturnType<typeof floatGeometry>>): void {
  assertEdges(g);
  // No toolbar button found is a failure, not a pass on nothing (VP10, ruling G-2811-11).
  if (g.toolsRight === null) throw new Error("no toolbar button beside the record");
  if (g.toolsRight > g.aside.left - 16 + 1)
    throw new Error(
      `toolbar runs under the record: ends ${g.toolsRight}, record at ${g.aside.left}`,
    );
  const share = g.aside.width / g.viewport;
  const clamped = Math.min(512, Math.max(320, g.viewport * 0.4));
  if (!(share >= 0.35 && share <= 0.45) && Math.abs(g.aside.width - clamped) > 2) {
    throw new Error(`record width ${g.aside.width} of ${g.viewport}`);
  }
  if (!g.searchHit) throw new Error("record covers the search box");
  if (!g.filterHit) throw new Error("record covers the filter box");
  if (!g.accountHit) throw new Error("record covers the account corner");
  if (g.overflow > 0) throw new Error(`record scrolls sideways by ${g.overflow}px`);
}

/**
 * The record's head on one line, on every width (owner, BH session 2026-11-27, «Chốt một dòng», answering «Chốt đầu chi
 * tiết căn một dòng, nút Trước/Sau/Đóng ở góc phải trên?»; this replaces row 3e's AC-10, «Có, mọi khổ», the two lines of
 * 2026-11-13): the record's name on the left; at the top right, on the same line, the record's buttons ending «Trước»,
 * «Sau», «Đóng» at the right edge; every one of them an icon with a readable name that is also its hover hint; no button
 * outside the record; the head no taller than 64 px.
 */
/** Head frames for row 3e's evidence, in the run folder. */
const HEAD_SHOTS = join(".acceptance-runs", "hoi-dau-chu-bao-sai", "dau-ho-so");

async function assertHeaderOneLine(page: Page): Promise<void> {
  const g = await page.evaluate(() => {
    const record = document.querySelector('[data-slot="record-panel"]')!;
    const header = record.querySelector('[data-slot="record-panel-header"]')!;
    const h2 = header.querySelector("h2")!;
    const title = h2.getBoundingClientRect();
    const all = [...header.querySelectorAll("button")];
    return {
      lastThree: all
        .slice(-3)
        .map((b) => b.getAttribute("aria-label") ?? b.textContent?.trim() ?? ""),
      title: title.toJSON() as DOMRect,
      lineHeight:
        parseFloat(getComputedStyle(h2).lineHeight) ||
        parseFloat(getComputedStyle(h2).fontSize) * 1.5,
      headerHeight: header.getBoundingClientRect().height,
      boxes: all.map((b) => b.getBoundingClientRect().toJSON() as DOMRect),
      buttons: all.map((b) => ({
        text: b.innerText.trim(),
        name: b.getAttribute("aria-label"),
        hint: b.getAttribute("title"),
      })),
      record: record.getBoundingClientRect().toJSON() as DOMRect,
    };
  });
  const named = ["Trước", "Sau", "Đóng"].every((name, i) => g.lastThree[i]?.includes(name));
  const middle = (b: { top: number; bottom: number }) => (b.top + b.bottom) / 2;
  const level = g.boxes.every((b) => Math.abs(middle(b) - middle(g.title)) <= 6);
  const right = g.boxes.every((b) => b.left >= g.title.right - 1);
  if (g.boxes.length < 3 || !named || !level || !right)
    throw new Error("record header is not one line");
  if (g.headerHeight > 64) throw new Error(`record header ${g.headerHeight}px tall`);
  if (g.title.height > g.lineHeight * 1.6 || g.title.width < 64)
    throw new Error("unit name squeezed");
  if (g.record.right - g.boxes.at(-1)!.right > 24)
    throw new Error("record actions left the right edge");
  for (const b of g.boxes)
    if (b.right > g.record.right + 0.5 || b.left < g.record.left - 0.5)
      throw new Error("record head buttons overflow the record");
  for (const b of g.buttons)
    if (b.text !== "" || !b.name || b.hint !== b.name)
      throw new Error(`head button «${b.name ?? b.text}» is not an icon with a name`);
}

/** Tab from «Đóng» leaves the record and reaches the grid's region within ten steps. */
async function assertGridReachable(page: Page): Promise<void> {
  await panel(page).getByRole("button", { name: "Đóng" }).focus();
  for (let step = 0; step < 10; step += 1) {
    await page.keyboard.press("Tab");
    const where = await page.evaluate(() => {
      const active = document.activeElement;
      return {
        inRecord: !!active?.closest('[data-slot="record-panel"]'),
        inRegion: !!active?.closest('[data-slot="data-region"]'),
      };
    });
    if (!where.inRecord && where.inRegion) return;
  }
  throw new Error("grid not reachable by Tab");
}

/** Data columns fully inside the grid's viewport and left of the record's edge. */
async function columnsInView(page: Page): Promise<{ texts: string[]; full: number }> {
  // The panel slides in as it opens: read where things stand once it has stopped.
  await dungYen(page);
  return page.evaluate(() => {
    const viewport = document
      .querySelector('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]')!
      .getBoundingClientRect();
    const aside = document.querySelector('[data-slot="record-panel"]')?.closest('[role="dialog"]');
    const edge = aside ? aside.getBoundingClientRect().left : viewport.right;
    const right = Math.min(viewport.right, edge);
    const headers = [...document.querySelectorAll('[data-slot="data-region"] thead th')];
    const inView = headers.filter((th) => {
      const r = th.getBoundingClientRect();
      return r.width > 0 && r.left >= viewport.left - 1 && r.right <= right + 1;
    });
    return {
      texts: inView.map((th) => (th.textContent ?? "").trim()),
      full: inView.length - (inView.length > 0 && headers.indexOf(inView[0]!) === 0 ? 1 : 0),
    };
  });
}

const scrollGridTo = (page: Page, left: number | "end") =>
  page
    .locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]')
    .first()
    .evaluate((el, to) => {
      el.scrollLeft = to === "end" ? el.scrollWidth : to;
    }, left);

/** Where each frozen header stands on the screen, by its name. */
const frozenLefts = (page: Page) =>
  page.evaluate((names) => {
    const ths = [...document.querySelectorAll('[data-slot="data-region"] thead th')];
    return Object.fromEntries(
      names.map((name) => {
        const th = ths.find((el) => (el.textContent ?? "").trim().startsWith(name));
        return [name, th ? Math.round(th.getBoundingClientRect().left) : null];
      }),
    );
  }, FROZEN);

/**
 * Scrolled to the end, the frozen columns have not moved. Measured on their place on the screen, not on «in view beside
 * the record»: at 1024 Toà lies under the open record since ruling K-1411-5 (row 2e), and must still stay frozen there.
 */
async function assertFrozenAtEnd(page: Page): Promise<void> {
  const before = await frozenLefts(page);
  await scrollGridTo(page, "end");
  await page.waitForTimeout(200);
  const after = await frozenLefts(page);
  const { texts } = await columnsInView(page);
  for (const name of FROZEN) {
    if (before[name] === null || after[name] === null || Math.abs(after[name]! - before[name]!) > 1)
      throw new Error(`frozen column scrolled away: ${name}`);
  }
  if (!texts.some((t) => t === "Căn" || t.startsWith("Căn")))
    throw new Error("frozen column scrolled away: Căn");
}

/** With the record open, Căn and Toà are fully in view left of it: the promise of AC-3 (ruling D-1211-12). */
/**
 * The frozen columns stay beside the open record: Căn and Toà; at 1024 only Căn since the coordinator's ruling K-1411-5
 * (row 2e, «sửa sau Cổng Phạm vi»: one column beside the record at 1024, Toà lies under the record there).
 */
async function assertUnitAndBuildingInView(page: Page): Promise<void> {
  const { texts } = await columnsInView(page);
  const frozen = test.info().project.name === "1024" ? ["Căn"] : ["Căn", "Toà"];
  for (const name of frozen) {
    if (!texts.some((t) => t === name || t.startsWith(name))) {
      throw new Error(`record hides a frozen column: ${name}`);
    }
  }
}

/** Every data column, scrolled to, has a width and sits fully inside the grid's viewport. */
async function assertNoColumnHidden(page: Page): Promise<void> {
  for (const name of DATA_HEADERS) {
    const shown = await page.evaluate((header) => {
      const th = [...document.querySelectorAll('[data-slot="data-region"] thead th')].find((el) =>
        (el.textContent ?? "").trim().startsWith(header),
      );
      if (!th) return false;
      th.scrollIntoView({ inline: "nearest", block: "nearest" });
      const viewport = document
        .querySelector('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]')!
        .getBoundingClientRect();
      const r = th.getBoundingClientRect();
      return r.width > 0 && r.left >= viewport.left - 1 && r.right <= viewport.right + 1;
    }, name);
    if (!shown) throw new Error(`column hidden: ${name}`);
  }
}

async function assertOpened(page: Page, unit: string): Promise<void> {
  const title = ((await panel(page).locator("h2").textContent()) ?? "").trim();
  if (!title.startsWith(unit)) throw new Error(`address opened the wrong record: ${title}`);
}

async function assertPhoneFullScreen(page: Page): Promise<void> {
  const g = await panel(page).evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { w: r.width, h: r.height, vw: window.innerWidth, vh: window.innerHeight };
  });
  if (Math.abs(g.w - g.vw) > 1 || Math.abs(g.h - g.vh) > 1) {
    throw new Error("phone record is not full screen");
  }
}

async function seriousViolations(page: Page): Promise<string[]> {
  // Measured once the record has finished appearing: a fading record reads as pale text (VP11-2 added the fade).
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    // A record is a dialog: it must carry a name. axe files that rule under best practice, outside the WCAG tags.
    .options({ rules: { "aria-dialog-name": { enabled: true } } })
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => v.id);
}

// ---- E2 · AC-2: the floating record under the top bar ----------------------------------------------------------------

test.describe("E2 · the record floats beside the grid", () => {
  test.beforeEach(({ browserName }, info) =>
    test.skip(browserName !== "chromium" || !WIDE.has(info.project.name), "do o 1440 va 1024"),
  );

  test("stands under the top bar, clears the toolbar, leaves search and account usable, keeps the grid live", async ({
    page,
  }) => {
    await openInventory(page);
    await openFifth(page);
    await expect(panel(page)).toHaveAttribute("data-record-layout", "float");
    // The panel measures the top bar once it has mounted; wait for that, then the check must hold.
    await expect.poll(async () => (await floatGeometry(page)).aside.top).toBeGreaterThan(0);
    assertFloat(await floatGeometry(page));
    // Filter the Căn column while the record is open (row 2e: the region has no search box): the rows change.
    const before = await openers(page).count();
    await page.getByLabel("Lọc cột Căn").fill("S1.01");
    await expect.poll(() => openers(page).count()).not.toBe(before);
    await page.getByLabel("Lọc cột Căn").fill("");
    // Another unit code opens that unit without closing.
    const first = openers(page).first();
    const id = await first.getAttribute("data-record-open");
    await first.click();
    await expect(panel(page)).toHaveAttribute("data-record-id", id!);
    await assertGridReachable(page);
  });

  test("runs the whole height when the top bar is hidden", async ({ page }, info) => {
    await openInventory(page);
    await openFifth(page);
    await themKieu(page, {
      content: '[data-slot="app-shell-top-bar"] { display: none !important; }',
    });
    const size = page.viewportSize()!;
    await page.setViewportSize({ width: size.width, height: size.height - 1 });
    // No top bar: the record runs from the window's top (decision 0024, owner 2026-11-27).
    await expect
      .poll(
        async () => {
          const g = await floatGeometry(page);
          return Math.abs(g.aside.top);
        },
        { message: info.project.name },
      )
      .toBeLessThanOrEqual(2);
  });

  test("keeps its place under the top bar when the page scrolls", async ({ page }) => {
    await openInventory(page);
    await openFifth(page);
    await expect.poll(async () => (await floatGeometry(page)).aside.top).toBeGreaterThan(0);
    for (const y of [400, 0]) {
      await page.evaluate((to) => window.scrollTo(0, to), y);
      await expect(async () => assertEdges(await floatGeometry(page))).toPass({ timeout: 2000 });
    }
  });

  test("break: a record that does not follow the scroll leaves the top bar", async ({ page }) => {
    await injectStyle(page, '[data-slot="record-panel-layer"] { position: absolute !important; }');
    await openInventory(page);
    await openFifth(page);
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.waitForTimeout(300);
    const g = await floatGeometry(page);
    expect(() => assertEdges(g)).toThrow(/record covers the top bar|not under the top bar/);
  });

  test("break: a record from the top of the screen covers the top bar", async ({ page }) => {
    await injectStyle(page, '[data-slot="record-panel-layer"] { top: 0 !important; }');
    await openInventory(page);
    await openFifth(page);
    await page.waitForTimeout(300);
    const g = await floatGeometry(page);
    expect(() => assertFloat(g)).toThrow("record covers the top bar");
  });

  test("break: content wider than the record makes it scroll sideways", async ({ page }) => {
    await injectStyle(page, '[data-slot="listing-record"] { min-width: 900px !important; }');
    await openInventory(page);
    await openFifth(page);
    await page.waitForTimeout(300);
    const g = await floatGeometry(page);
    expect(() => assertFloat(g)).toThrow("record scrolls sideways");
  });

  test("the toolbar ends 16 px short of the record even with its controls at its right end", async ({
    page,
  }) => {
    // Row BH-4: the toolbar's right group (views and «Hiển thị») is pushed to the right end.
    await injectStyle(
      page,
      '[data-slot="region-toolbar"] [role="group"] { margin-left: auto !important; }',
    );
    await openInventory(page);
    await openFifth(page);
    await expect(async () => assertFloat(await floatGeometry(page))).toPass({ timeout: 2000 });
    // While the record floats, the toolbar's buttons keep their icon, their name and a hover hint, not their words.
    // Row BH-4: «Hiển thị» took the place of «Cột».
    for (const slot of ["display-menu", "full-screen-toggle"]) {
      const button = page.locator(`[data-slot="${slot}"]`);
      // Both buttons stand in the toolbar: a missing one fails here rather than being skipped.
      await expect(button).toHaveCount(1);
      // The hint is the button's `title`, or the store's Tooltip reading its name (row VP10-3 gives «Toàn màn hình» the
      // Tooltip, its design.md components table; two hints on one button would stack).
      if (!(await button.getAttribute("title"))) {
        const name = (await button.getAttribute("aria-label")) ?? "";
        expect(name).not.toBe("");
        await button.hover();
        await expect(
          page
            .locator('[role="tooltip"], [data-slot="tooltip-content"]')
            .filter({ hasText: name })
            .first(),
        ).toBeVisible();
        await page.mouse.move(0, 0);
      }
      // Its words are for assistive tech only: the button is no wider than an icon button.
      expect((await button.boundingBox())!.width).toBeLessThanOrEqual(40);
    }
  });

  test("break: a toolbar with no button shown is caught, not passed on nothing", async ({
    page,
  }) => {
    await injectStyle(
      page,
      '[data-slot="region-toolbar"] :is(button, a) { display: none !important; }',
    );
    await openInventory(page);
    await openFifth(page);
    const g = await floatGeometry(page);
    expect(() => assertFloat(g)).toThrow("no toolbar button beside the record");
  });

  test("break: a toolbar that does not clear the record runs under it", async ({ page }) => {
    // The toolbar's controls stand at its right end (row BH-7), and no room is left for the record.
    await injectStyle(page, '[data-slot="region-toolbar"] { margin-right: 0 !important; }');
    await openInventory(page);
    await openFifth(page);
    await page.waitForTimeout(300);
    const g = await floatGeometry(page);
    expect(() => assertFloat(g)).toThrow("toolbar runs under the record");
  });

  test("break: a focus trap keeps Tab inside the record", async ({ page }) => {
    await openInventory(page);
    await openFifth(page);
    await page.evaluate(() => {
      document.addEventListener(
        "keydown",
        (event) => {
          if (event.key !== "Tab") return;
          event.preventDefault();
          document.querySelector<HTMLElement>('[data-slot="record-panel"] h2')?.focus();
        },
        true,
      );
    });
    await expect(assertGridReachable(page)).rejects.toThrow("grid not reachable by Tab");
  });
});

test.describe("E2, BH 2026-11-27 (replaces AC-10 of row 3e) · the record head on one line on every size", () => {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`name on the left, icon buttons at the top right (${colorScheme})`, async ({
      page,
    }, info) => {
      await page.emulateMedia({ colorScheme });
      await openInventory(page);
      await openFifth(page);
      await assertHeaderOneLine(page);
      await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
      mkdirSync(HEAD_SHOTS, { recursive: true });
      await chupAnh(page, {
        path: join(HEAD_SHOTS, `dau-ho-so-${info.project.name}-${colorScheme}.png`),
      });
    });
  }

  test("break: a head on two lines says «record header is not one line»", async ({ page }) => {
    await injectStyle(
      page,
      '[data-slot="record-panel-header"] { flex-direction: column !important; align-items: flex-start !important; }',
    );
    await openInventory(page);
    await openFifth(page);
    await expect(assertHeaderOneLine(page)).rejects.toThrow("record header is not one line");
  });

  test("break: a squeezed name says «unit name squeezed»", async ({ page }) => {
    await injectStyle(
      page,
      '[data-slot="record-panel-header"] h2 { flex: none !important; width: 40px !important; }',
    );
    await openInventory(page);
    await openFifth(page);
    await expect(assertHeaderOneLine(page)).rejects.toThrow("unit name squeezed");
  });

  test("break: a walking button with its word says it is not an icon", async ({ page }) => {
    await openInventory(page);
    await openFifth(page);
    await suaTrang(
      page.locator('[data-slot="record-panel-header"] button[aria-label="Sau"]'),
      (el) => el.append(document.createTextNode("Sau")),
    );
    await expect(assertHeaderOneLine(page)).rejects.toThrow("is not an icon with a name");
  });
});

// ---- E2/E6 · the unit code beside the sheet grid (ruling D-1211-19, after row 2a) -----------------------------------
// The unit code opens in one click; the rest of the unit cell selects like a sheet; Enter on the selected cell opens;
// closing gives focus back to the unit code and the arrows run on from its cell; a range over the unit column copies.

/** The cell of grid row `n` (its row number) in `field`. */
const cellAt = (page: Page, n: number, field: string) =>
  page
    .locator('[data-slot="data-region-body"] tbody tr')
    .filter({ has: page.locator(`[data-row-number="${n}"]`) })
    .locator(`td[data-col-id="${field}"]`);

/** Grid row number and column of the grid's selected cell, and where the document focus is. */
async function gridFocus(
  page: Page,
): Promise<{ row: string | null; col: string | null; active: string }> {
  return page.evaluate(() => {
    const td = document.querySelector("td[data-cell-focused]");
    const active = document.activeElement;
    return {
      row:
        td?.closest("tr")?.querySelector("[data-row-number]")?.getAttribute("data-row-number") ??
        null,
      col: td?.getAttribute("data-col-id") ?? null,
      active: active?.getAttribute("data-record-open") ? "unit-code" : (active?.tagName ?? ""),
    };
  });
}

/** One click on row `n`'s unit code opens its record. */
async function assertOneClickOpens(page: Page, n: number): Promise<void> {
  await cellAt(page, n, "Listing.unitNumber").locator("[data-record-open]").click();
  await page.waitForTimeout(300);
  if ((await panel(page).count()) !== 1) throw new Error("unit code needs two clicks to open");
}

test.describe("E2 · the unit code opens in one click, the cell selects like a sheet", () => {
  test.beforeEach(({ browserName }, info) =>
    test.skip(browserName !== "chromium" || !WIDE.has(info.project.name), "do o 1440 va 1024"),
  );

  test("one click on the code opens; the blank of the cell selects; Enter on it opens", async ({
    page,
  }) => {
    await openInventory(page);
    await assertOneClickOpens(page, 5);
    await page.keyboard.press("Escape");
    await expect(panel(page)).toHaveCount(0);
    // The blank edge of row 7's unit cell: the cell is selected, nothing opens.
    await cellAt(page, 7, "Listing.unitNumber").click({ position: { x: 3, y: 3 } });
    await page.waitForTimeout(300);
    await expect(panel(page)).toHaveCount(0);
    expect(await gridFocus(page)).toMatchObject({ row: "7", col: "Listing.unitNumber" });
    await page.keyboard.press("Enter");
    await expect(panel(page)).toHaveCount(1);
    const id = await cellAt(page, 7, "Listing.unitNumber")
      .locator("[data-record-open]")
      .getAttribute("data-record-open");
    await expect(panel(page)).toHaveAttribute("data-record-id", id!);
  });

  /** Opens row 5 by its code and closes it: focus is back on the code, its cell is the selected cell. */
  async function openAndClose(page: Page): Promise<void> {
    await openInventory(page);
    await assertOneClickOpens(page, 5);
    await panel(page).getByRole("button", { name: "Đóng" }).click();
    await expect(panel(page)).toHaveCount(0);
    await expect
      .poll(() => gridFocus(page))
      .toMatchObject({ row: "5", col: "Listing.unitNumber", active: "unit-code" });
  }

  /** The three keys on the unit code after closing: the next row, a two-cell range, the code copied. */
  async function assertKeysRunOn(page: Page, key: "down" | "range" | "copy"): Promise<void> {
    const footer = page.locator('[data-slot="region-footer"]');
    if (key === "down") {
      await page.keyboard.press("ArrowDown");
      await page.waitForTimeout(300);
      const f = await gridFocus(page);
      if (f.row !== "6")
        throw new Error(`keys stuck on the unit code: ArrowDown left row ${f.row}`);
    } else if (key === "range") {
      await page.keyboard.press("Shift+ArrowDown");
      await page.waitForTimeout(300);
      if (!((await footer.textContent()) ?? "").includes("2 ô đã chọn")) {
        throw new Error("keys stuck on the unit code: Shift+ArrowDown selected no range");
      }
    } else {
      await page.evaluate(() => navigator.clipboard.writeText("trống"));
      await page.keyboard.press("ControlOrMeta+c");
      await page.waitForTimeout(300);
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      const unit = ((await cellAt(page, 5, "Listing.unitNumber").textContent()) ?? "").trim();
      if (copied !== unit)
        throw new Error(`keys stuck on the unit code: copied ${JSON.stringify(copied)}`);
    }
  }

  /** A break: keys pressed on the unit code never reach the page (as if the code kept them for itself). */
  async function keepKeysOnCode(page: Page): Promise<void> {
    await page.evaluate(() => {
      window.addEventListener(
        "keydown",
        (event) => {
          if ((event.target as Element | null)?.closest?.("[data-record-open]")) {
            event.stopImmediatePropagation();
            event.preventDefault();
          }
        },
        true,
      );
    });
  }

  for (const key of ["down", "range", "copy"] as const) {
    test(`closing gives focus to the unit code and keys run on from its cell: ${key}`, async ({
      page,
      context,
    }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await openAndClose(page);
      await assertKeysRunOn(page, key);
    });

    test(`break: a unit code that keeps the keys is caught: ${key}`, async ({ page, context }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await openAndClose(page);
      await keepKeysOnCode(page);
      await expect(assertKeysRunOn(page, key)).rejects.toThrow("keys stuck on the unit code");
    });
  }

  test("a range over the unit column copies the unit codes", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openInventory(page);
    const expected = async () => {
      const lines: string[] = [];
      for (const n of [3, 4]) {
        const unit = ((await cellAt(page, n, "Listing.unitNumber").textContent()) ?? "").trim();
        const tower = ((await cellAt(page, n, "Listing.buildingName").textContent()) ?? "").trim();
        lines.push(`${unit}\t${tower}`);
      }
      return lines.join("\r\n");
    };
    const copied = async () => {
      await page.keyboard.press("ControlOrMeta+c");
      await page.waitForTimeout(300);
      return page.evaluate(() => navigator.clipboard.readText());
    };
    // By the mouse: from the tower of row 3 to the blank edge of row 4's unit cell.
    const from = (await cellAt(page, 3, "Listing.buildingName").boundingBox())!;
    const to = (await cellAt(page, 4, "Listing.unitNumber").boundingBox())!;
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + 3, to.y + to.height - 3, { steps: 5 });
    await page.mouse.up();
    await expect(panel(page)).toHaveCount(0);
    expect(await copied()).toBe(await expected());
    // By the keys: from the tower of row 3, Shift+Left and Shift+Down.
    await cellAt(page, 3, "Listing.buildingName").click();
    await page.keyboard.press("Shift+ArrowLeft");
    await page.keyboard.press("Shift+ArrowDown");
    expect(await copied()).toBe(await expected());
  });

  test("break: a unit code that keeps the grid's two-step press is caught", async ({ page }) => {
    await openInventory(page);
    await suaTrang(page, () => {
      // A later render of the grid would put the mark back (row 3g renders the rows once more when the details
      // arrive), so the break holds the mark off for the rest of the case.
      const strip = () => {
        for (const el of document.querySelectorAll("[data-record-open][data-cell-interactive]"))
          el.removeAttribute("data-cell-interactive");
      };
      strip();
      new MutationObserver(strip).observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["data-cell-interactive"],
      });
    });
    await expect(assertOneClickOpens(page, 5)).rejects.toThrow(
      "unit code needs two clicks to open",
    );
  });
});

// ---- E3 · AC-3: the columns left of the record ----------------------------------------------------------------------

test.describe("E3 · the grid beside the record keeps its columns", () => {
  test.beforeEach(({ browserName }, info) =>
    test.skip(browserName !== "chromium" || !WIDE.has(info.project.name), "do o 1440 va 1024"),
  );

  test("keeps enough columns in view, the frozen ones at any scroll, none hidden", async ({
    page,
  }, info) => {
    await openInventory(page);
    const closed = (await columnsInView(page)).full;
    await openFifth(page);
    const open = (await columnsInView(page)).full;
    console.log(`visible columns ${info.project.name} closed=${closed} open=${open}`);
    expect(open).toBeGreaterThanOrEqual(MIN_VISIBLE[info.project.name]!);
    await assertUnitAndBuildingInView(page);
    await expect(panel(page).locator('[data-slot="record-price"]')).toBeVisible();
    await assertFrozenAtEnd(page);
    await assertNoColumnHidden(page);
  });

  test("break: Toà no longer frozen scrolls away", async ({ page }, info) => {
    // At 1440 Toà never leaves the first view (the columns after Về tay scroll, row 19); 1024 is where it would scroll away.
    test.skip(info.project.name !== "1024", "luoi chi cuon ngang o 1024");
    await injectStyle(
      page,
      '[data-slot="data-region"] th:nth-child(3), [data-slot="data-region"] td:nth-child(3) { position: static !important; }',
    );
    await openInventory(page);
    await openFifth(page);
    await expect(assertFrozenAtEnd(page)).rejects.toThrow("frozen column scrolled away: Toà");
  });

  test("break: a record wide enough to cover Toà is caught", async ({ page }) => {
    await injectStyle(
      page,
      '[data-slot="record-panel-layer"] [data-slot="resizable-panel"]:has(aside) { flex: 0 0 85vw !important; max-width: none !important; }',
    );
    await openInventory(page);
    await openFifth(page);
    await expect(assertUnitAndBuildingInView(page)).rejects.toThrow("record hides a frozen column");
  });

  test("break: a hidden Diện tích column is caught", async ({ page }) => {
    await injectStyle(
      page,
      '[data-slot="data-region"] [data-col-id="Unit.livingArea"] { display: none !important; }',
    );
    await openInventory(page);
    await openFifth(page);
    await expect(assertNoColumnHidden(page)).rejects.toThrow("column hidden: Diện tích");
  });
});

// ---- E4 · AC-4: the record has an address ---------------------------------------------------------------------------

test.describe("E4 · the record lives in the address", () => {
  test.beforeEach(({ browserName }, info) =>
    test.skip(browserName !== "chromium" || !WIDE.has(info.project.name), "do o 1440 va 1024"),
  );

  test("writes, opens from and closes with the address; an unknown id opens nothing", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await openInventory(page);
    const { id, unit } = await openFifth(page);
    await expect(page).toHaveURL(new RegExp(`[?&]record=${id}`));
    await page.goBack();
    await expect(panel(page)).toHaveCount(0);
    await expect(page).toHaveURL(/\/inventory(\?|$)/);
    await openInventory(page, `?record=${encodeURIComponent(id)}`);
    await expect(panel(page)).toHaveAttribute("data-record-id", id);
    await assertOpened(page, unit);
    await openInventory(page, "?record=khong-co");
    await page.waitForTimeout(300);
    await expect(panel(page)).toHaveCount(0);
    // The row count sits in the grid's footer since row VP10-3 (D1).
    await expect(page.locator('[data-slot="region-footer-count"]:visible')).toContainText("60");
    expect(errors).toEqual([]);
  });

  test("break: reading the record by row index opens the wrong one", async ({ page }) => {
    await openInventory(page);
    const { id } = await openFifth(page);
    await openInventory(page, `?record=${encodeURIComponent(id)}`);
    // The unit at the next index stands for a reader that counts rows instead of matching ids.
    const wrong = ((await openers(page).nth(5).textContent()) ?? "").trim();
    await expect(assertOpened(page, wrong)).rejects.toThrow("address opened the wrong record");
  });
});

// ---- E7 · AC-7: the record on a phone -------------------------------------------------------------------------------

// ---- the shared button standard, point 3 (owner, BH session 2026-11-27, «Duyệt cả ba câu») -------------------------
// On a phone, every button at the record's head, at a section's head and at the record's foot is at least 44 px to
// press; a computer keeps its 28 px buttons.

/** The size of every button at the record's head, its sections' heads and its foot. */
async function recordButtonSizes(
  page: Page,
): Promise<{ where: string; width: number; height: number }[]> {
  return page.evaluate(() => {
    const record = document.querySelector('[data-slot="record-panel"]')!;
    const places = {
      head: '[data-slot="record-panel-header"] button',
      section: '[data-slot="record-section-header"] button',
      foot: '[data-slot="record-panel-footer"] button',
    };
    const found = Object.entries(places).flatMap(([where, selector]) =>
      [...record.querySelectorAll<HTMLElement>(selector)]
        .filter((b) => b.offsetParent !== null)
        .map((b) => {
          const r = b.getBoundingClientRect();
          return { where, width: r.width, height: r.height };
        }),
    );
    // A record with a foot: its foot must hold a button too, so an empty foot is caught rather than skipped.
    if (record.querySelector('[data-slot="record-panel-footer"]'))
      found.push({ where: "foot-shown", width: 0, height: 44 });
    return found;
  });
}

/**
 * Every button at the record's head, at a section's head and at its foot is at least 44 px high on a phone, the head's
 * at least 44 wide. Each place must hold a button, or the check would pass on nothing: VP10 measured no section head
 * for four rounds, the record opened without a role had none, and their 28 px went unseen (lane R, ruling G-2811-11).
 */
function assertPhoneHitArea(sizes: { where: string; width: number; height: number }[]): void {
  if (!sizes.some((s) => s.where === "head")) throw new Error("no button at the record head");
  if (!sizes.some((s) => s.where === "section")) throw new Error("no button at a section head");
  if (sizes.some((s) => s.where === "foot-shown") && !sizes.some((s) => s.where === "foot"))
    throw new Error("no button at the record foot");
  for (const s of sizes) {
    if (s.where === "foot-shown") continue;
    if (s.height < 44 - 0.5) throw new Error(`${s.where} button ${s.height}px high, under 44`);
    if (s.where === "head" && s.width < 44 - 0.5)
      throw new Error(`head button ${s.width}px wide, under 44`);
  }
}

/**
 * Opens the first listing whose record ends on the ask button, so the foot has a button to measure. Row 3h (C2,
 * owner «Theo luật mới»): a sold, withdrawn or unkept listing ends on a quiet line saying why, not on a button.
 */
async function openAsked(page: Page): Promise<void> {
  for (let i = 0; i < 10; i += 1) {
    const opener = openers(page).nth(i);
    const id = (await opener.getAttribute("data-record-open")) ?? "";
    await opener.click();
    await expect(panel(page)).toHaveAttribute("data-record-id", id);
    const ask = panel(page).locator('[data-slot="ask-list-agent"]').filter({ visible: true });
    if ((await ask.count()) > 0) return;
    await page.keyboard.press("Escape");
    await expect(panel(page)).toBeHidden();
  }
  throw new Error("no listing of the first ten ends on the ask button");
}

test.describe("BH 2026-11-27 · the record's buttons are 44 px to press on a phone, 28 px on a computer", () => {
  test("every head, section head and foot button fits the size of its screen", async ({
    page,
  }, info) => {
    // A listing agent's record: its unit section carries «Báo sai thông tin», so a section head has a button to measure
    // (VP10-4: «Sửa» stands at the head of the body).
    await openInventory(page, "?role=ListAgent");
    await openAsked(page);
    const sizes = await recordButtonSizes(page);
    if (PHONE.has(info.project.name)) {
      assertPhoneHitArea(sizes);
      // The head stays on one line at the phone's size.
      await assertHeaderOneLine(page);
    } else {
      const head = sizes.filter((s) => s.where === "head");
      expect(head.length).toBeGreaterThan(0);
      for (const s of head) expect(Math.round(s.height)).toBe(28);
      expect(sizes.filter((s) => s.where === "section").length).toBeGreaterThan(0);
    }
  });

  test("break: a phone head button left at 28 px is caught", async ({ page }, info) => {
    test.skip(!PHONE.has(info.project.name), "do o 414 va 360");
    await injectStyle(
      page,
      '[data-slot="record-panel-header"] button { width: 28px !important; height: 28px !important; }',
    );
    await openInventory(page, "?role=ListAgent");
    await openAsked(page);
    expect(() => assertPhoneHitArea([])).toThrow("no button at the record head");
    const sizes = await recordButtonSizes(page);
    expect(() => assertPhoneHitArea(sizes)).toThrow("under 44");
  });

  test("break: a section head button left at 28 px is caught", async ({ page }, info) => {
    test.skip(!PHONE.has(info.project.name), "do o 414 va 360");
    await injectStyle(
      page,
      '[data-slot="record-section-header"] button { min-height: 28px !important; height: 28px !important; }',
    );
    await openInventory(page, "?role=ListAgent");
    await openAsked(page);
    const sizes = await recordButtonSizes(page);
    expect(() => assertPhoneHitArea(sizes)).toThrow(/^section button 28px high, under 44$/);
  });

  test("break: a record with no button at its section heads is caught, not passed on nothing", async ({
    page,
  }, info) => {
    test.skip(!PHONE.has(info.project.name), "do o 414 va 360");
    await injectStyle(
      page,
      '[data-slot="record-section-header"] button { display: none !important; }',
    );
    await openInventory(page, "?role=ListAgent");
    await openAsked(page);
    const sizes = await recordButtonSizes(page);
    expect(() => assertPhoneHitArea(sizes)).toThrow("no button at a section head");
  });
});

test.describe("E7 · on a phone the record is the whole screen", () => {
  test.beforeEach(({ browserName }, info) =>
    test.skip(browserName !== "chromium" || !PHONE.has(info.project.name), "do o 414 va 360"),
  );

  test("opens full screen with status and price on top, closes back to the unit code", async ({
    page,
  }) => {
    await openInventory(page);
    const { id } = await openFifth(page);
    await expect(panel(page)).toHaveAttribute("data-record-layout", "screen");
    await assertPhoneFullScreen(page);
    const shape = await panel(page).evaluate((el) => {
      const body = el.querySelector('[data-slot="record-panel-body"]')!;
      // The frame draws its body once and moves it between the phone and the column, so the record stands in layers
      // that draw nothing. Only such a layer is walked through, and only when it holds one child: a layer with a box
      // of its own, or anything drawn before the record, ends this walk short of it.
      let record = body.firstElementChild;
      while (
        record &&
        getComputedStyle(record).display === "contents" &&
        record.childElementCount === 1
      )
        record = record.firstElementChild;
      const card = record?.firstElementChild;
      // Row 3h (A, owner «Duyệt cả bốn nhóm» 27/11): the body opens on status and price, then project · kind; the unit
      // code is the record's title only, and the three facts are gone: the unit's block says them once.
      return {
        record: record?.getAttribute("data-slot"),
        card: card?.getAttribute("data-slot"),
        unit: el.querySelector('[data-slot="record-title"], h2')?.textContent ?? "",
        price: card?.querySelector('[data-slot="record-price"]')?.textContent ?? "",
        place: card?.querySelector('[data-slot="record-place"]')?.textContent ?? "",
        status: card?.querySelectorAll("[data-status]").length ?? 0,
        facts: el.querySelectorAll('[data-slot="listing-card-facts"], [data-slot="record-facts"]')
          .length,
        // Row 3b (G approved N-1211-13): the full record lists the unit in its own block, after the head.
        fields: el.querySelectorAll('[data-slot="listing-unit"] [data-field]').length,
      };
    });
    expect(shape).toMatchObject({
      record: "listing-record",
      card: "record-summary",
      status: 1,
      facts: 0,
      fields: 9,
    });
    expect(shape.unit.trim()).not.toBe("");
    expect(shape.price.trim()).not.toBe("");
    expect(shape.place.trim()).not.toBe("");
    await panel(page).getByRole("button", { name: "Đóng" }).click();
    await expect(panel(page)).toHaveCount(0);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-record-open")))
      .toBe(id);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
  });

  test("break: a record three quarters wide is not full screen", async ({ page }) => {
    await injectStyle(page, '[data-slot="record-panel"] { width: 75% !important; }');
    await openInventory(page);
    await openFifth(page);
    await expect(assertPhoneFullScreen(page)).rejects.toThrow("phone record is not full screen");
  });
});

// ---- E9 · AC-9: accessibility with the record open ------------------------------------------------------------------

/** The scans written ahead: two sizes × two themes. */
const SCANS: readonly [string, "light" | "dark"][] = [
  ["1440", "light"],
  ["1440", "dark"],
  ["360", "light"],
  ["360", "dark"],
];

test.describe("E9 · no serious accessibility fault with the record open", () => {
  test("scans light and dark", async ({ page }, info) => {
    test.setTimeout(90_000);
    const mine = SCANS.filter(([size]) => size === info.project.name);
    test.skip(mine.length === 0, "quet o 1440 va 360");
    let scanned = 0;
    for (const [, colorScheme] of mine) {
      await page.emulateMedia({ colorScheme });
      await openInventory(page);
      await openFifth(page);
      expect(await seriousViolations(page), `${info.project.name} ${colorScheme}`).toEqual([]);
      scanned += 1;
    }
    expect(scanned).toBe(2);
  });

  test("break: a record without a name is caught", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "quet o 1440");
    await openInventory(page);
    await openFifth(page);
    await suaTrang(page.locator('[role="dialog"][aria-modal="false"]'), (el) =>
      el.removeAttribute("aria-labelledby"),
    );
    expect(await seriousViolations(page)).toContain("aria-dialog-name");
  });
});
