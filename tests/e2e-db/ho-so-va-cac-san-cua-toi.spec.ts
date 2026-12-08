// Row IA-2 «Hồ sơ của tôi and Các sàn của tôi» on a signed-in App Shell, at the four widths, on the lane's Postgres: the
// person's group of the settings entry holds Profile, Appearance, My companies; the entry opens Profile; a person in two
// companies moves to the other from My companies and the screen follows the role held there; a person in one company
// sees the page and no switch. With HO_SO_ANH=<folder> it also photographs each state, light and dark (sample data).
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { openSheet, SHEET } from "../../tools/e2e_templates/settle";
import { DB_URL } from "../../playwright.db.config";
import { chupAnh } from "../e2e/sua-trang";
import { openAccountMenu, shellReady } from "./dang-nhap-vai";

type Role = "CompanyAdmin" | "BuyerAgent" | "TeamLead" | "ListAgent";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const phone = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;
const ANH = process.env["HO_SO_ANH"];
const OUTBOX = join(
  tmpdir(),
  `onehub-e2e-db-outbox-${process.env["E2E_DB_RUN"] ?? `${process.pid}`}.jsonl`,
);
const PERSON_GROUP = ["Hồ sơ của tôi", "Giao diện", "Các sàn của tôi"];

/** A person in the given companies, one role each; the names are sample words and the stamp keeps runs apart. */
async function personIn(
  info: TestInfo,
  companies: { tag: string; role: Role }[],
  opts: { name?: string; companyName?: (tag: string) => string } = {},
) {
  const stamp = `${info.project.name}${Date.now().toString(36)}`;
  const email = `hs-${stamp}@example.test`.toLowerCase();
  const name = opts.name ?? "[Tên] Hai Sàn MAU";
  const user = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, name],
    )
  ).rows[0]!.id;
  const made: { id: string; name: string }[] = [];
  for (const c of companies) {
    const cname = opts.companyName?.(c.tag) ?? `[Sàn ${c.tag} ${stamp}]`;
    const id = (
      await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
        cname,
      ])
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [id, user, name, `{${c.role}}`],
    );
    made.push({ id, name: cname });
  }
  return { email, name, user, companies: made };
}

function codes(email: string): string[] {
  if (!existsSync(OUTBOX)) return [];
  return readFileSync(OUTBOX, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as { email: string; text: string; kind?: string })
    .filter((m) => m.email === email && m.kind !== "invite")
    .map((m) => (m.text.match(/\b\d{6}\b/g) ?? [])[0] ?? "");
}

/** Signs in with the code; `company` picks one on the choose step, `null` leaves the session without a company. */
async function signIn(page: Page, email: string, company: string | null) {
  const before = codes(email).length;
  await page.goto("/login");
  await expect(page.locator('[data-state="email"][data-ready]')).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Email").press("Enter");
  await expect(page.locator('[data-state="code"]')).toBeVisible();
  await expect.poll(() => codes(email).length, { timeout: 10_000 }).toBe(before + 1);
  const code = page.getByLabel("Mã đăng nhập");
  await code.fill(codes(email).at(-1)!);
  await code.press("Enter");
  const choose = page.locator('[data-state="choose-company"]');
  if (company === null) {
    await expect(choose).toBeVisible();
    return;
  }
  const home = page.waitForURL((u) => u.pathname === "/");
  home.catch(() => undefined);
  await Promise.race([choose.waitFor(), home]);
  if (await choose.isVisible()) await choose.getByRole("button", { name: company }).click();
  await page.waitForURL((u) => u.pathname === "/");
  await shellReady(page);
}

/** The settings entry's second column: each group's heading and its entries, in order. */
async function settingsGroups(page: Page) {
  if (phone(page)) await openSheet(page);
  const nav = page.locator('nav[aria-label="Cài đặt"]').filter({ visible: true }).first();
  await expect(nav.locator("a").first()).toBeVisible();
  const groups = await nav.locator('[data-slot="sidebar-group"]').evaluateAll((gs) =>
    gs.map((g) => ({
      heading: g.querySelector('[data-slot="sidebar-group-label"]')?.textContent?.trim() ?? "",
      items: [...g.querySelectorAll("a[href]")].map((a) => a.textContent?.trim() ?? ""),
      lit: [...g.querySelectorAll('a[aria-current="true"]')].map((a) => a.textContent?.trim()),
    })),
  );
  if (phone(page)) await closeSheet(page);
  return groups;
}

