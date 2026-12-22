// Row BH-4 (_acceptance/bang-hang-mot-dong-cong-cu): Bảng hàng's tools on one line — the status shortcut as one button
// with a list and its counts, «Góc nhìn» and «Hiển thị» side by side in one group, and a top line on the grid like the
// footer's (the owner's «Gọn một nút», 2026-12-16). Sample company, no database (AC-7 is in tests/e2e-db).
// Each check is a function that throws a pinned message (evals.yaml E1–E6, E8, E9); each has its red twin, on the same
// page broken through suaTrang, or on a reading fed by hand. The widths are walked inside one test (the 1440 project).
import { expect, test, type Page } from "@playwright/test";

import { STATUS_ORDER } from "../../src/components/candidate/grid-view";
import type { ListingStandardStatus } from "../../src/generated/ontology";
import { statusLabel } from "../../src/lib/format";
import { SAMPLE_SUBDIVISIONS } from "../../src/modules/catalog";
import { label } from "../../src/modules/company-config";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import {
  DISPLAY,
  GROUP_TICK,
  openDisplay,
  openStatusList,
  pickStatus,
  statusButton,
  statusLines,
  tickDisplay,
} from "./bang-hang-mot-dong-cong-cu-buoc";
import { phoneCards, regionHydrated, rowsShown } from "./phone-list";
import { chupAnh, suaTrang, themKieu } from "./sua-trang";

// eslint-disable-next-line no-empty-pattern -- Playwright needs a destructured first argument
test.beforeEach(({}, info) => {
  test.skip(
    info.project.name !== "1440",
    "the widths are walked inside the test, from the 1440 project",
  );
});

const CONCEPT = label("StandardStatus");
const EVERY = GRID_COPY.sheet.everyOf(CONCEPT);
const SEVERAL = GRID_COPY.sheet.severalOf(CONCEPT);
/** The widest place of the sample: a project, so the address carries `place=` (row 2d). */
const PLACE = SAMPLE_SUBDIVISIONS[1]!.name;
const RECORD_ID = "4d415500-0001-4000-8000-000000000001";
const NET = "custom.netToSeller";
const STATUS_FIELD = "Listing.standardStatus";

function assertCount(measured: number, total: number): void {
  if (measured !== total) throw new Error(`measured ${measured} of ${total} cases`);
}

async function open(page: Page, path: string, width: number): Promise<void> {
  await page.setViewportSize({ width, height: width < 768 ? 800 : width === 1024 ? 768 : 900 });
  await page.goto(path);
  await rowsShown(page);
  await regionHydrated(page);
}

/** The number of rows the footer counts as drawn: «7 / 60 dòng» → 7, «60 dòng» → 60. */
async function footerCount(page: Page): Promise<number> {
  const text = await page
    .locator('[data-slot="region-footer-count"]')
    .filter({ visible: true })
    .first()
    .innerText();
  return Number(/\d+/.exec(text.replace(/\./g, ""))![0]);
}

// ─── AC-1 · one line ─────────────────────────────────────────────────────────────────────────────────────────────────

interface LineRead {
  /** The toolbar's visible buttons, left to right: the slot, else the accessible name. */
  keys: string[];
  tops: number[];
  /** Whether «Góc nhìn» and «Hiển thị» stand in one role=group; null when one of them is missing. */
  viewsBesideDisplay: boolean | null;
  strips: number;
  netRight: number | null;
  gridRight: number;
}

async function readLine(page: Page): Promise<LineRead> {
  return page.evaluate((net) => {
    const drawn = (e: Element) => e.getBoundingClientRect().width > 0;
    const bar = [...document.querySelectorAll('[data-slot="region-toolbar"]')].find(drawn)!;
    const buttons = [...bar.querySelectorAll<HTMLElement>("button")]
      .filter(drawn)
      .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    const views = bar.querySelector('[data-slot="views-button"]');
    const display = bar.querySelector('[data-slot="display-menu"]');
    const group = (e: Element) => e.closest('[role="group"]');
    const grid = [...document.querySelectorAll('[data-slot="data-region-grid"]')].find(drawn)!;
    const head = [...grid.querySelectorAll(`th[data-col-id="${net}"]`)].find(drawn);
    return {
      keys: buttons.map(
        (b) => b.getAttribute("data-slot") ?? (b.getAttribute("aria-label") ?? b.innerText).trim(),
      ),
      tops: buttons.map((b) => Math.round(b.getBoundingClientRect().top)),
      viewsBesideDisplay:
        views && display ? group(views) !== null && group(views) === group(display) : null,
      strips: [...document.querySelectorAll('[data-slot="status-strip"]')].filter(drawn).length,
      netRight: head ? Math.round(head.getBoundingClientRect().right) : null,
      gridRight: Math.round(grid.getBoundingClientRect().right),
    };
  }, NET);
}

