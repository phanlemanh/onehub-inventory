// Row IA-1 «one place for every setting» on a signed-in App Shell, at the four widths: the rail holds the working
// screens and the settings entry at its end; the entry's second column has the person's group and the company's group,
// headed «Cá nhân» and «Sàn» (design/ia.md T-2), one kind of entry and no counts; each place heads «Cài đặt › <place>»
// (T-3) and shows by the person's roles; the old addresses lead to the new ones; the account menu leads into the
// person's group and keeps the look. With MOT_CHO_ANH=<folder> it also photographs each state, light and dark, for
// the Scope Gate (sample data, MAU).
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { openSheet, SHEET } from "../../tools/e2e_templates/settle";
import { DB_URL } from "../../playwright.db.config";
import { chupAnh } from "../e2e/sua-trang";
import { openAccountMenu, signInWithCode } from "./dang-nhap-vai";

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
const ANH = process.env["MOT_CHO_ANH"];

/** One person holding `role` in a new sample company; returns the names the group headings must show. */
async function person(info: TestInfo, role: Role) {
  // An address of everyday length: the account menu shows it whole at 360 (a long one ends in «…» by design).
  const tag = `${role.slice(0, 2)}${info.project.name}${Date.now().toString(36)}`;
  const email = `mc-${tag}@example.test`.toLowerCase();
  const name = `[Tên] ${role} MAU`;
  // A company name of everyday length too: the top bar shows it whole at 360; long names are AC-9's case.
  const company = `[Sàn MAU ${tag}]`;
  const user = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, name],
    )
  ).rows[0]!.id;
  const companyId = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      company,
    ])
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [companyId, user, name, `{${role}}`],
  );
  return { email, name, company };
}

/** The rail's entries as the person sees them: on a phone, inside the sheet. */
async function railTitles(page: Page): Promise<string[]> {
  if (phone(page)) await openSheet(page);
  const scope = phone(page)
    ? page.locator('[data-slot="sidebar"][data-mobile]')
    : page.locator('[data-slot="sidebar"]:not([data-mobile])');
  const links = scope.locator('[data-sidebar="menu"] > li a[href]');
  return (await links.evaluateAll((as) =>
    as.map((a) => a.getAttribute("aria-label") ?? a.getAttribute("title") ?? a.textContent ?? ""),
  )) as string[];
}

/** The settings entry's second column: each group's heading and its entries, in order. */
async function settingsGroups(page: Page) {
  if (phone(page)) await openSheet(page);
  const nav = page.locator('nav[aria-label="Cài đặt"]').filter({ visible: true }).first();
  await expect(nav).toBeVisible();
  return nav.locator('[data-slot="sidebar-group"]').evaluateAll((groups) =>
    groups.map((g) => ({
      heading: g.querySelector('[data-slot="sidebar-group-label"]')?.textContent?.trim() ?? "",
      items: [...g.querySelectorAll("a[href]")].map((a) => ({
        title: a.textContent?.trim() ?? "",
        href: a.getAttribute("href") ?? "",
      })),
    })),
  );
}

/**
 * The column's entries marked current are exactly `titles` (on a phone, inside the sheet). It waits for the column to be
 * drawn: the sheet slides in, so the visible column is read once it is there.
 */
async function expectColumnLit(page: Page, titles: string[], message: string) {
  if (phone(page)) await openSheet(page);
  const nav = page.locator('nav[aria-label="Cài đặt"]').filter({ visible: true }).first();
  await expect(nav.locator("a").first(), message).toBeVisible();
  await expect(nav.locator('a[aria-current="true"]'), message).toHaveText(titles);
}

/** Whether the rail's settings entry is marked as the open screen. */
async function settingsLit(page: Page): Promise<boolean> {
  if (phone(page)) await openSheet(page);
  const scope = phone(page)
    ? page.locator('[data-slot="sidebar"][data-mobile]')
    : page.locator('[data-slot="sidebar"]:not([data-mobile])');
  return (await scope.locator('a[href="/settings"][aria-current="page"]').count()) === 1;
}

/**
 * The device's look, followed by the app: the person's choice is «following the device» (the default), so emulating
 * the device's scheme is enough and the page is changed only through the app itself.
 */
