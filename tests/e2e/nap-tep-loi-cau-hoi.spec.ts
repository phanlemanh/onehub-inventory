// Record don-mot-khoi-mot-kieu (row NQ-C), AC-9, in a real browser: the six questions of an import whose sentence now says
// how they are answered, one file that asks them all, on /proto/nap-tep-chon-tep-ro with the API answered here by the
// rules the server runs. Measured at 1024 and at 768, the narrowest width the step opens at: nothing is wider than its
// box and the page does not scroll sideways. A phone has a screen of its own, without the step.
import { expect, test, type Page } from "@playwright/test";

import { fold, label } from "../../src/modules/company-config";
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

import { dungYen } from "./dung-yen";
import { suaTrang } from "./sua-trang";

const OWN_NUMBER = "Số khoá";
const LAYER: LayerView = {
  labels: [],
  fields: [{ code: "so_khoa", name: OWN_NUMBER, kind: "number", options: [] }],
  aliases: [],
  templates: [],
};
const TWO_TOWERS = "0912";
const HEADERS = [
  label("Unit"),
  label("ListPrice"),
  label("LegalStatus"),
  label("StandardStatus"),
  OWN_NUMBER,
];
/** Sixty-two rows, enough for a price to be far from its column; the first ones ask the six questions. */
const ROWS = Array.from({ length: 62 }, (_, i) => {
  const row = [`A-${i + 1}`, "4,6 tỷ", "Sổ hồng", "Đang bán", "12"];
  if (i === 1) row[0] = "A-1";
  if (i === 2) row[0] = TWO_TOWERS;
  if (i === 3) row[1] = "46,5 tỷ";
  if (i === 4) row[2] = "Sổ hồng, đã bán";
  if (i === 5 || i === 6) row[3] = "Ngừng hẳn";
  if (i === 7) row[4] = "chữ lạ";
  return row;
});
const CSV = [HEADERS, ...ROWS].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
const SAID = [
  "Mã A-1 có ở dòng 1 và 2. Chọn dòng lấy vào.",
  `«${TWO_TOWERS}» ở cột Căn · 1 ô. Chọn đúng căn.`,
  "Máy không tự đổi. Chọn nhận hoặc bỏ. Chưa nhận thì các dòng giữ như tệp ghi.",
  "Xa các giá khác trong cột (ở giữa là 4,6 tỷ) — gõ lại giá đúng",
  "Không đúng kiểu của cột này — gõ lại cho đúng",
  "Cần lý do ngừng. Chưa chọn thì căn ở «Chưa đủ để rao». Dòng này khác cả nhóm thì gõ trạng thái đúng.",
];

type Body = { headers: string[]; rows: string[][]; choices: Choices; about?: FileAbout };

function mark(b: Body): MarkedTable {
  const units = new Map(
    b.rows.map((r) => {
      const code = r[0]!;
      const unitKeys = code === TWO_TOWERS ? ["S1.01-0912", "S1.02-0912"] : [`k-${code}`];
      return [fold(code), { kind: "catalog" as const, via: "catalog" as const, unitKeys }];
    }),
  );
  const base = { layer: LAYER, today: "2026-12-24", units, listed: new Set<string>() };
  const columns = matchColumns(b.headers, LAYER, b.choices, b.rows);
  const names = { projects: [], complexes: [], areas: [] };
  const about = b.about && aboutOf(b.about, { columns, rows: b.rows, units, names });
  return markTable(b, { ...base, ...(about ? { about } : {}) }, b.choices);
}

async function openQuestions(page: Page) {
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
    name: "sau-cau-hoi.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(CSV, "utf8"),
  });
  const next = page.getByRole("button", { name: new RegExp(`^${C.next}`) });
  await expect(page.locator('[data-slot="tep-noi-ve-dau"]')).toBeVisible({ timeout: 15_000 });
  await next.click();
  await expect(page.getByRole("combobox").first()).toBeVisible();
  await next.click();
  await expect(page.locator('[data-slot="ma-trung"]')).toBeVisible({ timeout: 15_000 });
  await page.getByText(C.rowByRow).click();
  await dungYen(page);
}

/** What is wider than its box inside the questions, and a page that scrolls sideways. */
const tooWide = (page: Page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    return [
      ...[...document.querySelectorAll<HTMLElement>("fieldset, fieldset *")]
        .filter((el) => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1)
        .filter((el) => !el.matches("input, .sr-only"))
        .map((el) => `${el.tagName} ${el.textContent?.slice(0, 60)}`),
      ...(root.scrollWidth > root.clientWidth
        ? [`page ${root.scrollWidth} > ${root.clientWidth}`]
        : []),
    ];
  });

test.describe("nap-tep-loi-cau-hoi", () => {
  test("six sentences say how to answer, and none is wider than its box", async ({
    page,
  }, info) => {
    test.setTimeout(90_000);
    test.skip(info.project.name !== "1024", "measured at 1024 and 768");
    await openQuestions(page);
    for (const width of [1024, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await dungYen(page);
      for (const words of SAID)
        await expect(page.getByText(words).first(), `${width}: ${words}`).toBeVisible();
      expect(await tooWide(page), `${width}: wider than its box`).toEqual([]);
    }
    // Control: the measure sees a sentence that does not break.
    await suaTrang(page, () => {
      for (const el of document.querySelectorAll<HTMLElement>("fieldset p"))
        el.style.cssText = "white-space: nowrap; width: 80px";
    });
    expect((await tooWide(page)).length, "the measure sees nothing").toBeGreaterThan(0);
  });

  test("a phone is not asked: it shows one sentence in place of the import", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "360", "360");
    await page.goto("/proto/nap-tep-chon-tep-ro?role=ListAgent");
    await expect(page.locator('[data-state="dien-thoai"]')).toHaveText(C.phone);
    await expect(page.getByLabel(C.drop)).toBeHidden();
  });
});
