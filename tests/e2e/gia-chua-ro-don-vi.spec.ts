// Row gia-chua-ro-don-vi. First a double press on «Lưu» of the unit record, where the buttons really stand. Then E7: the
// pictures a person answers from, taken by `rang/chay.sh anh` (CHUA_RO_ANH=1). The unit
// record in its edit state on the sample company of /inventory, and the import step with the one question of a price
// column on /proto/nap-tep-chon-tep-ro, with the API answered here by the rules the server runs. No database, nothing sent.
// Each picture is taken only once the words it is for are on screen and the page is not wider than its window. The import
// screen opens from 768 px up, so 768 stands for its narrow side; the picture at 390 is of the line it shows instead.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { label } from "../../src/modules/company-config";
import {
  aboutOf,
  markTable,
  matchColumns,
  type Choices,
  type FileAbout,
  type LayerView,
  type MarkedTable,
} from "../../src/modules/imports";
import { IMPORT_COPY as C } from "../../src/modules/imports/ui/copy";
import { CELL_EDIT_COPY } from "../../src/modules/listings/ui/cell-edit-copy";

import { dungYen } from "./dung-yen";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, themKieu } from "./sua-trang";

/** The open, newest listing of the sample unit 1101 (src/modules/listings/sample.ts). */
const OPEN = "4d415500-0001-4000-8000-000000000002";
const WIDE = { width: 1440, height: 900 };
/** Where a picture goes: into the record only behind the capture flag. */
function evidence(file: string): string {
  if (process.env["CHUA_RO_ANH"] !== "1") return test.info().outputPath(file);
  return join(process.cwd(), "_acceptance/gia-chua-ro-don-vi/evidence", file);
}

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const PRICES = ["8,000", "9,000", "12,000", "10,500", "9,500", "7,800"];
const CSV = [
  `${label("Unit")},"Giá",${label("LivingArea")}`,
  ...PRICES.map((p, i) => `LK1-${i + 1},"${p}",75`),
].join("\n");

type Body = { headers: string[]; rows: string[][]; choices: Choices; about?: FileAbout };
function mark(b: Body): MarkedTable {
  const base = { layer: LAYER, today: "2026-12-26", units: new Map(), listed: new Set<string>() };
  const columns = matchColumns(b.headers, LAYER, b.choices, b.rows);
  const names = { projects: [], complexes: [], areas: [] };
  const about = b.about && aboutOf(b.about, { columns, rows: b.rows, units: base.units, names });
  return markTable(b, { ...base, ...(about ? { about } : {}) }, b.choices);
}

const price = (page: Page) => page.locator("#record-edit-listPrice");
const readLine = (page: Page) => page.locator('[data-slot="record-price-read"]');
const save = (page: Page) => page.locator('[data-slot="record-edit-save"]');

async function openRecord(page: Page) {
  await page.goto(`/inventory?role=ListAgent&record=${OPEN}`);
  await regionReady(page);
  await pageReady(page);
  // The dev server's own indicator sits at the bottom right, over «Lưu»; a production build has none.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  await page.locator('[data-slot="record-panel"] [data-slot="record-edit"]').click();
  await expect(price(page)).toBeVisible();
}

async function openQuestion(page: Page) {
  await page.route("**/api/v1/**", (route) => {
    const req = route.request();
    if (req.method() === "GET") return route.fulfill({ json: [] });
    if (req.url().endsWith("/imports/preview"))
      return route.fulfill({ json: mark(req.postDataJSON() as Body) });
    if (req.url().endsWith("/suggest")) return route.fulfill({ json: { suggestions: [] } });
    return route.fulfill({ status: 404, json: {} });
  });
  await page.goto("/proto/nap-tep-chon-tep-ro?role=ListAgent");
  await expect(page.locator('[data-slot="file-pick"][data-state="chua-chon"]')).toBeVisible();
  await page.getByLabel(C.drop).setInputFiles({
    name: "gia-chua-ro.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(CSV, "utf8"),
  });
  const next = page.getByRole("button", { name: new RegExp(`^${C.next}`) });
  await expect(page.locator('[data-slot="tep-noi-ve-dau"]')).toBeVisible({ timeout: 15_000 });
  await next.click();
  await expect(page.locator('[data-slot="tep-noi-ve-dau"]')).toHaveCount(0);
  await next.click();
  await expect(page.locator('[data-slot="gia-ca-cot"]')).toBeVisible({ timeout: 15_000 });
}

