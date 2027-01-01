// Row nap-tep-cot-la-cho-bam-giu on the real app, on this lane's Postgres, at 1024 and 1440 (below 768 the screen only says it
// is for a computer):
//   cot la (1) — a file with columns nobody knows: «Áp» names them and writes nothing; one kept, one dropped, the rest
//                kept with one press, by keyboard; every kept cell read back by SQL, the dropped one nowhere; the same
//                file again asks nothing (AC-1, AC-2, AC-3, AC-4, AC-6).
//   cot la (2) — a company with room for two of three: the press for all is refused until one is dropped (AC-2).
//   cot la (3) — a file of headers the company imported before: the price column taken out and dropped writes no price.
//   cot la (4) — a column of choices of 300 letters: it reads on the column step, is kept, and answers a strange cell of the
//                next file with one of its choices (AC-2).
//   cot la (5) — a header of 200 letters and choices of 2,000, none with a space: no step of the screen puts the words of the
//                file out of the page; on a phone only the line that sends the person to a computer shows (AC-2).
//   anh cot la — the pictures of the ui-check, only when COT_LA_ANH is set (rang/chay.sh anh); a grading run takes none.
//   DB_LANE=cotla DB_PORT=5797 npx playwright test -c playwright.db.config.ts tests/e2e-db/nap-tep-cot-la.spec.ts
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Cookie, type Page } from "@playwright/test";
import pg from "pg";

import { sampleCatalog } from "../../src/modules/catalog";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import { FIELD_LIMIT, label } from "../../src/modules/company-config";
import {
  HELD_COPY as H,
  IMPORT_COPY as C,
  MAPPING_COPY as M,
} from "../../src/modules/imports/ui/copy";
import { TARGET_CONCEPT } from "../../src/modules/imports/targets";
import { waitReady } from "../../tools/e2e_templates/runner";
import { dungYen } from "../e2e/dung-yen";
import { chupAnh } from "../e2e/sua-trang";

import { signInWithCode } from "./dang-nhap-vai";
import { togetherButton, waitingBlock, waitingLine, waitingLines } from "./giu-cot";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const DB_PORT = process.env["DB_PORT"] ?? "5563";
const OWNER_URL = `postgres://postgres:local-only@127.0.0.1:${DB_PORT}/dang_nhap_e2e_${RUN}`;
const COMPANY = "[Sàn thử cột lạ]";
const PERSON = { name: "[Tên] Cột lạ", email: `cot-la-${RUN}@example.test` };
const SHOTS =
  process.env["COT_LA_ANH"] === "1" ? "_acceptance/nap-tep-cot-la-cho-bam-giu/evidence" : null;

async function sql<T extends pg.QueryResultRow>(
  text: string,
  values: unknown[] = [],
): Promise<T[]> {
  const db = new pg.Client({ connectionString: OWNER_URL });
  await db.connect();
  try {
    return (await db.query<T>(text, values)).rows;
  } finally {
    await db.end();
  }
}
const COMPANY_ID = "(select id from companies where name = $1)";

async function makeWorld() {
  if ((await sql("select 1 from companies where name = $1", [COMPANY])).length) return;
  const [company] = await sql<{ id: string }>(
    "insert into companies (name) values ($1) returning id",
    [COMPANY],
  );
  const [user] = await sql<{ id: string }>(
    "insert into identity.users (email, name) values ($1, $2) returning id",
    [PERSON.email, PERSON.name],
  );
  await sql(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company!.id, user!.id, PERSON.name, ["ListAgent"]],
  );
  if (!(await sql("select 1 from catalog_aliases limit 1")).length)
    for (const st of catalogLoadStatements(sampleCatalog())) await sql(st.text, st.values);
}

