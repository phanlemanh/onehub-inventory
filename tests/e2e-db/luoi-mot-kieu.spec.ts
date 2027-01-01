// Row BH-7 (_acceptance/luoi-mot-kieu-dong-cong-cu) on this lane's Postgres: the nine grids of the product in one
// signed-in company with a row in each, so the settings tables are measured as people meet them. One test per AC, the
// widths walked inside (the 1440 project). Every check returns or throws the message pinned in evals.yaml, and each has
// its red twin in the same test: the page broken through suaTrang, or a reading changed by hand.
//   BH7_GHI=<file>   writes main's column widths and row-area heights (run on a checkout of main, rang/chay.sh)
//   BH7_MAIN=<file>  reads them back, measured in the same run, with the same browser (E10)
//   BH7_ANH=<folder> takes the pictures of E11
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import type { Role } from "../../src/generated/ontology";
import { projectNameKey } from "../../src/modules/company-config/project-names";
import { seedSampleInventory } from "../db/can-mau";
import { seedSampleSent } from "../db/tin-gui-khach-mau";
import { displayButton, GROUP_TICK, openDisplay } from "../e2e/bang-hang-mot-dong-cong-cu-buoc";
import {
  assertGrids,
  DISPLAY,
  displayOf,
  enterFullScreen,
  fullScreenProblems,
  GRID_LIST,
  lineProblems,
  openGrid,
  readLine,
  sameEdge,
  WIDTHS,
  type Grid,
  type LineRead,
} from "../e2e/luoi-mot-kieu-buoc";
import { chupAnh, suaTrang, themKieu } from "../e2e/sua-trang";
import { ROLES, signInWithCode } from "./dang-nhap-vai";

// eslint-disable-next-line no-empty-pattern -- Playwright needs a destructured first argument
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "1440", "the widths are walked inside the test");
});
test.use({ actionTimeout: 30_000 });

// A worker that replaces one whose test failed makes a company of its own, so one red test does not turn the rest red.
const RUN = `${process.env["E2E_DB_RUN"] ?? process.pid}-${process.env["TEST_WORKER_INDEX"] ?? 0}`;
const WRITE_FILE = process.env["BH7_GHI"];
const MAIN_FILE = process.env["BH7_MAIN"];
const PICTURES = process.env["BH7_ANH"];
const emailOf = (role: Role) => `bh7-${role.toLowerCase()}-${RUN}@example.test`;
const stateOf = (role: Role) => join(tmpdir(), `onehub-e2e-db-bh7-${role}-${RUN}.json`);
/**
 * The buyer's agent has a short name. «Người phụ trách» on Contacts is as wide as the name in it, and that grid fills its place at 1440
 * to the pixel on Linux: with a name longer than «[Tên] ListAgent» it needs the bar that scrolls it, which takes 12 px of the rows.
 */
const nameOf = (role: Role) => (role === "BuyerAgent" ? "[Tên] K" : `[Tên] ${role}`);
const px = (n: number) => String(Math.round(n * 10) / 10);

// ─── the company ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** One person per role, the sample inventory, and rows in every other table. Every name and number is made up. */
async function makeCompany(): Promise<void> {
  const db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
  try {
    const one = async (text: string, values: unknown[]) =>
      (await db.query<{ id: string }>(text, values)).rows[0]!.id;
    const company = await one("insert into companies (name) values ($1) returning id", [
      "[Sàn thử một kiểu lưới]",
    ]);
    const people = {} as Record<Role, string>;
    for (const role of ROLES) {
      people[role] = await one(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [emailOf(role), nameOf(role)],
      );
      await db.query(
        "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
        [company, people[role], nameOf(role), [role]],
      );
    }
    await seedSampleInventory(db, company, { id: people.ListAgent, name: "[Tên] ListAgent" });
    // Looked after by the buyer's agent, who reads on «Đã gửi» only what went to buyers of their own.
    for (const [i, name] of ["[Tên] Khách một", "[Tên] Khách hai", "[Tên] Khách ba"].entries())
      await db.query(
        `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member)
         values ($1, $2, '{Buyer}', $3, $3, $4, $4)`,
        [company, name, `090000007${i}`, people.BuyerAgent],
      );
    // Row ZL-8: what went to buyers from the brokerage's own account, sent by the buyer's agent and read by the team lead too.
    const idsOf = async (table: "contacts" | "listings") =>
      (
        await db.query<{ id: string }>(
          `select id from ${table} where company_id = $1 and removed_at is null order by id`,
          [company],
        )
      ).rows.map((row) => row.id);
    await seedSampleSent(
      db,
      company,
      { id: people.BuyerAgent, name: nameOf("BuyerAgent") },
      { buyers: await idsOf("contacts"), listingIds: await idsOf("listings") },
    );
    for (const [concept, words] of [
      ["BedroomsTotal", "Số phòng ngủ"],
      ["LivingArea", "Diện tích thông thuỷ"],
    ])
      await db.query(
        "insert into company_labels (company_id, concept, label) values ($1, $2, $3)",
        [company, concept, words],
      );
    for (const [code, name, at] of [
      ["huong_ban_cong", "Hướng ban công", 1],
      ["loai_so", "Loại sổ", 2],
    ])
      await db.query(
        "insert into company_fields (company_id, code, name, kind, options, position) values ($1, $2, $3, 'text', '[]'::jsonb, $4)",
        [company, code, name, at],
      );
    for (const raw of ["dang ban", "con hang"])
      await db.query(
        `insert into company_value_aliases (company_id, field, raw, raw_fold, value)
         values ($1, 'Listing.standardStatus', $2, $2, 'Active')`,
        [company, raw],
      );
    for (const code of ["A-101", "A-102"])
      await db.query("insert into company_pending_units (company_id, raw_code) values ($1, $2)", [
        company,
        code,
      ]);
    for (const name of ["[MAU] Khu Một", "[MAU] Khu Hai"])
      await db.query(
        "insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, $3)",
        [company, name, projectNameKey(name)],
      );
    for (const [name, first] of [
      ["[Mẫu] Bảng tuần", "ma can"],
      ["[Mẫu] Bảng tháng", "can"],
    ])
      await db.query(
        `insert into company_import_templates (company_id, name, signature, columns)
         values ($1, $2, array[$3, 'gia'], '[{"skip":true},{"skip":true}]'::jsonb)`,
        [company, name, first],
      );
  } finally {
    await db.end();
  }
}

