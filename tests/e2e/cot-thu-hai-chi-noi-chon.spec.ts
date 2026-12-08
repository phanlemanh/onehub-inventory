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
const TARGET = '[data-slot="second-column-rail-target"]';
const SEPARATOR = '[data-slot="second-column-edge-hover"]';
const CONTENT = '[data-slot="app-shell-content"]';

/** The hint must show within this long of the pointer or the focus reaching the fold (AC-6). */
const HINT_WITHIN_MS = 150;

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

/** AC-6 (a): the fold's target is 28 × 48 on the column's edge, its middle the column's middle (±2 px). */
function assertFoldOnMiddle(target: Box, edge: Box, column: Box): void {
  if (Math.abs(target.width - 28) > 1 || Math.abs(target.height - 48) > 1)
    throw new Error(`fold hit area ${target.width}×${target.height}, expected 28×48`);
  const edgeX = edge.x + edge.width;
  if (Math.abs(target.x + target.width / 2 - edgeX) > 2)
    throw new Error(
      `fold centre ${target.x + target.width / 2} is off the column edge at x ${edgeX}`,
    );
  const centre = target.y + target.height / 2;
  const middle = column.y + column.height / 2;
  if (Math.abs(centre - middle) > 2)
    throw new Error(
      `fold centre ${Math.round(centre)} is ${Math.round(Math.abs(centre - middle))} px off the column centre`,
    );
}

/** AC-6 (b): the hint is a tooltip seen within 150 ms of the pointer reaching the fold, and the fold has no title. */
function assertHintAtOnce(seenAfterMs: number | null, title: string | null): void {
  if (seenAfterMs === null || seenAfterMs > HINT_WITHIN_MS || title !== null)
    throw new Error(`no tooltip within ${HINT_WITHIN_MS} ms`);
}

type HintClock = { enter?: number; seen?: number };

/** Stamps, in the page, when the pointer enters the fold and when a tooltip first shows: no test round trip in between. */
async function startHintClock(page: Page): Promise<void> {
  await page.evaluate(() => {
    const clock: HintClock = {};
    (window as Window & { hintClock?: HintClock }).hintClock = clock;
    document
      .querySelector('[data-slot="second-column-rail"]')!
      .addEventListener("pointerenter", () => (clock.enter ??= performance.now()));
    new MutationObserver(() => {
      if (clock.seen === undefined && document.querySelector('[role="tooltip"]'))
        clock.seen = performance.now();
    }).observe(document.body, { childList: true, subtree: true, attributes: true });
  });
}

async function hintDelay(page: Page): Promise<number | null> {
  const clock = await page.evaluate(
    () => (window as Window & { hintClock?: HintClock }).hintClock ?? {},
  );
  return clock.enter === undefined || clock.seen === undefined ? null : clock.seen - clock.enter;
}

/** AC-7: the column's width after a change is the wanted width kept inside 192–320 px (±2 px). */
function assertWidth(width: number, wanted: number): void {
  const clamped = Math.min(320, Math.max(192, wanted));
  if (Math.abs(width - clamped) > 2)
    throw new Error(`second column ${width} px wide, wanted ${clamped} px`);
}

async function columnWidth(page: Page): Promise<number> {
  return page.locator(COLUMN).evaluate((e) => e.getBoundingClientRect().width);
}

async function dragEdge(page: Page, dx: number): Promise<void> {
  const edge = await box(page, EDGE);
  const x = edge.x + edge.width - 1;
  const y = edge.y + 60;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y, { steps: 4 });
  await page.mouse.move(x + dx, y, { steps: 4 });
  await page.mouse.up();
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

  test("AC-6 · fold handle like Verve", async ({ page }) => {
    await test.step("(a) a 28 × 48 target on the edge, at the column's middle", async () => {
      assertFoldOnMiddle(await box(page, TARGET), await box(page, EDGE), await box(page, COLUMN));
    });
    await test.step("(b) the hint shows within 150 ms of the pointer, and the fold has no title", async () => {
      await startHintClock(page);
      await page.locator(FOLD).hover();
      await expect(page.getByRole("tooltip")).toHaveText("Gập cột thứ hai");
      assertHintAtOnce(await hintDelay(page), await page.locator(FOLD).getAttribute("title"));
    });
    await test.step("(c) a press folds: the column goes to 0 and the screen takes its width; the keys bring the other hint", async () => {
      const width = await columnWidth(page);
      const before = (await box(page, CONTENT)).width;
      await page.locator(TARGET).click({ position: { x: 14, y: 4 } });
      await expect(page.locator(COLUMN)).toHaveAttribute("data-state", "closed");
      expect(await columnWidth(page)).toBe(0);
      expect(Math.abs((await box(page, CONTENT)).width - before - width)).toBeLessThanOrEqual(2);
      await page.mouse.move(600, 600);
      // The hint follows the keyboard's focus, not a script's: leave the fold and come back with the keys.
      await page.locator(FOLD).focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(page.getByRole("tooltip")).toHaveText("Mở cột thứ hai", {
        timeout: HINT_WITHIN_MS,
      });
    });
    await test.step("(d) a reload keeps it folded", async () => {
      await page.reload();
      await expect(page.locator(COLUMN)).toHaveAttribute("data-state", "closed");
    });
    await test.step("(e) a press opens it again", async () => {
      await page.locator(FOLD).click();
      await expect(page.locator(COLUMN)).toHaveAttribute("data-state", "open");
    });
  });

  test("AC-7 · dragging the edge changes the width within 192–320 px, the arrows too, a reload keeps it", async ({
    page,
  }) => {
    const start = await columnWidth(page);
    assertWidth(start, 224);
    await dragEdge(page, 60);
    assertWidth(await columnWidth(page), start + 60);
    await dragEdge(page, 400);
    assertWidth(await columnWidth(page), 320);
    await dragEdge(page, -400);
    assertWidth(await columnWidth(page), 192);
    await page.locator(SEPARATOR).focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    assertWidth(await columnWidth(page), 224);
    await expect(page.locator(COLUMN)).toHaveAttribute("data-state", "open");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, "the page runs wider than the window").toBeLessThanOrEqual(0);
    await page.reload();
    assertWidth(await columnWidth(page), 224);
    await dragEdge(page, 48);
    await page.reload();
    assertWidth(await columnWidth(page), 272);
  });

  test("AC-6 · the fold checks fail on a short target, a target off the middle and a late hint", async () => {
    const edge = { x: 0, y: 56, width: 297, height: 836 };
    const column = { x: 0, y: 56, width: 296, height: 836 };
    const good = { x: 283, y: 450, width: 28, height: 48 };
    expect(() => assertFoldOnMiddle(good, edge, column)).not.toThrow();
    expect(() => assertFoldOnMiddle({ ...good, height: 28, y: 460 }, edge, column)).toThrow(
      "fold hit area 28×28, expected 28×48",
    );
    expect(() => assertFoldOnMiddle({ ...good, y: 300 }, edge, column)).toThrow(
      "fold centre 324 is 150 px off the column centre",
    );
    expect(() => assertHintAtOnce(40, null)).not.toThrow();
    expect(() => assertHintAtOnce(700, null)).toThrow("no tooltip within 150 ms");
    expect(() => assertHintAtOnce(40, "Gập cột thứ hai")).toThrow("no tooltip within 150 ms");
  });

  test("AC-7 · the width check fails on a width past the bounds", async () => {
    expect(() => assertWidth(360, 400)).toThrow("wanted 320 px");
    expect(() => assertWidth(150, 100)).toThrow("wanted 192 px");
    expect(() => assertWidth(320, 400)).not.toThrow();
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
