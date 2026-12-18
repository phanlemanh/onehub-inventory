// State recipes for the register-driven browser suite (roadmap row 1f, _acceptance/bo-bai-kiem-tu-so-man).
// A recipe is: how the runner opens the page (`query`, `clock`), ONE check, and the ways to break what the check
// measures. The main case runs the check; each break case runs the SAME check and needs it to throw its pinned
// message. A recipe never opens a page itself: the runner does, and waits until the page is ready first.
import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";
import { suaCacPhanTu, suaTrang, themKieu } from "../../tests/e2e/sua-trang";
import { blocksGone, SHOWN_SKELETON } from "./settle";

export interface Ctx {
  page: Page;
  /** Screen id from the register, or "hieu-chuan" for the grid sample. */
  screen: string;
  /** Display name of the screen's title label (frame recipes). */
  title: string | null;
  /** CPU slowdown for this case (0 = none); E2E_CPU_THROTTLE overrides it for a whole run. */
  cpu?: number;
  /** Browser errors seen since the page was opened. */
  errors: string[];
  /** Region cases: the design decision by which this region's empty state offers no next step (`trong_khong_buoc`). */
  emptyNoStep?: string | undefined;
}

export interface Break {
  name: string;
  /** The check must throw an error whose message matches this; a function gets the screen id (frame recipes). */
  message: RegExp | ((screen: string) => RegExp);
  /** Runs before the page opens (init scripts). */
  before?: (ctx: Ctx) => Promise<void>;
  /** Runs after the page is ready, before the check. */
  apply?: (ctx: Ctx) => Promise<void>;
  /** The check must throw within this many ms of the page opening (no hang). */
  withinMs?: number;
  /**
   * Region breaks only: the kind of empty region it applies to — `thuong` one with a next step, `khai-khong-buoc` one
   * the register declares without (row VP13). Absent: every region.
   */
  region?: "thuong" | "khai-khong-buoc";
}

export interface Recipe {
  id: string;
  /** Name of the region state in design/states.md this recipe covers; absent for frame recipes and the filter case. */
  state?: string;
  /** Appended to the screen URL. */
  query?: string;
  /** Install Playwright's clock before opening. */
  clock?: boolean;
  /** Runs before the page opens, after a break's `before` (so it sees what the page asks, before a break changes it). */
  setup?: (ctx: Ctx) => Promise<void>;
  /** Region recipes open on a page that may still be loading; the runner then skips the region-ready wait. */
  loading?: boolean;
  check: (ctx: Ctx) => Promise<void>;
  breaks: Break[];
}

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const SHORT = 5_000;

/** A string as a literal inside a regular expression. */
export function escapeRe(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The pinned message of a break for this screen. */
export function pinned(brk: Break, screen: string): RegExp {
  return typeof brk.message === "function" ? brk.message(screen) : brk.message;
}

/** What an empty state offers as its next step: its buttons and its links. */
function nextStep(box: Locator): Locator {
  return box.getByRole("button").or(box.getByRole("link"));
}

/**
 * Whether the empty region's sentence names, in «», a button shown at the head of the screen. The head's button stands
 * behind the permission door, so it may arrive after the sentence: wait for the head a moment, then read the sentence.
 */
async function namedHeadStep(page: Page, box: Locator): Promise<boolean> {
  const head = page.locator('[data-slot="page-header-action"]');
  if (
    !(await head
      .first()
      .waitFor({ state: "visible", timeout: 5000 })
      .then(() => true)
      .catch(() => false))
  ) {
    return false;
  }
  const text = (await box.textContent()) ?? "";
  for (const [, name] of text.matchAll(/«([^»]+)»/g)) {
    if (await head.getByRole("button", { name: name!.trim(), exact: true }).first().isVisible())
      return true;
  }
  return false;
}

function fail(message: string): never {
  throw new Error(message);
}

// ---- frame recipes: every built staff or public screen ----------------------------------------------------------

export const FRAME: Recipe[] = [
  {
    id: "tieu-de",
    async check({ page, screen, title }) {
      const texts = await page.locator("h1").allTextContents();
      if (texts.length !== 1 || texts[0]?.trim() !== title) {
        fail(`${screen}: tieu-de — mong "${title}", thay ${JSON.stringify(texts)}`);
      }
    },
    breaks: [
      {
        name: "doi chu h1",
        message: (id) => new RegExp(`^${escapeRe(id)}: tieu-de — `),
        apply: async ({ page }) => {
          await suaTrang(page.locator("h1").first(), (el) => {
            el.textContent = "Tiêu đề sai";
          });
        },
      },
    ],
  },
  {
    id: "khong-cuon-ngang",
    async check({ page, screen }) {
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (overflow > 0) fail(`${screen}: cuon-ngang — trang rộng hơn màn ${overflow}px`);
    },
    breaks: [
      {
        name: "chen phan tu rong 2000px",
        message: (id) => new RegExp(`^${escapeRe(id)}: cuon-ngang — `),
        apply: async ({ page }) => {
          await suaTrang(page, () => {
            const wide = document.createElement("div");
            wide.style.width = "2000px";
            wide.style.height = "1px";
            document.body.appendChild(wide);
          });
        },
      },
    ],
  },
  {
    id: "khong-loi-trinh-duyet",
    async check({ page, screen, errors }) {
      // Let a pending task surface its error before reading the list.
      await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 50)));
      if (errors.length > 0) fail(`${screen}: loi-trinh-duyet — ${errors.join(" | ")}`);
    },
    breaks: [
      {
        name: "nem loi tren trang",
        message: (id) => new RegExp(`^${escapeRe(id)}: loi-trinh-duyet — .*pha thu`),
        apply: async ({ page }) => {
          await page.evaluate(() => {
            setTimeout(() => {
              throw new Error("pha thu");
            }, 0);
          });
        },
      },
    ],
  },
  {
    id: "axe-sang-toi",
    async check({ page, screen }) {
      const found: string[] = [];
      let scans = 0;
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        const { violations } = await new AxeBuilder({ page })
          .withTags(AXE_TAGS)
          .exclude("nextjs-portal")
          .analyze();
        for (const v of violations) {
          if (v.impact === "serious" || v.impact === "critical")
            found.push(`${v.id} (${colorScheme})`);
        }
        scans += 1;
      }
      if (scans !== 2) fail(`${screen}: axe — chỉ quét ${scans} lượt`);
      if (found.length > 0) fail(`${screen}: axe ${found.join(", ")}`);
    },
    breaks: [
      {
        name: "chu trang tren nen trang",
        message: (id) => new RegExp(`^${escapeRe(id)}: axe .*color-contrast`),
        apply: async ({ page }) => {
          await themKieu(page, {
            content:
              "h1 { color: rgb(250, 250, 250) !important; background: rgb(255, 255, 255) !important; transition: none !important; }",
          });
        },
      },
    ],
  },
];