async function lookOf(page: Page, scheme: "light" | "dark") {
  await page.emulateMedia({ colorScheme: scheme });
  const html = page.locator("html");
  if (scheme === "dark") await expect(html).toHaveClass(/\bdark\b/);
  else await expect(html).not.toHaveClass(/\bdark\b/);
  // The colours ease into the new look (transition-colors); a contrast read mid-way belongs to neither look.
  await page.evaluate(async () => {
    const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await frames();
    await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
    await frames();
  });
}

/** The phone sheet closes and has stopped moving. */
async function closeSheet(page: Page) {
  await page.keyboard.press("Escape");
  await expect(page.locator(SHEET).first()).toBeHidden();
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
}

// The dev server's own badge is not the product: it stays out of the frames.
const NO_DEV_BADGE = "nextjs-portal { display: none !important; }";

/**
 * Light and dark frames of the state. On a phone with the sheet open, the sheet is taken as `<name>-ngan` and then
 * closed, so `<name>` shows the page itself: its head and its rows (S4-r1 of row IA-1). `keepSheet` keeps a menu that
 * opened inside the sheet.
 */
async function photograph(
  page: Page,
  info: TestInfo,
  name: string,
  opts: { keepSheet?: boolean } = {},
) {
  if (!ANH) return;
  const dir = ANH;
  mkdirSync(dir, { recursive: true });
  const shoot = async (file: string) => {
    for (const scheme of ["light", "dark"] as const) {
      await lookOf(page, scheme);
      await chupAnh(page, {
        path: join(dir, `${file}-${info.project.name}-${scheme}.png`),
        style: NO_DEV_BADGE,
      });
    }
  };
  if (phone(page) && !opts.keepSheet && (await page.locator(SHEET).first().isVisible())) {
    await shoot(`${name}-ngan`);
    await closeSheet(page);
  }
  await shoot(name);
}

const COMPANY_ADMIN_ITEMS = [
  "Thành viên",
  "Bảng quyền",
  "Nhật ký quản trị",
  "Nhãn riêng",
  "Trường riêng",
  "Từ điển giá trị",
  "Căn chờ khớp",
  "Mẫu nhập",
  "Thuế phí",
];
/** Places only the company admin's actions open (listMembers, viewPermissionTable, viewAdminLog — row 19a). */
const ADMIN_ONLY_ITEMS = ["Thành viên", "Bảng quyền", "Nhật ký quản trị"];