/** No listing and no live custom field: every case starts from the same company. */
async function freshCompany(fields = 0) {
  await sql(`delete from listing_units where company_id = ${COMPANY_ID}`, [COMPANY]);
  await sql(`delete from listing_pending_units where company_id = ${COMPANY_ID}`, [COMPANY]);
  await sql(`delete from listings where company_id = ${COMPANY_ID}`, [COMPANY]);
  for (const table of [
    "company_import_templates",
    "company_fields",
    "company_labels",
    "company_value_aliases",
  ])
    await sql(
      `update ${table} set retired_at = now() where company_id = ${COMPANY_ID} and retired_at is null`,
      [COMPANY],
    );
  for (let i = 0; i < fields; i += 1)
    await sql(
      `insert into company_fields (company_id, code, name, kind, position)
         values (${COMPANY_ID}, $2, $3, 'text', $4)`,
      [COMPANY, `co_san_${RUN}_${Date.now()}_${i}`, `Có sẵn ${i + 1}`, i],
    );
}
const counts = async () => {
  const [r] = await sql<{ l: string; f: string }>(
    `select (select count(*) from listings where company_id = ${COMPANY_ID}) as l,
            (select count(*) from company_fields where company_id = ${COMPANY_ID} and retired_at is null) as f`,
    [COMPANY],
  );
  return [Number(r!.l), Number(r!.f)];
};
const liveFields = () =>
  sql<{ code: string; name: string }>(
    `select code, name from company_fields where company_id = ${COMPANY_ID} and retired_at is null order by position`,
    [COMPANY],
  );
const catalogCodes = async (n: number) =>
  (
    await sql<{ value: string }>(
      `select value from catalog_aliases where kind = 'ma_goc' and left(object_key, 4) = 'unt_' order by value limit $1`,
      [n],
    )
  ).map((r) => r.value);

let signedIn: Cookie[] | null = null;
async function openScreen(page: Page) {
  if (signedIn) await page.context().addCookies(signedIn);
  else {
    await signInWithCode(page, PERSON.email);
    signedIn = await page.context().cookies();
  }
  await page.goto("/nhap-tep");
  await waitReady(page);
}

const PHONE = "0900 000 0";
// Two columns that look like a person's, one per reason: «Người bán» by its name alone (made-up words, no mark of the
// redaction rule), «Lời nhắn» by its cells («[Tên]» is such a mark, and there is a phone).
const CELLS: Record<string, (k: number) => string> = {
  "Giá chào": (k) => String(3_000_000_000 + k * 10_000_000),
  "Người bán": (k) => `mẫu thử ${k}`,
  "Lời nhắn": (k) => `[Tên] ${PHONE}${10 + k}`,
  "Lời dặn": (k) => `dặn ${k}`,
  "Ý kiến": (k) => `góp ${k}`,
  "Việc cần làm": (k) => `việc ${k}`,
};
const ROWS = 6;
const step = (page: Page) => page.locator('[data-slot="ghep-cot-chuan"]');
const next = (page: Page) => page.getByRole("button", { name: new RegExp(`^${C.next}`) });

/** The column step of a file with these columns after the unit code. */
async function toColumnStep(page: Page, codes: string[], headers: string[], cells = CELLS) {
  await openScreen(page);
  const lines = [
    ["Mã căn", ...headers],
    ...codes.map((c, k) => [c, ...headers.map((h) => cells[h]!(k))]),
  ];
  await page.getByLabel(C.drop).setInputFiles({
    name: "cot-la.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(lines.map((l) => l.join(",")).join("\n"), "utf8"),
  });
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 10_000 });
  await next(page).click();
  await expect(step(page)).toBeVisible({ timeout: 10_000 });
}

async function toPreview(page: Page) {
  await next(page).click();
  await next(page).click();
  await expect(page.locator('[data-state="dem-dau"]')).toBeVisible({ timeout: 60_000 });
}
async function apply(page: Page) {
  await page.getByRole("button", { name: /^Áp / }).waitFor();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp / }).click();
}
// Next.js keeps an empty route announcer with the same role: the screen's own alert is the one with words.
const alert = (page: Page) => page.getByRole("alert").filter({ hasText: /\S/ });

/** Focus a button by Tab from the step's first control, then Enter. */
async function pressByKeyboard(page: Page, button: ReturnType<Page["locator"]>) {
  await step(page).getByRole("combobox").first().focus();
  for (let i = 0; i < 120 && !(await button.evaluate((b) => b === document.activeElement)); i += 1)
    await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  await page.keyboard.press("Enter");
}

