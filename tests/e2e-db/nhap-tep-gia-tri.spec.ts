// E7 of row NT-C (nap-tep-doc-dung-gia-tri; AC-2, AC-5, AC-6) on this lane's Postgres: a list agent imports a file whose
// cells raise doubts, reads why each one asks, picks the row of a repeated unit by keyboard, and finds that row's price
// on the inventory.
//   bash _acceptance/nap-tep-doc-dung-gia-tri/rang/chay.sh E7
// The screen says it is for a computer below 768 px, so the widths are 1024 and 1440. The words are written out here,
// not imported: on the code before the row this file loads and fails at the step, not at a missing name.
// A second file holds two notes that may be phone numbers: one is put in by keyboard and reaches its listing, the other
// stays out. With GIA_TRI_ANH=1 (chay.sh anh) it also takes the six pictures E8 reads.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { sampleCatalog } from "../../src/modules/catalog";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import { IMPORT_COPY as C } from "../../src/modules/imports/ui/copy";
import { waitReady } from "../../tools/e2e_templates/runner";
import { regionReady } from "../e2e/phone-list";
import { chupAnh } from "../e2e/sua-trang";
import { laneVar } from "../support/lane";
import { signInWithCode } from "./dang-nhap-vai";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
// Read when a test connects, not when the file loads: `playwright --list` loads this file with no lane set.
const ownerUrl = () =>
  `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/dang_nhap_e2e_${RUN}`;
const DIR = join(process.cwd(), "tests/fixtures/nhap-excel/gia-tri");
const FILE = join(DIR, "nhieu-lo.xlsx");
/** The hand-written key of the same file, the one E8 reads beside the pictures. */
const KEY = (
  JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as {
    files: Record<string, { left: number[] }>;
  }
).files["nhieu-lo.xlsx"]!;
const SCHEMES = ["light", "dark"] as const;

/** A company of this width's own with one list agent, and the shared catalog. */
async function makeAgent(width: string, tag = "gia-tri"): Promise<string> {
  const email = `${tag}-${width}-${RUN}@example.test`;
  const name = `[Tên] Giá trị ${width}`;
  const db = new pg.Client({ connectionString: ownerUrl() });
  await db.connect();
  const idOf = async (text: string, values: unknown[]) =>
    (await db.query<{ id: string }>(text, values)).rows[0]!.id;
  try {
    const company = await idOf("insert into companies (name) values ($1) returning id", [
      `[Sàn thử ${tag} ${width}]`,
    ]);
    const user = await idOf(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, name],
    );
    await db.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{ListAgent}')",
      [company, user, name],
    );
    const catalog = await db.query("select 1 from catalog_aliases limit 1");
    if (!catalog.rowCount)
      for (const s of catalogLoadStatements(sampleCatalog())) await db.query(s.text, s.values);
  } finally {
    await db.end();
  }
  return email;
}

const next = (page: Page) => page.getByRole("button", { name: new RegExp(`^${C.next}`) });

async function seriousAxe(page: Page): Promise<string[]> {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity),
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

/** The words of one block that are wider than the box that holds them. */
const overflowing = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((blocks) =>
    blocks
      .flatMap((b) => [b, ...b.querySelectorAll("legend, p, li, span, div, button")])
      .filter((el) => el.clientWidth > 0 && el.scrollWidth > el.clientWidth)
      .map((el) => `${el.tagName.toLowerCase()} «${(el.textContent ?? "").slice(0, 60)}»`),
  );

/** One picture into the record, only when the run asks for pictures. */
async function takePicture(page: Page, name: string) {
  if (process.env["GIA_TRI_ANH"] !== "1") return;
  const evidence = join(process.cwd(), "_acceptance/nap-tep-doc-dung-gia-tri/evidence");
  mkdirSync(evidence, { recursive: true });
  // From the top: the bar of the shell sticks to wherever the page was scrolled, over the words E8 reads.
  await page.evaluate(() => window.scrollTo(0, 0));
  await chupAnh(page, { path: join(evidence, name), fullPage: true });
}

