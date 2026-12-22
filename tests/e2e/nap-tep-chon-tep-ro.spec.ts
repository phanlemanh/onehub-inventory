// E3 of row NT-P (nap-tep-chon-tep-ro): the first step of the real import screen in a real browser, at 1024 and 1440,
// on /proto/nap-tep-chon-tep-ro with the API answered here. (1) the keyboard reaches «Chọn tệp» and Enter or Space opens
// the file chooser; (2) the quick preview of a 28-column file keeps every column straight (cell left edges within
// 1 px), does not widen the step, and scrolls sideways to column V with the row-number and header columns held still
// (Hỏi-3: A); (3) a cut cell tells its whole text on hover; (4) axe finds nothing, light and dark, before and after.
// Each measure is a check function; its red direction (the old « · » joined line) is pinned by message.
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { FILE_WORDS as W } from "../../src/modules/imports/ui/file-words";

import { chupAnh } from "./sua-trang";

const FILE = join(process.cwd(), "tests/fixtures/nhap-excel/chon-tep/nhieu-cot.csv");
const TIDY = join(process.cwd(), "tests/fixtures/nhap-excel/gon.xlsx");
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const WIDTHS = ["1024", "1440"];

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

const settle = (page: Page) =>
  page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));

/** The left edge of every cell of each lettered column, over the body rows of the preview. */
async function columnEdges(page: Page): Promise<Record<string, number[]>> {
  return page.locator('[data-slot="xem-nhanh"]').evaluate((place) => {
    const out: Record<string, number[]> = {};
    for (const cell of place.querySelectorAll<HTMLElement>("tbody [data-cot]")) {
      const td = cell.closest("td") ?? cell;
      (out[cell.dataset.cot!] ??= []).push(td.getBoundingClientRect().left);
    }
    return out;
  });
}

/** Red unless every column's cells start at one x (within 1 px) and there are rows to measure. */
function checkStraight(edges: Record<string, number[]>, where: string): void {
  const letters = Object.keys(edges);
  if (letters.length === 0)
    throw new Error(`column x drift: no lettered cell in the preview (${where})`);
  for (const [letter, xs] of Object.entries(edges)) {
    const drift = Math.max(...xs) - Math.min(...xs);
    if (drift > 1)
      throw new Error(`column x drift: ${letter} moves ${drift.toFixed(1)} px (${where})`);
  }
}