async function toScheme(page: Page, scheme: "light" | "dark") {
  await page.emulateMedia({ colorScheme: scheme });
  await page.waitForFunction(
    (dark) => document.documentElement.classList.contains("dark") === dark,
    scheme === "dark",
  );
  await dungYen(page);
}

/** No text runs out of its place, the page never scrolls sideways, axe finds nothing serious, light and dark. */
async function fitsAndReads(page: Page, what: string) {
  const over = await waitingBlock(page)
    .locator("h3, p, span, button")
    .evaluateAll((els) =>
      els
        .filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0)
        .map((e) => e.textContent),
    );
  expect(over, `${what}: text runs out of its place`).toEqual([]);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(wide, `${what}: the page scrolls sideways`).toBeLessThanOrEqual(0);
  const small = await waitingBlock(page)
    .getByRole("button")
    .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height).filter((h) => h < 24));
  expect(small, `${what}: a button under 24px`).toEqual([]);
  for (const scheme of ["light", "dark"] as const) {
    await toScheme(page, scheme);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("nextjs-portal")
      .analyze();
    const serious = violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
    expect(serious, `${what}: axe ${scheme}`).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

const computer = () => {
  const width = test.info().project.name;
  test.skip(
    !["1024", "1440"].includes(width),
    "the screen is for a computer (below 768 it says so)",
  );
  test.setTimeout(300_000);
  return width;
};

test.describe.configure({ mode: "serial" });

const UNKNOWN = ["Người bán", "Lời nhắn", "Lời dặn", "Ý kiến"];

test("cot la (1): nothing is written while a column waits; kept, dropped and kept together, by keyboard; the same file again asks nothing", async ({
  page,
}) => {
  computer();
  await makeWorld();
  await freshCompany();
  const codes = await catalogCodes(ROWS);
  await toColumnStep(page, codes, ["Giá chào", ...UNKNOWN]);
  await expect(waitingBlock(page).getByRole("heading")).toHaveText(H.head(4));
  await expect(waitingLine(page, "Người bán")).toContainText(H.signs.name);
  await expect(waitingLine(page, "Lời nhắn")).toContainText(H.signs.cells);
  await expect(togetherButton(page, "giu-ca")).toHaveText(H.keepAll(2));
  await fitsAndReads(page, "cot-cho");

  await toPreview(page);
  await apply(page);
  await expect(alert(page)).toHaveText(H.first(UNKNOWN));
  expect(await counts(), "something was written while a column waits").toEqual([0, 0]);
  await page.getByRole("button", { name: C.blocked(4) }).click();
  await expect(step(page)).toBeVisible();

  await pressByKeyboard(
    page,
    waitingBlock(page).getByRole("button", { name: H.keepOf("Người bán") }),
  );
  await expect(waitingLines(page)).toHaveCount(3);
  await pressByKeyboard(
    page,
    waitingBlock(page).getByRole("button", { name: H.dropOf("Lời nhắn") }),
  );
  await expect(waitingLines(page)).toHaveCount(2);
  await pressByKeyboard(page, togetherButton(page, "giu-ca"));
  await expect(waitingLines(page)).toHaveCount(0);
  await expect(step(page).locator('[data-slot="con-cau"]')).toHaveText(M.open(0));
  await toPreview(page);
  await apply(page);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });

  const fields = await liveFields();
  expect(fields.map((f) => f.name).sort()).toEqual(["Lời dặn", "Người bán", "Ý kiến"]);
  const written = await sql<{ custom_fields: Record<string, unknown> }>(
    `select custom_fields from listings where company_id = ${COMPANY_ID}`,
    [COMPANY],
  );
  for (const f of fields)
    expect(written.map((r) => r.custom_fields[f.code]).sort(), `cells of «${f.name}»`).toEqual(
      codes.map((_, k) => CELLS[f.name]!(k)).sort(),
    );
  const [run] = await sql<{ said: string }>(
    `select coalesce(string_agg(r::text, ' '), '') || coalesce(
              (select string_agg(l::text, ' ') from listings l where l.company_id = ${COMPANY_ID}), '') as said
       from import_runs r where r.company_id = ${COMPANY_ID}`,
    [COMPANY],
  );
  expect(run!.said, "the dropped column left a cell").not.toContain(PHONE);

  await toColumnStep(page, codes, ["Giá chào", ...UNKNOWN]);
  await expect(page.locator('[data-slot="cot-da-bo"]')).toContainText(H.askAgain("Lời nhắn"));
  await expect(waitingLines(page), "the same file asks again").toHaveCount(0);
});