/** The rows of My companies: name, «Đang làm», and the switch button's accessible name. */
async function companyRows(page: Page) {
  return page.locator('[data-slot="settings-row"]').evaluateAll((rows) =>
    rows.map((r) => ({
      name: r.querySelector('[data-slot="company-row-name"]')?.textContent ?? "",
      current: !!r.querySelector('[data-slot="company-current"]'),
      button:
        r.querySelector('[data-slot="company-switch-to"]')?.getAttribute("aria-label") ?? null,
    })),
  );
}

/** The company the server's session reads now. */
async function sessionCompany(page: Page): Promise<string | null> {
  const res = await page.request.get("/api/v1/auth/session");
  expect(res.ok()).toBe(true);
  const body = (await res.json()) as { company: { name: string } | null };
  return body.company?.name ?? null;
}

async function lookOf(page: Page, scheme: "light" | "dark") {
  await page.emulateMedia({ colorScheme: scheme });
  const html = page.locator("html");
  if (scheme === "dark") await expect(html).toHaveClass(/\bdark\b/);
  else await expect(html).not.toHaveClass(/\bdark\b/);
  await page.evaluate(async () => {
    const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await frames();
    await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
    await frames();
  });
}

async function closeSheet(page: Page) {
  if (!(await page.locator(SHEET).first().isVisible())) return;
  await page.keyboard.press("Escape");
  await expect(page.locator(SHEET).first()).toBeHidden();
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
}

const NO_DEV_BADGE = "nextjs-portal { display: none !important; }";

/** Light and dark frames `<name>-<width>-<scheme>.png`; on a phone also the open sheet as `ngan-ca-nhan`. */
async function photograph(page: Page, info: TestInfo, name: string) {
  if (!ANH) return;
  mkdirSync(ANH, { recursive: true });
  for (const scheme of ["light", "dark"] as const) {
    await lookOf(page, scheme);
    await chupAnh(page, {
      path: join(ANH, `${name}-${info.project.name}-${scheme}.png`),
      style: NO_DEV_BADGE,
    });
  }
  await lookOf(page, "light");
}

