// Row IA-3 — the inventory's second column lists places only, the status chips stand above the grid, the saved views
// move to a toolbar button, and the fold handle works like the Verve template
// (_acceptance/cot-thu-hai-chi-noi-chon/evals.yaml). Sample company, no database. Each measuring check has a twin that
// feeds it a wrong reading and must fail with the pinned message, so a check that never runs cannot pass silently.
import { type Page } from "@playwright/test";

import { expect, test } from "../../tools/e2e_templates/fixture";

type Box = { x: number; y: number; width: number; height: number };

const EDGE = '[data-slot="app-shell-second-column-edge"]';
const COLUMN = '[data-slot="app-shell-second-column"]';
const FOLD = '[data-slot="second-column-rail"]';
const FRAME = '[data-slot="second-column-rail-frame"]';

/** How far from the fold, along the edge, the press of AC-8 lands. */
const AWAY_FROM_FOLD_PX = 150;

async function box(page: Page, selector: string): Promise<Box> {
  const found = await page.locator(selector).first().boundingBox();
  if (!found) throw new Error(`${selector} not drawn`);
  return found;
}

/** AC-8, L1: a press on the lit edge, away from the fold, folds the column. */
function assertEdgeFolds(point: { x: number; y: number }, stateAfter: string | null): void {
  if (stateAfter !== "closed")
    throw new Error(
      `second column edge lit at (${Math.round(point.x)}, ${Math.round(point.y)}) but a click there did not fold (data-state ${stateAfter})`,
    );
}

/** AC-8, L2: the frame the hover draws around the fold is the fold's own box, within 1 px on every side. */
function assertFrameOnButton(frame: Box, button: Box): void {
  const off = Math.max(
    Math.abs(frame.x - button.x),
    Math.abs(frame.y - button.y),
    Math.abs(frame.x + frame.width - (button.x + button.width)),
    Math.abs(frame.y + frame.height - (button.y + button.height)),
  );
  if (off > 1)
    throw new Error(
      `fold hover frame ${frame.width}×${frame.height} at y ${frame.y} sits off the button ${button.width}×${button.height} at y ${button.y}`,
    );
}

test.describe("IA-3 on a computer", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "1024 and 1440 only");

  test.beforeEach(async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/inventory");
    await expect(page.locator(COLUMN)).toHaveAttribute("data-state", "open");
  });

  test("AC-8 · a press on the lit edge away from the fold folds the column (L1)", async ({
    page,
  }) => {
    const edge = await box(page, EDGE);
    const fold = await box(page, FOLD);
    const foldMiddle = fold.y + fold.height / 2;
    const point = {
      x: edge.x + edge.width - 1,
      y:
        foldMiddle - AWAY_FROM_FOLD_PX > edge.y + 8
          ? foldMiddle - AWAY_FROM_FOLD_PX
          : foldMiddle + AWAY_FROM_FOLD_PX,
    };
    expect(Math.abs(point.y - foldMiddle)).toBeGreaterThanOrEqual(100);
    await page.mouse.move(point.x, point.y);
    await page.mouse.down();
    await page.mouse.up();
    // The column folds on the press itself; a fold that never comes leaves it open.
    await page.waitForTimeout(300);
    assertEdgeFolds(point, await page.locator(COLUMN).getAttribute("data-state"));
  });

  test("AC-8 · the hover frame of the fold is the fold's own box (L2)", async ({ page }) => {
    await page.locator(FOLD).hover();
    await page.waitForTimeout(200);
    assertFrameOnButton(await box(page, FRAME), await box(page, FOLD));
  });

  test("AC-8 · the edge check fails when the press leaves the column open", async () => {
    expect(() => assertEdgeFolds({ x: 300, y: 200 }, "open")).toThrow(
      "but a click there did not fold",
    );
    expect(() => assertEdgeFolds({ x: 300, y: 200 }, "closed")).not.toThrow();
  });

  test("AC-8 · the frame check fails on a frame taller than the button", async () => {
    const button = { x: 290, y: 370, width: 28, height: 28 };
    expect(() => assertFrameOnButton({ ...button, y: 366.5, height: 31.5 }, button)).toThrow(
      "off the button",
    );
    expect(() => assertFrameOnButton(button, button)).not.toThrow();
  });
});