test("cot la (2): room for two of three — the press for all is refused until one is dropped", async ({
  page,
}) => {
  computer();
  await makeWorld();
  await freshCompany(FIELD_LIMIT - 2);
  const codes = await catalogCodes(ROWS);
  await toColumnStep(page, codes, ["Giá chào", "Lời dặn", "Ý kiến", "Việc cần làm"]);
  await expect(waitingBlock(page)).toContainText(H.over(2, 1));
  await fitsAndReads(page, "vuot-tran");
  await togetherButton(page, "giu-ca").click();
  await expect(alert(page)).toHaveText(H.over(2, 1));
  await expect(waitingLines(page), "a press past the limit was taken").toHaveCount(3);
  await waitingBlock(page)
    .getByRole("button", { name: H.dropOf("Ý kiến") })
    .click();
  await expect(waitingLines(page)).toHaveCount(2);
  await togetherButton(page, "giu-ca").click();
  await expect(waitingLines(page)).toHaveCount(0);
  await toPreview(page);
  await apply(page);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
  expect(await counts()).toEqual([ROWS, FIELD_LIMIT]);
});

test("cot la (3): a price column the company knows, taken out and dropped by the person, writes no price", async ({
  page,
}) => {
  computer();
  await makeWorld();
  await freshCompany();
  const codes = await catalogCodes(2 * ROWS);
  const prices = async () =>
    (
      await sql<{ p: string | null }>(
        `select l.list_price::text as p from listings l join import_runs r on r.id = l.import_run_id
          where l.company_id = ${COMPANY_ID}
            and r.id = (select id from import_runs where company_id = ${COMPANY_ID} order by created_at desc limit 1)`,
        [COMPANY],
      )
    ).map((r) => r.p);
  await toColumnStep(page, codes.slice(0, ROWS), ["Giá chào"]);
  await toPreview(page);
  await apply(page);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
  expect((await prices()).filter(Boolean), "the first file writes its prices").toHaveLength(ROWS);

  await toColumnStep(page, codes.slice(ROWS), ["Giá chào"]);
  const price = page.getByRole("combobox", {
    name: `${M.heads[1]}: ${label(TARGET_CONCEPT["Listing.listPrice"])}`,
  });
  await expect(price).toContainText("Giá chào");
  await price.click();
  await page.getByRole("option", { name: M.noColumn }).click();
  await expect(waitingLine(page, "Giá chào"), "the column taken out does not wait").toBeVisible();
  // A sum that reads whole is no person's (the owner, 2027-01-01): the column is not asked by itself. It is the only one
  // that waits, so the press of the group drops this column and no other.
  await expect(waitingLine(page, "Giá chào")).toHaveAttribute("data-nhom", "con-lai");
  await expect(waitingLines(page), "another column waits beside the price").toHaveCount(1);
  await expect(togetherButton(page, "bo-ca")).toHaveText(H.dropAll(1));
  await togetherButton(page, "bo-ca").click();
  await expect(waitingLines(page)).toHaveCount(0);
  // The keyboard and the mouse both find it again: dropped is not forgotten.
  await expect(page.locator('[data-slot="cot-da-bo"]')).toContainText(H.askAgain("Giá chào"));
  await expect(price, "the column went back to the price").toContainText(M.noColumn);
  await toPreview(page);
  await apply(page);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
  expect(await prices(), "prices of a column the person dropped").toEqual(
    Array.from({ length: ROWS }, () => null),
  );
});