/** What breaks AC-1 in a reading: a strip left, a second line, the views apart from «Hiển thị», «Về tay» off screen. */
function lineProblems(read: LineRead, width: number, record: boolean): string[] {
  const out: string[] = [];
  if (read.strips > 0) out.push("status strip still drawn");
  const status = read.keys.indexOf("status-menu");
  if (status !== 0) out.push(`status button is at ${status}, wanted first`);
  const at = read.tops[Math.max(status, 0)] ?? 0;
  const off = read.keys.filter((_, i) => Math.abs(read.tops[i]! - at) > 2);
  if (off.length > 0 && record) out.push("toolbar wraps with record panel open");
  for (const key of off)
    out.push(`toolbar wraps: ${key} at ${read.tops[read.keys.indexOf(key)]}, expected ${at}`);
  if (read.viewsBesideDisplay !== true) out.push("views not beside display");
  if (read.keys.at(-1) !== "full-screen-toggle") out.push("full screen is not the last button");
  if (width === 1440 && (read.netRight === null || read.netRight > read.gridRight))
    out.push(`Về tay out of first view: ${read.netRight}/${read.gridRight}`);
  return out;
}

test.describe("AC-1 · one line", () => {
  test("AC-1 · one line at 1024 and 1440, shortest and widest, with and without the record beside", async ({
    page,
  }) => {
    test.setTimeout(300_000);
    let measured = 0;
    // The widest the sample company draws: a project, a status, a role that may save views («Thêm góc nhìn»). A changed
    // saved view (the two saves) needs a database: tests/e2e-db/bang-hang-mot-dong-cong-cu.spec.ts measures that line.
    const widest = `/inventory?role=BuyerAgent&place=${encodeURIComponent(PLACE)}&status=Pending`;
    for (const width of [1024, 1440]) {
      for (const [path, record] of [
        ["/inventory", false],
        [widest, false],
        [`${widest}&record=${RECORD_ID}`, true],
      ] as const) {
        await open(page, path, width);
        if (record) await expect(page.locator("[data-record-beside]")).toHaveCount(1);
        await expect(async () => {
          const read = await readLine(page);
          console.log(`AC-1 ${width} ${record ? "record" : path}: ${JSON.stringify(read)}`);
          expect(lineProblems(read, width, record)).toEqual([]);
        }).toPass({ timeout: 5000 });
        measured += 1;
      }
    }
    assertCount(measured, 6);
  });

  test("AC-1 · red: the line check fails on a strip, a second line, the views apart and «Về tay» pushed out", async ({
    page,
  }) => {
    await open(page, `/inventory?role=BuyerAgent&record=${RECORD_ID}`, 1440);
    await expect(page.locator("[data-record-beside]")).toHaveCount(1);
    await suaTrang(page, () => {
      const bar = [...document.querySelectorAll('[data-slot="region-toolbar"]')].find(
        (e) => e.getBoundingClientRect().width > 0,
      )!;
      const strip = document.createElement("div");
      strip.setAttribute("data-slot", "status-strip");
      strip.textContent = "x";
      bar.before(strip);
      // A real second line: the views' group breaks to a line of its own (a margin inside the button group is ignored).
      // The break goes before the toolbar's own child that holds the group: since row BH-7 the group sits inside the
      // wrapper that widens its press area, where a break would wrap nothing.
      const group = bar.querySelector('[data-slot="display-menu"]')!.closest('[role="group"]')!;
      const breakLine = document.createElement("div");
      breakLine.style.flexBasis = "100%";
      (bar as HTMLElement).style.flexWrap = "wrap";
      group.closest('[data-slot="region-toolbar"] > *')!.before(breakLine);
    });
    const broken = lineProblems(await readLine(page), 1440, true);
    expect(broken).toContain("status strip still drawn");
    expect(broken).toContain("toolbar wraps with record panel open");
    expect(broken).toContainEqual(
      expect.stringMatching(/^toolbar wraps: display-menu at \d+, expected \d+$/),
    );
    await open(page, "/inventory", 1440);
    await suaTrang(page, () => {
      const views = [...document.querySelectorAll('[data-slot="views-button"]')].find(
        (e) => e.getBoundingClientRect().width > 0,
      )!;
      views.closest('[role="group"]')!.before(views);
      // The table lays its columns out fixed, so a wider cell pushes nothing: «Về tay» itself is moved past the edge.
      const net = [...document.querySelectorAll('th[data-col-id="custom.netToSeller"]')].find(
        (e) => e.getBoundingClientRect().width > 0,
      ) as HTMLElement;
      net.style.setProperty("transform", "translateX(400px)", "important");
    });
    const apart = lineProblems(await readLine(page), 1440, false);
    expect(apart).toContain("views not beside display");
    expect(apart).toContainEqual(expect.stringMatching(/^Về tay out of first view: \d+\/\d+$/));
  });
});

// ─── AC-2 · the list and its counts ──────────────────────────────────────────────────────────────────────────────────

interface ListLine {
  words: string;
  count: number;
  checked: boolean;
}

async function readList(page: Page): Promise<ListLine[]> {
  await openStatusList(page);
  const lines = await statusLines(page).evaluateAll((els) =>
    els.map((e) => ({
      words: (e.querySelector(".flex-1")?.textContent ?? "").trim(),
      count: Number((e.querySelector(".tabular-nums")?.textContent ?? "").trim()),
      checked: e.getAttribute("aria-checked") === "true",
    })),
  );
  await page.keyboard.press("Escape");
  await statusLines(page).first().waitFor({ state: "hidden" });
  return lines;
}

