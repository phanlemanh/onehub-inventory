// Row IA-3 — the inventory's second column lists places only, the status chips stand above the grid, the saved views
// move to a toolbar button, and the fold handle works like the Verve template
// (_acceptance/cot-thu-hai-chi-noi-chon/evals.yaml). Sample company, no database. Each measuring check has a twin that
// feeds it a wrong reading and must fail with the pinned message, so a check that never runs cannot pass silently.
// Row BH-4 (bang-hang-mot-dong-cong-cu, AC-10) drew the chips as one status button with a list: the AC-2 to AC-4 checks
// below read that button, the owner's «Gọn một nút» of 2026-12-16.
import { type Locator, type Page } from "@playwright/test";

import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { STATUS_ORDER } from "../../src/components/candidate/grid-view";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { LABELS } from "../../src/generated/labels";
import type { ListingStandardStatus } from "../../src/generated/ontology";
import { statusLabel } from "../../src/lib/format";
import { SAMPLE_SUBDIVISIONS } from "../../src/modules/catalog";
import { label } from "../../src/modules/company-config";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { openSheet } from "../../tools/e2e_templates/settle";
import {
  litStatus,
  openStatusList,
  pickStatus,
  statusButton,
  statusLine,
  statusLines,
} from "./bang-hang-mot-dong-cong-cu-buoc";
import { isPhone, phoneCards, regionHydrated, rowsShown } from "./phone-list";
import { pageReady, suaTrang, themKieu } from "./sua-trang";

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

/**
 * AC-8, L2, the positive side (owner, 2026-12-09, «Cấp» on round 4): keyboard focus does paint a ring, and every box it
 * paints is the fold's own box. A run where nothing paints cannot pass, so the frame check above is never vacuous.
 */
function assertFocusRingOnButton(painted: Box[], button: Box): void {
  if (painted.length === 0) throw new Error("keyboard focus paints no ring around the fold");
  for (const frame of painted) assertFrameOnButton(frame, button);
}

/**
 * AC-6 (a): the fold's target is 28 × 48 with its left side on the column's edge, as the Verve template stands it
 * (owner, 2026-12-09), and its middle is the column's middle (±2 px).
 */
function assertFoldOnMiddle(target: Box, edge: Box, column: Box): void {
  if (Math.abs(target.width - 28) > 1 || Math.abs(target.height - 48) > 1)
    throw new Error(`fold hit area ${target.width}×${target.height}, expected 28×48`);
  const edgeX = edge.x + edge.width;
  if (Math.abs(target.x - edgeX) > 2)
    throw new Error(`fold left side ${target.x} is off the column edge at x ${edgeX}`);
  const centre = target.y + target.height / 2;
  const middle = column.y + column.height / 2;
  if (Math.abs(centre - middle) > 2)
    throw new Error(
      `fold centre ${Math.round(centre)} is ${Math.round(Math.abs(centre - middle))} px off the column centre`,
    );
}

/** The boxes the fold's target, its frame and the fold itself paint (a fill, a shadow, a border or an outline). */
async function paintedAroundFold(page: Page): Promise<Box[]> {
  return page.evaluate(
    ([selectors]) =>
      selectors
        .map((selector) => document.querySelector<HTMLElement>(selector))
        .filter((el): el is HTMLElement => el !== null)
        .filter((el) => {
          const style = getComputedStyle(el);
          const filled = !/^rgba\(.*, 0\)$|^transparent$/.test(style.backgroundColor);
          const ringed = style.boxShadow !== "none";
          const bordered =
            parseFloat(style.borderTopWidth) > 0 && !/, 0\)$/.test(style.borderTopColor);
          const outlined = style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0;
          return filled || ringed || bordered || outlined;
        })
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.x, y: r.y, width: r.width, height: r.height };
        }),
    [[TARGET, FRAME, FOLD]] as const,
  );
}

/** E11, the Verve look: the fold paints no box at rest, and its two strokes bend into an arrow under the pointer. */
function assertDrawnLikeVerve(rest: Box[], bent: string[]): void {
  if (rest.length > 0)
    throw new Error(`fold paints ${rest.length} box(es) at rest, Verve paints none`);
  if (bent.length !== 2 || bent.some((r) => r === "none" || r === "0deg"))
    throw new Error(`fold strokes did not bend under the pointer (${bent.join(", ")})`);
}