/** Made once, when the first test that is not skipped asks for it. */
let ready: Promise<void> | undefined;
async function prepare(browser: Browser): Promise<void> {
  await makeCompany();
  for (const role of ROLES) {
    const context = await browser.newContext();
    await signInWithCode(await context.newPage(), emailOf(role));
    await context.storageState({ path: stateOf(role) });
    await context.close();
  }
}
/** A page of its own for one role, at its own place in the browser's memory. The team lead is who opens every grid (row ZL-8). */
async function as(browser: Browser, role: Role = "TeamLead"): Promise<Page> {
  await (ready ??= prepare(browser));
  const context = await browser.newContext({ storageState: stateOf(role) });
  return context.newPage();
}

const visible = (page: Page, slot: string) =>
  page.locator(`[data-slot="${slot}"]`).filter({ visible: true }).first();

/** Walks the list, or a part of it, and fails when a grid was left out. */
async function everyGrid(
  grids: readonly Grid[],
  wanted: number,
  step: (grid: Grid) => Promise<void>,
): Promise<void> {
  let measured = 0;
  for (const grid of grids) {
    await step(grid);
    measured += 1;
  }
  expect(measured).toBe(wanted);
}
const TABLES_ON_PHONE = GRID_LIST.filter((g) => !g.cards);
const OTHERS = GRID_LIST.filter((g) => g.name !== "inventory");

// ─── AC-1 · one layout ───────────────────────────────────────────────────────────────────────────────────────────────

test("AC-1 · one layout: every grid has the same toolbar at 1024 and 1440", async ({ browser }) => {
  test.setTimeout(300_000);
  const page = await as(browser);
  for (const width of WIDTHS) {
    const lines = new Map<string, LineRead>();
    const problems: string[] = [];
    for (const grid of GRID_LIST) {
      await openGrid(page, grid.path, width);
      await expect(visible(page, "full-screen-toggle")).toBeVisible();
      const line = await readLine(page);
      lines.set(grid.path, line);
      problems.push(...lineProblems(grid, line, width));
      console.log(
        `${width} ${grid.path}: display sits ${px(line.right - (displayOf(line)?.right ?? NaN))} px from the edge`,
      );
    }
    console.log(`measured ${lines.size} of ${GRID_LIST.length} grids at ${width}`);
    assertGrids(lines.size);
    expect([...problems, ...sameEdge(lines)]).toEqual([]);

    // Red: one grid sits 12 px further in than the others.
    const bent = new Map(lines);
    const sent = structuredClone(lines.get("/sent")!);
    for (const tool of sent.tools) tool.right -= 12;
    bent.set("/sent", sent);
    expect(sameEdge(bent)).toEqual([
      expect.stringMatching(/^\/sent: display sits \S+ px from the edge, others \S+$/),
    ]);
    bent.delete("/sent");
    expect(() => assertGrids(bent.size)).toThrow(
      `measured ${GRID_LIST.length - 1} of ${GRID_LIST.length} grids`,
    );
  }
});

test("AC-1 · red: a moved, swapped, doubled-line or wordless toolbar is named", async ({
  browser,
}) => {
  test.setTimeout(240_000);
  const page = await as(browser);
  const fields = GRID_LIST.find((g) => g.path === "/settings/fields")!;
  const broken = async (change: () => void) => {
    await openGrid(page, fields.path, 1024);
    await expect(visible(page, "full-screen-toggle")).toBeVisible();
    expect(lineProblems(fields, await readLine(page), 1024)).toEqual([]);
    await suaTrang(page, change);
    return lineProblems(fields, await readLine(page), 1024);
  };
  expect(
    await broken(() => {
      const bar = document.querySelector('[data-slot="region-toolbar"]')!;
      bar.querySelector(".mr-auto")!.append(bar.querySelector('[data-slot="display-menu"]')!);
    }),
  ).toContain("/settings/fields: «Hiển thị» is on the left");
  expect(
    await broken(() => {
      const bar = document.querySelector('[data-slot="region-toolbar"]')!;
      bar.append(bar.querySelector('[data-slot="touch-target"]')!);
    }),
  ).toContain(
    "/settings/fields: order is full-screen-toggle, display-menu, wanted display-menu, full-screen-toggle",
  );
  expect(
    await broken(() => {
      document.querySelector<HTMLElement>('[data-slot="display-menu"] span')!.className = "sr-only";
    }),
  ).toContain("/settings/fields: display button has no words at 1024");
  expect(
    await broken(() => {
      document.querySelector<HTMLElement>(
        '[data-slot="region-toolbar"] [data-slot="touch-target"]',
      )!.style.marginTop = "40px";
      document.querySelector<HTMLElement>('[data-slot="region-toolbar"]')!.style.alignItems =
        "flex-start";
    }),
  ).toContain("/settings/fields: the tools stand on 2 lines");
});

// ─── AC-2 · no column button ─────────────────────────────────────────────────────────────────────────────────────────

/** The old buttons, by their mark and by their words, on the toolbar as it stands. */
async function oldButtons(page: Page, grid: Grid): Promise<string[]> {
  const bar = visible(page, "region-toolbar");
  const marked = await bar
    .locator('[data-slot="columns-toggle"], [data-slot="group-toggle"]')
    .count();
  const named = await bar.getByRole("button", { name: "Cột", exact: true }).count();
  const groups = await bar.getByRole("button", { name: GROUP_TICK }).count();
  return [
    ...(named > 0 || marked > 0 ? [`${grid.path}: still has «Cột»`] : []),
    ...(groups > 0 ? [`${grid.path}: still has a grouping button`] : []),
  ];
}