/** AC-2: «Mọi trạng thái» first and the total, then the six statuses in label order. */
function listProblems(lines: readonly ListLine[]): string[] {
  const out: string[] = [];
  if (lines[0]?.words !== EVERY) out.push("every-status entry missing");
  const rest = lines.slice(lines[0]?.words === EVERY ? 1 : 0);
  if (rest.map((l) => l.words).join("|") !== STATUS_ORDER.map((s) => statusLabel(s)).join("|"))
    out.push("statuses out of label order");
  const sum = rest.reduce((n, l) => n + l.count, 0);
  if (lines[0]?.words === EVERY && lines[0].count !== sum)
    out.push(`every-status count ${lines[0].count}, the statuses sum to ${sum}`);
  return out;
}

/** AC-2: picking a status leaves every line's count as it was (the status column is not counted under itself). */
function countsKept(before: readonly ListLine[], after: readonly ListLine[]): string[] {
  return after
    .filter((l, i) => before[i] && l.count !== before[i]!.count)
    .map((l) => `count of ${l.words} is ${l.count} under its own filter`);
}

test.describe("AC-2", () => {
  test("AC-2 · seven lines, label order, each count equals the footer once picked", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await open(page, "/inventory", 1440);
    const before = await readList(page);
    console.log(`AC-2 list: ${JSON.stringify(before)}`);
    expect(listProblems(before)).toEqual([]);
    expect(before[0]!.count).toBe(await footerCount(page));
    let measured = 0;
    for (const line of before.slice(1)) {
      if (line.count === 0) continue;
      await pickStatus(page, line.words);
      await expect.poll(() => footerCount(page)).toBe(line.count);
      const after = await readList(page);
      expect(countsKept(before, after)).toEqual([]);
      expect(after.filter((l) => l.checked).map((l) => l.words)).toEqual([line.words]);
      measured += 1;
    }
    assertCount(measured, before.slice(1).filter((l) => l.count > 0).length);
    expect(measured).toBeGreaterThan(1);
  });

  test("AC-2 · red: the list check fails on a missing first line, a wrong order and a self-counted status", () => {
    const right: ListLine[] = [
      { words: EVERY, count: 3, checked: true },
      ...STATUS_ORDER.map((s, i) => ({
        words: statusLabel(s),
        count: i === 1 ? 3 : 0,
        checked: false,
      })),
    ];
    expect(listProblems(right)).toEqual([]);
    expect(listProblems(right.slice(1))).toContain("every-status entry missing");
    expect(listProblems([right[0]!, ...right.slice(1).reverse()])).toContain(
      "statuses out of label order",
    );
    // The status that has rows (index 2) counted under its own filter drops to 0.
    const selfCounted = right.map((l, i) => (i === 2 ? { ...l, count: 0 } : l));
    expect(countsKept(right, selfCounted)).toEqual([
      `count of ${right[2]!.words} is 0 under its own filter`,
    ]);
  });
});

// ─── AC-3 · pick ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** The values the status column's filter holds, read from its open list. */
async function columnHolds(page: Page): Promise<string[]> {
  const trigger = page
    .locator(`th[data-col-id="${STATUS_FIELD}"] [data-slot="column-filter"] button`)
    .filter({ visible: true })
    .first();
  await trigger.click();
  const list = page.locator('[data-slot="popover-content"]');
  // The list is read once it stands open: reading at once may find nothing drawn yet.
  await expect(list.getByRole("button").first()).toBeVisible();
  const held = await list
    .locator('[aria-pressed="true"]')
    .evaluateAll((els) => els.map((e) => (e.textContent ?? "").trim()));
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
  return held.map((h) => STATUS_ORDER.map((s) => statusLabel(s)).find((w) => h.startsWith(w)) ?? h);
}

async function tickColumn(page: Page, status: ListingStandardStatus): Promise<void> {
  await page
    .locator(`th[data-col-id="${STATUS_FIELD}"] [data-slot="column-filter"] button`)
    .filter({ visible: true })
    .first()
    .click();
  await page
    .locator('[data-slot="popover-content"]')
    .getByRole("button", { name: new RegExp(`^${statusLabel(status)}`) })
    .click();
  await page.keyboard.press("Escape");
}

/** AC-3: the button and the column's filter say one thing. */
function pickProblems(button: string, column: readonly string[], url: URL): string[] {
  const out: string[] = [];
  const said = column.length === 0 ? CONCEPT : column.length === 1 ? column[0]! : SEVERAL;
  if (button !== said)
    out.push(`button and column filter disagree: ${button} / ${column.join(", ") || "none"}`);
  if (!url.searchParams.has("place")) out.push("pick dropped place");
  if (!url.searchParams.getAll("filter").some((f) => f.startsWith("Listing.listPrice:")))
    out.push("pick dropped filter Listing.listPrice");
  return out;
}

