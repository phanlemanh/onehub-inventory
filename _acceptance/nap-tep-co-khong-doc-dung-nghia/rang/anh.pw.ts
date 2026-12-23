// E6 of nap-tep-co-khong-doc-dung-nghia (AC-9): the frames of step 3 «Giá trị và mã» on the trial file nam-o.csv, at 1024 and
// 1440, light and dark. Each frame is taken only after every line it must show is on the screen, word for word.
//   make db-up DB_LANE=a DB_PORT=5583 && bash _acceptance/nap-tep-co-khong-doc-dung-nghia/rang/chay.sh anh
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
const RECORD = join(process.cwd(), "_acceptance/nap-tep-co-khong-doc-dung-nghia");
const FIELD = "Chính chủ";

/** A company of this test's own with one list agent and the yes-or-no field, no note field; the shared catalog. */
async function makeAgent(tag: string, width: string): Promise<string> {
  const stamp = `${tag}-${width}-${RUN}-${Date.now()}`;
  const email = `dung-nghia-${stamp}@example.test`;
  const db = new pg.Client({
    connectionString: `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/dang_nhap_e2e_${RUN}`,
  });
  await db.connect();
  const idOf = async (text: string, values: unknown[]) =>
    (await db.query<{ id: string }>(text, values)).rows[0]!.id;
  try {
    const company = await idOf("insert into companies (name) values ($1) returning id", [
      `[Sàn thử dung-nghia ${stamp}]`,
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
      "insert into company_fields (company_id, code, name, kind, options, position) values ($1, 'chinh_chu', $2, 'boolean', '[]'::jsonb, 8)",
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
      path: join(RECORD, "evidence", `doc-dung-nghia-${name}-${width}-${tail}.png`),
      fullPage: true,
    });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

const next = (page: Page) => page.getByRole("button", { name: new RegExp(`^${C.next}`) });

test.beforeAll(() => {
  mkdirSync(join(RECORD, "evidence"), { recursive: true });
});

test("step 3 says where each word of the five cells goes", async ({ page }, info) => {
  const width = info.project.name;
  test.skip(process.env["DUNG_NGHIA_ANH"] !== "1", "frames only with DUNG_NGHIA_ANH=1");
  await signInWithCode(page, await makeAgent("nam-o", width));
  await page.goto("/nhap-tep");
  await waitReady(page);
  await page.getByLabel(C.drop).setInputFiles(join(RECORD, "rang", "nam-o.csv"));
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 30_000 });
  await next(page).click();
  await next(page).click();
  const block = page.locator('[data-slot="cach-tach"]');
  await expect(block.locator("h2")).toHaveText("Chữ của ô đi vào đâu");
  await expect(block.locator("p").first()).toHaveText(
    "Mỗi ô dưới đây ghi rõ chữ nào vào trường, chữ nào vào ghi chú. Chữ báo đã bán chỉ thành đề xuất.",
  );
  const boxes = block.locator('[data-slot="nhom-tach"]');
  await expect(boxes).toHaveCount(3);
  for (const [cell, lines] of [
    ["đã cọc", ["Chính chủ để trống — ô không ghi có hay không", "«đã cọc» vào ghi chú"]],
    ["chưa cọc", ["«chưa» vào Chính chủ", "«chưa cọc» vào ghi chú"]],
    ["có, chủ đi vắng", ["«có» vào Chính chủ", "«chủ đi vắng» vào ghi chú"]],
  ] as const) {
    const box = boxes.filter({ has: page.locator('[data-slot="o-goc"]', { hasText: `«${cell}»` }) });
    await expect(box.locator("li")).toHaveText([...lines]);
  }
  const wide = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(wide, "the page scrolls sideways").toBeLessThanOrEqual(0);
  await frame(page, "buoc-3", width);
});
