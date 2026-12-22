// E6 of nap-tep-co-khong-giu-chu (AC-8): the frames of the import screen on the two trial files, at the four widths, light
// and dark. Each frame is taken only after the words it must show are on the screen, so a frame cannot show a wrong state.
//   make db-up DB_LANE=a DB_PORT=5583 && bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh anh
// Below 768 px the screen says the import is for a computer and draws no step: 360 and 414 show that screen.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { sampleCatalog } from "../../../src/modules/catalog";
import { catalogLoadStatements } from "../../../src/modules/catalog/load-sql";
import { IMPORT_COPY as C } from "../../../src/modules/imports/ui/copy";
import { signInWithCode } from "../../../tests/e2e-db/dang-nhap-vai";
import { chupAnh } from "../../../tests/e2e/sua-trang";
import { laneVar } from "../../../tests/support/lane";
import { waitReady } from "../../../tools/e2e_templates/runner";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const RECORD = join(process.cwd(), "_acceptance/nap-tep-co-khong-giu-chu");
const FIELD = "Có sổ riêng";
const CELL = "Có, chủ k nghe máy";
const NOTE = "chủ k nghe máy";
const COMPUTER = ["1024", "1440"];

/** A company of this test's own with one list agent and the yes-or-no field, no note field; the shared catalog. */
async function makeAgent(tag: string, width: string): Promise<string> {
  const stamp = `${tag}-${width}-${RUN}-${Date.now()}`;
  const email = `co-khong-${stamp}@example.test`;
  const db = new pg.Client({
    connectionString: `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/dang_nhap_e2e_${RUN}`,
  });
  await db.connect();
  const idOf = async (text: string, values: unknown[]) =>
    (await db.query<{ id: string }>(text, values)).rows[0]!.id;
  try {
    const company = await idOf("insert into companies (name) values ($1) returning id", [
      `[Sàn thử co-khong ${stamp}]`,
    ]);
    const user = await idOf(
      "insert into identity.users (email, name) values ($1, '[Tên]') returning id",
      [email],
    );
    await db.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent}')",
      [company, user],
    );
    await db.query(
      "insert into company_fields (company_id, code, name, kind, options, position) values ($1, 'co_so_rieng', $2, 'boolean', '[]'::jsonb, 8)",
      [company, FIELD],
    );
    if (!(await db.query("select 1 from catalog_aliases limit 1")).rowCount)
      for (const s of catalogLoadStatements(sampleCatalog())) await db.query(s.text, s.values);
  } finally {
    await db.end();
  }
  return email;
}

async function frame(page: Page, name: string, width: string) {
  for (const [scheme, tail] of [
    ["light", "sang"],
    ["dark", "toi"],
  ] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await chupAnh(page, {
      path: join(RECORD, "evidence", `co-khong-${name}-${width}-${tail}.png`),
      fullPage: true,
    });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

const next = (page: Page) => page.getByRole("button", { name: new RegExp(`^${C.next}`) });

/** Opens one trial file and goes to the step of values and codes. */
async function openAt3(page: Page, file: string) {
  await page.goto("/nhap-tep");
  await waitReady(page);
  await page.getByLabel(C.drop).setInputFiles(join(RECORD, "rang", file));
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 30_000 });
  await next(page).click();
  await next(page).click();
}

test.beforeAll(() => {
  mkdirSync(join(RECORD, "evidence"), { recursive: true });
});

test("a file with a note column: the answer goes to the field, the other words to the note", async ({
  page,
}, info) => {
  const width = info.project.name;
  test.skip(process.env["CO_KHONG_ANH"] !== "1", "frames only with CO_KHONG_ANH=1");
  test.skip(!COMPUTER.includes(width), "the steps are drawn from 768 px: 1024 and 1440");
  await signInWithCode(page, await makeAgent("co", width));
  await openAt3(page, "co-ghi-chu.csv");
  const group = page.locator('[data-slot="nhom-tach"]').filter({ hasText: CELL });
  await expect(group).toHaveCount(1);
  await expect(group.locator("li")).toHaveText([C.partTo("Có", FIELD), C.partTo(NOTE, C.toNote)]);
  await frame(page, "tach", width);
  await next(page).click();
  await expect(page.getByRole("listitem").filter({ hasText: CELL })).toHaveCount(1);
  await frame(page, "xem-truoc", width);
});

test("a file with no place for a note: the whole cell is asked and can be answered", async ({
  page,
}, info) => {
  const width = info.project.name;
  test.skip(process.env["CO_KHONG_ANH"] !== "1", "frames only with CO_KHONG_ANH=1");
  test.skip(!COMPUTER.includes(width), "the steps are drawn from 768 px: 1024 and 1440");
  await signInWithCode(page, await makeAgent("khong", width));
  await openAt3(page, "khong-ghi-chu.csv");
  const question = page.locator("fieldset").filter({ hasText: CELL });
  await expect(question).toHaveCount(1);
  await expect(page.locator('[data-slot="nhom-tach"]')).toHaveCount(0);
  await frame(page, "hoi", width);
  // A yes-or-no field takes a typed answer; «Tiếp» counts the questions left, so it says the answer was taken.
  await expect(next(page)).toHaveText(`${C.next} (2)`);
  await question.getByRole("textbox", { name: CELL }).fill("Có");
  await frame(page, "go-tra-loi", width);
  await page.keyboard.press("Tab");
  await expect(next(page)).toHaveText(`${C.next} (1)`);
  await frame(page, "da-tra-loi", width);
});

test("below 768 px the screen says the import is for a computer", async ({ page }, info) => {
  const width = info.project.name;
  test.skip(process.env["CO_KHONG_ANH"] !== "1", "frames only with CO_KHONG_ANH=1");
  test.skip(COMPUTER.includes(width), "the phone's screen: 360 and 414");
  await signInWithCode(page, await makeAgent("dien-thoai", width));
  await page.goto("/nhap-tep");
  await waitReady(page);
  await expect(page.locator('[data-state="dien-thoai"]')).toHaveText(C.phone);
  await frame(page, "dien-thoai", width);
});
