// The pencil's hint (VP11-2 chuan-hoa-he-design-2, AC-10): rest the mouse on a cell and read what a person sees — the
// pencil, the hint shown beside it and how far the two are apart. Shared by the inventory grid
// (tests/e2e/chuan-hoa-goi-y-but-chi.spec.ts) and the company layer (tests/e2e-db/chuan-hoa-tuy-chinh.spec.ts), so both
// screens are measured and judged the same way.
import type { Locator, Page } from "@playwright/test";

/** What the page showed after the mouse rested on a cell. */
export type Hint = {
  /** The pencil is drawn and visible. */
  pencil: boolean;
  /** The text of the visible hint, or null when none showed. */
  tooltip: string | null;
  /** Distance between the hint's box and the pencil's box, in px; null when either is missing. */
  gap: number | null;
};

/** The words of the hint (src/components/candidate/grid-copy.ts, GRID_COPY.editHint). */
export const EDIT_HINT = "Bấm Enter để đổi ô này";

/** The cell's kind for AC-10: one the session may edit, a locked one, one of a role that may not edit. */
export type HintCase = "editable" | "locked" | "no-role";

const TOOLTIP = '[data-slot="tooltip-content"]';

/** Rests the mouse in the middle of the cell, waits past the hint delay, and reads the pencil and the hint. */
export async function hintOf(page: Page, cell: Locator, waitMs = 1_000): Promise<Hint> {
  // Start from nowhere, so a hint left open by the cell before cannot be read as this one's.
  await page.mouse.move(0, 0);
  await page
    .waitForFunction(
      (sel) => ![...document.querySelectorAll(sel)].some((e) => e.checkVisibility()),
      TOOLTIP,
      { timeout: 2_000 },
    )
    .catch(() => {});
  await cell.hover();
  // The hint opens after the delay of the kit's provider; wait for it, then for its entrance to settle.
  await page
    .waitForFunction(
      (sel) => [...document.querySelectorAll(sel)].some((e) => e.checkVisibility()),
      TOOLTIP,
      { timeout: waitMs },
    )
    .catch(() => {});
  await page.waitForTimeout(300);
  return cell.evaluate((td, sel) => {
    const p = td.querySelector<HTMLElement>('[data-slot="cell-pencil"]');
    const a = p?.getBoundingClientRect();
    const pencil = !!p && !!a && Number(getComputedStyle(p).opacity) > 0.9 && a.width > 0;
    const tip = [...document.querySelectorAll<HTMLElement>(sel)].find(
      (e) => e.checkVisibility() && Number(getComputedStyle(e).opacity) > 0.9,
    );
    const b = tip?.getBoundingClientRect();
    const gap =
      pencil && a && b
        ? Math.hypot(
            Math.max(0, b.left - a.right, a.left - b.right),
            Math.max(0, b.top - a.bottom, a.top - b.bottom),
          )
        : null;
    return { pencil, tooltip: tip ? (tip.textContent ?? "").trim() : null, gap };
  }, TOOLTIP);
}

/**
 * AC-10's verdict on one cell. An editable cell shows the pencil and, beside it (≤ 16 px), the hint in its words; a
 * locked cell and a cell of a role that may not edit show neither. Throws the pinned message of the broken rule.
 */
export function checkHint(
  want: HintCase,
  got: Hint,
  screen: "inventory" | "company layer",
  where = "",
): void {
  if (want === "editable") {
    if (!got.pencil || got.tooltip === null)
      throw new Error(`no visible hint after hover (${screen})${where ? `: ${where}` : ""}`);
    if (got.tooltip !== EDIT_HINT)
      throw new Error(`hint reads «${got.tooltip}», want «${EDIT_HINT}» (${screen})`);
    if (got.gap === null || got.gap > 16)
      throw new Error(`hint ${got.gap ?? "?"} px from the pencil, want ≤ 16 (${screen})`);
    return;
  }
  const shown = got.pencil || got.tooltip !== null;
  if (want === "locked" && shown) throw new Error("hint shown on a locked cell");
  if (want === "no-role" && shown) throw new Error("hint shown to a role that cannot edit");
}