/** The picture, once the place it is for is in view and the page is no wider than its window. */
async function take(page: Page, slot: string, file: string) {
  await dungYen(page);
  await page.locator(`[data-slot="${slot}"]`).scrollIntoViewIfNeeded();
  const wider = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(wider, `the page scrolls sideways: ${file}`).toBeLessThanOrEqual(0);
  await chupAnh(page, { path: evidence(file) });
}

// «Đổi giá» stands where «Lưu» stood, by a part that hangs on the width: the whole of the button is pressed, left to right.
test("a double press on «Lưu» of the unit record asks, and changes no price (AC-3)", async ({
  page,
}) => {
  let landed = 0;
  await openRecord(page);
  for (const part of [0.15, 0.5, 0.85]) {
    await price(page).fill("46,5 tỷ");
    const box = (await save(page).boundingBox())!;
    const at = [box.x + box.width * part, box.y + box.height / 2] as const;
    await page.mouse.dblclick(...at, { delay: 40 });
    const ask = page.locator('[data-slot="record-price-ask"]');
    await expect(ask, "the second press of «Lưu» changed the price").toBeVisible();
    const change = (await ask
      .getByRole("button", { name: CELL_EDIT_COPY.changePrice })
      .boundingBox())!;
    if (
      at[0] > change.x &&
      at[0] < change.x + change.width &&
      at[1] > change.y &&
      at[1] < change.y + change.height
    )
      landed += 1;
    await page.waitForTimeout(OWN_PRESS_MS + 50);
    await expect(price(page), "the second press of «Lưu» changed the price").toHaveValue("46,5 tỷ");
    await ask.getByRole("button", { name: CELL_EDIT_COPY.cancel }).click();
    await expect(ask).toHaveCount(0);
  }
  expect(landed, "no second press fell on «Đổi giá»: nothing was measured").toBeGreaterThan(0);
});

test.describe("gia-chua-ro-don-vi", () => {
  test.setTimeout(180_000);
  test.beforeEach(() => {
    test.skip(process.env["CHUA_RO_ANH"] !== "1", "pictures for a grading round");
    test.skip(test.info().project.name !== "1440", "taken once");
    mkdirSync(evidence(""), { recursive: true });
  });

  for (const [name, size] of [
    ["1440", WIDE],
    ["390", { width: 390, height: 844 }],
  ] as const)
    test(`pictures for E7: the unit record at ${name}`, async ({ page }) => {
      await page.setViewportSize(size);
      await openRecord(page);
      await price(page).fill("4,65 tỷ");
      await expect(readLine(page)).toContainText("Hiểu là");
      await take(page, "record-price-read", `e7-1-doc-lai-gia-${name}.png`);

      await price(page).fill("4.650.000,500");
      await save(page).click();
      const box = page.locator('[data-slot="record-panel"]');
      await expect(box).toContainText("Chưa hiểu «4.650.000,500»");
      await price(page).scrollIntoViewIfNeeded();
      await dungYen(page);
      await chupAnh(page, { path: evidence(`e7-2-lan-dau-${name}.png`) });

      await price(page).fill("46,5 tỷ");
      await save(page).click();
      await expect(page.locator('[data-slot="record-price-ask"]')).toBeVisible();
      await take(page, "record-price-ask", `e7-3-hoi-lech-xa-${name}.png`);
    });

  for (const [name, size] of [
    ["1440", WIDE],
    ["768", { width: 768, height: 1024 }],
  ] as const)
    test(`pictures for E7: the question of a price column at ${name}`, async ({ page }) => {
      await page.setViewportSize(size);
      await openQuestion(page);
      await take(page, "gia-ca-cot", `e7-4-mot-cau-ca-cot-${name}.png`);
    });

  test("pictures for E7: the import screen on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route("**/api/v1/**", (route) => route.fulfill({ json: [] }));
    await page.goto("/proto/nap-tep-chon-tep-ro?role=ListAgent");
    await expect(page.locator('[data-state="dien-thoai"]')).toHaveText(C.phone);
    await dungYen(page);
    await chupAnh(page, { path: evidence("e7-5-nap-tep-tren-dien-thoai-390.png") });
  });
});
