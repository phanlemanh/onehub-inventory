// Row NT-G (thap-tang-danh-muc-bang-hang), eval E4 on this lane's Postgres, and the pictures E5 reads. A ListAgent's
// company has 6 listings on units of the low-rise batch (3 rows in 2 complexes) and 1 on the pending unit «LK1-05»; every
// listing comes through the real /api/v1/imports, and the pending one is matched through the real
// /api/v1/company-layer/pending-units/match after the batch is loaded with the loader the command runs. Nothing is
// inserted by hand into a company table.
//   «loc: phan-khu-day» — the second column holds the project, under it exactly the two complexes, under each exactly
//     its rows with listings; P1 picked → the rows of P1's rows; LK1 picked → LK1's rows, the matched pending one
//     included; with nothing picked, the Toà value of the rows lists exactly the three row names. Breaks:
//     «cay sai: <nơi>», «so dong sai: <nơi>».
//   «loc: anh» — only under THAP_TANG_ANH=1 (chay.sh anh): P1 picked, a picture per width for E5, and
//     evidence/thap-tang-mong-doi.txt.
//
// One database serves every width of a run, and a code that two projects carry stays pending (AC-7). So each test loads
// its own copy of the batch (its own project slug and keys), and first retires the original codes earlier tests of this
// file loaded, so «LK1-05» is pending until this test's own load.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { type APIRequestContext, type Locator, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { loadCatalogSource } from "../../src/modules/catalog/load-source";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { openSheet, SHEET } from "../../tools/e2e_templates/settle";
import { regionReady } from "../e2e/phone-list";
import { chupAnh } from "../e2e/sua-trang";
import { LO_PROJECT, thapTangBatch } from "../db/thap-tang-lo";
import { signInWithCode } from "./dang-nhap-vai";

const SLUG_PREFIX = "thu-e4-";
const PROJECT = LO_PROJECT.name;
const P1 = "[Phân khu 1]";
const P2 = "[Phân khu 2]";
const LK1 = "Dãy LK1";
const LD1 = "Dãy LD1";
const BT1 = "Dãy BT1";
/** The 6 listings on catalog units, by code and row, and the one on the pending unit. */
const ON_CATALOG: readonly [string, string][] = [
  ["LK1-01", LK1],
  ["LK1-03", LK1],
  ["LD1-01", LD1],
  ["BT1-01", BT1],
  ["BT1-02", BT1],
  ["BT1-03", BT1],
];
const PENDING: [string, string] = ["LK1-05", LK1];
/** The tree written ahead from the batch: complex → its rows with listings. */
const TREE: Record<string, string[]> = { [P1]: [LD1, LK1], [P2]: [BT1] };
/** Rows expected per place, counted from the listings above. */
const COUNT = { [P1]: 4, [P2]: 3, [LK1]: 3 } as const;
const TOTAL = ON_CATALOG.length + 1;

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

// ---- the world ------------------------------------------------------------------------------------------------------

async function person(info: TestInfo, stamp: string): Promise<string> {
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      "[Sàn thấp tầng]",
    ])
  ).rows[0]!.id;
  const email = `tt-${info.project.name}-${stamp}@example.test`;
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, "[Tên] TT"],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, id, "[Tên] TT", ["ListAgent"]],
  );
  return email;
}

const HEADERS = ["Mã căn", "Block", "DT"];

/** Imports these [code, row] pairs through the real /api/v1/imports, as the signed-in person; `pending` marks them so. */
async function importRows(
  api: APIRequestContext,
  pairs: readonly [string, string][],
  pending: boolean,
): Promise<void> {
  const rows = pairs.map(([code, row]) => [code, row, "90"]);
  const choices = {
    columns: { 1: { target: { standard: "Unit.buildingName" } } },
    units: pending
      ? Object.fromEntries(pairs.map(([c]) => [c.toLowerCase(), { pending: true }]))
      : {},
  };
  const preview = await api.post("/api/v1/imports/preview", {
    data: { headers: HEADERS, rows, choices },
  });
  expect(preview.status(), await preview.text()).toBe(200);
  const p = (await preview.json()) as { counts: Record<string, number>; createCount: number };
  expect(p.createCount).toBe(pairs.length);
  const opened = await api.post("/api/v1/imports", {
    data: {
      headers: HEADERS,
      rows,
      choices,
      fileName: "bang-hang.xlsx",
      sheetName: "Sheet1",
      expected: { ...p.counts, createCount: p.createCount },
    },
  });
  expect(opened.status(), await opened.text()).toBe(201);
  const id = ((await opened.json()) as { id: string }).id;
  const batch = await api.post(`/api/v1/imports/${id}/batches`, {
    data: { headers: HEADERS, rows, choices, batchNo: 0, rowOffset: 0, last: true },
  });
  expect(batch.status(), await batch.text()).toBe(200);
}

