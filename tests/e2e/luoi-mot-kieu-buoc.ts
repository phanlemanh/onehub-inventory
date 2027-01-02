// Row BH-7 (_acceptance/luoi-mot-kieu-dong-cong-cu): every grid of the product, and how its one-line toolbar is read and
// judged. Shared by the row's two browser files (the sample company, and a signed-in company on this lane's Postgres)
// and by the sweep of tests/luoi-mot-kieu.test.tsx, which holds this list against the grids found in src/.
// Each judge returns what is wrong, with the messages pinned in evals.yaml; nothing here changes the page.
import type { Page } from "@playwright/test";

import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { regionReady } from "./phone-list";
import { pageReady } from "./sua-trang";

export interface Grid {
  path: string;
  /** The name its widths are kept under (BH-5). */
  name: string;
  /** Draws cards below 768 px, so it has no grid toolbar there. */
  cards?: true;
  /** Its toolbar starts, at the left, with the quick filter over one column of states. */
  states?: true;
  /** The screen's main button and who sees it, as on main before this row; none where no one adds by hand. */
  head?: { words: string; roles: readonly Role[] };
  /** Roles that read «not allowed» in its place. */
  blocked?: readonly Role[];
}

const LISTERS = ["ListAgent", "TeamLead"] as const;
const AGENTS = ["ListAgent", "BuyerAgent", "TeamLead"] as const;
const LAYER = ["ListAgent", "TeamLead", "CompanyAdmin"] as const;

/** Written out, not derived: a grid that is added, or a button a role gains or loses, is a change someone declares. */
export const GRID_LIST: readonly Grid[] = [
  {
    path: "/inventory",
    name: "inventory",
    cards: true,
    states: true,
    head: { words: label("CreateListing"), roles: LISTERS },
  },
  {
    path: "/contacts",
    name: "contacts",
    head: { words: label("CreateContact"), roles: AGENTS },
    blocked: ["CompanyAdmin"],
  },
  {
    path: "/sent",
    name: "sent",
    // Row ZL-8: whoever sends to buyers reads it; a list agent does not open it any more.
    head: {
      words: `Gửi ${label("Unit").toLocaleLowerCase("vi")}`,
      roles: ["BuyerAgent", "TeamLead"],
    },
    blocked: ["CompanyAdmin", "ListAgent"],
  },
  {
    path: "/settings/labels",
    name: "layer-labels",
    head: { words: label("AddCompanyLabel"), roles: LAYER },
  },
  {
    path: "/settings/fields",
    name: "layer-fields",
    head: { words: label("AddCustomField"), roles: LAYER },
  },
  {
    path: "/settings/aliases",
    name: "layer-aliases",
    head: { words: label("AddValueAlias"), roles: LAYER },
  },
  // Row NQ-C (record don-mot-khoi-mot-kieu, AC-5): the quick filter by state that row BH-7 left to it.
  {
    path: "/settings/pending-units",
    name: "layer-pending-units",
    states: true,
    head: { words: label("MatchPendingUnits"), roles: LAYER },
  },
  // Row DT-11: the projects the company made; nobody adds one here, so it has no main button.
  { path: "/settings/pending-projects", name: "pending-projects", cards: true },
  { path: "/settings/templates", name: "layer-templates" },
];

export const WIDTHS = [1024, 1440] as const;
export const DISPLAY = GRID_COPY.sheet.display;

export function assertGrids(measured: number): void {
  if (measured !== GRID_LIST.length)
    throw new Error(`measured ${measured} of ${GRID_LIST.length} grids`);
}

const HEIGHT: Record<number, number> = { 360: 800, 414: 896, 1024: 768, 1440: 900 };

/** Opens an address at a width and waits for the region to hold one layout with a row in it. */
export async function openGrid(page: Page, path: string, width: number): Promise<void> {
  // A window in full screen takes no size: leave it first.
  await page.evaluate(() => (document.fullscreenElement ? document.exitFullscreen() : undefined));
  await page.waitForFunction(() => document.fullscreenElement === null);
  await page.setViewportSize({ width, height: HEIGHT[width]! });
  await page.goto(path);
  await regionReady(page);
  await page
    .locator('[data-slot="phone-card"]:visible, [data-slot="data-region"] tr[data-row-id]:visible')
    .first()
    .waitFor({ timeout: 20_000 })
    .catch(() => {
      throw new Error(`${path}: no row to measure`);
    });
  await pageReady(page);
}

export interface ToolRead {
  /** `view` for any button of the saved views, `data-slot` for the toolbar's own, «words» for anything else. */
  key: string;
  words: string;
  name: string;
  left: number;
  right: number;
  top: number;
}
export interface LineRead {
  left: number;
  right: number;
  tools: ToolRead[];
}

