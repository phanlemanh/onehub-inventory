// E4, E12 and the pictures of E7 of ghep-cot-noi-ro-ly-do-chan, the Nạp tệp screen on this lane's Postgres at 1024 and
// 1440 (below 768 the screen only says it is for a computer):
//   ghep cot noi ro (1) — the price moved to another column, three columns «Lưu ý» kept, by keyboard, to Áp; every row ×
//                         every kept column read back by SQL.
//   ghep cot noi ro (2) — a company at 20 custom fields: the old price column is blocked with its reason; Áp at the
//                         preview names it and writes nothing; back to the column step, «Bỏ cột», Áp.
//   ghep cot noi ro (3) — a field of the free name added by a company admin while the file is open: the row offers the
//                         next free name; kept under it, Áp.
//   anh ghep cot ro ly do — the pictures of E7, only when GC2_ANH is set (rang/chay.sh anh); a grading run takes none.
//   DB_LANE=p DB_PORT=5573 npx playwright test -c playwright.db.config.ts tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts
// People sign in through the shared sign-in function of row 9b (dang-nhap-vai.ts).
import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Cookie, type Page } from "@playwright/test";
import pg from "pg";

import type { Role } from "../../src/generated/ontology";
import { sampleCatalog } from "../../src/modules/catalog";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import { FIELD_LIMIT, label } from "../../src/modules/company-config";
import { TARGET_CONCEPT } from "../../src/modules/imports";
import * as copy from "../../src/modules/imports/ui/copy";
import { waitReady } from "../../tools/e2e_templates/runner";
import { chupAnh } from "../e2e/sua-trang";

import { signInWithCode } from "./dang-nhap-vai";

const C = copy.IMPORT_COPY;
const M = copy.MAPPING_COPY;
const PRICE = label("ListPrice");

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const DB_PORT = process.env["DB_PORT"] ?? "5563";
const OWNER_URL = `postgres://postgres:local-only@127.0.0.1:${DB_PORT}/dang_nhap_e2e_${RUN}`;
const COMPANY = "[Sàn thử ghép cột rõ lý do]";
const personOf = (role: Role) => ({
  name: `[Tên] Ghép cột ${role}`,
  email: `ghep-cot-ro-${role.toLowerCase()}-${RUN}@example.test`,
});
const PEOPLE: Role[] = ["ListAgent", "CompanyAdmin"];
const ROWS = 6;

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

let made: Promise<void> | null = null;
function makeWorld(): Promise<void> {
  made ??= (async () => {
    if ((await sql("select 1 from companies where name = $1", [COMPANY])).length) return;
    const [{ id }] = (await sql<{ id: string }>(
      "insert into companies (name) values ($1) returning id",
      [COMPANY],
    )) as [{ id: string }];
    for (const role of PEOPLE) {
      const p = personOf(role);
      const [{ id: user }] = (await sql<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [p.email, p.name],
      )) as [{ id: string }];
      await sql(
        "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
        [id, user, p.name, [role]],
      );
    }
    if (!(await sql("select 1 from catalog_aliases limit 1")).length)
      for (const st of catalogLoadStatements(sampleCatalog())) await sql(st.text, st.values);
  })();
  return made;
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

const signedIn = new Map<Role, Cookie[]>();
async function openScreen(page: Page) {
  await makeWorld();
  const kept = signedIn.get("ListAgent");
  if (kept) await page.context().addCookies(kept);
  else {
    await signInWithCode(page, personOf("ListAgent").email);
    signedIn.set("ListAgent", await page.context().cookies());
  }
  await page.goto("/nhap-tep");
  await waitReady(page);
}

/** A company admin adds a custom field through the company layer's own door, in a browser context of their own. */
async function adminAddsField(browser: Browser, name: string) {
  const context = await browser.newContext({ baseURL: test.info().project.use.baseURL });
  try {
    const admin = await context.newPage();
    await signInWithCode(admin, personOf("CompanyAdmin").email);
    const res = await admin.request.post("/api/v1/company-layer/fields", {
      data: { name, kind: "text" },
    });
    expect(res.status(), `the company layer refused «${name}»`).toBeLessThan(300);
  } finally {
    await context.close();
  }
}

