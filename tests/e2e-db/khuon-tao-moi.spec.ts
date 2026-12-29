// VP10-4 khuon-tao-moi-va-luat-truong on this lane's Postgres, signed in:
//   DB_LANE=n DB_PORT=5563 npx playwright test -c playwright.db.config.ts tests/e2e-db/khuon-tao-moi.spec.ts
// What the sample company without a database cannot show (tests/e2e/khuon-tao-moi.spec.ts, sua-ca-ho-so.spec.ts):
//   «Nạp tệp ở Tuỳ chỉnh» — E2: /nhap-tep lights the company layer's rail entry and its second-column link «Nạp tệp»,
//                            which stands right above «Mẫu nhập» for the roles that import; the others are refused.
//   «một Lưu»              — E6: one «Lưu» is one PATCH /api/v1/listings/<id> with the three parts; a reload reads
//                            them back and the completeness follows; «Hoàn tác» is one PATCH; a part the server
//                            refuses says so under its input; a cut request says so above the foot's buttons.
// With KHUON_ANH=1 the paired pictures go to _acceptance/khuon-tao-moi-va-luat-truong/evidence/: company-layer-<w> and
// inventory-<w> at the four widths, and sau/tuy-chinh-<w> at 360 and 1440, light theme, as the list agent of the
// company «[Sàn thử khuôn tạo mới]» holding the sample inventory (tests/db/can-mau.ts).
import { existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  expect,
  test,
  type Browser,
  type Page,
  type Request,
  type TestInfo,
} from "@playwright/test";
import pg from "pg";

import type { Role } from "../../src/generated/ontology";
import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { label } from "../../src/modules/company-config";
import { CELL_EDIT_COPY } from "../../src/modules/listings/ui/cell-edit-copy";

import { seedSampleInventory } from "../db/can-mau";
import {
  boxOf,
  copyOf,
  footLineProblems,
  oneRequestProblems,
  refusedUnderProblems,
} from "../e2e/khuon-do";
import { isPhone, regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";
import { openSheet } from "../../tools/e2e_templates/settle";
import { ROLES, shellReady, signInWithCode } from "./dang-nhap-vai";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const DB_PORT = process.env["DB_PORT"] ?? "5563";
const OWNER_URL = `postgres://postgres:local-only@127.0.0.1:${DB_PORT}/dang_nhap_e2e_${RUN}`;
const COMPANY = "[Sàn thử khuôn tạo mới]";
const IMPORT = label("ImportScreen");
const TEMPLATES = label("ImportTemplate");
/** Sample listing of unit 1202: open, without its legal status and occupant type (src/modules/listings/sample.ts). */
const INCOMPLETE = "4d415500-0001-4000-8000-000000000003";

async function owner<T>(text: string, values: unknown[] = []): Promise<T[]> {
  const db = new pg.Client({ connectionString: OWNER_URL });
  await db.connect();
  try {
    return (await db.query(text, values)).rows as T[];
  } finally {
    await db.end();
  }
}

const personOf = (role: Role, tag = "k") => ({
  name: `[Tên] ${tag.toUpperCase()}${ROLES.indexOf(role) + 1}`,
  email: `khuon-${tag}-${role.toLowerCase()}-${RUN}@example.test`,
});

/** A company with the sample inventory and one person per role; returns its id and how to find a sample listing. */
async function makeCompany(name: string, roles: readonly Role[], tag: string) {
  const id = (
    await owner<{ id: string }>("insert into companies (name) values ($1) returning id", [name])
  )[0]!.id;
  for (const role of roles) {
    const p = personOf(role, tag);
    const user = (
      await owner<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [p.email, p.name],
      )
    )[0]!.id;
    await owner(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [id, user, p.name, [role]],
    );
  }
  const seeded = await seedSampleInventory({ query: (t, v) => owner(t, v ?? []) }, id);
  return { id, ...seeded };
}

const stateOf = (role: Role) => join(tmpdir(), `onehub-e2e-db-khuon-${role}-${RUN}.json`);
async function as(browser: Browser, role: Role, info: TestInfo): Promise<Page> {
  const viewport = info.project.use.viewport ?? { width: 1440, height: 900 };
  const ctx = await browser.newContext({ storageState: stateOf(role), viewport });
  return ctx.newPage();
}