/** Round 3, out of contract: a press on the hint leaves the column as it was. */
function assertHintKeepsColumn(state: string | null): void {
  if (state !== "open")
    throw new Error(`a press on the fold's hint folded the column (data-state ${state})`);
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
    // The open state is in the server's HTML: a pointer that arrives before React has hydrated meets no handler, and
    // the hint it should open never comes.
    await pageReady(page);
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
    // Done the Verve way the hover lights no frame at all; whatever does paint a box around the fold must be the
    // fold's own box, so the owner's frame 3.5 px off stays red.
    const button = await box(page, FOLD);
    for (const painted of await paintedAroundFold(page)) assertFrameOnButton(painted, button);
    // The positive side: focus from the keyboard lights a ring, and that ring is the fold's own box.
    await page.mouse.move(600, 600);
    await page.locator(FOLD).focus();
    expect(await page.locator(FOLD).evaluate((el) => el.matches(":focus-visible"))).toBe(true);
    assertFocusRingOnButton(await paintedAroundFold(page), await box(page, FOLD));
  });

  test("AC-6 · fold handle like Verve", async ({ page }) => {
    await test.step("(a) a 28 × 48 target on the edge, at the column's middle", async () => {
      assertFoldOnMiddle(await box(page, TARGET), await box(page, EDGE), await box(page, COLUMN));
    });
    await test.step("(a′) drawn like Verve: nothing painted at rest, the strokes bend under the pointer", async () => {
      await page.mouse.move(600, 600);
      const rest = await paintedAroundFold(page);
      const target = await box(page, TARGET);
      // The target's empty top part bends the strokes too: the whole 28 × 48 is the fold.
      await page.mouse.move(target.x + target.width / 2, target.y + 4);
      await page.waitForTimeout(200);
      const bent = await page
        .locator(`${FOLD} span[aria-hidden] > span`)
        .evaluateAll((spans) => spans.map((el) => getComputedStyle(el).rotate));
      assertDrawnLikeVerve(rest, bent);
      await page.mouse.move(600, 600);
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
      // The hint follows the keyboard's focus, not a script's: leave the fold and come back with the keys. Since BH-1 the
      // key before the fold is a place's arrow, whose own hint is still fading out (closed, not yet gone) when the
      // fold's opens: the open hint is the one read.
      await page.locator(FOLD).focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(page.getByRole("tooltip").and(page.locator("[data-open]"))).toHaveText(
        "Mở cột thứ hai",
        {
          timeout: HINT_WITHIN_MS,
        },
      );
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

  test("AC-6 · a press on the fold's hint does not fold the column (round 3, out of contract)", async ({
    page,
  }) => {
    // The hint renders through a portal, so its click bubbles to the target's handler in React: that handler must hand
    // on only a press on the target's own empty part, or reading the hint and clicking it folds the column.
    await page.locator(FOLD).hover();
    const tip = page.locator('[role="tooltip"]').filter({ visible: true }).first();
    await expect(tip).toBeVisible();
    await tip.dispatchEvent("click");
    await page.waitForTimeout(200);
    assertHintKeepsColumn(await page.locator(COLUMN).getAttribute("data-state"));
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
    const good = { x: 297, y: 450, width: 28, height: 48 };
    expect(() => assertFoldOnMiddle(good, edge, column)).not.toThrow();
    expect(() => assertFoldOnMiddle({ ...good, height: 28, y: 460 }, edge, column)).toThrow(
      "fold hit area 28×28, expected 28×48",
    );
    expect(() => assertFoldOnMiddle({ ...good, y: 300 }, edge, column)).toThrow(
      "fold centre 324 is 150 px off the column centre",
    );
    // Centred on the edge, as the fold stood before the Verve way: half of it over the column.
    expect(() => assertFoldOnMiddle({ ...good, x: 283 }, edge, column)).toThrow(
      "fold left side 283 is off the column edge at x 297",
    );
    expect(() => assertDrawnLikeVerve([], ["40deg", "-40deg"])).not.toThrow();
    expect(() =>
      assertDrawnLikeVerve([{ ...good, width: 28, height: 28 }], ["40deg", "-40deg"]),
    ).toThrow("fold paints 1 box(es) at rest, Verve paints none");
    expect(() => assertHintKeepsColumn("open")).not.toThrow();
    expect(() => assertHintKeepsColumn("closed")).toThrow(
      "a press on the fold's hint folded the column",
    );
    expect(() => assertDrawnLikeVerve([], ["none", "none"])).toThrow(
      "fold strokes did not bend under the pointer",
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
    expect(() => assertFocusRingOnButton([button], button)).not.toThrow();
    expect(() => assertFocusRingOnButton([], button)).toThrow(
      "keyboard focus paints no ring around the fold",
    );
    expect(() => assertFocusRingOnButton([{ ...button, y: button.y - 3.5 }], button)).toThrow(
      "sits off the button",
    );
  });
});

// ── AC-1 to AC-4: the column holds places only, the status chips stand above the grid ──────────────────────────────

const ALL_LISTINGS = `${FRAME_COPY.secondColumn.all} ${LABELS.Listing.pref.toLocaleLowerCase("vi")}`;
/** «Mọi trạng thái»: the status list's first line, the one that drops the status filter (row BH-4). */
const EVERY_STATUS = GRID_COPY.sheet.everyOf(label("StandardStatus"));
const STATUS_FIELD = "Listing.standardStatus";

/**
 * The column's entries on the sample company as it opens: «Tất cả hàng», then one folded line per project (row BH-1,
 * the owner's trial of 16/12: no «Tất cả» per project).
 */
const SAMPLE_PLACES: readonly string[] = [ALL_LISTINGS, ...SAMPLE_SUBDIVISIONS.map((s) => s.name)];
/** The entries with project `i` and its complex open: every project in order, the open one holding its places. */
function placesWithOpen(i: number): string[] {
  return [
    ALL_LISTINGS,
    ...SAMPLE_SUBDIVISIONS.flatMap((s, j) =>
      j !== i
        ? [s.name]
        : [s.name, ...(s.complex ? [s.complex.name] : []), ...s.buildings.map((b) => b.name)],
    ),
  ];
}
/** Opens project `i` and its complex by their arrows, as a person reaches a building. */
async function openBranch(scope: Locator, i: number): Promise<void> {
  const s = SAMPLE_SUBDIVISIONS[i]!;
  const open = (name: string) =>
    scope.getByRole("button", { name: FRAME_COPY.secondColumn.openPlace(name), exact: true });
  await open(s.name).click();
  if (s.complex) await open(s.complex.name).click();
}
/** AC-1 on every branch: each project opened in turn lists its places and nothing else. */
async function assertEveryBranch(page: Page, scope: string): Promise<void> {
  for (const i of SAMPLE_SUBDIVISIONS.keys()) {
    await openBranch(page.locator(scope).first(), i);
    assertPlacesOnly(await readColumn(page, scope), placesWithOpen(i));
  }
}

/** One entry; `depth` counts the place lists it stands in (0: «Tất cả hàng» and the project lines). */
type Entry = {
  slot: string | null;
  text: string;
  href: string | null;
  numbers: string[];
  depth?: number;
};
type ColumnReading = { groups: string[]; entries: Entry[] };

/** The second column's group titles and entries, inside `scope` (the column, or the phone's navigation sheet). */
async function readColumn(page: Page, scope: string): Promise<ColumnReading> {
  return page
    .locator(scope)
    .first()
    .evaluate((el) => ({
      groups: [...el.querySelectorAll('[data-slot="sidebar-group-label"]')].map((n) =>
        (n.textContent ?? "").trim(),
      ),
      // Row BH-1: «Tất cả hàng» and the project lines are the column's own rows, the places inside them its sub-rows.
      entries: [
        ...el.querySelectorAll(
          // The column's own rows only: in the phone sheet the rail's entries are sidebar rows as well.
          "a[data-slot^='sidebar-menu-sub'], nav:has([data-slot='place-project']) a[data-slot='sidebar-menu-button']",
        ),
      ].map((a) => ({
        slot: a.getAttribute("data-slot"),
        depth: (() => {
          let n = 0;
          for (let p = a.parentElement; p && p !== el; p = p.parentElement)
            if (p.getAttribute("data-sidebar") === "menu-sub") n += 1;
          return n;
        })(),
        text: (a.textContent ?? "").trim(),
        href: a.getAttribute("href"),
        // A count would stand as its own element (a badge, a span) holding only digits.
        numbers: [...a.querySelectorAll("*")]
          .filter((n) => n.children.length === 0 && /^\d+$/.test((n.textContent ?? "").trim()))
          .map((n) => (n.textContent ?? "").trim()),
      })),
    }));
}

/** AC-1: the column lists the sample's places and nothing else — no status group, no saved view, no count. */
function assertPlacesOnly(reading: ColumnReading, want: readonly string[]): void {
  const byStatus = FRAME_COPY.secondColumn.byStatus;
  if (reading.groups.includes(byStatus))
    throw new Error(`column has a non-place group «${byStatus}»`);
  for (const e of reading.entries) {
    if (e.href?.includes("view=")) throw new Error("column has a non-place entry ?view=");
    if (e.href?.includes("status=")) throw new Error("column has a non-place entry ?status=");
    if (e.numbers.length > 0) throw new Error(`column entry «${e.text}» shows a count`);
  }
  // Every entry of one level is the same kind of row (row BH-1: the project lines one kind, the places inside another).
  for (const depth of new Set(reading.entries.map((e) => e.depth ?? 0))) {
    const slots = new Set(
      reading.entries.filter((e) => (e.depth ?? 0) === depth).map((e) => e.slot),
    );
    if (slots.size > 1) throw new Error(`column entries differ in kind: ${[...slots].join(", ")}`);
  }
  const got = reading.entries.map((e) => e.text);
  if (got.join("|") !== want.join("|"))
    throw new Error(`column lists «${got.join(", ")}», expected «${want.join(", ")}»`);
}

/** AC-1: at 1440 × 900 the column's list fits its frame. */
function assertColumnFits(scrollHeight: number, clientHeight: number): void {
  if (scrollHeight > clientHeight)
    throw new Error(`column scrolls at 1440×900: ${scrollHeight} > ${clientHeight}`);
}

/** A counted matrix measured every one of its cases. */
function assertCount(measured: number, total: number): void {
  if (measured !== total) throw new Error(`measured ${measured} of ${total} cases`);
}

/** The scrolling box of the column: the nearest element inside it whose content may scroll. */
async function columnScroll(page: Page): Promise<{ scrollHeight: number; clientHeight: number }> {
  return page.locator(COLUMN).evaluate((col) => {
    const nav = col.querySelector("nav");
    let el: HTMLElement | null = nav;
    while (el && el !== col.parentElement) {
      const y = getComputedStyle(el).overflowY;
      if (y === "auto" || y === "scroll") break;
      el = el.parentElement;
    }
    const box = el ?? (col as HTMLElement);
    return { scrollHeight: box.scrollHeight, clientHeight: box.clientHeight };
  });
}

async function atWidth(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: width < 768 ? 800 : 900 });
  await page.goto("/inventory");
  await rowsShown(page);
  await regionHydrated(page);
}

/** Row BH-4: the strip of chips is one status button now; a chip is a line of its list. */
const strip = (page: Page) => statusButton(page);

/** The status words every row of the grid (or every card on a phone) shows. */
async function statusesShown(page: Page): Promise<string[]> {
  if (isPhone(page))
    return phoneCards(page)
      .locator('[data-slot="listing-card-status"]')
      .evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));
  return page
    .locator(`[data-slot="data-region-body"] tbody td[data-col-id="${STATUS_FIELD}"]`)
    .evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));
}