interface Menu {
  open: boolean;
  heading: boolean;
  ticks: { name: string; on: boolean }[];
}
const readMenu = (page: Page): Promise<Menu> =>
  page.evaluate((heading) => {
    const menu = [...document.querySelectorAll<HTMLElement>('[role="menu"]')].find(
      (el) => !el.hasAttribute("data-closed") && el.checkVisibility(),
    );
    return {
      open: menu !== undefined,
      heading:
        [...(menu?.querySelectorAll("*") ?? [])].some((el) => el.textContent?.trim() === heading) ??
        false,
      ticks: [...(menu?.querySelectorAll('[role="menuitemcheckbox"]') ?? [])].map((el) => ({
        name: (el.textContent ?? "").trim(),
        on: el.getAttribute("aria-checked") === "true",
      })),
    };
  }, GRID_COPY.sheet.columnsMenu);

/** The data columns drawn; the row numbers and the «…» have no header of their own. */
const shownColumns = (page: Page): Promise<number> =>
  page.locator('[data-slot="data-region-body"] thead [data-slot="sheet-header"]').count();

/** `columns`: how many the grid draws now. The first cannot be hidden, so the menu ticks one fewer. */
function menuProblems(grid: Grid, menu: Menu, columns: number): string[] {
  if (!menu.open) return [`${grid.path}: display menu closed on tick`];
  const out: string[] = [];
  const [first, ...rest] = menu.ticks;
  const groups = first !== undefined && GROUP_TICK.test(first.name);
  if (groups !== (grid.name === "inventory"))
    out.push(`${grid.path}: grouping is ${groups ? "" : "not "}the first tick`);
  if (!menu.heading) out.push(`${grid.path}: no «${GRID_COPY.sheet.columnsMenu}»`);
  const on = (groups ? rest : menu.ticks).filter((t) => t.on).length;
  if (on !== columns - 1)
    out.push(`${grid.path}: menu lists ${on} columns, grid has ${columns - 1}`);
  return out;
}

test("AC-2 · no column button: the columns are ticked in «Hiển thị», and the menu stays open", async ({
  browser,
}) => {
  test.setTimeout(300_000);
  const page = await as(browser);
  await everyGrid(GRID_LIST, GRID_LIST.length, async (grid) => {
    await openGrid(page, grid.path, 1440);
    expect(await oldButtons(page, grid)).toEqual([]);
    await openDisplay(page);
    const all = await shownColumns(page);
    const menu = await readMenu(page);
    console.log(`${grid.path}: ${all} columns drawn, ${menu.ticks.length} ticks`);
    expect(menuProblems(grid, menu, all)).toEqual([]);
    const last = page.getByRole("menuitemcheckbox", { checked: true }).last();
    const word = (await last.textContent())!.trim();
    const tick = page.getByRole("menuitemcheckbox", { name: word, exact: true });
    await tick.click();
    await expect.poll(() => shownColumns(page)).toBe(all - 1);
    expect(menuProblems(grid, await readMenu(page), all - 1)).toEqual([]);
    await tick.click();
    await expect.poll(() => shownColumns(page)).toBe(all);
    expect(menuProblems(grid, await readMenu(page), all)).toEqual([]);
    await page.keyboard.press("Escape");
    // Nothing fits the filter: the way back to the columns is still there.
    const rows = page.locator('[data-slot="data-region-body"] tr[data-row-id]');
    await page
      .locator('[data-slot="data-region-body"] [data-slot="column-filter"] input')
      .first()
      .fill("zzzz");
    await expect(rows).toHaveCount(0);
    await expect(displayButton(page)).toBeVisible();
  });

  // Red: the old button back on the line, a menu that shut, a tick that is missing.
  const contacts = GRID_LIST.find((g) => g.path === "/contacts")!;
  await openGrid(page, contacts.path, 1440);
  await openDisplay(page);
  const all = await shownColumns(page);
  const menu = await readMenu(page);
  expect(menuProblems(contacts, { ...menu, ticks: menu.ticks.slice(1) }, all)).toEqual([
    `/contacts: menu lists ${all - 2} columns, grid has ${all - 1}`,
  ]);
  await page.keyboard.press("Escape");
  await expect(page.locator('[role="menu"]')).toHaveCount(0);
  expect(menuProblems(contacts, await readMenu(page), all)).toEqual([
    "/contacts: display menu closed on tick",
  ]);
  await suaTrang(page, () => {
    const old = document.createElement("button");
    old.textContent = "Cột";
    document.querySelector('[data-slot="region-toolbar"]')!.prepend(old);
  });
  expect(await oldButtons(page, contacts)).toEqual(["/contacts: still has «Cột»"]);
});

// ─── AC-3 · phone ────────────────────────────────────────────────────────────────────────────────────────────────────

/** A finger 20 px off the middle of «Hiển thị», above and below, opens its menu; the menu stays on the screen. */
async function tapProblems(page: Page, grid: Grid): Promise<string[]> {
  const out: string[] = [];
  for (const off of [-20, 20]) {
    const box = (await displayButton(page).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2 + off);
    const opened = await page
      .getByRole("menuitemcheckbox")
      .first()
      .waitFor({ timeout: 3_000 })
      .then(
        () => true,
        () => false,
      );
    if (!opened) {
      out.push(`${grid.path}: tap 20 px from the centre missed`);
      continue;
    }
    await page.waitForFunction(() =>
      document.getAnimations().every((a) => a.playState !== "running"),
    );
    const menu = (await page.locator('[role="menu"]').boundingBox())!;
    if (menu.x < 0 || menu.x + menu.width > 360) out.push("menu runs past the screen");
    await page.keyboard.press("Escape");
    await expect(page.locator('[role="menu"]')).toHaveCount(0);
  }
  return out;
}