/** AC-3: what the button reads after the column's filter changed. */
function readsAfterColumn(button: string, column: string): string[] {
  return button === column ? [] : [`button reads ${button} after column picked ${column}`];
}

test.describe("AC-3 · pick", () => {
  test("AC-3 · pick: the button and the column filter are one filter, the place, other filters and sort stay", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await open(page, `/inventory?place=${encodeURIComponent(PLACE)}`, 1440);
    await page.getByLabel("Lọc cột Giá chào").fill("<=50");
    await expect.poll(() => new URL(page.url()).searchParams.getAll("filter").length).toBe(1);
    await page
      .locator('th[data-col-id="Listing.listPrice"] [data-slot="sheet-header"] button')
      .first()
      .click();
    await page.getByRole("menuitem", { name: "Tăng dần" }).click();
    const sorted = page.locator('th[data-col-id="Listing.listPrice"]').first();
    await expect(sorted).toHaveAttribute("aria-sort", "ascending");
    const list = await readList(page);
    const active = list.find((l) => l.words === statusLabel("Active"))!;
    const outline = await statusButton(page).evaluate((e) => getComputedStyle(e).backgroundColor);

    await pickStatus(page, statusLabel("Active"));
    await expect(page).toHaveURL(/status=Active/);
    expect(
      pickProblems(
        await statusButton(page).innerText(),
        await columnHolds(page),
        new URL(page.url()),
      ),
    ).toEqual([]);
    await expect(sorted).toHaveAttribute("aria-sort", "ascending");
    expect(await footerCount(page)).toBe(active.count);
    // Lit, the button takes the secondary fill: its background is not the outline's.
    expect(await statusButton(page).evaluate((e) => getComputedStyle(e).backgroundColor)).not.toBe(
      outline,
    );

    await pickStatus(page, EVERY);
    await expect.poll(() => new URL(page.url()).searchParams.has("status")).toBe(false);
    expect(await columnHolds(page)).toEqual([]);
    await expect(statusButton(page)).toHaveText(CONCEPT);

    await tickColumn(page, "Closed");
    await expect
      .poll(async () =>
        readsAfterColumn(await statusButton(page).innerText(), statusLabel("Closed")),
      )
      .toEqual([]);
    await tickColumn(page, "Hold");
    await expect(statusButton(page)).toHaveText(SEVERAL);
    expect((await readList(page)).filter((l) => l.checked)).toEqual([]);
  });

  test("AC-3 · red: the pick checks fail on a split filter, a lost place, a lost price filter and a stale button", () => {
    const kept = new URL(
      "http://x/inventory?place=P&filter=Listing.listPrice%3A%3C%3D50&status=Active",
    );
    const active = statusLabel("Active");
    expect(pickProblems(active, [active], kept)).toEqual([]);
    expect(pickProblems(active, [], kept)).toContain(
      `button and column filter disagree: ${active} / none`,
    );
    expect(
      pickProblems(active, [active], new URL("http://x/inventory?filter=Listing.listPrice%3A1")),
    ).toContain("pick dropped place");
    expect(pickProblems(active, [active], new URL("http://x/inventory?place=P"))).toContain(
      "pick dropped filter Listing.listPrice",
    );
    expect(readsAfterColumn(CONCEPT, statusLabel("Closed"))).toEqual([
      `button reads ${CONCEPT} after column picked ${statusLabel("Closed")}`,
    ]);
  });
});

// ─── AC-4 · address ──────────────────────────────────────────────────────────────────────────────────────────────────

/** The status button's accessible name in the HTML the server sends, before the page is live. */
function firstPaint(html: string): string | null {
  const tag = /<button[^>]*data-slot="status-menu"[^>]*>/.exec(html)?.[0];
  return tag ? (/aria-label="([^"]*)"/.exec(tag)?.[1] ?? null) : null;
}

function paintProblems(painted: string | null, wanted: string): string[] {
  return painted === wanted ? [] : [`first paint reads ${painted}, expected ${wanted}`];
}

function reloadProblems(before: string | null, after: string | null): string[] {
  return before === after ? [] : ["reload dropped status"];
}

