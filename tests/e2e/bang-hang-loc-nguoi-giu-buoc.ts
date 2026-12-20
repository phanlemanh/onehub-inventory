// Row BH-6 (bang-hang-loc-nguoi-giu): the steps a browser test takes on Bảng hàng's keeper column, shared by the sample
// company's spec (tests/e2e/bang-hang-loc-nguoi-giu.spec.ts) and the lane's Postgres spec (tests/e2e-db/, same name).
// The column is found by its field, never by its place among the others: where it stands is the grid's business
// (src/modules/listings/ui/inventory-rows.ts), so moving it changes nothing here.
import { expect, type Locator, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { KEEPER_FIELD, NOBODY_KEY } from "../../src/modules/listings/ui/inventory-rows";
import { closePhoneSheet, isPhone, phoneFilterBox, phoneFilterSheet } from "./phone-list";

/** The column's header and the word of a unit nobody keeps, from the label table. */
export const KEEPER_WORD = label("ListAgent");
export const NOBODY_WORD = label("NoListAgent");
const CARD_PREFIX = `${KEEPER_WORD} · `;

/** The texts of these elements that are cut short or run past their own box; empty when every word shows. */
export async function cutWords(texts: Locator): Promise<string[]> {
  return texts.evaluateAll((els) =>
    els.flatMap((el) =>
      [el, ...el.querySelectorAll("*")]
        .filter((n) =>
          [...n.childNodes].some(
            (c) => c.nodeType === Node.TEXT_NODE && (c.textContent ?? "").trim() !== "",
          ),
        )
        // A line for screen readers is one pixel wide on purpose.
        .filter((n) => n.checkVisibility() && !n.closest(".sr-only"))
        .filter(
          (n) => n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).display !== "inline",
        )
        .map((n) => `«${(n.textContent ?? "").trim()}» ${n.scrollWidth} trong ${n.clientWidth}px`),
    ),
  );
}

/** One unit as the list draws it: its id, the code it shows and what its keeper cell (or card line) reads. */
export interface DrawnUnit {
  id: string;
  code: string;
  keeper: string;
}

const region = (page: Page): Locator =>
  page.locator('[data-slot="data-region"]').filter({ visible: true });
export const keeperHeader = (page: Page): Locator =>
  region(page).locator(`th[data-col-id="${KEEPER_FIELD}"]`).first();
/** The keeper cells drawn now on the table, or the keeper lines of the cards on a phone. */
export const keeperTexts = (page: Page): Locator =>
  isPhone(page)
    ? region(page).locator('[data-slot="phone-card"] [data-slot="listing-card-keeper"]')
    : region(page).locator(
        `tbody tr[data-row-id] td[data-col-id="${KEEPER_FIELD}"] [data-slot="typed-cell"]`,
      );

/** Every unit the list draws now, read off the table's rows or, on a phone, off the cards. */
export async function drawnUnits(page: Page): Promise<DrawnUnit[]> {
  if (isPhone(page)) {
    const cards = await region(page)
      .locator('[data-slot="phone-card"]')
      .evaluateAll((els) =>
        els.map((el) => ({
          id: el.getAttribute("data-row-id") ?? "",
          code: (el.querySelector('[data-slot="listing-card-unit"]')?.textContent ?? "").trim(),
          keeper: (el.querySelector('[data-slot="listing-card-keeper"]')?.textContent ?? "").trim(),
        })),
      );
    return cards.map((c) => {
      if (!c.keeper.startsWith(CARD_PREFIX))
        throw new Error(`thẻ căn ${c.code}: dòng người giữ đọc «${c.keeper}»`);
      return { ...c, keeper: c.keeper.slice(CARD_PREFIX.length) };
    });
  }
  return region(page)
    .locator("tbody tr[data-row-id]")
    .evaluateAll((rows, field) => {
      // A locked cell also carries its reason for screen readers, so the value is read off its own element.
      const value = (cell: Element | null) =>
        (
          (cell?.querySelector('[data-slot="truncated-text"]') ?? cell)?.textContent ??
          "(không có ô)"
        ).trim();
      return rows.map((tr) => ({
        id: tr.getAttribute("data-row-id") ?? "",
        code: (tr.querySelector("[data-record-open]")?.textContent ?? "").trim(),
        keeper: value(tr.querySelector(`td[data-col-id="${field}"]`)),
      }));
    }, KEEPER_FIELD);
}