test("AC-3 · phone: «Hiển thị» at the right with its words and 44 px for a finger", async ({
  browser,
}) => {
  test.setTimeout(240_000);
  const page = await as(browser);
  // Two draw cards on a phone: «inventory» and «pending-projects».
  await everyGrid(TABLES_ON_PHONE, GRID_LIST.length - 2, async (grid) => {
    await openGrid(page, grid.path, 360);
    expect(lineProblems(grid, await readLine(page), 360, { phone: true })).toEqual([]);
    const target = await page
      .locator('[data-slot="touch-target"][data-spill]')
      .filter({ has: displayButton(page) })
      .evaluate((el) => {
        const area = getComputedStyle(el, "::before");
        return { width: parseFloat(area.width), height: parseFloat(area.height) };
      });
    console.log(`${grid.path}: finger area ${px(target.width)} × ${px(target.height)}`);
    expect(target.width).toBeGreaterThanOrEqual(44);
    expect(target.height).toBeGreaterThanOrEqual(44);
    expect(await tapProblems(page, grid)).toEqual([]);
  });

  const labels = GRID_LIST.find((g) => g.path === "/settings/labels")!;
  await openGrid(page, labels.path, 360);
  await themKieu(page, { content: '[role="menu"] { translate: 60px 0 !important; }' });
  expect(await tapProblems(page, labels)).toContain("menu runs past the screen");
  await openGrid(page, labels.path, 360);
  await themKieu(page, {
    content: '[data-slot="touch-target"][data-spill]::before { display: none !important; }',
  });
  expect(await tapProblems(page, labels)).toEqual([
    "/settings/labels: tap 20 px from the centre missed",
    "/settings/labels: tap 20 px from the centre missed",
  ]);
  await suaTrang(page, () => {
    document.querySelector<HTMLElement>('[data-slot="display-menu"] span')!.className = "sr-only";
  });
  expect(lineProblems(labels, await readLine(page), 360, { phone: true })).toContain(
    "/settings/labels: display button has no words at 360",
  );
});

// ─── AC-4 · top line ─────────────────────────────────────────────────────────────────────────────────────────────────

interface Frame {
  top: string;
  foot: string;
  topWidth: number;
  footWidth: number;
  rows: number;
  page: number;
}
/** The line above the grid, the line above its foot, the height its rows have, and how tall the page is. */
const readFrame = (page: Page): Promise<Frame> =>
  page.evaluate(() => {
    const region = [...document.querySelectorAll<HTMLElement>('[data-slot="data-region"]')].find(
      (el) => el.checkVisibility(),
    )!;
    const line = (slot: string) =>
      getComputedStyle(region.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!);
    const [grid, foot] = [line("data-region-grid"), line("region-footer")];
    return {
      top: grid.borderTopColor,
      foot: foot.borderTopColor,
      topWidth: parseFloat(grid.borderTopWidth),
      footWidth: parseFloat(foot.borderTopWidth),
      rows: region.querySelector<HTMLElement>(
        '[data-slot="data-region-grid"] [data-slot="scroll-area-viewport"]',
      )!.clientHeight,
      page: document.documentElement.scrollHeight,
    };
  });

/**
 * The height the rows have on main, in pixels, by address: [1024 × 768, 1440 × 900]. Read by rang/chay.sh on a checkout of
 * main (`do-main`) and written here by hand. A height does not follow the letters' width, so it holds on every machine.
 */
const MAIN_ROWS: Readonly<Record<string, readonly [number, number]>> = {
  "/inventory": [521, 653],
  "/contacts": [521, 665],
  // Row ZL-8 gave this one other columns: at 1024 they no longer fit, so the bar that scrolls them sideways takes 12 px, as on
  // the two above.
  "/sent": [521, 665],
  "/settings/labels": [533, 665],
  "/settings/fields": [533, 665],
  "/settings/aliases": [533, 665],
  "/settings/pending-units": [533, 665],
  // Row DT-11 added this one: main has no height for it, so these two are borrowed from its neighbours in Settings until
  // it is measured. A grid that measures otherwise is changed, not the numbers.
  "/settings/pending-projects": [533, 665],
  "/settings/templates": [533, 665],
};

function frameProblems(
  grid: Pick<Grid, "path">,
  now: Frame,
  bare: Frame,
  main: number | undefined,
): string[] {
  const out: string[] = [];
  if (now.topWidth < 1 || now.topWidth !== now.footWidth || now.top !== now.foot)
    out.push(`${grid.path}: grid has no top line`);
  if (now.rows !== bare.rows) out.push(`${grid.path}: rows area lost ${bare.rows - now.rows} px`);
  if (now.page !== bare.page) out.push(`${grid.path}: the page grew ${now.page - bare.page} px`);
  if (main === undefined) out.push(`${grid.path}: no height of main to compare`);
  else if (now.rows < main) out.push(`${grid.path}: rows area ${now.rows} px, main ${main}`);
  return out;
}

/** The same page without the line, then as it was: the line may cost neither the rows nor the page a pixel. */
async function frames(page: Page): Promise<[now: Frame, bare: Frame]> {
  const now = await readFrame(page);
  await suaTrang(page, () => {
    const el = document.querySelector<HTMLElement>('[data-slot="data-region-grid"]')!;
    el.style.borderTopWidth = "0";
    el.style.marginTop = "0";
  });
  await page.waitForTimeout(100);
  const bare = await readFrame(page);
  await suaTrang(page, () => {
    const el = document.querySelector<HTMLElement>('[data-slot="data-region-grid"]')!;
    el.style.borderTopWidth = "";
    el.style.marginTop = "";
  });
  await page.waitForTimeout(100);
  return [now, bare];
}

test("AC-4 · top line: every grid has the line of its foot on top, and no row area is shorter", async ({
  browser,
}) => {
  test.setTimeout(300_000);
  const page = await as(browser);
  for (const [i, width] of WIDTHS.entries())
    await everyGrid(GRID_LIST, GRID_LIST.length, async (grid) => {
      await openGrid(page, grid.path, width);
      const [now, bare] = await frames(page);
      const main = MAIN_ROWS[grid.path]?.[i];
      console.log(
        `${width} ${grid.path}: line ${now.topWidth} px ${now.top}, foot ${now.footWidth} px ${now.foot}; rows ${now.rows} px, main ${main}`,
      );
      expect(frameProblems(grid, now, bare, main)).toEqual([]);
    });

  // Red, on one grid: no line, a line that takes a pixel of its own, a toolbar 8 px taller.
  const labels = GRID_LIST.find((g) => g.path === "/settings/labels")!;
  await openGrid(page, labels.path, 1440);
  const [now, bare] = await frames(page);
  expect(frameProblems(labels, bare, bare, now.rows)).toEqual([
    "/settings/labels: grid has no top line",
  ]);
  expect(frameProblems(labels, { ...now, rows: now.rows - 1 }, bare, 0)).toEqual([
    "/settings/labels: rows area lost 1 px",
  ]);
  expect(frameProblems(labels, now, bare, undefined)).toEqual([
    "/settings/labels: no height of main to compare",
  ]);
  await suaTrang(page, () => {
    document.querySelector<HTMLElement>('[data-slot="region-toolbar"]')!.style.paddingBottom =
      "8px";
  });
  await expect
    .poll(async () => {
      const taller = await readFrame(page);
      return frameProblems(labels, taller, taller, now.rows);
    })
    .toEqual([`/settings/labels: rows area ${now.rows - 8} px, main ${now.rows}`]);
});