test.describe("AC-4 · address", () => {
  test("AC-4 · address: the first paint, the live page and a reload say the address's status", async ({
    page,
    context,
  }) => {
    test.setTimeout(240_000);
    const cases = [
      {
        path: "/inventory?status=Active",
        lit: "Active",
        words: statusLabel("Active"),
        sum: ["Active"],
      },
      {
        path: "/inventory?status=Active,Closed",
        lit: "several",
        words: SEVERAL,
        sum: ["Active", "Closed"],
      },
      {
        path: `/inventory?status=Pending&place=${encodeURIComponent(PLACE)}`,
        lit: "Pending",
        words: statusLabel("Pending"),
        sum: ["Pending"],
      },
    ] as const;
    let measured = 0;
    for (const c of cases) {
      const html = await (await page.request.get(c.path)).text();
      expect(paintProblems(firstPaint(html), `${CONCEPT}: ${c.words}`)).toEqual([]);
      const tab = await context.newPage();
      await open(tab, c.path, 1440);
      await expect(statusButton(tab)).toHaveAttribute("data-lit", c.lit);
      const lines = await readList(tab);
      const wanted = lines
        .filter((l) => c.sum.some((s) => statusLabel(s) === l.words))
        .reduce((n, l) => n + l.count, 0);
      expect(await footerCount(tab)).toBe(wanted);
      const before = await statusButton(tab).getAttribute("data-lit");
      await tab.reload();
      await rowsShown(tab);
      await regionHydrated(tab);
      expect(reloadProblems(before, await statusButton(tab).getAttribute("data-lit"))).toEqual([]);
      expect(await footerCount(tab)).toBe(wanted);
      await tab.close();
      measured += 1;
    }
    assertCount(measured, 3);
  });

  test("AC-4 · red: the address checks fail on a late first paint and a dropped status", () => {
    const html = `<div><button type="button" data-slot="status-menu" aria-label="${CONCEPT}">x</button></div>`;
    expect(paintProblems(firstPaint(html), `${CONCEPT}: ${statusLabel("Active")}`)).toEqual([
      `first paint reads ${CONCEPT}, expected ${CONCEPT}: ${statusLabel("Active")}`,
    ]);
    expect(reloadProblems("Active", "all")).toEqual(["reload dropped status"]);
  });
});

// ─── AC-5 · the told chip ────────────────────────────────────────────────────────────────────────────────────────────

const strip = (page: Page) => page.locator('[data-slot="filter-strip"]').filter({ visible: true });
const stripChips = async (page: Page): Promise<string[]> =>
  (await strip(page).count()) === 0
    ? []
    : strip(page)
        .locator('[data-slot="filter-chip"]')
        .evaluateAll((els) =>
          els.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, " ").trim()),
        );

/** AC-5: one status is told by the button and leaves the strip; several are named in it. */
function toldProblems(chips: readonly string[], statuses: readonly string[]): string[] {
  const statusChip = chips.find((c) => c.startsWith(`${CONCEPT}:`) || c.startsWith(`${CONCEPT} `));
  if (statuses.length === 1 && statusChip) return ["status chip drawn while the button tells it"];
  if (statuses.length > 1 && (!statusChip || statuses.some((s) => !statusChip.includes(s))))
    return ["several statuses hidden from the strip"];
  return [];
}

function clearProblems(url: URL): string[] {
  const kept = url.searchParams.get("status");
  return kept ? [`clear all kept status ${kept}`] : [];
}

test.describe("AC-5", () => {
  test("AC-5 · the strip leaves out the status the button tells, names several, and «Xoá tất cả» drops it", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await open(page, "/inventory", 1440);
    await page.getByLabel("Lọc cột Toà").fill("S1.0");
    await pickStatus(page, statusLabel("Active"));
    await expect.poll(async () => (await stripChips(page)).length).toBe(1);
    expect(toldProblems(await stripChips(page), [statusLabel("Active")])).toEqual([]);
    await tickColumn(page, "Pending");
    await expect.poll(async () => (await stripChips(page)).length).toBe(2);
    expect(
      toldProblems(await stripChips(page), [statusLabel("Active"), statusLabel("Pending")]),
    ).toEqual([]);
    await strip(page).getByRole("button", { name: "Xoá tất cả" }).click();
    await expect.poll(() => clearProblems(new URL(page.url()))).toEqual([]);
    await expect(statusButton(page)).toHaveText(CONCEPT);
  });

  test("AC-5 · red: the strip checks fail on a told chip drawn, several hidden and a status kept by clear all", () => {
    const active = statusLabel("Active");
    expect(toldProblems([`${CONCEPT}: ${active}`, "Toà: S1.0"], [active])).toEqual([
      "status chip drawn while the button tells it",
    ]);
    expect(toldProblems(["Toà: S1.0"], [active, statusLabel("Pending")])).toEqual([
      "several statuses hidden from the strip",
    ]);
    expect(clearProblems(new URL("http://x/inventory?status=Active"))).toEqual([
      "clear all kept status Active",
    ]);
  });
});

// ─── AC-6 · display ──────────────────────────────────────────────────────────────────────────────────────────────────

async function oldButtons(page: Page): Promise<string[]> {
  return page
    .locator(
      '[data-slot="region-toolbar"] :is([data-slot="group-toggle"], [data-slot="columns-toggle"])',
    )
    .filter({ visible: true })
    .evaluateAll((els) => els.map((e) => e.getAttribute("data-slot")!));
}

function lineButtonProblems(old: readonly string[]): string[] {
  return old.length > 0 ? ["columns button still on the line"] : [];
}

function menuOpenProblems(open: boolean): string[] {
  return open ? [] : ["display menu closed on tick"];
}

/**
 * Whether «Hiển thị» still stands open after a tick, read once the page has settled: a menu that is shutting keeps its
 * lines visible for a moment but carries `data-closed` (Base UI), so it counts as shut, and so does one already gone.
 * (Finding t4 of S4 round 1: reading the first line's visibility at once let a menu that shuts on every tick pass.)
 */
