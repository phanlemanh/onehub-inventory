// E3 of row NT-I (nap-tep-trang-dau-qua-dai): files near 10 MB whose first sheet is far past the limit, in a real
// browser at 1024 and 1440, on the real import screen (/proto/nap-tep-chon-tep-ro, the API answered here). The sheet
// list or the refusal is there within five seconds; the reason is in sight with no hover; the keyboard passes the long
// sheet by; nothing widens the page; axe finds nothing. «pictures for E4» runs only with NAP_TEP_ANH=1.
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { manyNumbers, manyRows, xlsxOf, xlsxShared } from "../fixtures/nhap-excel/xlsx-sinh";

import { chupAnh } from "./sua-trang";

const TIDY = join(process.cwd(), "tests/fixtures/nhap-excel/gon.xlsx");
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const WIDTHS = ["1024", "1440"];
const LIMIT = 10 * 1024 * 1024;

const WHY =
  "Trang «Lưu trữ» không chọn được: mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.";
const REFUSED =
  "Trang «Lưu trữ» có hơn 50.000 dòng, mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.";

/** A preview answer with nothing to ask: step 1 only needs the call to come back. */
const SIMPLE = {
  columns: [],
  cells: [],
  rows: [],
  counts: { keep: 0, fixed: 0, ask: 0, block: 0 },
  createCount: 0,
  keptCount: 0,
  notCreatedCount: 0,
  canApply: false,
  questions: [],
};

async function open(page: Page) {
  await page.route("**/api/v1/**", (route) => {
    const req = route.request();
    if (req.method() === "GET") return route.fulfill({ json: [] });
    if (req.url().endsWith("/imports/preview")) return route.fulfill({ json: SIMPLE });
    return route.fulfill({ status: 404, json: {} });
  });
  await page.goto("/proto/nap-tep-chon-tep-ro?role=ListAgent");
  await expect(page.locator('[data-slot="file-pick"][data-state="chua-chon"]')).toBeVisible();
}

const choose = (page: Page, name: string, bytes: Uint8Array) =>
  page.getByLabel(/Kéo tệp vào đây/).setInputFiles({
    name,
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: Buffer.from(bytes),
  });
const sheets = (page: Page) => page.getByRole("group", { name: "Trang" });
const longSheet = (page: Page) =>
  sheets(page).getByRole("button", { name: "Lưu trữ · hơn 50.000 dòng" });
const pageWidth = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth);
const settle = (page: Page) =>
  page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));

async function axeBothThemes(page: Page, where: string) {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await settle(page);
    const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).exclude("nextjs-portal").analyze();
    expect(
      r.violations.map((v) => v.id),
      `axe, ${where}, ${scheme}`,
    ).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

// Built once per worker, outside every timed part.
const built = new Map<string, Uint8Array>();
const once = (key: string, make: () => Uint8Array) => {
  if (!built.has(key)) built.set(key, make());
  return built.get(key)!;
};
const forSale = { name: "Đang bán", rows: manyRows(320) };
const FILES = {
  "1.600.000 dòng số": () =>
    once("numbers", () => xlsxOf([{ name: "Lưu trữ", rows: manyNumbers(1_600_000) }, forSale])),
  "900.000 dòng chữ khác nhau": () =>
    once("shared", () => xlsxShared([{ name: "Lưu trữ", rows: manyRows(900_000) }, forSale])),
};

test.describe("nap-tep-trang-dau (E3)", () => {
  test.setTimeout(240_000);
  test.beforeEach(() => {
    test.skip(!WIDTHS.includes(test.info().project.name), "the screen is for a computer");
  });

  for (const [what, file] of Object.entries(FILES))
    test(`(1), (3)–(5) first sheet of ${what}: the list in five seconds, the reason in sight`, async ({
      page,
    }) => {
      const bytes = file();
      expect(bytes.length, "the file stays under the limit").toBeLessThan(LIMIT);
      await open(page);
      const before = await pageWidth(page);
      await choose(page, "kho.xlsx", bytes);
      await expect(sheets(page)).toBeVisible({ timeout: 5_000 });
      await expect(page.getByText("Đang đọc tệp…")).toHaveCount(0);
      await expect(
        sheets(page).getByRole("button", { name: "Đang bán · 320 dòng" }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(longSheet(page)).toBeDisabled();

      // (3) In sight with no hover, and Tab never stops on the long sheet.
      await expect(page.getByText(WHY, { exact: true })).toBeInViewport({ ratio: 1 });
      await expect(longSheet(page)).toHaveAccessibleDescription(WHY);
      await page.locator("h1").first().click();
      const stops: string[] = [];
      for (let i = 0; i < 40 && !stops.includes("Đang bán · 320 dòng"); i += 1) {
        await page.keyboard.press("Tab");
        stops.push(await page.evaluate(() => document.activeElement?.textContent ?? ""));
      }
      expect(stops, "Tab never reaches the sheet that fits").toContain("Đang bán · 320 dòng");
      expect(stops.filter((s) => s.startsWith("Lưu trữ"))).toEqual([]);

      expect(await pageWidth(page), "the list or the reason widens the page").toBe(before);
      await axeBothThemes(page, "a long sheet beside one that fits");
    });

  test("(2), (5) only a sheet of 1.600.000 rows: refused in five seconds, then a good file reads", async ({
    page,
  }) => {
    const bytes = once("alone", () => xlsxOf([{ name: "Lưu trữ", rows: manyNumbers(1_600_000) }]));
    expect(bytes.length, "the file stays under the limit").toBeLessThan(LIMIT);
    await open(page);
    await choose(page, "dai.xlsx", bytes);
    const problem = page.locator('[data-state="tep-loi"]');
    await expect(problem).toContainText(REFUSED, { timeout: 5_000 });
    await expect(page.getByText("Đang đọc tệp…")).toHaveCount(0);
    await axeBothThemes(page, "refused");
    await page.getByLabel(/Kéo tệp vào đây/).setInputFiles(TIDY);
    await expect(page.locator('[data-slot="xem-nhanh"]')).toBeVisible({ timeout: 15_000 });
    await expect(problem).toHaveCount(0);
  });

  test("pictures for E4", async ({ page }, info) => {
    test.skip(process.env["NAP_TEP_ANH"] !== "1", "only on a capture run (rang/chay.sh anh)");
    const evidence = join("_acceptance", "nap-tep-trang-dau-qua-dai", "evidence");
    test.skip(info.project.name !== "1440", "one width");
    const long = { name: "Lưu trữ", rows: manyRows(60_000) };
    await open(page);
    await choose(page, "kho.xlsx", xlsxOf([long, forSale]));
    await expect(page.getByText(WHY, { exact: true })).toBeVisible({ timeout: 15_000 });
    await settle(page);
    await chupAnh(page, { path: join(evidence, "e4-1-trang-qua-dai-1440.png"), fullPage: true });
    await open(page);
    await choose(page, "dai.xlsx", xlsxOf([long]));
    await expect(page.getByText(REFUSED)).toBeVisible({ timeout: 15_000 });
    await settle(page);
    await chupAnh(page, { path: join(evidence, "e4-2-tu-choi-1440.png"), fullPage: true });
  });
});