type Columns = Record<string, (k: number) => string>;
function file(codes: string[], headers: string[], cols: Columns): { name: string; body: string } {
  let n = 0;
  const of = headers.map((h) => (h === "Lưu ý" ? cols[`Lưu ý ${++n}`]! : cols[h]!));
  const lines = [headers, ...codes.map((c, k) => of.map((f, j) => (j === 0 ? c : f(k))))];
  // Every cell in quotes: «4,5 tỷ» holds a comma.
  const cell = (v: string) => `"${v.replaceAll('"', '""')}"`;
  return { name: "ghep-cot-ro.csv", body: lines.map((l) => l.map(cell).join(",")).join("\n") };
}
const COLS: Columns = {
  "Mã căn": () => "",
  [PRICE]: (k) => String(3000 + k * 10),
  "Giá gốc": (k) => String(2500 + k * 7),
  "Lưu ý 1": (k) => `ghi ${k}`,
  "Lưu ý 2": (k) => `dặn ${k}`,
  "Lưu ý 3": (k) => `xem lúc ${k} giờ`,
};

async function choose(page: Page, f: { name: string; body: string }) {
  await page
    .getByLabel(C.drop)
    .setInputFiles({ name: f.name, mimeType: "text/csv", buffer: Buffer.from(f.body, "utf8") });
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 10_000 });
}
const next = (page: Page) => page.getByRole("button", { name: new RegExp(`^${C.next}`) });
const step = (page: Page) => page.locator('[data-slot="ghep-cot-chuan"]');
const stuckRow = (page: Page, name: string) =>
  step(page)
    .locator('[data-slot="cot-chua-ro"]')
    .filter({
      has: page.locator(`[role="cell"]:first-child`, { hasText: new RegExp(`^${name}$`) }),
    });

async function toColumnStep(page: Page, f: { name: string; body: string }) {
  await openScreen(page);
  await choose(page, f);
  await next(page).click();
  await expect(step(page)).toBeVisible({ timeout: 10_000 });
}

/** By keyboard: the price row's column list, down to «Giá gốc», Enter. */
async function movePrice(page: Page) {
  const trigger = page.getByRole("combobox", {
    name: `${M.heads[1]}: ${label(TARGET_CONCEPT["Listing.listPrice"])}`,
  });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const option = page.getByRole("option", { name: "Giá gốc", exact: true });
  await expect(option).toBeVisible();
  for (let i = 0; i < 40 && (await option.getAttribute("data-highlighted")) === null; i += 1)
    await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(trigger).toContainText("Giá gốc");
}

/** Focus a button by Tab from the step's first control, then Enter. */
async function pressByKeyboard(page: Page, button: ReturnType<Page["locator"]>) {
  await step(page).getByRole("combobox").first().focus();
  for (let i = 0; i < 120 && !(await button.evaluate((b) => b === document.activeElement)); i += 1)
    await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  await page.keyboard.press("Enter");
}

/** No text runs out of a cell, the page never scrolls sideways, axe finds nothing serious, light and dark. */
// The page follows the device scheme through a class on <html> that next-themes sets after the media change: wait
// for that class, then for running transitions, before reading colours, or a «dark» reading measures the light page.
async function toScheme(page: Page, scheme: "light" | "dark") {
  await page.emulateMedia({ colorScheme: scheme });
  await page.waitForFunction(
    (dark) => document.documentElement.classList.contains("dark") === dark,
    scheme === "dark",
  );
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity),
  );
}

