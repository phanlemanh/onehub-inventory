// Row DT-9 (_acceptance/ma-can-khong-co-day), evals E9 and E10, on this lane's Postgres at 360, 414, 1024 and 1440, signed
// in for real. Run through rang/chay.sh: `E9` runs the two cases below and takes no picture; `anh` sets MA_CAN_ANH=1 and
// takes the pictures E10 reads, once.
//   places and groups — AC-6, AC-7: the MAU project whose units stand in no row is loaded by the real command; two
//     waiting units get the project on the screen and are matched (one code reads like an apartment's); each place of the
//     tree lists its own units and is lit; grouped by Toà, a unit in no row stands under its complex, else its project,
//     else «Chưa ghi». Red side, a complex that lists nothing: «complex <name> lists <n> units, expected <m>».
//   find, read and send — AC-8, AC-9: the whole code and the bare number find the unit; its record has no «Dãy» line and
//     says why there is no unit to compare; the customer's text of a unit in no row carries no code and no loose
//     separator, and the text of a unit in a row still names the row.
// Fixtures are written as the database owner; what the person does goes through the screen and /api/v1. Sample data only.
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { type Locator, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { APP_DB_URL, DB_URL } from "../../playwright.db.config";
import { PUBLIC_UNIT_WORDS } from "../../src/app/(app)/public-unit-words";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { label } from "../../src/modules/company-config";
import { LAYER_COPY, layerPartHref } from "../../src/modules/company-config/ui/copy";
import { COMPARE_COPY } from "../../src/modules/listings/ui/record-parts/compare-copy";
import { SEND_COPY } from "../../src/modules/sharing/ui/send-copy";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { openSheet, SHEET } from "../../tools/e2e_templates/settle";
import { toggleGrouping } from "../e2e/bang-hang-mot-dong-cong-cu-buoc";
import { dungYen } from "../e2e/dung-yen";
import { panelOf, seen, standInDevice, stripOf, tickShown } from "../e2e/gui-link-chon";
import { closePhoneSheet, isPhone, phoneFilterBox, regionReady } from "../e2e/phone-list";
import { chupAnh, themKieu } from "../e2e/sua-trang";
import { tempDir } from "../support/temp-dir";
import { reachPlaceIn } from "./cot-trai-mo";
import { signInWithCode } from "./dang-nhap-vai";

// ---- the MAU project (tests/fixtures/danh-muc/khong-co-day.json) ------------------------------------------------------

const PROJECT = { slug: "mau-thoi-dai", name: "[MAU] Thời Đại" } as const;
const COMPLEX_A = "[MAU] Phân khu A";
const COMPLEX_B = "[MAU] Phân khu B";
const ROW = "LK01";
/** A unit in no row of complex A, and one that stands in row LK01 of complex B. */
const ROWLESS = "MauThoiDai-LK-9M-101";
const IN_ROW = "LK01-05";
const DASHED = { code: "MauThoiDai-BT-12-05", number: "12-05" } as const;
/** Units the company already has a listing on. */
const LISTED = [ROWLESS, DASHED.code, IN_ROW, "LK-101", "LK9M-101", "77a"] as const;
/** Waiting units of that project: the catalog has the first two (the second reads like an apartment), not the third. */
const MATCHED = ["MauThoiDai-LK-9M-102", "S1.07"] as const;
const UNKNOWN = "MT-CHUA-CO-01";
/** A waiting unit nobody gave a project. */
const LOST = "MT-CHUA-RO-01";

/** The units each place lists. */
const PLACES: readonly (readonly [name: string, codes: readonly string[]])[] = [
  [PROJECT.name, [...LISTED, ...MATCHED, UNKNOWN]],
  [COMPLEX_A, [ROWLESS, MATCHED[0]]],
  [COMPLEX_B, [DASHED.code, IN_ROW]],
  [ROW, [IN_ROW]],
];
/** The groups by Toà: the row, then each complex or project whose units stand in no row, then nothing known. */
const GROUPS: readonly (readonly [name: string, count: number])[] = [
  [ROW, 1],
  [COMPLEX_A, 2],
  [COMPLEX_B, 1],
  [PROJECT.name, 5],
  [GRID_COPY.sheet.groupEmpty, 1],
];

// ---- fixtures, as the database owner ----------------------------------------------------------------------------------

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

async function one<T>(text: string, values: unknown[]): Promise<T> {
  return (await owner.query(text, values)).rows[0] as T;
}

/** Loads the project by the command `make nap-danh-muc` runs; the widths share one catalog, so one loads at a time. */
async function loadCatalog(): Promise<void> {
  const LOCK = 20261222;
  const dir = tempDir("ma-can-khong-co-day-");
  await owner.query("select pg_advisory_lock($1)", [LOCK]);
  try {
    copyFileSync("tests/fixtures/danh-muc/khong-co-day.json", join(dir, "khu.json"));
    const ownerUrl = DB_URL;
    const env: NodeJS.ProcessEnv = {
      ...process.env,
      MIGRATE_DATABASE_URL: ownerUrl,
      DATABASE_URL: APP_DB_URL,
    };
    delete env["DB"];
    const run = spawnSync(
      join("node_modules", ".bin", "tsx"),
      ["--conditions=react-server", join("db", "scripts", "nap-danh-muc.ts"), dir],
      { env, encoding: "utf8" },
    );
    if (run.status !== 0) throw new Error(`catalog not loaded: ${run.stdout}${run.stderr}`);
  } finally {
    await owner.query("select pg_advisory_unlock($1)", [LOCK]);
  }
}

interface World {
  email: string;
  /** The listing on each unit, by the unit's code. */
  ids: Record<string, string>;
}

async function makeWorld(info: TestInfo, tag: string): Promise<World> {
  await loadCatalog();
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = await one<{ id: string }>(
    "insert into companies (name) values ($1) returning id",
    [`[Sàn thử không dãy ${stamp}]`],
  );
  const name = "[Tên] Không dãy";
  const email = `khong-day-${stamp}@example.test`;
  const user = await one<{ id: string }>(
    "insert into identity.users (email, name) values ($1, $2) returning id",
    [email, name],
  );
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company.id, user.id, name, ["ListAgent"]],
  );
  const w: World = { email, ids: {} };
  const listing = async (code: string) => {
    const made = await one<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name,
                             legal_status, occupant_type)
       values (gen_random_uuid(), $1, 'Active', 9000000000, $2, $3, 'Sổ hồng [MAU]', 'Vacant') returning id::text`,
      [company.id, user.id, name],
    );
    return (w.ids[code] = made.id);
  };
  for (const code of LISTED) {
    const unit = await one<{ upi: string } | undefined>(
      `select u.upi from catalog_units u join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc'
        where a.value = $1`,
      [`${PROJECT.slug}/${code}`],
    );
    if (!unit) throw new Error(`no catalog unit ${PROJECT.slug}/${code}`);
    await owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [await listing(code), company.id, unit.upi],
    );
  }
  for (const code of [...MATCHED, UNKNOWN, LOST]) {
    const waiting = await one<{ id: string }>(
      "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id::text",
      [company.id, code],
    );
    await owner.query(
      "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
      [await listing(code), company.id, waiting.id],
    );
  }
  return w;
}

// ---- the screen -------------------------------------------------------------------------------------------------------

const UNIT = label("Unit").toLocaleLowerCase("vi");
const region = (page: Page) => page.locator('[data-slot="data-region"]').first();
const record = (page: Page) => page.locator('[data-slot="record-panel"][data-record-id]');
const recordField = (page: Page, field: string) =>
  record(page).locator(`[data-field="${field}"]`).filter({ visible: true });

async function openInventory(page: Page, query = ""): Promise<void> {
  await page.goto(`/inventory${query}`);
  await page.waitForLoadState("networkidle");
  await regionReady(page);
}

/** The listing ids the grid shows: table rows from 768 px, cards below it; group rows left out. Sorted. */
async function shownIds(page: Page): Promise<string[]> {
  const rows = isPhone(page)
    ? page.locator('[data-slot="phone-card"]')
    : region(page).locator("tbody tr[data-row-id]");
  const ids = await rows.evaluateAll((els) => els.map((e) => e.getAttribute("data-row-id") ?? ""));
  return ids.filter((id) => id !== "" && !id.startsWith("nhom:")).sort();
}

/** Waits until the grid shows exactly the listings on `codes`; what it shows at the end, by code. */
async function settledCodes(page: Page, w: World, codes: readonly string[]): Promise<string[]> {
  const byId = Object.fromEntries(Object.entries(w.ids).map(([code, id]) => [id, code]));
  const want = JSON.stringify(codes.map((c) => w.ids[c]!).sort());
  const until = Date.now() + 10_000;
  let ids = await shownIds(page);
  while (JSON.stringify(ids) !== want && Date.now() < until) {
    await page.waitForTimeout(100);
    ids = await shownIds(page);
  }
  return ids.map((id) => byId[id] ?? id).sort();
}

/** The tree of places: the second column on a computer, the ☰ sheet on a phone. */
async function tree(page: Page): Promise<Locator> {
  if (!isPhone(page)) return page.locator('[data-slot="app-shell-second-column"]');
  await openSheet(page);
  return page.locator(SHEET);
}

async function closeTree(page: Page): Promise<void> {
  if (!isPhone(page)) return;
  await page.keyboard.press("Escape");
  await expect(page.locator(SHEET)).toBeHidden();
}

/** Opens a place of the tree: it lists exactly its own units, and its entry is lit. */
async function openPlace(page: Page, w: World, name: string, codes: readonly string[]) {
  await (await reachPlaceIn(await tree(page), PROJECT.name, name)).click();
  if (isPhone(page)) await expect(page.locator(SHEET)).toBeHidden();
  const got = await settledCodes(page, w, codes);
  if (got.length !== codes.length)
    throw new Error(`complex ${name} lists ${got.length} units, expected ${codes.length}`);
  expect(got, `units of ${name}`).toEqual([...codes].sort());
  await expect(
    (await tree(page)).getByRole("link", { name, exact: true }),
    `${name} is lit`,
  ).toHaveAttribute("aria-current", "true");
  await closeTree(page);
}

/** The groups the region shows: a name and how many units it says. */
async function shownGroups(page: Page): Promise<[string, number][]> {
  if (isPhone(page))
    return page
      .locator('[data-slot="phone-group"] h3')
      .evaluateAll((heads) =>
        heads.map((h) => [
          (h.children[0]?.textContent ?? "").trim(),
          Number(h.children[1]?.textContent ?? "0"),
        ]),
      );
  return region(page)
    .locator('tbody tr[data-row-id^="nhom:"]')
    .evaluateAll((heads) =>
      heads.map((h) => {
        const named = h.querySelector('[data-slot="group-name"]');
        const said = named
          ? named.querySelector('[data-slot="group-name-text"]')
          : h.querySelector('[data-slot="group-label"] .truncate');
        const count = h.querySelector('[data-slot="group-count"]')?.textContent ?? "0";
        return [(said?.textContent ?? "").trim(), Number.parseInt(count, 10)];
      }),
    );
}

/** The groups in no row whose name or number of rows a person cannot read whole: cut, or covered where they end. */
async function cutGroups(page: Page): Promise<string[]> {
  if (isPhone(page)) return [];
  return region(page)
    .locator('[data-slot="group-name"]')
    .evaluateAll((names) =>
      names
        .filter((n) => {
          const box = n.getBoundingClientRect();
          // An empty cell beside it may lie on top, unpainted; what is cut is not under the point at all.
          const under = document.elementsFromPoint(box.right - 2, box.top + box.height / 2);
          const own = under.findIndex((e) => n.contains(e));
          const paints = (e: Element) =>
            !["transparent", "rgba(0, 0, 0, 0)"].includes(getComputedStyle(e).backgroundColor);
          return n.scrollWidth > n.clientWidth || own < 0 || under.slice(0, own).some(paints);
        })
        .map((n) => (n.textContent ?? "").trim()),
    );
}

/** Groups by Toà when the grid is not grouped yet. */
async function group(page: Page): Promise<void> {
  if ((await shownGroups(page)).length === 0) await toggleGrouping(page);
}

/** Filters the inventory by a unit's code or number: the column's box from 768 px, the «Lọc» sheet below it. */
async function filterUnit(page: Page, value: string): Promise<void> {
  if (isPhone(page)) {
    const box = await phoneFilterBox(page, label("Unit"));
    await box.fill(value);
    await expect(box).toHaveValue(value);
    return closePhoneSheet(page);
  }
  const box = region(page).getByLabel(`Lọc cột ${label("Unit")}`);
  // The body is drawn again once its width is measured: type until the box keeps the text.
  await expect(async () => {
    await box.fill(value);
    await page.waitForTimeout(300);
    await expect(box).toHaveValue(value, { timeout: 100 });
  }).toPass();
}

/** Types a code into the top-bar search and opens the unit that reads exactly this code. */
async function searchAndOpen(page: Page, code: string): Promise<void> {
  await page
    .locator('[data-slot="app-shell-top-bar"]')
    .getByRole("button", { name: "Gõ mã căn" })
    .click();
  const palette = page.locator('[data-slot="unit-jump-palette"]');
  await expect(palette.getByRole("combobox")).toBeFocused();
  await palette.getByRole("combobox").fill(code);
  await palette.getByRole("option").filter({ hasText: code }).first().click();
}

/** Ticks waiting units in Settings and gives them the project; what /api/v1 answered. */
async function giveProject(page: Page, codes: readonly string[]) {
  await page.goto(layerPartHref("pending-units"));
  await expect(page.locator('[data-part="pending-units"][data-state="ready"]')).toBeVisible();
  for (const code of codes) {
    const box = region(page).getByRole("checkbox", {
      name: LAYER_COPY.pickLabel(code, UNIT),
      exact: true,
    });
    await box.click();
    await expect(box).toBeChecked();
  }
  await page
    .locator('[data-slot="assign-strip"]')
    .getByRole("button", { name: LAYER_COPY.assign, exact: true })
    .click();
  const dialog = page.locator('[data-slot="assign-dialog"]');
  await dialog.getByRole("combobox").fill(PROJECT.name);
  await page
    .locator('[data-slot="project-suggestions"]')
    .getByRole("option")
    .filter({ hasText: `${PROJECT.name} · ${label("InCatalog")}` })
    .first()
    .click();
  const [answer] = await Promise.all([
    page.waitForResponse((r) => r.url().endsWith("/pending-units/assign")),
    dialog.getByRole("button", { name: LAYER_COPY.save, exact: true }).click(),
  ]);
  expect(answer.status(), await answer.text()).toBe(200);
  return (await answer.json()) as { matched: number; waiting: number };
}

// ---- axe and pictures ------------------------------------------------------------------------------------------------

/** No serious axe violation and no sideways scroll, in light and dark. */
async function holds(page: Page, where: string): Promise<void> {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await dungYen(page);
    // Next sends the page's title after its frame (streaming metadata), so a page just opened may not have it yet.
    // A title that never comes is a fault of the page and fails here.
    await expect(page, `${where} ${colorScheme} has no title`).toHaveTitle(/\S/);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("nextjs-portal")
      .analyze();
    const serious = violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => `${v.id}: ${v.nodes.length}`);
    expect(serious, `${where} ${colorScheme}`).toEqual([]);
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(over, `${where} ${colorScheme} scrolls sideways`).toBeLessThanOrEqual(0);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

/** Takes `<name>-<width>-<sang|toi>.png`, or one light `<name>-<width>.png`; only `rang/chay.sh anh` asks for them. */
async function pictures(page: Page, info: TestInfo, name: string, one = false): Promise<void> {
  if (process.env["MA_CAN_ANH"] !== "1") return;
  const dir = "_acceptance/ma-can-khong-co-day/evidence";
  mkdirSync(dir, { recursive: true });
  // Next's development badge is not the product's and sits on top of the phone's bottom bar.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  for (const [scheme, tail] of [
    ["light", "sang"],
    ["dark", "toi"],
  ] as const) {
    if (one && scheme === "dark") break;
    await page.emulateMedia({ colorScheme: scheme });
    await dungYen(page);
    const file = one ? `${name}-${info.project.name}` : `${name}-${info.project.name}-${tail}`;
    await chupAnh(page, { path: join(dir, `${file}.png`) });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

// ---- E9 --------------------------------------------------------------------------------------------------------------

test("places and groups: a unit in no row stands in its complex, else its project", async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  const w = await makeWorld(info, "noi");
  await signInWithCode(page, w.email);
  expect(await giveProject(page, [...MATCHED, UNKNOWN])).toMatchObject({ matched: 2, waiting: 1 });

  await openInventory(page);
  const everything = [...PLACES[0]![1], LOST];
  expect(await settledCodes(page, w, everything), "every unit").toEqual([...everything].sort());
  for (const [name, codes] of PLACES) await openPlace(page, w, name, codes);

  // The address of a place opens the same place again.
  const kept = page.url();
  expect(new URL(kept).searchParams.get("place") ?? "").toContain(ROW);
  await page.reload();
  await regionReady(page);
  expect(await settledCodes(page, w, [IN_ROW]), "the row after a reload").toEqual([IN_ROW]);

  await openInventory(page);
  await group(page);
  await expect
    .poll(async () => (await shownGroups(page)).map(([name, n]) => `${name}: ${n}`))
    .toEqual(GROUPS.map(([name, n]) => `${name}: ${n}`));
  if (!isPhone(page)) {
    // The sample's names fit their column as it is laid; at its narrowest none does, so a cut name has nowhere to hide.
    const edge = region(page).locator(
      'thead th[data-col-id="Listing.subdivisionName"] [data-slot="column-resize-handle"]',
    );
    await edge.press("Home");
    await expect
      .poll(() => edge.evaluate((el) => el.ariaValueNow === el.ariaValueMin), {
        message: "the name's column is at its narrowest",
      })
      .toBe(true);
  }
  await expect
    .poll(() => cutGroups(page), { message: "group name is cut in a loose column" })
    .toEqual([]);
  await holds(page, "grouped inventory");
  if (page.viewportSize()!.width < 1440) return;

  // The name's column and the next one pinned: a pinned cell shows nothing outside itself, and the name is still whole.
  for (const field of ["Listing.subdivisionName", "Listing.complexName"]) {
    const head = region(page).locator(`thead th[data-col-id="${field}"]`).first();
    await head.getByRole("button").first().click();
    await page.getByRole("menuitem", { name: "Ghim bên trái" }).click();
    await page.keyboard.press("Escape");
    // A menu fades out after the pick, still in the page: the next header's menu would stand beside it with an item of the
    // same name, and the press then has two to choose from (CI run 51461158122, both tries).
    await expect(page.getByRole("menu"), "the header's menu has left the page").toHaveCount(0);
    await expect(head).toHaveAttribute("data-pinned", "start");
  }
  await expect
    .poll(() => cutGroups(page), { message: "group name is cut in a pinned column" })
    .toEqual([]);
});

test("find, read and send: a unit in no row is found by its code and leaves without it", async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  const w = await makeWorld(info, "tim");
  await standInDevice(page);
  await signInWithCode(page, w.email);

  // The bare number, one with a dash in it, keeps that one unit; «101» is the number of three.
  await openInventory(page);
  await filterUnit(page, DASHED.number);
  expect(await settledCodes(page, w, [DASHED.code]), "found by number").toEqual([DASHED.code]);
  const three = [ROWLESS, "LK-101", "LK9M-101"];
  await filterUnit(page, "101");
  expect(await settledCodes(page, w, three), "found by number 101").toEqual([...three].sort());

  // The whole code opens the record: the low-rise fields, no line for a row, and why nothing compares.
  await openInventory(page);
  await searchAndOpen(page, ROWLESS);
  await expect(record(page)).toHaveAttribute("data-record-id", w.ids[ROWLESS]!);
  await expect(record(page).locator("h2").first()).toContainText(ROWLESS);
  await expect(recordField(page, "Unit.stories").first()).toContainText("4");
  await expect(recordField(page, "Listing.buildingName"), "empty row line").toHaveCount(0);
  await holds(page, "record of a unit in no row");
  // A phone's call sheet has no «So giá» (row 14); wider, it is a part of the record while a call is written down.
  if (!isPhone(page)) {
    // Below 1200 px the App Shell's second column is folded first: open at 1024 it leaves the call no room.
    if (page.viewportSize()!.width < 1200)
      await page
        .context()
        .addCookies([{ name: "app_shell_cot2", value: "0", url: new URL(page.url()).origin }]);
    await openInventory(page, `?record=${w.ids[ROWLESS]!}`);
    await page.locator('[data-slot="record-call-open"]').click();
    await expect(page.locator('[data-record-mode="call"]')).toBeVisible();
    await page.getByRole("tab", { name: COMPARE_COPY.tab }).click();
    await expect(record(page)).toContainText(COMPARE_COPY.list.noRow((code) => label(code)));
  }
  // The positive control: the unit that stands in a row says it.
  await openInventory(page, `?record=${w.ids[IN_ROW]!}`);
  await expect(recordField(page, "Listing.buildingName").first()).toContainText(ROW);

  // What a customer gets of both.
  await openInventory(page);
  for (const code of [ROWLESS, IN_ROW]) await tickShown(page, code);
  await stripOf(page, isPhone(page))
    .getByRole("button", { name: SEND_COPY.sendToCustomer(2) })
    .click();
  const units = panelOf(page).locator('[data-slot="copy-unit"]');
  await expect(units).toHaveCount(2);
  const textOf = async (code: string) =>
    units.filter({ hasText: code }).locator('[data-slot="copy-unit-text"]').innerText();
  const project = `${PUBLIC_UNIT_WORDS.project} ${PROJECT.name}`;
  expect((await textOf(ROWLESS)).split("\n"), "place line of a unit in no row").toContain(project);
  expect((await textOf(IN_ROW)).split("\n"), "place line of a unit in a row").toContain(
    `${PUBLIC_UNIT_WORDS.building} ${ROW} · ${project}`,
  );
  await holds(page, "send panel");
  await page.locator('[data-slot="copy-all"]').filter({ visible: true }).click();
  await expect(panelOf(page).locator('[data-slot="copy-notice"]')).toBeVisible();
  const copied = (await seen(page)).filter((x) => x.kind === "copy").map((x) => x.url ?? "");
  expect(copied, "copied once").toHaveLength(1);
  for (const code of [ROWLESS, IN_ROW, "LK-9M-101"])
    if (copied[0]!.includes(code)) throw new Error("unit code in the customer text");
  for (const line of copied[0]!.split("\n"))
    expect(line, "loose separator in the customer text").not.toMatch(/^\s*·|·\s*·|·\s*$/);
});

// ---- E10, only with MA_CAN_ANH=1 -------------------------------------------------------------------------------------

test(
  "anh: the grouped grid, the tree of places and the record of a unit in no row",
  { tag: "@cho" },
  async ({ page }, info) => {
    test.skip(process.env["MA_CAN_ANH"] !== "1", "pictures only with MA_CAN_ANH=1");
    test.setTimeout(240_000);
    const w = await makeWorld(info, "anh");
    await signInWithCode(page, w.email);
    await giveProject(page, [...MATCHED, UNKNOWN]);
    // The screen of the waiting units beside its reference screen, the same company in both (chung-minh-man.md).
    await page.goto(layerPartHref("pending-units"));
    await expect(page.locator('[data-part="pending-units"][data-state="ready"]')).toBeVisible();
    await pictures(page, info, "company-layer", true);
    await openInventory(page);
    await regionReady(page);
    await pictures(page, info, "inventory", true);
    await group(page);
    await expect.poll(async () => (await shownGroups(page)).length).toBe(GROUPS.length);
    await pictures(page, info, "nhom");
    await openPlace(page, w, COMPLEX_A, PLACES[1]![1]);
    await tree(page);
    await pictures(page, info, "cay");
    await openInventory(page, `?record=${w.ids[ROWLESS]!}`);
    await expect(record(page)).toHaveAttribute("data-record-id", w.ids[ROWLESS]!);
    await pictures(page, info, "ho-so");
  },
);
