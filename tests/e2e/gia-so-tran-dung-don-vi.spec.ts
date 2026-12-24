// Row gia-so-tran-dung-don-vi (AC-9, AC-10) in a real browser: the preview step of the real import screen, on
// /proto/nap-tep-chon-tep-ro with the API answered here by the rules the server runs. Measured at 1024 and 1440, and at
// 768, the narrowest width the screen opens at: no price is cut, the page is never wider than the window, axe finds
// nothing in light or dark. The pictures E6 reads are taken by `rang/chay.sh anh` (GIA_SO_TRAN_ANH=1).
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
  type FileAbout,
  type LayerView,
  type MarkedTable,
} from "../../src/modules/imports";
import { IMPORT_COPY as C } from "../../src/modules/imports/ui/copy";

import { chupAnh } from "./sua-trang";

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const HEADER = "Giá (nghìn đồng)";
const EVIDENCE = join(process.cwd(), "_acceptance/gia-so-tran-dung-don-vi/evidence");
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** Sixty rows, 57 counted in thousands, ten of them under the fifty drawn; the widest prices are drawn. */
const PRICES = Array.from({ length: 60 }, (_, i) => {
  const first = [
    "4.650.000",
    "4.657.000",
    "650.000",
    "liên hệ",
    "4,9 tỷ",
    "12.345.000",
    "18.875.000",
  ];
  return first[i] ?? (i === 57 ? "19.999.000" : `4.${100 + i}.000`);
});
const CSV = [
  `${label("Unit")},"${HEADER}",${label("LivingArea")}`,
  ...PRICES.map((p, i) => `LK1-${i + 1},"${p}",75`),
].join("\n");

type Body = { headers: string[]; rows: string[][]; choices: Choices; about?: FileAbout };

function mark(b: Body): MarkedTable {
  const base = { layer: LAYER, today: "2026-12-24", units: new Map(), listed: new Set<string>() };
  const columns = matchColumns(b.headers, LAYER, b.choices, b.rows);
  const names = { projects: [], complexes: [], areas: [] };
  const about = b.about && aboutOf(b.about, { columns, rows: b.rows, units: base.units, names });
  return markTable(b, { ...base, ...(about ? { about } : {}) }, b.choices);
}

const settle = (page: Page) =>
  page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));

/** Opens the file, says which column is the asking price, answers one of the two questions, stops on the preview. */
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
    name: "gia-nghin-dong.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(CSV, "utf8"),
  });
  const next = page.getByRole("button", { name: new RegExp(`^${C.next}`) });
  await expect(page.locator('[data-slot="tep-noi-ve-dau"]')).toBeVisible({ timeout: 15_000 });
  await next.click();
  await page.getByRole("combobox", { name: new RegExp(`${label("ListPrice")}$`) }).click();
  await page.getByRole("option", { name: HEADER, exact: true }).click();
  await next.click();
  const answer = page.locator("fieldset", { hasText: "650.000" }).getByRole("textbox").first();
  await answer.fill("650 triệu");
  await answer.blur();
  await next.click();
  await expect(page.locator('[data-state="gia-nhan"]')).toBeVisible({ timeout: 15_000 });
  await settle(page);
}

/** The price lines whose words do not fit their box, and the sum line when it does not. */
const cutWords = (page: Page) =>
  page.locator('[data-gia-doc], [data-state="gia-nhan"]').evaluateAll((all) =>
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
  const list = page.locator('[role="listitem"]');
  const line = (row: number) => list.nth(row).locator("[data-gia-doc]");
  await expect(line(0)).toHaveText("nhân 1.000: 4,65 tỷ");
  await expect(line(1)).toHaveText("nhân 1.000: 4,657 tỷ");
  await expect(line(2)).toHaveText("đọc là 650 triệu");
  await expect(line(3)).toHaveCount(0);
  await expect(line(4)).toHaveCount(0);
  await expect(page.locator('[data-state="gia-nhan"]')).toContainText(
    "Máy đã nhân 1.000 cho 57 ô giá, từ 4,107 tỷ tới 19,999 tỷ.",
  );
  expect(await cutWords(page), "a price is cut").toEqual([]);
  const wider = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(wider, "the page scrolls sideways").toBeLessThanOrEqual(0);
}

test.describe("gia-so-tran-dung-don-vi", () => {
  test.setTimeout(120_000);

  test("the preview says each price it read, none cut, at its width and at 768", async ({
    page,
  }, info) => {
    test.skip(!["1024", "1440"].includes(info.project.name), "the screen is for a computer");
    await openPreview(page);
    await checkPreview(page);
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await settle(page);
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
    await settle(page);
    await checkPreview(page);
  });

  test("pictures for E6: the preview at 1440 and 768", async ({ page }, info) => {
    const isAsked = process.env["GIA_SO_TRAN_ANH"] === "1" && info.project.name === "1440";
    test.skip(!isAsked, "pictures for a grading round, taken once");
    mkdirSync(EVIDENCE, { recursive: true });
    await openPreview(page);
    await checkPreview(page);
    await chupAnh(page, { path: join(EVIDENCE, "e6-1-xem-truoc-1440.png") });
    await page.setViewportSize({ width: 768, height: 1024 });
    await settle(page);
    await page.locator("[data-gia-doc]").first().scrollIntoViewIfNeeded();
    await checkPreview(page);
    await chupAnh(page, { path: join(EVIDENCE, "e6-2-xem-truoc-768.png") });
  });
});
