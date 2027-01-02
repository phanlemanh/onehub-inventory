// Row BHH2 (_acceptance/the-loai-hinh-bang-hang): the type tabs at the head of the inventory's toolbar, on the sample
// company with the townhouses, villas, land and unknown types of `?sample=types`. evals.yaml E2 (the line in 33 cases and
// the first view in 8), E2b (phone and keyboard), E2c (the address and the first paint), E2d (a press changes the grid in
// place). Each check returns pinned messages and has its red twin on the same page broken through suaTrang. The saved
// views' two buttons need a database: tests/e2e-db.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import type { ListingPropertySubType } from "../../src/generated/ontology";
import { SAMPLE_SUBDIVISIONS } from "../../src/modules/catalog";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { QUERY_WORD } from "../../src/modules/listings/ui/query-words";
import { phoneCards } from "./phone-list";
import { chupAnh, pageReady, suaTrang, themKieu } from "./sua-trang";
import {
  CODE_FIELD,
  CONCEPT,
  FLOOR_FIELD,
  LEVELS,
  POSES,
  PRICE_FIELD,
  TYPE_FIELD,
  TYPE_WORD,
  columnsDrawn,
  filterWords,
  firstViewLeft,
  focusedOn,
  footerText,
  lineProblems,
  litTab,
  openAt,
  poseName,
  readLine,
  setColumn,
  setRecord,
  typeButton,
  typeScope,
  typeTab,
  widenCounts,
  type Level,
  type Pose,
} from "./the-loai-hinh-bang-hang-buoc";

const RECORD_ID = "4d415500-0001-4000-8000-000000000001";
const HOUSE = "Townhouse";
const VILLA = "Single Family Residence";
const TABS: readonly (ListingPropertySubType | null)[] = [null, "Condominium", HOUSE, VILLA];

function pathOf(
  level: Pick<Level, "types" | "statuses">,
  more: Record<string, string> = {},
): string {
  const words = new URLSearchParams([
    ["sample", "types"],
    ["role", "BuyerAgent"],
    ...filterWords(level),
    ...Object.entries(more),
  ]);
  return `/inventory?${words}`;
}
const only = (names: readonly string[]) => {
  const { project } = test.info();
  test.skip(!names.includes(project.name), `measured at ${names.join(", ")}`);
};

// ─── AC-7 · one line, in every place it may stand ────────────────────────────────────────────────────────────────────

async function stand(page: Page, pose: Pose, level: Level): Promise<void> {
  await setColumn(page, pose.column);
  await openAt(
    page,
    pathOf(level, pose.record === "closed" ? {} : { record: RECORD_ID }),
    pose.width,
  );
  const layout = await setRecord(page, pose.record);
  if (pose.record !== "closed")
    expect(layout, poseName(pose)).toBe(pose.record === "pinned" ? "pinned" : "float");
  await widenCounts(page);
}

for (const width of [1024, 1440] as const)
  test(`AC-7 · the line at ${width}: every place and level`, async ({ page }) => {
    only([String(width)]);
    test.setTimeout(300_000);
    const poses = POSES.filter((pose) => pose.width === width);
    let measured = 0;
    for (const pose of poses)
      for (const level of LEVELS) {
        await stand(page, pose, level);
        await expect(async () => {
          const read = await readLine(page);
          expect(lineProblems(read, level.types), `${poseName(pose)} ${level.name}`).toEqual([]);
          console.log(
            `AC-7 ${poseName(pose)} · ${level.name}: ${Math.round(read.room)} px → ${read.form}`,
          );
        }).toPass({ timeout: 6000 });
        measured += 1;
      }
    expect(measured).toBe(width === 1024 ? 15 : 18);
  });

test("AC-7 · 1024 with the second column open has no pin", async ({ page }) => {
  only(["1024"]);
  await setColumn(page, "open");
  await openAt(page, pathOf(LEVELS[0]!, { record: RECORD_ID }), 1024);
  await setRecord(page, "floating");
  await expect(page.locator('[data-slot="record-pin"]').filter({ visible: true })).toHaveCount(0);
});