const USER_KEY = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
/** Whether these words show a keeper's code: a user key, or the key of «nobody keeps it». */
export const showsCode = (words: string): boolean =>
  USER_KEY.test(words) || words.trim() === NOBODY_KEY;

/** AC-1: every drawn keeper reads a name or the nobody word, never the code the cell holds. Throws a pinned message. */
export function checkReadsNames(drawn: readonly DrawnUnit[]): void {
  if (drawn.length === 0) throw new Error("ô người giữ: không căn nào được vẽ");
  const bad = drawn.filter((u) => showsCode(u.keeper)).map((u) => `${u.code} «${u.keeper}»`);
  if (bad.length > 0) throw new Error(`ô người giữ hiện mã thay cho tên: ${bad.join(", ")}`);
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const list = (page: Page): Locator => page.locator('[data-slot="popover-content"]');

/** The button that opens the keeper filter's list: in the header from 768 px, in the open «Lọc» sheet on a phone. */
export const keeperFilterButton = (page: Page): Locator =>
  isPhone(page)
    ? phoneFilterSheet(page).locator(
        `[data-field="${KEEPER_FIELD}"] [data-slot="column-filter"] button`,
      )
    : keeperHeader(page).locator('[data-slot="column-filter"] button').first();

/** Opens the keeper filter's list of values: under the header from 768 px, in the «Lọc» sheet on a phone. */
export async function openKeeperList(page: Page): Promise<Locator> {
  if (isPhone(page)) await phoneFilterBox(page, label("Unit"));
  const trigger = keeperFilterButton(page);
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(list(page)).toBeVisible();
  return list(page);
}

/** Shuts the list of values and, on a phone, the sheet it stands in. */
export async function closeKeeperList(page: Page): Promise<void> {
  await page.keyboard.press("Escape");
  await expect(list(page)).toHaveCount(0);
  if (isPhone(page) && (await phoneFilterSheet(page).isVisible())) await closePhoneSheet(page);
}

/** Presses one value of the open list, by the words it reads, and waits until it is ticked (or unticked). */
export async function pressKeeper(page: Page, words: string, on = true): Promise<void> {
  const option = list(page).getByRole("button", { name: new RegExp(`^${escape(words)}`) });
  await option.click();
  await expect(option).toHaveAttribute("aria-pressed", String(on));
}

/** Opens the list, ticks (or unticks) one value and shuts the list. */
export async function pickKeeper(page: Page, words: string, on = true): Promise<void> {
  await openKeeperList(page);
  await pressKeeper(page, words, on);
  await closeKeeperList(page);
}

/** What the visible «Đang lọc» strip says of the keeper filter; null when it says nothing of it. */
export async function keeperChip(page: Page): Promise<string | null> {
  const chips = await page
    .locator('[data-slot="filter-strip"]')
    .filter({ visible: true })
    .locator('[data-slot="filter-chip"]')
    .evaluateAll((els) => els.map((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim()));
  return chips.find((c) => c.startsWith(`${KEEPER_WORD}: `))?.slice(KEEPER_WORD.length + 2) ?? null;
}

/** The keeper codes the page's address filters on, in its order. */
export const keepersInAddress = (page: Page): string[] =>
  new URL(page.url()).searchParams
    .getAll("filter")
    .filter((v) => v.startsWith(`${KEEPER_FIELD}:`))
    .map((v) => v.slice(KEEPER_FIELD.length + 1));
