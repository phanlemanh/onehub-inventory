// Row 3c (_acceptance/lich-su-cua-can), signed in, on the lane's Postgres (evals.yaml E7e, with E6 and E9 on the real
// record): a price changed on the cell is the first line of the record's «Lịch sử», «Đổi giá» old → new by «Bạn», and is
// still there after a reload; «Đã xác nhận với chủ nhà» writes its line; a phone shows three events and «Xem cả N việc»;
// a history the server fails to read leaves «Hỏi đầu chủ» usable; the record with its history passes axe, light and
// dark. Case names are the record's pinned messages.
import { existsSync, readFileSync } from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { formatMoney } from "../../src/lib/format";
import { companyListingId, seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady } from "../e2e/sua-trang";
import { shellReady } from "./dang-nhap-vai";
import { sampleCodeOf } from "./ma-can-mau";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const DATA = sampleInventoryData();
/** An open sample listing with a price, kept by the person signed in (its price can be changed and undone). */
const OPEN = DATA.current.find(
  (l) =>
    ["Incomplete", "Active", "Hold"].includes(l.standardStatus) &&
    (l.listPrice ?? 0) > 0 &&
    DATA.keepers[l.id]?.kind === "viewer",
)!;
const UNIT = DATA.units.find(
  (u) => u.upi === DATA.listingUnits.find((x) => x.listingId === OPEN.id)!.upi,
)!;
/** An open sample listing kept by someone else: its record carries «Hỏi đầu chủ» (row 3e hides it from the keeper). */
const ASKABLE = DATA.current.find(
  (l) =>
    ["Incomplete", "Active", "Hold"].includes(l.standardStatus) &&
    DATA.keepers[l.id]?.kind === "other",
)!;
const wide = (info: TestInfo) => ["1024", "1440"].includes(info.project.name);