test("AC-7 · 1440 without a record: from the unit code to «Về tay» in the first view, at every tab", async ({
  page,
}) => {
  only(["1440"]);
  test.setTimeout(120_000);
  let measured = 0;
  for (const column of ["open", "folded"] as const) {
    await setColumn(page, column);
    await openAt(page, pathOf(LEVELS[0]!), 1440);
    for (const type of TABS) {
      await typeTab(page, type).click();
      await expect.poll(() => litTab(page)).toBe(type ?? "all");
      expect((await columnsDrawn(page))[0]).toBe(CODE_FIELD);
      const left = await firstViewLeft(page);
      console.log(`AC-7 first view 1440 ${column} ${type ?? "all"}: ${left} px left`);
      expect(left, `«Về tay» out of first view at ${type ?? "all"}`).toBeGreaterThanOrEqual(0);
      // The second column counts nothing (the count is the tabs' and the footer's).
      const numbers = await page
        .locator('[data-slot="app-shell-second-column"] *')
        .evaluateAll((els) =>
          els
            .filter((e) => e.children.length === 0 && /^[\d.]+$/.test((e.textContent ?? "").trim()))
            .map((e) => e.textContent),
        );
      expect(numbers).toEqual([]);
      measured += 1;
    }
  }
  expect(measured).toBe(8);
});

test("AC-7 · red: four tabs without the room, the wrong order, no giving way, no chip", async ({
  page,
}) => {
  only(["1440"]);
  const [, one] = LEVELS;
  const narrow: Pose = { width: 1024, column: "folded", record: "pinned" };
  // Four tabs forced where one button fits.
  await stand(page, narrow, one!);
  await themKieu(page, {
    content: `[data-slot="type-scope"] [data-slot="type-tabs"]{display:flex!important}[data-slot="type-scope"]{flex-shrink:0!important}`,
  });
  expect(lineProblems(await readLine(page), one!.types)).toContainEqual(
    expect.stringMatching(/^toolbar overlaps: /),
  );
  // The type after the status.
  await stand(page, { width: 1440, column: "folded", record: "closed" }, one!);
  await themKieu(page, { content: `[data-slot="type-scope"]{order:2}` });
  expect(lineProblems(await readLine(page), one!.types)).toContain(
    "the type control is at 1, wanted first",
  );
  // The last form taken away: the button stays, and the status button pays for it.
  await stand(page, { width: 1024, column: "open", record: "floating" }, one!);
  await themKieu(page, {
    content: `[data-slot="type-scope"]{display:flex!important;flex-shrink:0!important}
      :has(> [data-slot="type-scope"]) > [data-slot="touch-target"], :has(> [data-slot="type-scope"]) > :last-child{flex-shrink:1!important;min-width:0!important}`,
  });
  expect(lineProblems(await readLine(page), one!.types)).toContainEqual(
    expect.stringMatching(/^the status button is narrower than today: \d+ px$/),
  );
  // Given way, and no chip in its place.
  await stand(page, { width: 1024, column: "open", record: "floating" }, one!);
  await expect(page.locator(`[data-chip-field="${TYPE_FIELD}"]`)).toBeVisible();
  await themKieu(page, { content: `[data-chip-field="${TYPE_FIELD}"]{display:none!important}` });
  expect(lineProblems(await readLine(page), one!.types)).toContain(
    `the type is filtered but nothing on the page says so: ${TYPE_WORD[VILLA]}`,
  );
});

// ─── AC-8 · the phone, the keyboard, the screen reader ───────────────────────────────────────────────────────────────

/** Cards seen whole in the first screen. */
const wholeCards = (page: Page) =>
  phoneCards(page).evaluateAll(
    (els) =>
      els.filter((e) => {
        const r = e.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= window.innerHeight;
      }).length,
  );
/** What is wrong with the phone's type button beside the status button. */
const phoneProblems = (page: Page) =>
  page.evaluate(() => {
    const drawn = (e: Element) => e.getBoundingClientRect().width > 0;
    const find = (slot: string) =>
      [...document.querySelectorAll(`[data-slot="${slot}"]`)].find(drawn)!;
    const type = find("type-menu").getBoundingClientRect();
    const status = find("status-menu").getBoundingClientRect();
    // The press area: the spilled box of the touch target, tried by a press at its edges.
    const x = type.left + type.width / 2;
    const y = type.top + type.height / 2;
    const target = find("type-menu").closest('[data-slot="type-scope"]')!;
    let reach = 0;
    for (let d = 0; d <= 30; d += 1) {
      const up = document.elementFromPoint(x, y - d);
      const down = document.elementFromPoint(x, y + d);
      if (up && down && target.contains(up) && target.contains(down)) reach = d;
      else break;
    }
    const high = Math.min(44, reach * 2 + 1);
    return [
      ...(type.right <= status.left ? [] : ["the type button is not before the status button"]),
      ...(Math.abs(type.top - status.top) <= 1 ? [] : ["the type button is on a row of its own"]),
      ...(high >= 43 ? [] : [`the type button is ${high} px high, under 44`]),
    ];
  });

