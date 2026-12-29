// Row 13 (so-chu-nha, _acceptance/so-chu-nha/evals.yaml), signed in, on the lane's Postgres: the owner part of the unit
// record with real sessions and the real door of /api/v1. Recording and «Hoàn tác» (E1), a number another agent already
// recorded (E2), revealing leaves one mark (E4), who sees the part among five people (E5), removing keeps the contact
// (E6). The same part without a server is tests/e2e/so-chu-nha.spec.ts. Test data only: «[Tên]» and 0900 000 0xx.
import { existsSync, readFileSync } from "node:fs";

import { expect, test, type Page, type Request, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { label } from "../../src/modules/company-config";
import { OWNER_COPY as C } from "../../src/modules/contacts/ui/owner-copy";
import { companyListingId, seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { pageReady, themKieu } from "../e2e/sua-trang";
import { shellReady } from "./dang-nhap-vai";
import { pressAnswer } from "../e2e/dung-yen";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const W = {
  title: label("OwnersOfListing"),
  add: label("AddListingOwner"),
  reveal: label("RevealOwnerPhone"),
  remove: label("RemoveListingOwner"),
  name: label("OwnerName"),
  phone: label("OwnerPhone"),
  seller: label("Seller"),
  unit: label("Unit"),
};
const NAME = "[Tên] Chủ 01";
const DIGITS = "0900000012";

const DATA = sampleInventoryData();
/** A sample listing the sample gives «the person viewing»: in each world, P keeps it. */
const X = DATA.current.find((l) => DATA.keepers[l.id]?.kind === "viewer")!;
/** Another sample listing: in each world, Q keeps it. */
const Y = DATA.current.find((l) => l.id !== X.id && DATA.keepers[l.id]?.kind !== "viewer")!;

type Who = "P" | "Q" | "TL" | "BA" | "CA";
const ROLES: Record<Who, string> = {
  P: "ListAgent",
  Q: "ListAgent",
  TL: "TeamLead",
  BA: "BuyerAgent",
  CA: "CompanyAdmin",
};

interface World {
  company: { id: string; name: string };
  people: Record<Who, { id: string; email: string }>;
  x: string;
  y: string;
}

/** A company with the sample inventory and five people; P keeps X, Q keeps Y. */
async function world(info: TestInfo, tag: string): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const name = `[MAU chủ nhà ${stamp}]`;
  const companyId = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      name,
    ])
  ).rows[0]!.id;
  const people = {} as World["people"];
  for (const who of Object.keys(ROLES) as Who[]) {
    const email = `scn-${who.toLowerCase()}-${stamp}@example.test`;
    const id = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, `[Tên] ${who}`],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [companyId, id, `[Tên] ${who}`, [ROLES[who]]],
    );
    people[who] = { id, email };
  }
  await seedSampleInventory(owner, companyId, { id: people.P.id, name: "[Tên] P" });
  const x = companyListingId(companyId, X.id);
  const y = companyListingId(companyId, Y.id);
  await owner.query(
    "update listings set list_agent_user_id = $2, list_agent_full_name = '[Tên] Q' where id = $1",
    [y, people.Q.id],
  );
  return { company: { id: companyId, name }, people, x, y };
}