test.describe("nap-tep-chon-tep-ro (E3)", () => {
  test.setTimeout(120_000);

  test("(1) Tab reaches «Chọn tệp»; Enter and Space open the file chooser", async ({
    page,
  }, info) => {
    test.skip(!WIDTHS.includes(info.project.name), "the screen is for a computer");
    await open(page);
    page.on("filechooser", () => undefined);
    const choose = page.getByRole("button", { name: W.choose, exact: true });
    await page.locator("h1").first().click();
    for (
      let i = 0;
      i < 40 && !(await choose.evaluate((el) => el === document.activeElement));
      i += 1
    )
      await page.keyboard.press("Tab");
    await expect(choose, "Tab never reaches «Chọn tệp»").toBeFocused();
    for (const key of ["Enter", "Space"]) {
      const [chooser] = await Promise.all([
        page.waitForEvent("filechooser", { timeout: 5_000 }),
        page.keyboard.press(key),
      ]);
      expect(chooser, key).toBeTruthy();
    }
  });

  test("(2)–(4) the preview of 28 columns: straight, inside the step, scrolled with held columns, hover, axe", async ({
    page,
  }, info) => {
    test.skip(!WIDTHS.includes(info.project.name), "the screen is for a computer");
    await open(page);
    const pageWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
    const before = await pageWidth();
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await settle(page);
      const r = await new AxeBuilder({ page })
        .withTags(AXE_TAGS)
        .exclude("nextjs-portal")
        .analyze();
      expect(
        r.violations.map((v) => v.id),
        `axe, before a file, ${scheme}`,
      ).toEqual([]);
    }
    await page.emulateMedia({ colorScheme: "light" });

    await page.getByLabel(/Kéo tệp vào đây/).setInputFiles(FILE);
    const place = page.locator('[data-slot="xem-nhanh"]');
    await expect(place.locator('[data-dong="3"]')).toBeVisible({ timeout: 15_000 });
    await settle(page);

    // (2) Straight columns, and the step no wider than before.
    checkStraight(await columnEdges(page), `${info.project.name}, at rest`);
    expect(await pageWidth(), "the preview widens the page").toBeLessThanOrEqual(before);

    // Scrolled sideways to column V: the error cell is in sight, the row numbers and the header column stay put.
    const held = async () =>
      place.evaluate((p) => {
        const num = p.querySelector<HTMLElement>('[data-dong="4"]')!.closest("td")!;
        const tr = num.closest("tr")!;
        const last = tr.querySelector<HTMLElement>("td:last-child")!;
        return [num.getBoundingClientRect().left, last.getBoundingClientRect().left];
      });
    const [numBefore, lastBefore] = await held();
    const error = place.locator('[data-cot="V"][data-o-loi]');
    await error.scrollIntoViewIfNeeded();
    await settle(page);
    await expect(error).toBeInViewport();
    const scrolled = await place.evaluate((p) => {
      const s = [...p.querySelectorAll<HTMLElement>("*")].find((el) => el.scrollLeft > 0);
      return s?.scrollLeft ?? 0;
    });
    expect(scrolled, "the preview did not scroll sideways").toBeGreaterThan(0);
    const [numAfter, lastAfter] = await held();
    expect(
      Math.abs(numAfter! - numBefore!),
      "row numbers moved with the scroll",
    ).toBeLessThanOrEqual(1);
    expect(
      Math.abs(lastAfter! - lastBefore!),
      "header column moved with the scroll",
    ).toBeLessThanOrEqual(1);
    checkStraight(await columnEdges(page), `${info.project.name}, scrolled`);

    // (3) A cut cell tells its whole text on hover.
    const cut = place.locator('[data-slot="truncated-text"][data-cut="true"]').first();
    await expect(cut, "no cell of the 28-column file is cut").toHaveCount(1);
    await expect(cut).toHaveAttribute("title", (await cut.textContent())!);

    // (4) axe once read, light and dark.
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await settle(page);
      const r = await new AxeBuilder({ page })
        .withTags(AXE_TAGS)
        .exclude("nextjs-portal")
        .analyze();
      expect(
        r.violations.map((v) => v.id),
        `axe, file read, ${scheme}`,
      ).toEqual([]);
    }
  });

  // NAP_TEP_ANH is set by `rang/chay.sh anh`: the pictures E4 reads, taken at the graded commit.
  // CI of PR #394 (tests/e2e-db/nhap-excel.spec.ts:1212 at 1024 and 1440, owner's CI-b 2026-12-22): the rows with the
  // ghost «Lấy làm tiêu đề» button stood taller than the header row with its badge, so the preview did not keep one
  // line per row. Same measure as that test, on this file. Red before the fix: 'a preview row stands taller'.
  test("(5) every preview row keeps one line: the button rows and the badge row stand the same height", async ({
    page,
  }, info) => {
    test.skip(!WIDTHS.includes(info.project.name), "the screen is for a computer");
    await open(page);
    await page.getByLabel(/Kéo tệp vào đây/).setInputFiles(FILE);
    await expect(page.locator('[data-slot="xem-nhanh"] tbody tr').first()).toBeVisible({
      timeout: 15_000,
    });
    const tall = await page.locator('[data-slot="xem-nhanh"] tbody tr').evaluateAll((rows) => {
      const heights = rows.map((row) => row.getBoundingClientRect().height);
      const least = Math.min(...heights);
      return rows
        .filter((_, i) => heights[i]! > least + 1)
        .map((row) => row.querySelector("[data-dong]")?.getAttribute("data-dong"));
    });
    expect(tall, "a preview row stands taller").toEqual([]);
  });

  test("pictures for E4: before a file, a file with error cells and a nameless column, after «Đổi tệp»", async ({
    page,
  }, info) => {
    const wide = info.project.name === "1440";
    test.skip(!process.env["NAP_TEP_ANH"] || !wide, "pictures for a grading round, at 1440");
    const dir = join(process.cwd(), "_acceptance/nap-tep-chon-tep-ro/evidence");
    const snap = async (name: string) => {
      await settle(page);
      await chupAnh(page, { path: join(dir, `${name}.png`), fullPage: true });
    };
    await open(page);
    await snap("e4-1-chua-chon-1440");
    await page.getByLabel(/Kéo tệp vào đây/).setInputFiles(FILE);
    await expect(page.locator('[data-slot="ghi-chu-tep"]')).toBeVisible({ timeout: 15_000 });
    await snap("e4-2-da-doc-1440");
    const [chooser] = await Promise.all([
      page.waitForEvent("filechooser"),
      page.getByRole("button", { name: W.change, exact: true }).click(),
    ]);
    await chooser.setFiles(TIDY);
    await expect(page.locator('[data-slot="file-pick"]')).toContainText("gon.xlsx", {
      timeout: 15_000,
    });
    await expect(page.locator('[data-slot="file-pick"][data-state="da-chon"]')).toBeVisible();
    await snap("e4-3-doi-tep-1440");
  });

  test("red: the old joined line « · » reads as drift", () => {
    // The old preview put a row's cells in one line joined by « · »: column C's x moved with column B's text length.
    expect(() => checkStraight({ C: [210, 264.5, 233] }, "joined line")).toThrow(
      /^column x drift: C moves 54\.5 px/,
    );
    expect(() => checkStraight({}, "no table")).toThrow(/^column x drift: no lettered cell/);
    expect(() => checkStraight({ C: [210, 210.6] }, "straight")).not.toThrow();
  });
});
