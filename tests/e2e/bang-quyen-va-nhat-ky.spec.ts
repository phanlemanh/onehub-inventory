// Row 19a (bang-quyen-va-nhat-ky), the browser parts of E1, E7 and E10 on the prototype, which shows the owner's option
// A with the real components of /settings/roles and /settings/admin-log (no database: the made-up log, the real
// generated table). The wanted words are written by hand from the contract and the scope gate's clickable version.
//   trang quyền  — opens with no request to /api/; the «Xem số chủ nhà» row names its roles and scopes; nothing to press.
//   đọc nhật ký  — opens with no request; «Mở số» writes ?kind=phone-reveal and keeps the reveal lines; «Xem thêm» sends one
//                  GET /api/v1/admin-log and adds its lines, then goes; an empty kind says so.
//   bốn khổ      — at 360, 414, 1024, 1440 each state shows its written sentence and the page never scrolls sideways.
//   axe          — no violation on either page, light and dark.
//   ảnh cổng     — with SHOTS_DIR=<folder>, E10U-<state>-<360|1440>.png for the seven states E10U's steps name.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { chupAnh, themKieu } from "./sua-trang";

const BASE = "/proto/bang-quyen-va-nhat-ky";
const ROLES = `${BASE}?man=roles&loi=A`;
const LOG = `${BASE}?man=admin-log&loi=A`;
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const API = "/api/v1/admin-log";

const lines = (page: Page) => page.locator('[data-slot="admin-log"] [data-slot="settings-row"]');
const titles = (page: Page) => lines(page).locator('[data-slot="item-title"]').allInnerTexts();

/** Opens a page and returns every request it sent to /api/ while opening. */
async function open(page: Page, url: string): Promise<string[]> {
  const api: string[] = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.pathname.startsWith("/api/")) api.push(`${r.method()} ${u.pathname}${u.search}`);
  });
  await page.goto(url);
  await expect(
    page.locator('[data-slot="permission-table"], [data-slot="admin-log"], [data-state]').first(),
  ).toBeVisible();
  await page.waitForLoadState("networkidle");
  return api;
}

/** Fifty made-up lines as GET /api/v1/admin-log answers them, a day before the prototype's. */
function page2(): { entries: object[]; next: null } {
  return {
    entries: Array.from({ length: 50 }, (_, i) => ({
      id: 500 - i,
      at: new Date(Date.UTC(2026, 11, 6, 9, 59 - i)).toISOString(),
      actorName: "[Tên] 05",
      actorRoles: "Đầu chủ",
      sentence: `Xem số chủ nhà · Căn C-${String(i + 1).padStart(2, "0")}`,
    })),
    next: null,
  };
}

test("trang quyền", async ({ page }, info) => {
  test.skip(!["360", "1440"].includes(info.project.name), "measured at 1440 and 360");
  expect(await open(page, ROLES)).toEqual([]);
  const table = page.locator('[data-slot="permission-table"]');
  const row = table.locator('[data-slot="settings-row"][data-row="viewOwnerPhone"]');
  await expect(row.locator('[data-slot="item-title"]')).toHaveText("Xem số chủ nhà");
  await expect(row.locator('[data-slot="settings-value"]')).toHaveText(
    "Đầu chủ: Của tôi · Trưởng nhóm: Toàn sàn",
  );
  await expect(
    table.locator(
      '[data-slot="settings-row"][data-row="viewAdminLog"] [data-slot="settings-value"]',
    ),
  ).toHaveText("Quản trị sàn: Toàn sàn");
  await expect(table.locator("button, input, select, textarea")).toHaveCount(0);
});

test("đọc nhật ký", async ({ page }, info) => {
  test.skip(!["360", "1440"].includes(info.project.name), "measured at 1440 and 360");
  expect(await open(page, LOG)).toEqual([]);
  await expect(lines(page)).toHaveCount(10);

  await page.locator('[data-slot="log-kinds"]').getByRole("link", { name: "Mở số" }).click();
  await page.waitForURL((u) => u.searchParams.get("kind") === "phone-reveal");
  await expect(page.locator('[data-slot="log-kinds"] [aria-current="page"]')).toHaveText("Mở số");
  expect((await titles(page)).sort()).toEqual(
    [
      "Xem số chủ nhà · Căn A-12-03",
      "Xem liên hệ · Hiện số",
      "Xem số chủ nhà · Căn B-05-11",
    ].sort(),
  );

  await page.goto(LOG);
  await expect(lines(page)).toHaveCount(10);
  const asked: string[] = [];
  await page.route(`**${API}?**`, async (route) => {
    asked.push(new URL(route.request().url()).search);
    await route.fulfill({ json: page2() });
  });
  await page.getByRole("button", { name: "Xem thêm" }).click();
  await expect(lines(page)).toHaveCount(60);
  expect(asked).toEqual(["?after=con-tro-mau"]);
  await expect(page.getByRole("button", { name: "Xem thêm" })).toHaveCount(0);

  await page.goto(`${LOG}&state=empty&kind=roles`);
  await expect(page.locator('[data-state="empty"]')).toHaveText("Chưa có việc nào thuộc loại này.");
});