test("cot la (4): a column of long choices reads, is kept, and answers a strange cell of the next file", async ({
  page,
}) => {
  computer();
  await makeWorld();
  await freshCompany();
  const codes = await catalogCodes(ROWS * 2);
  const long = ["bàn giao thô ".repeat(24).trim(), "đủ nội thất ".repeat(24).trim()];
  const both = { "Bàn giao": (k: number) => long[k % 2]! };
  await toColumnStep(page, codes.slice(0, ROWS), ["Bàn giao"], both);
  await expect(waitingLines(page)).toHaveCount(1);
  await fitsAndReads(page, "lua-chon-dai");
  await togetherButton(page, "giu-ca").click();
  await expect(waitingLines(page)).toHaveCount(0);
  await toPreview(page);
  await apply(page);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });

  const strange = { "Bàn giao": (k: number) => (k < 2 ? "lạ hẳn" : long[k % 2]!) };
  await toColumnStep(page, codes.slice(ROWS), ["Bàn giao"], strange);
  await next(page).click();
  const choice = page.getByRole("button", { name: long[0]!, exact: true });
  await expect(choice).toBeVisible();
  const [box, width] = [await choice.boundingBox(), await page.evaluate(() => window.innerWidth)];
  expect(box!.x + box!.width, "a long choice runs out of the page").toBeLessThanOrEqual(width);
  const over = await choice.evaluate((b) => b.scrollWidth - b.clientWidth);
  expect(over, "the words of a long choice are cut").toBeLessThanOrEqual(1);
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await next(page).click();
  await expect(page.locator('[data-state="dem-dau"]')).toBeVisible({ timeout: 60_000 });
  await apply(page);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
  const [field] = await liveFields();
  const written = await sql<{ said: string }>(
    `select custom_fields ->> $2 as said from listings where company_id = ${COMPANY_ID}`,
    [COMPANY, field!.code],
  );
  // Six cells of the first file, two answered and four read in the second.
  const count = (text: string) => written.filter((r) => r.said === text).length;
  expect([written.length, count(long[0]!), count(long[1]!)]).toEqual([12, 7, 5]);
});

/** The texts on the screen that start in the page and end out of it, or are cut with nothing said: no «…», no scrolling. */
const outOfPage = (page: Page) =>
  page.evaluate(() => {
    const said: string[] = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const own = n.parentElement!;
      if (!n.textContent!.trim() || own.closest("nextjs-portal, script, style, .sr-only")) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const words = range.getBoundingClientRect();
      if (words.width === 0 || words.height === 0) continue;
      let limit = window.innerWidth;
      let isReadable = false;
      for (let e: HTMLElement | null = own; e; e = e.parentElement) {
        const { overflowX, textOverflow } = getComputedStyle(e);
        if (overflowX === "visible") continue;
        // «…» says there is more, and a region that scrolls shows it.
        if (textOverflow === "ellipsis" || overflowX === "auto" || overflowX === "scroll")
          isReadable = true;
        limit = Math.min(limit, e.getBoundingClientRect().right);
        break;
      }
      if (!isReadable && words.right > limit + 1)
        said.push(
          `${own.tagName} ${Math.round(words.right)} > ${Math.round(limit)}: ${n.textContent!.trim().slice(0, 40)}`,
        );
    }
    const wide = document.documentElement.scrollWidth - window.innerWidth;
    return wide > 0 ? [...said, `the page scrolls sideways by ${wide}`] : said;
  });