// ─── AC-5 · head action ──────────────────────────────────────────────────────────────────────────────────────────────

interface HeadRead {
  words: string[];
  heights: number[];
  icons: number;
  /** From the button to the right side of the page head; null when there is none. */
  gap: number | null;
}
const readHead = (page: Page): Promise<HeadRead> =>
  page.evaluate(() => {
    const head = document.querySelector<HTMLElement>('[data-slot="page-header"]')!;
    const buttons = [
      ...head.querySelectorAll<HTMLElement>(
        '[data-slot="page-header-action"] :is(button, a[href])',
      ),
    ].filter((el) => el.checkVisibility());
    const last = buttons.at(-1);
    return {
      words: buttons.map((el) => (el.textContent ?? "").trim()),
      heights: buttons.map((el) => el.getBoundingClientRect().height),
      icons: buttons.filter((el) => el.querySelector("svg")).length,
      gap: last ? head.getBoundingClientRect().right - last.getBoundingClientRect().right : null,
    };
  });

function headProblems(reads: ReadonlyMap<string, HeadRead>, width: number): string[] {
  const all = [...reads].flatMap(([path, r]) => r.heights.map((h) => [path, h] as const));
  const sorted = all.map(([, h]) => h).sort((a, b) => a - b);
  const usual = sorted[Math.floor(sorted.length / 2)];
  return [
    ...(all.length === 0 ? ["no head button was read"] : []),
    ...all
      .filter(([, h]) => h !== usual)
      .map(([path, h]) => `${path}: head button is ${px(h)} px, others ${px(usual!)}`),
    ...[...reads].flatMap(([path, r]) => [
      ...(r.icons > 0 ? [`${path}: head button carries an icon`] : []),
      ...(width >= 768 && r.gap !== null && Math.abs(r.gap) > 1
        ? [`${path}: head button is ${px(r.gap)} px from the edge`]
        : []),
    ]),
  ];
}

test("AC-5 · head action: one size, no icon, at the right, for the roles that had it", async ({
  browser,
}) => {
  test.setTimeout(420_000);
  const withHead = GRID_LIST.filter((g) => g.head);
  for (const width of [1440, 360]) {
    const page = await as(browser);
    const reads = new Map<string, HeadRead>();
    // Two have no main button: «layer-templates» and «pending-projects».
    await everyGrid(withHead, GRID_LIST.length - 2, async (grid) => {
      await openGrid(page, grid.path, width);
      const read = await readHead(page);
      console.log(`${width} ${grid.path}: ${read.words.join()} ${read.heights.map(px).join()} px`);
      reads.set(grid.path, read);
    });
    expect(headProblems(reads, width)).toEqual([]);
    const sent = reads.get("/sent")!;
    expect(headProblems(new Map(reads).set("/sent", { ...sent, heights: [32] }), width)).toEqual([
      `/sent: head button is 32 px, others ${px(sent.heights[0]!)}`,
    ]);
    await suaTrang(page, () => {
      document
        .querySelector('[data-slot="page-header-action"] :is(button, a[href])')!
        .append(document.createElementNS("http://www.w3.org/2000/svg", "svg"));
    });
    const last = withHead.at(-1)!.path;
    expect(headProblems(new Map(reads).set(last, await readHead(page)), width)).toEqual([
      `${last}: head button carries an icon`,
    ]);
  }
  // Who sees it, role by role. A role kept out of the screen has no grid and no button there.
  for (const role of ROLES) {
    const page = await as(browser, role);
    const seen: string[] = [];
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const grid of GRID_LIST) {
      if (grid.blocked?.includes(role)) {
        await page.goto(grid.path);
        await expect(page.locator('[data-slot="page-state"][data-kind="forbidden"]')).toBeVisible();
        continue;
      }
      await openGrid(page, grid.path, 1440);
      const want = grid.head?.roles.includes(role) ? [grid.head.words] : [];
      expect((await readHead(page)).words, `${role} on ${grid.path}`).toEqual(want);
      seen.push(`${grid.path} ${want.join() || "none"}`);
    }
    console.log(`${role}: ${seen.join("; ")}`);
    expect(seen.length).toBe(GRID_LIST.filter((g) => !g.blocked?.includes(role)).length);
  }
});

// ─── AC-6 · full screen of a settings table ──────────────────────────────────────────────────────────────────────────

test("AC-6 · record and full screen: a settings table keeps its main button in full screen", async ({
  browser,
}) => {
  const labels = GRID_LIST.find((g) => g.path === "/settings/labels")!;
  const page = await as(browser);
  for (const width of WIDTHS) {
    await openGrid(page, labels.path, width);
    await enterFullScreen(page);
    await expect(async () =>
      expect(await fullScreenProblems(page, labels, width)).toEqual([]),
    ).toPass({ timeout: 5_000 });
  }
  await suaTrang(
    page,
    (words) => {
      for (const el of document.querySelectorAll<HTMLElement>(
        '[data-slot="region-toolbar"] button',
      ))
        if (el.textContent?.trim() === words) el.style.display = "none";
    },
    labels.head!.words,
  );
  expect(await fullScreenProblems(page, labels, 1440)).toEqual([
    "/settings/labels: no head action in full screen",
  ]);
});

// ─── AC-7 · keys and axe ─────────────────────────────────────────────────────────────────────────────────────────────

async function focusProblems(page: Page, grid: Grid): Promise<string[]> {
  return page.evaluate((path) => {
    const on = document.activeElement as HTMLElement | null;
    if (!on || on === document.body) return [`${path}: focus went to body`];
    return on.dataset["slot"] === "display-menu"
      ? []
      : [`${path}: focus went to ${on.dataset["slot"] ?? on.tagName}`];
  }, grid.path);
}