async function fitsAndReads(page: Page, what: string) {
  const over = await step(page)
    .locator('[role="cell"]')
    .evaluateAll((cells) =>
      cells
        .filter((c) => c.scrollWidth > c.clientWidth + 1)
        .map((c) => `${c.textContent} (${c.scrollWidth}px in ${c.clientWidth}px)`),
    );
  expect(over, `${what}: text runs out of its cell`).toEqual([]);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(wide, `${what}: the page scrolls sideways`).toBeLessThanOrEqual(0);
  for (const scheme of ["light", "dark"] as const) {
    await toScheme(page, scheme);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("nextjs-portal")
      .analyze();
    const serious = violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map(
        (v) =>
          `${v.id}: ${v.nodes.map((n) => `${n.target.join(" ")} «${n.failureSummary ?? ""}»`).join(", ")}`,
      );
    expect(serious, `${what}: axe ${scheme}`).toEqual([]);
    // «Còn N câu» counts the rows that wait on a person; the eye finds them by their tint. Read the count off the
    // badge and the tint off the rendered rows, so a row that counts but is drawn like a settled one goes red.
    const left = (await step(page).locator('[data-slot="con-cau"]').textContent()) ?? "";
    const n = Number(/\d+/.exec(left)?.[0] ?? 0);
    const tinted = await step(page)
      .locator('[role="row"]')
      .evaluateAll((rows) =>
        rows
          .filter(
            (r) =>
              !["rgba(0, 0, 0, 0)", "transparent"].includes(getComputedStyle(r).backgroundColor),
          )
          .map((r) => `${r.getAttribute("data-state")} «${r.textContent?.slice(0, 30)}»`),
      );
    expect(
      tinted.length,
      `${what} ${scheme}: «${left}» but the tinted rows are ${tinted.join(", ")}`,
    ).toBe(n);
    expect(
      tinted.every((t) => t.startsWith("can-nguoi")),
      `${what} ${scheme}: a tinted row that is not a question: ${tinted.join(", ")}`,
    ).toBe(true);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

async function toPreviewAndApply(page: Page) {
  await next(page).click();
  await next(page).click();
  await expect(page.locator('[data-state="dem-dau"]')).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp / }).click();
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

// GC2_LOI=<name>: a picture round of one layout of the blocked row, for the owner to choose between. The row is
// pictured in light and its overflow measured into .acceptance-runs/, and the case stops there; a grading run sets
// nothing and every assertion below holds.
const LOI = process.env["GC2_LOI"];
async function pictureRow(page: Page, row: ReturnType<Page["locator"]>, name: string) {
  const dir = join(process.cwd(), ".acceptance-runs/ghep-cot-noi-ro-ly-do-chan/loi");
  mkdirSync(dir, { recursive: true });
  const width = test.info().project.name;
  await page.emulateMedia({ colorScheme: "light" });
  await chupAnh(row, { path: join(dir, `${LOI}-${name}-${width}.png`) });
  const over = await row
    .locator('[role="cell"]')
    .evaluateAll((cells) =>
      cells.map((c) => [c.scrollWidth, c.clientWidth]).filter(([a, b]) => a! > b! + 1),
    );
  appendFileSync(
    join(dir, "do.jsonl"),
    `${JSON.stringify({ loi: LOI, ca: name, kho: width, tran: over })}\n`,
  );
}

test.describe.configure({ mode: "serial" });

test("ghep cot noi ro (1): price moved, three «Lưu ý» kept, by keyboard to Áp; every kept cell read back", async ({
  page,
}) => {
  computer();
  await makeWorld();
  await freshCompany();
  const codes = await catalogCodes(ROWS);
  const headers = ["Mã căn", PRICE, "Giá gốc", "Lưu ý", "Lưu ý", "Lưu ý"];
  const f = file(codes, headers, COLS);
  await toColumnStep(page, f);
  await movePrice(page);
  const keep = step(page).getByRole("button", { name: M.keepAsCustom, exact: true });
  // Each press waits for the server's new table: counting before it comes back finds a button already gone.
  for (let n = await keep.count(); n > 0; n -= 1) {
    await pressByKeyboard(page, keep.first());
    await expect(keep).toHaveCount(n - 1);
  }
  await expect(step(page).locator('[data-slot="con-cau"]')).toHaveText(M.open(0));
  await fitsAndReads(page, "doi-cot");
  await toPreviewAndApply(page);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
  // Every row × every kept column, by SQL: the text of the file in the field of its column.
  const fields = await liveFields();
  const notes = fields.filter((x) => x.name.startsWith("Lưu ý")).map((x) => x.name);
  expect(new Set(notes).size, "two columns got one name").toBe(3);
  const priceField = fields.find((x) => x.name === `${PRICE} (tệp)`);
  expect(priceField, "no field under the free name").toBeDefined();
  const all = await sql<{ custom_fields: Record<string, unknown> }>(
    `select custom_fields from listings where company_id = ${COMPANY_ID}`,
    [COMPANY],
  );
  expect(all, "not every row became a listing").toHaveLength(ROWS);
  const expectedOf = (k: number) => [
    COLS[PRICE]!(k),
    COLS["Lưu ý 1"]!(k),
    COLS["Lưu ý 2"]!(k),
    COLS["Lưu ý 3"]!(k),
  ];
  const kept = [priceField!, ...notes.map((n) => fields.find((x) => x.name === n)!)];
  // Each field holds the column of the file, and each listing holds the four values of one same row of the file.
  for (const [j, field] of kept.entries()) {
    const got = all.map((r) => String(r.custom_fields[field.code])).sort();
    const want = codes.map((_, k) => expectedOf(k)[j]!).sort();
    expect(got, `field «${field.name}» holds another column`).toEqual(want);
  }
  const rowsSeen = all.map((r) => {
    const got = kept.map((field) => String(r.custom_fields[field.code]));
    return codes.findIndex((_, k) => JSON.stringify(expectedOf(k)) === JSON.stringify(got));
  });
  expect(rowsSeen.toSorted(), "a listing mixes the values of two rows").toEqual(
    codes.map((_, k) => k),
  );
});

test("ghep cot noi ro (2): a company at 20 — blocked row, Áp names the column and writes nothing, «Bỏ cột», Áp", async ({
  page,
}) => {
  computer();
  await makeWorld();
  await freshCompany(FIELD_LIMIT);
  const codes = await catalogCodes(ROWS);
  await toColumnStep(page, file(codes, ["Mã căn", PRICE, "Giá gốc"], COLS));
  await movePrice(page);
  const row = stuckRow(page, PRICE);
  await expect(row, "no blocked row for the refused column").toBeVisible();
  await expect(row).toContainText(M.refused.full);
  await expect(row.getByRole("button")).toHaveText([M.dropColumn]);
  await fitsAndReads(page, "du-20");
  // The red «Chặn» on the tinted row, measured on the rendered page in both schemes (axe reads the applied styles).
  for (const scheme of ["light", "dark"] as const) {
    await toScheme(page, scheme);
    const { passes, violations } = await new AxeBuilder({ page })
      .include('[data-slot="cot-chua-ro"]')
      .withRules(["color-contrast"])
      .analyze();
    const ratios = [...passes, ...violations].flatMap((r) =>
      r.nodes.map((n) => {
        const d = n.any[0]?.data as { contrastRatio?: number } | undefined;
        return `${n.target.join(" ")} ${d?.contrastRatio ?? "?"}`;
      }),
    );
    console.log(`du-20 ${scheme} contrast: ${ratios.join(" · ")}`);
    expect(violations, `du-20 ${scheme}: low contrast on the blocked row`).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
  const before = await counts();
  await toPreviewAndApply(page);
  // Next.js keeps an empty route announcer with the same role: the screen's own alert is the one with words.
  const alert = page.getByRole("alert").filter({ hasText: /\S/ });
  await expect(alert, "Áp is blocked without naming the column").toContainText(`«${PRICE}»`);
  expect(await counts(), "something was written").toEqual(before);
  await page.getByRole("button", { name: /^Còn \d+ chỗ chặn$/ }).click();
  await expect(step(page)).toBeVisible();
  await pressByKeyboard(
    page,
    stuckRow(page, PRICE).getByRole("button", { name: M.dropColumn, exact: true }),
  );
  await expect(stuckRow(page, PRICE)).toHaveCount(0);
  await toPreviewAndApply(page);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
  expect((await counts())[0]).toBe(ROWS);
});

test("ghep cot noi ro (3): a field of the free name added while the file is open — the row offers the next one", async ({
  page,
  browser,
}) => {
  computer();
  await makeWorld();
  await freshCompany();
  const codes = await catalogCodes(ROWS);
  await toColumnStep(page, file(codes, ["Mã căn", PRICE, "Giá gốc"], COLS));
  await adminAddsField(browser, `${PRICE} (tệp)`);
  await movePrice(page);
  const row = stuckRow(page, PRICE);
  await expect(row, "no blocked row for the refused column").toBeVisible();
  if (LOI) return pictureRow(page, row, "ten17");
  await expect(row).toContainText(M.refused.taken(`${PRICE} (tệp)`));
  // The row as it stands, next to the run's logs (not in evidence/), for the owner when it does not fit.
  mkdirSync(join(process.cwd(), ".acceptance-runs/ghep-cot-noi-ro-ly-do-chan"), {
    recursive: true,
  });
  await chupAnh(row, {
    path: join(
      process.cwd(),
      `.acceptance-runs/ghep-cot-noi-ro-ly-do-chan/ten-chiem-${test.info().project.name}.png`,
    ),
  });
  await fitsAndReads(page, "giu-ten-khac");
  await pressByKeyboard(page, row.getByRole("button", { name: M.keepNamed(`${PRICE} (tệp 2)`) }));
  await expect(stuckRow(page, PRICE)).toHaveCount(0);
  await toPreviewAndApply(page);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
  const field = (await liveFields()).find((x) => x.name === `${PRICE} (tệp 2)`);
  expect(field, "no field under the next free name").toBeDefined();
  const values = await sql<{ v: string }>(
    `select custom_fields ->> $2 as v from listings where company_id = ${COMPANY_ID}`,
    [COMPANY, field!.code],
  );
  expect(values.map((x) => x.v).sort()).toEqual(codes.map((_, k) => COLS[PRICE]!(k)).sort());
});

// The longest name a field takes (40 characters) on the narrowest computer width: the row of a column whose own name
// was taken while the file was open still fits its cell, buttons included. A picture of the row lands next to the
// run's logs (not in evidence/), for the owner when it does not fit.
const LONG = "Lời dặn riêng của người nhập liệu tệp nè";
test("ghep cot noi ro (3b): a 40-character name taken while the file is open — the row fits its cell at 1024", async ({
  page,
  browser,
}) => {
  const width = computer();
  test.skip(width !== "1024" && !LOI, "the narrowest computer width is the one that can overflow");
  expect(LONG).toHaveLength(40);
  await makeWorld();
  await freshCompany();
  const codes = await catalogCodes(ROWS);
  // Two columns of the same long name ask; the person keeps the first under its own name, then that name is taken
  // while the file is open: the next preview refuses it and offers the longest free name, 40 characters.
  await toColumnStep(
    page,
    file(codes, ["Mã căn", PRICE, "Giá gốc", LONG, LONG], {
      ...COLS,
      [LONG]: (k) => `ghi ${k}`,
    }),
  );
  const keep = stuckRow(page, LONG).getByRole("button", { name: M.keepAsCustom, exact: true });
  const asked = await keep.count();
  expect(asked, "the two columns of one name do not ask").toBeGreaterThan(0);
  await keep.first().click();
  await expect(keep).toHaveCount(asked - 1);
  // The two columns of one name share it: the one kept by hand gets the name with «(tệp)», cut to 40 characters. Both
  // names are taken while the file is open, so the next preview refuses the kept one and offers «(tệp 2)».
  const keptName = `${LONG.slice(0, 40 - " (tệp)".length).trimEnd()} (tệp)`;
  await adminAddsField(browser, LONG);
  await adminAddsField(browser, keptName);
  await movePrice(page);
  const row = stuckRow(page, LONG).filter({ hasText: M.refused.taken(keptName) });
  await expect(row, "no blocked row for the column whose name was taken").toBeVisible();
  if (LOI) return pictureRow(page, row, "ten40");
  const dir = join(process.cwd(), ".acceptance-runs/ghep-cot-noi-ro-ly-do-chan");
  mkdirSync(dir, { recursive: true });
  await toScheme(page, "dark");
  await chupAnh(row, { path: join(dir, "ten-40-1024-toi.png") });
  await fitsAndReads(page, "ten-40");
});

// Two columns into one live custom field: each is blocked on its own tinted row, and «Còn N câu» counts both — the
// case round 2 of S4 found counted once. fitsAndReads holds N to the tinted rows in light and dark.
test("ghep cot noi ro (4): two columns into one live custom field — two tinted rows, «Còn 2 câu», «Bỏ cột» clears both", async ({
  page,
}) => {
  computer();
  await makeWorld();
  await freshCompany();
  const codes = await catalogCodes(ROWS);
  // The live field exists before the file is opened, so it is written as freshCompany writes its fields: signing the
  // admin in once more would pass the limit on sign-in codes that cases (3) and (3b) already use.
  await sql(
    `insert into company_fields (company_id, code, name, kind, position)
       values (${COMPANY_ID}, $2, 'Ghi chú', 'text', 0)`,
    [COMPANY, `ghi_chu_${RUN}_${Date.now()}`],
  );
  await toColumnStep(
    page,
    file(codes, ["Mã căn", PRICE, "Ghi chú", "Ghi chú"], { ...COLS, "Ghi chú": (k) => `ghi ${k}` }),
  );
  const rows = stuckRow(page, "Ghi chú");
  await expect(rows, "the two columns of one live field are not blocked").toHaveCount(2);
  await expect(step(page).locator('[data-slot="con-cau"]')).toHaveText(M.open(2));
  await fitsAndReads(page, "chung-truong");
  await pressByKeyboard(page, rows.first().getByRole("button", { name: M.dropColumn }));
  await expect(stuckRow(page, "Ghi chú")).toHaveCount(0);
  await expect(step(page).locator('[data-slot="con-cau"]')).toHaveText(M.open(0));
});

// Gate 2 of 13/12, «Trả và sửa»: a file with no unit code column asks one question, the «Căn» row. The field rows its
// columns fill are blocked by that same question and wait on nothing of their own, so they are neither tinted nor
// counted; 7825b5c8 counted each of them («Còn 3 câu» for this file). Answering the one question leaves none.
test("ghep cot noi ro (5): no unit code column — one tinted row, «Còn 1 câu»; picking the column leaves none", async ({
  page,
}) => {
  computer();
  await makeWorld();
  await freshCompany();
  const body = [
    "Toà,Giá chào",
    ...Array.from({ length: ROWS }, (_, k) => `A0${(k % 3) + 1},${3000 + k * 10}`),
  ].join("\n");
  await toColumnStep(page, { name: "thieu-ma-can.csv", body });
  await expect(step(page).locator('[data-slot="con-cau"]')).toHaveText(M.open(1));
  await fitsAndReads(page, "thieu-ma-can");
  const trigger = page.getByRole("combobox", {
    name: `${M.heads[1]}: ${label(TARGET_CONCEPT.unitCode)}`,
  });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const option = page.getByRole("option", { name: "Toà", exact: true });
  await expect(option).toBeVisible();
  for (let i = 0; i < 40 && (await option.getAttribute("data-highlighted")) === null; i += 1)
    await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(trigger).toContainText("Toà");
  await expect(step(page).locator('[data-slot="con-cau"]')).toHaveText(M.open(0));
  await expect(step(page).locator('[data-state="can-nguoi"]')).toHaveCount(0);
});

// The pictures of E7: GC2_ANH set by `rang/chay.sh anh`, at 1440 light and 1024 dark; a grading run of E4 takes none.
test("anh ghep cot ro ly do: the pictures of the column step, for the grader", async ({
  page,
  browser,
}) => {
  const width = computer();
  test.skip(!process.env["GC2_ANH"], "pictures for a gate or grading round only");
  const dir = join(process.cwd(), "_acceptance/ghep-cot-noi-ro-ly-do-chan/evidence");
  mkdirSync(dir, { recursive: true });
  const scheme = width === "1440" ? "light" : "dark";
  const tail = width === "1440" ? "1440-sang" : "1024-toi";
  const snap = async (name: string) => {
    await toScheme(page, scheme);
    await page.setViewportSize({ width: Number(width), height: 2200 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForFunction(() =>
      document.getAnimations().every((a) => a.playState !== "running"),
    );
    const bottom = await next(page)
      .or(page.getByRole("button", { name: /^Áp / }))
      .first()
      .evaluate((b) => b.getBoundingClientRect().bottom);
    await chupAnh(page, {
      path: join(dir, `${name}-${tail}.png`),
      clip: { x: 0, y: 0, width: Number(width), height: Math.ceil(bottom) + 24 },
    });
  };
  await makeWorld();
  const codes = await catalogCodes(ROWS);
  await freshCompany();
  await toColumnStep(
    page,
    file(codes, ["Mã căn", PRICE, "Giá gốc", "Lưu ý", "Lưu ý", "Lưu ý"], COLS),
  );
  await movePrice(page);
  const closed = step(page).locator('[data-slot="goi-cot"][aria-expanded="false"]');
  while ((await closed.count()) > 0) await closed.first().click();
  await snap("doi-cot");
  await freshCompany(FIELD_LIMIT);
  await toColumnStep(page, file(codes, ["Mã căn", PRICE, "Giá gốc"], COLS));
  await movePrice(page);
  await expect(stuckRow(page, PRICE)).toBeVisible();
  await snap("du-20");
  // The blocked row alone, dark, at 1024: GC2_DONG=truoc before the row lost its amber tint, sau after (Gate 2 pair).
  if (width === "1024")
    await chupAnh(stuckRow(page, PRICE), {
      path: join(dir, `dong-chan-${process.env["GC2_DONG"] ?? "sau"}-1024-toi.png`),
    });
  if (width !== "1440") return;
  await toPreviewAndApply(page);
  await expect(page.getByRole("alert").filter({ hasText: /\S/ })).toBeVisible();
  await snap("ap-bi-chan");
  await freshCompany();
  await toColumnStep(page, file(codes, ["Mã căn", PRICE, "Giá gốc"], COLS));
  await adminAddsField(browser, `${PRICE} (tệp)`);
  await movePrice(page);
  await expect(stuckRow(page, PRICE)).toBeVisible();
  await snap("giu-ten-khac");
});
