// What the unit code's link takes of its cell (row BH-6, AC-8): read by ma-can-khong-cat.spec.ts in both suites.
import type { Page } from "@playwright/test";

export interface CodeCell {
  code: string;
  /** Width the code has, and width its letters need. */
  box: number;
  text: number;
  /** Where the letters start, from the cell's edge; where the cell's own padding ends; the next left-hand text cell. */
  start: number;
  edge: number;
  nextStart: number | null;
  /** Room between the link and the nearest edge that cuts it, left and right. */
  ringLeft: number;
  ringRight: number;
  /** Width a press on the code's line answers, and the width it answered with the button's own side padding. */
  hit: number;
  hitBefore: number;
  /** Whether a press before the letters, or in the cell after this one, answers as the link: it must not. */
  spills: boolean;
}

/** The side padding of a small button of the kit, which the link had until this row. */
const BUTTON_PADDING = 10;
/** The focus ring of the kit's button. */
const RING = 3;
/** Half a pixel of rounding, as the browser lays letters out on fractions. */
const SLACK = 0.5;

/** The side padding back on the link, as it was: the red twin of both checks. No transition, or it is read half way. */
export const OLD_PADDING =
  '[data-slot="record-code"] { padding-inline: 10px !important; transition: none !important; }';

/** Every code link drawn in view, measured where it stands. */
export const codeCells = (page: Page): Promise<CodeCell[]> =>
  page.evaluate((padding) => {
    const widthOf = (el: Element) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect();
    };
    const textOf = (td: Element | null) => {
      const el = td?.querySelector('[data-slot="truncated-text"]') ?? null;
      return el?.textContent?.trim() ? el : null;
    };
    const out: CodeCell[] = [];
    for (const link of document.querySelectorAll<HTMLElement>('[data-slot="record-code"]')) {
      const td = link.closest("td")!;
      const cell = td.getBoundingClientRect();
      const line = link.getBoundingClientRect();
      const letters = textOf(td);
      if (!letters || line.width === 0 || line.top < 0 || line.bottom > innerHeight) continue;
      const style = getComputedStyle(td);
      const inner =
        cell.width - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight);
      const need = widthOf(letters);
      let [left, right] = [cell.left, cell.right];
      for (let el = link.parentElement; el && el !== td; el = el.parentElement)
        if (getComputedStyle(el).overflowX !== "visible") {
          const cut = el.getBoundingClientRect();
          [left, right] = [Math.max(left, cut.left), Math.min(right, cut.right)];
        }
      const middle = line.top + line.height / 2;
      // A row behind the grid's foot or past its scroll box is drawn, but nothing on it can be pressed or read.
      if (!td.contains(document.elementFromPoint(need.left + 2, middle))) continue;
      let hit = 0;
      for (let x = Math.ceil(cell.left); x < cell.right; x += 1)
        if (document.elementFromPoint(x, middle)?.closest('[data-slot="record-code"]') === link)
          hit += 1;
      let next = td.nextElementSibling;
      while (next && (!textOf(next) || getComputedStyle(next).textAlign === "right"))
        next = next.nextElementSibling;
      const beside = textOf(next);
      out.push({
        code: letters.textContent!.trim(),
        box: letters.getBoundingClientRect().width,
        text: need.width,
        start: need.left - cell.left,
        edge: Number.parseFloat(style.paddingLeft),
        // A value drawn as a badge starts where its box starts: the letters inside have the badge's own padding (row ZL-8).
        nextStart:
          beside && next
            ? (beside.closest('[data-slot="badge"]')?.getBoundingClientRect() ?? widthOf(beside))
                .left - next.getBoundingClientRect().left
            : null,
        ringLeft: line.left - left,
        ringRight: right - line.right,
        hit,
        hitBefore: Math.min(need.width + 2 * padding, inner),
        spills: [cell.left + 3, cell.right + 2].some(
          (x) =>
            document.elementFromPoint(x, middle)?.closest('[data-slot="record-code"]') === link,
        ),
      });
    }
    return out;
  }, BUTTON_PADDING);

/** AC-8: no code of the grid is cut. Throws with the first code that is. */
export function checkNotCut(cells: readonly CodeCell[]): void {
  if (cells.length === 0) throw new Error("no unit code drawn");
  const cut = cells.find((c) => c.text > c.box + SLACK);
  if (cut)
    throw new Error(
      `unit code ${cut.code} is cut: ${cut.box.toFixed(1)} px for ${cut.text.toFixed(1)} px of letters`,
    );
}

/** The code starts on the cell's edge, as the next text cell's words do, its ring is drawn whole, and it answers no narrower a press. */
export function checkStands(cells: readonly CodeCell[]): void {
  if (cells.length === 0) throw new Error("no unit code drawn");
  for (const c of cells) {
    for (const [where, want] of [
      ["the cell's edge", c.edge],
      ["the next cell", c.nextStart ?? c.edge],
    ] as const)
      if (Math.abs(c.start - want) > SLACK)
        throw new Error(
          `unit code ${c.code} starts ${c.start.toFixed(1)} px into its cell, ${where} is at ${want.toFixed(1)} px`,
        );
    if (c.ringLeft < RING || c.ringRight < RING)
      throw new Error(`focus ring of ${c.code} is cut: ${c.ringLeft}/${c.ringRight} px beside it`);
    if (c.spills) throw new Error(`the link of ${c.code} answers a press outside its words`);
    if (c.hit < Math.floor(c.hitBefore) - 1)
      throw new Error(`press area of ${c.code} is ${c.hit} px, was ${c.hitBefore.toFixed(1)} px`);
  }
}

/** A phone card that cuts its unit code: the letters against the box, and the box against the card. */
export const cardCodesCut = (page: Page): Promise<{ seen: number; cut: string[] }> =>
  page.evaluate(() => {
    const codes = [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="phone-card"] [data-slot="listing-card-unit"]',
      ),
    ];
    const cut = codes.flatMap((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const letters = range.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      const card = el.closest('[data-slot="phone-card"]')!.getBoundingClientRect();
      return letters.right > box.right + 0.5 || letters.right > card.right + 0.5
        ? [`unit code ${el.textContent} is cut on its card`]
        : [];
    });
    return { seen: codes.length, cut };
  });
