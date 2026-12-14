// Row 18a (khoa-nguoi-ban-giao), the built handover screen on this lane's Postgres, signed in as a team lead.
//   anh-ban-giao — a company with two locked people: LA still holds two units and one contact, LB was handed over to BA
//     already, LC and BA are at work. The list shows both, LA with the hand-over button and LB with the undo button; the hand-over dialog
//     opens on LA's row. With SHOTS_DIR=<folder>, «danh-sach» and «hop-ban-giao» are drawn at 360 and 1440, light and
//     dark, for the evidence gate's card.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { chupAnh } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";

const HANDOVER = "/settings/handover";
const SHOTS = process.env["SHOTS_DIR"];

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

type Person = { email: string; id: string; name: string };

/** One company, one person per entry; every email is unique to this run and screen size. */
async function company(
  info: TestInfo,
  people: Record<string, string[]>,
): Promise<{ id: string; p: Record<string, Person> }> {
  const stamp = `khoa-${info.project.name}-${Date.now()}`;
  const id = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      "[Sàn khoá]",
    ])
  ).rows[0]!.id;
  const p: Record<string, Person> = {};
  for (const [key, roles] of Object.entries(people)) {
    const email = `${key.toLowerCase()}-${stamp}@example.test`;
    const name = `[Tên] ${key}`;
    const user = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, name],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [id, user, name, roles],
    );
    p[key] = { email, id: user, name };
  }
  return { id, p };
}

async function unit(companyId: string, keeper: Person): Promise<void> {
  await owner.query(
    `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
     values (gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, $3)`,
    [companyId, keeper.id, keeper.name],
  );
}

async function frame(page: Page, info: TestInfo, name: string): Promise<void> {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.waitForTimeout(250);
    await chupAnh(page, {
      path: join(SHOTS, `${name}-${info.project.name}-${scheme === "light" ? "sang" : "toi"}.png`),
      fullPage: true,
    });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

test("anh-ban-giao", async ({ page }, info) => {
  test.skip(!["360", "1440"].includes(info.project.name), "drawn at 360 and 1440");
  const { id, p } = await company(info, {
    AD: ["CompanyAdmin"],
    TL: ["TeamLead"],
    LA: ["ListAgent"],
    LB: ["ListAgent"],
    LC: ["ListAgent"],
    BA: ["BuyerAgent"],
  });
  await unit(id, p["LA"]!);
  await unit(id, p["LA"]!);
  await owner.query(
    `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member)
     values ($1, '[Tên] Khách', '{Buyer}', '0900000071', '0900000071', $2, $2)`,
    [id, p["LA"]!.id],
  );
  // LB's one unit went to BA in a handover of the team lead.
  await unit(id, p["BA"]!);
  await owner.query(
    "update company_members set locked_at = now(), locked_by = $2 where company_id = $1 and user_id = any ($3)",
    [id, p["AD"]!.id, [p["LA"]!.id, p["LB"]!.id]],
  );
  await owner.query(
    `insert into member_handovers (company_id, from_user, listings_to, listings_count, contacts_count, by_user)
     values ($1, $2, $3, 1, 0, $4)`,
    [id, p["LB"]!.id, p["BA"]!.id, p["TL"]!.id],
  );

  await signInWithCode(page, p["TL"]!.email);
  await page.goto(HANDOVER);
  await expect(page.locator('[data-state="ready"]')).toBeVisible();
  const rows = page.locator('[data-slot="member-locked"]');
  await expect(rows).toHaveCount(2);
  await expect(page.locator('[data-slot="undo-handover"]')).toHaveCount(1);
  await page.waitForLoadState("networkidle");
  await frame(page, info, "danh-sach");

  await page.getByRole("button", { name: new RegExp(`· \\[Tên\\] LA$`) }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await frame(page, info, "hop-ban-giao");
});
