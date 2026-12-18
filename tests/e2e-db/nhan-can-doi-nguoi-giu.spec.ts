// decision:test-screen-sizes
// Row 18d (nhan-can-va-doi-nguoi-giu), the browser half of its evals on this lane's Postgres
// (_acceptance/nhan-can-va-doi-nguoi-giu/evals.yaml; each case's name is the grep of rang/chay.sh). Each case builds its
// own company with the owner connection: six people (P, Q list agents, R a list agent locked, K a buyer agent, T the
// team lead, S the company admin) and the sample inventory, P keeping the units the sample gives «the person viewing».
//   nhan-can-tren-man (E2) — four widths: K, T, S first see the quiet line and no button on X; P presses the claim
//     button once, no confirming box, the notice names the unit, the foot turns to the keeper's call button, after a
//     reload too; Q then sees the ask button with P's name.
//   nhan-can-tre (E4) — P and Q on X side by side; P presses first; Q presses after and hears who took it.
//   doi-nguoi-giu-tren-man (E6) — four widths: the «…» item stands right before the removal; the box lists the working
//     list agents written before, P marked, and nobody; Esc sends nothing and gives the focus back; one PATCH from P.
//   doi-nguoi-giu-tu-choi (E6) — 1440 and 360: Q locked, Q no longer a list agent, Y sold, Y removed, each between
//     opening the box and pressing; the sentence of each, nothing changed, the box still open.
//   het-dau-chu (E6) — every list agent locked: the box holds nobody only and says so.
//   doi-nguoi-giu-xung-dot (E6) — two pages of T; the second changes first; the first hears it in the box.
//   nut-theo-vai (E9) — 1440 and 360: who sees the claim button and the «…» item on X, Y, Z; R cannot sign in.
//   lich-su-tren-man (E10) — X's history reads the claim, «Bạn» for P and the role for another person, no name.
// The same screens without a server, at four widths, light and dark, with axe: tests/e2e/nhan-can-doi-nguoi-giu.spec.ts.
// Test data only: «[Tên]» and …@example.test.
import { existsSync, readFileSync } from "node:fs";

