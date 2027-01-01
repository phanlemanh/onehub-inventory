// E8 and E10 of row NT-S (nap-tep-trang-thai-da-giao-dich; AC-1, AC-2, AC-3) on this lane's Postgres: a list agent
// imports a sheet whose status column says units are dealt with, answers the two questions of the step of values, applies
// it, and finds the file's own word in the history of each unit opened from the inventory.
//   make db-up DB_LANE=c DB_PORT=5581 && bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E8
// With TRANG_THAI_ANH=1 it takes the sixteen frames of the record's evidence (chay.sh anh).
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Locator, type Page } from "@playwright/test";
import pg from "pg";

import { sampleCatalog } from "../../src/modules/catalog";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import { IMPORT_COPY as C } from "../../src/modules/imports/ui/copy";
import { waitReady } from "../../tools/e2e_templates/runner";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady } from "../e2e/sua-trang";
import { laneVar } from "../support/lane";
import { signInWithCode } from "./dang-nhap-vai";
import { keepWaiting } from "./giu-cot";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const ownerUrl = () =>
  `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/dang_nhap_e2e_${RUN}`;
async function asOwner<T>(fn: (db: pg.Client) => Promise<T>): Promise<T> {
  const db = new pg.Client({ connectionString: ownerUrl() });
  await db.connect();
  try {
    return await fn(db);
  } finally {
    await db.end();
  }
}

/** A company of this test's own with one list agent, and four units of the shared catalog, each with its code. */
async function makeWorld(tag: string) {
  const stamp = `${tag}-${RUN}-${Date.now()}`;
  const email = `trang-thai-${stamp}@example.test`;
  return asOwner(async (db) => {
    const idOf = async (text: string, values: unknown[]) =>
      (await db.query<{ id: string }>(text, values)).rows[0]!.id;
    const company = await idOf("insert into companies (name) values ($1) returning id", [
      `[Sàn thử trạng thái ${stamp}]`,
    ]);
    const user = await idOf(
      "insert into identity.users (email, name) values ($1, '[Tên]') returning id",
      [email],
    );
    await db.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent}')",
      [company, user],
    );
    const loaded = await db.query("select 1 from catalog_aliases limit 1");
    if (!loaded.rowCount)
      for (const s of catalogLoadStatements(sampleCatalog())) await db.query(s.text, s.values);
    const { rows } = await db.query<{ code: string; upi: string }>(
      `select distinct on (a.object_key) a.value as code, u.upi
         from catalog_aliases a join catalog_units u on u.unit_key = a.object_key
        where a.kind = 'ma_goc' order by a.object_key, a.value limit 4`,
    );
    expect(rows).toHaveLength(4);
    return { email, company, units: rows };
  });
}
type World = Awaited<ReturnType<typeof makeWorld>>;

const DEPOSIT = "Đã cọc";
const SOLD = "Đã bán";
const ON_SALE = "Đang bán";
const WITHDRAWN = "Ngừng hẳn";
const REASON = "Chủ bán nơi khác";
/** Two units sold, one with a deposit, one on sale. */
const WORDS = [SOLD, SOLD, DEPOSIT, ON_SALE];

/** Opens the sheet and goes to the step of values and codes. */
async function openAt3(page: Page, w: World) {
  const rows = [["Mã căn", "Trạng thái"], ...w.units.map((u, i) => [u.code, WORDS[i]!])];
  await page.goto("/nhap-tep");
  await waitReady(page);
  await page.getByLabel(C.drop).setInputFiles({
    name: "trang-thai.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(rows.map((r) => r.join(",")).join("\n")),
  });
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 30_000 });
  await next(page).click();
  await keepWaiting(page);
  await next(page).click();
}
const next = (page: Page) => page.getByRole("button", { name: new RegExp(`^${C.next}`) });
const boxOf = (page: Page) =>
  page
    .locator("fieldset:not([data-slot])")
    .filter({ has: page.locator("legend", { hasText: `«${SOLD}»` }) })
    .first();
const reasonBox = (page: Page) => page.locator('[data-slot="ly-do-ngung"]');
async function press(box: Locator, name: string) {
  const button = box.getByRole("button", { name, exact: true }).first();
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true", { timeout: 15_000 });
}

/** Answers «Đã bán» with withdrawn and its reason, and applies the file; the deposit stays unanswered. */
async function answerAndApply(page: Page) {
  await press(boxOf(page), WITHDRAWN);
  await expect(reasonBox(page)).toHaveCount(1);
  // The box's own title: the answers row by row under it have titles of their own.
  await expect(reasonBox(page).locator("> legend")).toHaveText(C.inColumn(SOLD, "Trạng thái", 2));
  await press(reasonBox(page), REASON);
  await next(page).click();
  await page.getByRole("button", { name: /^Áp \d+ dòng/ }).waitFor();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp \d+ dòng/ }).click();
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
}