/** The buttons of the grid's toolbar a person sees, left to right, with the words drawn in each. */
export function readLine(page: Page): Promise<LineRead> {
  return page.evaluate(() => {
    const bar = [...document.querySelectorAll<HTMLElement>('[data-slot="region-toolbar"]')].find(
      (el) => el.checkVisibility(),
    );
    if (!bar) return { left: 0, right: 0, tools: [] };
    /** Words kept for a screen reader only stand in a box of one pixel: read by what is drawn, not by a class. */
    const drawn = (el: Element) => {
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let words = "";
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const box = n.parentElement!.getBoundingClientRect();
        if (box.width > 1 && box.height > 1 && n.parentElement!.checkVisibility())
          words += n.textContent;
      }
      return words.trim();
    };
    const own = ["status-menu", "display-menu", "full-screen-toggle"];
    const tools = [
      ...bar.querySelectorAll<HTMLElement>(':is(button, a[href]):not([data-slot="type-scope"] *)'),
    ]
      .filter((el) => el.checkVisibility() && el.getBoundingClientRect().width > 0)
      .map((el) => {
        const box = el.getBoundingClientRect();
        const slot = el.dataset["slot"] ?? "";
        const name = (el.getAttribute("aria-label") ?? el.textContent ?? "").trim();
        return {
          key: own.includes(slot) ? slot : /^(views-|save-view)/.test(slot) ? "view" : `«${name}»`,
          words: drawn(el),
          name,
          left: box.left,
          right: box.right,
          top: box.top,
        };
      })
      .sort((a, b) => a.left - b.left);
    const { left, right } = bar.getBoundingClientRect();
    return { left, right, tools };
  });
}

const px = (n: number) => String(Math.round(n * 10) / 10);
/** Left to right, the saved views counted once however many buttons they have. */
export const orderOf = (line: LineRead): string[] =>
  line.tools.map((t) => t.key).filter((key, i, all) => key !== "view" || all[i - 1] !== "view");
export const displayOf = (line: LineRead): ToolRead | undefined =>
  line.tools.find((t) => t.key === "display-menu");

/** AC-1 for one grid: one line, the one order, at the right side, the words that must show. */
export function lineProblems(
  grid: Pick<Grid, "path" | "name" | "states">,
  line: LineRead,
  width: number,
  opts: { head?: string; phone?: boolean; beside?: boolean; full?: boolean } = {},
): string[] {
  const { path } = grid;
  const display = displayOf(line);
  if (!display) return [`${path}: no «${DISPLAY}»`];
  const out: string[] = [];
  const inventory = grid.name === "inventory";
  const want = [
    ...(grid.states ? ["status-menu"] : []),
    ...(opts.head ? [`«${opts.head}»`] : []),
    ...(inventory ? ["view"] : []),
    "display-menu",
    ...(opts.phone ? [] : ["full-screen-toggle"]),
  ];
  if (orderOf(line).join() !== want.join())
    out.push(`${path}: order is ${orderOf(line).join(", ")}, wanted ${want.join(", ")}`);
  const group = line.tools.find((t) => t.key === "view") ?? display;
  if (group.left < (line.left + line.right) / 2) out.push(`${path}: «${DISPLAY}» is on the left`);
  const tops = line.tools.map((t) => t.top);
  if (Math.max(...tops) - Math.min(...tops) > 2)
    out.push(`${path}: the tools stand on ${new Set(tops.map(Math.round)).size} lines`);
  const gap = line.right - line.tools.at(-1)!.right;
  if (Math.abs(gap) > 1) out.push(`${path}: the last button is ${px(gap)} px from the edge`);
  // Full screen has the whole window for the toolbar, so «Bảng hàng» keeps the words there at 1024 too.
  const iconOnly = opts.beside === true || (inventory && width === 1024 && !opts.full);
  if (iconOnly && display.words !== "")
    out.push(`${path}: display button shows words at ${width}, wanted its icon`);
  if (!iconOnly && display.words !== DISPLAY)
    out.push(`${path}: display button has no words at ${width}`);
  if (display.name !== DISPLAY) out.push("display button has no name");
  return out;
}

/** AC-1 across the grids: «Hiển thị» stands as far from the right side on every one. */
export function sameEdge(lines: ReadonlyMap<string, LineRead>): string[] {
  const sits = [...lines].map(
    ([path, line]) => [path, line.right - (displayOf(line)?.right ?? NaN)] as const,
  );
  const sorted = sits.map(([, gap]) => gap).sort((a, b) => a - b);
  const usual = sorted[Math.floor(sorted.length / 2)]!;
  return sits
    .filter(([, gap]) => !(Math.abs(gap - usual) <= 1))
    .map(([path, gap]) => `${path}: display sits ${px(gap)} px from the edge, others ${px(usual)}`);
}

/** Every button or link on the page a person sees that carries these words, wherever it stands. */
export const buttonsNamed = (page: Page, words: string) =>
  page
    .locator("button, a[href]")
    .filter({ hasText: new RegExp(`^${words}$`) })
    .filter({ visible: true });

/** AC-6: in full screen the screen's main button stands once on the page, on the toolbar, before the way it is shown. */
export async function fullScreenProblems(page: Page, grid: Grid, width: number): Promise<string[]> {
  const words = grid.head!.words;
  const count = await buttonsNamed(page, words).count();
  if (count === 0) return [`${grid.path}: no head action in full screen`];
  if (count > 1) return ["two head actions in full screen"];
  return lineProblems(grid, await readLine(page), width, { head: words, full: true });
}

/** Presses «Toàn màn hình» and waits for the region to fill the screen. */
export async function enterFullScreen(page: Page): Promise<void> {
  await page.locator('[data-slot="full-screen-toggle"]').filter({ visible: true }).click();
  await page.locator('[data-slot="data-region"][data-full-screen]').waitFor();
}
