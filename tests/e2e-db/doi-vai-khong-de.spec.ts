// Two company admins in two browsers change the roles of one person (_acceptance/doi-vai-khong-de-len-nhau, E2): the
// one who saves later, from a dialog opened before, is told and shown the roles held now. Set DOI_VAI_ANH to a folder
// to keep the pictures of the refused save, light and dark.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import type { Browser, Locator, Page, TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { MEMBERS_COPY } from "../../src/app/(app)/settings/members/copy";
import type { Role } from "../../src/generated/ontology";
import { chupAnh } from "../e2e/sua-trang";
import { expect, test } from "../../tools/e2e_templates/fixture";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const LABEL: Record<Role, string> = {
  ListAgent: "Đầu chủ",
  BuyerAgent: "Đầu khách",
  TeamLead: "Trưởng nhóm",
  CompanyAdmin: "Quản trị sàn",
};
const PERSON = "[Tên] R";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

interface Team {
  company: string;
  id: Record<"P" | "Q" | "R", string>;
  email: Record<"P" | "Q" | "R", string>;
}
/** P and Q, company admins, and R with two roles. */
async function team(info: TestInfo, tag: string): Promise<Team> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const { rows } = await owner.query<{ id: string }>(
    "insert into companies (name) values ($1) returning id",
    [`[Sàn ${tag}]`],
  );
  const out: Team = { company: rows[0]!.id, id: {}, email: {} } as Team;
  const roles: Record<"P" | "Q" | "R", Role[]> = {
    P: ["CompanyAdmin"],
    Q: ["CompanyAdmin"],
    R: ["ListAgent", "TeamLead"],
  };
  for (const k of ["P", "Q", "R"] as const) {
    out.email[k] = `${k.toLowerCase()}-${stamp}@example.test`;
    const user = await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [out.email[k], `[Tên] ${k}`],
    );
    out.id[k] = user.rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [out.company, out.id[k], `[Tên] ${k}`, roles[k]],
    );
  }
  return out;
}

async function stored(t: Team): Promise<Role[]> {
  const { rows } = await owner.query<{ roles: Role[] }>(
    "select roles from company_members where company_id = $1 and user_id = $2",
    [t.company, t.id.R],
  );
  return rows[0]!.roles;
}

function lastCode(email: string): string | undefined {
  if (!existsSync(OUTBOX)) return undefined;
  return readFileSync(OUTBOX, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as { email: string; text: string; kind?: string })
    .filter((m) => m.email === email && m.kind !== "invite")
    .at(-1)
    ?.text.match(/\b\d{6}\b/)?.[0];
}

async function signIn(page: Page, email: string) {
  await page.goto(`/login?next=${encodeURIComponent("/settings/members")}`);
  await expect(page.locator('[data-state="email"][data-ready]')).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Email").press("Enter");
  await expect(page.locator('[data-state="code"]')).toBeVisible();
  await expect.poll(() => lastCode(email)).toBeDefined();
  await page.getByLabel("Mã đăng nhập").fill(lastCode(email)!);
  await page.getByLabel("Mã đăng nhập").press("Enter");
  await page.waitForURL((u) => u.pathname === "/settings/members");
  await expect(page.locator('[data-state="ready"]')).toBeVisible();
}

/** A second browser of the same size, signed in as P. */
async function secondAdmin(browser: Browser, info: TestInfo, t: Team): Promise<Page> {
  const { baseURL, viewport } = info.project.use;
  const context = await browser.newContext({ baseURL: baseURL!, viewport: viewport! });
  const page = await context.newPage();
  await signIn(page, t.email.P);
  return page;
}

const row = (page: Page, t: Team) => page.locator(`[data-member="${t.email.R}"]`);
const dialog = (page: Page) => page.locator('[data-slot="roles-dialog"]');
const box = (d: Locator, role: Role) => d.getByRole("checkbox", { name: LABEL[role], exact: true });
const save = (d: Locator) => d.getByRole("button", { name: MEMBERS_COPY.save, exact: true });