/** The status the button lights ("all" with no status filter); null when several statuses are ticked. */
async function litChip(page: Page): Promise<string | null> {
  const lit = await litStatus(page);
  return lit === "several" ? null : lit;
}

/** AC-2: after a chip, every row reads that status. */
function assertRowsRead(status: ListingStandardStatus, shown: readonly string[]): void {
  const want = statusLabel(status);
  const other = shown.find((s) => s !== want);
  if (shown.length === 0 || other !== undefined)
    throw new Error(`chip ${want} left a row reading «${other ?? "nothing"}»`);
}

/** AC-2: a chip filters in place — the page is not reloaded, the place, the typed text and the open view stay. */
function assertInPlace(
  status: string,
  after: { marker: boolean; place: boolean; typed: boolean; view?: boolean },
): void {
  if (!after.marker) throw new Error(`chip ${status} reloaded the page`);
  if (!after.place) throw new Error(`chip ${status} dropped the place`);
  if (!after.typed) throw new Error(`chip ${status} dropped the typed filter`);
  if (after.view === false) throw new Error(`chip ${status} dropped the open view`);
}

/** AC-2: a chip's words are the status's own, with no count. */
function assertNoCount(words: readonly string[]): void {
  const counted = words.find((w) => /\d/.test(w));
  if (counted !== undefined) throw new Error(`chip ${counted} shows a count`);
}

