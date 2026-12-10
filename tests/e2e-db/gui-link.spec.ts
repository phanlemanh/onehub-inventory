// Row 16 (gui-link) in the browser on this lane's Postgres: Sent reads real share links within the reader's scope.
// Each test makes its own company from the sample with four «[Tên]» people, one per role, and writes its links through
// the real write door (POST /api/v1/share-links) under the sender's own session. Evals E4 («da gui theo vai») and E8
// («da gui doc that»). The inventory steps (Phase B): E1 «tao link» from the ticks to the rows written, E3 «can vua thoi
// san sang», E5 «bang hang theo vai», and the states of E7 the sample company cannot reach — «quá 30 căn», «đang tạo
// link», «tạo link lỗi» — under «trang thai · co so du lieu».
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { notSendableWhy } from "../../src/modules/sharing";
import { SAMPLE_SENDER_ID } from "../../src/modules/sharing/sample";
import { SEND_COPY } from "../../src/modules/sharing/ui/send-copy";
import { companyListingId, seedSampleInventory } from "../db/can-mau";
import {
  PICK_PREFIX,
  panelOf,
  seen,
  shownCodes,
  standInDevice,
  stripOf,
  tickOf,
  tickShown,
} from "../e2e/gui-link-chon";
import { dungYen } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady } from "../e2e/sua-trang";

import { signInWithCode } from "./dang-nhap-vai";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const DATA = sampleInventoryData();
/** Sample listings that may go in a link: offered and ready (the write door refuses the others). */
const SENDABLE = DATA.current.filter((l) => notSendableWhy(l) === null).map((l) => l.id);
/** Every made-up share link of the sample company starts with this; a real company must never show one (E8). */
const SAMPLE_PREFIX = SAMPLE_SENDER_ID.slice(0, 14);
const UNIT = label("Unit").toLocaleLowerCase("vi");

// ---- one company, one person per role -----------------------------------------------------------------------------

type People = Record<Role, { id: string; email: string; name: string }>;