async function openRoles(page: Page, t: Team): Promise<Locator> {
  await row(page, t)
    .getByRole("button", { name: `Việc với ${PERSON}`, exact: true })
    .click();
  await page.getByRole("menuitem", { name: "Đổi vai", exact: true }).click();
  const d = dialog(page);
  await expect(d).toBeVisible();
  return d;
}

/** The boxes of the dialog show exactly these roles. */
async function boxesAre(d: Locator, roles: readonly Role[], why: string) {
  for (const role of Object.keys(LABEL) as Role[])
    await expect(box(d, role), `${why}: ${LABEL[role]}`).toBeChecked({
      checked: roles.includes(role),
    });
}

async function rowShows(page: Page, t: Team, roles: readonly Role[]) {
  for (const role of Object.keys(LABEL) as Role[])
    await expect(row(page, t).getByText(LABEL[role], { exact: true })).toHaveCount(
      roles.includes(role) ? 1 : 0,
    );
}

/** Every change of roles this page sends from now on, with its body. */
function sent(page: Page): { seen?: Role[]; roles?: Role[] }[] {
  const list: { seen?: Role[]; roles?: Role[] }[] = [];
  page.on("request", (r) => {
    if (r.method() === "PUT" && r.url().endsWith("/roles")) list.push(r.postDataJSON());
  });
  return list;
}

/** P's save, sent from P's own signed-in browser. */
async function savedByP(p: Page, t: Team, roles: Role[]) {
  const res = await p.request.put(`/api/v1/members/${t.id.R}/roles`, {
    data: { seen: await stored(t), roles },
  });
  expect(res.status()).toBe(200);
}

async function pictures(page: Page, info: TestInfo, now: readonly Role[]) {
  const folder = process.env["DOI_VAI_ANH"];
  // The person who looks at the pictures compares the boxes with this line, kept beside them.
  if (folder)
    writeFileSync(
      join(folder, `doi-vai-${info.project.name}-vai-moi.txt`),
      `${now.map((r) => LABEL[r]).join(", ")}\n`,
    );
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.waitForTimeout(250);
    const { violations } = await new AxeBuilder({ page })
      .withTags(AXE_TAGS)
      .exclude("nextjs-portal")
      .analyze();
    expect(
      violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => `${colorScheme} ${v.id}`),
    ).toEqual([]);
    if (folder)
      await chupAnh(page, {
        path: join(
          folder,
          `doi-vai-${info.project.name}-${colorScheme === "light" ? "sang" : "toi"}.png`,
        ),
      });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

test("doi-vai-bi-tu-choi: the later save is told, shows the new roles, and saves once chosen again", async ({
  page,
  browser,
}, info) => {
  const t = await team(info, "tuchoi");
  await signIn(page, t.email.Q);
  const p = await secondAdmin(browser, info, t);
  const d = await openRoles(page, t);
  await boxesAre(d, ["ListAgent", "TeamLead"], "lúc mở hộp");

  const byP = await openRoles(p, t);
  await box(byP, "TeamLead").uncheck();
  await save(byP).click();
  await expect(byP).toBeHidden();
  await p.context().close();

  const requests = sent(page);
  let loads = 0;
  page.on("framenavigated", () => loads++);
  await box(d, "BuyerAgent").check();
  await save(d).click();
  const stale = d.getByText(MEMBERS_COPY.rolesStale);
  const lastAdmin = d.getByText(MEMBERS_COPY.lastAdmin(LABEL.CompanyAdmin));
  await expect(stale.or(lastAdmin), "hộp không nói lý do nào").toBeVisible();
  await expect(lastAdmin, "câu báo sai lý do").toHaveCount(0);
  await expect(stale).toBeVisible();
  expect(await stored(t)).toEqual(["ListAgent"]);
  await boxesAre(d, await stored(t), "ô chọn sau khi bị từ chối");
  await pictures(page, info, await stored(t));

  // Pressed again with nothing chosen: nothing is sent, and the screen does not say the roles changed.
  await save(d).click();
  await page.waitForTimeout(500);
  expect(requests, "nói đã đổi vai mà không đổi gì").toHaveLength(1);
  await expect(d.getByText(MEMBERS_COPY.rolesStale)).toBeVisible();
  await expect(page.getByText(MEMBERS_COPY.rolesChanged(PERSON))).toHaveCount(0);

  await box(d, "BuyerAgent").check();
  await save(d).click();
  await expect(d).toBeHidden();
  await expect(page.getByText(MEMBERS_COPY.rolesChanged(PERSON)).first()).toBeVisible();
  await rowShows(page, t, ["ListAgent", "BuyerAgent"]);
  expect(await stored(t)).toEqual(["ListAgent", "BuyerAgent"]);
  expect(requests[1]).toEqual({ seen: ["ListAgent"], roles: ["ListAgent", "BuyerAgent"] });
  expect(loads, "phải tải lại trang").toBe(0);
});