/** The world of one test: pending LK1-05, then the batch, then six listings on it, then one press of «Khớp». */
async function lowRiseWorld(page: Page, info: TestInfo): Promise<void> {
  const stamp = `${Date.now()}`;
  await owner.query(
    "update catalog_aliases set retired_at = now() where source = 'NAP' and retired_at is null and value like $1",
    [`${SLUG_PREFIX}%`],
  );
  await signInWithCode(page, await person(info, stamp));
  await importRows(page.request, [PENDING], true);

  const loaded = await loadCatalogSource(
    owner,
    thapTangBatch({
      project: { slug: `${SLUG_PREFIX}${info.project.name}-${stamp}`, name: PROJECT },
      salt: Number(stamp.slice(-9)),
    }),
  );
  if (!loaded.ok) throw new Error(loaded.errors.join("\n"));
  expect(loaded.counts.units).toBe(9);

  await importRows(page.request, ON_CATALOG, false);
  const matched = await page.request.post("/api/v1/company-layer/pending-units/match");
  expect(matched.status(), await matched.text()).toBe(200);
  expect(((await matched.json()) as { matched: number }).matched).toBe(1);
  await page.goto("/inventory");
  await settled(page);
}

// ---- the screen as a person sees it ---------------------------------------------------------------------------------

const region = (page: Page) => page.locator('[data-slot="data-region"]');
const onPhone = (page: Page) => (page.viewportSize()?.width ?? 1280) < 768;
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The second column: the sheet on a phone (opened), the column otherwise. */
async function column(page: Page): Promise<Locator> {
  if (!onPhone(page)) return page.locator('[data-slot="app-shell-second-column"]');
  await openSheet(page);
  return page.locator(SHEET);
}

const group = (scope: Locator, title: string) =>
  scope.locator('[data-sidebar="group"]').filter({
    has: scope
      .page()
      .locator('[data-sidebar="group-label"]', { hasText: new RegExp(`^${esc(title)}$`) }),
  });

async function settled(page: Page) {
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await regionReady(page);
  await expect(
    region(page).locator('table[data-slot="data-grid-table"], [data-slot="phone-list"]'),
  ).toBeVisible();
}

/** The project group as drawn: its entries under the project, and the entries under each of them. */
async function drawnTree(scope: Locator): Promise<Record<string, string[]>> {
  return group(scope, PROJECT).evaluate((el) => {
    const top = el.querySelector("ul");
    const out: Record<string, string[]> = {};
    for (const li of Array.from(top?.children ?? [])) {
      const name = li.querySelector("a")?.textContent?.trim() ?? "";
      const sub = li.querySelector("ul");
      out[name] = sub
        ? Array.from(sub.querySelectorAll("a")).map((a) => a.textContent?.trim() ?? "")
        : [];
    }
    return out;
  });
}

/** The tree drawn is the one written ahead; throws naming the first place that differs. */
function checkTree(drawn: Record<string, string[]>): void {
  const want: Record<string, string[]> = { [FRAME_COPY.secondColumn.all]: [], ...TREE };
  const names = new Set([...Object.keys(drawn), ...Object.keys(want)]);
  for (const name of names) {
    const a = [...(drawn[name] ?? ["(không có)"])].sort();
    const b = [...(want[name] ?? ["(không có)"])].sort();
    if (a.join("|") !== b.join("|")) throw new Error(`cay sai: ${name}`);
  }
}

/** The row count of the region: «x / N dòng» while filtered, «N dòng» when not. */
async function footerCount(page: Page): Promise<number> {
  const counts = await region(page).locator('[data-slot="region-footer-count"]').allTextContents();
  const m = counts.length === 1 ? /^(\d+)(?: \/ \d+)? dòng$/.exec(counts[0]!.trim()) : null;
  if (!m) throw new Error(`khong doc duoc chan bang: ${JSON.stringify(counts)}`);
  return Number(m[1]);
}

function checkCount(place: string, got: number, want: number): void {
  if (got !== want) throw new Error(`so dong sai: ${place}`);
}

/** Picks a place of the project's group; on a phone the sheet opens first and closes on the pick. */
async function pick(page: Page, name: string): Promise<void> {
  const scope = await column(page);
  await group(scope, PROJECT).getByRole("link", { name, exact: true }).click();
  if (onPhone(page)) await expect(page.locator(SHEET)).toBeHidden();
  await page.waitForURL((u) => u.searchParams.has("place"));
  await settled(page);
}