async function settle(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await shellReady(page);
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

async function picture(page: Page, file: string): Promise<void> {
  if (process.env["KHUON_ANH"] !== "1") return;
  const dir = join(process.cwd(), "_acceptance/khuon-tao-moi-va-luat-truong/evidence");
  mkdirSync(join(dir, "sau"), { recursive: true });
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForTimeout(300);
  await chupAnh(page, { path: join(dir, file) });
}

/** The links of the company layer's second column, in order, with whether each carries aria-current. */
const columnLinks = (page: Page) =>
  page
    .locator(
      '[data-slot="app-shell-second-column"] a, [data-mobile="true"] nav:has([data-slot="column-group-head"]) a',
    )
    .evaluateAll((els) =>
      els
        .filter((e) => e.getClientRects().length > 0)
        .map((e) => ({
          text: (e.textContent ?? "").trim(),
          href: e.getAttribute("href") ?? "",
          current: e.hasAttribute("aria-current"),
        })),
    );

/** What is wrong with the second column's «Nạp tệp» for a role that imports, or one that does not. */
function columnProblems(
  links: readonly { text: string; href: string; current: boolean }[],
  imports: boolean,
  role: Role,
): string[] {
  const at = links.findIndex((l) => l.href === "/nhap-tep");
  if (!imports) return at >= 0 ? [`${role} sees ${IMPORT} in the company layer`] : [];
  if (at < 0) return [`no ${IMPORT} in the company layer for ${role}`];
  return links[at]!.text === IMPORT && links[at + 1]?.text === TEMPLATES
    ? []
    : [`${IMPORT} not right above ${TEMPLATES}`];
}

test.describe.configure({ mode: "serial" });

test.describe("khuon tao moi", () => {
  test.beforeAll(async ({ browser }) => {
    if (existsSync(stateOf("CompanyAdmin"))) return;
    await makeCompany(COMPANY, ROLES, "k");
    for (const role of ROLES) {
      const context = await browser.newContext();
      const page = await context.newPage();
      await signInWithCode(page, personOf(role).email);
      await context.storageState({ path: stateOf(role) });
      await context.close();
    }
  });

  test(
    "Nạp tệp ở Tuỳ chỉnh: /nhap-tep lights the company layer and its link right above «Mẫu nhập»",
    { tag: "@cho" },
    async ({ browser }, info) => {
      test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
      for (const role of ["ListAgent", "TeamLead"] as const) {
        const page = await as(browser, role, info);
        await settle(page, "/nhap-tep");
        await expect(page.locator("h1").first()).toHaveText(IMPORT);
        if (isPhone(page)) await openSheet(page);
        const current = await page
          .locator("a[aria-current]:visible")
          .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
        expect(current, `${role}: the lit entries`).toContain("/settings");
        expect(current, `${role}: the lit link`).toContain("/nhap-tep");
        const links = await columnLinks(page);
        expect(columnProblems(links, true, role)).toEqual([]);
        expect(links.find((l) => l.href === "/nhap-tep")?.current).toBe(true);
        const rail = await page
          .locator(
            '[data-slot="sidebar"] [data-slot="sidebar-menu-button"][href^="/nhap-tep"]:not(nav:has([data-slot="column-group-head"]) *)',
          )
          .count();
        expect(rail, `${role}: rail entry to /nhap-tep`).toBe(0);
        await page.context().close();
      }
      for (const role of ["CompanyAdmin", "BuyerAgent"] as const) {
        const page = await as(browser, role, info);
        await settle(page, "/settings/labels");
        if (isPhone(page)) await openSheet(page);
        expect(columnProblems(await columnLinks(page), false, role)).toEqual([]);
        await page.goto("/nhap-tep");
        await expect(page.locator('[data-slot="page-state"][data-kind="forbidden"]')).toBeVisible();
        await page.context().close();
      }
    },
  );

  test("Nạp tệp ở Tuỳ chỉnh · chiều đỏ", ({ browserName }, info) => {
    void browserName;
    test.skip(info.project.name !== "1440", "once");
    const healthy = [
      { text: IMPORT, href: "/nhap-tep", current: false },
      { text: TEMPLATES, href: "/settings/templates", current: false },
    ];
    expect(columnProblems(healthy, true, "ListAgent")).toEqual([]);
    expect(columnProblems(healthy, false, "CompanyAdmin")).toEqual([
      "CompanyAdmin sees Nạp tệp in the company layer",
    ]);
    expect(columnProblems([healthy[1]!, healthy[0]!], true, "ListAgent")).toEqual([
      "Nạp tệp not right above Mẫu nhập",
    ]);
  });

  test(
    "pictures: the company layer and the inventory, as the list agent",
    { tag: "@cho" },
    async ({ browser }, info) => {
      test.skip(process.env["KHUON_ANH"] !== "1", "pictures on demand");
      const page = await as(browser, "ListAgent", info);
      await settle(page, "/settings/labels");
      if (isPhone(page)) await openSheet(page);
      await picture(page, `company-layer-${info.project.name}.png`);
      if (["360", "1440"].includes(info.project.name))
        await picture(page, `sau/tuy-chinh-${info.project.name}.png`);
      await settle(page, "/inventory");
      await regionReady(page);
      await picture(page, `inventory-${info.project.name}.png`);
      const rows = await owner<{ n: string }>(
        "select count(*) as n from listings l join companies c on c.id = l.company_id where c.name = $1",
        [COMPANY],
      );
      info.annotations.push({ type: "dataset", description: `${COMPANY}: ${rows[0]!.n} listings` });
      await page.context().close();
    },
  );
});

// ---- E6 · one «Lưu» on the server ------------------------------------------------------------------------------------

const panel = (page: Page) => page.locator('[data-slot="record-panel"]');
const foot = (page: Page) => page.locator('[data-slot="record-edit-foot"]');
const input = (page: Page, key: string) => page.locator(`#record-edit-${key}`);
const readValue = (page: Page, field: string) =>
  panel(page).locator(`[data-field="${field}"] dd`).first();

async function openRecord(page: Page, id: string): Promise<void> {
  await settle(page, `/inventory?record=${id}`);
  await regionReady(page);
  await expect(panel(page).locator('[data-slot="listing-record"]')).toBeVisible();
}

async function startEdit(page: Page): Promise<void> {
  await panel(page).locator('[data-slot="record-edit"]').click();
  await expect(foot(page)).toBeVisible();
}

const isPatch = (r: Request) => r.method() === "PATCH" && r.url().includes("/api/v1/listings/");

/**
 * «Lưu» after a price more than 20 percent away, then «Đổi giá» once: the record asks before it sends any part since row
 * gia-chua-ro-don-vi (AC-3, approved by the owner 2026-12-26). `sent` counts the requests so far.
 */
async function saveAsked(page: Page, sent: () => number): Promise<void> {
  const before = sent();
  await page.locator('[data-slot="record-edit-save"]').click();
  const ask = page.locator('[data-slot="record-price-ask"]');
  await expect(ask, "a big change of price was not asked about").toBeVisible();
  expect(sent(), "a part was sent before the answer").toBe(before);
  // Any sooner is still the press on «Lưu», which is no answer.
  await page.waitForTimeout(OWN_PRESS_MS + 50);
  await ask.getByRole("button", { name: CELL_EDIT_COPY.changePrice, exact: true }).click();
}

test.describe("một Lưu", () => {
  test("one PATCH with three parts; a reload reads them; «Hoàn tác» is one PATCH; a refused part and a cut request", async ({
    browser,
  }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "1440 and 360");
    const tag = `l${info.project.name}`;
    const company = await makeCompany(`[Sàn thử một Lưu ${info.project.name}]`, ["ListAgent"], tag);
    const id = company.idOf(INCOMPLETE);
    const context = await browser.newContext({ viewport: info.project.use.viewport });
    const page = await context.newPage();
    await signInWithCode(page, personOf("ListAgent", tag).email);
    const patches: Request[] = [];
    page.on("request", (r) => {
      if (isPatch(r)) patches.push(r);
    });

    await openRecord(page, id);
    const count = panel(page).locator('[data-slot="listing-completeness-count"]').first();
    const before = ((await count.textContent()) ?? "").trim();
    await startEdit(page);
    await input(page, "listPrice").fill("3,15 tỷ");
    await input(page, "bedroomsTotal").fill("3");
    await input(page, "legalStatus").fill("Sổ hồng [MAU]");
    await saveAsked(page, () => patches.length);
    await expect(foot(page)).toBeHidden();
    expect(
      oneRequestProblems(
        patches.map((r) => (r.postDataJSON() as { change: { field: string } }).change),
      ),
    ).toEqual([]);
    expect(patches[0]!.url()).toContain(`/api/v1/listings/${id}`);
    const sent = (patches[0]!.postDataJSON() as { change: Record<string, unknown> }).change;
    expect(Object.keys(sent).sort()).toEqual(["details", "field", "listPrice", "unitAttributes"]);
    const price = panel(page).locator('[data-slot="record-price"]');
    await expect(price).toHaveText("3,15 tỷ");
    await expect(readValue(page, "Unit.bedroomsTotal")).toHaveText(/^3(\D|$)/);
    await expect(readValue(page, "Listing.legalStatus")).toHaveText("Sổ hồng [MAU]");
    const row = isPhone(page)
      ? page.locator(`[data-slot="phone-card"][data-row-id="${id}"]`)
      : page.locator(`[id$="${id}-Listing_listPrice"]`).first();
    await expect(row).toContainText("3,15 tỷ");

    // A reload reads the database: the three values, and the completeness one part fuller.
    await openRecord(page, id);
    await expect(price).toHaveText("3,15 tỷ");
    await expect(readValue(page, "Unit.bedroomsTotal")).toHaveText(/^3(\D|$)/);
    await expect(readValue(page, "Listing.legalStatus")).toHaveText("Sổ hồng [MAU]");
    const [had, need] = before.split("/").map(Number);
    await expect(count).toHaveText(`${had! + 1}/${need}`);
    const saved = (
      await owner<{ list_price: string; legal_status: string }>(
        "select list_price::text, legal_status from listings where id = $1",
        [id],
      )
    )[0]!;
    expect(saved).toEqual({ list_price: "3150000000", legal_status: "Sổ hồng [MAU]" });

    // «Hoàn tác» of a second save: one PATCH, the three parts back.
    await startEdit(page);
    await input(page, "listPrice").fill("3,2 tỷ");
    await input(page, "bedroomsTotal").fill("4");
    await input(page, "legalStatus").fill("Sổ đỏ [MAU]");
    await page.locator('[data-slot="record-edit-save"]').click();
    await expect(price).toHaveText("3,2 tỷ");
    patches.length = 0;
    await page.locator("[data-sonner-toast]").getByRole("button", { name: "Hoàn tác" }).click();
    await expect(price).toHaveText("3,15 tỷ");
    await expect(readValue(page, "Unit.bedroomsTotal")).toHaveText(/^3(\D|$)/);
    await expect(readValue(page, "Listing.legalStatus")).toHaveText("Sổ hồng [MAU]");
    expect(
      oneRequestProblems(
        patches.map((r) => (r.postDataJSON() as { change: { field: string } }).change),
        "undo",
      ),
    ).toEqual([]);

    // The server refuses the attribute part: the error under that input, every input keeps its text, still editing.
    await page.route("**/api/v1/listings/**", (route) =>
      route.request().method() === "PATCH"
        ? route.fulfill({
            status: 400,
            json: {
              error: "invalid",
              why: { rule: "record", part: "unitAttributes", why: { rule: "attributes" } },
            },
          })
        : route.continue(),
    );
    await startEdit(page);
    await input(page, "listPrice").fill("3,3 tỷ");
    await input(page, "floor").fill("12");
    await input(page, "financing").fill("Vay 50% [MAU]");
    await page.locator('[data-slot="record-edit-save"]').click();
    const error = panel(page).locator('[data-field="Unit.floor"] [data-slot="record-field-error"]');
    await expect(error).toBeVisible();
    const errorBox = boxOf(await error.boundingBox());
    const floorBox = boxOf(await input(page, "floor").boundingBox())!;
    expect(refusedUnderProblems(errorBox, floorBox)).toEqual([]);
    const broken = copyOf(errorBox)!;
    broken.y += 200;
    expect(refusedUnderProblems(broken, floorBox)).toEqual(["attribute error not under its input"]);
    await expect(foot(page)).toBeVisible();
    await expect(input(page, "listPrice")).toHaveValue("3,3 tỷ");
    await expect(input(page, "floor")).toHaveValue("12");
    await expect(input(page, "financing")).toHaveValue("Vay 50% [MAU]");
    await page.unroute("**/api/v1/listings/**");

    // The request cut on its way: one line right above the foot's buttons, the text kept.
    await page.route("**/api/v1/listings/**", (route) =>
      route.request().method() === "PATCH" ? route.abort("internetdisconnected") : route.continue(),
    );
    await page.locator('[data-slot="record-edit-save"]').click();
    const line = page.locator('[data-slot="record-edit-error"]');
    await expect(line).toBeVisible();
    expect(
      footLineProblems(
        boxOf(await line.boundingBox()),
        boxOf(await page.locator('[data-slot="record-edit-cancel"]').boundingBox())!,
      ),
    ).toEqual([]);
    await expect(input(page, "listPrice")).toHaveValue("3,3 tỷ");
    await expect(input(page, "floor")).toHaveValue("12");
    await page.unroute("**/api/v1/listings/**");
    const after = (
      await owner<{ list_price: string }>("select list_price::text from listings where id = $1", [
        id,
      ])
    )[0]!;
    expect(after.list_price, "nothing written by the refused and the cut saves").toBe("3150000000");
    await context.close();
  });
});