/** One owner of `listing`, written straight into the tables, as P recorded it. */
async function seedOwner(w: World, listing: string): Promise<{ contact: string; link: string }> {
  const contact = crypto.randomUUID();
  const link = crypto.randomUUID();
  await owner.query(
    `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by)
     values ($1, $2, $3, '{Seller}', $4, $4, $5)`,
    [contact, w.company.id, NAME, DIGITS, w.people.P.id],
  );
  await owner.query(
    `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
     values ($1, $2, $3, $4, 'Seller', $5)`,
    [link, w.company.id, contact, listing, w.people.P.id],
  );
  return { contact, link };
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

async function signIn(page: Page, w: World, who: Who): Promise<void> {
  const email = w.people[who].email;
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
  await shellReady(page);
}

async function openRecord(page: Page, listing: string): Promise<void> {
  await page.goto(`/inventory?record=${listing}`);
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
  await expect(page.locator('[data-slot="listing-record"]')).toBeVisible();
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

const part = (page: Page) => page.locator('[data-slot="record-owner"]');
const lines = (page: Page) => part(page).locator('[data-slot="owner-line"]');
const head = (page: Page) => part(page).locator('[data-slot="record-section-header"]');
const compact = (text: string) => text.replace(/[\s.\-\u00a0]/g, "").replace(/\+84/g, "0");

/** Every write the page sends to the owners commands, as «METHOD path». */
function ownerWrites(page: Page): string[] {
  const seen: string[] = [];
  page.on("request", (r: Request) => {
    const url = new URL(r.url());
    if (r.method() !== "GET" && /\/api\/v1\/listings\/[^/]+\/owners/.test(url.pathname))
      seen.push(`${r.method()} ${url.pathname}`);
  });
  return seen;
}

async function record(page: Page, name: string, phone: string): Promise<void> {
  await head(page).getByRole("button", { name: W.add }).click();
  await page.getByLabel(W.name, { exact: true }).fill(name);
  await page.getByLabel(W.phone, { exact: true }).fill(phone);
  await head(page).getByRole("button", { name: C.save }).click();
}

const ONE_WIDTH = "1440";

test.describe("so-chu-nha (Postgres của dãy)", () => {
  test.beforeEach(() => {
    test.skip(
      test.info().project.name !== ONE_WIDTH,
      "real sessions at 1440; the four widths are the sample page's",
    );
  });

  test("ghi chủ nhà: one POST, the masked line, «Hoàn tác» marks the link removed and keeps the contact", async ({
    page,
  }, info) => {
    const w = await world(info, "ghi");
    await signIn(page, w, "P");
    await openRecord(page, w.x);
    const sent = ownerWrites(page);
    await record(page, NAME, "0900 000 012");
    const line = lines(page).filter({ hasText: NAME });
    await expect(line).toContainText(W.seller);
    await expect(line.locator('[data-slot="owner-phone"]')).toContainText("012");
    expect(compact((await part(page).textContent()) ?? "")).not.toContain(DIGITS);
    expect(sent).toEqual([`POST /api/v1/listings/${w.x}/owners`]);
    await expect(head(page).getByRole("button", { name: W.add })).toBeFocused();
    await page.getByRole("button", { name: FRAME_COPY.undo }).click();
    await expect(lines(page)).toHaveCount(0);
    const rows = (
      await owner.query<{ removed: boolean; contact: string }>(
        "select removed_at is not null as removed, contact_id as contact from listing_owners where listing_id = $1",
        [w.x],
      )
    ).rows;
    expect(
      rows.map((r) => r.removed),
      "dòng nối mang removed_at",
    ).toEqual([true]);
    const kept = await owner.query("select 1 from contacts where id = $1", [rows[0]!.contact]);
    expect(kept.rowCount, "liên hệ còn nguyên").toBe(1);
  });

  test("số đã có: Q records the number P recorded, written another way, and the one contact is linked", async ({
    page,
  }, info) => {
    const w = await world(info, "co");
    const { contact } = await seedOwner(w, w.x);
    await signIn(page, w, "Q");
    await openRecord(page, w.y);
    await record(page, "[Tên] Chủ khác", "+84 900 000 012");
    await expect(page.getByText(C.linkedExisting(NAME, W.unit))).toBeVisible();
    await expect(lines(page).filter({ hasText: NAME })).toHaveCount(1);
    const links = await owner.query<{ contact: string }>(
      "select contact_id as contact from listing_owners where listing_id = $1 and removed_at is null",
      [w.y],
    );
    expect(links.rows.map((r) => r.contact)).toEqual([contact]);
    const count = await owner.query("select 1 from contacts where company_id = $1", [w.company.id]);
    expect(count.rowCount, "một số một liên hệ").toBe(1);
  });

  test("mở số: nothing carries the number before «Hiện số»; one reveal, one mark, a call link", async ({
    page,
  }, info) => {
    const w = await world(info, "mo");
    const { contact } = await seedOwner(w, w.x);
    await signIn(page, w, "P");
    const bodies: string[] = [];
    page.on("response", async (r) => {
      if (/\/owners/.test(r.url())) bodies.push(await r.text().catch(() => ""));
    });
    await openRecord(page, w.x);
    await expect(lines(page)).toHaveCount(1);
    // Positive control of the scan: the number written three ways is caught.
    for (const v of ["0900 000 012", "+84 900 000 012", "0900.000.012"])
      expect(compact(v)).toContain(DIGITS);
    expect(compact((await page.locator("body").textContent()) ?? "")).not.toContain(DIGITS);
    expect(bodies.length, "đã đọc danh sách chủ nhà").toBeGreaterThan(0);
    for (const b of bodies) expect(compact(b)).not.toContain(DIGITS);
    const sent = ownerWrites(page);
    await part(page)
      .getByRole("button", { name: C.moreOn(NAME) })
      .click();
    await page.getByRole("menuitem", { name: W.reveal }).click();
    const link = lines(page).first().locator('a[href^="tel:"]');
    await expect(link).toHaveAttribute("href", `tel:${DIGITS}`);
    expect(sent).toEqual([
      expect.stringMatching(new RegExp(`^POST /api/v1/listings/${w.x}/owners/.+/reveal$`)),
    ]);
    const marks = await owner.query<{ user_id: string; contact_id: string }>(
      "select user_id, contact_id from owner_phone_reveals where listing_id = $1",
      [w.x],
    );
    expect(marks.rows).toEqual([{ user_id: w.people.P.id, contact_id: contact }]);
    const kept = await page.evaluate(() => [
      location.href,
      JSON.stringify({ ...localStorage }),
      JSON.stringify({ ...sessionStorage }),
    ]);
    for (const k of kept) expect(compact(k)).not.toContain(DIGITS);
    await openRecord(page, w.x);
    await expect(lines(page).first().locator('a[href^="tel:"]')).toHaveCount(0);
  });

  test("ai thấy số: P and the team lead see the part with «Ghi chủ nhà»; Q, the buyer agent and the admin do not", async ({
    page,
  }, info) => {
    test.setTimeout(240_000);
    const w = await world(info, "ai");
    await seedOwner(w, w.x);
    for (const who of ["P", "TL"] as const) {
      await signIn(page, w, who);
      await openRecord(page, w.x);
      await expect(part(page), who).toBeVisible();
      await expect(head(page).getByRole("button", { name: W.add }), who).toBeVisible();
      await expect(lines(page), who).toHaveCount(1);
    }
    for (const who of ["Q", "BA", "CA"] as const) {
      await signIn(page, w, who);
      await openRecord(page, w.x);
      // The record's other parts have drawn, so an absent part is absent, not late.
      await expect(page.locator('[data-slot="listings-of-unit"]'), who).toBeVisible();
      await expect(part(page), who).toHaveCount(0);
      await expect(
        page
          .locator('[data-slot="listing-record"]')
          .getByRole("heading", { name: W.title, exact: true }),
        who,
      ).toHaveCount(0);
    }
  });

  test("gỡ khỏi căn: the shared confirmation, one DELETE, the link marked removed by P, the contact kept", async ({
    page,
  }, info) => {
    const w = await world(info, "go");
    const { contact, link } = await seedOwner(w, w.x);
    await signIn(page, w, "P");
    await openRecord(page, w.x);
    const sent = ownerWrites(page);
    await part(page)
      .getByRole("button", { name: C.moreOn(NAME) })
      .click();
    await page.getByRole("menuitem", { name: W.remove }).click();
    const dialog = page.locator('[data-slot="confirm-change"]');
    await expect(dialog.locator('[data-part="what"]')).toHaveText(C.removeWhat(NAME, W.unit));
    await pressAnswer(dialog.getByRole("button", { name: W.remove }));
    await expect(lines(page)).toHaveCount(0);
    expect(sent).toEqual([`DELETE /api/v1/listings/${w.x}/owners/${link}`]);
    const row = (
      await owner.query<{ removed: boolean; removed_by: string }>(
        "select removed_at is not null as removed, removed_by from listing_owners where id = $1",
        [link],
      )
    ).rows[0]!;
    expect(row).toEqual({ removed: true, removed_by: w.people.P.id });
    const kept = await owner.query("select 1 from contacts where id = $1", [contact]);
    expect(kept.rowCount, "liên hệ còn nguyên").toBe(1);
  });

  // The reload after a write (review finding of round 2, AC-1 and AC-6): an agent who keeps the listing sees the part
  // stay put while its list reads again, so focus and the confirmation of a removal live through it. The list answers
  // late on purpose; a watcher in the page notes any moment the part leaves the page.
  test("ghi chủ nhà và gỡ khỏi căn khi tải lại chậm: P keeps the part, focus and the confirmation through the reload", async ({
    page,
  }, info) => {
    const w = await world(info, "tai-lai");
    await seedOwner(w, w.x);
    await signIn(page, w, "P");
    await openRecord(page, w.x);
    await expect(lines(page)).toHaveCount(1);
    await page.route(/\/api\/v1\/listings\/[^/]+\/owners$/, async (route) => {
      if (route.request().method() !== "GET") return route.fallback();
      await new Promise((r) => setTimeout(r, 1500));
      return route.fallback();
    });
    await page.evaluate(() => {
      const mark = window as unknown as { ownerGone: boolean };
      mark.ownerGone = false;
      new MutationObserver(() => {
        if (!document.querySelector('[data-slot="record-owner"]')) mark.ownerGone = true;
      }).observe(document.body, { childList: true, subtree: true });
    });
    const gone = () => page.evaluate(() => (window as unknown as { ownerGone: boolean }).ownerGone);

    await record(page, "[Tên] Chủ 02", "0900 000 022");
    await expect(lines(page)).toHaveCount(2);
    expect(await gone(), "the part stayed on the page through the reload after a save").toBe(false);
    await expect(head(page).getByRole("button", { name: W.add })).toBeFocused();

    await part(page)
      .getByRole("button", { name: C.moreOn(NAME) })
      .click();
    await page.getByRole("menuitem", { name: W.remove }).click();
    const dialog = page.locator('[data-slot="confirm-change"]');
    await pressAnswer(dialog.getByRole("button", { name: W.remove }));
    await expect(lines(page)).toHaveCount(1);
    expect(await gone(), "the part stayed on the page through the reload after a removal").toBe(
      false,
    );
    await expect
      .poll(() =>
        page.evaluate(() => {
          const at = document.activeElement;
          return Boolean(at && at !== document.body && at.closest('[data-slot="record-owner"]'));
        }),
      )
      .toBe(true);
  });
});