async function menuOpen(page: Page): Promise<boolean> {
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
  return (
    (await page.locator('[role="menu"]:not([data-closed])').filter({ visible: true }).count()) > 0
  );
}

test.describe("AC-6 · display", () => {
  test("AC-6 · display: grouping first, then a tick per column; the menu stays open between ticks", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await open(page, "/inventory", 1440);
    expect(lineButtonProblems(await oldButtons(page))).toEqual([]);
    // Every column drawn but the unit's own (it cannot be hidden), by its title's first line.
    const shown = (
      await page
        .locator('[data-slot="data-region-grid"] th[data-col-id]:not([data-col-id="row-number"])')
        .filter({ visible: true })
        .allInnerTexts()
    )
      .map((t) => t.split("\n")[0]!.trim())
      .slice(1);
    await openDisplay(page);
    const ticks = page.getByRole("menuitemcheckbox");
    await expect(ticks.first()).toHaveAccessibleName(GROUP_TICK);
    await expect(page.getByText(GRID_COPY.sheet.columnsMenu, { exact: true })).toBeVisible();
    // After the grouping, one tick per column: the drawn ones ticked, in their order; a hidden column comes unticked.
    const ticked = await ticks.evaluateAll((all) =>
      all
        .slice(1)
        .filter((e) => e.getAttribute("aria-checked") === "true")
        .map((e) => (e as HTMLElement).innerText.trim()),
    );
    expect(ticked).toEqual(shown);

    await tickDisplay(page, GROUP_TICK);
    await expect(page.locator('[data-slot="group-label"]').first()).toBeVisible();
    expect(menuOpenProblems(await menuOpen(page))).toEqual([]);

    const hidden = page
      .locator('th[data-col-id="Listing.lastConfirmedAt"]')
      .filter({ visible: true });
    await tickDisplay(page, "Xác nhận lúc");
    await expect(hidden).toHaveCount(0);
    expect(menuOpenProblems(await menuOpen(page))).toEqual([]);
    await tickDisplay(page, "Xác nhận lúc");
    await expect(hidden).toHaveCount(1);
  });

  test("AC-6 · red: the display checks fail on a columns button left and a menu that shuts", async ({
    page,
  }) => {
    await open(page, "/inventory", 1440);
    await suaTrang(page, () => {
      const bar = [...document.querySelectorAll('[data-slot="region-toolbar"]')].find(
        (e) => e.getBoundingClientRect().width > 0,
      )!;
      const old = document.createElement("button");
      old.setAttribute("data-slot", "columns-toggle");
      old.textContent = "Cột";
      bar.append(old);
    });
    expect(lineButtonProblems(await oldButtons(page))).toEqual([
      "columns button still on the line",
    ]);
    // The real menu, made to shut on every tick: a tick presses Escape right after it lands.
    await openDisplay(page);
    await suaTrang(page, () =>
      document.addEventListener(
        "click",
        (e) => {
          if (!(e.target as Element).closest('[role="menuitemcheckbox"]')) return;
          setTimeout(() =>
            document.activeElement?.dispatchEvent(
              new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
            ),
          );
        },
        true,
      ),
    );
    await page.getByRole("menuitemcheckbox", { name: "Xác nhận lúc", exact: true }).click();
    expect(menuOpenProblems(await menuOpen(page))).toEqual(["display menu closed on tick"]);
  });
});

// ─── AC-8 · top line ─────────────────────────────────────────────────────────────────────────────────────────────────

interface Lines {
  grid: { width: number; color: string };
  footer: { width: number; color: string };
}

async function readLines(page: Page): Promise<Lines> {
  return page.evaluate(() => {
    const drawn = (sel: string) =>
      [...document.querySelectorAll<HTMLElement>(sel)].find(
        (e) => e.getBoundingClientRect().width > 0,
      )!;
    const top = (e: HTMLElement) => {
      const c = getComputedStyle(e);
      return { width: parseFloat(c.borderTopWidth), color: c.borderTopColor };
    };
    return {
      grid: top(drawn('[data-slot="data-region-grid"]')),
      footer: top(drawn('[data-slot="region-footer"]')),
    };
  });
}

function topLineProblems(read: Lines): string[] {
  const out: string[] = [];
  if (read.grid.width < 1) out.push("grid has no top line");
  if (read.footer.width < 1) out.push("footer has no top line");
  if (
    out.length === 0 &&
    (read.grid.width !== read.footer.width || read.grid.color !== read.footer.color)
  )
    out.push(
      `grid line ${read.grid.width}px ${read.grid.color}, footer ${read.footer.width}px ${read.footer.color}`,
    );
  return out;
}

interface Heights {
  row: number;
  /** The grid's content top: inside its top line, where the header starts. */
  content: number;
  scroll: number;
  page: number;
}

