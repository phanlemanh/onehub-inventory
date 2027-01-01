// Row gia-chua-ro-don-vi. First two presses on «Lưu» of the unit record, where the buttons really stand. Then E7: the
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
import { comesUp, pacedKey, pacedMouse } from "./hai-cu";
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

/** Every change the sample save door received (outside production the page logs them, row 4). */
const writes = (page: Page) =>
  page.evaluate(
    () => ((window as unknown as { __sampleSaves?: unknown[] }).__sampleSaves ?? []).length,
  );
/** Time for a save to leave. */
const SETTLE = 700;
/** Between the two presses: a double tap, two slower ones, and two past the pause of `useOwnPress`, where only the place holds. */
const GAPS = [100, 400, OWN_PRESS_MS + 100, 1200] as const;
/** Along the whole of «Lưu», left to right: on a phone it takes the rest of its row. */
const PARTS = [0.02, 0.25, 0.5, 0.75, 0.98] as const;
const SIZES = [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 414, height: 896 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  WIDE,
] as const;

test.describe("the unit record asks about a far price, and a second press on «Lưu» is no answer (AC-3)", () => {
  test.setTimeout(120_000);
  test.beforeEach(() => test.skip(test.info().project.name !== "1440", "sets its own widths"));
  const ask = (page: Page) => page.locator('[data-slot="record-price-ask"]');
  const change = (page: Page) =>
    ask(page).getByRole("button", { name: CELL_EDIT_COPY.changePrice, exact: true });
  const cancel = (page: Page) =>
    ask(page).getByRole("button", { name: CELL_EDIT_COPY.cancel, exact: true });
  const WROTE = "the second press of «Lưu» changed the price";
  const FAR = "46,5 tỷ";

  for (const size of SIZES)
    test(`pressed twice at ${size.width}`, async ({ page }) => {
      await page.setViewportSize(size);
      await openRecord(page);
      const twice = [
        ...PARTS.map((part) => [part, OWN_PRESS_MS + 100] as const),
        ...GAPS.map((gap) => [0.5, gap] as const),
      ];
      for (const [part, gap] of twice) {
        const when = `${WROTE}: ${size.width}, at ${part}, after ${gap} ms`;
        await price(page).fill(FAR);
        await dungYen(page);
        const box = (await save(page).boundingBox())!;
        const at = { x: box.x + box.width * part, y: box.y + box.height / 2 };
        const press = await pacedMouse(page);
        await press(at);
        await page.waitForTimeout(gap);
        await press(at, gap);
        await page.waitForTimeout(SETTLE);
        expect(await writes(page), when).toBe(0);
        await expect(ask(page), `the question went away unread: ${when}`).toBeVisible();
        await expect(price(page), when).toHaveValue(FAR);
        // Soft: a button that stands in the way does not hide the press that lands on it.
        for (const button of [change(page), cancel(page)]) {
          const b = (await button.boundingBox())!;
          const isClear =
            b.x >= box.x + box.width ||
            b.x + b.width <= box.x ||
            b.y >= box.y + box.height ||
            b.y + b.height <= box.y;
          expect
            .soft(isClear, `a button of the question stands on «Lưu»: ${size.width}`)
            .toBe(true);
          expect
            .soft(b.height, `lower than a finger needs: ${size.width}`)
            .toBeGreaterThanOrEqual(44);
          expect.soft(b.x, `past the window: ${size.width}`).toBeGreaterThanOrEqual(0);
          expect
            .soft(b.x + b.width, `past the window: ${size.width}`)
            .toBeLessThanOrEqual(size.width);
          expect.soft(b.y, `above the window: ${size.width}`).toBeGreaterThanOrEqual(0);
          expect
            .soft(b.y + b.height, `below the window: ${size.width}`)
            .toBeLessThanOrEqual(size.height);
        }
        await cancel(page).click();
        await expect(ask(page)).toHaveCount(0);
      }
      // The counter counts: the price is changed by the question's own button, once.
      await save(page).click();
      await expect(ask(page)).toBeVisible();
      await page.waitForTimeout(OWN_PRESS_MS + 50);
      await change(page).click();
      await expect.poll(() => writes(page), { message: "no write was seen at all" }).toBe(1);
      await page.waitForTimeout(SETTLE);
      expect(await writes(page), "written more than once").toBe(1);
    });

  for (const gap of GAPS)
    test(`Enter on «Lưu», then again after ${gap} ms`, async ({ page }) => {
      await page.setViewportSize(WIDE);
      await openRecord(page);
      await price(page).fill(FAR);
      await save(page).focus();
      const cameUp = await comesUp(page, '[data-slot="record-price-ask"]');
      await page.keyboard.press("Enter");
      // The first press alone raises the question: were it lost, the second would raise it and prove nothing.
      await expect(ask(page), `no question after the first Enter: ${gap} ms`).toBeVisible();
      await page.waitForTimeout(gap);
      if (gap < OWN_PRESS_MS) {
        // The page hears of it `gap` after the question came up, however late a busy machine sends it: a wait of 400 ms
        // alone came to more than 600 on GitHub (30/12/2026), and the press was rightly taken for one of its own.
        const again = await pacedKey(page, "Enter", await cameUp());
        await again(gap);
      } else await page.keyboard.press("Enter");
      await page.waitForTimeout(SETTLE);
      expect(await writes(page), `${WROTE}: Enter after ${gap} ms`).toBe(0);
      await expect(price(page), `${WROTE}: Enter after ${gap} ms`).toHaveValue(FAR);
      if (gap < OWN_PRESS_MS)
        await expect(ask(page), `the second Enter took the question: ${gap} ms`).toBeVisible();
      else {
        // A press of its own by then, on «Thôi», where the focus stands: back to the typed price, and asked again.
        await expect(ask(page), `Enter on «Thôi» did nothing: ${gap} ms`).toHaveCount(0);
        await save(page).focus();
        await page.keyboard.press("Enter");
        await expect(ask(page), `not asked again: ${gap} ms`).toBeVisible();
      }
      // The counter counts: the question's own button changes the price, once.
      await page.waitForTimeout(OWN_PRESS_MS + 50);
      await change(page).focus();
      await page.keyboard.press("Enter");
      await expect.poll(() => writes(page), { message: "no write was seen at all" }).toBe(1);
      await page.waitForTimeout(SETTLE);
      expect(await writes(page), "written more than once").toBe(1);
    });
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
