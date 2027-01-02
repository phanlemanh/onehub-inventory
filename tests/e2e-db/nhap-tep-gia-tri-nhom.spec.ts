// E5 of NT-C2 (nap-tep-gia-tri-theo-nhom; AC-2, AC-4) on this lane's Postgres: a list agent imports the real-shaped
// sheet, answers each group of spellings of «Loại căn» with one button by keyboard, applies, and imports the same sheet
// again with nothing left to ask about its values.
//   bash _acceptance/nap-tep-gia-tri-theo-nhom/rang/chay.sh E5
// The screen says it is for a computer below 768 px, so the widths are 1024 and 1440.
// With GIA_TRI_NHOM_ANH=1 (chay.sh anh) it takes the two pictures E6 reads, of the hand-typed file on a company that has
// its own «Hoàn thiện» field of four options.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { sampleCatalog } from "../../src/modules/catalog";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import { readTable } from "../../src/modules/imports";
import { IMPORT_COPY as C } from "../../src/modules/imports/ui/copy";
import { waitReady } from "../../tools/e2e_templates/runner";
import { chupAnh } from "../e2e/sua-trang";
import { laneVar } from "../support/lane";
import { signInWithCode } from "./dang-nhap-vai";
import { keepWaiting } from "./giu-cot";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const ownerUrl = () =>
  `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/dang_nhap_e2e_${RUN}`;
const FIXTURES = join(process.cwd(), "tests/fixtures/nhap-excel");
const REAL = join(FIXTURES, "ghep-cot/dang-that.xlsx");
const TYPED = join(FIXTURES, "gia-tri-nhom/phap-ly-hoan-thien.xlsx");
const KEY = JSON.parse(readFileSync(join(FIXTURES, "gia-tri-nhom/dap-an.json"), "utf8")) as {
  companyB: { field: string; options: string[] };
};
const SCHEMES = ["light", "dark"] as const;
/** The groups of «Loại căn» in the real-shaped sheet, each answered by one button. */
const TYPE_GROUPS = 6;
/** A company of this width's own with one list agent, and the shared catalog. */
async function makeAgent(
  width: string,
  field?: { name: string; options: string[] },
): Promise<string> {
  const email = `gia-tri-nhom-${width}-${field ? "b" : "a"}-${RUN}@example.test`;
  const name = `[Tên] Giá trị ${width}`;
  const db = new pg.Client({ connectionString: ownerUrl() });
  await db.connect();
  const idOf = async (text: string, values: unknown[]) =>
    (await db.query<{ id: string }>(text, values)).rows[0]!.id;
  try {
    const company = await idOf("insert into companies (name) values ($1) returning id", [
      `[Sàn thử gia-tri-nhom ${width}${field ? " B" : ""}]`,
    ]);
    const user = await idOf(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, name],
    );
    await db.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{ListAgent}')",
      [company, user, name],
    );
    if (field)
      await db.query(
        "insert into company_fields (company_id, code, name, kind, options, position) values ($1, 'hoan_thien', $2, 'single_select', $3::jsonb, 9)",
        [company, field.name, JSON.stringify(field.options)],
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

const VALUES = "fieldset";

/** Light and dark: nothing serious for axe and no words past their box. */
async function settledInBothSchemes(page: Page, step: string) {
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousAxe(page), `axe ${step} ${scheme}`).toEqual([]);
    expect(await overflowing(page, VALUES), `words past their box, ${step} ${scheme}`).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

/** Opens a file and goes to the step of values and codes. */
async function openAt3(page: Page, file: string) {
  await page.goto("/nhap-tep");
  await waitReady(page);
  await page.getByLabel(C.drop).setInputFiles(file);
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 30_000 });
  await next(page).click();
  await keepWaiting(page);
  await next(page).click();
}

/** The column of unit codes of the real-shaped sheet (its answer key, ghep-cot/dap-an.json). */
const REAL_UNIT_AT = 3;

/** The sheet as a .csv whose unit codes end in «-2», so the next import lists new units instead of known ones. */
async function withOtherCodes(file: string, out: string): Promise<string> {
  const t = await readTable(new Blob([readFileSync(file)]), file);
  if (!t.ok) throw new Error(`${file}: ${t.problem}`);
  const rows = t.rows.map((r) =>
    r.map((c, j) => (j === REAL_UNIT_AT && c.trim() !== "" ? `${c.trim()}-2` : c)),
  );
  const csv = [t.headers, ...rows]
    .map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(","))
    .join("\n");
  writeFileSync(out, csv);
  return out;
}

const groupsOf = (page: Page, header: string) =>
  page
    .locator(VALUES)
    .filter({ hasText: ` ở cột ${header} · ` })
    .filter({ hasNot: page.getByRole("textbox") });

test("each group of spellings is one question answered with one button by keyboard; the next import asks none", async ({
  page,
}, info) => {
  const width = info.project.name;
  test.skip(width !== "1024" && width !== "1440", "the import is for a computer: 1024 and 1440");
  test.setTimeout(420_000);
  await signInWithCode(page, await makeAgent(width));
  await openAt3(page, REAL);
  const groups = groupsOf(page, "Loại căn");
  await expect(groups).toHaveCount(TYPE_GROUPS);
  await settledInBothSchemes(page, "groups");

  // By keyboard: focus the first button of the group, Tab to the second value, Enter answers every spelling of it.
  for (let left = TYPE_GROUPS; left > 0; left -= 1) {
    const first = groups.first().getByRole("button").first();
    await first.focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(groups).toHaveCount(left - 1, { timeout: 15_000 });
  }

  await next(page).click();
  await page.getByRole("button", { name: /^Áp \d+ dòng/ }).waitFor();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp \d+ dòng/ }).click();
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });

  // The same sheet again under other unit codes (S4-r1 t5): its rows are new listings, so every value cell is read
  // again — the codes it lacks are asked as pending units — and the company's dictionary answers every spelling.
  await openAt3(page, await withOtherCodes(REAL, info.outputPath("dang-that-ma-khac.csv")));
  await expect(page.getByText(C.pendingDefault).first(), "rows read as listed").toBeVisible();
  await expect(groupsOf(page, "Loại căn"), "spellings of the group asked again").toHaveCount(0);
});

test("pictures of the hand-typed file on a company with its own field of four options", async ({
  page,
}, info) => {
  const width = info.project.name;
  test.skip(process.env["GIA_TRI_NHOM_ANH"] !== "1", "pictures only for chay.sh anh");
  test.skip(width !== "1024" && width !== "1440", "the import is for a computer: 1024 and 1440");
  test.setTimeout(240_000);
  await signInWithCode(
    page,
    await makeAgent(width, { name: KEY.companyB.field, options: KEY.companyB.options }),
  );
  await openAt3(page, TYPED);
  const first = groupsOf(page, KEY.companyB.field).first();
  await first.getByRole("button", { name: C.keepAsWritten }).click();
  await expect(first.getByRole("button", { name: C.keepAsWritten })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const scheme = width === "1440" ? "light" : "dark";
  await page.emulateMedia({ colorScheme: scheme });
  const evidence = join(process.cwd(), "_acceptance/nap-tep-gia-tri-theo-nhom/evidence");
  mkdirSync(evidence, { recursive: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  await chupAnh(page, {
    path: join(evidence, `nhom-${width}-${scheme === "light" ? "sang" : "toi"}.png`),
    fullPage: true,
  });
});