for (const width of [360, 414] as const)
  test(`AC-8 · the phone at ${width}: one button before the status, its list, the same cards`, async ({
    page,
  }) => {
    only([String(width)]);
    await openAt(page, pathOf(LEVELS[0]!), width);
    await expect(typeButton(page)).toHaveText(CONCEPT);
    await expect(typeScope(page).getByRole("tab")).toHaveCount(0);
    expect(await phoneProblems(page)).toEqual([]);

    await typeButton(page).click();
    const items = page.getByRole("menuitemradio");
    await expect(items).toHaveCount(5);
    const lines = await items.evaluateAll((els) =>
      els.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, " ").trim()),
    );
    expect(lines).toEqual([
      `${GRID_COPY.sheet.everyOf(CONCEPT)} 69`,
      `${TYPE_WORD.Condominium} 60`,
      `${TYPE_WORD.Townhouse} 4`,
      `${TYPE_WORD[VILLA]} 2`,
      `${TYPE_WORD["Unimproved Land"]} 1`,
    ]);
    await items.filter({ hasText: TYPE_WORD.Townhouse }).click();
    await expect(typeButton(page)).toHaveText(TYPE_WORD.Townhouse);
    await expect(phoneCards(page)).toHaveCount(4);
    // The filter sheet says the same type.
    await page.locator('[data-slot="phone-filter-button"]').click();
    const field = page.locator(`[data-slot="phone-filters"] [data-field="${TYPE_FIELD}"]`);
    await field.locator('[data-slot="column-filter"] button').first().click();
    await expect(page.locator('[role="button"][aria-pressed="true"]')).toHaveText(
      new RegExp(`^${TYPE_WORD.Townhouse}`),
    );

    // As many whole cards as without the button, read in one run.
    await openAt(page, pathOf(LEVELS[0]!), width);
    const now = await wholeCards(page);
    await themKieu(page, { content: `[data-slot="type-scope"]{display:none!important}` });
    const without = await wholeCards(page);
    const cards = (got: number) =>
      got === without ? [] : [`whole cards at ${width}: ${got}, was ${without}`];
    console.log(`AC-8 ${width}: ${now} whole cards, ${without} without the button`);
    expect(cards(now)).toEqual([]);

    // Red: a button without its press area, and one on a row of its own.
    await openAt(page, pathOf(LEVELS[0]!), width);
    await themKieu(page, {
      content: `[data-slot="type-scope"] *::before{display:none!important}`,
    });
    expect(await phoneProblems(page)).toContainEqual(
      expect.stringMatching(/^the type button is \d+ px high, under 44$/),
    );
    await themKieu(page, {
      content: `:has(> [data-slot="type-scope"]){flex-direction:column;align-items:flex-start!important;gap:120px!important}`,
    });
    expect(await phoneProblems(page)).toContain("the type button is on a row of its own");
    expect(cards(await wholeCards(page))).toContainEqual(
      expect.stringMatching(new RegExp(`^whole cards at ${width}: \\d+, was \\d+$`)),
    );
  });

test("AC-8 · the keyboard: Tab to the tabs, arrows between them, Enter and Space pick, focus stays", async ({
  page,
}) => {
  only(["1440"]);
  await setColumn(page, "open");
  await openAt(page, pathOf(LEVELS[0]!), 1440);
  const stays = async (type: string) =>
    (await focusedOn(page)) === `tab ${type}` ? [] : ["focus left the type tabs"];
  for (let i = 0; i < 60 && !(await focusedOn(page)).startsWith("tab "); i += 1)
    await page.keyboard.press("Tab");
  expect(await focusedOn(page)).toBe("tab all");
  for (const [type, key] of [
    ["Condominium", "Enter"],
    [HOUSE, "Space"],
    [VILLA, "Enter"],
  ] as const) {
    await page.keyboard.press("ArrowRight");
    expect(await focusedOn(page)).toBe(`tab ${type}`);
    await page.keyboard.press(key);
    await expect.poll(() => litTab(page)).toBe(type);
    expect(await stays(type)).toEqual([]);
  }
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect.poll(() => litTab(page)).toBe("all");
  expect(await stays("all")).toEqual([]);
  // Red: the focus moved elsewhere by the press.
  await suaTrang(page, () => (document.activeElement as HTMLElement).blur());
  expect(await stays("all")).toEqual(["focus left the type tabs"]);
});