test.describe("ho-so-va-cac-san-cua-toi", () => {
  test(
    "AC-1 AC-2 · the person's group holds three places and the entry opens Profile",
    { tag: "@cho" },
    async ({ page }, info) => {
      const p = await personIn(info, [{ tag: "A", role: "CompanyAdmin" }]);
      await signIn(page, p.email, p.companies[0]!.name);
      await page.goto("/settings");
      await expect(page).toHaveURL(/\/settings\/profile$/);
      const groups = await settingsGroups(page);
      expect(groups.map((g) => g.heading)).toEqual(["Cá nhân", "Sàn"]);
      expect(groups[0]!.items).toEqual(PERSON_GROUP);
      expect(groups[0]!.lit).toEqual(["Hồ sơ của tôi"]);
      for (const g of groups) for (const i of g.items) expect(i).not.toMatch(/\d/);
      if (phone(page)) {
        await openSheet(page);
        await photograph(page, info, "ngan-ca-nhan");
      }
      await page.goto("/");
      await shellReady(page);
      await openAccountMenu(page);
      await page.getByRole("menu").getByRole("menuitem", { name: "Cài đặt" }).click();
      await expect(page).toHaveURL(/\/settings\/profile$/);
    },
  );

  test("AC-3 · Profile reads who the person is, to look at only", async ({ page }, info) => {
    const p = await personIn(info, [
      { tag: "A", role: "CompanyAdmin" },
      { tag: "B", role: "BuyerAgent" },
    ]);
    await page.goto("/settings/profile");
    await expect(page).toHaveURL(/\/login\?next=%2Fsettings%2Fprofile/);
    await signIn(page, p.email, p.companies[0]!.name);
    await page.goto("/settings/profile");
    await expect(page.locator("h1")).toHaveText("Cài đặt");
    await expect(page.locator('[data-slot="page-header-place"]').first()).toHaveText(
      "Hồ sơ của tôi",
    );
    await expect(page).toHaveTitle(/^Hồ sơ của tôi/);
    const content = page.locator('[data-slot="app-shell-content"]');
    await expect(content.locator('[data-row="name"] [data-slot="settings-value"]')).toHaveText(
      p.name,
    );
    await expect(content.locator('[data-row="email"] [data-slot="settings-value"]')).toHaveText(
      p.email,
    );
    await expect(content.locator("input, textarea, select")).toHaveCount(0);
    await photograph(page, info, "ho-so");
    await page.goto("/settings/appearance");
    await expect(page.locator('[data-slot="appearance-choice"] [role="radio"]')).toHaveCount(3);
    await photograph(page, info, "giao-dien");
  });

  test(
    "AC-4 AC-5 · My companies lists both and moves the session to the other, with its role",
    { tag: "@cho" },
    async ({ page }, info) => {
      const p = await personIn(info, [
        { tag: "A", role: "CompanyAdmin" },
        { tag: "B", role: "BuyerAgent" },
      ]);
      const [a, b] = [p.companies[0]!, p.companies[1]!];
      await page.goto("/settings/companies");
      await expect(page).toHaveURL(/\/login\?next=%2Fsettings%2Fcompanies/);
      await signIn(page, p.email, a.name);
      await page.goto("/settings/companies");
      await expect(page.locator('[data-slot="page-header-place"]').first()).toHaveText(
        "Các sàn của tôi",
      );
      // The order of the top bar's switch.
      await page.locator('[data-slot="app-shell-top-bar"] [data-slot="company-name"]').click();
      await expect(page.getByRole("menuitemradio")).toHaveCount(2);
      const barOrder = await page.getByRole("menuitemradio").allTextContents();
      await page.keyboard.press("Escape");
      expect(await companyRows(page)).toEqual([
        { name: a.name, current: true, button: null },
        { name: b.name, current: false, button: `Đổi sang ${b.name}` },
      ]);
      expect((await companyRows(page)).map((r) => r.name)).toEqual(barOrder.map((t) => t.trim()));
      expect((await settingsGroups(page))[1]!.items).toContain("Thành viên");
      await photograph(page, info, "cac-san-hai");

      const puts: string[] = [];
      page.on("request", (r) => {
        if (r.method() === "PUT" && r.url().includes("/session/company")) puts.push(r.url());
      });
      await page.getByRole("button", { name: `Đổi sang ${b.name}` }).dblclick();
      await expect(page.locator('[data-slot="company-current"]')).toHaveCount(1);
      await expect
        .poll(() => companyRows(page), { message: "switch did not reach the screen" })
        .toEqual([
          { name: a.name, current: false, button: `Đổi sang ${a.name}` },
          { name: b.name, current: true, button: null },
        ]);
      expect(puts).toHaveLength(1);
      expect(await sessionCompany(page)).toBe(b.name);
      await expect(page).toHaveURL(/\/settings\/companies$/);
      await expect(
        page.locator('[data-slot="app-shell-top-bar"] [data-slot="company-name"]'),
      ).toContainText(b.name);
      const companyGroup = (await settingsGroups(page))[1]!.items;
      expect(companyGroup).not.toContain("Thành viên");
      expect(companyGroup).not.toContain("Nạp tệp");
      await photograph(page, info, "cac-san-sau-chuyen");
      await page.goto("/settings/members");
      await expect(page.getByText(FRAME_COPY.forbidden.title).first()).toBeVisible();
      await page.goto("/settings/companies");
      await page.getByRole("button", { name: `Đổi sang ${a.name}` }).click();
      await expect.poll(() => sessionCompany(page)).toBe(a.name);
      await expect.poll(async () => (await settingsGroups(page))[1]!.items).toContain("Thành viên");
    },
  );

  test(
    "AC-6 · one company: the page and no switch; no company chosen: a switch on every row",
    { tag: "@cho" },
    async ({ page }, info) => {
      const one = await personIn(info, [{ tag: "A", role: "ListAgent" }], {
        name: "[Tên] Một Sàn MAU",
      });
      await signIn(page, one.email, one.companies[0]!.name);
      await page.goto("/settings/companies");
      expect(await companyRows(page)).toEqual([
        { name: one.companies[0]!.name, current: true, button: null },
      ]);
      await expect(page.locator('[data-slot="company-switch-to"]')).toHaveCount(0);
      expect((await settingsGroups(page))[0]!.items).toEqual(PERSON_GROUP);
      await photograph(page, info, "cac-san-mot");

      await page.context().clearCookies();
      const two = await personIn(info, [
        { tag: "A", role: "CompanyAdmin" },
        { tag: "B", role: "BuyerAgent" },
      ]);
      await signIn(page, two.email, null);
      await page.goto("/settings/companies");
      const rows = await companyRows(page);
      expect(rows.map((r) => [r.current, r.button])).toEqual([
        [false, `Đổi sang ${two.companies[0]!.name}`],
        [false, `Đổi sang ${two.companies[1]!.name}`],
      ]);
      // Removed from every company while the session lives: the page says so and lists nothing.
      await owner.query("delete from company_members where user_id = $1", [two.user]);
      await page.goto("/settings/companies");
      await expect(page.locator('[data-slot="my-companies-empty"]')).toHaveText(
        "Bạn chưa thuộc sàn nào. Nhờ quản trị sàn mời bạn.",
      );
      await expect(page.locator('[data-slot="settings-row"]')).toHaveCount(0);
    },
  );

  test("AC-7 · a refused move says why and changes nothing", async ({ page }, info) => {
    const p = await personIn(info, [
      { tag: "A", role: "CompanyAdmin" },
      { tag: "B", role: "BuyerAgent" },
    ]);
    const [a, b] = [p.companies[0]!, p.companies[1]!];
    await signIn(page, p.email, a.name);
    await page.goto("/settings/companies");
    await page.route("**/api/v1/auth/session/company", (r) =>
      r.fulfill({ status: 500, body: "{}" }),
    );
    await page.getByRole("button", { name: `Đổi sang ${b.name}` }).click();
    await expect(page.locator('[data-slot="company-switch-failed"]')).toHaveText(
      "Chưa đổi được sàn — máy chủ báo lỗi. Bạn thử lại sau ít phút.",
    );
    expect((await companyRows(page))[0]!.current).toBe(true);
    await page.unroute("**/api/v1/auth/session/company");
    expect(await sessionCompany(page)).toBe(a.name);
    // Removed from B between the page and the press: the sentence names B.
    await owner.query(
      "delete from company_members where user_id = $1 and company_id = (select id from companies where name = $2)",
      [p.user, b.name],
    );
    await page.getByRole("button", { name: `Đổi sang ${b.name}` }).click();
    await expect(page.locator('[data-slot="company-switch-failed"]')).toHaveText(
      `Chưa đổi được sàn — bạn không còn thuộc ${b.name}. Tải lại trang để thấy danh sách mới.`,
    );
  });

  test("AC-9 · the three places draw their rows with the shared settings row", async ({
    page,
  }, info) => {
    const p = await personIn(info, [
      { tag: "A", role: "CompanyAdmin" },
      { tag: "B", role: "BuyerAgent" },
    ]);
    await signIn(page, p.email, p.companies[0]!.name);
    for (const [href, rows] of [
      ["/settings/profile", 2],
      ["/settings/appearance", 1],
      ["/settings/companies", 2],
    ] as const) {
      await page.goto(href);
      const content = page.locator('[data-slot="app-shell-content"]');
      await expect(content.locator('[data-slot="settings-row"]'), href).toHaveCount(rows);
    }
  });

  test("AC-10 · readable at every width, light and dark, with 60-character names", async ({
    page,
  }, info) => {
    const long = "[Tên rất dài để thử hàng của trang Hồ sơ của tôi MAU]".padEnd(60, "0");
    const p = await personIn(
      info,
      [
        { tag: "A", role: "CompanyAdmin" },
        { tag: "B", role: "BuyerAgent" },
      ],
      {
        name: long,
        companyName: (tag) => `[Sàn${tag}TênRấtDàiKhôngCóDấuCáchĐểThửXuốngDòngMAU]`.padEnd(60, "0"),
      },
    );
    expect(p.companies.map((c) => c.name.length)).toEqual([60, 60]);
    await signIn(page, p.email, p.companies[0]!.name);
    for (const href of ["/settings/profile", "/settings/companies"]) {
      for (const scheme of ["light", "dark"] as const) {
        await page.goto(href);
        await lookOf(page, scheme);
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa"])
          .analyze();
        const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(
          bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
          `${href} ${scheme}`,
        ).toEqual([]);
        if (phone(page)) {
          const wide = await page.evaluate(
            () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
          );
          expect(wide, `${href} scrolls sideways`).toBe(false);
        }
      }
      // Long text wraps: never cut, never ellipsed.
      const texts = page.locator(
        '[data-slot="app-shell-content"] [data-slot="settings-value"], [data-slot="app-shell-content"] [data-slot="company-row-name"]',
      );
      for (const el of await texts.all()) {
        const cut = await el.evaluate((n) => {
          const s = getComputedStyle(n);
          return n.scrollWidth > n.clientWidth + 1 || s.textOverflow === "ellipsis";
        });
        expect(cut, "long name cut").toBe(false);
      }
      await photograph(page, info, href.endsWith("profile") ? "ten-dai-ho-so" : "ten-dai-cac-san");
    }
    await page.goto("/settings/companies");
    const target = page
      .locator('[data-slot="app-shell-content"] [data-slot="touch-target"]')
      .first();
    const box = (await target.boundingBox())!;
    if (phone(page)) expect(box.height, "switch touch height").toBeGreaterThanOrEqual(44);
    const vw = page.viewportSize()!.width;
    expect(box.x + box.width, "switch leaves the screen").toBeLessThanOrEqual(vw);
  });
});