/** Light and dark: nothing serious for axe, no words past their box, and a picture of a step that has a name for one. */
async function settledInBothSchemes(
  page: Page,
  picture: string | null,
  blocks: string,
  width: string,
) {
  const step = picture ?? "row 10 picked";
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousAxe(page), `axe ${step} ${scheme}`).toEqual([]);
    expect(await overflowing(page, blocks), `words past their box, ${step} ${scheme}`).toEqual([]);
    // E8 reads light at 1440 and dark at 1024.
    if (picture && (scheme === "light") === (width === "1440"))
      await takePicture(page, `${picture}-${width}-${scheme === "light" ? "sang" : "toi"}.png`);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

test("doubtful values: each question says why, the picked row of a repeated unit is the one on the inventory", async ({
  page,
}, info) => {
  const width = info.project.name;
  test.skip(width !== "1024" && width !== "1440", "the import is for a computer: 1024 and 1440");
  test.setTimeout(240_000);
  await signInWithCode(page, await makeAgent(width));
  await page.goto("/nhap-tep");
  await waitReady(page);
  await page.getByLabel(C.drop).setInputFiles(FILE);
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 30_000 });
  await next(page).click();
  await next(page).click();

  // Step 3: a far price with its reason, the line of the column with personal data, the repeated unit.
  const far = page.locator("fieldset").filter({ hasText: "«500 triệu» ở cột Giá chào" });
  await expect(far).toBeVisible();
  await expect(far.locator('[data-slot="ly-do"]')).toContainText("Xa các giá khác trong cột");
  const questions = page.locator("fieldset").filter({ has: page.getByRole("textbox") });
  expect(await questions.count()).toBeGreaterThan(4);
  await expect(questions.locator('[data-slot="ly-do"]')).toHaveCount(await questions.count());
  await expect(
    page.locator('[data-slot="du-lieu-nguoi"]').filter({ hasText: "số điện thoại" }),
  ).toContainText("Cột Ghi chú: 2 ô có số điện thoại");
  const repeated = page.locator('[data-slot="ma-trung"]').filter({ hasText: "GT-003" });
  await expect(repeated).toContainText("Mã GT-003 có ở dòng 3 và 10");
  const first = repeated.getByRole("button", { name: "Dòng 3", exact: true });
  const later = repeated.getByRole("button", { name: "Dòng 10", exact: true });
  await expect(first).toHaveAttribute("aria-pressed", "true");
  const ASKED = 'fieldset, [data-slot="du-lieu-nguoi"], [data-slot="ma-trung"]';
  await settledInBothSchemes(page, "gia-tri", ASKED, width);

  // Step 4 as the file opens, the state E8 compares with the hand-written key: the first row of each code is taken.
  await next(page).click();
  const sum = page.locator('[data-slot="o-can-nguoi"]');
  const left = sum.locator('[data-why="duplicate-unit"]');
  await expect(left).toHaveText(`3 dòng trùng mã (dòng ${KEY.left.join(", ")})`);
  await settledInBothSchemes(page, "xem-truoc", '[data-slot="o-can-nguoi"]', width);
  await page.getByRole("button", { name: C.back, exact: true }).click();

  // By keyboard: Tab to the later row, Enter takes it.
  await first.focus();
  await page.keyboard.press("Tab");
  await expect(later).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(later).toHaveAttribute("aria-pressed", "true");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await settledInBothSchemes(page, null, ASKED, width);

  // Step 4: the sum by reason, with the row now left out.
  await next(page).click();
  await expect(sum.locator('[data-why="price-far"]')).toHaveText("2 ô giá lệch xa (dòng 30, 40)");
  await expect(left).toHaveText("3 dòng trùng mã (dòng 3, 250, 255)");
  await expect(sum.locator('[data-why="phone-in-cell"]')).toHaveText(
    "2 ô có số điện thoại (dòng 60, 210)",
  );
  await settledInBothSchemes(page, null, '[data-slot="o-can-nguoi"]', width);

  await page.getByRole("button", { name: /^Áp \d+ dòng/ }).click();
  await expect(page.locator('[data-state="xong"]')).toContainText(C.done(257), { timeout: 60_000 });

  // The inventory: one listing of the unit, with the price of row 10 (4,3 tỷ), not of row 3 (4,2 tỷ).
  await page.goto("/inventory");
  await waitReady(page);
  await regionReady(page);
  // The import taught the company the header of the file, so the column now carries that word.
  const box = page.locator('[data-slot="data-region"]').getByLabel("Lọc cột Mã căn");
  await expect(async () => {
    await box.fill("GT-003");
    await page.waitForTimeout(300);
    await expect(box).toHaveValue("GT-003", { timeout: 100 });
  }).toPass();
  const rows = page.locator('[data-slot="data-region-body"] tbody tr[data-row-id]');
  await expect(rows).toHaveCount(1);
  await expect(rows.locator("[data-record-open]")).toHaveText("GT-003");
  await expect(rows.locator('td[data-col-id="Listing.listPrice"]')).toContainText("4,3 tỷ");
});

