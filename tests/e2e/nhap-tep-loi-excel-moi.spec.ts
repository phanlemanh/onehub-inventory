// E4 of row NT-H (nap-tep-loi-excel-moi): the two pictures of step one after a file with the new Excel errors was read,
// on the real import screen (/proto/nap-tep-chon-tep-ro, the API answered here), axe checked on each. Runs only with
// NAP_TEP_ANH=1 (rang/chay.sh anh): what the step does with such a file is held by the screen tests.
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { xlsxOf } from "../fixtures/nhap-excel/xlsx-sinh";

import { chupAnh } from "./sua-trang";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const SHOTS: Record<string, { scheme: "light" | "dark"; file: string }> = {
  "1440": { scheme: "light", file: "e4-1-loi-moi-1440.png" },
  "1024": { scheme: "dark", file: "e4-2-loi-moi-1024-toi.png" },
};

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

// Every cell with an error stands in the first ten rows, so a reader can count them against the notes.
const ROWS = [
  ["Mã căn", "Toà", "Diện tích", "Giá chào"],
  ["C-01", "C", "61,5", "#SPILL!"],
  ["C-02", "C", "#CALC!", "3,2 tỷ"],
  ["C-03", "C", "70", "3,4 tỷ"],
  ["C-04", "C", "#CALC!", "3,5 tỷ"],
  ["C-05", "C", "72,5", "#UNKNOWN!"],
  ...Array.from({ length: 12 }, (_, i) => [
    `C-${String(i + 6).padStart(2, "0")}`,
    "C",
    "75",
    "3,8 tỷ",
  ]),
];

test("nap-tep-loi-excel-moi (E4): pictures of the new errors, axe clean", async ({
  page,
}, info) => {
  test.skip(process.env["NAP_TEP_ANH"] !== "1", "only on a capture run (rang/chay.sh anh)");
  const evidence = join("_acceptance", "nap-tep-loi-excel-moi", "evidence");
  const shot = SHOTS[info.project.name];
  test.skip(shot === undefined, "one picture at 1440 and one at 1024");
  const { scheme, file } = shot!;
  await page.emulateMedia({ colorScheme: scheme });
  await page.route("**/api/v1/**", (route) => {
    const req = route.request();
    if (req.method() === "GET") return route.fulfill({ json: [] });
    if (req.url().endsWith("/imports/preview")) return route.fulfill({ json: SIMPLE });
    return route.fulfill({ status: 404, json: {} });
  });
  await page.goto("/proto/nap-tep-chon-tep-ro?role=ListAgent");
  await expect(page.locator('[data-slot="file-pick"][data-state="chua-chon"]')).toBeVisible();
  await page.getByLabel(/Kéo tệp vào đây/).setInputFiles({
    name: "bang-hang.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: Buffer.from(xlsxOf([{ name: "Quỹ căn", rows: ROWS }])),
  });
  await expect(page.locator('[data-slot="ghi-chu-tep"]')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[data-slot="xem-nhanh"] [data-o-loi]')).toHaveText([
    "#SPILL!",
    "#CALC!",
    "#CALC!",
    "#UNKNOWN!",
  ]);
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
  const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).exclude("nextjs-portal").analyze();
  expect(
    axe.violations.map((v) => v.id),
    `axe, ${scheme}`,
  ).toEqual([]);
  await chupAnh(page, { path: join(evidence, file), fullPage: true });
});