test.describe("mot-cho-cai-dat", () => {
  test(
    "AC-1 · the rail holds the working screens and the settings entry at its end",
    { tag: "@cho" },
    async ({ page }, info) => {
      const p = await person(info, "CompanyAdmin");
      await signInWithCode(page, p.email);
      // Held by what the rail must and must not hold, not by its length: row 13a adds «Liên hệ» (G-0712-15).
      const rail = await railTitles(page);
      expect(rail.at(-1)).toBe("Cài đặt");
      // Row 16 d-74/d-75: the company admin holds no listShareLinks, so Đã gửi is not on its rail nor its bottom bar.
      expect(rail.filter((t) => ["Hôm nay", "Bảng hàng", "Đã gửi"].includes(t))).toEqual([
        "Hôm nay",
        "Bảng hàng",
      ]);
      for (const place of ["Thành viên", "Tuỳ chỉnh của sàn", "Nạp tệp"])
        expect(rail, `${place} left the rail`).not.toContain(place);
      if (phone(page)) {
        const bar = page.locator('[data-slot="app-shell-bottom-bar"]');
        await expect(bar.locator("a[href]")).toHaveText(["Hôm nay", "Bảng hàng"]);
      }
      // On a computer the rail is icons with names as tooltips: the frame shows the settings entry's name.
      if (!phone(page)) {
        await page.locator('[data-slot="sidebar"]:not([data-mobile]) a[href="/settings"]').hover();
        await expect(page.locator('[data-slot="tooltip-content"]')).toHaveText("Cài đặt");
      }
      await photograph(page, info, "day-bieu-tuong");
    },
  );

  // Row 16 d-76 (G-0812-104): a page with no session holds no listShareLinks, so the frame suite without a database
  // (tests/e2e/app-shell.spec.ts, frame.spec.ts) no longer reaches Đã gửi; its own frame is read here, for a role that
  // lists share links: the rail entry, the click that opens it, the one current mark, the tab and its second column.
  test(
    "Row 16 · Sent in the App Shell for a role that lists share links: entry, click, mark, tab, second column",
    { tag: "@cho" },
    async ({ page }, info) => {
      const p = await person(info, "ListAgent");
      await signInWithCode(page, p.email);
      const rail = await railTitles(page);
      expect(rail.filter((t) => ["Hôm nay", "Bảng hàng", "Đã gửi"].includes(t))).toEqual([
        "Hôm nay",
        "Bảng hàng",
        "Đã gửi",
      ]);
      // railTitles opened the sheet on a phone: the click is on the entry the person sees.
      const scope = () =>
        phone(page)
          ? page.locator('[data-slot="sidebar"][data-mobile]')
          : page.locator('[data-slot="sidebar"]:not([data-mobile])');
      await scope().locator('[data-sidebar="menu"] > li a[href="/sent"]').click();
      await expect(page).toHaveURL(/\/sent$/);
      await expect(page.locator("h1")).toHaveText("Đã gửi");
      await expect(page).toHaveTitle("Đã gửi · OneHub");
      // On a phone the sheet closes after a choice.
      if (phone(page)) await expect(page.locator(SHEET).first()).toBeHidden();
      // One current mark on the rail, on Đã gửi (on a phone, inside the sheet).
      if (phone(page)) await openSheet(page);
      const marked = scope().locator('[data-sidebar="menu"] > li a[aria-current="page"]');
      await expect(marked).toHaveCount(1);
      await expect(marked).toHaveAttribute("href", "/sent");
      // Its second column holds one place, «Tất cả link» (in the sheet on a phone).
      if (phone(page)) {
        await expect(
          page.locator(SHEET).first().getByRole("link", { name: "Tất cả link", exact: true }),
        ).toBeVisible();
      } else {
        const column = page.locator('[data-slot="app-shell-second-column"]');
        await expect(column).toBeVisible();
        await expect(column.locator("a")).toHaveText(["Tất cả link"]);
      }
    },
  );

  test(
    "AC-2 · two groups headed «Cá nhân» and «Sàn», by role",
    { tag: "@cho" },
    async ({ page }, info) => {
      const admin = await person(info, "CompanyAdmin");
      await signInWithCode(page, admin.email);
      await page.goto("/settings");
      // Row IA-2: the entry opens Profile, first of the person's group (owner, 2026-12-08, Hỏi-1 lối A).
      await expect(page).toHaveURL(/\/settings\/profile$/);
      const groups = await settingsGroups(page);
      expect(groups.map((g) => g.heading)).toEqual(["Cá nhân", "Sàn"]);
      expect(groups[0]!.items.map((i) => i.title)).toEqual([
        "Hồ sơ của tôi",
        "Giao diện",
        "Các sàn của tôi",
      ]);
      expect(groups[1]!.items.map((i) => i.title)).toEqual(COMPANY_ADMIN_ITEMS);
      // One kind of entry, no counts: no entry's text carries a digit.
      for (const g of groups) for (const i of g.items) expect(i.title).not.toMatch(/\d/);
      await photograph(page, info, "cai-dat-quan-tri");
      if (ANH) {
        // The screen proof sets Tuỳ chỉnh của sàn beside its reference screen, Bảng hàng, on the same company.
        await page.goto("/settings/labels");
        await photograph(page, info, "company-layer");
        await page.goto("/inventory");
        await photograph(page, info, "inventory");
      }
    },
  );

  test(
    "AC-3 · a buyer agent sees the company's group without members or import",
    { tag: "@cho" },
    async ({ page }, info) => {
      const agent = await person(info, "BuyerAgent");
      await signInWithCode(page, agent.email);
      await page.goto("/settings/labels");
      const groups = await settingsGroups(page);
      expect(groups.map((g) => g.heading)).toEqual(["Cá nhân", "Sàn"]);
      expect(groups[1]!.items.map((i) => i.title)).toEqual(
        COMPANY_ADMIN_ITEMS.filter((t) => !ADMIN_ONLY_ITEMS.includes(t)),
      );
      await photograph(page, info, "cai-dat-dau-khach");
      // The server turns the buyer agent away from the members screen; the column stays, nothing in it lit.
      await page.goto("/settings/members");
      await expect(page.getByText(FRAME_COPY.forbidden.title).first()).toBeVisible();
      const after = await settingsGroups(page);
      expect(after.flatMap((g) => g.items.map((i) => i.title))).toEqual(
        expect.arrayContaining(["Giao diện", "Nhãn riêng"]),
      );
      await expectColumnLit(page, [], "forbidden members");
    },
  );

  test(
    "AC-4 · the import screen sits right above the import templates for importers",
    { tag: "@cho" },
    async ({ page }, info) => {
      const lead = await person(info, "TeamLead");
      await signInWithCode(page, lead.email);
      await page.goto("/nhap-tep");
      const items = (await settingsGroups(page))[1]!.items.map((i) => i.title);
      expect(items.indexOf("Nạp tệp") + 1).toBe(items.indexOf("Mẫu nhập"));
    },
  );

  test(
    "AC-4 · each of the nine places lights the settings entry and exactly its own entry",
    { tag: "@cho" },
    async ({ page }, info) => {
      const lead = await person(info, "CompanyAdmin");
      await owner.query(
        "update company_members set roles = '{CompanyAdmin,TeamLead}' where name = $1",
        [lead.name],
      );
      await signInWithCode(page, lead.email);
      // Written beforehand: nine addresses, nine checks.
      const places: [string, string][] = [
        ["/settings/appearance", "Giao diện"],
        ["/settings/members", "Thành viên"],
        ["/settings/labels", "Nhãn riêng"],
        ["/settings/fields", "Trường riêng"],
        ["/settings/aliases", "Từ điển giá trị"],
        ["/settings/pending-units", "Căn chờ khớp"],
        ["/nhap-tep", "Nạp tệp"],
        ["/settings/templates", "Mẫu nhập"],
        ["/settings/fee-schedule", "Thuế phí"],
      ];
      let checked = 0;
      for (const [href, title] of places) {
        await page.goto(href);
        // On a phone both reads happen in the same open sheet; the next address opens a fresh page.
        expect(await settingsLit(page), href).toBe(true);
        await expectColumnLit(page, [title], href);
        // The head reads «Cài đặt › <place>», the place in the words just clicked (design/ia.md T-3); the import flow
        // names its task (the rule's one exception).
        const head = page.locator('[data-slot="page-header"]').first();
        if (href === "/nhap-tep") await expect(head.locator("h1"), href).toHaveText(title);
        else {
          await expect(head.locator("h1"), href).toHaveText("Cài đặt");
          await expect(head.locator('[data-slot="page-header-place"]'), href).toHaveText(title);
        }
        checked++;
      }
      expect(checked).toBe(9);
    },
  );

  test("AC-5 · each part has its own address and the old addresses lead there", async ({
    page,
  }, info) => {
    const admin = await person(info, "CompanyAdmin");
    await signInWithCode(page, admin.email);
    const root = await page.request.get("/settings", { maxRedirects: 0 });
    expect(root.status()).toBe(307);
    expect(root.headers()["location"]).toMatch(/\/settings\/profile$/);
    const moves: [string, string][] = [
      ["/members", "/settings/members"],
      ["/company-layer", "/settings/labels"],
      ["/company-layer?part=fields", "/settings/fields"],
      ["/company-layer?part=aliases", "/settings/aliases"],
      ["/company-layer?part=pending-units", "/settings/pending-units"],
      ["/company-layer?part=templates", "/settings/templates"],
      ["/company-layer?part=fee-schedule", "/settings/fee-schedule"],
      ["/company-layer?part=nope", "/settings/labels"],
    ];
    // Each first answer itself is the permanent move, not a page that moves in the browser: eight addresses, eight
    // raw answers; then the browser stops there.
    let raw = 0;
    for (const [from, to] of moves) {
      const first = await page.request.get(from, { maxRedirects: 0 });
      expect(first.status(), `old address ${from} answered without a 308`).toBe(308);
      const where = new URL(first.headers()["location"] ?? "", page.url());
      expect(where.pathname + where.search, `${from}: query kept after move`).toBe(to);
      raw++;
      await page.goto(from);
      expect(new URL(page.url()).pathname + new URL(page.url()).search, from).toBe(to);
    }
    expect(raw).toBe(8);
    // After the move the tab names the part, as the second column does (design/ia.md T-3).
    await page.goto("/company-layer?part=fields");
    expect(await page.title(), "tab after an old address").toMatch(/^Trường riêng/);
    await page.goto("/settings/fields");
    await expect(page.locator("h1").first()).toHaveText("Cài đặt");
    await expect(page.locator('[data-slot="page-header-place"]').first()).toHaveText(
      "Trường riêng",
    );
    await expect(page.getByText("Tuỳ chỉnh của sàn")).toHaveCount(0);
    const res = await page.goto("/settings/nope");
    expect(res?.status()).toBe(404);
  });

  test("AC-5 · signed out, an old address goes through sign-in to the new one", async ({
    page,
  }) => {
    await page.goto("/company-layer?part=fields");
    await expect(page).toHaveURL(/\/login\?next=%2Fsettings%2Ffields$/);
  });

  test("AC-6 · the account menu leads into the person's group and keeps the look", async ({
    page,
  }, info) => {
    const admin = await person(info, "CompanyAdmin");
    await signInWithCode(page, admin.email);
    await openAccountMenu(page);
    const menu = page.getByRole("menu");
    await expect(menu.locator('[data-slot="account-theme"]')).toBeVisible();
    await photograph(page, info, "menu-tai-khoan", { keepSheet: true });
    await menu.getByRole("menuitem", { name: "Cài đặt" }).click();
    await expect(page).toHaveURL(/\/settings\/profile$/);
    await expect(page.locator('[data-slot="settings-row"]')).toHaveCount(2);
  });

  test("AC-7 · the look page: three choices, dark kept, following the device", async ({
    page,
  }, info) => {
    const admin = await person(info, "CompanyAdmin");
    await signInWithCode(page, admin.email);
    await page.goto("/settings/appearance");
    await expect(page.locator("h1").first()).toHaveText("Cài đặt");
    await expect(page.locator('[data-slot="page-header-place"]').first()).toHaveText("Giao diện");
    // The place and the row it holds have two names (design/ia.md T-4): «Giao diện» once on the screen, the row
    // «Chế độ màu».
    await expect(page.locator('[data-slot="appearance-row"]')).toContainText("Chế độ màu");
    await expect(
      page.locator('[data-slot="app-shell-content"]').getByText("Giao diện", { exact: true }),
    ).toHaveCount(1);
    const group = page.locator('[data-slot="appearance-choice"]');
    await expect(group, "appearance choice is not one radiogroup").toHaveAttribute(
      "role",
      "radiogroup",
    );
    await expect(group.getByRole("radio")).toHaveText(["Sáng", "Tối", "Theo thiết bị"]);
    await group.getByRole("radio", { name: "Tối" }).click();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await page.reload();
    await expect(group.getByRole("radio", { name: "Tối" })).toHaveAttribute("aria-checked", "true");
    // The account menu shows the same choice: one look, two ways in.
    await openAccountMenu(page);
    await expect(
      page.getByRole("menu").getByRole("menuitemradio", { name: "Tối" }),
      "account menu does not show Tối chosen",
    ).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toBeHidden();
    if (phone(page) && (await page.locator(SHEET).first().isVisible())) await closeSheet(page);
    await page.emulateMedia({ colorScheme: "dark" });
    await group.getByRole("radio", { name: "Theo thiết bị" }).click();
    await expect(group.getByRole("radio", { name: "Theo thiết bị" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    await photograph(page, info, "giao-dien");
  });

  test(
    "AC-9 · no serious issue light and dark, no sideways scroll, a long name never reaches a group heading",
    { tag: "@cho" },
    async ({ page }, info) => {
      const admin = await person(info, "CompanyAdmin");
      // The person's name and the company's name both 60 characters long (AC-9).
      const long = "[Tên rất dài để thử đầu nhóm của cột thứ hai MAU]".padEnd(60, "0");
      const longCompany = "[Sàn tên rất dài để thử đầu nhóm cột thứ hai MAU]".padEnd(60, "0");
      expect([long.length, longCompany.length]).toEqual([60, 60]);
      await owner.query("update company_members set name = $1 where name = $2", [long, admin.name]);
      await owner.query("update identity.users set name = $1 where email = $2", [
        long,
        admin.email,
      ]);
      await owner.query("update companies set name = $1 where name = $2", [
        longCompany,
        admin.company,
      ]);
      await signInWithCode(page, admin.email);
      for (const href of ["/settings/appearance", "/settings/members", "/settings/labels"]) {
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
      }
      if (phone(page)) await openSheet(page);
      const labels = page
        .locator('nav[aria-label="Cài đặt"]')
        .filter({ visible: true })
        .first()
        .locator('[data-slot="sidebar-group-label"]');
      // Neither long name reaches a group heading: they stay «Cá nhân» and «Sàn», one line each.
      await expect(labels, "a person's or a company's name heads a group").toHaveText([
        "Cá nhân",
        "Sàn",
      ]);
      for (const box of await labels.evaluateAll((ls) =>
        ls.map((l) => l.getBoundingClientRect().height),
      ))
        expect(box, "group heading wraps").toBeLessThanOrEqual(40);
    },
  );
});