// ---- session recipe: the signed-in run only (roadmap row 1r) ----------------------------------------------------

/** The id of the session recipe; the runner lets this one check read a screen it was sent away from. */
export const SESSION_ID = "phien-thu";

/** The pinned message when a screen sends the signed-in test person to the sign-in page. */
export function pushedOut(screen: string): string {
  return `${screen}: phien-thu — bi day ve dang nhap`;
}

/**
 * Runs only in the signed-in run: the screen opened with the test session stays on its own route. The break clears
 * the session cookie before the page opens, and the same check must name the screen. Kept apart from FRAME, so the
 * frame recipes and their breaks of row 1f stay as they were.
 */
export const SESSION: Recipe[] = [
  {
    id: SESSION_ID,
    async check({ page, screen }) {
      if (new URL(page.url()).pathname === "/login") fail(pushedOut(screen));
    },
    breaks: [
      {
        name: "xoa cookie phien",
        message: (id) => new RegExp(`^${escapeRe(pushedOut(id))}`),
        before: async ({ page }) => {
          await page.context().clearCookies();
        },
      },
    ],
  },
];

// ---- region recipes: grid screens with a data region, and the grid sample -------------------------------------

const region = (page: Page) => page.locator('[data-slot="data-region"]');
/** The table's body rows: what the table branch reads cell by cell. */
const tableRows = (page: Page) => page.locator('[data-slot="data-region-body"] tbody tr');
/** The region's rows as a person sees them: table rows from 768 px, the phone list's cards below it (row 2b). */
const bodyRows = (page: Page) =>
  page.locator(
    '[data-slot="data-region-body"] tbody tr, [data-slot="data-region-body"] [data-slot="phone-card"]',
  );
const stateOf = (page: Page, kind: string) =>
  page.locator(`[data-slot="region-state"][data-kind="${kind}"]`);
/** Any search box inside the region: row 2e dropped it, so the region cases count these and want none. */
const searchBoxes = (page: Page) =>
  region(page).locator('[role="searchbox"], input[type="search"]');
/** The filter box under the first column's header (row 2e: a region filters by these, not by a search box). */
const firstFilter = (page: Page) =>
  region(page).locator('[data-slot="column-filter"] input').first();
/** The grid's own scroll viewport: rows scroll inside it in one continuous run (row 2, «đọc như Sheet»). */
const viewport = (page: Page) =>
  page.locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]').first();

// ---- the phone list (row 2b, _acceptance/bang-hang-the-dien-thoai) ---------------------------------------------
// Below 768 px a region given a phone list shows its rows as cards and keeps its filter boxes in a bottom sheet. The
// region cases then measure the same state on the cards: same check, same pinned messages, same breaks (each break
// also reaches the cards). A screen without a phone list keeps its table at every size and its table branch.

const phoneList = (page: Page) => region(page).locator('[data-slot="phone-list"]');
const phoneCards = (page: Page) => region(page).locator('[data-slot="phone-card"]');
/** The filter sheet, by its title «Lọc». */
const phoneSheet = (page: Page) => page.getByRole("dialog", { name: "Lọc" });

/**
 * True when the region shows its phone list. Read after two frames: the region learns the width in an effect, so a
 * phone first paints the table for a moment.
 */