test("a note that may be a phone number: put in by keyboard it reaches its listing, left alone it stays out", async ({
  page,
}, info) => {
  const width = info.project.name;
  test.skip(width !== "1024" && width !== "1440", "the import is for a computer: 1024 and 1440");
  test.setTimeout(180_000);
  await signInWithCode(page, await makeAgent(width, "khong-chac"));
  await page.goto("/nhap-tep");
  await waitReady(page);
  await page.getByLabel(C.drop).setInputFiles(join(DIR, "khong-chac.csv"));
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 30_000 });
  await next(page).click();
  await next(page).click();

  // Each doubt is a question of its own, with the cell's words and why it asks; nothing pressed means out.
  const doubt = (text: string) =>
    page.locator('[data-slot="khong-chac"]').filter({ hasText: text });
  const putIn = doubt("Cọc 750.500.500");
  const leftOut = doubt("Cọc 320.500.500 khi ký");
  for (const box of [putIn, leftOut]) {
    await expect(box.locator('[data-slot="ly-do"]')).toHaveText(
      "Có thể là số điện thoại, máy không chắc. Không chọn gì thì ô không vào tin.",
    );
    await expect(box.getByRole("button", { name: "Không đưa vào tin" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }
  // By keyboard: Tab from «Không đưa vào tin» to «Đưa vào tin», Enter.
  await putIn.getByRole("button", { name: "Không đưa vào tin" }).focus();
  await page.keyboard.press("Tab");
  const take = putIn.getByRole("button", { name: "Đưa vào tin", exact: true });
  await expect(take).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(take).toHaveAttribute("aria-pressed", "true");
  await expect(leftOut.getByRole("button", { name: "Đưa vào tin", exact: true })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await settledInBothSchemes(page, "khong-chac", '[data-slot="khong-chac"]', width);

  await next(page).click();
  await expect(page.locator('[data-slot="o-can-nguoi"] [data-why="phone-maybe"]')).toHaveText(
    "1 ô có thể là số điện thoại (dòng 2)",
  );
  await page.getByRole("button", { name: /^Áp \d+ dòng/ }).click();
  await expect(page.locator('[data-state="xong"]')).toContainText(C.done(3), { timeout: 60_000 });

  // On the inventory the note put in is the file's own text; the one left alone is nowhere.
  await page.goto("/inventory");
  await waitReady(page);
  await regionReady(page);
  const body = page.locator('[data-slot="data-region-body"]');
  await expect(body.getByText("Cọc 750.500.500", { exact: true })).toHaveCount(1);
  await expect(body).not.toContainText("320.500.500");
  const db = new pg.Client({ connectionString: ownerUrl() });
  await db.connect();
  try {
    const { rows } = await db.query<{ notes: string }>(
      `select string_agg(l.custom_fields::text, ' ') as notes from listings l
         join company_members m on m.company_id = l.company_id
         join identity.users u on u.id = m.user_id
        where u.email = $1`,
      [`khong-chac-${width}-${RUN}@example.test`],
    );
    expect(rows[0]!.notes, "an ordinary note is lost").toContain("Cọc 750.500.500");
    expect(rows[0]!.notes.replace(/\D/g, ""), "phone became a value").not.toContain("320500500");
  } finally {
    await db.end();
  }
});
