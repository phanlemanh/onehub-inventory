// Row BH-2 (_acceptance/bang-hang-ma-can-tron) in the browser on this lane's Postgres, signed in for real
// (dang-nhap-vai.ts). Run through rang/chay.sh: `E5` runs «ma tron» at 360 and 1440, `E6` runs «1440», `anh` sets
// MA_TRON_ANH=1 and takes the pictures, once; E5 and E6 take none.
//   ma tron (E5, AC-1/4/5/6): the unit column reads «S1.01-0501» and «LK01-01»; the unit filter given «LK01-01» keeps
//     one row; the top-bar search given «LK01-01» opens its record, titled without « · LK01»; /inventory?unit=0501 finds
//     both 0501 units and opens no record; at 360 the card of LK01-01 has no «LK01» on its second line; the search given
//     the original code «S1.03-0501» opens the unit the company calls «A-0501». Red side: before the change the column
//     reads the bare number → 'grid shows bare number'.
//   1440 (E6, AC-7): at 1440 × 900 no cell of the unit column is cut, and the «Về tay» header ends inside the grid's
//     frame, with two pending codes the company typed at the end of the data. The owner's word: a code reads whole
//     where the grid has room and is cut with «…» only where room runs out — every other code reads whole, and at
//     1024 × 768 the 42-character one is cut, its record title whole. Control: the unit column held to 6
//     characters by a style in the test → 'unit code cut'.
// Fixtures are written as the database owner; everything the person does goes through the screen.
import { type Locator, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { seedLowRiseSample, seedSampleInventory } from "../db/can-mau";
import { closePhoneSheet, isPhone, phoneFilterBox, regionReady } from "../e2e/phone-list";
import { chupAnh, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";

// ---- pinned messages ------------------------------------------------------------------------------------------------

const BARE_PIN = "grid shows bare number";
const REPEAT_PIN = "building repeats code";
const CUT_PIN = "unit code cut";
const NET_PIN = "net column off screen";

// ---- the units of the round -----------------------------------------------------------------------------------------

const UNIT_FIELD = "Listing.unitNumber";
const NET_FIELD = "custom.netToSeller";
const UNIT_HEADER = "Căn";
/** Two apartments sharing the bare number 0501; the second is given the company's own code. */
const APT = { plain: "S1.01-0501", coded: "S1.03-0501", company: "A-0501", bare: "0501" } as const;
/** Low-rise units of the MAU low-rise project, row LK01. */
const LOW = { code: "LK01-01", other: "LK01-02", row: "LK01", bare: "01" } as const;
/** The MAU low-rise project the LK01 row stands in (tests/fixtures/danh-muc/mau-thap-tang.json). */
const LOW_PROJECT = "[MAU] Khu thấp tầng";
/** A pending code the company typed, 26 characters: longer than the unit column's cap of 16. */
const LONG_CODE = "MAU-PHANKHU-A-LIENKE-01-09";
/** A pending code longer than the unit column holds with no room to spare: 42 characters. */
const OVERLONG_CODE = "MAU-PHANKHU-A-LIENKE-01-09-GOC-DONG-NAM-XA";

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

interface World {
  email: string;
  companyId: string;
  /** Listing ids by the code each shows. */
  ids: Record<string, string>;
}

async function listing(companyId: string, userId: string, name: string): Promise<string> {
  return (
    await one<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Active', 9000000000, $2, $3) returning id::text`,
      [companyId, userId, name],
    )
  ).id;
}

/** An open listing on the catalog unit whose original code is `code`; returns its id and the unit key. */
async function onCatalogUnit(w: World, userId: string, name: string, code: string) {
  const unit = await one<{ upi: string; unit_key: string } | undefined>(
    `select u.upi, u.unit_key from catalog_units u join catalog_aliases a on a.object_key = u.unit_key
      where a.kind = 'ma_goc' and a.retired_at is null and regexp_replace(a.value, '^[^/]*/', '') = $1 limit 1`,
    [code],
  );
  if (!unit) throw new Error(`no catalog unit with the original code ${code}`);
  const id = await listing(w.companyId, userId, name);
  await owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
    [id, w.companyId, unit.upi],
  );
  return { id, unitKey: unit.unit_key };
}

/**
 * A company of this width with one list agent, the whole sample inventory, the MAU low-rise project, open listings on
 * S1.01-0501, S1.03-0501 (called A-0501 by the company), LK01-01 and LK01-02, and — unless `long` is false — two pending
 * units with codes of 26 and 42 characters.
 */
