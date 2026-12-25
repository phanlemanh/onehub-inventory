// Row cot-gia-hieu-phay-nghin (AC-6) in a real browser: the line that says why the unit of an earlier import asks, on the
// preview step of the real import screen at /proto/nap-tep-chon-tep-ro, with the API answered here by the rules the server
// runs. Measured at 1024 and 1440, and at 768, the narrowest width the screen opens at: the line is whole, the page is never
// wider than the window, axe finds nothing in light or dark. The pictures E6 reads are taken by `rang/chay.sh anh`
// (PHAY_NGHIN_ANH=1).
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import {
  aboutOf,
  markTable,
  matchColumns,
  type Choices,
  type ContextNames,
  type FileAbout,
  type LayerView,
  type MarkedTable,
} from "../../src/modules/imports";
import { IMPORT_COPY as C } from "../../src/modules/imports/ui/copy";

import { dungYen } from "./dung-yen";
import { chupAnh } from "./sua-trang";

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const HEADER = "Giá";
const PROJECT = "Khu đô thị Sông Mẫu";
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** Prices in full, with four typed in thousands among them, all with commas. */
const PRICES = [
  "4,650,000,000",
  "4,650,000",
  "4,700,000,000",
  "4,800,000",
  "5,300,000,000",
  "5,100,000",
  "4,900,000,000",
  "4,750,000",
  "5,050,000,000",
  "4,850,000,000",
];
const CSV = [
  `${label("Unit")},"${HEADER}",${label("LivingArea")}`,
  ...PRICES.map((p, i) => `LK1-${i + 1},"${p}",75`),
].join("\n");
const LINE =
  "Máy đang nhớ giá theo «Tỷ đồng» từ một lần nạp trước, nên hỏi 4 ô giá. Nếu cột này là giá cả căn, ghi đủ số đồng, quay lại «Chọn tệp», mở Đơn vị giá và chọn lại «Đồng, viết đủ số».";

type Body = { headers: string[]; rows: string[][]; choices: Choices; about?: FileAbout };

function mark(b: Body): MarkedTable {
  const base = { layer: LAYER, today: "2026-12-25", units: new Map(), listed: new Set<string>() };
  const columns = matchColumns(b.headers, LAYER, b.choices, b.rows);
  const project = { subdivisionKey: "mau-song" };
  const names: ContextNames = {
    projects: [{ source: "catalog", ...project, name: PROJECT }],
    complexes: [],
    areas: [
      {
        project,
        subdivisionName: PROJECT,
        priceUnit: "Billion",
        lastUsedAt: "2026-12-20T03:00:00.000Z",
      },
    ],
  };
  const about = b.about && aboutOf(b.about, { columns, rows: b.rows, units: base.units, names });
  return markTable(b, { ...base, ...(about ? { about } : {}) }, b.choices);
}

/** Opens a file of the project and goes to the preview with no question answered. */
async function openPreview(page: Page) {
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
    name: `${PROJECT}.csv`,
    mimeType: "text/csv",
    buffer: Buffer.from(CSV, "utf8"),
  });
  const next = page.getByRole("button", { name: new RegExp(`^${C.next}`) });
  await expect(page.locator('[data-slot="tep-noi-ve-dau"]')).toBeVisible({ timeout: 15_000 });
  await next.click();
  await expect(page.locator('[data-slot="tep-noi-ve-dau"]')).toHaveCount(0);
  await next.click();
  await next.click();
  await expect(page.locator('[data-state="gia-nho"]')).toBeVisible({ timeout: 15_000 });
  await dungYen(page);
}

/** The words of the line and of the read prices that do not fit their box. */
const cutWords = (page: Page) =>
  page.locator('[data-gia-doc], [data-state="gia-nho"]').evaluateAll((all) =>
    all.flatMap((el) => {
      const cell = el.parentElement!;
      const own = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
      const box = cell.getBoundingClientRect();
      const words = el.getBoundingClientRect();
      const isOut = words.right > box.right + 1 || words.bottom > box.bottom + 1;
      return own || isOut ? [el.textContent ?? ""] : [];
    }),
  );

async function checkPreview(page: Page) {
  await expect(page.locator('[data-state="gia-nho"]')).toHaveText(LINE);
  expect(await cutWords(page), "words are cut").toEqual([]);
  const wider = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(wider, "the page scrolls sideways").toBeLessThanOrEqual(0);
}

test.describe("cot-gia-hieu-phay-nghin", () => {
  test.setTimeout(120_000);

  test("the preview says why the remembered unit asks, none cut, at its width and at 768", async ({
    page,
  }, info) => {
    test.skip(!["1024", "1440"].includes(info.project.name), "the screen is for a computer");
    await openPreview(page);
    await checkPreview(page);
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await dungYen(page);
      const r = await new AxeBuilder({ page })
        .withTags(AXE_TAGS)
        .exclude("nextjs-portal")
        .analyze();
      expect(
        r.violations.map((v) => v.id),
        `axe, ${scheme}`,
      ).toEqual([]);
    }
    await page.setViewportSize({ width: 768, height: 1024 });
    await dungYen(page);
    await checkPreview(page);
  });

  test("pictures for E6: the preview at 1440 and 768", async ({ page }, info) => {
    test.skip(process.env["PHAY_NGHIN_ANH"] !== "1", "pictures for a grading round");
    test.skip(info.project.name !== "1440", "taken once");
    const evidence = join(process.cwd(), "_acceptance/cot-gia-hieu-phay-nghin/evidence");
    mkdirSync(evidence, { recursive: true });
    await openPreview(page);
    await checkPreview(page);
    await chupAnh(page, { path: join(evidence, "e6-1-xem-truoc-1440.png") });
    await page.setViewportSize({ width: 768, height: 1024 });
    await dungYen(page);
    await page.locator('[data-state="gia-nho"]').scrollIntoViewIfNeeded();
    await checkPreview(page);
    await chupAnh(page, { path: join(evidence, "e6-2-xem-truoc-768.png") });
  });
});