/** Each state of the two pages and the sentence it shows, written before the run. */
const STATES: { name: string; url: string; slot: string; text: string; more?: "slow" | "fail" }[] =
  [
    {
      name: "quyền: sẵn",
      url: ROLES,
      slot: '[data-slot="permission-table"]',
      text: "Xem bảng quyền",
    },
    {
      name: "quyền: không đủ quyền",
      url: `${ROLES}&state=forbidden`,
      slot: '[data-slot="page-state"]',
      text: "Không đủ quyền",
    },
    {
      name: "nhật ký: sẵn",
      url: LOG,
      slot: '[data-state="ready"]',
      text: "Xem số chủ nhà · Căn A-12-03",
    },
    {
      name: "nhật ký: trống",
      url: `${LOG}&state=empty`,
      slot: '[data-state="empty"]',
      text: "Chưa có việc nào được ghi.",
    },
    {
      name: "nhật ký: lỗi",
      url: `${LOG}&state=error`,
      slot: '[data-state="error"]',
      text: "Màn này chưa hiện được",
    },
    {
      name: "nhật ký: không đủ quyền",
      url: `${LOG}&state=forbidden`,
      slot: '[data-slot="page-state"]',
      text: "Không đủ quyền",
    },
    {
      name: "nhật ký: đang tải thêm",
      url: LOG,
      slot: '[data-state="loading-more"]',
      text: "Đang tải thêm…",
      more: "slow",
    },
    {
      name: "nhật ký: tải thêm lỗi",
      url: LOG,
      slot: '[data-state="more-error"]',
      text: "Chưa tải được nhật ký — máy chủ báo lỗi. Bạn thử lại sau ít phút.",
      more: "fail",
    },
  ];

/** The page never scrolls sideways: long action names and role lists wrap (E10, the owner's option A). */
async function checkNoSideways(page: Page, where: string): Promise<void> {
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (wide > 0) throw new Error(`${where}: the page scrolls sideways by ${wide}px`);
}

test("bốn khổ: pha — a permission table wider than the screen is caught at 360", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "360", "the break is shown at 360");
  await page.goto(ROLES);
  await expect(page.locator('[data-slot="permission-table"]')).toBeVisible();
  await themKieu(page, { content: '[data-slot="permission-table"] { min-width: 600px; }' });
  await expect(checkNoSideways(page, "quyền: sẵn")).rejects.toThrow(
    "quyền: sẵn: the page scrolls sideways",
  );
});

test("bốn khổ", async ({ page }) => {
  test.setTimeout(90_000);
  let measured = 0;
  for (const s of STATES) {
    await page.unroute(`**${API}?**`);
    if (s.more === "slow") await page.route(`**${API}?**`, () => new Promise(() => {}));
    if (s.more === "fail")
      await page.route(`**${API}?**`, (r) => r.fulfill({ status: 500, json: { error: "x" } }));
    await page.goto(s.url);
    if (s.more) await page.getByRole("button", { name: "Xem thêm" }).click();
    await expect(page.locator(s.slot).first(), s.name).toBeVisible();
    await expect(page.locator(s.slot).first(), s.name).toContainText(s.text);
    await checkNoSideways(page, s.name);
    measured++;
  }
  expect(measured).toBe(8);
});

test("axe", async ({ page }) => {
  for (const url of [ROLES, LOG]) {
    await page.goto(url);
    await expect(
      page.locator('[data-slot="permission-table"], [data-slot="admin-log"]').first(),
    ).toBeVisible();
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect(violations.map((v) => `${url} ${colorScheme} ${v.id}`)).toEqual([]);
    }
  }
});

/** The states E10U's steps name, each a page and how to reach it. */
const SHOTS: { state: string; url: string; dark?: boolean }[] = [
  { state: "quyen", url: ROLES },
  { state: "quyen-toi", url: ROLES, dark: true },
  { state: "nhat-ky", url: LOG },
  { state: "nhat-ky-toi", url: LOG, dark: true },
  { state: "nhat-ky-loc", url: `${LOG}&kind=phone-reveal` },
  { state: "nhat-ky-trong", url: `${LOG}&state=empty` },
  { state: "khong-quyen", url: `${ROLES}&state=forbidden` },
];

test("ảnh cổng", async ({ page }, info) => {
  const folder = process.env["SHOTS_DIR"];
  test.skip(!folder, "pictures only when SHOTS_DIR names a folder");
  test.skip(!["360", "1440"].includes(info.project.name), "E10U looks at 360 and 1440");
  mkdirSync(folder!, { recursive: true });
  const size = page.viewportSize()!;
  for (const s of SHOTS) {
    await page.setViewportSize(size);
    await page.emulateMedia({ colorScheme: s.dark ? "dark" : "light" });
    await page.goto(s.url);
    await page.waitForLoadState("networkidle");
    // Round 3: on a phone the App Shell's bottom bar is fixed, and a full-page frame paints it over the lines at the
    // first screen's foot. Make the screen as tall as the page instead, so the bar sits below the last line, as a
    // person sees it once scrolled to the end. Nothing on the page is changed.
    if (size.width < 768) {
      for (let i = 0; i < 3; i++) {
        const height = await page.evaluate(() => document.documentElement.scrollHeight);
        if (height <= page.viewportSize()!.height) break;
        await page.setViewportSize({ width: size.width, height });
      }
    }
    await chupAnh(page, {
      path: join(folder!, `E10U-${s.state}-${info.project.name}.png`),
      fullPage: true,
    });
  }
});