async function onPhone(page: Page): Promise<boolean> {
  if ((page.viewportSize()?.width ?? 1440) >= 768) return false;
  await page.evaluate(
    () =>
      new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
  return (await phoneList(page).count()) > 0;
}

/** Opens the filter sheet when shut and returns its first filter box: the first column's, as on the table. */
async function phoneFirstFilter(page: Page): Promise<Locator> {
  if (!(await phoneSheet(page).isVisible()))
    await page.locator('[data-slot="phone-filter-button"]').click();
  await phoneSheet(page).waitFor({ timeout: SHORT });
  return phoneSheet(page)
    .locator('[data-slot="phone-filters"] [data-slot="column-filter"] input')
    .first();
}

/** Shuts the filter sheet with its close button (a filter box keeps Escape for itself). */
async function shutPhoneSheet(page: Page): Promise<void> {
  await phoneSheet(page).locator('[data-slot="sheet-close"]').last().click();
  await phoneSheet(page).waitFor({ state: "hidden", timeout: SHORT });
}

/** Types into the first filter box through the sheet, then shuts it so the cards show. */
async function phoneFilterFill(page: Page, text: string): Promise<void> {
  await (await phoneFirstFilter(page)).fill(text);
  await shutPhoneSheet(page);
}

/** What the first filter box holds, read in the sheet (then shut). */
async function phoneFilterValue(page: Page): Promise<string> {
  const value = await (await phoneFirstFilter(page)).inputValue();
  await shutPhoneSheet(page);
  return value;
}

/**
 * The region's row count: in the table's footer, and in the sticky toolbar of the phone list (row VP10-3, D1: it left the
 * table's toolbar). Both carry the same slot; while the width is unknown both may be mounted, so only the shown one counts.
 */
const countOf = (page: Page, _phone: boolean) =>
  region(page).locator('[data-slot="region-footer-count"]:visible').first();

/**
 * Every shown card's texts, first the unit code (what the first filter box reads), then the card's whole text; and how
 * many cards a person sees on the first screen. Cards are not virtual: all are mounted, a hidden one is left out.
 */
async function phoneRowsWithWindow(page: Page): Promise<{ rows: string[][]; window: number }> {
  await phoneCards(page).first().waitFor({ state: "attached", timeout: SHORT });
  await page.evaluate(() => window.scrollTo(0, 0));
  return phoneCards(page).evaluateAll((cards) => {
    const shown = cards.filter((c) => c.getClientRects().length > 0);
    const rows = shown.map((c) => [
      (c.querySelector('[data-slot="listing-card-unit"]')?.textContent ?? "").trim(),
      (c.textContent ?? "").trim(),
    ]);
    const window = shown.filter((c) => {
      const r = c.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight;
    }).length;
    return { rows, window };
  });
}

/** Kinds whose shown text is the value a text filter reads (words, not numbers, dates or a select's label). */
const TEXT_KINDS = ["text", "person"];

/** How many data rows a person sees in the grid's viewport at the top of the run (not the extra rows mounted ahead). */
async function visibleRows(page: Page): Promise<number> {
  if (await onPhone(page)) return (await phoneRowsWithWindow(page)).window;
  return viewport(page).evaluate((el) => {
    const box = el.getBoundingClientRect();
    return [...el.querySelectorAll("tbody tr")].filter((tr) => {
      if (!tr.querySelector('[data-slot="row-number"]')) return false;
      const r = tr.getBoundingClientRect();
      return r.bottom > box.top && r.top < box.bottom;
    }).length;
  });
}

/** Puts the mouse over the visible part of the grid's viewport, so the wheel scrolls the grid, not the page. */
async function pointAtGrid(page: Page): Promise<void> {
  const box = viewport(page);
  await box.scrollIntoViewIfNeeded();
  const b = await box.boundingBox();
  const size = page.viewportSize();
  if (!b || !size) return;
  const top = Math.max(b.y, 0);
  const bottom = Math.min(b.y + b.height, size.height);
  await page.mouse.move(b.x + b.width / 2, top + (bottom - top) / 2);
}

/** Scrolls the grid's run with the mouse wheel until `done` holds or the run ends. */
async function scrollUntil(page: Page, done: () => Promise<boolean>): Promise<void> {
  if (await done()) return;
  const box = viewport(page);
  if ((await box.count()) === 0) return;
  await pointAtGrid(page);
  let still = 0;
  for (let guard = 0; guard < 400 && still < 3; guard += 1) {
    const before = await box.evaluate((el) => el.scrollTop);
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(60);
    if (await done()) return;
    still = (await box.evaluate((el) => el.scrollTop)) === before ? still + 1 : 0;
  }
}

/**
 * The texts of the rows mounted now, with their row number; hidden rows are left out. The first text is the first
 * column's cell (the one the first filter box reads), then every text cell of the row.
 */
async function mountedRows(page: Page): Promise<[number, string[]][]> {
  // Reads only: the cell is copied before its lock reason is taken out. Called on every wheel step of a scroll, so it
  // reads straight, without the door's wait for the page to be hydrated (row 1u, delta round 8).
  return tableRows(page).evaluateAll(
    (trs, kinds) =>
      trs
        // A row a person cannot see is not read: out of the layout, or kept in it unseen (the «chi con khung dau» break).
        .filter((tr) => {
          const style = getComputedStyle(tr);
          return style.display !== "none" && style.visibility !== "hidden";
        })
        .map((tr): [number, string[]] => {
          const text = (cell: HTMLElement) => {
            const copy = cell.cloneNode(true) as HTMLElement;
            copy.querySelectorAll('[data-slot="cell-lock-reason"]').forEach((n) => n.remove());
            return (copy.textContent ?? "").trim();
          };
          const cells = [...tr.querySelectorAll<HTMLElement>('[data-slot="typed-cell"]')];
          // The first data cell after the row number: a typed cell, or the record's opener (Sent's recipient).
          const first = [...tr.querySelectorAll<HTMLElement>("td")].find(
            (td) => !td.querySelector('[data-slot="row-number"]'),
          );
          return [
            Number(tr.querySelector('[data-slot="row-number"]')?.textContent ?? "0"),
            [
              first ? text(first) : "",
              ...cells.filter((cell) => kinds.includes(cell.dataset["kind"] ?? "")).map(text),
            ],
          ];
        })
        .filter(([n]) => n > 0),
    TEXT_KINDS,
  );
}

/**
 * Every row's texts (first column first) in the one continuous run, read the way a person reads it: the mouse wheel scrolls the
 * grid's viewport from top to bottom while the virtual body mounts the rows in view. Back at the top afterwards.
 * Also returns how many rows a person sees in the viewport before any scrolling (the first window).
 */
async function allRowsWithWindow(page: Page): Promise<{ rows: string[][]; window: number }> {
  if (await onPhone(page)) return phoneRowsWithWindow(page);
  await tableRows(page).first().waitFor({ state: "attached", timeout: SHORT });
  // Keyed by number AND texts: windows overlap (same row seen twice), but a row that is not in the data (an extra row
  // sharing a number) stays a row of its own.
  const seen = new Map<string, [number, string[]]>();
  const add = (n: number, texts: string[]) => seen.set(`${n}|${key(texts)}`, [n, texts]);
  const box = viewport(page);
  await box.evaluate((el) => (el.scrollTop = 0));
  const first = await mountedRows(page);
  for (const [n, texts] of first) add(n, texts);
  const window = await visibleRows(page);
  await pointAtGrid(page);
  let still = 0;
  for (let guard = 0; guard < 400 && still < 3; guard += 1) {
    const before = await box.evaluate((el) => el.scrollTop);
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(60);
    for (const [n, texts] of await mountedRows(page)) add(n, texts);
    const after = await box.evaluate((el) => el.scrollTop);
    still = after === before ? still + 1 : 0;
  }
  await box.evaluate((el) => (el.scrollTop = 0));
  const rows = [...seen.values()].sort(([a], [b]) => a - b).map(([, texts]) => texts);
  return { rows, window };
}

async function allRows(page: Page): Promise<string[][]> {
  return (await allRowsWithWindow(page)).rows;
}

const key = (row: string[]) => row.join(" ¦ ");
/** Rows a first window holds when the caller gives none (the calibration grid's old page size, kept for its needle). */
const PAGE_SIZE = 50;

/** Text as the grid's text filter compares it: lower case, Vietnamese marks off, «đ» as «d» (worked out here apart). */
export function foldForFilter(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLocaleLowerCase("vi");
}

/** True when a row's first column holds the needle the way the first filter box reads it. */
export const firstColumnHas = (row: string[], needle: string): boolean =>
  foldForFilter(row[0] ?? "").includes(foldForFilter(needle));

/**
 * A string from the first column whose matches lie beyond the first window before filtering AND fill more than one
 * window after it, so both "filters only the rows in view" and "keeps only the first window of results" show as dropped
 * rows. `pageSize` is the first window: the rows a person sees before any scrolling (row 2: continuous run, no pages).
 * `short`: the grid is under two windows (Sent's sample, row 2e), so no string can do that — then any string kept by two
 * rows or more and not by all of them, and the "first window" break cuts the results in half instead (see the recipe).
 */
export function pickNeedle(rows: string[][], pageSize = PAGE_SIZE, short = false): string | null {
  const seen = new Set<string>();
  for (const row of rows) {
    const first = row[0] ?? "";
    for (let len = 1; len <= first.length; len += 1) {
      for (let at = 0; at + len <= first.length; at += 1) {
        const needle = first.slice(at, at + len);
        if (!/\d/.test(needle) || seen.has(needle)) continue;
        seen.add(needle);
        const hits = rows.map((r, i) => (firstColumnHas(r, needle) ? i : -1)).filter((i) => i >= 0);
        if (short) {
          if (hits.length >= 2 && hits.length < rows.length) return needle;
          continue;
        }
        const pages = new Set(hits.map((i) => Math.floor(i / pageSize)));
        if (hits.length > pageSize && hits.length < rows.length && pages.size >= 2) return needle;
      }
    }
  }
  return null;
}

/** Compare two row lists as multisets; the message names the first row missing or extra. */
export function compareRows(expected: string[][], shown: string[][]): string | null {
  const count = new Map<string, number>();
  for (const r of expected) count.set(key(r), (count.get(key(r)) ?? 0) + 1);
  for (const r of shown) {
    const k = key(r);
    const n = count.get(k) ?? 0;
    if (n === 0) return `loc-dau-cot: hien dong khong khop — ${r[0] ?? k}`;
    count.set(k, n - 1);
  }
  for (const [k, n] of count)
    if (n > 0) return `loc-dau-cot: bo sot dong khop — ${k.split(" ¦ ")[0]}`;
  return null;
}

/**
 * The first column's filter box keeps exactly the rows whose first column holds the typed text, across the whole run
 * (row 2e: the case the region search box had, measured the same way on the filter under the first header).
 */
async function firstFilterCheck({ page }: Ctx): Promise<void> {
  const { rows: before, window } = await allRowsWithWindow(page);
  // A grid under two windows (Sent's 14 links) cannot hold matches past the first window that fill another one: then a
  // string kept by some rows and not all, and the first-window break cuts the results in half.
  const page1 = Math.max(1, window);
  const needle =
    pickNeedle(before, page1) ??
    (before.length < 2 * page1 ? pickNeedle(before, page1, true) : null);
  if (needle === null)
    fail(
      "loc-dau-cot: khong du du lieu de thu (can mot chuoi o cot dau khop nhieu hon mot khung cuon, nam ngoai khung dau)",
    );
  const expected = before.filter((r) => firstColumnHas(r, needle));
  const phone = await onPhone(page);
  if (phone) await phoneFilterFill(page, needle);
  else await firstFilter(page).fill(needle);
  await page
    .waitForFunction(
      (n) =>
        [
          ...document.querySelectorAll<HTMLElement>(
            '[data-slot="data-region"] [data-slot="region-footer-count"]',
          ),
        ]
          .find((e) => e.checkVisibility())
          ?.textContent?.startsWith(`${n} /`) ?? false,
      expected.length,
      { timeout: SHORT },
    )
    .catch(() => undefined);
  const shown = await allRows(page);
  const problem = compareRows(expected, shown);
  if (problem) fail(problem);
  const count = await countOf(page, phone).textContent();
  if (!count?.startsWith(`${expected.length} /`)) {
    fail(`loc-dau-cot: so dong dau vung "${count}" khac ${expected.length}`);
  }
}

/** Matches a region while its first filter box holds text (the box shows its placeholder only when empty). */
const FILTERING =
  '[data-slot="data-region"]:has([data-slot="column-filter"] input:not(:placeholder-shown))';
/** Matches the phone list while a filter is on: its chips show (the filter boxes sit in the sheet, shut by then). */
const PHONE_FILTERING =
  '[data-slot="data-region"]:has([data-slot="phone-filter-chips"]) [data-slot="phone-list"]';
/** The phone list's result items while a filter is on, as the page scripts of the breaks find them. */
const PHONE_ITEMS_JS = `[...document.querySelectorAll('${PHONE_FILTERING} ul > li')]`;
/** The first filter box, as the page scripts of the breaks find it. */
const FIRST_FILTER_JS = `document.querySelector('[data-slot="data-region"] [data-slot="column-filter"] input')`;

/**
 * Break the filter result after typing: `fn` runs on every change of the page while the first filter box holds text.
 * It watches the whole document, because the grid replaces its body node when it switches density.
 */
async function onResult(page: Page, fn: string): Promise<void> {
  await page.evaluate((body) => {
    const run = new Function(body) as () => void;
    new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
    document.addEventListener("input", () => setTimeout(run, 0), true);
  }, fn);
}

/**
 * «Chữ dài» on the phone list (design/states.md: no broken layout, a way to read it whole). Every card keeps its text
 * inside its own box and the page never scrolls sideways; the unit code wraps whole, and a line the card cuts (the
 * place) is read whole in the card's name — the screen reader's way — and in the record the card opens from the
 * keyboard. Measured on the card with the longest cut line, or the longest line when none is cut.
 */
async function phoneLongText(page: Page): Promise<void> {
  await phoneCards(page).first().waitFor({ timeout: SHORT });
  const seen = await phoneCards(page).evaluateAll((cards) => {
    const broken: string[] = [];
    let pick = { index: -1, text: "", cut: false };
    cards.forEach((card, index) => {
      const box = card.getBoundingClientRect();
      const code = (
        card.querySelector('[data-slot="listing-card-unit"]')?.textContent ?? ""
      ).trim();
      for (const el of card.querySelectorAll<HTMLElement>("*")) {
        const b = el.getBoundingClientRect();
        if (b.width > 0 && (b.right > box.right + 0.5 || b.left < box.left - 0.5))
          broken.push(code);
      }
      for (const el of card.querySelectorAll<HTMLElement>('[data-slot^="listing-card-"]')) {
        const text = (el.textContent ?? "").trim();
        const cut = el.scrollWidth > el.clientWidth + 0.5;
        if ((cut && !pick.cut) || (cut === pick.cut && text.length > pick.text.length))
          pick = { index, text, cut };
      }
    });
    const sideways =
      document.scrollingElement!.scrollWidth > document.scrollingElement!.clientWidth;
    return { broken: [...new Set(broken)], pick, sideways };
  });
  if (seen.broken.length > 0 || seen.sideways)
    fail(`chu-dai: vo bo cuc tren the — ${seen.broken[0] ?? "trang cuon ngang"}`);
  const card = phoneCards(page).nth(seen.pick.index);
  if (((await card.getAttribute("tabindex")) ?? "0") === "-1" || !(await card.getAttribute("href")))
    fail("chu-dai: khong toi duoc bang ban phim");
  if ((await phoneList(page).getByRole("link", { name: seen.pick.text }).count()) === 0)
    fail("chu-dai: khong doc du khi focus");
  await card.focus();
  await page.keyboard.press("Enter");
  await page
    .getByRole("dialog")
    .first()
    .waitFor({ timeout: SHORT })
    .catch(() => fail("chu-dai: the khong mo ho so"));
}

export const REGION: Recipe[] = [
  {
    id: "cho-tai",
    state: "Chờ tải",
    query: "?state=loading",
    clock: true,
    loading: true,
    setup: async ({ page }) => {
      // Note when the page arms a timer of about one second (the region's loading step, region-state.tsx).
      await page.addInitScript(() => {
        const original = window.setTimeout;
        window.setTimeout = ((fn: TimerHandler, ms?: number, ...rest: unknown[]) => {
          if (ms !== undefined && ms >= 900 && ms <= 1100) {
            (window as unknown as { __henGio1s?: boolean }).__henGio1s = true;
          }
          return original(fn, ms, ...rest);
        }) as typeof setTimeout;
      });
    },
    async check({ page }) {
      // The skeleton a person sees: not the copy in a hidden streamed block the page swaps in later (CM-5).
      const skeleton = page.locator(SHOWN_SKELETON);
      try {
        await skeleton.waitFor({ state: "attached", timeout: SHORT });
      } catch (error) {
        if ((await skeleton.count()) >= 2) fail("cho-tai: hai khung cho cung luc");
        fail(`cho-tai: khung cho khong hien — ${String(error).split("\n")[0]}`);
      }
      // The region arms its 1 s timer once hydrated; on a busy machine that is after the skeleton is attached. Wait,
      // in real time, until it is armed, so the fake clock never runs ahead of it.
      for (let waited = 0; ; waited += 100) {
        const armed = await page.evaluate(
          () => (window as unknown as { __henGio1s?: boolean }).__henGio1s === true,
        );
        if (armed) break;
        if (waited >= 15_000) fail("cho-tai: vung khong hen gio 1 giay");
        await page.waitForTimeout(100);
      }
      await page.clock.runFor(500);
      // Every skeleton, the one in a hidden block too, stays out of sight before 1 s.
      const early = await page
        .locator('[data-slot="region-skeleton"]')
        .evaluateAll((els) => els.map((el) => getComputedStyle(el).visibility));
      if (early.some((v) => v !== "hidden")) {
        fail("cho-tai: hien chi bao truoc 1 giay");
      }
      await page.clock.runFor(600);
      if ((await skeleton.evaluate((el) => getComputedStyle(el).visibility)) !== "visible") {
        fail("cho-tai: khong co khung cho sau 1 giay");
      }
      try {
        await blocksGone(page);
      } catch {
        fail("cho-tai: trang chua thay xong");
      }
    },
    breaks: [
      {
        name: "khung cho khong bao gio hien",
        message: /cho-tai: khung cho khong hien/,
        withinMs: 15_000,
        // A page whose server HTML has no skeleton, left unhydrated (row 1u): removing the skeleton from a page React
        // then hydrates makes React print «Hydration failed» and rebuild the tree, so the page's own code is held back
        // instead — no hydration, no mismatch — and the check still finds no skeleton.
        before: async ({ page }) => {
          await page.route("**/*", async (route) => {
            const kind = route.request().resourceType();
            if (kind === "script") return route.abort();
            if (kind !== "document") return route.fallback();
            const response = await route.fetch();
            const body = (await response.text()).replaceAll(
              'data-slot="region-skeleton"',
              'data-slot="region-skeleton-bo"',
            );
            return route.fulfill({ response, body });
          });
        },
      },
      {
        // CM-5 (siet-bai-kiem-hai-phan-tu): a second skeleton outside any hidden streamed block, as a page that drew
        // its loading state twice would show. Put in once the page is hydrated: a copy added while the HTML is still
        // read is dropped when React hydrates the body, and the check would then see one skeleton.
        name: "hai khung cho cung luc",
        message: /cho-tai: hai khung cho cung luc/,
        apply: async ({ page }) => {
          await suaCacPhanTu(page.locator('[data-slot="region-skeleton"]'), (els) => {
            // No skeleton to copy: the break changes nothing, and the runner says the check stayed green.
            if (els[0]) document.body.appendChild(els[0].cloneNode(true));
          });
        },
      },
      {
        // CM-5: a hidden streamed block (`<div hidden id="S:…">`) that stays 7 s. The swap is timed by a real CSS
        // animation, which the fake clock does not drive.
        name: "khoi an khong mat",
        message: /cho-tai: trang chua thay xong/,
        withinMs: 15_000,
        before: async ({ page }) => {
          await page.addInitScript(() => {
            // Placed once the page carries its hydrated mark (data-hydrated): a node put in the body before then
            // is a hydration mismatch. The block then stays 7 s, past the 5 s swap limit the check allows.
            const place = () => {
              const block = document.createElement("div");
              block.hidden = true;
              block.id = "S:9";
              document.body.appendChild(block);
              const style = document.createElement("style");
              style.textContent =
                "@keyframes khoi-an-giu { from { opacity: 1 } to { opacity: 1 } }";
              document.head.appendChild(style);
              const clock = document.createElement("i");
              clock.style.cssText =
                "position:fixed;left:-9999px;top:0;width:1px;height:1px;animation:khoi-an-giu 7000ms linear";
              clock.addEventListener("animationend", () => {
                block.remove();
                clock.remove();
              });
              document.body.appendChild(clock);
            };
            // An init script runs before <html> exists, so watch the document itself, the whole tree.
            const hydrated = () => document.documentElement?.hasAttribute("data-hydrated") === true;
            const watch = new MutationObserver(() => {
              if (!hydrated()) return;
              watch.disconnect();
              place();
            });
            watch.observe(document, {
              subtree: true,
              attributes: true,
              attributeFilter: ["data-hydrated"],
            });
          });
        },
      },
      {
        name: "bo do tre cua dong ho vung",
        message: /cho-tai: hien chi bao truoc 1 giay/,
        before: async ({ page }) => {
          // Runs after the clock is installed, so it wraps the clock's timer: the region's 1 s step fires at once.
          await page.addInitScript(() => {
            const original = window.setTimeout;
            window.setTimeout = ((fn: TimerHandler, ms?: number, ...rest: unknown[]) =>
              original(
                fn,
                ms !== undefined && ms >= 900 && ms <= 1100 ? 0 : ms,
                ...rest,
              )) as typeof setTimeout;
          });
        },
      },
    ],
  },
  {
    id: "trong",
    state: "Trống",
    query: "?state=empty",
    async check({ page, emptyNoStep }) {
      const box = stateOf(page, "empty");
      if ((await box.count()) !== 1) fail("trong: khong co trang thai trong");
      if (!(await box.textContent())?.trim()) fail("trong: khong noi vi sao");
      // A region the screen register declares without a next step (`trong_khong_buoc`, citing a design decision; row
      // VP13, Hỏi-4 lối A) is held to the opposite: nothing to press inside it.
      if (emptyNoStep) {
        if ((await nextStep(box).count()) > 0)
          fail("trong: vung khai khong buoc tiep ma co nut hay lien ket");
        return;
      }
      // The next step is a button, or the one link inside the sentence when the list is filled elsewhere (the
      // design-assembly empty-state rule: a button only where this screen fills the list; row 11, AC-11), or the
      // button at the head of the screen that the sentence names in «» (row VP13, ledger empty-state-actions: no
      // button inside the region).
      if ((await nextStep(box).count()) > 0) return;
      if (!(await namedHeadStep(page, box))) fail("trong: khong co buoc tiep");
    },
    breaks: [
      {
        name: "go buoc tiep",
        region: "thuong",
        message: /trong: khong co buoc tiep/,
        apply: async ({ page }) => {
          await suaCacPhanTu(nextStep(stateOf(page, "empty")), (els) =>
            els.forEach((el) => el.remove()),
          );
          await suaCacPhanTu(page.locator('[data-slot="page-header-action"]'), (els) =>
            els.forEach((el) => el.remove()),
          );
        },
      },
      {
        name: "chen nut",
        region: "khai-khong-buoc",
        message: /trong: vung khai khong buoc tiep ma co nut hay lien ket/,
        apply: async ({ page }) => {
          await suaCacPhanTu(stateOf(page, "empty"), (els) =>
            els.forEach((el) => {
              const button = document.createElement("button");
              button.textContent = "Thêm";
              el.appendChild(button);
            }),
          );
        },
      },
      {
        name: "xoa cau chu",
        region: "khai-khong-buoc",
        message: /trong: khong noi vi sao/,
        apply: async ({ page }) => {
          await suaCacPhanTu(stateOf(page, "empty"), (els) =>
            els.forEach((el) => {
              el.textContent = "";
            }),
          );
        },
      },
    ],
  },
  {
    id: "khong-khop",
    state: "Không có dòng nào khớp",
    async check({ page }) {
      if (await onPhone(page)) {
        await phoneFilterFill(page, "khong-co-dong-nao-zzz");
        // Two ways out on the phone list: the chips' «Xoá lọc» and the state's own; either one.
        const out = region(page).getByRole("button", { name: "Xoá lọc" }).first();
        await out
          .waitFor({ timeout: SHORT })
          .catch(() => fail("khong-khop: thieu loi thoat Xoa loc"));
        await out.click();
        if ((await phoneFilterValue(page)) !== "") fail("khong-khop: Xoa loc khong xoa o loc");
        if ((await phoneCards(page).count()) === 0) fail("khong-khop: Xoa loc khong tra lai dong");
        return;
      }
      await firstFilter(page).fill("khong-co-dong-nao-zzz");
      const exit = region(page).getByRole("button", { name: "Xoá lọc" });
      try {
        await exit.waitFor({ timeout: SHORT });
      } catch {
        fail("khong-khop: thieu loi thoat Xoa loc");
      }
      await exit.click();
      if ((await firstFilter(page).inputValue()) !== "")
        fail("khong-khop: Xoa loc khong xoa o loc");
      if ((await bodyRows(page).count()) === 0) fail("khong-khop: Xoa loc khong tra lai dong");
    },
    breaks: [
      {
        name: "go nut Xoa loc",
        message: /khong-khop: thieu loi thoat Xoa loc/,
        before: async ({ page }) => {
          // Only once the region is hydrated (data-hydrated, row 1u): a button removed before React takes the page over is
          // a hydration mismatch, not a screen without the way out.
          await page.addInitScript(() => {
            const start = () =>
              new MutationObserver(() => {
                document
                  .querySelectorAll('[data-slot="data-region"] button')
                  .forEach((b) => b.textContent?.includes("Xoá lọc") && b.remove());
              }).observe(document, { childList: true, subtree: true });
            // Started by the region's own mark (src/components/candidate/data-region.tsx), not the root's: the region
            // hydrates inside the page's loading boundary, after the root (VP4); and not by a timer (a fake clock
            // would hold a timer back). The script runs before <html> exists, so it watches the whole document.
            const marked = () =>
              document.querySelector('[data-slot="data-region"][data-hydrated]') !== null;
            if (marked()) start();
            else
              new MutationObserver((_, self) => {
                if (!marked()) return;
                self.disconnect();
                start();
              }).observe(document, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ["data-hydrated"],
              });
          });
        },
      },
    ],
  },
  {
    id: "loi",
    state: "Lỗi",
    query: "?state=error",
    async check({ page }) {
      const box = stateOf(page, "error");
      if ((await box.count()) !== 1) fail("loi: khong co trang thai loi");
      if ((await box.locator('[data-part="why"]').count()) !== 1) fail("loi: thieu ly do");
      if ((await box.locator('[data-part="next"]').count()) !== 1) fail("loi: thieu buoc tiep");
      const retry = box.getByRole("button", { name: "Thử lại" });
      if ((await retry.count()) !== 1) fail("loi: thieu nut Thu lai");
      await retry.click();
      try {
        await bodyRows(page).first().waitFor({ timeout: SHORT });
      } catch {
        fail("loi: Thu lai khong tai lai dong");
      }
    },
    breaks: [
      {
        name: "go ly do",
        message: /loi: thieu ly do/,
        apply: async ({ page }) => {
          await suaTrang(stateOf(page, "error").locator('[data-part="why"]'), (el) => el.remove());
        },
      },
    ],
  },
  {
    id: "mot-phan-hong",
    state: "Một phần hỏng",
    query: "?state=partial",
    async check({ page }) {
      await bodyRows(page)
        .first()
        .waitFor({ timeout: SHORT })
        .catch(() => fail("mot-phan-hong: mat phan da tai"));
      const banner = stateOf(page, "partial");
      if ((await banner.count()) !== 1) fail("mot-phan-hong: khong bao phan hong");
      if ((await banner.getByRole("button", { name: "Thử lại" }).count()) !== 1) {
        fail("mot-phan-hong: thieu nut Thu lai");
      }
    },
    breaks: [
      {
        name: "go bang bao",
        message: /mot-phan-hong: khong bao phan hong/,
        apply: async ({ page }) => {
          await suaTrang(stateOf(page, "partial"), (el) => el.remove());
        },
      },
    ],
  },
  {
    id: "chu-dai",
    state: "Chữ dài",
    async check({ page, screen }) {
      if (await onPhone(page)) return phoneLongText(page);
      const width = page.viewportSize()?.width ?? 0;
      const fits = LONGEST_FITS[screen];
      if (fits?.sizes.includes(width)) {
        // The reverse check (row 7e): the longest text the company may enter is shown whole at this size. Then the
        // cells are narrowed so the keyboard and focus checks below still run on a cut cell.
        const cells = page.locator('[data-slot="truncated-text"]');
        await cells
          .first()
          .waitFor({ state: "attached", timeout: SHORT })
          .catch(() => undefined);
        await scrollUntil(page, async () =>
          (await cells.allTextContents()).some((t) => t.length === fits.max),
        );
        const seen = await cells.evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent ?? "",
            cut: el.getAttribute("data-cut") === "true" || el.scrollWidth > el.clientWidth,
          })),
        );
        const problem = longestProblem(screen, width, fits.max, seen);
        if (problem) fail(problem);
        await suaCacPhanTu(cells, (els) => {
          for (const el of els) (el as HTMLElement).style.maxWidth = "8ch";
        });
      }
      const cut = page.locator('[data-slot="truncated-text"][data-cut="true"]').first();
      // The grid marks a cell cut only after it has measured its width. Row 2: the run is virtual, so a long value
      // may sit below the first window — scroll the run until one is mounted.
      await scrollUntil(page, async () => (await cut.count()) > 0);
      await cut
        .waitFor({ state: "attached", timeout: SHORT })
        .catch(() => fail("chu-dai: khong co o chu dai bi cat"));
      if ((await cut.getAttribute("tabindex")) !== "0")
        fail("chu-dai: khong toi duoc bang ban phim");
      await page.keyboard.press("Tab");
      // Focus and the reading in one call, on one node: right after the region is ready the grid can still redraw, and
      // a focused cell that fits is no longer marked cut, so a second call through the locator landed on another,
      // unfocused cell (Linux, GitHub run of row 11; same root as 2fcd4039, supervisor ruling G-2811-25). The wrap on
      // focus is CSS (focus-visible), so it holds inside the call; nothing measured changed.
      const shown = await cut.evaluate((el: HTMLElement) => {
        el.focus();
        return {
          wraps: getComputedStyle(el).whiteSpace !== "nowrap",
          fits: el.scrollWidth <= el.clientWidth,
          full: el.textContent,
          title: el.getAttribute("title"),
        };
      });
      if (!shown.wraps || !shown.fits || shown.full !== shown.title) {
        fail("chu-dai: khong doc du khi focus");
      }
    },
    breaks: [
      {
        name: "go tabindex",
        message: /chu-dai: khong toi duoc bang ban phim/,
        // Kept off on every re-render: the grid marks cut cells again once it has measured its width.
        before: async ({ page }) => {
          await page.addInitScript(() => {
            const strip = () => {
              document
                .querySelectorAll('[data-slot="truncated-text"][data-cut="true"][tabindex]')
                .forEach((el) => el.removeAttribute("tabindex"));
              // The phone list (row 2b): its cards are what the keyboard reaches; set once, so no change loops.
              document
                .querySelectorAll('[data-slot="phone-card"]:not([tabindex="-1"])')
                .forEach((el) => el.setAttribute("tabindex", "-1"));
            };
            // Only once the region is hydrated (data-hydrated, row 1u): an attribute changed before React takes the page
            // over is a hydration mismatch.
            const start = () => {
              strip();
              new MutationObserver(strip).observe(document, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ["tabindex", "data-cut"],
              });
            };
            // Started by the region's own mark (src/components/candidate/data-region.tsx), not the root's: the region
            // hydrates inside the page's loading boundary, after the root (VP4); and not by a timer (a fake clock
            // would hold a timer back). The script runs before <html> exists, so it watches the whole document.
            const marked = () =>
              document.querySelector('[data-slot="data-region"][data-hydrated]') !== null;
            if (marked()) start();
            else
              new MutationObserver((_, self) => {
                if (!marked()) return;
                self.disconnect();
                start();
              }).observe(document, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ["data-hydrated"],
              });
          });
        },
      },
    ],
  },
  {
    id: "khong-du-quyen",
    state: "Không đủ quyền",
    query: "?state=forbidden",
    async check({ page }) {
      if ((await stateOf(page, "forbidden").count()) !== 1) fail("khong-du-quyen: khong bao");
      if ((await bodyRows(page).count()) !== 0) fail("khong-du-quyen: lo dong");
      // The count stood in the table's toolbar until row VP10-3 (D1) moved it to the footer: both are read.
      const counts = '[data-slot="region-count"], [data-slot="region-footer-count"]';
      if ((await region(page).locator(counts).count()) !== 0) {
        fail("khong-du-quyen: lo so dong");
      }
      if ((await searchBoxes(page).count()) !== 0) fail("khong-du-quyen: con o tim");
    },
    breaks: [
      {
        name: "chen so dong",
        message: /khong-du-quyen: lo so dong/,
        apply: async ({ page }) => {
          await suaTrang(region(page), (el) => {
            const count = document.createElement("span");
            count.dataset["slot"] = "region-footer-count";
            count.textContent = "120 dòng";
            el.prepend(count);
          });
        },
      },
    ],
  },
  {
    id: "loc-dau-cot",
    async check(ctx) {
      await firstFilterCheck(ctx);
    },
    breaks: [
      {
        name: "go mot dong khop",
        message: /loc-dau-cot: bo sot dong khop — /,
        // A style rule, not a DOM edit: the grid re-renders after measuring its width and would put a removed row back.
        // Row 2: the run is virtual, so the rule names one result row (number 1) instead of the DOM's last row.
        apply: async ({ page }) => {
          await themKieu(page, {
            content: `${FILTERING} tbody tr:has([data-row-number="1"]) { display: none !important; }
              ${PHONE_FILTERING} ul > li:first-child { display: none !important; }`,
          });
        },
      },
      {
        // Row 2: equivalent of "only the first page of results" for a continuous run — the results cannot scroll past
        // the first window, so rows below it never mount.
        name: "chi con khung dau",
        message: /loc-dau-cot: bo sot dong khop — /,
        // Hides every result row numbered past the first window (the rows a person sees before any scrolling),
        // re-applied on every re-render: the results never reach past that window. When every result fits in that
        // window (a short grid, row 2e), the cut falls at half the results, so the results still stop short.
        // A hidden row keeps its height (`visibility`, not `display`): taken out of the layout, the virtual body measured
        // it as nothing, the run shrank and grew back on every re-render, and the page never settled — 46 s on GitHub
        // at 1440, then past the 90 s limit (#136, ef8659bd). The check reads neither kind of hidden row.
        apply: async ({ page }) => {
          const window = await visibleRows(page);
          await onResult(
            page,
            `const items = ${PHONE_ITEMS_JS};
             if (items.length > 0) {
               const left = items.length;
               const cut = left > 1 && left <= ${window} ? Math.floor(left / 2) : ${window};
               items.forEach((li, i) => { if (i >= cut) li.style.display = 'none'; });
               return;
             }
             const box = ${FIRST_FILTER_JS};
             if (!box || !box.value) return;
             const left = Number(([...document.querySelectorAll('[data-slot="region-footer-count"]')].find((e) => e.checkVisibility())?.textContent ?? '').split(' /')[0]);
             const cut = left > 1 && left <= ${window} ? Math.floor(left / 2) : ${window};
             document.querySelectorAll('[data-slot="data-region-body"] tbody tr').forEach((tr) => {
               const n = Number(tr.querySelector('[data-slot="row-number"]')?.textContent ?? '0');
               if (n > cut) tr.style.visibility = 'hidden';
             });`,
          );
        },
      },
      {
        name: "them mot dong khong khop",
        message: /loc-dau-cot: hien dong khong khop — /,
        apply: async ({ page }) => {
          // Re-applied on every re-render, so the grid cannot drop the extra row.
          await onResult(
            page,
            `const items = ${PHONE_ITEMS_JS};
             if (items.length > 0) {
               if (document.querySelector('li[data-pha]')) return;
               const extra = items[0].cloneNode(true);
               extra.setAttribute('data-pha', '1');
               extra.style.display = '';
               const unit = extra.querySelector('[data-slot="listing-card-unit"]');
               if (unit) unit.textContent = 'zz-khong-khop';
               items[0].parentNode.appendChild(extra);
               return;
             }
             const box = ${FIRST_FILTER_JS};
             if (!box || !box.value || document.querySelector('tr[data-pha]')) return;
             const row = document.querySelector('[data-slot="data-region-body"] tbody tr:has([data-slot="row-number"])');
             if (!row) return;
             const extra = row.cloneNode(true);
             extra.setAttribute('data-pha', '1');
             extra.querySelectorAll('[data-slot="typed-cell"]').forEach((c) => { c.textContent = 'zz-khong-khop'; });
             row.parentNode.appendChild(extra);`,
          );
        },
      },
    ],
  },
  {
    // Row 2e (owner 2026-11-13): no region of the grid family has a search box, whatever it shows; searching is the
    // top bar's ⌘K box.
    id: "o-tim-vang",
    async check({ page }) {
      await region(page).first().waitFor({ state: "attached", timeout: SHORT });
      if ((await searchBoxes(page).count()) !== 0) fail("o-tim-vang: con o tim");
      if ((await region(page).getByPlaceholder("Gõ để tìm").count()) !== 0)
        fail("o-tim-vang: con o tim");
    },
    breaks: [
      {
        name: "chen o tim",
        message: /o-tim-vang: con o tim/,
        apply: async ({ page }) => {
          await suaTrang(region(page).first(), (el) => {
            const box = document.createElement("input");
            box.type = "search";
            box.placeholder = "Gõ để tìm";
            el.prepend(box);
          });
        },
      },
    ],
  },
];

