// Row 19a (bang-quyen-va-nhat-ky), the signed-in browser parts of E3, E4, E7, E8, on this lane's Postgres at 1440:
//   ai mở trang quyền  — four people, one role each: only the company admin sees «Bảng quyền» in the company's group of
//                        the settings column and opens the table; the others see no entry, and the address answers
//                        «Không đủ quyền» with no row of the table (Hỏi-1).
//   ghi đổi vai        — the company admin changes a member's roles on Members, then the admin log's top line reads
//                        «Đổi vai …» for that member (AC-4).
//   đọc nhật ký        — the person on each line is named by the members list, not by their own profile (AC-7).
//   ai đọc nhật ký     — the same four people and «Nhật ký quản trị» (Hỏi-2).
// The wanted words are written by hand from the contract.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { openSheet } from "../../tools/e2e_templates/settle";
import { chupAnh } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";

type Role = "ListAgent" | "BuyerAgent" | "TeamLead" | "CompanyAdmin";
const ROLES: Role[] = ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"];

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

/** One company with one person per role; their profile names differ from their names in the company. */
async function company(info: TestInfo) {
  const tag = `${info.project.name}${Date.now().toString(36)}`;
  const companyId = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Sàn BQ ${tag}]`,
    ])
  ).rows[0]!.id;
  const people = {} as Record<Role, { id: string; email: string; name: string }>;
  for (const role of ROLES) {
    const email = `bq-${role.slice(0, 2)}-${tag}@example.test`.toLowerCase();
    const id = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, `[Tên] Hồ sơ ${role}`],
      )
    ).rows[0]!.id;
    const name = `[Tên] Sàn ${role}`;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [companyId, id, name, `{${role}}`],
    );
    people[role] = { id, email, name };
  }
  return { companyId, people };
}

/** The titles of the company's group of the settings column. */
async function companyGroup(page: Page): Promise<string[]> {
  await page.goto("/settings/appearance");
  const nav = page.locator('nav[aria-label="Cài đặt"]').filter({ visible: true }).first();
  await expect(nav).toBeVisible();
  const group = nav.locator('[data-slot="sidebar-group"]').filter({ hasText: "Sàn" }).last();
  return group.locator("a[href]").allInnerTexts();
}

for (const [slug, title, href, table] of [
  ["ai mở trang quyền", "Bảng quyền", "/settings/roles", '[data-slot="permission-table"]'],
  ["ai đọc nhật ký", "Nhật ký quản trị", "/settings/admin-log", '[data-slot="admin-log"]'],
] as const) {
  test(slug, async ({ browser }, info) => {
    test.skip(
      info.project.name !== "1440",
      "the doors of the two pages are measured once, at 1440",
    );
    const c = await company(info);
    const seen: Record<string, { entry: boolean; table: boolean; refused: boolean }> = {};
    for (const role of ROLES) {
      // A browser of its own per person: no sign-out between them.
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await signInWithCode(page, c.people[role].email);
      const entry = (await companyGroup(page)).map((t) => t.trim()).includes(title);
      await page.goto(href);
      await expect(page.locator(`${table}, [data-slot="page-state"]`).first()).toBeVisible();
      const refused =
        (await page.locator('[data-slot="page-state"][data-kind="forbidden"]').count()) === 1;
      if (refused) await expect(page.getByText("Không đủ quyền")).toBeVisible();
      seen[role] = { entry, table: (await page.locator(table).count()) === 1, refused };
      if (refused) await expect(page.locator('[data-slot="settings-row"]')).toHaveCount(0);
      await context.close();
    }
    const no = { entry: false, table: false, refused: true };
    expect(seen).toEqual({
      ListAgent: no,
      BuyerAgent: no,
      TeamLead: no,
      CompanyAdmin: { entry: true, table: true, refused: false },
    });
  });
}

test("ghi đổi vai", async ({ page }, info) => {
  test.skip(info.project.name !== "1440", "the doors of the two pages are measured once, at 1440");
  const c = await company(info);
  await signInWithCode(page, c.people.CompanyAdmin.email);
  await page.goto("/settings/members");
  const ba = c.people.BuyerAgent;
  await page
    .locator(`[data-member="${ba.email}"]`)
    .getByRole("button", { name: /^Việc với / })
    .click();
  // Row 18c (option B): «Đổi vai» is an item of the row's «…».
  await page.getByRole("menuitem", { name: "Đổi vai", exact: true }).click();
  const dialog = page.locator('[data-slot="roles-dialog"]');
  await dialog.getByRole("checkbox", { name: "Trưởng nhóm", exact: true }).check();
  await dialog.getByRole("button", { name: "Lưu" }).click();
  await expect(dialog).toBeHidden();
  await page.goto("/settings/admin-log");
  const top = page.locator('[data-slot="admin-log"] [data-slot="settings-row"]').first();
  await expect(top.locator('[data-slot="item-title"]')).toHaveText(
    `Đổi vai ${ba.name}: Đầu khách → Đầu khách, Trưởng nhóm`,
  );
});

test("đọc nhật ký", async ({ page }, info) => {
  test.skip(info.project.name !== "1440", "the doors of the two pages are measured once, at 1440");
  const c = await company(info);
  // The admin's own invitation of a new person: a line whose actor is the admin.
  await signInWithCode(page, c.people.CompanyAdmin.email);
  await page.goto("/settings/members");
  await page.getByRole("button", { name: "Mời người", exact: true }).click();
  const dialog = page.locator('[data-slot="invite-dialog"]');
  await dialog.getByLabel("Email").fill(`bq-moi-${Date.now().toString(36)}@example.test`);
  await dialog.getByLabel("Tên trong sàn").fill("[Tên] Mới 01");
  await dialog.getByRole("checkbox", { name: "Đầu khách", exact: true }).check();
  await dialog.getByRole("button", { name: "Gửi lời mời", exact: true }).click();
  await expect(dialog).toBeHidden();
  await page.goto("/settings/admin-log?kind=roles");
  const top = page.locator('[data-slot="admin-log"] [data-slot="settings-row"]').first();
  await expect(top.locator('[data-slot="item-title"]')).toHaveText(
    "Mời người [Tên] Mới 01 · Đầu khách",
  );
  // The members list's name, never the profile's.
  await expect(top.locator('[data-slot="item-description"]')).toHaveText(
    `${c.people.CompanyAdmin.name} · Quản trị sàn`,
  );
  await expect(page.getByText("[Tên] Hồ sơ CompanyAdmin")).toHaveCount(0);
  // Newest first: the four members the setup wrote come after it, with no person («Hệ thống»).
  const actors = await page
    .locator('[data-slot="admin-log"] [data-slot="settings-row"] [data-slot="item-description"]')
    .allInnerTexts();
  expect(actors[0]).toBe(`${c.people.CompanyAdmin.name} · Quản trị sàn`);
  expect(actors.slice(1)).toEqual(Array(4).fill("Hệ thống"));
});

// The screen proof's pairs (chung-minh-man.md, «Ảnh cạnh màn mẫu»): with CANH_ANH=<folder>, the two pages and the
// family's reference screen, Hồ sơ của tôi, for one company admin of a new company, light, at each width.
test("ảnh cạnh màn mẫu", { tag: "@cho" }, async ({ page }, info) => {
  const folder = process.env["CANH_ANH"];
  test.skip(!folder, "pictures only when CANH_ANH names a folder");
  mkdirSync(folder!, { recursive: true });
  const c = await company(info);
  await signInWithCode(page, c.people.CompanyAdmin.email);
  for (const [name, href] of [
    ["roles", "/settings/roles"],
    ["admin-log", "/settings/admin-log"],
    ["profile", "/settings/profile"],
  ] as const) {
    await page.goto(href);
    await page.waitForLoadState("networkidle");
    await chupAnh(page, {
      path: join(folder!, `${name}-${info.project.name}.png`),
      fullPage: true,
    });
    // E10U, point 1 at 360 (round 2): on a phone the App Shell keeps the settings column behind the sidebar button,
    // so a full-page frame cannot show it. Open it and shoot the column with the open page's item lit.
    if (name !== "profile" && (page.viewportSize()?.width ?? 0) < 768) {
      // openSheet waits for the sheet to stop moving: the frame is never shot halfway over the page.
      await openSheet(page);
      const item = page
        .locator('nav[aria-label="Cài đặt"]')
        .getByRole("link", {
          name: name === "roles" ? "Bảng quyền" : "Nhật ký quản trị",
          exact: true,
        })
        .filter({ visible: true });
      await expect(item).toHaveAttribute("aria-current", "true");
      await chupAnh(page, { path: join(folder!, `${name}-${info.project.name}-menu.png`) });
      await page.keyboard.press("Escape");
    }
  }
});