async function makeWorld(info: TestInfo, tag: string, long = true): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  await seedLowRiseSample(owner);
  const companyId = (
    await one<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Sàn thử mã căn ${stamp}]`,
    ])
  ).id;
  const name = "[Tên] Mã căn";
  const email = `ma-can-${stamp}@example.test`;
  const userId = (
    await one<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, name],
    )
  ).id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [companyId, userId, name, ["ListAgent"]],
  );
  await seedSampleInventory(owner, companyId, { id: userId, name });
  const w: World = { email, companyId, ids: {} };
  w.ids[APT.plain] = (await onCatalogUnit(w, userId, name, APT.plain)).id;
  const coded = await onCatalogUnit(w, userId, name, APT.coded);
  await owner.query(
    "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)",
    [companyId, coded.unitKey, APT.company],
  );
  w.ids[APT.company] = coded.id;
  for (const code of [LOW.code, LOW.other])
    w.ids[code] = (await onCatalogUnit(w, userId, name, code)).id;
  for (const code of long ? [LONG_CODE, OVERLONG_CODE] : []) {
    const pending = (
      await one<{ id: string }>(
        "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id::text",
        [companyId, code],
      )
    ).id;
    const id = await listing(companyId, userId, name);
    await owner.query(
      "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
      [id, companyId, pending],
    );
    w.ids[code] = id;
  }
  return w;
}

// ---- the screen -------------------------------------------------------------------------------------------------------

const region = (page: Page) => page.locator('[data-slot="data-region"]').first();
const body = (page: Page) => page.locator('[data-slot="data-region-body"]').first();
const panel = (page: Page) => page.locator('[data-slot="record-panel"]');
/** The record's title: the panel's own heading from 768 px, the dialog's title on a phone; both an h2 at its head. */
const panelTitle = (page: Page) => panel(page).locator("h2").first();
const palette = (page: Page) => page.locator('[data-slot="unit-jump-palette"]');
const paletteInput = (page: Page) => palette(page).getByRole("combobox");
const card = (page: Page, id: string) =>
  page.locator(`[data-slot="phone-card"][data-row-id="${id}"]`);
const unitCell = (page: Page, id: string) =>
  region(page).locator(`tr[data-row-id="${id}"] td[data-col-id="${UNIT_FIELD}"]`);

async function openInventory(page: Page, path = "/inventory"): Promise<void> {
  await page.goto(path);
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

/** Brings the row (or card) of `id` into view by scrolling the region, the table drawing only the rows in view. */
async function reach(page: Page, id: string): Promise<Locator> {
  const row = isPhone(page)
    ? card(page, id)
    : region(page).locator(`tbody tr[data-row-id="${id}"]`);
  for (let i = 0; i < 80 && (await row.count()) === 0; i++) {
    if (isPhone(page)) await page.mouse.wheel(0, 600);
    else await body(page).evaluate((el) => el.scrollBy(0, el.clientHeight * 0.8));
    await page.waitForTimeout(80);
  }
  // Shortly after it loads the grid replaces its row nodes once, on main as on this branch (measured at 1024 and 1440,
  // .acceptance-runs/bang-hang-ma-can-tron/ve-lai-*.log), so a node held across a wait can be gone by the time it is
  // scrolled (CI at 1024: «Element is not attached to the DOM»). Find and scroll the row in one step in the page, then
  // wait for the state that matters: the row of this id in view.
  const selector = isPhone(page)
    ? `[data-slot="phone-card"][data-row-id="${id}"]`
    : `[data-slot="data-region"] tbody tr[data-row-id="${id}"]`;
  await page.evaluate(
    (s) => document.querySelector(s)?.scrollIntoView({ block: "nearest" }),
    selector,
  );
  await expect(row).toBeInViewport();
  return row;
}

/** The code the grid shows for `id`: the unit cell from 768 px, the card's unit slot below it. */
async function shownCode(page: Page, id: string): Promise<string> {
  const row = await reach(page, id);
  const where = isPhone(page) ? row.locator('[data-slot="listing-card-unit"]') : unitCell(page, id);
  return ((await where.textContent()) ?? "").trim();
}

async function expectCode(page: Page, id: string, code: string, bare: string): Promise<void> {
  const shown = await shownCode(page, id);
  if (shown === bare) throw new Error(BARE_PIN);
  expect(shown, `code of ${code}`).toBe(code);
}

/** Types into the unit filter: the box under its header from 768 px, the «Lọc» sheet below it. */
async function filterUnit(page: Page, value: string): Promise<void> {
  if (isPhone(page)) {
    const box = await phoneFilterBox(page, UNIT_HEADER);
    await box.fill(value);
    await expect(box).toHaveValue(value);
    await closePhoneSheet(page);
    return;
  }
  const box = region(page).getByLabel(`Lọc cột ${UNIT_HEADER}`);
  await expect(async () => {
    await box.fill(value);
    await page.waitForTimeout(300);
    await expect(box).toHaveValue(value, { timeout: 100 });
  }).toPass();
}

/** Opens the top-bar search, types `typed` and picks the suggestion that reads `code`. */
async function searchAndPick(page: Page, typed: string, code: string): Promise<void> {
  await page
    .locator('[data-slot="app-shell-top-bar"]')
    .getByRole("button", { name: "Gõ mã căn" })
    .click();
  await expect(paletteInput(page)).toBeFocused();
  await paletteInput(page).fill(typed);
  await palette(page).getByRole("option").filter({ hasText: code }).first().click();
  await expect(page).toHaveURL(/\/inventory\?/, { timeout: 5000 });
}

async function closeRecord(page: Page): Promise<void> {
  await page.keyboard.press("Escape");
  await expect(panel(page)).toHaveCount(0);
}

// ---- E5 ---------------------------------------------------------------------------------------------------------------

test("ma tron: column, filter, search, address and card read the whole code", async ({
  page,
}, info) => {
  const w = await makeWorld(info, "ma-tron");
  await signInWithCode(page, w.email);
  await openInventory(page);

  // The column (cards below 768 px) reads the stored code, the company's own code where it has one.
  await expectCode(page, w.ids[APT.plain]!, APT.plain, APT.bare);
  await expectCode(page, w.ids[APT.company]!, APT.company, APT.bare);
  await expectCode(page, w.ids[LOW.code]!, LOW.code, LOW.bare);
  if (isPhone(page)) {
    // The card's second line names the place; the row LK01 is already in the code.
    const place = (
      (await card(page, w.ids[LOW.code]!)
        .locator('[data-slot="listing-card-place"]')
        .textContent()) ?? ""
    ).trim();
    if (place.includes(LOW.row)) throw new Error(REPEAT_PIN);
    // Positive control: the line still names the project.
    expect(place, "card place names the project").toContain(LOW_PROJECT);
  }

  // The unit filter given the whole code keeps that one row.
  await filterUnit(page, LOW.code);
  await expect.poll(() => shownIds(page)).toEqual([w.ids[LOW.code]!]);
  if (isPhone(page)) {
    const chip = page.getByRole("button", { name: `Bỏ lọc ${UNIT_HEADER}`, exact: true });
    await expect(chip).toBeVisible();
    await expect(page.locator('[data-slot="phone-filter-chips"]')).toContainText(LOW.code);
  }

  // The search given the whole code opens its record, titled by the code without the row again.
  await openInventory(page);
  await searchAndPick(page, LOW.code, LOW.code);
  await expect(panel(page)).toHaveAttribute("data-record-id", w.ids[LOW.code]!);
  const title = ((await panelTitle(page).textContent()) ?? "").trim();
  if (title.includes(` · ${LOW.row}`)) throw new Error(REPEAT_PIN);
  expect(title).toContain(LOW.code);
  await closeRecord(page);

  // An address with the bare number finds both 0501 units and opens no record (a bare number is not a code).
  await openInventory(page, `/inventory?unit=${APT.bare}`);
  await expect
    .poll(() => shownIds(page))
    .toEqual(expect.arrayContaining([w.ids[APT.plain]!, w.ids[APT.company]!]));
  await expect(panel(page)).toHaveCount(0);
  // The grid is filtered, not merely holding the two rows: the low-rise units are gone, and every unit shown reads 0501.
  const filteredIds = await shownIds(page);
  if (filteredIds.includes(w.ids[LOW.code]!) || filteredIds.includes(w.ids[LOW.other]!))
    throw new Error("address did not filter the grid");
  const codes = await (
    isPhone(page)
      ? page.locator('[data-slot="phone-card"] [data-slot="listing-card-unit"]')
      : region(page).locator(`tbody td[data-col-id="${UNIT_FIELD}"]`)
  ).allTextContents();
  expect(codes.length).toBeGreaterThan(0);
  for (const code of codes) expect(code.trim(), "unit shown under ?unit=0501").toContain(APT.bare);

  // The original code still finds the unit the company calls A-0501.
  await openInventory(page);
  await searchAndPick(page, APT.coded, APT.company);
  await expect(panel(page)).toHaveAttribute("data-record-id", w.ids[APT.company]!);
});

// ---- E6 ---------------------------------------------------------------------------------------------------------------

/** The unit cells of the rows drawn now: text width and room, and whether the cell ends its text with «…». */
async function unitCells(page: Page) {
  return region(page)
    .locator(`tbody td[data-col-id="${UNIT_FIELD}"]`)
    .evaluateAll((tds) =>
      tds.map((td) => {
        const cell = td as HTMLElement;
        const opener = (cell.querySelector("[data-record-open]") as HTMLElement | null) ?? cell;
        const text = (opener.textContent ?? "").trim();
        // The element that holds the code's text: the opener is a flex box that always fits its cell, so the cut is
        // measured on the text's own parent (a truncating span), never on the box around it.
        const walker = document.createTreeWalker(opener, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();
        while (node && (node.textContent ?? "").trim() === "") node = walker.nextNode();
        const leaf = (node?.parentElement as HTMLElement | null) ?? opener;
        const range = document.createRange();
        range.selectNodeContents(leaf);
        const textWidth = range.getBoundingClientRect().width;
        const leafRect = leaf.getBoundingClientRect();
        const cellRect = cell.getBoundingClientRect();
        const style = getComputedStyle(leaf);
        return {
          id: td.closest("tr")?.getAttribute("data-row-id") ?? "",
          text,
          cut:
            leaf.scrollWidth > leaf.clientWidth + 1 ||
            textWidth > leafRect.width + 1 ||
            leafRect.right > cellRect.right + 1,
          // Round 2, finding t8 (shape 1): «…» is what the browser draws, not the style declared. It draws it only when
          // the text box clips (overflow hidden or clip), does not wrap, holds more text than room, and stays inside
          // its cell — a box that lets the text spill out shows no «…» whatever its text-overflow says.
          ellipsis:
            style.textOverflow === "ellipsis" &&
            (style.overflowX === "hidden" || style.overflowX === "clip") &&
            (style.whiteSpace === "nowrap" || style.whiteSpace === "pre") &&
            leaf.scrollWidth > leaf.clientWidth + 1 &&
            leafRect.right <= cellRect.right + 1,
          // What a failing check prints: the cell's, the text box's and the text's widths, and how the text is laid out.
          sizes: {
            td: Math.round(cellRect.width),
            leaf: `${leaf.tagName.toLowerCase()} ${Math.round(leafRect.width)}`,
            text: Math.round(textWidth),
            scroll: leaf.scrollWidth,
            client: leaf.clientWidth,
            whiteSpace: style.whiteSpace,
            overflow: style.overflow,
            textOverflow: style.textOverflow,
          },
        };
      }),
    );
}

/** The right edge of the «Về tay» header against the right edge of the grid's frame. */
async function netInFrame(page: Page): Promise<boolean> {
  const head = region(page).locator(`th[data-col-id="${NET_FIELD}"]`).first();
  const [h, f] = await Promise.all([head.boundingBox(), body(page).boundingBox()]);
  if (!h || !f) return false;
  return h.x + h.width <= f.x + f.width + 1;
}

/**
 * Every drawn unit cell but the long pending ones shows its whole code (AC-7: a code of at most 14 characters reads
 * whole); a long one reads whole or ends with «…»; and «Về tay» is in the frame.
 */
async function checkWidths(page: Page, longIds: readonly string[]): Promise<void> {
  for (const c of await unitCells(page)) {
    if (longIds.includes(c.id)) {
      if (c.cut && !c.ellipsis)
        throw new Error(`long code cut without «…»: ${c.text} ${JSON.stringify(c.sizes)}`);
      continue;
    }
    if (c.cut) throw new Error(`${CUT_PIN}: ${c.text} ${JSON.stringify(c.sizes)}`);
  }
  if (!(await netInFrame(page))) throw new Error(NET_PIN);
}

/**
 * Walks the whole table from top to bottom, checking the unit cells of every window the table draws, and returns how many
 * rows it measured against how many rows the grid says it holds (the table draws only the rows in view).
 */
async function checkEveryRow(
  page: Page,
  longIds: readonly string[],
): Promise<{ measured: number; total: number }> {
  const countText =
    (await region(page).locator('[data-slot="region-footer-count"]').textContent()) ?? "";
  const total = Number(/^\s*([\d.]+) dòng/.exec(countText)?.[1]?.replace(/\./g, "") ?? Number.NaN);
  // The element that scrolls the rows: the first one that may scroll and has something to scroll. Taller content alone
  // does not tell: the type tabs stand 3 px out of the toolbar's line, which never scrolls.
  const scroll = (to: "top" | "next") =>
    body(page).evaluate((root, step) => {
      const all = [root, ...Array.from(root.querySelectorAll<HTMLElement>("*"))];
      const el =
        all.find(
          (x) =>
            x.scrollHeight > x.clientHeight + 1 &&
            /auto|scroll/.test(getComputedStyle(x).overflowY),
        ) ?? root;
      if (step === "top") {
        el.scrollTo(0, 0);
        return false;
      }
      const before = el.scrollTop;
      el.scrollBy(0, el.clientHeight * 0.6);
      return el.scrollTop === before;
    }, to);
  await scroll("top");
  const seen = new Set<string>();
  for (let i = 0; i < 400; i++) {
    await page.waitForTimeout(80);
    await checkWidths(page, longIds);
    for (const c of await unitCells(page)) if (c.id && !c.id.startsWith("nhom:")) seen.add(c.id);
    if (await scroll("next")) break;
  }
  // Back to the top, where the next step finds its rows by scrolling down.
  await scroll("top");
  await page.waitForTimeout(80);
  return { measured: seen.size, total };
}

test("1440: every unit code shows whole, «Về tay» stays in the frame; a long one is cut where room runs out", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "1440", "the widths of E6 are measured at 1440 × 900");
  const w = await makeWorld(info, "rong");
  await signInWithCode(page, w.email);
  const longId = w.ids[LONG_CODE]!;
  const overId = w.ids[OVERLONG_CODE]!;
  const longIds = [longId, overId];
  await openInventory(page);
  // Every cell of the column, not the first window only: the walk measures each row the grid holds.
  const walk = await checkEveryRow(page, longIds);
  expect(walk.measured, `rows measured of ${walk.total}`).toBe(walk.total);

  // The two pending codes at the end of the data. The owner's word (d-20261218T073850Z-31): a code reads whole where
  // the grid has room, and is cut with «…» only where room runs out. At 1440 each reads whole or ends with «…», as the
  // room the grid gives the column that cuts (spreadSpareCh) allows; every other code reads whole.
  await reach(page, longId);
  await checkWidths(page, longIds);
  await reach(page, overId);
  await checkWidths(page, longIds);
  const over = (await unitCells(page)).find((c) => c.id === overId);
  expect(over, "over-long pending row drawn").toBeTruthy();
  if (over!.cut) expect(over!.ellipsis, "over-long code ends with …").toBe(true);
  else expect(over!.text).toBe(OVERLONG_CODE);

  // With no room to spare (1024 × 768): the 26-character code reads whole or ends with «…», the 42-character one is cut
  // with «…»,
  // and its record title reads it whole.
  await page.setViewportSize({ width: 1024, height: 768 });
  await openInventory(page);
  await reach(page, longId);
  const long = (await unitCells(page)).find((c) => c.id === longId);
  expect(long, "long pending row drawn at 1024").toBeTruthy();
  if (long!.cut) expect(long!.ellipsis, "26-character code ends with … at 1024").toBe(true);
  await reach(page, overId);
  const narrow = (await unitCells(page)).find((c) => c.id === overId);
  expect(narrow, "over-long pending row drawn at 1024").toBeTruthy();
  const frame = await body(page).evaluate((el) => ({
    frame: Math.round(el.getBoundingClientRect().width),
    table: Math.round(el.querySelector("table")?.getBoundingClientRect().width ?? 0),
  }));
  expect(
    narrow!.cut,
    `over-long code cut at 1024 ${JSON.stringify({ ...narrow!.sizes, ...frame })}`,
  ).toBe(true);
  expect(narrow!.ellipsis, "over-long code ends with … at 1024").toBe(true);
  await region(page).locator(`tbody tr[data-row-id="${overId}"] [data-record-open]`).click();
  await expect(panel(page)).toHaveAttribute("data-record-id", overId);
  expect(((await panelTitle(page).textContent()) ?? "").trim()).toContain(OVERLONG_CODE);
  await closeRecord(page);
  // Control for «…»: the same over-long cell with its text box let to spill — text-overflow still says ellipsis, the
  // browser draws none, and the measure says so.
  await themKieu(page, {
    content: `tbody tr[data-row-id="${overId}"] td[data-col-id="${UNIT_FIELD}"] [data-record-open] * { overflow: visible !important; }`,
  });
  const spilled = (await unitCells(page)).find((c) => c.id === overId);
  expect(spilled!.sizes.textOverflow, "control keeps the declared ellipsis").toBe("ellipsis");
  expect(spilled!.ellipsis, "a spilling box draws no «…»").toBe(false);
  expect(spilled!.cut, "the spilling code is still too long for its cell").toBe(true);
  await page.setViewportSize({ width: 1440, height: 900 });

  // Control: the unit column held to 6 characters, the check above goes red with its pin.
  await openInventory(page);
  await themKieu(page, {
    content: `td[data-col-id="${UNIT_FIELD}"], th[data-col-id="${UNIT_FIELD}"], td[data-col-id="${UNIT_FIELD}"] [data-record-open] { width: 6ch !important; max-width: 6ch !important; min-width: 0 !important; }`,
  });
  await expect(checkWidths(page, longIds)).rejects.toThrow(CUT_PIN);
});

// ---- pictures (E7), only with MA_TRON_ANH=1 ----------------------------------------------------------------------------

/** The record's evidence folder when the pictures are asked for, else null: E5 and E6 never write into the record. */
function evidenceDir(): string | null {
  if (process.env["MA_TRON_ANH"] !== "1") return null;
  return "_acceptance/bang-hang-ma-can-tron/evidence";
}

async function still(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
}

test("anh: the grid, the filter, the search and the record at 1440 light, the cards at 360 dark", async ({
  page,
}, info) => {
  const dir = evidenceDir();
  test.skip(dir === null, "pictures are taken once, by `chay.sh anh`");
  // No over-long pending codes here: the pictures show the codes a company works with; E6 measures the long ones.
  const w = await makeWorld(info, "anh", false);
  await signInWithCode(page, w.email);
  const dark = info.project.name === "360";
  await page.emulateMedia({ colorScheme: dark ? "dark" : "light" });
  await openInventory(page);
  await reach(page, w.ids[LOW.code]!);
  await still(page);
  await chupAnh(page, {
    path: `${dir}/ma-tron-${info.project.name}-${dark ? "toi" : "sang"}.png`,
  });
  if (info.project.name !== "1440") return;

  // The unit filter given the whole code, with its chip.
  await filterUnit(page, LOW.code);
  await expect.poll(() => shownIds(page)).toEqual([w.ids[LOW.code]!]);
  await still(page);
  await chupAnh(page, { path: `${dir}/ma-tron-loc-1440-sang.png` });

  // The top-bar search given the row: one suggestion per whole code.
  await openInventory(page);
  await page
    .locator('[data-slot="app-shell-top-bar"]')
    .getByRole("button", { name: "Gõ mã căn" })
    .click();
  await paletteInput(page).fill(LOW.row);
  await expect(palette(page).getByRole("option").filter({ hasText: LOW.other })).toBeVisible();
  await still(page);
  await chupAnh(page, { path: `${dir}/ma-tron-tim-1440-sang.png` });

  // The record the suggestion opens, titled by the whole code.
  await palette(page).getByRole("option").filter({ hasText: LOW.code }).first().click();
  await expect(panel(page)).toHaveAttribute("data-record-id", w.ids[LOW.code]!);
  await still(page);
  await chupAnh(page, { path: `${dir}/ma-tron-ho-so-1440-sang.png` });
});

test("anh: a 26-character pending code at 1440, where the owner's word on long codes shows", async ({
  page,
}, info) => {
  const dir = evidenceDir();
  test.skip(dir === null || info.project.name !== "1440", "one picture at 1440, by `chay.sh anh`");
  const w = await makeWorld(info, "anh-dai");
  await signInWithCode(page, w.email);
  await page.emulateMedia({ colorScheme: "light" });
  await openInventory(page);
  await reach(page, w.ids[LONG_CODE]!);
  await still(page);
  await chupAnh(page, { path: `${dir}/ma-dai-1440-sang.png` });
});