/** AC-3: the strip lights what the grid's status filter holds. */
function assertStripReads(lit: string | null, wanted: string | null, filter: string): void {
  if (lit !== wanted) throw new Error(`strip lit ${lit} while the column filter holds ${filter}`);
}

/** AC-3: a copied address opens with the chip of its status lit. */
function assertReloadLit(lit: string | null, wanted: string): void {
  if (lit !== wanted) throw new Error(`reload lit ${lit}, expected ${wanted}`);
}

/**
 * AC-4, measured since the supervisor's ruling G-0812-30: the chip lays out at 28 px and its finger area spills past the
 * edges, so the chip's own box no longer says how tall the target is. A finger is probed instead — the point the page
 * answers at the chip's centre and 21 px above and below it must be the chip (or its touch target, which hands the tap
 * on): a target 42 px or taller, the 44 px area less one pixel of rounding at each edge.
 */
const FINGER_REACH = 21;

/** What a probe saw for one chip: its words and whether each point answered with the chip. */
interface FingerProbe {
  status: string;
  above: boolean;
  centre: boolean;
  below: boolean;
}

/** AC-4: each probed point of a chip answers with the chip itself. */
function assertFingerReach(probe: FingerProbe, width: number): void {
  for (const where of ["above", "centre", "below"] as const)
    if (!probe[where])
      throw new Error(
        `chip ${probe.status} takes no tap ${where === "centre" ? "at its centre" : `${FINGER_REACH} px ${where} it`} at ${width}`,
      );
}