test("doi-vai-thoi: closed without saving, without being asked, the row and the next dialog hold the new roles", async ({
  page,
  browser,
}, info) => {
  const t = await team(info, "thoi");
  await signIn(page, t.email.Q);
  const p = await secondAdmin(browser, info, t);
  const d = await openRoles(page, t);
  await savedByP(p, t, ["ListAgent"]);
  await p.context().close();
  await box(d, "BuyerAgent").check();
  await save(d).click();
  await expect(d.getByText(MEMBERS_COPY.rolesStale)).toBeVisible();
  await d.getByRole("button", { name: "Thôi", exact: true }).click();
  await expect(d).toBeHidden();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await rowShows(page, t, ["ListAgent"]);
  const again = await openRoles(page, t);
  await boxesAre(again, ["ListAgent"], "hộp mở lại");
  await expect(again.getByText(MEMBERS_COPY.rolesStale)).toHaveCount(0);
});

test("doi-vai-danh-sach-cham: before the list is read again the next dialog holds the saved roles, and a list read behind an open dialog does not change what it saw", async ({
  page,
  browser,
}, info) => {
  const t = await team(info, "cham");
  await signIn(page, t.email.Q);
  const p = await secondAdmin(browser, info, t);
  const requests = sent(page);

  // The answer of the next list read waits until it is let go.
  let letGo = () => {};
  const gate = new Promise<void>((r) => (letGo = r));
  let waiting = 0;
  await page.route("**/api/v1/members", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    waiting++;
    await gate;
    await route.continue();
  });
  const first = await openRoles(page, t);
  await box(first, "TeamLead").uncheck();
  await save(first).click();
  await expect(first).toBeHidden();
  await expect.poll(() => waiting).toBe(1);

  // The dialog opened before the list is read again saves as well as any other.
  const second = await openRoles(page, t);
  await boxesAre(second, ["ListAgent"], "hộp mở lại trước khi danh sách đọc xong");
  await box(second, "BuyerAgent").check();
  await save(second).click();
  await expect(second, "hộp mở lại không lưu tiếp được").toBeHidden();
  expect(await stored(t)).toEqual(["ListAgent", "BuyerAgent"]);

  const d = await openRoles(page, t);
  await boxesAre(d, ["ListAgent", "BuyerAgent"], "hộp mở lại trước khi danh sách đọc xong");
  await savedByP(p, t, ["BuyerAgent"]);
  await p.context().close();
  letGo();
  await rowShows(page, t, ["BuyerAgent"]);

  await box(d, "TeamLead").check();
  await save(d).click();
  await expect.poll(() => requests.length).toBe(3);
  expect(requests[2]?.seen, "bộ vai đã thấy đổi theo danh sách đọc ngầm").toEqual([
    "ListAgent",
    "BuyerAgent",
  ]);
  await expect(d.getByText(MEMBERS_COPY.rolesStale)).toBeVisible();
  expect(await stored(t)).toEqual(["BuyerAgent"]);
});