test("AC-8 · room again: the focus on the type's chip goes back to the tabs, any other stays", async ({
  page,
}) => {
  only(["1440"]);
  await setColumn(page, "open");
  const path = pathOf({ types: [HOUSE], statuses: [] }, { record: RECORD_ID });
  const chipButton = page.locator(`[data-chip-field="${TYPE_FIELD}"] button`).first();
  const back = async () =>
    (await focusedOn(page)) === `tab ${HOUSE}` ? [] : ["focus was lost when the room came back"];
  // A record opened by its address takes the focus to its title once, after the rows are shown: a focus this test puts
  // elsewhere before that is taken away on a slow machine.
  const openWithRecord = async () => {
    await openAt(page, path, 1024);
    await expect(page.locator('[data-slot="record-panel-header"] h2')).toBeFocused();
  };
  await openWithRecord();
  await expect(typeScope(page)).toHaveCount(0);
  await chipButton.focus();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(typeTab(page, HOUSE)).toBeVisible();
  await expect.poll(back).toEqual([]);
  // The keyboard elsewhere is left where it is.
  await openWithRecord();
  await page.locator('[data-slot="status-menu"]').filter({ visible: true }).focus();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(typeTab(page, HOUSE)).toBeVisible();
  await page.waitForTimeout(300);
  expect(await focusedOn(page)).toBe("status-menu");
  expect(await back()).toEqual(["focus was lost when the room came back"]);
});

test("AC-8 · a screen reader hears the group, the picked tab and the counts", async ({ page }) => {
  only(["1440"]);
  await setColumn(page, "folded");
  await openAt(page, pathOf({ types: [HOUSE], statuses: [] }), 1440);
  const list = page.getByRole("tablist", { name: CONCEPT });
  await expect(list).toBeVisible();
  await expect(list.getByRole("tab", { selected: true })).toHaveAccessibleName(
    new RegExp(`^${TYPE_WORD.Townhouse}\\s*4$`),
  );
  await expect(list.getByRole("tab")).toHaveCount(4);
});

