// Row BH-4 (bang-hang-mot-dong-cong-cu): the steps a browser test takes on Bảng hàng's one-line toolbar, shared by the
// row's own tests and the older tests it reworded (AC-10). The status chips became one button with a list, and the
// buttons «Nhóm theo …» and «Cột» became the ticks of one menu, «Hiển thị», that stays open between ticks.
import { expect, type Locator, type Page } from "@playwright/test";

import { GRID_COPY } from "../../src/components/candidate/grid-copy";

/** The visible status button (on a phone it stands where the strip stood). */
export function statusButton(page: Page | Locator): Locator {
  return page.locator('[data-slot="status-menu"]').filter({ visible: true }).first();
}

/** The open status list's lines. */
export function statusLines(page: Page): Locator {
  return page.getByRole("menuitemradio");
}

/** One line of the open status list, by its words (the count stands apart in the line). */
export function statusLine(page: Page, words: string): Locator {
  return statusLines(page).filter({
    has: page.locator(".flex-1", { hasText: new RegExp(`^${escape(words)}$`) }),
  });
}

/**
 * Whether the menu holding lines of this role stands open: a menu still shutting (Base UI marks it `data-closed` after
 * Escape or a pick) is waited out and counts as shut, so the next step opens it again instead of pressing a line that is
 * going away. The page is read once. Two questions («is a line visible», then «is a menu shutting») let the menu leave
 * between them: it then read as open, nobody opened it, and the next press waited for a line that never came.
 */
async function standsOpen(
  page: Page,
  role: "menuitemradio" | "menuitemcheckbox",
): Promise<boolean> {
  const state = await page.locator('[role="menu"]').evaluateAll((menus, role) => {
    const holding = menus.filter((menu) => menu.querySelector(`[role="${role}"]`) !== null);
    if (holding.length === 0) return "shut";
    return holding.some((menu) => !menu.hasAttribute("data-closed")) ? "open" : "shutting";
  }, role);
  if (state === "shutting") await page.getByRole(role).first().waitFor({ state: "hidden" });
  return state === "open";
}

/** Opens the status list when it is shut. */
export async function openStatusList(page: Page): Promise<void> {
  if (await standsOpen(page, "menuitemradio")) return;
  await statusButton(page).click();
  await statusLines(page).first().waitFor();
}

/**
 * Opens the status list with a key from the focused status button. The list shows first and moves the keys to its
 * first line a frame later: an arrow pressed before then lands on the button. Wait for the first line to hold the keys.
 */
export async function openStatusListByKey(page: Page, key: "Enter" | "Space"): Promise<void> {
  await page.keyboard.press(key);
  await statusLines(page).first().waitFor();
  await expect(statusLines(page).first()).toBeFocused();
}

/** Picks a status, or «Mọi trạng thái», by its words, from the status button. */
export async function pickStatus(page: Page, words: string): Promise<void> {
  await openStatusList(page);
  await statusLine(page, words).click();
  await statusLines(page).first().waitFor({ state: "hidden" });
}

/**
 * What the status button lights, as its `data-lit`: a status code, "all" with no status filter, "several" with several
 * statuses ticked in the column filter.
 */
export async function litStatus(page: Page): Promise<string | null> {
  return statusButton(page).getAttribute("data-lit");
}

/** The visible «Hiển thị» button. */
export function displayButton(page: Page | Locator): Locator {
  return page.locator('[data-slot="display-menu"]').filter({ visible: true }).first();
}

/** Opens «Hiển thị» when it is shut. */
export async function openDisplay(page: Page): Promise<void> {
  if (await standsOpen(page, "menuitemcheckbox")) return;
  await displayButton(page).click();
  await page.getByRole("menuitemcheckbox").first().waitFor();
}

/** Ticks one line of «Hiển thị» (a column's header, or «Nhóm theo …»); the menu stays open. */
export async function tickDisplay(page: Page, name: string | RegExp): Promise<void> {
  await openDisplay(page);
  await page
    .getByRole("menuitemcheckbox", typeof name === "string" ? { name, exact: true } : { name })
    .click();
}

/** Ticks «Nhóm theo …» in «Hiển thị», then shuts the menu. */
export async function toggleGrouping(page: Page): Promise<void> {
  // On a phone the grouping keeps its own button (the phone's toolbar row is unchanged, design.md item 6).
  if ((await displayButton(page).count()) === 0) {
    await page.getByRole("button", { name: GROUP_TICK }).filter({ visible: true }).first().click();
    return;
  }
  await tickDisplay(page, GROUP_TICK);
  await page.keyboard.press("Escape");
}

/** Whether the grid is grouped, read from the tick of «Hiển thị» (the menu is shut again after). */
export async function groupingOn(page: Page): Promise<boolean> {
  await openDisplay(page);
  const on =
    (await page
      .getByRole("menuitemcheckbox", { name: GROUP_TICK })
      .getAttribute("aria-checked")) === "true";
  await page.keyboard.press("Escape");
  return on;
}

/** The grouping tick's words: «Nhóm theo <cột>». */
export const GROUP_TICK = new RegExp(`^${escape(GRID_COPY.sheet.groupBy(""))}`);

/** «Hiển thị»: the menu's name and the button's accessible name. */
export const DISPLAY = GRID_COPY.sheet.display;

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
