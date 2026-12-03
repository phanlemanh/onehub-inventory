// Record ap-quyet-dinh-thiet-ke-0312 in the browser, on this lane's Postgres:
//   DB_LANE=sheet DB_PORT=5590 npx playwright test -c playwright.db.config.ts tests/e2e-db/ap-0312.spec.ts
// People sign in through the shared sign-in function of row 9b (dang-nhap-vai.ts); this file never signs in by itself.
//   bo thay doi       — E18 (AC-3, ledger row leave-unsaved-asks): the add label dialog asks «Bỏ thay đổi?» before it
//                       loses typed words; «Ở lại» keeps them; «Bỏ thay đổi» writes nothing.
//   tieu diem sau go  — E17 (AC-6, ledger row focus-after-action): after a label is retired and the list reads again,
//                       focus is in the next row, same column; the last row gives the one before; none gives the heading.
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { layerPartHref, type ShownPart } from "../../src/modules/company-config/ui/copy";
import { waitReady } from "../../tools/e2e_templates/runner";

import { signInWithCode } from "./dang-nhap-vai";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const DB_PORT = process.env["DB_PORT"] ?? "5563";
const OWNER_URL = `postgres://postgres:local-only@127.0.0.1:${DB_PORT}/dang_nhap_e2e_${RUN}`;
const COMPANY = "[Sàn thử áp 03/12]";
const ADMIN = { name: "[Tên] Quản trị áp 03/12", email: `ap-0312-admin-${RUN}@example.test` };

/** One query as the database owner. */
async function owner<T>(text: string, values: unknown[] = []): Promise<T[]> {
  const db = new pg.Client({ connectionString: OWNER_URL });
  await db.connect();
  try {
    return (await db.query(text, values)).rows as T[];
  } finally {
    await db.end();
  }
}

/** This file's company with one administrator, made once per run. */
async function makeCompany(): Promise<string> {
  const found = await owner<{ id: string }>("select id from companies where name = $1", [COMPANY]);
  if (found[0]) return found[0].id;
  const id = (
    await owner<{ id: string }>("insert into companies (name) values ($1) returning id", [COMPANY])
  )[0]!.id;
  const user = (
    await owner<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [ADMIN.email, ADMIN.name],
    )
  )[0]!.id;
  await owner(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [id, user, ADMIN.name, ["CompanyAdmin"]],
  );
  return id;
}

async function openPart(page: Page, part: ShownPart) {
  await page.goto(layerPartHref(part));
  await waitReady(page);
  await expect(page.locator(`[data-part="${part}"][data-state="ready"]`)).toBeVisible();
}

const liveLabels = (company: string) =>
  owner<{ n: number }>(
    "select count(*)::int as n from company_labels where company_id = $1 and retired_at is null",
    [company],
  ).then((r) => r[0]!.n);

test.describe.configure({ mode: "serial" });

test("bo thay doi: the add label dialog asks before it loses typed words", async ({ page }) => {
  test.skip(test.info().project.name !== "1024", "one width: the rule does not depend on it");
  const company = await makeCompany();
  await signInWithCode(page, ADMIN.email);
  await openPart(page, "labels");
  const before = await liveLabels(company);

  const form = page.locator('[data-slot="label-dialog"]');
  const ask = page.getByRole("alertdialog", { name: FRAME_COPY.discard.title });
  await page
    .getByRole("button", { name: label("AddCompanyLabel") })
    .first()
    .click();
  const words = form.getByLabel("Chữ của sàn");
  await words.fill("Block");

  await page.keyboard.press("Escape");
  await expect(ask, "typed input lost on Esc without asking").toBeVisible();
  await ask.getByRole("button", { name: label("StayInDialog") }).click();
  await expect(ask).toBeHidden();
  await expect(words).toHaveValue("Block");

  await page.mouse.click(4, 4);
  await expect(ask, "a press outside asks again").toBeVisible();
  await ask.getByRole("button", { name: label("DiscardChanges") }).click();
  await expect(ask).toBeHidden();
  await expect(form).toBeHidden();
  expect(await liveLabels(company), "nothing written").toBe(before);

  await page
    .getByRole("button", { name: label("AddCompanyLabel") })
    .first()
    .click();
  await expect(form).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(form, "nothing typed closes at once").toBeHidden();
  await expect(ask).toHaveCount(0);
});