// ---- grid screens whose longest allowed text fits ---------------------------------------------------------------

/**
 * Grid screens and sizes where the longest text the company may enter still fits its cell, so «chữ dài» has no cut
 * cell to read. There the case measures the reverse: a cell with text of exactly `max` characters shows whole. When a
 * longer limit or a narrower column cuts it, the case goes red and the line must go: the normal case applies again.
 * Empty since row NT-G: its project column and tick column cut an 80-character code on the company layer at 1440.
 */
export const LONGEST_FITS: Record<string, { sizes: number[]; max: number; why: string }> = {};

/** What is wrong with the cells of a reverse «chữ dài» case, or null when the longest text shows whole. */
export function longestProblem(
  screen: string,
  width: number,
  max: number,
  cells: { text: string; cut: boolean }[],
): string | null {
  const longest = cells.filter((c) => c.text.length === max);
  if (longest.length === 0) return `chu-dai: ${screen} @${width} khong co chu ${max} ky tu de do`;
  if (longest.some((c) => c.cut))
    return `chu-dai: ${screen} @${width} chu ${max} ky tu bi cat — go dong LONGEST_FITS`;
  return null;
}

// ---- which grid screens may lack a region -----------------------------------------------------------------------

/** Grid screens allowed to have no data region yet, each with why. Remove a line when the screen builds its region. */
export const NO_REGION_YET: Record<string, string> = {};