const axeRules = async (page: Page): Promise<string[]> => {
  await pageReady(page);
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target.join(" ")}`));
};
for (const width of [360, 1440] as const)
  for (const scheme of ["light", "dark"] as const)
    test(`AC-8 · axe at ${width}, ${scheme}: nothing the page without the control does not have`, async ({
      page,
    }) => {
      only([String(width)]);
      await page.emulateMedia({ colorScheme: scheme });
      await openAt(page, pathOf({ types: [HOUSE], statuses: [] }), width);
      const fresh = async () => {
        const now = await axeRules(page);
        await suaTrang(page, () => {
          document.querySelectorAll<HTMLElement>('[data-slot="type-scope"]').forEach((el) => {
            el.hidden = true;
            el.style.setProperty("display", "none", "important");
          });
        });
        const without = new Set(await axeRules(page));
        await suaTrang(page, () => {
          document.querySelectorAll<HTMLElement>('[data-slot="type-scope"]').forEach((el) => {
            el.hidden = false;
            el.style.removeProperty("display");
          });
        });
        return now.filter((p) => !without.has(p)).map((p) => `new axe problem: ${p.split(" ")[0]}`);
      };
      expect(await fresh()).toEqual([]);
      if (width === 1440 && scheme === "light") {
        // Red: a control without a name.
        await suaTrang(page, () => {
          const tab = [...document.querySelectorAll('[data-slot="type-scope"] [role="tab"]')].find(
            (e) => e.getBoundingClientRect().width > 0,
          )!;
          tab.closest('[role="tablist"]')!.setAttribute("role", "group");
        });
        expect(await fresh()).toContainEqual(expect.stringMatching(/^new axe problem: /));
      }
    });

// ─── AC-3 · the address ──────────────────────────────────────────────────────────────────────────────────────────────

interface FirstPaint {
  /** The table's header is in the page at all: without it no column could be missed. */
  header: boolean;
  lit: string | null;
  floor: boolean;
  type: boolean;
  codes: string[];
}
/** The page as the server sent it: a browser that runs no script. */
async function firstPaint(page: Page, url: string): Promise<FirstPaint> {
  const context = await page
    .context()
    .browser()!
    .newContext({
      javaScriptEnabled: false,
      viewport: { width: 1440, height: 900 },
    });
  try {
    const still = await context.newPage();
    await still.goto(url);
    return {
      header: (await still.locator(`th[data-col-id="${CODE_FIELD}"]`).count()) > 0,
      lit: await litTab(still),
      floor: (await still.locator(`th[data-col-id="${FLOOR_FIELD}"]`).count()) > 0,
      type: (await still.locator(`th[data-col-id="${TYPE_FIELD}"]`).count()) > 0,
      codes: (
        await still
          .locator('[data-slot="phone-card"]')
          .evaluateAll((els) => els.map((e) => e.getAttribute("data-row-id")!))
      ).sort(),
    };
  } finally {
    await context.close();
  }
}
const paintProblems = (paint: FirstPaint, codes: readonly string[]) => [
  ...(paint.header ? [] : ["the first paint has no table header"]),
  ...(paint.lit === HOUSE ? [] : [`the first paint lights ${paint.lit}`]),
  ...(paint.floor ? ["the first paint still shows the floor column"] : []),
  ...(paint.type ? ["the first paint still shows the type column"] : []),
  ...(paint.codes.join() === codes.join()
    ? []
    : [`the first paint holds ${paint.codes.join()}, wanted ${codes.join()}`]),
];
const addressProblems = (url: string) => {
  const words = new URL(url).searchParams;
  const known = new Set<string>(Object.values(QUERY_WORD));
  const read = decodeURIComponent(new URL(url).search.replace(/\+/g, " "));
  return [
    ...Object.values(TYPE_WORD)
      .filter((word) => read.includes(word))
      .map((word) => `the address carries a displayed word: ${word}`),
    ...[...words.keys()]
      .filter((word) => !known.has(word))
      .map((word) => `the address has a new word: ${word}`),
  ];
};

test("AC-3 · a tab and a project in the address: a reload and a new window open them, right in the first paint", async ({
  page,
}) => {
  only(["1440"]);
  test.setTimeout(120_000);
  const project = SAMPLE_SUBDIVISIONS[0]!.name;
  await setColumn(page, "open");
  await openAt(page, pathOf(LEVELS[0]!), 1440);
  await typeTab(page, HOUSE).click();
  await page
    .locator('[data-slot="app-shell-second-column"]')
    .getByRole("link", { name: project })
    .first()
    .click();
  await expect(page).toHaveURL(/place=/);
  await expect(page).toHaveURL(/Townhouse/);
  const url = page.url();
  expect(addressProblems(url)).toEqual([]);
  const codes = ["loai-NP-01", "loai-NP-02"];
  expect(await litTab(page)).toBe(HOUSE);

  await page.reload();
  await expect.poll(() => litTab(page)).toBe(HOUSE);
  expect(await columnsDrawn(page)).not.toContain(FLOOR_FIELD);
  const paint = await firstPaint(page, url);
  expect(paintProblems(paint, codes)).toEqual([]);

  // Red: columns set only once the browser runs, and a displayed word in the address.
  expect(paintProblems({ ...paint, floor: true }, codes)).toEqual([
    "the first paint still shows the floor column",
  ]);
  expect(
    addressProblems(url.replace("Townhouse", encodeURIComponent(TYPE_WORD.Townhouse))),
  ).toEqual([`the address carries a displayed word: ${TYPE_WORD.Townhouse}`]);
});

test("AC-3 · a code nobody knows: «Tất cả» lit, every row, and the strip says a filter did not apply", async ({
  page,
}) => {
  only(["1440"]);
  await openAt(page, `/inventory?sample=types&filter=${TYPE_FIELD}:Castle`, 1440);
  expect(await litTab(page)).toBe("all");
  expect(await footerText(page)).toMatch(/^69 /);
  await expect(page.locator('[data-slot="filter-strip"]').filter({ visible: true })).toContainText(
    GRID_COPY.strip.unapplied(1),
  );
});

// ─── AC-2 · a press changes the grid in place ────────────────────────────────────────────────────────────────────────

const PRICE_BOX = "#record-edit-listPrice";
const EDITOR = '[data-slot="cell-editor"]';
interface Typed {
  text: string | null;
  sameBox: boolean;
  sameGrid: boolean;
  record: boolean;
  asks: number;
}
const markPage = (page: Page) =>
  suaTrang(
    page,
    (box) => {
      (document.querySelector(box) as unknown as { mark: number }).mark = 1;
      (document.querySelector('[data-slot="data-region"]') as unknown as { mark: number }).mark = 1;
    },
    PRICE_BOX,
  );
const readTyped = (page: Page): Promise<Typed> =>
  page.evaluate((box) => {
    const marked = (e: Element | null) => (e as unknown as { mark?: number } | null)?.mark === 1;
    const input = document.querySelector<HTMLInputElement>(box);
    return {
      text: input?.value ?? null,
      sameBox: marked(input),
      sameGrid: marked(document.querySelector('[data-slot="data-region"]')),
      record: document.querySelector('[data-slot="record-panel"]') !== null,
      asks: document.querySelectorAll('[data-slot="record-leave"], [role="alertdialog"]').length,
    };
  }, PRICE_BOX);
const typedProblems = (read: Typed, text: string) => [
  ...(read.text === text && read.sameBox && read.record
    ? []
    : ["a type tab press rebuilt the record: typed text lost"]),
  ...(read.sameGrid ? [] : ["a type tab press rebuilt the grid"]),
  ...(read.asks === 0 ? [] : ["a type tab press asked a question"]),
];

test("AC-2 · typing in the open record: three tabs, and every letter stays", async ({ page }) => {
  only(["1440"]);
  test.setTimeout(120_000);
  await setColumn(page, "folded");
  const start = async () => {
    await openAt(page, `/inventory?sample=types&role=ListAgent&record=${RECORD_ID}`, 1440);
    const panel = page.locator('[data-slot="record-panel"]');
    await panel.getByRole("button", { name: "Sửa", exact: true }).first().click();
    await page.locator(PRICE_BOX).fill("7777");
    await markPage(page);
  };
  await start();
  for (const type of [HOUSE, VILLA, null] as const) {
    await typeTab(page, type).click();
    await expect.poll(() => litTab(page)).toBe(type ?? "all");
    expect(typedProblems(await readTyped(page), "7777")).toEqual([]);
    expect(await focusedOn(page)).toBe(`tab ${type ?? "all"}`);
    if (type === HOUSE) await expect(page.locator(`tr[data-row-id="${RECORD_ID}"]`)).toHaveCount(0);
  }
  // The status button changes the grid in place too (row NQ-E): every letter stays.
  await page.locator('[data-slot="status-menu"]').filter({ visible: true }).click();
  await page.locator('[role="menuitemradio"][data-status="Active"]').click();
  await expect(page).toHaveURL(/status=Active/);
  await expect(page.locator('[data-slot="status-menu"]').filter({ visible: true })).toHaveAttribute(
    "data-lit",
    "Active",
  );
  expect(typedProblems(await readTyped(page), "7777")).toEqual([]);
  // Red: the same reading on a page that is drawn anew.
  page.once("dialog", (dialog) => void dialog.accept());
  await page.reload();
  await expect
    .poll(async () => typedProblems(await readTyped(page), "7777"))
    .toContain("a type tab press rebuilt the record: typed text lost");
});

interface CellRead {
  open: boolean;
  /** How far the editor stands from its cell, in px; null when the cell is not on the table. */
  off: number | null;
  text: string | null;
  saves: number;
}
const readCell = (page: Page, id: string): Promise<CellRead> =>
  page.evaluate(
    ({ id, editor, field }) => {
      const el = document.querySelector(editor);
      const cell = document.querySelector(`tr[data-row-id="${id}"] td[data-col-id="${field}"]`);
      const at = (e: Element) => e.getBoundingClientRect();
      return {
        open: el !== null,
        off:
          el && cell
            ? Math.max(Math.abs(at(el).left - at(cell).left), Math.abs(at(el).top - at(cell).top))
            : null,
        text: el?.querySelector("input")?.value ?? null,
        saves: ((window as unknown as { __sampleSaves?: unknown[] }).__sampleSaves ?? []).length,
      };
    },
    { id, editor: EDITOR, field: PRICE_FIELD },
  );
const cellProblems = (read: CellRead, text: string) => [
  ...(read.open ? [] : ["the cell editor closed on a value that still asks"]),
  ...(read.open && (read.off === null || read.off > 1)
    ? ["the cell editor is adrift: its row left the table"]
    : []),
  ...(read.open && read.text !== text ? [`the cell lost its words: ${read.text}`] : []),
];

test("AC-2 · an open cell: a good price is saved first, one that asks keeps the table as it is", async ({
  page,
}) => {
  only(["1440"]);
  test.setTimeout(120_000);
  await setColumn(page, "folded");
  for (const [name, textOf, answer] of [
    ["good", (n: number) => String(Math.round(n * 1.02)), null],
    ["not understood", () => "abc", "Escape"],
    ["three times", (n: number) => String(n * 3), "confirm"],
  ] as const) {
    await openAt(page, "/inventory?sample=types&role=ListAgent", 1440);
    const id = await page.evaluate(() =>
      [...document.querySelectorAll("tbody tr[data-row-id]")]
        .find((r) => /Đang bán/.test((r as HTMLElement).innerText))!
        .getAttribute("data-row-id")!,
    );
    const cell = page.locator(`tr[data-row-id="${id}"] td[data-col-id="${PRICE_FIELD}"]`).first();
    await cell.click({ position: { x: 3, y: 3 } });
    await page.keyboard.press("Enter");
    const input = page.locator(`${EDITOR} input`);
    await input.waitFor();
    const text = textOf(Number((await input.inputValue()).replace(/[^\d]/g, "")));
    await input.fill(text);
    await typeTab(page, HOUSE).click();
    if (answer !== null) {
      await page.waitForTimeout(400);
      const read = await readCell(page, id);
      expect(cellProblems(read, text), name).toEqual([]);
      expect(read.saves, name).toBe(0);
      expect(await litTab(page), name).toBe("all");
      expect(await footerText(page), name).toMatch(/^69 /);
      // Red: the same reading with the row gone from under the editor.
      expect(cellProblems({ ...read, off: null }, text)).toEqual([
        "the cell editor is adrift: its row left the table",
      ]);
      if (answer === "Escape") await input.press("Escape");
      else await page.locator(`${EDITOR} button`, { hasText: "Đổi giá" }).click();
      await expect(page.locator(EDITOR)).toHaveCount(0);
      await typeTab(page, HOUSE).click();
    }
    await expect.poll(() => litTab(page), { message: name }).toBe(HOUSE);
    await expect.poll(() => footerText(page)).toMatch(/^4 \/ 69 /);
    const after = await readCell(page, id);
    expect(after.open, name).toBe(false);
    expect(after.saves, name).toBe(answer === "Escape" ? 0 : 1);
    await expect.poll(() => focusedOn(page)).toBe(`tab ${HOUSE}`);
  }
});

// ─── The pictures of E8 ──────────────────────────────────────────────────────────────────────────────────────────────

test("pictures for E8", async ({ page }) => {
  only(["1440"]);
  test.skip(process.env["THE_LOAI_ANH"] !== "1", "taken only when asked: THE_LOAI_ANH=1");
  test.setTimeout(120_000);
  const out = join("_acceptance", "the-loai-hinh-bang-hang", "evidence");
  mkdirSync(out, { recursive: true });
  const all = { types: [], statuses: [] } as const;
  const house = { types: [HOUSE], statuses: [] } as const;
  const flat = { types: ["Condominium"], statuses: [] } as const;
  const record = { record: RECORD_ID };
  for (const [file, width, column, scheme, path] of [
    ["e8-1-tat-ca-1440", 1440, "open", "light", pathOf(all)],
    ["e8-2-nha-pho-1440-toi", 1440, "open", "dark", pathOf(house)],
    ["e8-3-ho-so-mo-1024", 1024, "folded", "light", pathOf(all, record)],
    ["e8-4-dien-thoai-360", 360, "open", "light", pathOf(all)],
    ["e8-5-nhuong-cho-1024", 1024, "open", "light", pathOf(flat, record)],
  ] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await setColumn(page, column);
    await openAt(page, path, width);
    await page.waitForTimeout(500);
    await chupAnh(page, { path: join(out, `${file}.png`) });
  }
  const sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  writeFileSync(join(out, "e8-sha.txt"), `${sha}\n`);
});