import { type Browser, type Locator, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { ASK_COPY } from "../../src/modules/listings/ui/ask-copy";
import { HISTORY_COPY } from "../../src/modules/listings/ui/history-copy";
import { KEEPER_COPY } from "../../src/modules/listings/ui/record-parts/keeper-copy";
import { RECORD_COPY } from "../../src/modules/listings/ui/record-copy";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { companyListingId, sampleKeepers, seedSampleInventory } from "../db/can-mau";
import { dungYen } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { pageReady, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const W = {
  unit: label("Unit"),
  listAgent: label("ListAgent"),
  ask: label("AskListAgent"),
  call: label("RecordOwnerCall"),
  removeListing: label("RemoveListing"),
};

const DATA = sampleInventoryData();
const sampleListing = (n: number) => {
  const id = `4d415500-0001-4000-8000-${n.toString(16).padStart(12, "0")}`;
  const l = DATA.current.find((x) => x.id === id)!;
  return { sample: id, unit: l.unitNumber!, status: l.standardStatus };
};
/** X: on offer (Active), nobody keeps it. Y: on offer, P keeps it (the sample's «person viewing»). Z: sold (Closed). */
const X = sampleListing(0x05);
const Y = sampleListing(0x0b);
const Z = sampleListing(0x09);
type UnitKey = "X" | "Y" | "Z";

type Who = "P" | "Q" | "R" | "K" | "T" | "S";
const PEOPLE: Record<Who, { role: Role; name: string }> = {
  P: { role: "ListAgent", name: "[Tên] P" },
  Q: { role: "ListAgent", name: "[Tên] Q" },
  R: { role: "ListAgent", name: "[Tên] R" },
  K: { role: "BuyerAgent", name: "[Tên] K" },
  T: { role: "TeamLead", name: "[Tên] T" },
  S: { role: "CompanyAdmin", name: "[Tên] S" },
};

interface World {
  company: string;
  people: Record<Who, { id: string; email: string }>;
  x: string;
  y: string;
  z: string;
  /** The sample's own keepers («[Tên] 0x»), list agents of the company who never sign in. */
  sampleAgents: string[];
}

/** One company: the six people, R locked by S, the sample inventory with P keeping «the person viewing»'s units and Z. */
async function world(info: TestInfo, tag: string): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[MAU giữ ${stamp}]`,
    ])
  ).rows[0]!.id;
  const people = {} as World["people"];
  for (const who of Object.keys(PEOPLE) as Who[]) {
    const email = `ng-${who.toLowerCase()}-${stamp}@example.test`;
    const id = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, PEOPLE[who].name],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [company, id, PEOPLE[who].name, [PEOPLE[who].role]],
    );
    people[who] = { id, email };
  }
  await owner.query(
    "update company_members set locked_at = now(), locked_by = $2 where company_id = $1 and user_id = $3",
    [company, people.S.id, people.R.id],
  );
  await seedSampleInventory(owner, company, { id: people.P.id, name: PEOPLE.P.name });
  const [x, y, z] = [X, Y, Z].map((s) => companyListingId(company, s.sample)) as [
    string,
    string,
    string,
  ];
  await owner.query(
    "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where id = $1",
    [z, people.P.id, PEOPLE.P.name],
  );
  return { company, people, x, y, z, sampleAgents: sampleKeepers(company).map((k) => k.name) };
}

async function signIn(page: Page, w: World, who: Who): Promise<void> {
  await page.context().clearCookies();
  await signInWithCode(page, w.people[who].email);
}

/** A page of its own for one person: a second browser context, so two sessions run side by side. */
async function personPage(browser: Browser, w: World, who: Who, info: TestInfo): Promise<Page> {
  const context = await browser.newContext({
    baseURL: info.project.use.baseURL!,
    viewport: info.project.use.viewport!,
  });
  const page = await context.newPage();
  await signIn(page, w, who);
  return page;
}

async function openRecord(page: Page, listing: string): Promise<void> {
  await page.goto(`/inventory?record=${listing}`);
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
  await expect(page.locator('[data-slot="listing-record"]')).toBeVisible();
  // The record's other parts have drawn, so a missing button is missing, not late.
  await expect(page.locator('[data-slot="listings-of-unit"]').first()).toBeVisible();
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

const visibleSlot = (page: Page, sel: string) => page.locator(sel).filter({ visible: true });
const claimButton = (page: Page) => visibleSlot(page, '[data-slot="claim-listing"]');
const askButton = (page: Page) => visibleSlot(page, '[data-slot="ask-list-agent"]');
const quietLine = (page: Page) => visibleSlot(page, '[data-slot="ask-locked-reason"]');
const callButton = (page: Page) => visibleSlot(page, '[data-slot="record-call-open"]');
const notice = (page: Page, text: string) =>
  page.locator("[data-sonner-toast]").filter({ hasText: text });
const box = (page: Page) => page.locator('[data-slot="keeper-change"]');
const chooser = (page: Page) => box(page).locator("#keeper-change-agent");
const submitOf = (page: Page) => box(page).locator('button[type="submit"]');
const recordMore = (page: Page, unit: string) =>
  page
    .locator('[data-slot="record-more"]')
    .getByRole("button", { name: RECORD_COPY.moreOn(W.unit, unit) });

/** Every write the page sends to a keeper door, as «METHOD path» with its body. */
function keeperWrites(page: Page): { what: string; body: unknown }[] {
  const seen: { what: string; body: unknown }[] = [];
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (
      r.method() !== "GET" &&
      /^\/api\/v1\/listings\/[^/]+\/(claim|list-agent)$/.test(url.pathname)
    )
      seen.push({
        what: `${r.method()} ${url.pathname}`,
        body: r.postData() ? (r.postDataJSON() as unknown) : null,
      });
  });
  return seen;
}

const keeperOf = async (id: string) =>
  (
    await owner.query<{ keeper: string | null; name: string | null }>(
      "select list_agent_user_id as keeper, list_agent_full_name as name from listings where id = $1",
      [id],
    )
  ).rows[0]!;

/** A digest of every listing of the company as the owner sees it: what a refused write may not change. */
async function digest(company: string): Promise<string> {
  const r = await owner.query<{ d: string }>(
    `select md5(coalesce(string_agg(row_to_json(t)::text, ',' order by id), '')) as d from listings t
      where company_id = $1`,
    [company],
  );
  return r.rows[0]!.d;
}

/** The texts of the items of the record head's «…», or none when the record has no «…» for this person. */
async function recordItems(page: Page, unit: string): Promise<string[]> {
  const more = recordMore(page, unit);
  if ((await more.count()) === 0) return [];
  await more.click();
  await expect(page.getByRole("menu")).toBeVisible();
  await expect(page.getByRole("menuitem").first()).toBeVisible();
  const texts = (await page.getByRole("menuitem").allTextContents()).map((t) => t.trim());
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  return texts;
}

/** Opens the change box from the record head's «…» and waits for its choices. */
async function openBox(page: Page, unit: string): Promise<void> {
  await recordMore(page, unit).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.getByRole("menuitem", { name: KEEPER_COPY.changeItem(), exact: true }).click();
  await expect(box(page)).toBeVisible();
  await expect(chooser(page)).toBeVisible();
  await dungYen(page);
}

/** The names the chooser offers, in its order; the list closes again. */
async function options(page: Page): Promise<string[]> {
  await chooser(page).click();
  const list = page.getByRole("option");
  await expect(list.first()).toBeVisible();
  const names = (await list.allInnerTexts()).map((t) => t.trim());
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
  await expect(box(page)).toBeVisible();
  return names;
}

async function choose(page: Page, name: string): Promise<void> {
  await chooser(page).click();
  await page.getByRole("option", { name, exact: true }).click();
  await expect(page.getByRole("option")).toHaveCount(0);
}

const marked = (name: string) => `${name} (${KEEPER_COPY.keepingNow()})`;
const two = (info: TestInfo) => ["1440", "360"].includes(info.project.name);

// ---- E2 · nhan-can-tren-man ---------------------------------------------------------------------------------------

test("nhan-can-tren-man: control first (K, T, S see the quiet line and no button), then P presses once, no box; after a reload the foot is the keeper's; Q sees the ask button with P's name", async ({
  page,
}, info) => {
  test.setTimeout(300_000);
  const w = await world(info, "nhan");
  // Control, before any claim: the other roles see the quiet line of an unkept unit and no button.
  for (const who of ["K", "T", "S"] as const) {
    await signIn(page, w, who);
    await openRecord(page, w.x);
    await expect(quietLine(page), `đối chứng ${who}: dòng chữ nhạt`).toHaveText(
      ASK_COPY.unheld(W.unit, W.listAgent),
    );
    await expect(claimButton(page), `đối chứng ${who}: không nút nhận`).toHaveCount(0);
    await expect(askButton(page), `đối chứng ${who}: không nút hỏi`).toHaveCount(0);
  }
  expect((await keeperOf(w.x)).keeper, "đối chứng dương: X chưa ai giữ").toBeNull();

  await signIn(page, w, "P");
  const writes = keeperWrites(page);
  await openRecord(page, w.x);
  await expect(claimButton(page)).toHaveCount(1);
  await expect(claimButton(page)).toHaveText(KEEPER_COPY.claim());
  await expect(quietLine(page)).toHaveCount(0);
  await claimButton(page).click();
  await expect(notice(page, KEEPER_COPY.claimed(X.unit))).toBeVisible();
  // The unit record is itself a non-modal dialog (record-panel.tsx): no other dialog may open.
  await expect(
    page.getByRole("dialog").filter({ hasNot: page.locator('[data-slot="listing-record"]') }),
    "không hộp xác nhận",
  ).toHaveCount(0);
  await expect(page.getByRole("alertdialog"), "không hộp xác nhận").toHaveCount(0);
  await expect(claimButton(page)).toHaveCount(0);
  // Written before: X is on offer (Active), so the keeper's foot is the call button.
  await expect(callButton(page)).toHaveText(W.call);
  expect(writes).toEqual([{ what: `POST /api/v1/listings/${w.x}/claim`, body: null }]);
  expect(await keeperOf(w.x)).toEqual({ keeper: w.people.P.id, name: PEOPLE.P.name });

  await openRecord(page, w.x);
  await expect(claimButton(page), "nhan-can-tren-man: căn đã nhận vẫn mời nhận").toHaveCount(0);
  await expect(callButton(page)).toHaveText(W.call);
  expect(writes, "tải lại không gửi gì").toHaveLength(1);

  await signIn(page, w, "Q");
  await openRecord(page, w.x);
  await expect(askButton(page)).toHaveText(ASK_COPY.askWith(W.ask, PEOPLE.P.name));
  await expect(claimButton(page)).toHaveCount(0);
});

// ---- E4 · nhan-can-tre --------------------------------------------------------------------------------------------

test("nhan-can-tre: P and Q open X side by side; P presses first, Q after hears who took it and gets the ask foot; the row stays P's", async ({
  page,
  browser,
}, info) => {
  test.setTimeout(240_000);
  const w = await world(info, "tre");
  await signIn(page, w, "P");
  const late = await personPage(browser, w, "Q", info);
  await openRecord(page, w.x);
  await openRecord(late, w.x);
  await expect(claimButton(page)).toHaveCount(1);
  await expect(claimButton(late)).toHaveCount(1);

  await claimButton(page).click();
  await expect(notice(page, KEEPER_COPY.claimed(X.unit))).toBeVisible();
  await expect.poll(async () => (await keeperOf(w.x)).keeper).toBe(w.people.P.id);

  const lateWrites = keeperWrites(late);
  await claimButton(late).click();
  await expect(notice(late, KEEPER_COPY.claimedLate(X.unit, PEOPLE.P.name))).toBeVisible();
  await expect(
    notice(late, KEEPER_COPY.claimed(X.unit)),
    "nhan-can-tre: người đến sau được báo đã nhận",
  ).toHaveCount(0);
  await expect(askButton(late)).toHaveText(ASK_COPY.askWith(W.ask, PEOPLE.P.name));
  await expect(claimButton(late)).toHaveCount(0);
  expect(lateWrites).toEqual([{ what: `POST /api/v1/listings/${w.x}/claim`, body: null }]);
  expect(await keeperOf(w.x)).toEqual({ keeper: w.people.P.id, name: PEOPLE.P.name });
  await late.context().close();
});

// ---- E6 · doi-nguoi-giu-tren-man ----------------------------------------------------------------------------------

test("doi-nguoi-giu-tren-man: the «…» item right before the removal; the box holds the working list agents written before, P marked, and nobody; Esc sends nothing; the keeper chosen sends nothing; Q is one PATCH from P", async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  const w = await world(info, "doi");
  await signIn(page, w, "T");
  const writes = keeperWrites(page);
  await openRecord(page, w.y);

  const items = await recordItems(page, Y.unit);
  const at = items.indexOf(W.removeListing);
  expect(at, "«…» có mục xoá căn").toBeGreaterThan(0);
  expect(items[at - 1], "mục đổi đứng ngay trước mục xoá").toBe(KEEPER_COPY.changeItem());

  await openBox(page, Y.unit);
  await expect(box(page).getByRole("heading")).toHaveText(KEEPER_COPY.title(Y.unit));
  await expect(chooser(page)).toContainText(marked(PEOPLE.P.name));
  // Written before: the working list agents of the company — P (keeping Y, marked), Q and the sample's own keepers — then
  // nobody. R is locked; K and S are no list agents.
  const listed = await options(page);
  expect(listed, "doi-nguoi-giu-tren-man: hộp mời người đã khoá").not.toContain(PEOPLE.R.name);
  expect([...listed].sort()).toEqual(
    [marked(PEOPLE.P.name), PEOPLE.Q.name, ...w.sampleAgents, KEEPER_COPY.nobody()].sort(),
  );
  expect(listed.at(-1), "mục cuối là chưa ai giữ").toBe(KEEPER_COPY.nobody());
  for (const who of ["K", "S"] as const) expect(listed).not.toContain(PEOPLE[who].name);

  await page.keyboard.press("Escape");
  await expect(box(page)).toHaveCount(0);
  await expect(recordMore(page, Y.unit), "tiêu điểm về «…»").toBeFocused();
  expect(writes, "Esc không gửi gì").toEqual([]);

  // The keeper chosen (P, as the box opens): the submit stays pressable (design/decisions.yaml submit-not-disabled);
  // pressing it says why under the field and sends nothing.
  await openBox(page, Y.unit);
  await submitOf(page).click();
  await expect(box(page).locator('[data-slot="record-field-error"]')).toHaveText(
    KEEPER_COPY.sameKeeper(PEOPLE.P.name, Y.unit),
  );
  expect(writes, "chọn đúng người đang giữ: không gửi gì").toEqual([]);

  await choose(page, PEOPLE.Q.name);
  await submitOf(page).click();
  await expect(box(page)).toHaveCount(0);
  await expect(notice(page, KEEPER_COPY.changed(Y.unit, PEOPLE.Q.name))).toBeVisible();
  await expect(askButton(page)).toHaveText(ASK_COPY.askWith(W.ask, PEOPLE.Q.name));
  expect(writes).toEqual([
    {
      what: `PATCH /api/v1/listings/${w.y}/list-agent`,
      body: { from: w.people.P.id, to: w.people.Q.id },
    },
  ]);
  expect(await keeperOf(w.y)).toEqual({ keeper: w.people.Q.id, name: PEOPLE.Q.name });
});

// ---- E6 · doi-nguoi-giu-tu-choi -----------------------------------------------------------------------------------

/**
 * Presses the box's submit with Q chosen, after `meanwhile` changed the world; the sentence shows, nothing changes.
 * A refusal that reads the page again (closed, keeper-change.tsx) waits for that read, so it cannot land after the next
 * step changed the world: the box stands inside the record, which a late read of a removed unit closes.
 */
async function refusedAfter(
  page: Page,
  w: World,
  what: string,
  meanwhile: () => Promise<unknown>,
  sentence: string,
  readsAgain = false,
): Promise<void> {
  await meanwhile();
  const before = await digest(w.company);
  const reread = readsAgain
    ? page.waitForResponse((r) => {
        const h = r.request().headers();
        // The refresh, not a prefetch of a link.
        return h["rsc"] === "1" && !h["next-router-prefetch"] && r.status() === 200;
      })
    : null;
  await submitOf(page).click();
  await expect(box(page).locator('[data-slot="form-error"]'), what).toHaveText(sentence);
  if (reread) await reread;
  await expect(box(page), `${what}: hộp vẫn mở`).toBeVisible();
  expect(await digest(w.company), `${what}: không dòng nào đổi`).toBe(before);
  expect((await keeperOf(w.y)).keeper, `${what}: Y vẫn của P`).toBe(w.people.P.id);
}

test("doi-nguoi-giu-tu-choi: Q locked, Q no longer a list agent, Y sold, Y removed between opening and pressing; each says why, nothing changes, the box stays", async ({
  page,
}, info) => {
  test.skip(!two(info), "1440 and 360");
  test.setTimeout(240_000);
  const w = await world(info, "tuchoi");
  const member = (sql: string, values: unknown[] = []) =>
    owner.query(`update company_members set ${sql} where company_id = $1 and user_id = $2`, [
      w.company,
      w.people.Q.id,
      ...values,
    ]);
  const listing = (sql: string, values: unknown[] = []) =>
    owner.query(`update listings set ${sql} where id = $1`, [w.y, ...values]);
  await signIn(page, w, "T");
  await openRecord(page, w.y);
  await openBox(page, Y.unit);
  await choose(page, PEOPLE.Q.name);

  await refusedAfter(
    page,
    w,
    "người nhận đã khoá",
    () => member("locked_at = now(), locked_by = $3", [w.people.S.id]),
    KEEPER_COPY.recipientLocked(PEOPLE.Q.name),
  );
  await member("locked_at = null, locked_by = null");
  await refusedAfter(
    page,
    w,
    "người nhận đổi vai",
    () => member("roles = '{BuyerAgent}'"),
    KEEPER_COPY.recipientNotListAgent(PEOPLE.Q.name),
  );
  await member("roles = '{ListAgent}'");
  await refusedAfter(
    page,
    w,
    "căn đã bán",
    () =>
      listing(
        "standard_status = 'Closed', close_price = coalesce(list_price, 1), close_date = current_date",
      ),
    KEEPER_COPY.closed(Y.unit),
    true,
  );
  await listing("standard_status = 'Active', close_price = null, close_date = null");
  await refusedAfter(
    page,
    w,
    "căn đã xoá",
    // Only app.remove_listing sets the removal mark (listing_remove_guard, migration 044): the scene sets it with the
    // triggers off for this one statement, as xoa-du-lieu-khong-sot.spec.ts does.
    async () => {
      await owner.query("begin");
      try {
        await owner.query("set local session_replication_role = replica");
        await listing("removed_at = now(), removed_by = $2", [w.people.T.id]);
        await owner.query("commit");
      } catch (err) {
        await owner.query("rollback");
        throw err;
      }
    },
    KEEPER_COPY.gone(Y.unit),
  );
});

// ---- E6 · het-dau-chu ---------------------------------------------------------------------------------------------

test("het-dau-chu: every list agent locked, the box on an unkept unit holds nobody only and says the company has none working", async ({
  page,
}, info) => {
  test.setTimeout(180_000);
  const w = await world(info, "het");
  await owner.query(
    `update company_members set locked_at = now(), locked_by = $2
      where company_id = $1 and 'ListAgent' = any (roles) and locked_at is null`,
    [w.company, w.people.S.id],
  );
  await signIn(page, w, "T");
  await openRecord(page, w.x);
  await openBox(page, X.unit);
  expect(await options(page)).toEqual([marked(KEEPER_COPY.nobody())]);
  await expect(box(page).locator('[data-slot="keeper-change-empty"]')).toHaveText(
    KEEPER_COPY.noListAgents(),
  );
});

// ---- E6 · doi-nguoi-giu-xung-dot ----------------------------------------------------------------------------------

test("doi-nguoi-giu-xung-dot: two pages of T; the second changes Y first; the first sends and hears it in the box; no row changes", async ({
  page,
  browser,
}, info) => {
  test.setTimeout(240_000);
  const w = await world(info, "xung");
  await signIn(page, w, "T");
  const second = await personPage(browser, w, "T", info);
  await openRecord(page, w.y);
  await openBox(page, Y.unit);
  await expect(chooser(page)).toContainText(marked(PEOPLE.P.name));

  await openRecord(second, w.y);
  await openBox(second, Y.unit);
  await choose(second, PEOPLE.Q.name);
  await submitOf(second).click();
  await expect(notice(second, KEEPER_COPY.changed(Y.unit, PEOPLE.Q.name))).toBeVisible();
  expect((await keeperOf(w.y)).keeper).toBe(w.people.Q.id);

  const before = await digest(w.company);
  const writes = keeperWrites(page);
  await choose(page, KEEPER_COPY.nobody());
  await submitOf(page).click();
  await expect(box(page).locator('[data-slot="form-error"]')).toHaveText(
    KEEPER_COPY.changedMeanwhile(Y.unit, PEOPLE.Q.name),
  );
  await expect(box(page)).toBeVisible();
  expect(writes).toEqual([
    { what: `PATCH /api/v1/listings/${w.y}/list-agent`, body: { from: w.people.P.id, to: null } },
  ]);
  expect(await digest(w.company), "không dòng nào đổi").toBe(before);
  expect(await keeperOf(w.y)).toEqual({ keeper: w.people.Q.id, name: PEOPLE.Q.name });
  await second.context().close();
});

// ---- E9 · nut-theo-vai --------------------------------------------------------------------------------------------

/** Written before: who sees the claim button and the «…» item, on which unit. Nobody sees either on Z. */
const SEES: Record<Exclude<Who, "R">, { claim: UnitKey[]; change: UnitKey[] }> = {
  P: { claim: ["X"], change: [] },
  Q: { claim: ["X"], change: [] },
  K: { claim: [], change: [] },
  T: { claim: [], change: ["X", "Y"] },
  S: { claim: [], change: [] },
};

/** The six-digit codes the dev server wrote to this run's outbox for `email`, oldest first. */
function codes(email: string): string[] {
  if (!existsSync(OUTBOX)) return [];
  return readFileSync(OUTBOX, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as { email: string; text: string; kind?: string })
    .filter((m) => m.email === email && m.kind !== "invite")
    .map((m) => (m.text.match(/\b\d{6}\b/g) ?? [])[0] ?? "");
}

/**
 * Tries to sign R in through the real sign-in page, with a deadline of its own (the shared sign-in waits for the home
 * page without one). A code that comes is typed; the page then says R has no company, or no code ever comes and the
 * page stays on sign-in. Either way the signed-in shell never shows.
 */
async function lockedCannotSignIn(page: Page, email: string): Promise<void> {
  await page.context().clearCookies();
  const before = codes(email).length;
  await page.goto("/login?next=%2F");
  await expect(page.locator('[data-state="email"][data-ready]')).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Email").press("Enter");
  const codeStep = page.locator('[data-state="code"]');
  const noCompany = page.locator('[data-state="no-company"]');
  await expect(codeStep.or(noCompany).first()).toBeVisible();
  if (await codeStep.isVisible()) {
    const sent = await expect
      .poll(() => codes(email).length, { timeout: 10_000 })
      .toBe(before + 1)
      .then(
        () => true,
        () => false,
      );
    if (sent) {
      await page.getByLabel(label("LoginCode")).fill(codes(email).at(-1)!);
      await page.getByLabel(label("LoginCode")).press("Enter");
      await expect(noCompany, "nut-theo-vai: R đăng nhập được vào sàn").toBeVisible();
    }
  }
  expect(new URL(page.url()).pathname, "nut-theo-vai: R đăng nhập được vào sàn").toBe("/login");
  await expect(page.locator('[data-slot="account-menu"][data-ready]')).toHaveCount(0);
  await expect(page.locator('[data-slot="company-name"]')).toHaveCount(0);
}

test("nut-theo-vai: the claim button and the «…» item by role on X, Y, Z, as the table written before; R cannot sign in", async ({
  page,
}, info) => {
  test.skip(!two(info), "1440 and 360");
  test.setTimeout(420_000);
  const w = await world(info, "vai");
  const units: Record<UnitKey, { id: string; unit: string }> = {
    X: { id: w.x, unit: X.unit },
    Y: { id: w.y, unit: Y.unit },
    Z: { id: w.z, unit: Z.unit },
  };
  const claimWord = KEEPER_COPY.claim();
  const changeWord = KEEPER_COPY.changeItem();
  for (const who of Object.keys(SEES) as Exclude<Who, "R">[]) {
    await signIn(page, w, who);
    const role = PEOPLE[who].role;
    for (const key of ["X", "Y", "Z"] as const) {
      await openRecord(page, units[key].id);
      const claims = SEES[who].claim.includes(key);
      const changes = SEES[who].change.includes(key);
      await expect(
        claimButton(page),
        claims
          ? `nut-theo-vai: ${role} không thấy ${claimWord} trên ${key}`
          : `nut-theo-vai: ${role} thấy ${claimWord} trên ${key}`,
      ).toHaveCount(claims ? 1 : 0);
      const items = await recordItems(page, units[key].unit);
      expect(
        items.includes(changeWord),
        changes
          ? `nut-theo-vai: ${role} không thấy ${changeWord} trên ${key}`
          : `nut-theo-vai: ${role} thấy ${changeWord} trên ${key}`,
      ).toBe(changes);
    }
  }
  await lockedCannotSignIn(page, w.people.R.email);
});

// ---- E10 · lich-su-tren-man ---------------------------------------------------------------------------------------

const history = (page: Page) => page.locator('[data-slot="listing-history"]').first();
const firstLine = (page: Page): Locator => history(page).locator("[data-history-item]").first();

test("lich-su-tren-man: after P claims X, its history reads the claim, «Bạn» for P and the role for another person, never a name", async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  const w = await world(info, "lsu");
  const title = label("ClaimListing");
  await signIn(page, w, "P");
  await openRecord(page, w.x);
  await claimButton(page).click();
  await expect(notice(page, KEEPER_COPY.claimed(X.unit))).toBeVisible();
  const events = await owner.query<{ n: number }>(
    "select count(*)::int as n from listing_events where listing_id = $1 and kind = 'KeeperChanged'",
    [w.x],
  );
  expect(events.rows[0]!.n, "đúng một việc").toBe(1);

  await openRecord(page, w.x);
  await expect(firstLine(page), "lich-su-tren-man: dòng đầu là việc nhận").toContainText(title);
  await expect(firstLine(page), "lich-su-tren-man: người nhận đọc «Bạn»").toContainText(
    HISTORY_COPY.me,
  );
  await expect(firstLine(page), "lich-su-tren-man: không tên người").not.toContainText(
    PEOPLE.P.name,
  );

  await signIn(page, w, "Q");
  await openRecord(page, w.x);
  await expect(firstLine(page), "lich-su-tren-man: dòng đầu là việc nhận").toContainText(title);
  await expect(firstLine(page), "lich-su-tren-man: người khác đọc vai").toContainText(W.listAgent);
  await expect(firstLine(page)).not.toContainText(HISTORY_COPY.me);
  await expect(firstLine(page), "lich-su-tren-man: không tên người").not.toContainText(
    PEOPLE.P.name,
  );
});