/** AC-4: the spill covers no neighbour — each neighbour's centre answers with itself, and two chips do not overlap. */
function assertNeighboursFree(
  neighbours: { name: string; free: boolean }[],
  chips: { status: string; left: number; right: number }[],
  width: number,
): void {
  for (const n of neighbours)
    if (!n.free) throw new Error(`the strip covers the ${n.name} at ${width}`);
  for (const [a, b] of chips.slice(1).map((c, i) => [chips[i]!, c] as const))
    if (a.right > b.left) throw new Error(`chips ${a.status} and ${b.status} overlap at ${width}`);
}

/**
 * Probes every chip of the strip with a finger (each chip scrolled into view first: the strip scrolls sideways), and
 * the neighbours the spill could cover: the nearest control above the strip, the nearest below it, the first card.
 */
async function probeStrip(page: Page): Promise<{
  probes: FingerProbe[];
  neighbours: { name: string; free: boolean }[];
  chips: { status: string; left: number; right: number }[];
}> {
  return page.evaluate((reach) => {
    // Row BH-4: the strip is the one status button, standing where the chips stood.
    const strip = [...document.querySelectorAll<HTMLElement>('[data-slot="status-menu"]')].find(
      (e) => e.getClientRects().length > 0,
    );
    if (!strip) throw new Error("no strip shown");
    const answers = (host: Element, x: number, y: number) => {
      const hit = document.elementFromPoint(x, y);
      return hit !== null && host.contains(hit);
    };
    const buttons = [strip];
    const probes = buttons.map((b) => {
      b.scrollIntoView({ block: "nearest", inline: "nearest" });
      const host = b.closest('[data-slot="touch-target"]') ?? b;
      const r = b.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      return {
        status: (b.textContent ?? "").trim(),
        above: answers(host, x, y - reach),
        // At its centre the chip answers itself, not the spill drawn over it: a press there must reach the button.
        centre: answers(b, x, y),
        below: answers(host, x, y + reach),
      };
    });
    const chips = buttons.map((b) => {
      const r = (b.closest('[data-slot="touch-target"]') ?? b).getBoundingClientRect();
      return { status: (b.textContent ?? "").trim(), left: r.left, right: r.right };
    });
    const top = buttons[0]!.getBoundingClientRect().top;
    const bottom = buttons[0]!.getBoundingClientRect().bottom;
    const shown = [
      ...document.querySelectorAll<HTMLElement>("button, a, [data-slot=phone-card]"),
    ].filter((e) => !strip.contains(e) && e.getClientRects().length > 0);
    const rect = (e: Element) => e.getBoundingClientRect();
    const freeAt = (e: Element) => {
      const r = rect(e);
      return answers(e, r.left + r.width / 2, r.top + r.height / 2);
    };
    // The spill's 44 px around the chips' middle line, and a neighbour's own touch box: the two must not meet.
    const middle = (top + bottom) / 2;
    const touchBox = (e: Element) => rect(e.closest('[data-slot="touch-target"]') ?? e);
    const neighbours: { name: string; free: boolean }[] = [];
    const above = shown
      .filter((e) => rect(e).bottom <= top && rect(e).bottom > 0)
      .sort((a, b) => rect(b).bottom - rect(a).bottom)[0];
    if (above)
      neighbours.push({
        name: "control above",
        free: freeAt(above) && touchBox(above).bottom <= middle - 22 + 0.5,
      });
    const below = shown
      .filter((e) => e.matches("button, a") && rect(e).top >= bottom)
      .sort((a, b) => rect(a).top - rect(b).top)[0];
    if (below)
      neighbours.push({
        name: "control below",
        free: freeAt(below) && touchBox(below).top >= middle + 22 - 0.5,
      });
    const card = shown.find((e) => e.matches("[data-slot=phone-card]") && rect(e).top >= bottom);
    if (card) neighbours.push({ name: "first card", free: freeAt(card) });
    return { probes, neighbours, chips };
  }, FINGER_REACH);
}

/** AC-4: the page never scrolls sideways. */
function assertNoOverflow(scrollWidth: number, clientWidth: number, width: number): void {
  if (scrollWidth > clientWidth)
    throw new Error(`page overflows by ${scrollWidth - clientWidth} px at ${width}`);
}

/**
 * The owner's round-5 answer («thanh công cụ 1024: chỉ biểu tượng khi hẹp», 2026-12-09): on a computer the grid's toolbar
 * stays on one line, so the rows keep their height. `tops` are the top edges of the toolbar's buttons.
 */
function assertToolbarOneLine(tops: readonly number[], width: number): void {
  if (tops.length === 0) throw new Error(`no toolbar button shown at ${width}`);
  const lines = new Set(tops.map((t) => Math.round(t / 8))).size;
  if (Math.max(...tops) - Math.min(...tops) > 4)
    throw new Error(`toolbar wraps at ${width}: ${lines} lines`);
}

async function toolbarTops(page: Page): Promise<number[]> {
  return (
    page
      // The whole box: the sheet's tools and the region's own action (views, save view) on the right.
      .locator('[data-slot="toolbar-box"]:visible button:visible')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top))
  );
}