/** The Toà value of every row drawn: the grid's Toà cells, or on a phone each card's place. */
async function rowBuildings(page: Page): Promise<string[]> {
  if (onPhone(page)) {
    const places = await region(page)
      .locator('[data-slot="phone-card"] [data-slot="listing-card-place"]')
      .allTextContents();
    return places.map((p) => [LK1, LD1, BT1].find((b) => p.includes(b)) ?? p.trim());
  }
  return (
    await region(page)
      .locator('tbody tr[data-row-id] td[data-col-id="Listing.buildingName"]')
      .allTextContents()
  ).map((t) => t.trim());
}

// ---- E4 -------------------------------------------------------------------------------------------------------------

test(
  "loc: phan-khu-day — project, two complexes, their rows; picking a complex and a row",
  { tag: "@cho" },
  async ({ page }, info) => {
    await lowRiseWorld(page, info);

    await expect.poll(() => footerCount(page)).toBe(TOTAL);
    expect(new Set(await rowBuildings(page))).toEqual(new Set([LK1, LD1, BT1]));

    checkTree(await drawnTree(await column(page)));

    await pick(page, P1);
    await expect.poll(() => footerCount(page)).toBe(COUNT[P1]);
    checkCount(P1, await footerCount(page), COUNT[P1]);
    expect(new Set(await rowBuildings(page))).toEqual(new Set([LK1, LD1]));

    await pick(page, LK1);
    await expect.poll(() => footerCount(page)).toBe(COUNT[LK1]);
    checkCount(LK1, await footerCount(page), COUNT[LK1]);
    expect(await rowBuildings(page)).toEqual([LK1, LK1, LK1]);

    // Breaks: a complex holding another's row, a row missing, and a wrong count are each caught by name.
    expect(() =>
      checkTree({ [FRAME_COPY.secondColumn.all]: [], [P1]: [LK1], [P2]: [BT1] }),
    ).toThrow(`cay sai: ${P1}`);
    expect(() =>
      checkTree({ [FRAME_COPY.secondColumn.all]: [], [P1]: [LD1, LK1], [P2]: [BT1, LK1] }),
    ).toThrow(`cay sai: ${P2}`);
    expect(() => checkCount(LK1, 2, COUNT[LK1])).toThrow(`so dong sai: ${LK1}`);
  },
);

// ---- pictures for E5 ------------------------------------------------------------------------------------------------

test(
  "loc: anh — P1 picked, the column open, one picture per width",
  { tag: "@cho" },
  async ({ page }, info) => {
    test.skip(process.env["THAP_TANG_ANH"] !== "1", "chỉ chạy qua «chay.sh anh»");
    // Written only behind the capture flag (tests/canh-ho-so.test.ts): a plain run never touches the record.
    const EVIDENCE = join(process.cwd(), "_acceptance/thap-tang-danh-muc-bang-hang/evidence");
    await lowRiseWorld(page, info);
    await pick(page, P1);
    await expect.poll(() => footerCount(page)).toBe(COUNT[P1]);
    mkdirSync(EVIDENCE, { recursive: true });
    if (onPhone(page)) {
      // The sheet covers the cards on a phone: one picture of the cards, then the main one with the column open.
      await chupAnh(page, { path: join(EVIDENCE, `thap-tang-${info.project.name}-luoi.png`) });
      // Pressed right after a pick the sheet can close again as the address settles: press until P1 shows lit in it.
      await expect(async () => {
        const lit = group(await column(page), PROJECT).getByRole("link", { name: P1, exact: true });
        await expect(lit).toBeVisible({ timeout: 2000 });
        await expect(lit).toHaveAttribute("aria-current", "true", { timeout: 2000 });
      }).toPass({ timeout: 20_000 });
      await page.waitForFunction(() =>
        document.getAnimations().every((a) => a.playState !== "running"),
      );
    }
    await chupAnh(page, { path: join(EVIDENCE, `thap-tang-${info.project.name}.png`) });
    writeFileSync(
      join(EVIDENCE, "thap-tang-mong-doi.txt"),
      [
        `Dự án: ${PROJECT}`,
        ...Object.entries(TREE).map(([c, rows]) => `Phân khu ${c}: ${rows.join(", ")}`),
        `Chọn: ${P1} — lưới ${COUNT[P1]} dòng (tổng ${TOTAL})`,
        `Khổ 360 và 414: ảnh thap-tang-<khổ>.png là cột thứ hai mở sau khi chọn; ảnh thap-tang-<khổ>-luoi.png là các thẻ.`,
        "",
      ].join("\n"),
    );
  },
);