async function readHeights(page: Page): Promise<Heights> {
  return page.evaluate(() => {
    const drawn = (sel: string) =>
      [...document.querySelectorAll<HTMLElement>(sel)].find(
        (e) => e.getBoundingClientRect().width > 0,
      )!;
    const grid = drawn('[data-slot="data-region-grid"]');
    const scroller = document.scrollingElement!;
    return {
      row: grid.querySelector("tbody tr")!.getBoundingClientRect().top,
      content: grid.getBoundingClientRect().top + parseFloat(getComputedStyle(grid).borderTopWidth),
      scroll: drawn('[data-slot="data-grid-table-viewport"], [data-slot="scroll-area-viewport"]')
        .clientHeight,
      page: scroller.scrollHeight - scroller.clientHeight,
    };
  });
}

/** AC-8: the line takes no height — the rows, the header and the scroll box stand where they stand without it. */
function heightProblems(withLine: Heights, without: Heights): string[] {
  const out: string[] = [];
  const moved = (a: number, b: number) => Math.round((a - b) * 10) / 10;
  if (moved(withLine.row, without.row) !== 0)
    out.push(`first row moved by ${moved(withLine.row, without.row)} px`);
  if (moved(withLine.content, without.content) !== 0)
    out.push(`grid content moved by ${moved(withLine.content, without.content)} px`);
  if (withLine.scroll !== without.scroll)
    out.push(`scroll box ${withLine.scroll} px, ${without.scroll} px without the line`);
  if (withLine.page > 0) out.push(`page scrolls ${withLine.page} px`);
  return out;
}

/** The layout without the line, as main drew it: no top border and no pull of one pixel. */
const NO_LINE =
  '[data-slot="data-region-grid"]{border-top-width:0!important;margin-top:0!important}';

async function withStyle<T>(page: Page, css: string, read: () => Promise<T>): Promise<T> {
  await themKieu(page, { content: css });
  await page.waitForTimeout(150);
  const out = await read();
  await suaTrang(
    page,
    (text) => [...document.querySelectorAll("style")].find((s) => s.textContent === text)?.remove(),
    css,
  );
  await page.waitForTimeout(150);
  return out;
}

test.describe("AC-8 · top line", () => {
  test("AC-8 · top line: the grid's top line matches the footer's and takes no height", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    let measured = 0;
    for (const width of [1024, 1440]) {
      await open(page, "/inventory", width);
      const lines = await readLines(page);
      const withLine = await readHeights(page);
      const without = await withStyle(page, NO_LINE, () => readHeights(page));
      console.log(`AC-8 ${width}: ${JSON.stringify({ lines, withLine, without })}`);
      expect(topLineProblems(lines)).toEqual([]);
      expect(heightProblems(withLine, without)).toEqual([]);
      measured += 1;
    }
    assertCount(measured, 2);
  });

  test("AC-8 · red: the line checks fail on no line, no footer line and a line outside the box", async ({
    page,
  }) => {
    await open(page, "/inventory", 1440);
    const noGrid = await withStyle(
      page,
      '[data-slot="data-region-grid"]{border-top-width:0!important}',
      () => readLines(page),
    );
    expect(topLineProblems(noGrid)).toContain("grid has no top line");
    const noFooter = await withStyle(
      page,
      '[data-slot="data-region-grid"],[data-slot="region-footer"]{border-top-width:0!important}',
      () => readLines(page),
    );
    expect(topLineProblems(noFooter)).toContain("footer has no top line");
    const without = await withStyle(page, NO_LINE, () => readHeights(page));
    const outside = await withStyle(
      page,
      '[data-slot="data-region-grid"]{margin-top:0!important}',
      () => readHeights(page),
    );
    expect(heightProblems(outside, without)).toContain("first row moved by 1 px");
  });
});

// ─── AC-9 · phone and keys ───────────────────────────────────────────────────────────────────────────────────────────

/** The status button's finger area on a phone: its touch target's spill box. */
async function touchBox(page: Page): Promise<{ width: number; height: number }> {
  return statusButton(page).evaluate((b) => {
    const host = b.closest<HTMLElement>('[data-slot="touch-target"]') ?? b;
    const spill = getComputedStyle(host, "::before");
    const height =
      spill.content === "none" ? host.getBoundingClientRect().height : parseFloat(spill.height);
    return { width: Math.round(host.getBoundingClientRect().width), height: Math.round(height) };
  });
}

function touchProblems(box: { width: number; height: number }): string[] {
  return box.width < 44 || box.height < 44
    ? [`status button ${box.width}x${box.height} under 44`]
    : [];
}

function focusProblems(focused: string | null): string[] {
  return focused === "status-menu" ? [] : ["focus left the status button"];
}

function nameProblems(name: string, wanted: string): string[] {
  return name === wanted ? [] : [`status button reads ${name}, expected ${wanted}`];
}

const focusedSlot = (page: Page) =>
  page.evaluate(() => document.activeElement?.getAttribute("data-slot") ?? null);