export type GridVerdict = { run: true } | { run: false; skip: string };

/** What the region suite does with a grid screen, from what its page shows. Throws when the page breaks the rule. */
export function classifyGrid(
  id: string,
  page: { hasRegion: boolean; hasTable: boolean },
  allowed: Record<string, string> = NO_REGION_YET,
): GridVerdict {
  if (page.hasTable && !page.hasRegion) fail(`${id}: luoi dung ngoai khuon`);
  if (page.hasRegion) {
    if (id in allowed) fail(`${id}: da co vung, go khoi danh sach: ${id}`);
    return { run: true };
  }
  const why = allowed[id];
  if (why === undefined) fail(`chua co vung du lieu: ${id}`);
  return { run: false, skip: `chua co vung du lieu — ${why}` };
}

/** What the page shows, for classifyGrid. */
export async function readGrid(page: Page): Promise<{ hasRegion: boolean; hasTable: boolean }> {
  // A grid may render a moment after hydration: give it time before calling the page grid-less.
  await page
    .locator('[data-slot="data-region"], table, [role="grid"], [role="table"]')
    .first()
    .waitFor({ state: "attached", timeout: 10_000 })
    .catch(() => undefined);
  return {
    hasRegion: (await region(page).count()) > 0,
    hasTable:
      (await page.locator('table, [role="grid"], [role="table"]').count()) >
      (await region(page).locator('table, [role="grid"], [role="table"]').count()),
  };
}

/** The grid sample used as the calibration target while no real screen has a region (row 2 builds the first). */
export const CALIBRATION_URL = "/proto/luoi-va-o-theo-kieu";