test("cot la (5): a header of 200 letters and choices of 2,000 with no space stay in the page on every step", async ({
  page,
}) => {
  const own = page.viewportSize()!;
  computer();
  await makeWorld();
  await freshCompany();
  const codes = await catalogCodes(ROWS * 2);
  const HEADER = `Ghi${"chép".repeat(49)}x`;
  const DROPPED = `Bỏ${"cột".repeat(66)}`;
  const long = ["thô".repeat(666), "đủ".repeat(1000)];
  const cells = {
    ...CELLS,
    [HEADER]: (k: number) => `${"lời".repeat(160)}${k}`,
    [DROPPED]: (k: number) => `${"nháp".repeat(120)}${k}`,
    "Bàn giao": (k: number) => long[k % 2]!,
  };
  const headers = [HEADER, DROPPED, "Bàn giao"];
  const seen = async (where: string) =>
    expect
      .soft(await outOfPage(page), `words of the file run out of the page: ${where}`)
      .toEqual([]);
  await toColumnStep(page, codes.slice(0, ROWS), headers, cells);
  await expect(waitingLines(page)).toHaveCount(3);
  await seen("the columns that wait");
  await toPreview(page);
  await apply(page);
  await expect(alert(page)).toContainText(HEADER);
  await seen("the line that names them");
  await page.getByRole("button", { name: C.blocked(3) }).click();
  await waitingBlock(page)
    .getByRole("button", { name: H.dropOf(DROPPED), exact: true })
    .click();
  await expect(waitingLines(page)).toHaveCount(2);
  await togetherButton(page, "giu-ca").click();
  await expect(waitingLines(page)).toHaveCount(0);
  await seen("the columns answered");
  await toPreview(page);
  await seen("the preview");
  await apply(page);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
  await seen("the result");

  const strange = {
    ...cells,
    "Bàn giao": (k: number) => (k < 2 ? "lạ".repeat(900) : long[k % 2]!),
  };
  await toColumnStep(page, codes.slice(ROWS), headers, strange);
  await seen("the column step of the next file");
  await next(page).click();
  const choice = page.getByRole("button", { name: long[0]!, exact: true });
  await expect(choice).toBeVisible();
  await seen("the question about a strange cell");
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await next(page).click();
  await expect(page.locator('[data-state="dem-dau"]')).toBeVisible({ timeout: 60_000 });
  await apply(page);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
  await seen("the result of the next file");
  // On a phone the screen is one line that sends the person to a computer, and none of the file.
  for (const width of [360, 414]) {
    await page.setViewportSize({ width, height: own.height });
    const line = page.locator('[data-state="dien-thoai"]');
    await expect(line).toBeVisible();
    const box = (await line.boundingBox())!;
    expect(box.x + box.width, `the line for a phone, ${width}`).toBeLessThanOrEqual(width);
    await expect(page.getByText(long[0]!).first()).toBeHidden();
  }
});

test("anh cot la: the pictures of the ui-check", async ({ page }) => {
  test.skip(!SHOTS, "pictures are taken once, by rang/chay.sh anh");
  const width = computer();
  const scheme = width === "1440" ? "light" : "dark";
  const snap = async (name: string) => {
    await toScheme(page, scheme);
    // From the top: on a scrolled page the sticky bars are drawn over the middle of a full-page picture.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    mkdirSync(SHOTS!, { recursive: true });
    const said = scheme === "light" ? "sang" : "toi";
    await chupAnh(page, { path: join(SHOTS!, `${name}-${width}-${said}.png`), fullPage: true });
  };
  await makeWorld();
  await freshCompany();
  const codes = await catalogCodes(ROWS);
  await toColumnStep(page, codes, ["Giá chào", ...UNKNOWN]);
  await expect(waitingLines(page)).toHaveCount(4);
  await snap("cot-cho");
  await toPreview(page);
  await apply(page);
  await expect(alert(page)).toBeVisible();
  await snap("ap-con-cho");
  await page.getByRole("button", { name: C.blocked(4) }).click();
  await waitingBlock(page)
    .getByRole("button", { name: H.dropOf("Lời nhắn") })
    .click();
  await waitingBlock(page)
    .getByRole("button", { name: H.keepOf("Người bán") })
    .click();
  await expect(waitingLines(page)).toHaveCount(2);
  await togetherButton(page, "giu-ca").click();
  await expect(waitingLines(page)).toHaveCount(0);
  // The lines go at once; the counts follow when the server has answered.
  await expect(next(page)).toHaveText(`${C.next} (0)`);
  await expect(next(page)).toBeEnabled();
  await snap("da-tra-loi");
  await freshCompany(FIELD_LIMIT - 2);
  await toColumnStep(page, codes, ["Giá chào", "Lời dặn", "Ý kiến", "Việc cần làm"]);
  await togetherButton(page, "giu-ca").click();
  await expect(alert(page)).toBeVisible();
  await snap("vuot-tran");
  await freshCompany(FIELD_LIMIT);
  await toColumnStep(page, codes, ["Giá chào", "Lời dặn", "Ý kiến"]);
  await togetherButton(page, "giu-ca").click();
  await expect(alert(page)).toHaveText(H.full(false));
  await snap("du-20-truong");
});