async function severe(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`);
}

/** The words of the menu line that holds the focus, or null when the focus is not on one. */
const focusedTick = (page: Page): Promise<string | null> =>
  page.evaluate(() => {
    const el = document.activeElement;
    return el?.getAttribute("role") === "menuitemcheckbox" ? (el.textContent ?? "").trim() : null;
  });

test("AC-7 · keys and axe: «Hiển thị» by keyboard alone, its name, light and dark", async ({
  browser,
}) => {
  test.setTimeout(600_000);
  const page = await as(browser);
  let scans = 0;
  await everyGrid(GRID_LIST, GRID_LIST.length, async (grid) => {
    await openGrid(page, grid.path, 1440);
    const display = displayButton(page);
    await expect(display).toHaveAccessibleName(DISPLAY);
    // Tab gets there from the stop before it.
    await display.focus();
    await page.keyboard.press("Shift+Tab");
    await expect(display).not.toBeFocused();
    await page.keyboard.press("Tab");
    await expect(display).toBeFocused();
    const all = await shownColumns(page);
    await page.keyboard.press("Enter");
    // Each key waits for the state it makes, never for time: a key pressed before the menu holds the focus, or before the
    // grid has drawn the last tick, lands on another line and hides a second column.
    const ticks = page.getByRole("menuitemcheckbox");
    await ticks.first().waitFor();
    await expect.poll(() => focusedTick(page)).not.toBeNull();
    await page.keyboard.press("End");
    await expect(ticks.last()).toBeFocused();
    const last = await focusedTick(page);
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => focusedTick(page)).not.toBeNull();
    await page.keyboard.press("ArrowUp");
    await expect.poll(() => focusedTick(page)).toBe(last);
    const before = await readMenu(page);
    await page.keyboard.press("Space");
    await expect.poll(async () => (await readMenu(page)).ticks).not.toEqual(before.ticks);
    await expect.poll(() => shownColumns(page)).toBe(all - 1);
    expect((await readMenu(page)).open, `${grid.path}: display menu closed on tick`).toBe(true);
    await expect.poll(() => focusedTick(page)).toBe(last);
    await page.keyboard.press("Space");
    await expect.poll(() => shownColumns(page)).toBe(all);
    expect((await readMenu(page)).ticks).toEqual(before.ticks);
    await page.keyboard.press("Escape");
    await expect(page.locator('[role="menu"]')).toHaveCount(0);
    expect(await focusProblems(page, grid)).toEqual([]);
    await page.keyboard.press("Space");
    await page.getByRole("menuitemcheckbox").first().waitFor();
    await page.keyboard.press("Escape");
    await expect(page.locator('[role="menu"]')).toHaveCount(0);
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      const html = page.locator("html");
      if (scheme === "dark") await expect(html).toHaveClass(/\bdark\b/);
      else await expect(html).not.toHaveClass(/\bdark\b/);
      for (const open of [false, true]) {
        if (open) await openDisplay(page);
        await page.waitForFunction(() =>
          document.getAnimations().every((a) => a.playState !== "running"),
        );
        expect(await severe(page), `${grid.path} ${scheme}, menu ${open}`).toEqual([]);
        scans += 1;
      }
      await page.keyboard.press("Escape");
      await expect(page.locator('[role="menu"]')).toHaveCount(0);
    }
    await page.emulateMedia({ colorScheme: "light" });
  });
  console.log(`axe scans: ${scans}`);
  expect(scans).toBe(4 * GRID_LIST.length);

  // Red: the focus lost, the name gone.
  const last = GRID_LIST.at(-1)!;
  await displayButton(page).focus();
  expect(await focusProblems(page, last)).toEqual([]);
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  expect(await focusProblems(page, last)).toEqual([`${last.path}: focus went to body`]);
  await suaTrang(page, () => {
    document.querySelector('[data-slot="display-menu"] span')!.remove();
  });
  expect(lineProblems(last, await readLine(page), 1440)).toContain("display button has no name");
});

// ─── AC-10 · column width ────────────────────────────────────────────────────────────────────────────────────────────

interface Column {
  id: string;
  title: string;
  width: number;
  pinned: boolean;
  edge: boolean;
}
const readColumns = (page: Page): Promise<Column[]> =>
  page
    .locator('[data-slot="data-region-body"] thead tr:first-child th[data-col-id]')
    .evaluateAll((all) =>
      (all as HTMLElement[]).map((th) => ({
        id: th.dataset["colId"]!,
        title: (
          th.querySelector('[data-slot="sheet-header"]')?.firstElementChild?.textContent ??
          th.textContent ??
          ""
        ).trim(),
        width: th.getBoundingClientRect().width,
        pinned: th.hasAttribute("data-pinned"),
        edge: th.querySelector('[data-slot="column-resize-handle"]') !== null,
      })),
    );
const edgeOf = (page: Page, id: string) =>
  page.locator(
    `[data-slot="data-region-body"] thead th[data-col-id="${id}"] [data-slot="column-resize-handle"]`,
  );
/**
 * The columns a person drags: those that scroll with the grid, or, on a table so short that every column stands still,
 * the ones that stand.
 */
function draggable(grid: Pick<Grid, "path">, columns: readonly Column[]): Column[] {
  const edged = columns.filter((c) => c.edge);
  if (edged.length === 0) throw new Error(`${grid.path}: no resize handle`);
  const scrolling = edged.filter((c) => !c.pinned);
  return scrolling.length > 0 ? scrolling : edged;
}

/** Which columns moved, and by how much. Boxes are read to a tenth of a pixel. */
function moved(before: readonly Column[], after: readonly Column[]): [title: string, by: number][] {
  return before.flatMap((c, i) => {
    const by = after[i]!.width - c.width;
    return Math.abs(by) > 0.1 ? [[c.title, by] as [string, number]] : [];
  });
}

/**
 * One column took `by` pixels and the others stayed. The columns right of it may share out room the grid had to spare
 * (BH-5's rule, so the table still fills the grid): those on its left never move, and none moves once there is no room.
 */
function tookProblems(
  grid: Pick<Grid, "path">,
  before: readonly Column[],
  after: readonly Column[],
  id: string,
  by: number,
): string[] {
  const at = before.findIndex((c) => c.id === id);
  const took = after[at]!.width - before[at]!.width;
  const out: string[] = [];
  if (Math.abs(took - by) > 2)
    out.push(`${grid.path}: ${before[at]!.title} took ${px(took)} px, wanted ${by}`);
  const left = moved(before.slice(0, at), after.slice(0, at));
  for (const [title] of left) out.push(`${grid.path}: ${title}, left of the edge, moved`);
  const right = moved(before.slice(at + 1), after.slice(at + 1));
  for (const [title, gave] of right)
    if (gave > 0.1) out.push(`${grid.path}: ${title} grew ${px(gave)} px with its neighbour`);
  return out;
}

async function dragEdge(page: Page, id: string, by: number): Promise<void> {
  const edge = edgeOf(page, id);
  await edge.scrollIntoViewIfNeeded();
  const box = (await edge.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + by / 2, y, { steps: 4 });
  await page.mouse.move(x + by, y, { steps: 4 });
  await page.mouse.up();
  await page.mouse.move(5, 5);
}

const RESET = GRID_COPY.sheet.resetWidths;
/** Whether «Hiển thị» offers the automatic widths back; the menu is shut again after. */
async function offersReset(page: Page): Promise<boolean> {
  await openDisplay(page);
  const found = (await page.getByRole("menuitem", { name: RESET, exact: true }).count()) === 1;
  await page.keyboard.press("Escape");
  await expect(page.locator('[role="menu"]')).toHaveCount(0);
  return found;
}
async function reload(page: Page, grid: Grid, width: number): Promise<Column[]> {
  await openGrid(page, grid.path, width);
  return readColumns(page);
}
const widthOf = (columns: readonly Column[], id: string) => columns.find((c) => c.id === id)!.width;

function keptProblems(grid: Pick<Grid, "path">, was: readonly Column[], now: readonly Column[]) {
  return moved(was, now).length > 0 ? [`${grid.path}: width lost on reload`] : [];
}

for (const width of WIDTHS)
  test(`AC-10 · column width: every other grid can be dragged and remembers its own, ${width}`, async ({
    browser,
  }) => {
    test.setTimeout(420_000);
    const page = await as(browser);
    const auto = new Map<string, Column[]>();
    for (const grid of OTHERS) auto.set(grid.path, await reload(page, grid, width));
    const dragged = new Map<string, Column[]>();
    /** Every grid already dragged leaves the next one alone; after the last, each still has what it was given. */
    let before = "";
    const leaks = (grid: Grid, now: readonly Column[], want: readonly Column[]) =>
      moved(want, now).length > 0 ? [`width of ${before} leaked into ${grid.path}`] : [];

    await everyGrid(OTHERS, GRID_LIST.length - 1, async (grid) => {
      const own = auto.get(grid.path)!;
      const fresh = await reload(page, grid, width);
      expect(leaks(grid, fresh, own)).toEqual([]);
      const scroll = draggable(grid, fresh);
      console.log(
        `${width} ${grid.path}: ${fresh.map((c) => `${c.title} ${px(c.width)}${c.pinned ? " still" : ""}${c.edge ? " edge" : ""}`).join(" | ")}`,
      );
      expect(await offersReset(page)).toBe(false);

      await dragEdge(page, scroll[0]!.id, 60);
      const pulled = await readColumns(page);
      console.log(
        `${width} ${grid.path}: ${scroll[0]!.title} ${px(scroll[0]!.width)} → ${px(widthOf(pulled, scroll[0]!.id))}; others ${
          moved(fresh, pulled)
            .slice(1)
            .map(([t, n]) => `${t} ${px(n)}`)
            .join(", ") || "stay"
        }`,
      );
      expect(tookProblems(grid, fresh, pulled, scroll[0]!.id, 60)).toEqual([]);

      // The last column has nobody on its right to share with: it alone changes.
      const end = scroll.at(-1)!;
      await edgeOf(page, end.id).focus();
      await page.keyboard.press("ArrowRight");
      await expect
        .poll(async () => moved(pulled, await readColumns(page)).length)
        .toBeGreaterThan(0);
      const stepped = await readColumns(page);
      expect(tookProblems(grid, pulled, stepped, end.id, 16)).toEqual([]);
      expect(moved(pulled, stepped)).toHaveLength(1);

      const back = await reload(page, grid, width);
      expect(keptProblems(grid, stepped, back)).toEqual([]);

      expect(await offersReset(page)).toBe(true);
      await openDisplay(page);
      await page.getByRole("menuitem", { name: RESET, exact: true }).click();
      await expect
        .poll(async () => moved(own, await readColumns(page)), { timeout: 5_000 })
        .toEqual([]);
      expect(await offersReset(page)).toBe(false);

      // Dragged again and left so, for the tables that come after.
      await dragEdge(page, scroll[0]!.id, 60);
      dragged.set(grid.path, await readColumns(page));
      before = grid.path;
    });
    for (const grid of OTHERS)
      expect(leaks(grid, await reload(page, grid, width), dragged.get(grid.path)!)).toEqual([]);

    // Red: no edge; two tables on one memory; the memory gone before the reload; a drag that took nothing.
    const [contacts, sent] = OTHERS as [Grid, Grid];
    await page.evaluate((to) => {
      const id = [
        ...document.querySelectorAll<HTMLElement>(
          'thead th[data-col-id]:has([data-slot="column-resize-handle"])',
        ),
      ].at(-1)!.dataset["colId"]!;
      localStorage.setItem(`onehub:column-widths:${to}`, JSON.stringify({ [id]: 400 }));
    }, OTHERS.at(-1)!.name);
    const last = OTHERS.at(-1)!;
    before = contacts.path;
    expect(leaks(last, await reload(page, last, width), dragged.get(last.path)!)).toEqual([
      `width of ${contacts.path} leaked into ${last.path}`,
    ]);
    const held = await reload(page, sent, width);
    await page.evaluate(() => localStorage.clear());
    const lost = await reload(page, sent, width);
    expect(keptProblems(sent, held, lost)).toEqual(["/sent: width lost on reload"]);
    const some = draggable(sent, lost)[0]!;
    expect(tookProblems(sent, lost, lost, some.id, 60)).toEqual([
      `/sent: ${some.title} took 0 px, wanted 60`,
    ]);
    await suaTrang(page, () => {
      for (const el of document.querySelectorAll('[data-slot="column-resize-handle"]')) el.remove();
    });
    expect(() => draggable(sent, [])).toThrow("/sent: no resize handle");
    const bare = await readColumns(page);
    expect(() => draggable(sent, bare)).toThrow("/sent: no resize handle");
  });

test("AC-10 · column width: no edge on a phone", async ({ browser }) => {
  const page = await as(browser);
  // Two draw cards on a phone: «inventory» and «pending-projects».
  await everyGrid(TABLES_ON_PHONE, GRID_LIST.length - 2, async (grid) => {
    const columns = await reload(page, grid, 360);
    expect(columns.length).toBeGreaterThan(1);
    expect(columns.filter((c) => c.edge).map((c) => c.title)).toEqual([]);
  });
});

/** Written on main's checkout, read on this one: the widths with nothing dragged, and the height the rows have. */
interface MainRead {
  widths: Record<string, [title: string, width: number][]>;
  rows: Record<string, number>;
}
async function measure(page: Page): Promise<MainRead> {
  const out: MainRead = { widths: {}, rows: {} };
  for (const width of WIDTHS)
    for (const grid of GRID_LIST) {
      const columns = await reload(page, grid, width);
      out.widths[`${grid.path} ${width}`] = columns.map((c) => [c.title, c.width]);
      out.rows[`${grid.path} ${width}`] = (await readFrame(page)).rows;
    }
  return out;
}
function widthProblems(now: MainRead, main: MainRead): string[] {
  const out: string[] = [];
  const places = OTHERS.flatMap((g) => WIDTHS.map((w) => [g.path, `${g.path} ${w}`] as const));
  for (const [path, place] of places) {
    const was = main.widths[place];
    if (!was || was.length < 3) {
      out.push(`${place}: not read on main`);
      continue;
    }
    const is = now.widths[place]!;
    if (is.length !== was.length) out.push(`${path}: ${is.length} columns, main ${was.length}`);
    for (const [i, [title, w]] of was.entries())
      if (is[i] && (is[i][0] !== title || Math.abs(is[i][1] - w) > 0.05))
        out.push(`${path}: column ${is[i][0]} is ${px(is[i][1])} px, main ${px(w)}`);
  }
  return out;
}

test("main · widths and heights with nothing dragged", async ({ browser }) => {
  test.skip(
    !WRITE_FILE && !(MAIN_FILE && existsSync(MAIN_FILE)),
    "needs main's numbers, measured in the same run by rang/chay.sh E10",
  );
  test.setTimeout(300_000);
  const now = await measure(await as(browser));
  if (WRITE_FILE) {
    writeFileSync(WRITE_FILE, JSON.stringify(now, null, 2));
    return;
  }
  const main = JSON.parse(readFileSync(MAIN_FILE!, "utf8")) as MainRead;
  for (const [place, list] of Object.entries(main.widths))
    console.log(`main ${place}: ${list.map(([t, w]) => `${t} ${px(w)}`).join(", ")}`);
  expect(widthProblems(now, main)).toEqual([]);
  // The heights AC-4 holds are the ones main has today.
  for (const [i, width] of WIDTHS.entries())
    for (const grid of GRID_LIST)
      expect(MAIN_ROWS[grid.path]?.[i], `${grid.path} ${width}`).toBe(
        main.rows[`${grid.path} ${width}`],
      );
  const off = structuredClone(now);
  off.widths["/sent 1440"]![1]![1] += 1;
  expect(widthProblems(off, main)).toEqual([
    expect.stringMatching(/^\/sent: column .+ is \S+ px, main \S+$/),
  ]);
  const { "/sent 1024": _, ...rest } = main.widths;
  expect(widthProblems(now, { ...main, widths: rest })).toEqual(["/sent 1024: not read on main"]);
});

// ─── pictures for E11 ────────────────────────────────────────────────────────────────────────────────────────────────

test("pictures: the eight grids, a menu, a record, dark", async ({ browser }) => {
  test.skip(!PICTURES, "only for the evidence folder");
  test.setTimeout(300_000);
  mkdirSync(PICTURES!, { recursive: true });
  const page = await as(browser);
  // Shots are taken once motion has settled: a frame caught while the record panel slides in shows the page through
  // it, which reads as the panel covering a button.
  const take = (name: string) =>
    chupAnh(page, {
      path: join(PICTURES!, `${name}.png`),
      style: "nextjs-portal { display: none !important; }",
      animations: "disabled",
    });
  const short = (grid: Grid) => grid.path.split("/").at(-1)!;
  // After this row, every width of the grid family, for the screen proof's pairs beside the reference screen.
  const widths = process.env["BH7_ANH_TRUOC"] ? [1440, 360] : [1440, 1024, 414, 360];
  for (const width of widths)
    for (const grid of GRID_LIST) {
      await openGrid(page, grid.path, width);
      await take(`${short(grid)}-${width}`);
    }
  if (process.env["BH7_ANH_TRUOC"]) return;
  await openGrid(page, "/contacts", 1440);
  await openDisplay(page);
  await take("contacts-1440-mo");
  await openGrid(page, "/sent", 1440);
  await page.locator('[data-slot="data-region-body"] [data-record-open]:visible').first().click();
  await expect(page.locator("[data-record-beside]")).toHaveCount(1);
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
  await take("sent-1440-ho-so");
  // The two tables of two columns, the first dragged narrower: the second takes the room.
  for (const path of ["/settings/labels", "/settings/templates"]) {
    await openGrid(page, path, 1440);
    await dragEdge(page, (await readColumns(page)).find((c) => c.edge)!.id, -60);
    await take(`${path.split("/").at(-1)}-1440-keo`);
  }
  for (const path of ["/inventory", "/sent"]) {
    await openGrid(page, path, 1440);
    await enterFullScreen(page);
    await take(`${path.slice(1)}-1440-toan-man`);
  }
  await page.evaluate(() => document.exitFullscreen());
  await page.emulateMedia({ colorScheme: "dark" });
  for (const path of ["/contacts", "/settings/fields"]) {
    await openGrid(page, path, 1440);
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await take(`${path.split("/").at(-1)}-1440-toi`);
  }
});