async function world(info: TestInfo, tag: string) {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Sàn thử gửi link ${stamp}]`,
    ])
  ).rows[0]!.id;
  const people = {} as People;
  for (const role of ["BuyerAgent", "ListAgent", "TeamLead", "CompanyAdmin"] as const) {
    const email = `gl-${role.toLowerCase()}-${stamp}@example.test`;
    const name = `[Tên] ${role}`;
    const id = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, name],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [company, id, name, [role]],
    );
    people[role] = { id, email, name };
  }
  await seedSampleInventory(owner, company, {
    id: people.ListAgent.id,
    name: people.ListAgent.name,
  });
  const listing = (n: number) => companyListingId(company, SENDABLE[n]!);
  return { company, people, listing };
}

/** A browser page signed in as `email`, in its own context. */
async function signedIn(browser: Browser, info: TestInfo, email: string): Promise<Page> {
  const context = await browser.newContext({
    baseURL: info.project.use.baseURL!,
    viewport: info.project.use.viewport ?? { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  await signInWithCode(page, email);
  return page;
}

/** One send through the real write door, under the session of `page`. */
async function send(page: Page, listingIds: string[], recipientName: string): Promise<string> {
  const res = await page.request.post("/api/v1/share-links", {
    data: { listingIds, recipientName },
  });
  expect(res.status(), await res.text()).toBe(201);
  return ((await res.json()) as { id: string }).id;
}

// ---- the screen ---------------------------------------------------------------------------------------------------

async function openSent(page: Page): Promise<void> {
  await page.goto("/sent");
  await page.waitForLoadState("networkidle");
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
}

/** The ids of the links the region shows: the record openers of its table (Sent keeps the table on a phone too). */
async function shownLinks(page: Page): Promise<string[]> {
  await regionReady(page);
  return page
    .locator('[data-slot="data-region-body"] [data-record-open]')
    .evaluateAll((els) =>
      els.filter((e) => e.checkVisibility()).map((e) => e.getAttribute("data-record-open") ?? ""),
    );
}

/** What is wrong with what a real company's Sent shows; empty when it is only its own links. */
function realProblems(shown: readonly string[], written: readonly string[]): string[] {
  const problems: string[] = [];
  if (shown.some((id) => id.startsWith(SAMPLE_PREFIX)))
    problems.push("real company shows sample share links");
  if ([...shown].sort().join() !== [...written].sort().join())
    problems.push(`Sent shows ${shown.length} links, written ${written.length}`);
  return problems;
}

const AT = (sizes: string[]) => () =>
  test.skip(!sizes.includes(test.info().project.name), `measured at ${sizes.join(" and ")}`);

test.describe("gui-link · Sent on the database", () => {
  test("da gui doc that", async ({ browser }, info) => {
    AT(["360", "1440"])();
    test.setTimeout(120_000);
    const w = await world(info, "doc");
    const page = await signedIn(browser, info, w.people.BuyerAgent.email);

    // No link yet: the empty state says so and leads to Inventory, where units are picked.
    await openSent(page);
    const empty = page
      .locator('[data-slot="data-region"]:visible')
      .getByText("Bạn chưa gửi link nào cho khách");
    await expect(empty).toBeVisible();
    const start = page
      .locator('[data-slot="data-region"]:visible')
      // The store's Button drawn as a link keeps the button role (Base UI, nativeButton={false}); it goes by its href.
      .getByRole("button", { name: SEND_COPY.title(UNIT) });
    await expect(start).toHaveAttribute("href", "/inventory");

    // Two links through the write door: two rows, never opened, nothing from the sample company.
    const written = [
      await send(page, [w.listing(0), w.listing(1)], "[Tên] khách một"),
      await send(page, [w.listing(2)], "[Tên] khách hai"),
    ];
    await openSent(page);
    await expect.poll(() => shownLinks(page)).toHaveLength(2);
    expect(realProblems(await shownLinks(page), written)).toEqual([]);
    const opens = await page
      .locator('[data-slot="data-region-body"] tbody tr[data-row-id]')
      .evaluateAll(
        (rows, names) => {
          const heads = [
            ...document.querySelectorAll('[data-slot="data-region-body"] thead th'),
          ].map((th) => th.textContent?.trim() ?? "");
          const at = (name: string) => heads.indexOf(name);
          return rows.map((tr) => {
            const cells = [...tr.querySelectorAll("td")].map((td) => td.textContent?.trim() ?? "");
            return { opens: cells[at(names.opens)] ?? "?", last: cells[at(names.last)] ?? "?" };
          });
        },
        { opens: label("OpenCount"), last: label("LastOpenedAt") },
      );
    expect(opens).toEqual([
      { opens: "0", last: "—" },
      { opens: "0", last: "—" },
    ]);
    await page.context().close();
  });

  test("break: sample links on a real company are named", () => {
    AT(["1440"])();
    const sample = `${SAMPLE_PREFIX}0000-000000000001`;
    expect(realProblems([sample], [sample])).toEqual(["real company shows sample share links"]);
  });

  test("da gui theo vai", async ({ browser }, info) => {
    AT(["1440"])();
    test.setTimeout(180_000);
    const w = await world(info, "vai");
    const a = await signedIn(browser, info, w.people.BuyerAgent.email);
    const fromA = [
      await send(a, [w.listing(0)], "[Tên] khách của A"),
      await send(a, [w.listing(1), w.listing(2)], "[Tên] khách nữa của A"),
    ];
    const b = await signedIn(browser, info, w.people.ListAgent.email);
    const fromB = [await send(b, [w.listing(3)], "[Tên] khách của B")];

    // Own scope: each sender reads only their links; the team lead reads the company's.
    await openSent(a);
    await expect.poll(() => shownLinks(a)).toHaveLength(2);
    expect(realProblems(await shownLinks(a), fromA)).toEqual([]);
    await openSent(b);
    await expect.poll(() => shownLinks(b)).toHaveLength(1);
    expect(realProblems(await shownLinks(b), fromB)).toEqual([]);
    const lead = await signedIn(browser, info, w.people.TeamLead.email);
    await openSent(lead);
    await expect.poll(() => shownLinks(lead)).toHaveLength(3);
    expect(realProblems(await shownLinks(lead), [...fromA, ...fromB])).toEqual([]);

    // The company admin may not read share links: the page says «not allowed», with no grid.
    const admin = await signedIn(browser, info, w.people.CompanyAdmin.email);
    await openSent(admin);
    await expect(admin.locator('[data-slot="page-state"][data-kind="forbidden"]')).toBeVisible();
    await expect(admin.locator('[data-slot="data-region"]')).toHaveCount(0);
    for (const p of [a, b, lead, admin]) await p.context().close();
  });
});

// ---- Inventory: ticking units, writing the link (Phase B) ---------------------------------------------------------

const SENT = label("Sent");
const CHUP = process.env["GUI_LINK_CHUP"];
// 1024 too: the number column at the narrowest computer width (the owner looked at it there, 08/12).
const CHUP_AT = new Set(["360", "1024", "1440"]);
/** The sample ids of each unit code that names one sample listing only, among the listings that may go. */
const SENDABLE_BY_CODE = new Map<string, string>();
{
  const seenCodes = new Map<string, number>();
  for (const l of DATA.current)
    seenCodes.set(String(l.unitNumber), (seenCodes.get(String(l.unitNumber)) ?? 0) + 1);
  for (const l of DATA.current)
    if (notSendableWhy(l) === null && seenCodes.get(String(l.unitNumber)) === 1)
      SENDABLE_BY_CODE.set(String(l.unitNumber), l.id);
}

async function openInventory(page: Page): Promise<void> {
  await page.goto("/inventory");
  await pageReady(page);
  await regionReady(page);
}

/** `n` codes of units that may go, as Inventory shows them, each naming one listing. */
async function sendableShown(page: Page, n: number): Promise<string[]> {
  const codes = (await shownCodes(page)).filter((c) => SENDABLE_BY_CODE.has(c)).slice(0, n);
  expect(codes, `${n} units that may go are shown`).toHaveLength(n);
  return codes;
}

/** What is wrong with the rows one send wrote; empty when they are the ticked units, in the order ticked. */
async function writtenProblems(
  company: string,
  sender: string,
  listingIds: readonly string[],
): Promise<string[]> {
  const links = await owner.query<{ id: string; sender_id: string; open_count: number }>(
    "select id, sender_id, open_count from share_link where company_id = $1",
    [company],
  );
  if (links.rows.length !== 1) return [`${links.rows.length} share links written, not 1`];
  const link = links.rows[0]!;
  const problems: string[] = [];
  if (link.sender_id !== sender) problems.push("sender taken from the request body");
  if (link.open_count !== 0) problems.push("a new link was already opened");
  const rows = await owner.query<{ listing_id: string; position: number }>(
    "select listing_id, position from share_link_listing where share_link_id = $1 and company_id = $2 order by position",
    [link.id, company],
  );
  const stored = rows.rows.map((r) => r.listing_id);
  if (stored.length !== listingIds.length)
    problems.push(`${stored.length} listings stored, not ${listingIds.length}`);
  else if (stored.join() !== listingIds.join())
    problems.push("listings stored out of picked order");
  if (rows.rows.some((r, i) => r.position !== i)) problems.push("positions are not 0, 1, 2…");
  return problems;
}

async function seriousViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => v.id);
}

test.describe("gui-link · Inventory on the database", () => {
  test("tao link", async ({ browser }, info) => {
    AT(["360", "1440"])();
    test.setTimeout(180_000);
    const phone = info.project.name === "360";
    const w = await world(info, "tao");
    const page = await signedIn(browser, info, w.people.BuyerAgent.email);
    await standInDevice(page);
    await openInventory(page);

    // Three units ticked in the order 3, 1, 2 of the screen: the link keeps that order.
    const [c1, c2, c3] = (await sendableShown(page, 3)) as [string, string, string];
    const order = [c3, c1, c2];
    for (const code of order) await tickShown(page, code);
    await stripOf(page, phone)
      .getByRole("button", { name: SEND_COPY.sendToCustomer(3) })
      .click();
    const panel = panelOf(page);
    await expect(panel.locator('[data-slot="send-unit"]')).toHaveCount(3);
    const listed = await panel
      .locator('[data-slot="send-unit"]')
      .evaluateAll((els) => els.map((e) => e.textContent ?? ""));
    expect(listed.map((t, i) => t.includes(order[i]!))).toEqual([true, true, true]);

    await page.getByLabel(SEND_COPY.recipient).fill("[Tên]");
    await page.getByRole("button", { name: SEND_COPY.create }).click();
    const link = panel.locator('[data-slot="send-link"]');
    await expect(link).toHaveValue(/\/s\/[A-Za-z0-9_-]{22}$/);
    const url = await link.inputValue();
    await expect(page.getByRole("button", { name: SEND_COPY.send, exact: true })).toBeVisible();

    await page.getByRole("button", { name: SEND_COPY.send, exact: true }).click();
    await expect(panel).toHaveCount(0);
    await expect(page.getByText(SEND_COPY.sent(SENT, 3, UNIT, "[Tên]"))).toBeVisible();
    await expect(page.getByRole("button", { name: SEND_COPY.viewSent(SENT) })).toBeVisible();
    await expect(page.locator('[data-slot="send-strip"]')).toHaveCount(0);
    expect((await seen(page)).filter((x) => x.kind === "share").map((x) => x.url)).toEqual([url]);

    const ids = order.map((c) => companyListingId(w.company, SENDABLE_BY_CODE.get(c)!));
    expect(await writtenProblems(w.company, w.people.BuyerAgent.id, ids)).toEqual([]);
    const list = await page.request.get("/api/v1/share-links");
    expect(list.status()).toBe(200);
    const body = (await list.json()) as {
      links: { listingCount: number }[];
      includes: Record<string, string[]>;
    };
    expect(body.links.map((x) => x.listingCount)).toEqual([3]);
    expect(Object.values(body.includes)).toEqual([ids]);

    await openSent(page);
    await expect.poll(() => shownLinks(page)).toHaveLength(1);
    const first = page.locator('[data-slot="data-region-body"] tbody tr[data-row-id]').first();
    await expect(first).toContainText("[Tên]");
    await expect(first).toContainText("3");
    await page.context().close();
  });

  test("can vua thoi san sang", async ({ browser }, info) => {
    AT(["1440"])();
    test.setTimeout(120_000);
    const w = await world(info, "san-sang");
    const page = await signedIn(browser, info, w.people.BuyerAgent.email);
    await openInventory(page);
    const [keep, drop] = (await sendableShown(page, 2)) as [string, string];
    await tickOf(page, keep).click();
    await tickOf(page, drop).click();
    await stripOf(page, false)
      .getByRole("button", { name: SEND_COPY.sendToCustomer(2) })
      .click();
    const panel = panelOf(page);
    await expect(panel.locator('[data-slot="send-unit"]')).toHaveCount(2);

    // The unit stops being ready while the panel is open: its price is taken away behind the screen.
    await owner.query("update listings set list_price = null where id = $1 and company_id = $2", [
      companyListingId(w.company, SENDABLE_BY_CODE.get(drop)!),
      w.company,
    ]);
    await page.getByRole("button", { name: SEND_COPY.create }).click();
    await expect(panel.locator('[data-slot="send-refused"]')).toContainText(drop);
    await expect(panel.locator('[data-slot="send-unit"]')).toHaveCount(1);
    await expect(panel.locator('[data-slot="send-unit"]')).toContainText(keep);
    await expect(tickOf(page, drop)).toHaveAttribute("aria-checked", "false");
    await expect(tickOf(page, keep)).toHaveAttribute("aria-checked", "true");
    await page.context().close();
  });

  test("bang hang theo vai", async ({ browser }, info) => {
    AT(["1440"])();
    test.setTimeout(120_000);
    const w = await world(info, "vai-bang");
    const admin = await signedIn(browser, info, w.people.CompanyAdmin.email);
    await openInventory(admin);
    expect(await shownCodes(admin)).toEqual([]);
    await expect(admin.locator('[data-slot="row-tick-all"]')).toHaveCount(0);
    await expect(admin.locator('[data-slot="send-strip"]')).toHaveCount(0);
    const agent = await signedIn(browser, info, w.people.BuyerAgent.email);
    await openInventory(agent);
    expect((await shownCodes(agent)).length).toBeGreaterThan(0);
    for (const p of [admin, agent]) await p.context().close();
  });

  test("trang thai · co so du lieu", { tag: "@cho" }, async ({ browser }, info) => {
    test.setTimeout(300_000);
    const size = info.project.name;
    const phone = Number(size) < 768;
    const w = await world(info, "trang-thai");
    // More than 30 units of this company may go, so 31 can be ticked (the sample has 16). A unit keeps one open listing
    // (listing_units_one_open): per unit, the listing already open, or else the first, is put on sale.
    const { rowCount } = await owner.query(
      `update listings set standard_status = 'Active', withdrawn_reason = null, close_price = null, close_date = null,
         list_price = coalesce(list_price, 2000000000), legal_status = coalesce(legal_status, 'Sổ hồng'),
         occupant_type = coalesce(occupant_type, 'Vacant')
       where company_id = $1 and id in (
         select l.id from listings l left join listing_units u on u.listing_id = l.id
           where l.company_id = $1 and u.listing_id is null
         union all
         (select distinct on (u.upi) u.listing_id from listing_units u
           where u.company_id = $1 order by u.upi, u.open desc, u.listing_id)
       )`,
      [w.company],
    );
    expect(rowCount, "units that may go on this company").toBeGreaterThan(30);
    const page = await signedIn(browser, info, w.people.BuyerAgent.email);
    const found: Record<string, string[]> = {};
    // Each state is measured at rest: its entrances finished (a toast fades in), the pointer off the button just
    // pressed (a button drawn where it was shows its hover colour) — except the hover state itself.
    const at = async (id: string, colorScheme: string) => {
      if (id !== "inventory-hover") await page.mouse.move(0, 0);
      await dungYen(page);
      const ids = await seriousViolations(page);
      if (ids.length > 0) found[`${id} ${colorScheme}`] = ids;
      if (CHUP && CHUP_AT.has(size) && colorScheme === "light")
        await chupAnh(page, { path: join(CHUP, `e7-${id}-${size}.png`), fullPage: false });
    };
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await openInventory(page);

      // ST-inv-limit: 31 units that may go are ticked; the button says it is unavailable and the strip says why.
      // The first box not ticked on the page, found afresh each time: codes repeat across buildings, and the grid drops
      // rows that scroll far away.
      const strip = stripOf(page, phone);
      const send = strip.getByRole("button", { name: SEND_COPY.sendToCustomer(31) });
      const nextBox = page
        .getByRole("checkbox", { name: new RegExp(`^${PICK_PREFIX}`), checked: false })
        .filter({ visible: true })
        .first();
      for (let i = 0; i < 90 && (await send.count()) === 0; i++) await nextBox.click();
      await expect(send).toBeDisabled();
      // It looks unavailable as the store's disabled buttons do.
      await expect(send).toHaveCSS("opacity", "0.5");
      await expect(strip.locator('[data-slot="send-strip-limit"]')).toHaveText(
        SEND_COPY.limit(30, 1, UNIT),
      );
      // A press on it does nothing (forced: Playwright waits for a disabled button to be enabled).
      await send.click({ force: true });
      await expect(panelOf(page)).toHaveCount(0);
      await at("inventory-limit", colorScheme);

      // Back to two units; the panel opens.
      await strip.getByRole("button", { name: SEND_COPY.clear }).click();
      const [a, b] = (await sendableShown(page, 2)) as [string, string];
      await tickOf(page, a).click();
      await tickOf(page, b).click();
      await stripOf(page, phone)
        .getByRole("button", { name: SEND_COPY.sendToCustomer(2) })
        .click();
      const panel = panelOf(page);
      await expect(panel.locator('[data-slot="send-unit"]')).toHaveCount(2);

      // ST-send-creating: the server has not answered yet; «Đang tạo link…», the choice locked.
      let release: () => void = () => {};
      const held = new Promise<void>((r) => (release = r));
      await page.route("**/api/v1/share-links", async (route) => {
        if (route.request().method() !== "POST") return route.continue();
        await held;
        await route.fulfill({ status: 500, body: "{}" });
      });
      await page.getByRole("button", { name: SEND_COPY.create }).click();
      // The main button sits in the panel's footer, outside its body.
      await expect(page.getByRole("button", { name: SEND_COPY.creating })).toBeVisible();
      await at("send-creating", colorScheme);

      // ST-send-create-error: the server failed; the sentence above the main button, the choice kept.
      release();
      await expect(panel.locator('[data-slot="send-notice"]')).toHaveText(SEND_COPY.createError);
      await expect(panel.locator('[data-slot="send-unit"]')).toHaveCount(2);
      await expect(page.getByRole("button", { name: SEND_COPY.create })).toBeVisible();
      await at("send-create-error", colorScheme);
      await page.unroute("**/api/v1/share-links");
    }
    expect(found).toEqual({});
    await page.context().close();
  });
});