async function pickPlace(page: Page, name: string): Promise<void> {
  // Row BH-1: a building stands inside its folded project and complex; open the branch holding it first.
  const i = SAMPLE_SUBDIVISIONS.findIndex((s) => s.buildings.some((b) => b.name === name));
  if (i >= 0) await openBranch(page.locator(COLUMN), i);
  const entry = page.locator(COLUMN).getByRole("link", { name, exact: true });
  await entry.click();
  await expect(entry).toHaveAttribute("aria-current", "true");
  await rowsShown(page);
}

async function typeUnitFilter(page: Page, text: string): Promise<void> {
  await page.getByLabel("Lọc cột Căn").fill(text);
}

test.describe("IA-3 · the column and the chips", () => {
  // eslint-disable-next-line no-empty-pattern -- Playwright needs a destructured first argument
  test.beforeEach(({}, info) => {
    test.skip(
      info.project.name !== "1440",
      "the widths are walked inside the test, from the 1440 project",
    );
  });

  test("AC-1 · column holds places only", { tag: "@cho" }, async ({ page }) => {
    test.setTimeout(90_000);
    let measured = 0;
    for (const width of [1024, 1440]) {
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        await page.context().clearCookies();
        await atWidth(page, width);
        await expect(page.locator(COLUMN)).toHaveAttribute("data-state", "open");
        assertPlacesOnly(await readColumn(page, COLUMN), SAMPLE_PLACES);
        await assertEveryBranch(page, COLUMN);
        if (width === 1440) {
          // Measured with the longest branch open, as the old check measured every place listed at once.
          await openBranch(page.locator(COLUMN), 0);
          const { scrollHeight, clientHeight } = await columnScroll(page);
          assertColumnFits(scrollHeight, clientHeight);
        }
        measured += 1;
      }
    }
    await page.emulateMedia({ colorScheme: "light" });
    for (const width of [360, 414]) {
      await atWidth(page, width);
      await openSheet(page);
      assertPlacesOnly(await readColumn(page, '[data-mobile="true"]'), SAMPLE_PLACES);
      await assertEveryBranch(page, '[data-mobile="true"]');
      measured += 1;
    }
    assertCount(measured, 6);
  });

  test("round 5 · the grid's toolbar stays on one line on a computer", async ({ page }) => {
    for (const width of [1024, 1440]) {
      await page.context().clearCookies();
      // A role that may save views, so «Thêm góc nhìn» stands beside «Góc nhìn»: the longest toolbar a computer shows.
      await page.setViewportSize({ width, height: 768 });
      await page.goto("/inventory?role=BuyerAgent");
      // The full-screen toggle joins the box once the page has mounted, and it is the button that pushed the views to a
      // second line: measure after the widest set stands in the box.
      const box = page.locator('[data-slot="toolbar-box"]:visible');
      await expect(box.locator('[data-slot="full-screen-toggle"]')).toBeVisible();
      await expect(box.locator('[data-slot="views-button"]')).toBeVisible();
      await expect(box.locator('[data-slot="save-view"]')).toBeVisible();
      assertToolbarOneLine(await toolbarTops(page), width);
    }
  });

  test("round 5 · the one-line check fails on a wrapped toolbar and on no button", async () => {
    expect(() => assertToolbarOneLine([212, 212, 213], 1024)).not.toThrow();
    expect(() => assertToolbarOneLine([212, 212, 248], 1024)).toThrow(
      "toolbar wraps at 1024: 2 lines",
    );
    expect(() => assertToolbarOneLine([], 1024)).toThrow("no toolbar button shown at 1024");
  });

  test("AC-1 · the place checks fail on a status group, a view entry, a tall list and a short count", async () => {
    const places = {
      groups: [],
      entries: [{ slot: "s", text: ALL_LISTINGS, href: "/inventory", numbers: [] }],
    };
    expect(() =>
      assertPlacesOnly({ ...places, groups: [FRAME_COPY.secondColumn.byStatus] }, [ALL_LISTINGS]),
    ).toThrow("column has a non-place group «Theo trạng thái»");
    expect(() =>
      assertPlacesOnly(
        {
          groups: [],
          entries: [
            ...places.entries,
            { slot: "s", text: "[Tên]", href: "/inventory?view=v1", numbers: [] },
          ],
        },
        [ALL_LISTINGS],
      ),
    ).toThrow("column has a non-place entry ?view=");
    expect(() =>
      assertPlacesOnly({ groups: [], entries: [{ ...places.entries[0]!, numbers: ["12"] }] }, [
        ALL_LISTINGS,
      ]),
    ).toThrow(`column entry «${ALL_LISTINGS}» shows a count`);
    expect(() => assertColumnFits(980, 835)).toThrow("column scrolls at 1440×900: 980 > 835");
    expect(() => assertCount(5, 6)).toThrow("measured 5 of 6 cases");
  });

  test("AC-2 · status strip filters in place", async ({ page }) => {
    const building = SAMPLE_SUBDIVISIONS[0]!.buildings[0]!.name;
    for (const width of [1024, 1440]) {
      await page.context().clearCookies();
      await atWidth(page, width);
      // The button's own words carry no count: the counts stand in its list (row BH-4, AC-2).
      const words = [await strip(page).innerText()];
      assertNoCount(words);
      await pickPlace(page, building);
      await typeUnitFilter(page, "1");
      await page.evaluate(() => ((window as Window & { __ia3?: number }).__ia3 = 1));
      await pickStatus(page, statusLabel("Active"));
      await expect(strip(page)).toHaveAttribute("data-lit", "Active");
      await expect.poll(async () => statusesShown(page)).not.toContain(statusLabel("Hold"));
      assertRowsRead("Active", await statusesShown(page));
      const after = async () => ({
        marker: await page.evaluate(() => (window as Window & { __ia3?: number }).__ia3 === 1),
        place:
          (await page
            .locator(COLUMN)
            .getByRole("link", { name: building, exact: true })
            .getAttribute("aria-current")) === "true",
        typed: (await page.getByLabel("Lọc cột Căn").inputValue()) === "1",
        // The open saved view is measured in the unit test «status strip»: the sample company keeps none.
      });
      assertInPlace(statusLabel("Active"), await after());
      await pickStatus(page, EVERY_STATUS);
      await expect(strip(page)).toHaveAttribute("data-lit", "all");
      await expect.poll(async () => new Set(await statusesShown(page)).size).toBeGreaterThan(1);
      assertInPlace(ALL_LISTINGS, await after());
    }
  });

  test("AC-2 · the in-place checks fail on a reload, a dropped place, a count and a dropped view", async () => {
    const kept = { marker: true, place: true, typed: true, view: true };
    expect(() => assertInPlace("Đang bán", { ...kept, marker: false })).toThrow(
      "chip Đang bán reloaded the page",
    );
    expect(() => assertInPlace("Đang bán", { ...kept, place: false })).toThrow(
      "chip Đang bán dropped the place",
    );
    expect(() => assertNoCount(["Tất cả hàng", "Đang bán 12"])).toThrow(
      "chip Đang bán 12 shows a count",
    );
    expect(() => assertInPlace("Đang bán", { ...kept, view: false })).toThrow(
      "chip Đang bán dropped the open view",
    );
    expect(() => assertRowsRead("Active", [statusLabel("Active"), statusLabel("Hold")])).toThrow(
      `chip Đang bán left a row reading «${statusLabel("Hold")}»`,
    );
  });

  test("AC-3 · one status filter", async ({ page, context }) => {
    await page.context().clearCookies();
    await atWidth(page, 1440);
    // (a) a line of the list is the column's filter and the address; the button says it, so the «Đang lọc» strip
    // holds no status item (row BH-4, AC-5).
    await pickStatus(page, statusLabel("Hold"));
    await expect(page).toHaveURL(/status=Hold/);
    const filterStrip = page.locator('[data-slot="filter-strip"]').filter({ visible: true });
    await expect(filterStrip.locator('[data-slot="filter-chip"]')).toHaveCount(0);
    await expect(strip(page)).toContainText(statusLabel("Hold"));
    const trigger = page
      .locator(`th[data-col-id="${STATUS_FIELD}"] [data-slot="column-filter"] button`)
      .first();
    await trigger.click();
    const list = page.locator('[data-slot="popover-content"]');
    const pressed = await list
      .locator('[aria-pressed="true"]')
      .evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));
    if (pressed.length !== 1 || !pressed[0]!.startsWith(statusLabel("Hold")))
      throw new Error(
        `the column filter holds «${pressed.join(", ")}» after chip ${statusLabel("Hold")}`,
      );
    // (b) a second status in the column filter lights no chip.
    await list.getByRole("button", { name: new RegExp(`^${statusLabel("Active")}`) }).click();
    await page.keyboard.press("Escape");
    await expect(list).toHaveCount(0);
    await expect.poll(async () => litChip(page)).toBe(null);
    assertStripReads(await litChip(page), null, `${statusLabel("Hold")}, ${statusLabel("Active")}`);
    // (c) dropping the status item of «Đang lọc» lights «Mọi trạng thái».
    await filterStrip.getByRole("button", { name: /^Bỏ lọc Trạng thái/ }).click();
    await expect.poll(async () => litChip(page)).toBe("all");
    assertStripReads(await litChip(page), "all", "nothing");
    // (d) a copied address with status=Active opens with «Đang bán» lit.
    const copied = await context.newPage();
    await copied.setViewportSize({ width: 1440, height: 900 });
    await copied.goto("/inventory?status=Active");
    await rowsShown(copied);
    await regionHydrated(copied);
    assertReloadLit(await litChip(copied), "Active");
    assertRowsRead("Active", await statusesShown(copied));
    await copied.close();
    // (e) the keyboard: the button, Enter, down the list to «Đang giao dịch», Enter.
    const target = statusLine(page, statusLabel(STATUS_ORDER[2]!));
    await strip(page).focus();
    await page.keyboard.press("Enter");
    await statusLines(page).first().waitFor();
    for (let i = 0; i <= STATUS_ORDER.length; i++) {
      if (await target.evaluate((e) => e === document.activeElement)) break;
      await page.keyboard.press("ArrowDown");
    }
    await expect(target).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(async () => litChip(page)).toBe(STATUS_ORDER[2]!);
    assertRowsRead(STATUS_ORDER[2]!, await statusesShown(page));
  });

  test("AC-3 · the one-filter checks fail when the strip and the filter disagree", async () => {
    expect(() => assertStripReads("Hold", null, "Tạm ngừng, Đang bán")).toThrow(
      "strip lit Hold while the column filter holds Tạm ngừng, Đang bán",
    );
    expect(() => assertReloadLit("all", "Active")).toThrow("reload lit all, expected Active");
  });

  test("AC-4 · phone strip", async ({ page }) => {
    let measured = 0;
    for (const width of [360, 414]) {
      await page.context().clearCookies();
      await atWidth(page, width);
      const stripBox = await strip(page).boundingBox();
      const firstCard = await phoneCards(page).first().boundingBox();
      if (!stripBox || !firstCard) throw new Error(`no strip or no card at ${width}`);
      if (stripBox.y + stripBox.height > firstCard.y)
        throw new Error(`the strip overlaps the cards at ${width}`);
      // The button's tap area, probed with a finger (G-0812-30: the target spills past the button's own box). Row BH-4:
      // one button stands where the seven chips stood.
      const probed = await probeStrip(page);
      assertCount(probed.probes.length, 1);
      for (const probe of probed.probes) assertFingerReach(probe, width);
      assertNeighboursFree(probed.neighbours, probed.chips, width);
      if (!probed.neighbours.some((n) => n.name === "first card"))
        throw new Error(`no card below the strip to probe at ${width}`);
      // Break: the spill taken away, so the target is the button's own box — the finger must then miss.
      const UNCLIPPED = '[data-slot="touch-target"][data-spill]::before{display:none!important}';
      await themKieu(page, { content: UNCLIPPED });
      const clipped = await probeStrip(page);
      expect(() => clipped.probes.forEach((p) => assertFingerReach(p, width))).toThrow(
        /takes no tap/,
      );
      await suaTrang(
        page,
        (css) =>
          [...document.querySelectorAll("style")].find((t) => t.textContent === css)?.remove(),
        UNCLIPPED,
      );
      const page_ = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      assertNoOverflow(page_.scrollWidth, page_.clientWidth, width);
      if (width === 360) {
        // Row BH-4: the chips no longer scroll sideways; the button's list stands inside the screen instead.
        await openStatusList(page);
        const inside = await page.getByRole("menu").evaluate((e) => {
          const r = e.getBoundingClientRect();
          return r.left >= 0 && r.right <= document.documentElement.clientWidth;
        });
        if (!inside) throw new Error("the status list runs off the screen at 360");
        await page.keyboard.press("Escape");
      }
      await pickStatus(page, statusLabel("Active"));
      await expect(strip(page)).toHaveAttribute("data-lit", "Active");
      await expect.poll(async () => statusesShown(page)).not.toContain(statusLabel("Hold"));
      assertRowsRead("Active", await statusesShown(page));
      measured += 1;
    }
    assertCount(measured, 2);
  });

  test("AC-4 · the phone checks fail on a short chip and a page wider than the screen", async () => {
    expect(() => assertNoOverflow(380, 360, 360)).toThrow("page overflows by 20 px at 360");
    const probe = { status: "Đang bán", above: true, centre: true, below: true };
    expect(() => assertFingerReach({ ...probe, above: false }, 414)).toThrow(
      "chip Đang bán takes no tap 21 px above it at 414",
    );
    expect(() => assertFingerReach({ ...probe, centre: false }, 360)).toThrow(
      "chip Đang bán takes no tap at its centre at 360",
    );
    expect(() => assertNeighboursFree([{ name: "first card", free: false }], [], 360)).toThrow(
      "the strip covers the first card at 360",
    );
    expect(() =>
      assertNeighboursFree(
        [],
        [
          { status: "A", left: 0, right: 50 },
          { status: "B", left: 48, right: 90 },
        ],
        414,
      ),
    ).toThrow("chips A and B overlap at 414");
  });
});