async function world(info: TestInfo, tag: string, roles: string[] = ["ListAgent"]) {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const mau = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[MAU ${stamp}]`,
    ])
  ).rows[0]!;
  const name = `[MAU ${stamp}]`;
  const email = `lsc-${stamp}@example.test`;
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, '[Tên]') returning id",
      [email],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', $3)",
    [mau.id, id, roles],
  );
  await seedSampleInventory(owner, mau.id, { id, name: "[Tên]" });
  return {
    email,
    company: { id: mau.id, name },
    userId: id,
    listing: companyListingId(mau.id, OPEN.id),
  };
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

async function signIn(page: Page, email: string, into: { name: string }) {
  await page.context().clearCookies();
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
  const shell = page.locator(
    '[data-slot="account-menu"][data-ready], [data-slot="app-shell-top-bar"] [data-slot="company-name"]',
  );
  await expect(choose.or(shell.filter({ visible: true }).first())).toBeVisible();
  if (await choose.isVisible()) await choose.getByRole("button", { name: into.name }).click();
  await shellReady(page);
}

async function openRecord(page: Page, listing: string) {
  await page.goto(`/inventory?record=${listing}`);
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
}

const history = (page: Page) => page.locator('[data-slot="listing-history"]').first();
const firstLine = (page: Page) => history(page).locator("[data-history-item]").first();

async function typePriceOnCell(page: Page, listing: string, text: string) {
  // The listing's own row (its id), whose record door shows the unit's code: the door is a link since the grid's
  // unit code became one (c98f4bcf), so the row is not found by a button. Row BH-2: the code is the whole code
  // («S1.01-0501»), worked out from the sample catalog, not from the reader under test.
  const row = page.locator(`[data-slot="data-region-body"] tbody tr[data-row-id="${listing}"]`);
  await expect(row.locator("[data-record-open]")).toHaveText(sampleCodeOf(OPEN.id));
  const cell = row.locator('td[data-col-id="Listing.listPrice"]');
  await cell.scrollIntoViewIfNeeded();
  await cell.click({ position: { x: 3, y: 3 } });
  await page.keyboard.type(text.slice(0, 1));
  await page.keyboard.type(text.slice(1));
  await page.keyboard.press("Enter");
  const ask = page.locator('[data-slot="price-ask"]');
  await ask.waitFor({ timeout: 1_500 }).catch(() => {});
  if (await ask.isVisible())
    await page
      .locator('[data-slot="cell-editor"]')
      .getByRole("button", { name: "Đổi giá" })
      .click();
}

test("doi-gia-hien-lich-su: a price changed on the cell is the record's first history line, «Bạn», after a reload too", async ({
  page,
}, info) => {
  test.skip(!wide(info), "ô sửa từ 768 px (hàng 4); điện thoại đo bằng nút xác nhận ở ca dưới");
  const w = await world(info, "gia");
  await signIn(page, w.email, w.company);
  // A search address that finds one unit moves on to its record's address (row 3f) before the page settles; the record
  // is closed so the row's price cell is on screen.
  await page.goto(`/inventory?unit=${encodeURIComponent(UNIT.unitNumber)}`);
  await page.waitForLoadState("networkidle");
  const record = page.locator('[data-slot="record-panel"]');
  if (
    await record.waitFor({ timeout: 3_000 }).then(
      () => true,
      () => false,
    )
  ) {
    await page.keyboard.press("Escape");
    await expect(record).toHaveCount(0);
  }
  await regionReady(page);
  await pageReady(page);
  await typePriceOnCell(page, w.listing, "2,8 tỷ");
  await expect
    .poll(async () =>
      Number(
        (await owner.query("select list_price from listings where id = $1", [w.listing])).rows[0]
          .list_price,
      ),
    )
    .toBe(2_800_000_000);
  await openRecord(page, w.listing);
  await expect(firstLine(page), "doi-gia-hien-lich-su: dòng đầu").toContainText("Đổi giá");
  // The line pairs the sample's old price with the new one, in that order.
  const pair = `${formatMoney(OPEN.listPrice!)} → ${formatMoney(2_800_000_000)}`;
  await expect(firstLine(page), "doi-gia-hien-lich-su: giá cũ → giá mới").toContainText(pair);
  await expect(firstLine(page)).toContainText("Bạn");
  await openRecord(page, w.listing);
  await expect(firstLine(page), "doi-gia-hien-lich-su: tải lại").toContainText("Đổi giá");
  await expect(firstLine(page), "doi-gia-hien-lich-su: tải lại").toContainText(pair);
});

test("xac-nhan-hien-lich-su: «Đã xác nhận với chủ nhà» writes its line at every width", async ({
  page,
}, info) => {
  const w = await world(info, "xn");
  await signIn(page, w.email, w.company);
  await openRecord(page, w.listing);
  const button = page.locator('[data-action-key="confirm"]').filter({ visible: true }).first();
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect(firstLine(page), "xac-nhan-hien-lich-su").toContainText("Xác nhận với chủ nhà");
  await expect(firstLine(page)).toContainText("Bạn");
  const n = (
    await owner.query(
      "select count(*)::int as n from listing_events where listing_id = $1 and kind = 'OwnerConfirmed'",
      [w.listing],
    )
  ).rows[0].n;
  expect(n).toBe(1);
});

test("gon-ba-viec-that: a phone shows three events and «Xem cả N việc»; from 768 px every event shows", async ({
  page,
}, info) => {
  const w = await world(info, "gon");
  await owner.query(
    `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles, occurred_at)
     select $1, $2, 'OwnerConfirmed', $3, '{ListAgent}', now() - make_interval(hours => g) from generate_series(1, 5) g`,
    [w.company.id, w.listing, w.userId],
  );
  await signIn(page, w.email, w.company);
  await openRecord(page, w.listing);
  await history(page).scrollIntoViewIfNeeded();
  const shown = history(page).locator("[data-history-item]").filter({ visible: true });
  const phone =
    !["768", "1024", "1440"].includes(info.project.name) && Number(info.project.name) < 768;
  await expect(shown, "gon-ba-viec-that").toHaveCount(phone ? 3 : 5);
  if (phone) {
    await history(page).getByRole("button", { name: "Xem cả 5 việc" }).click();
    await expect(shown).toHaveCount(5);
  }
});

test("hoi-dau-chu-khi-loi: a history the server fails to read says so and leaves «Hỏi đầu chủ» usable", async ({
  page,
}, info) => {
  const w = await world(info, "loi");
  await page.route("**/api/v1/listings/*/events", (route) =>
    route.fulfill({ status: 500, body: "{}" }),
  );
  await signIn(page, w.email, w.company);
  await openRecord(page, companyListingId(w.company.id, ASKABLE.id));
  await expect(history(page).locator("[data-history=failed]")).toBeVisible();
  const ask = page.getByRole("button", { name: "Hỏi đầu chủ" }).filter({ visible: true }).first();
  await expect(ask, "hoi-dau-chu-khi-loi").toBeEnabled();
  await ask.click();
});

test("axe-sang-toi: the record with its history passes axe, light and dark", async ({
  page,
}, info) => {
  const w = await world(info, "axe");
  await signIn(page, w.email, w.company);
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await openRecord(page, w.listing);
    await expect(history(page)).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .include('[data-slot="listing-history"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id),
      `axe-sang-toi ${scheme}`,
    ).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
});

// Frames for the ui-check E7-ui, taken only when asked (LICH_SU_ANH=1): a listing whose history holds all five kinds,
// at 1440 light and dark, and at 360 folded and after «Xem cả N việc».
test("e7-anh: the history with five kinds, for the judge (LICH_SU_ANH=1)", async ({
  page,
}, info) => {
  test.skip(!process.env["LICH_SU_ANH"], "ảnh chỉ khi được gọi");
  test.skip(!["360", "1440"].includes(info.project.name), "ảnh ở 360 và 1440");
  const w = await world(info, "anh");
  await owner.query(
    `insert into listing_events (company_id, listing_id, kind, change, actor_user_id, actor_roles, occurred_at) values
       ($1, $2, 'Created', '{"source": "File"}', $3, '{ListAgent}', now() - interval '12 days'),
       ($1, $2, 'DetailsChanged', '{"furnished": {"from": "Partially", "to": "Furnished"}, "livingArea": {"from": 68, "to": 70.5}}', $3, '{ListAgent}', now() - interval '9 days'),
       ($1, $2, 'PriceChanged', '{"listPrice": {"from": 2100000000, "to": 2050000000}}', $3, '{ListAgent}', now() - interval '4 days'),
       ($1, $2, 'StatusChanged', '{"standardStatus": {"from": "Incomplete", "to": "Active"}}', $3, '{TeamLead}', now() - interval '2 days'),
       ($1, $2, 'OwnerConfirmed', '{}', $3, '{ListAgent}', now() - interval '1 hour')`,
    [w.company.id, w.listing, w.userId],
  );
  await signIn(page, w.email, w.company);
  const out = (name: string) => `_acceptance/lich-su-cua-can/evidence/${name}.png`;
  const shoot = async (name: string) => {
    await history(page).scrollIntoViewIfNeeded();
    await chupAnh(history(page), { path: out(name) });
  };
  if (info.project.name === "1440") {
    await openRecord(page, w.listing);
    await shoot("E7-1440-sang");
    await page.emulateMedia({ colorScheme: "dark" });
    await openRecord(page, w.listing);
    await shoot("E7-1440-toi");
    await page.emulateMedia({ colorScheme: "light" });
  } else {
    await openRecord(page, w.listing);
    await shoot("E7-360-sang");
    await history(page).getByRole("button", { name: "Xem cả 5 việc" }).click();
    await shoot("E7-360-mo");
  }
});