test.describe("AC-9 · phone and keys", () => {
  test("AC-9 · phone and keys: a 44 px target on the phone, the list by keyboard, names that read", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await open(page, "/inventory?role=BuyerAgent", 360);
    const lead = page.locator('[data-slot="region-lead"]').filter({ visible: true });
    await expect(lead.locator('[data-slot="status-menu"]')).toBeVisible();
    const box = await touchBox(page);
    console.log(`AC-9 touch box at 360: ${box.width}x${box.height}`);
    expect(touchProblems(box)).toEqual([]);
    for (const slot of ["phone-filter-button", "group-toggle", "save-view"])
      await expect(
        page.locator(`[data-slot="${slot}"]`).filter({ visible: true }).first(),
      ).toBeVisible();
    await pickStatus(page, statusLabel("Active"));
    const cards = phoneCards(page).locator('[data-slot="listing-card-status"]');
    await expect
      .poll(async () => new Set(await cards.allInnerTexts()))
      .toEqual(new Set([statusLabel("Active")]));

    await open(page, "/inventory", 1440);
    await expect(statusButton(page)).toHaveAccessibleName(CONCEPT);
    await statusButton(page).focus();
    await page.keyboard.press("Enter");
    await statusLines(page).first().waitFor();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/status=Active/);
    await expect.poll(() => focusedSlot(page)).toBe("status-menu");
    expect(focusProblems(await focusedSlot(page))).toEqual([]);
    expect(
      nameProblems(
        (await statusButton(page).getAttribute("aria-label")) ?? "",
        `${CONCEPT}: ${statusLabel("Active")}`,
      ),
    ).toEqual([]);
    await page.keyboard.press("Space");
    await statusLines(page).first().waitFor();
    await page.keyboard.press("Escape");
    await statusLines(page).first().waitFor({ state: "hidden" });

    await open(page, "/inventory", 1024);
    for (const slot of ["views-button", "display-menu"]) {
      const name = await page
        .locator(`[data-slot="region-toolbar"] [data-slot="${slot}"]`)
        .filter({ visible: true })
        .first()
        .evaluate((e) => (e.getAttribute("aria-label") ?? e.textContent ?? "").trim());
      expect(name, `${slot} has a name at 1024`).not.toBe("");
    }
    expect(DISPLAY).not.toBe("");
  });

  test("AC-9 · red: the phone and key checks fail on a 32 px target, a lost focus and a stale name", async ({
    page,
  }) => {
    await open(page, "/inventory", 360);
    await themKieu(page, {
      content: '[data-slot="touch-target"][data-spill]::before{height:32px!important}',
    });
    expect(touchProblems(await touchBox(page))).toContainEqual(
      expect.stringMatching(/^status button \d+x32 under 44$/),
    );
    expect(focusProblems(null)).toEqual(["focus left the status button"]);
    expect(nameProblems(CONCEPT, `${CONCEPT}: ${statusLabel("Active")}`)).toEqual([
      `status button reads ${CONCEPT}, expected ${CONCEPT}: ${statusLabel("Active")}`,
    ]);
  });
});

// ---- pictures (E10), only with BH4_ANH=1 -------------------------------------------------------------------------------

/** The record's frames when the pictures are asked for, else null: the measures above never write into the record. */
function framesDir(): string | null {
  if (process.env["BH4_ANH"] !== "1") return null;
  return "_acceptance/bang-hang-mot-dong-cong-cu/evidence/sau";
}

async function still(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
}

test("anh: the one-line toolbar at 1440, 1024 and 360, its two menus, a picked status, dark, and the record beside", async ({
  page,
}, info) => {
  const dir = framesDir();
  test.skip(
    dir === null || info.project.name !== "1440",
    "pictures are taken once, by `chay.sh anh`",
  );
  test.setTimeout(300_000);
  const shot = async (name: string) => {
    await still(page);
    await chupAnh(page, { path: `${dir}/${name}.png` });
  };
  await page.emulateMedia({ colorScheme: "light" });
  await open(page, "/inventory", 1440);
  await shot("1440");
  await openStatusList(page);
  await shot("1440-trang-thai-mo");
  await page.keyboard.press("Escape");
  await statusLines(page).first().waitFor({ state: "hidden" });
  await openDisplay(page);
  await shot("1440-hien-thi-mo");
  await page.keyboard.press("Escape");
  await pickStatus(page, statusLabel("Active"));
  await expect(statusButton(page)).toHaveAttribute("data-lit", "Active");
  await shot("1440-dang-ban");
  await open(page, "/inventory", 1024);
  await shot("1024");
  // Hỏi of G-1912-40, for the evidence gate: beside the record the status button keeps its words (A) or, like the
  // other buttons, only its icon (B, drawn here by hiding the words on the page; the product has no such mode).
  await open(page, `/inventory?status=Active&record=${RECORD_ID}`, 1024);
  await expect(page.locator("[data-record-beside]")).toHaveCount(1);
  await shot("1024-ho-so-giu-chu");
  await suaTrang(page, () =>
    document
      .querySelectorAll<HTMLElement>('[data-slot="status-menu"] > span')
      .forEach((words) => (words.style.display = "none")),
  );
  await shot("1024-ho-so-chi-hinh");
  await open(page, "/inventory", 360);
  await shot("360");
  await openStatusList(page);
  await shot("360-trang-thai-mo");
  await page.keyboard.press("Escape");
  await page.emulateMedia({ colorScheme: "dark" });
  await open(page, "/inventory", 1440);
  await shot("1440-toi");
});