/** The listing of each unit of the sheet, in the sheet's order. */
const listingsOf = (w: World) =>
  asOwner(async (db) => {
    const { rows } = await db.query<{ id: string; upi: string }>(
      `select l.id::text, u.upi from listings l join listing_units u on u.listing_id = l.id
        where l.company_id = $1`,
      [w.company],
    );
    return w.units.map((u) => rows.find((r) => r.upi === u.upi)!.id);
  });
const record = (page: Page) => page.locator('[data-slot="record-panel"]');
const history = (page: Page) => page.locator('[data-slot="listing-history"]').first();
/** Opens a unit's record from its row of the inventory and waits for its history. */
async function openFromInventory(page: Page, listing: string) {
  await page.goto("/inventory");
  await regionReady(page);
  await pageReady(page);
  await page
    .locator(`[data-slot="data-region-body"] tbody tr[data-row-id="${listing}"] [data-record-open]`)
    .click();
  await expect(record(page).locator('[data-slot="listing-record"]')).toBeVisible();
  await history(page).scrollIntoViewIfNeeded();
  await expect(history(page).locator("[data-history-item]")).toHaveCount(1);
}

test("the word of the file is in the history of each unit, opened from the inventory", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "1440", "measured at 1440 (evals.yaml E8)");
  test.setTimeout(420_000);
  const w = await makeWorld("luong");
  await signInWithCode(page, w.email);
  await openAt3(page, w);
  await expect(boxOf(page).getByText(C.unreadWhy("status-not-reachable"))).toBeVisible();
  await answerAndApply(page);
  const ids = await listingsOf(w);
  for (const [i, status, word] of [
    [0, WITHDRAWN, SOLD],
    [1, WITHDRAWN, SOLD],
    [2, "Chưa đủ để rao", DEPOSIT],
    [3, ON_SALE, null],
  ] as const) {
    await openFromInventory(page, ids[i]!);
    await expect(record(page).getByText(status, { exact: true }).first()).toBeVisible();
    const line = history(page).locator("[data-history-item]");
    if (word === null) await expect(line).not.toContainText("«");
    else
      await expect(line, "the record hides the word of the file").toContainText(
        `Trạng thái gốc: «${word}»`,
      );
  }
});

test("pictures of the four states, light and dark", async ({ page }, info) => {
  test.skip(process.env["TRANG_THAI_ANH"] !== "1", "pictures only with TRANG_THAI_ANH=1");
  test.skip(info.project.name !== "1440", "one run sets every width itself");
  test.setTimeout(420_000);
  const evidence = join(process.cwd(), "_acceptance/nap-tep-trang-thai-da-giao-dich/evidence");
  mkdirSync(evidence, { recursive: true });
  const take = async (state: string, widths: readonly number[], what: Locator) => {
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
      await regionOrStep(page);
      for (const [scheme, tail] of [
        ["light", "sang"],
        ["dark", "toi"],
      ] as const) {
        await page.emulateMedia({ colorScheme: scheme });
        // The record draws its history again when its data comes in: an item taken before that is gone from the page.
        await expect(() => what.scrollIntoViewIfNeeded({ timeout: 2_000 })).toPass({
          timeout: 30_000,
        });
        await expect(what).toBeVisible();
        await chupAnh(page, { path: join(evidence, `${state}-${width}-${tail}.png`) });
      }
    }
    await page.emulateMedia({ colorScheme: "light" });
  };
  const COMPUTER = [1024, 1440];
  const w = await makeWorld("anh");
  await signInWithCode(page, w.email);
  await openAt3(page, w);
  await take("nhom-da-ban", COMPUTER, boxOf(page));
  await press(boxOf(page), WITHDRAWN);
  await take("ly-do", COMPUTER, reasonBox(page));
  await press(reasonBox(page), REASON);
  await reasonBox(page).locator("summary").first().click();
  await take("ly-do-da-chon", COMPUTER, reasonBox(page));
  await next(page).click();
  await page.getByRole("button", { name: /^Áp \d+ dòng/ }).waitFor();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp \d+ dòng/ }).click();
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
  const [sold] = await listingsOf(w);
  await openFromInventory(page, sold!);
  await take("lich-su-co-chu", [1440, 390], history(page).locator("[data-history-item]").first());
});

/** After a change of width the page draws the layout of that width; wait for it before a picture. */
async function regionOrStep(page: Page) {
  await pageReady(page);
  if (await page.locator('[data-slot="data-region"]').count()) await regionReady(page);
}
