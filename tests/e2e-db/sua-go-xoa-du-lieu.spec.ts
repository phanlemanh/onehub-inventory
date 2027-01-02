// decision:wcag-aa
// decision:no-sideways-scroll
// decision:theme-modes
// Row 18b (sua-go-xoa-du-lieu, _acceptance/sua-go-xoa-du-lieu/evals.yaml E1, E2, E4–E9, E10), signed in, on the lane's
// Postgres: erasing a person's name and numbers from the Contacts screen (E1), a removed contact reached by its whole
// number (E1 «đã gỡ»), the history after an erase (E2), who may erase among five people (E4), the server's own output
// during the flow (E5 «dấu vết»: a dev server of this test, its stdout and stderr read whole), the owner edited from the
// unit record with two sessions (E6), removing a unit (E7), a removed unit nowhere (E8), who may remove which unit (E9),
// and the owner erased on request at the four widths, light and dark, with axe (E10: the sample company has no such
// owner). The same screens without a server are tests/e2e/sua-go-xoa-du-lieu.spec.ts. Test data only: «[Tên]» and
// 0900 000 0xx.
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { APP_DB_URL, DB_URL, OUTBOX } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { CONTACTS_COPY } from "../../src/modules/contacts/ui/contacts-copy";
import { OWNER_COPY } from "../../src/modules/contacts/ui/owner-copy";
import { RECORD_COPY } from "../../src/modules/listings/ui/record-copy";
import { carriesNumber as carries } from "../carries-number";
import { companyListingId, seedSampleInventory } from "../db/can-mau";
import { dungYen, pressAnswer } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";
import { PICK_PREFIX, tickOf, tickShown } from "../e2e/gui-link-chon";
import { shellReady } from "./dang-nhap-vai";
import { sampleCodeOf } from "./ma-can-mau";
import {
  codeInput,
  dropDraft,
  openDraft,
  openRecordLink,
  readRow,
  unitInput,
} from "./them-can-ban-nhap";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

/** The empty number field's hint (the Contacts form of row 13a, reused by the owner edit). */
const PHONE_PLACEHOLDER = "0900 000 000";
const W = {
  erase: label("EraseContactPersonalData"),
  requestedOn: label("EraseRequestedOn"),
  fullName: label("ContactFullName"),
  phones: label("ContactPhones"),
  removeListing: label("RemoveListing"),
  unit: label("Unit"),
  edit: label("Edit"),
  reveal: label("RevealOwnerPhone"),
  addOwner: label("AddListingOwner"),
  ownerName: label("OwnerName"),
  ownerPhone: label("OwnerPhone"),
};

/** The sentences of the state table and the flows (design.md §1, §3), written here before, not read from copy files. */
const SAID = {
  eraseTitle: "Xoá tên và số theo yêu cầu?",
  notUndone: "Việc này không hoàn tác được.",
  notesReminder:
    "Ghi chú cuộc gọi không sửa hay xoá được, nên có thể còn tên hay số của người này.",
  dateAfterToday: "Ngày nhận yêu cầu không được sau hôm nay.",
  erased: "Đã xoá tên và số theo yêu cầu.",
  erasedOwner: "Xoá theo yêu cầu",
  alreadyErased: "Liên hệ này đã được xoá tên và số từ trước.",
  cancel: "Thôi",
  save: "Lưu",
  removeTitle: "Bạn chắc muốn xoá căn?",
  removeWhat: (unit: string) => `${unit} rời Bảng hàng; sàn vẫn ghi ai xoá và lúc nào.`,
  removed: (unit: string) => `Đã xoá căn ${unit}.`,
  undo: "Hoàn tác",
  conflict: "[Tên] Trưởng nhóm vừa sửa liên hệ này.",
  staleLink: "Căn trong đường dẫn không còn trong Bảng hàng.",
};

const DATA = sampleInventoryData();
const sampleListing = (n: number) => {
  const id = `4d415500-0001-4000-8000-${n.toString(16).padStart(12, "0")}`;
  const l = DATA.current.find((x) => x.id === id)!;
  // `unit` is the bare number the sample listing stores; `code` is the whole code the screens show (row BH-2), worked
  // out from the sample catalog, not from the reader under test.
  return { sample: id, unit: l.unitNumber!, code: sampleCodeOf(id) };
};
/** X: P keeps it (Pending), L owns it. X2: P keeps it (Incomplete), the unit removed by mistake. */
const X = sampleListing(0x01);
const X2 = sampleListing(0x06);
/** Y: Q keeps it (Active), N owns it. Z: sold (Closed), P keeps it. U: on offer, nobody keeps it. */
const Y = sampleListing(0x0b);
const Z = sampleListing(0x09);
const U = sampleListing(0x05);
/** V: on offer and ready to send, P keeps it: sent to a customer by the test that needs it. */
const V = sampleListing(0x21);
/** The whole code of X2 as a person types it: its tower, then its number. */
const X2_CODE = `S1.01-${X2.unit}`;

type Who = "P" | "Q" | "K" | "T" | "S";
const PEOPLE: Record<Who, { role: string; name: string }> = {
  P: { role: "ListAgent", name: "[Tên] Đầu chủ P" },
  Q: { role: "ListAgent", name: "[Tên] Đầu chủ Q" },
  K: { role: "BuyerAgent", name: "[Tên] Đầu khách K" },
  T: { role: "TeamLead", name: "[Tên] Trưởng nhóm" },
  S: { role: "CompanyAdmin", name: "[Tên] Quản trị sàn" },
};

/** L: P's contact, owner of X. M: merged into L. N: K's contact, owner of Y. L2: P's contact, removed before. */
const L = {
  name: "[Tên] Chủ 01",
  phones: ["0900000011", "0900000012"],
  notes: "[Tên] Chủ 01 hẹn chiều",
};
const M = { name: "[Tên] Chủ 02", phones: ["0900000013"], notes: "0900 000 013" };
const N = { name: "[Tên] Khách N", phones: ["0900000015"] };
const L2 = { name: "[Tên] Chủ 03", phones: ["0900000016"] };

interface World {
  company: string;
  stamp: string;
  people: Record<Who, { id: string; email: string }>;
  x: string;
  x2: string;
  y: string;
  z: string;
  u: string;
  v: string;
  l: string;
  m: string;
  n: string;
  l2: string;
  /** L's email, made unique by the world's stamp. */
  lEmail: string;
}

/** A company with the sample inventory, five people, and the contacts L, M (merged into L), N and L2 (removed). */
async function world(info: TestInfo, tag: string): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[MAU xoá ${stamp}]`,
    ])
  ).rows[0]!.id;
  const people = {} as World["people"];
  for (const who of Object.keys(PEOPLE) as Who[]) {
    const email = `xd-${who.toLowerCase()}-${stamp}@example.test`;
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
  await seedSampleInventory(owner, company, { id: people.P.id, name: PEOPLE.P.name });
  const idOf = (s: { sample: string }) => companyListingId(company, s.sample);
  const [x, x2, y, z, u, v] = [X, X2, Y, Z, U, V].map(idOf) as [
    string,
    string,
    string,
    string,
    string,
    string,
  ];
  for (const [listing, who] of [
    [y, "Q"],
    [z, "P"],
    [v, "P"],
  ] as const)
    await owner.query(
      "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where id = $1",
      [listing, people[who].id, PEOPLE[who].name],
    );
  const lEmail = `chu01-${stamp}@example.test`;
  const contact = async (
    c: { name: string; phones: string[]; notes?: string },
    by: Who,
    extra: { email?: string; mergedInto?: string; removedBy?: Who } = {},
  ) => {
    const id = crypto.randomUUID();
    const removedBy = extra.removedBy ? people[extra.removedBy].id : null;
    await owner.query(
      `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member,
         email, notes, merged_into, removed_at, removed_by)
       values ($1, $2, $3, '{Seller}', $4, $5, $6, $6, $7, $8, $9,
         case when $10::uuid is null then null else now() end, $10::uuid)`,
      [
        id,
        company,
        c.name,
        c.phones.join(", "),
        c.phones[0],
        people[by].id,
        extra.email ?? null,
        c.notes ?? null,
        extra.mergedInto ?? null,
        removedBy,
      ],
    );
    return id;
  };
  const ownerOf = (contactId: string, listing: string, by: Who) =>
    owner.query(
      `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
       values ($1, $2, $3, $4, 'Seller', $5)`,
      [crypto.randomUUID(), company, contactId, listing, people[by].id],
    );
  const l = await contact(L, "P", { email: lEmail });
  await ownerOf(l, x, "P");
  const m = await contact(M, "K", { mergedInto: l, removedBy: "T" });
  const n = await contact(N, "K");
  await ownerOf(n, y, "Q");
  const l2 = await contact(L2, "P", { removedBy: "P" });
  return { company, stamp, people, x, x2, y, z, u, v, l, m, n, l2, lEmail };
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
  await expect.poll(() => codes(email).length, { timeout: 20_000 }).toBe(before + 1);
  const code = page.getByLabel("Mã đăng nhập");
  await code.fill(codes(email).at(-1)!);
  await code.press("Enter");
  await shellReady(page, { timeout: 60_000 });
}

/** A page of its own for one person: a second browser context, so two sessions run side by side. */
async function personPage(
  browser: Browser,
  w: World,
  who: Who,
  info: TestInfo,
  baseURL = info.project.use.baseURL!,
  viewport = info.project.use.viewport!,
): Promise<Page> {
  const context = await browser.newContext({ baseURL, viewport });
  const page = await context.newPage();
  await signIn(page, w, who);
  return page;
}

async function openContacts(page: Page): Promise<void> {
  await page.goto("/contacts");
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

async function openRecord(page: Page, listing: string): Promise<void> {
  await page.goto(`/inventory?record=${listing}`);
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
  await expect(page.locator('[data-slot="listing-record"]')).toBeVisible();
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

/** A day in Vietnam (UTC+7), `days` from today, as YYYY-MM-DD. */
function vnDay(days: number): string {
  return new Date(Date.now() + 7 * 3_600_000 + days * 86_400_000).toISOString().slice(0, 10);
}

/** Every request the page sends to /api/v1/contacts, with its body, and every answer's body. */
function contactTraffic(page: Page): {
  sent: { what: string; body: unknown }[];
  bodies: string[];
  unread: string[];
} {
  const seen = {
    sent: [] as { what: string; body: unknown }[],
    bodies: [] as string[],
    unread: [] as string[],
  };
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (url.pathname.startsWith("/api/v1/contacts"))
      seen.sent.push({
        what: `${r.method()} ${url.pathname}`,
        body: r.postData() ? (r.postDataJSON() as unknown) : null,
      });
  });
  page.on("response", async (r) => {
    if (new URL(r.url()).pathname.startsWith("/api/v1/contacts"))
      await r.text().then(
        (text) => seen.bodies.push(text),
        // An answer that cannot be read is named, never counted as one that carries nothing.
        () => seen.unread.push(`${r.request().method()} ${r.url()}`),
      );
  });
  return seen;
}

/** Every write the page sends to a path matching `re`, as «METHOD path» with its body. */
function writesTo(page: Page, re: RegExp): { what: string; body: unknown }[] {
  const seen: { what: string; body: unknown }[] = [];
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (r.method() !== "GET" && re.test(url.pathname))
      seen.push({
        what: `${r.method()} ${url.pathname}`,
        body: r.postData() ? (r.postDataJSON() as unknown) : null,
      });
  });
  return seen;
}

/**
 * Every answer the page receives (the page itself and every fetch), as text, from the moment this is called; an answer
 * that cannot be read is named in `unread`, so a scan never takes it for one that carries nothing.
 */
function allAnswers(page: Page): { bodies: string[]; unread: string[] } {
  const seen = { bodies: [] as string[], unread: [] as string[] };
  page.on("response", async (r) => {
    if (!["document", "fetch", "xhr"].includes(r.request().resourceType())) return;
    if (r.status() >= 300 && r.status() < 400) return;
    await r.text().then(
      (text) => seen.bodies.push(text),
      () => seen.unread.push(`${r.request().method()} ${r.url()}`),
    );
  });
  return seen;
}

const row = (page: Page, id: string) => page.locator(`tbody tr[data-row-id="${id}"]`);
const nameFilter = (page: Page) => page.getByLabel(`Lọc cột ${W.fullName}`);
const phoneFilter = (page: Page) => page.getByLabel(`Lọc cột ${W.phones}`);
const eraseBox = (page: Page) => page.locator('[data-slot="contact-erase"]');
const dayInput = (page: Page) => eraseBox(page).getByLabel(W.requestedOn, { exact: true });
const notice = (page: Page, text: string) =>
  page.locator("[data-sonner-toast]").filter({ hasText: text });
const ownerPart = (page: Page) => page.locator('[data-slot="record-owner"]');
const ownerLines = (page: Page) => ownerPart(page).locator('[data-slot="owner-line"]');
const ownerEdit = (page: Page) => ownerPart(page).locator('[data-slot="owner-edit"]');
/** The part's head, where «Thôi» and «Lưu» of either job stand (row NQ-F). */
const ownerHead = (page: Page) => ownerPart(page).locator('[data-slot="record-section-header"]');
/** The record head's «…», named by the unit's whole code (row BH-2), matched whole. */
const recordMore = (page: Page, code: string) =>
  page
    .locator('[data-slot="record-more"]')
    .getByRole("button", { name: RECORD_COPY.moreOn(W.unit, code), exact: true });
const confirmBox = (page: Page) => page.locator('[data-slot="confirm-change"]');

/**
 * The texts of the items of a contact's «…» on the grid. `menu` is written by the caller before: whether the row has a
 * «…» at all, so «no such item» is never read off a menu that is missing (S4-r7 t11).
 */
async function contactItems(page: Page, name: string, menu: boolean): Promise<string[]> {
  await nameFilter(page).fill(name);
  await expect(page.locator("tbody tr").filter({ hasText: name })).toHaveCount(1);
  const more = page.getByRole("button", { name: `Việc với ${name}` });
  await expect(more, `«…» của ${name}`).toHaveCount(menu ? 1 : 0);
  if (!menu) return [];
  await more.click();
  // The menu first: a count of 0 read before it opens holds for any menu.
  await expect(page.getByRole("menu")).toBeVisible();
  await expect(page.getByRole("menuitem").first()).toBeVisible();
  const texts = (await page.getByRole("menuitem").allTextContents()).map((t) => t.trim());
  await page.keyboard.press("Escape");
  return texts;
}

/** The same of the record head's «…». */
async function recordItems(page: Page, code: string, menu: boolean): Promise<string[]> {
  // The record's other parts have drawn, so an absent «…» is absent, not late.
  await expect(page.locator('[data-slot="listings-of-unit"]')).toBeVisible();
  const more = recordMore(page, code);
  await expect(more, `«…» của ${code}`).toHaveCount(menu ? 1 : 0);
  if (!menu) return [];
  await more.click();
  await expect(page.getByRole("menu")).toBeVisible();
  await expect(page.getByRole("menuitem").first()).toBeVisible();
  const texts = (await page.getByRole("menuitem").allTextContents()).map((t) => t.trim());
  await page.keyboard.press("Escape");
  return texts;
}

const contactVersion = async (id: string) =>
  (await owner.query<{ version: number }>("select version from contacts where id = $1", [id]))
    .rows[0]!.version;
const listingVersion = async (id: string) =>
  (await owner.query<{ version: number }>("select version from listings where id = $1", [id]))
    .rows[0]!.version;

/** A digest of every row of `table` of the company as the owner sees it: what a refused call may not change. */
async function digest(table: "contacts" | "listings", company: string): Promise<string> {
  const r = await owner.query<{ d: string }>(
    `select md5(coalesce(string_agg(row_to_json(t)::text, ',' order by id), '')) as d from ${table} t
      where company_id = $1`,
    [company],
  );
  return r.rows[0]!.d;
}

/** Every text column of every contact of the company, joined: the scan of AC-1 and AC-3. */
async function contactsText(company: string): Promise<string> {
  const cols = (
    await owner.query<{ column_name: string }>(
      `select column_name from information_schema.columns
        where table_schema = 'public' and table_name = 'contacts' and data_type in ('text', 'character varying', 'ARRAY')`,
    )
  ).rows.map((r) => `coalesce(${r.column_name}::text, '')`);
  const r = await owner.query<{ t: string }>(
    `select coalesce(string_agg(concat_ws('|', ${cols.join(", ")}), '|'), '') as t from contacts where company_id = $1`,
    [company],
  );
  return r.rows[0]!.t;
}

/** Erases a contact through the real API as the person signed in on `page`. */
async function eraseOverApi(page: Page, id: string, on = vnDay(-1)): Promise<number> {
  const res = await page.request.post(`/api/v1/contacts/${id}/erase`, {
    data: { version: await contactVersion(id), requestedOn: on },
  });
  return res.status();
}

const ONE_WIDTH = "1440";
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test.describe("sua-go-xoa-du-lieu (Postgres của dãy)", () => {
  test("xoá tên và số: the team lead's dialog, Esc and a day after today send nothing; one POST with version and requestedOn; the row stays in the table, emptied", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(180_000);
    const w = await world(info, "xoa");
    const v0 = await contactVersion(w.l);
    await signIn(page, w, "T");
    await openContacts(page);
    const traffic = contactTraffic(page);
    await nameFilter(page).fill(L.name);
    await page
      .getByRole("button", { name: `Việc với ${L.name}` })
      .first()
      .click();
    const items = page.getByRole("menuitem");
    await expect(items.last()).toHaveText(W.erase);
    await expect(items.last()).toHaveAttribute("data-variant", "destructive");
    await items.last().click();
    const box = eraseBox(page);
    await expect(box.getByRole("heading")).toHaveText(SAID.eraseTitle);
    await expect(box).toContainText(L.name);
    await expect(box).toContainText("•••• ••• 011");
    await expect(box).toContainText(SAID.notUndone);
    await expect(box).toContainText(SAID.notesReminder);
    await expect(dayInput(page)).toHaveValue(vnDay(0));
    await expect(box.getByRole("button", { name: SAID.cancel })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(box).toBeHidden();
    expect(traffic.sent).toEqual([]);

    await page
      .getByRole("button", { name: `Việc với ${L.name}` })
      .first()
      .click();
    await page.getByRole("menuitem", { name: W.erase }).click();
    await expect(box).toBeVisible();
    await dayInput(page).fill(vnDay(1));
    await pressAnswer(box.getByRole("button", { name: W.erase }));
    await expect(box.locator('[data-slot="field-missing"]')).toHaveText(SAID.dateAfterToday);
    expect(traffic.sent, "ngày mai: không yêu cầu nào tới /api/v1/contacts").toEqual([]);

    // Same person, same version: the button was read before the day error, so it takes this press at once (row NQ-B).
    await dayInput(page).fill(vnDay(-1));
    await box.getByRole("button", { name: W.erase }).click();
    await expect(box).toBeHidden();
    await expect(notice(page, SAID.erased)).toBeVisible();
    expect(traffic.sent).toEqual([
      {
        what: `POST /api/v1/contacts/${w.l}/erase`,
        body: { version: v0, requestedOn: vnDay(-1) },
      },
    ]);
    await nameFilter(page).fill("");
    await expect(row(page, w.n), "đối chứng: lưới vẫn còn người khác").toHaveCount(1);
    await expect(row(page, w.l)).toHaveCount(0);
    const rows = (
      await owner.query(
        `select full_name, phones, phone_key, email, notes, erased_by, erase_requested_on::text as on,
                erased_at is not null as erased, version
           from contacts where id = $1`,
        [w.l],
      )
    ).rows;
    expect(rows).toEqual([
      {
        full_name: null,
        phones: null,
        phone_key: null,
        email: null,
        notes: null,
        erased_by: w.people.T.id,
        on: vnDay(-1),
        erased: true,
        version: v0 + 1,
      },
    ]);
  });

  // S4-r6 t3: both screens were read before the first erase, so each still holds the person's name and number tail.
  test("xoá tên và số: erased in another session, the person leaves the screens still open — the second team lead's grid and the owner line of the unit record", async ({
    page,
    browser,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "hai-nguoi");
    const agent = await personPage(browser, w, "P", info);
    await openRecord(agent, w.x);
    const line = ownerLines(agent).filter({ hasText: L.name });
    await expect(line, "đối chứng: P thấy tên trước khi xoá").toHaveCount(1);
    await expect(line, "đối chứng: và ba số cuối").toContainText("•••• ••• 011");
    const lead = await personPage(browser, w, "T", info);
    await openContacts(lead);
    await nameFilter(lead).fill(L.name);
    await expect(row(lead, w.l)).toContainText("•••• ••• 011");

    await signIn(page, w, "T");
    expect(await eraseOverApi(page, w.l)).toBe(200);

    await lead
      .getByRole("button", { name: `Việc với ${L.name}` })
      .first()
      .click();
    await lead.getByRole("menuitem", { name: W.erase }).click();
    await pressAnswer(eraseBox(lead).getByRole("button", { name: W.erase }));
    await expect(notice(lead, SAID.alreadyErased)).toBeVisible();
    await expect(eraseBox(lead)).toHaveCount(0);
    await nameFilter(lead).fill("");
    await expect(row(lead, w.n), "đối chứng: lưới vẫn còn người khác").toHaveCount(1);
    await expect(row(lead, w.l)).toHaveCount(0);
    const left = await lead.locator("body").innerText();
    expect(left).not.toContain(L.name);
    expect(left).not.toContain("•••• ••• 011");
    await lead.context().close();

    await ownerPart(agent)
      .getByRole("button", { name: OWNER_COPY.moreOn(L.name) })
      .click();
    await agent.getByRole("menuitem", { name: W.reveal }).click();
    await expect(notice(agent, SAID.alreadyErased)).toBeVisible();
    await expect(ownerLines(agent).filter({ hasText: SAID.erasedOwner })).toHaveCount(1);
    const part = await ownerPart(agent).innerText();
    expect(part).not.toContain(L.name);
    expect(part).not.toContain("•••• ••• 011");
    await agent.context().close();
  });

  test("đã gỡ: a removed contact is reached by its whole number, by the team lead only, as one muted row with the erase alone", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "go");
    // Positive control of the table scan: before the erase it finds L2's name and number.
    const before = await contactsText(w.company);
    expect(before).toContain(L2.name);
    expect(carries(before, L2.phones[0]!)).toBe(true);

    // A list agent types the same number: nothing.
    await signIn(page, w, "P");
    await openContacts(page);
    // S4-r6 t9: the answer is waited for and pinned, then two frames for the grid to draw it; before the answer the row
    // is absent whatever the server says.
    const answered = page.waitForResponse(
      (r) => r.url().endsWith("/api/v1/contacts/lookup") && r.request().method() === "POST",
    );
    await phoneFilter(page).fill("0900 000 016");
    expect(await (await answered).json(), "P: máy chủ không trả dòng đã gỡ").toEqual({ id: null });
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    await expect(page.locator("tbody tr:has([data-row-muted])")).toHaveCount(0);
    await expect(row(page, w.l2)).toHaveCount(0);

    await signIn(page, w, "T");
    await openContacts(page);
    const traffic = contactTraffic(page);
    await phoneFilter(page).fill("0900 000 016");
    await expect(page.locator("tbody tr:has([data-row-muted])")).toHaveCount(1);
    await expect(row(page, w.l2)).toHaveCount(1);
    expect(traffic.sent.map((s) => s.what)).toEqual(["POST /api/v1/contacts/lookup"]);
    await row(page, w.l2)
      .getByRole("button", { name: `Việc với ${L2.name}` })
      .click();
    await expect(page.getByRole("menuitem")).toHaveText([W.erase]);
    await page.getByRole("menuitem", { name: W.erase }).click();
    await expect(eraseBox(page)).toContainText(L2.name);
    await dayInput(page).fill(vnDay(-1));
    await pressAnswer(eraseBox(page).getByRole("button", { name: W.erase }));
    await expect(eraseBox(page)).toBeHidden();
    await expect(row(page, w.l2)).toHaveCount(0);
    expect(traffic.sent.slice(1)).toEqual([
      {
        what: `POST /api/v1/contacts/${w.l2}/erase`,
        // S4-r7 t7: with the number the team lead typed, so the server can look for others that keep it.
        body: { version: 1, requestedOn: vnDay(-1), phone: "0900 000 016" },
      },
    ]);
    const after = await contactsText(w.company);
    expect(after).not.toContain(L2.name);
    expect(carries(after, L2.phones[0]!)).toBe(false);
  });

  // S4-r7 t7 (0056 L2): a number is unique among the contacts in use only. While a removed contact keeps the number of the
  // person just erased, the screen opens it next and never says «done»; the last one erased, no name or number is left.
  const twin = async (w: World, name: string, phone: string, daysAgo: number): Promise<string> => {
    const id = crypto.randomUUID();
    await owner.query(
      `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member,
         removed_at, removed_by)
       values ($1, $2, $3, '{Seller}', $4, $4, $5, $5, now() - make_interval(days => $6), $5)`,
      [id, w.company, name, phone, w.people.P.id, daysAgo],
    );
    return id;
  };
  /** Presses the erase in the open dialog once it names `name`; `left` is how many its first line says are left. */
  const eraseNamed = async (page: Page, name: string, left: number) => {
    await expect(eraseBox(page)).toContainText(`Liên hệ ${name} (`);
    const line = eraseBox(page).getByText(/Còn \d+ liên hệ đã gỡ mang cùng số/);
    if (left === 0) await expect(line).toHaveCount(0);
    else await expect(line).toContainText(`Còn ${left} liên hệ đã gỡ mang cùng số`);
    await pressAnswer(eraseBox(page).getByRole("button", { name: W.erase }));
  };

  test("xoá tên và số: still others with the same number — from a contact in use, two removed ones open in turn, «done» is said once at the end and the table keeps no name or number", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "cs1");
    await twin(w, "[Tên] Chủ 01 cũ", L.phones[0]!, 2);
    await twin(w, "[Tên] Chủ 01 xưa", L.phones[1]!, 3);
    await signIn(page, w, "T");
    await openContacts(page);
    const answers = allAnswers(page);
    await nameFilter(page).fill(L.name);
    await row(page, w.l)
      .getByRole("button", { name: `Việc với ${L.name}` })
      .click();
    await page.getByRole("menuitem", { name: W.erase }).click();
    await eraseNamed(page, L.name, 0);
    await eraseNamed(page, "[Tên] Chủ 01 cũ", 2);
    await expect(eraseBox(page)).toContainText("[Tên] Chủ 01 xưa");
    await expect(notice(page, SAID.erased)).toHaveCount(0);
    expect(await contactsText(w.company), "dòng cuối chưa xoá").toContain("[Tên] Chủ 01 xưa");
    await eraseNamed(page, "[Tên] Chủ 01 xưa", 1);
    await expect(notice(page, SAID.erased)).toBeVisible();
    await expect(eraseBox(page)).toBeHidden();
    const after = await contactsText(w.company);
    expect(after).not.toContain(L.name);
    for (const n of [...L.phones, ...M.phones]) expect(carries(after, n), n).toBe(false);
    // Control of the scan: L2 was not part of this request and stays.
    expect(carries(after, L2.phones[0]!)).toBe(true);
    // No whole number came down to the browser; the same answers do carry the names of those left.
    await expect
      .poll(() => answers.bodies.some((b) => b.includes("[Tên] Chủ 01 cũ")), "đối chứng")
      .toBe(true);
    expect(answers.unread).toEqual([]);
    for (const n of L.phones)
      expect(
        answers.bodies.some((b) => carries(b, n)),
        n,
      ).toBe(false);
  });

  test("đã gỡ: three removed contacts with one number are all erased from one typed number; stopping half way says how many stay and leaves them on the grid", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "cs2");
    const old = await twin(w, "[Tên] Chủ 03 cũ", L2.phones[0]!, 2);
    const oldest = await twin(w, "[Tên] Chủ 03 xưa", L2.phones[0]!, 3);
    await signIn(page, w, "T");
    await openContacts(page);
    await phoneFilter(page).fill("0900 000 016");
    await expect(row(page, w.l2)).toHaveCount(1);
    // S4-r7 t8: the removed contact's record says what it is, never an empty panel.
    await row(page, w.l2).getByText(L2.name, { exact: true }).first().click();
    await expect(page.getByText(CONTACTS_COPY.erase.removedRecord)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByText(CONTACTS_COPY.erase.removedRecord)).toHaveCount(0);
    await row(page, w.l2)
      .getByRole("button", { name: `Việc với ${L2.name}` })
      .click();
    await page.getByRole("menuitem", { name: W.erase }).click();
    await eraseNamed(page, L2.name, 0);
    await expect(eraseBox(page)).toContainText("[Tên] Chủ 03 cũ");
    await eraseBox(page).getByRole("button", { name: SAID.cancel }).click();
    // Row 18e: the two left carry the day of this request, which the dialog sent (today in Vietnam).
    const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });
    await expect(
      notice(page, CONTACTS_COPY.erase.unfinished({ left: 2, more: false, since: today })),
    ).toBeVisible();
    await expect(notice(page, SAID.erased)).toHaveCount(0);
    await expect(row(page, old)).toHaveCount(1);
    await expect(row(page, oldest)).toHaveCount(1);
    await row(page, oldest).getByRole("button", { name: "Việc với [Tên] Chủ 03 xưa" }).click();
    await page.getByRole("menuitem", { name: W.erase }).click();
    // Opened again, the request goes on where it stopped, so the box says how many are left (S4-r11 t5).
    await eraseNamed(page, "[Tên] Chủ 03 xưa", 2);
    await eraseNamed(page, "[Tên] Chủ 03 cũ", 1);
    await expect(notice(page, SAID.erased)).toBeVisible();
    const after = await contactsText(w.company);
    expect(after).not.toContain(L2.name);
    expect(carries(after, L2.phones[0]!)).toBe(false);
    expect(carries(after, L.phones[0]!), "đối chứng").toBe(true);
  });

  // S4-r7 t6.
  test("xoá tên và số: a colleague removed the contact while the dialog was open — the line names them, and pressing again erases it", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "cs3");
    const name = "[Tên] Chủ 17";
    const id = crypto.randomUUID();
    await owner.query(
      `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member)
       values ($1, $2, $3, '{Seller}', '0900000017', '0900000017', $4, $4)`,
      [id, w.company, name, w.people.P.id],
    );
    const other = await page.context().browser()!.newContext({ baseURL: info.project.use.baseURL });
    try {
      const colleague = await other.newPage();
      await signIn(colleague, w, "P");
      await openContacts(colleague);
      await signIn(page, w, "T");
      await openContacts(page);
      await nameFilter(page).fill(name);
      await row(page, id)
        .getByRole("button", { name: `Việc với ${name}` })
        .click();
      await page.getByRole("menuitem", { name: W.erase }).click();
      await expect(eraseBox(page)).toContainText(name);
      const removed = await colleague.evaluate(
        async (c) => (await fetch(`/api/v1/contacts/${c}`, { method: "DELETE" })).status,
        id,
      );
      expect(removed).toBe(204);
      await pressAnswer(eraseBox(page).getByRole("button", { name: W.erase }));
      await expect(eraseBox(page)).toContainText(CONTACTS_COPY.erase.gone.removed(PEOPLE.P.name));
      await pressAnswer(eraseBox(page).getByRole("button", { name: FRAME_COPY.retry }));
      await expect(eraseBox(page)).toBeHidden();
      // Row 18e (was: «its number was not looked up», never done): the server compares a removed contact's own number,
      // nobody else keeps it, so the screen says done, and the scan agrees.
      await expect(notice(page, SAID.erased)).toBeVisible();
      expect(carries(await contactsText(w.company), "0900000017")).toBe(false);
    } finally {
      await other.close();
    }
  });

  test("lịch sử vẫn đúng: after the erase X's owner line reads erased with no number and no «…»; every history row keeps who and when; the number records a new owner", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "lich-su");
    for (const kind of ["Created", "PriceChanged", "StatusChanged"])
      await owner.query(
        `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles)
         values ($1, $2, $3, $4, '{ListAgent}')`,
        [w.company, w.x, kind, w.people.P.id],
      );
    for (const note of ["Chủ hẹn gọi lại", "Chủ giữ giá"])
      await owner.query(
        `insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles)
         values ($1, $2, 'PriceKept', $3, $4, '{ListAgent}')`,
        [w.company, w.x, note, w.people.P.id],
      );
    await owner.query(
      "insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values ($1, $2, $3, $4)",
      [w.company, w.x, w.l, w.people.P.id],
    );
    await owner.query(
      "insert into contact_phone_reveals (company_id, contact_id, user_id) values ($1, $2, $3)",
      [w.company, w.l, w.people.T.id],
    );
    const history = async () => {
      const out: Record<string, unknown[]> = {};
      for (const [table, where, params] of [
        ["listing_owners", "listing_id = $1 or contact_id = $2", [w.x, w.l]],
        ["listing_events", "listing_id = $1", [w.x]],
        ["owner_calls", "listing_id = $1", [w.x]],
        ["owner_phone_reveals", "listing_id = $1 or contact_id = $2", [w.x, w.l]],
        ["contact_phone_reveals", "contact_id = $1", [w.l]],
      ] as const)
        out[table] = (
          await owner.query(
            `select to_jsonb(x) as r from ${table} x where ${where} order by id`,
            params as unknown as string[],
          )
        ).rows.map((r: { r: unknown }) => r.r);
      return out;
    };
    // Positive control of the page scan: before the erase P's record of X carries L's name, and — once P presses «Hiện
    // số» — L's number, so the scan below would see either (S4-r1 t16). The press writes its reveal mark first: the
    // history is read after it, so the erase is shown to keep that mark too.
    await signIn(page, w, "P");
    const answersBefore = allAnswers(page);
    await openRecord(page, w.x);
    await expect(ownerLines(page)).toHaveCount(1);
    expect((await page.locator("body").textContent()) ?? "").toContain(L.name);
    // Control of the erased line below: a named owner's line has a number and one button, its «…».
    await expect(ownerLines(page).locator('[data-slot="owner-phone"]')).toHaveCount(1);
    await expect(ownerLines(page).getByRole("button")).toHaveCount(1);
    // «Hiện số» is an item of the owner line's «…» (row 13a).
    await ownerPart(page)
      .getByRole("button", { name: OWNER_COPY.moreOn(L.name) })
      .click();
    await page.getByRole("menuitem", { name: W.reveal }).click();
    await expect
      .poll(async () => carries((await page.locator("body").textContent()) ?? "", L.phones[0]!))
      .toBe(true);
    // Positive control of the answers' scan and of the lookup (sweep A8): before the erase the answers carry the name
    // and the number, and the number finds L.
    await expect.poll(() => answersBefore.bodies.some((t) => t.includes(L.name))).toBe(true);
    await expect.poll(() => answersBefore.bodies.some((t) => carries(t, L.phones[0]!))).toBe(true);
    const lookUp = async () =>
      (
        await page.request.post("/api/v1/contacts/lookup", { data: { phone: "0900 000 011" } })
      ).json();
    expect(await lookUp()).toMatchObject({ id: w.l });
    const before = await history();
    expect(Object.values(before).map((rows) => rows.length)).toEqual([1, 3, 2, 2, 1]);

    await signIn(page, w, "T");
    expect(await eraseOverApi(page, w.l)).toBe(200);
    expect(await history()).toEqual(before);

    await signIn(page, w, "P");
    const answers = allAnswers(page);
    await openRecord(page, w.x);
    await expect(ownerLines(page)).toHaveCount(1);
    const line = ownerLines(page).first();
    await expect(line).toContainText(SAID.erasedOwner);
    await expect(line.locator('[data-slot="owner-phone"]')).toHaveCount(0);
    await expect(line.getByRole("button")).toHaveCount(0);
    const body = (await page.locator("body").textContent()) ?? "";
    expect(body).not.toContain(L.name);
    expect(answers.bodies.length, "đã nhận câu trả lời của trang").toBeGreaterThan(0);
    expect(answers.unread, "câu trả lời không đọc được").toEqual([]);
    expect(await lookUp()).toEqual({ id: null });
    for (const text of [body, ...answers.bodies]) {
      expect(text).not.toContain(L.name);
      for (const n of L.phones) expect(carries(text, n), n).toBe(false);
    }

    // The number is free again: «Ghi chủ nhà» with it makes a new contact for X.
    await ownerPart(page)
      .locator('[data-slot="record-section-header"]')
      .getByRole("button", { name: W.addOwner })
      .click();
    await page.getByLabel(W.ownerName, { exact: true }).fill("[Tên] Chủ mới");
    await page.getByLabel(W.ownerPhone, { exact: true }).fill("0900 000 011");
    await ownerPart(page)
      .locator('[data-slot="record-section-header"]')
      .getByRole("button", { name: OWNER_COPY.save })
      .click();
    await expect(ownerLines(page)).toHaveCount(2);
    const fresh = await owner.query<{ id: string }>(
      "select id from contacts where company_id = $1 and phone_key = '0900000011'",
      [w.company],
    );
    expect(fresh.rows).toHaveLength(1);
    expect(fresh.rows[0]!.id).not.toBe(w.l);
  });

  test("ai xoá được tên và số: only the team lead has the item on L and N; the others get none and 403 from the API; the admin «Không đủ quyền»", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(360_000);
    const w = await world(info, "ai");
    const rowsBefore = await digest("contacts", w.company);
    // Sweep A4, S4-r7 t11: who has a «…» on which contact (its own, the team lead on every one), written before.
    const MENU = { P: [L], Q: [], K: [N], T: [L, N] } as const;
    for (const who of ["P", "Q", "K", "T"] as const) {
      await signIn(page, w, who);
      await openContacts(page);
      for (const c of [L, N]) {
        const items = await contactItems(
          page,
          c.name,
          MENU[who].some((own) => own === c),
        );
        if (who === "T") expect(items, `${who} ${c.name}`).toContain(W.erase);
        else expect(items, `${who} ${c.name}`).not.toContain(W.erase);
      }
      if (who === "T") continue;
      for (const id of [w.l, w.n])
        expect(await eraseOverApi(page, id), `${who} API ${id}`).toBe(403);
    }
    await signIn(page, w, "S");
    await page.goto("/contacts");
    await pageReady(page);
    await expect(page.getByRole("heading", { name: FRAME_COPY.forbidden.title })).toBeVisible();
    await expect(page.locator("tbody tr")).toHaveCount(0);
    for (const id of [w.l, w.n]) expect(await eraseOverApi(page, id), `S API ${id}`).toBe(403);
    expect(await digest("contacts", w.company), "không dòng nào đổi").toBe(rowsBefore);
  });

  test("dấu vết: the server's stdout and stderr during erase, refused writes and reads after carry no name, number, email or note of L and M", async ({
    browser,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    // A dev server of this test alone, so its whole output is read here (the run's own server writes to the runner).
    test.setTimeout(600_000);
    const w = await world(info, "dau-vet");
    const run = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
    const cache = join("node_modules", ".cache", "onehub-e2e-db", run);
    mkdirSync(cache, { recursive: true });
    const port = await new Promise<number>((resolve, reject) => {
      const s = createServer();
      s.once("error", reject);
      s.listen(0, "127.0.0.1", () => {
        const at = s.address();
        s.close(() => resolve(typeof at === "object" && at ? at.port : 0));
      });
    });
    const base = `http://127.0.0.1:${port}`;
    let log = "";
    const server: ChildProcess = spawn("npx", ["next", "dev", "-p", String(port)], {
      detached: true,
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        DATABASE_URL: APP_DB_URL,
        NEXT_DIST_DIR: join(cache, "next-dau-vet"),
        NEXT_TSCONFIG: join(cache, "tsconfig.json"),
        AUTH_SECRET: "e2e-only-secret",
        LOGIN_CODE_OUTBOX: OUTBOX,
        NEXT_PUBLIC_E2E_BUTTON_RECORD: "1",
      },
    });
    server.stdout!.on("data", (b: Buffer) => (log += b.toString("utf8")));
    server.stderr!.on("data", (b: Buffer) => (log += b.toString("utf8")));
    try {
      await expect
        .poll(
          async () => {
            try {
              return (await fetch(`${base}/login`)).status;
            } catch {
              return 0;
            }
          },
          { timeout: 240_000, intervals: [1_000] },
        )
        .toBe(200);
      // Positive control: a line the server writes with a sample number in it is caught by the digit scan.
      await fetch(`${base}/dau-vet-0900.000.098`).catch(() => undefined);
      await expect.poll(() => carries(log, "0900000098"), { timeout: 30_000 }).toBe(true);

      const page = await personPage(browser, w, "T", info, base);
      const answers = contactTraffic(page);
      // Positive control of the answers' scan: before the erase the list names L.
      const list = await page.request.get("/api/v1/contacts");
      expect(await list.text()).toContain(L.name);

      await openContacts(page);
      await nameFilter(page).fill(L.name);
      await page
        .getByRole("button", { name: `Việc với ${L.name}` })
        .first()
        .click();
      await page.getByRole("menuitem", { name: W.erase }).click();
      await dayInput(page).fill(vnDay(-1));
      await pressAnswer(eraseBox(page).getByRole("button", { name: W.erase }));
      await expect(notice(page, SAID.erased)).toBeVisible();
      expect(answers.sent.map((s) => s.what)).toContain(`POST /api/v1/contacts/${w.l}/erase`);

      // S4-r7 t7: L2, already removed, is reached by its whole number, which then goes with the erase. Its name and
      // number are looked for in the server's log only: the lookup's answer shows the team lead the name by design.
      await nameFilter(page).fill("");
      await phoneFilter(page).fill("0900 000 016");
      await row(page, w.l2)
        .getByRole("button", { name: `Việc với ${L2.name}` })
        .click();
      await page.getByRole("menuitem", { name: W.erase }).click();
      await pressAnswer(eraseBox(page).getByRole("button", { name: W.erase }));
      await expect(eraseBox(page)).toBeHidden();
      expect(answers.sent.at(-1)).toMatchObject({
        what: `POST /api/v1/contacts/${w.l2}/erase`,
        body: { phone: "0900 000 016" },
      });

      // AC-3: every write on L answers 409 erased.
      const v = await contactVersion(w.l);
      const refused = [
        await page.request.patch(`/api/v1/contacts/${w.l}`, { data: { version: v, notes: "x" } }),
        await page.request.post(`/api/v1/contacts/${w.l}/reveal`),
        await page.request.post(`/api/v1/contacts/${w.l}/merge`, {
          data: { from: w.n, version: v },
        }),
        await page.request.post(`/api/v1/contacts/${w.l}/erase`, {
          data: { version: v, requestedOn: vnDay(-1) },
        }),
      ];
      // AC-2 on the same server (sweep A6): the old number finds no one, and records a new owner of X.
      const lookedUp = await page.request.post("/api/v1/contacts/lookup", {
        data: { phone: "0900 000 011" },
      });
      expect(await lookedUp.json()).toEqual({ id: null });
      const reads = [
        lookedUp,
        await page.request.get("/api/v1/contacts"),
        await page.request.get(`/api/v1/listings/${w.x}/owners`),
      ];
      const added = await page.request.post(`/api/v1/listings/${w.x}/owners`, {
        data: { fullName: "[Tên] Chủ mới", phone: "0900 000 011", contactType: "Seller" },
      });
      expect(added.status(), await added.text()).toBe(201);
      for (const r of refused) {
        expect(r.status(), r.url()).toBe(409);
        expect(await r.json(), r.url()).toEqual({ error: "erased" });
      }
      for (const r of reads) expect(r.status(), r.url()).toBe(200);
      expect(answers.bodies.length, "đã nhận câu trả lời của trang").toBeGreaterThan(0);
      const texts = [
        ...answers.bodies,
        ...(await Promise.all([...refused, ...reads, added].map((r) => r.text()))),
      ];
      expect(answers.unread, "câu trả lời không đọc được").toEqual([]);
      await page.context().close();
      // The server has written what this flow made it write: its request lines name the erase, and the line of one last
      // request, sent after every other, is there too — so no later line is missed.
      await expect.poll(() => log.includes(`/api/v1/contacts/${w.l}/erase`)).toBe(true);
      await fetch(`${base}/dau-vet-dong-cuoi`).catch(() => undefined);
      await expect.poll(() => log.includes("/dau-vet-dong-cuoi"), { timeout: 30_000 }).toBe(true);

      expect(log, "đối chứng: lệnh xoá L2 có dòng trong nhật ký").toContain(
        `/api/v1/contacts/${w.l2}/erase`,
      );
      expect(log).not.toContain(L2.name);
      expect(log.split("\n").some((line) => carries(line, L2.phones[0]!))).toBe(false);

      const gone = [L.name, M.name, w.lEmail, L.notes];
      for (const [what, text] of [
        ["nhật ký máy chủ", log],
        ...texts.map((t, i) => [`câu trả lời ${i}`, t] as const),
      ] as const) {
        for (const g of gone) expect(text.includes(g), `${what}: ${g}`).toBe(false);
        for (const n of [...L.phones, ...M.phones]) {
          // Line by line, so digits of two lines never join into one number.
          const hit = text.split("\n").some((line) => carries(line, n));
          expect(hit, `${what}: ${n}`).toBe(false);
        }
      }
    } finally {
      if (server.pid) {
        try {
          process.kill(-server.pid, "SIGTERM");
        } catch {
          // already gone
        }
      }
    }
  });

  test("sửa chủ nhà: P edits L from X's record with one PATCH carrying the version; the grid shows the new name; two sessions meet the conflict; Q and K may not", async ({
    page,
    browser,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(360_000);
    const w = await world(info, "sua");
    const v0 = await contactVersion(w.l);
    await signIn(page, w, "P");
    await openRecord(page, w.x);
    const sent = writesTo(page, /^\/api\/v1\/contacts\/[^/]+$/);
    await ownerPart(page)
      .getByRole("button", { name: OWNER_COPY.moreOn(L.name) })
      .click();
    await page.getByRole("menuitem", { name: W.edit }).click();
    await expect(ownerEdit(page)).toBeVisible();
    await ownerEdit(page).getByLabel(W.ownerName, { exact: true }).fill("[Tên] Chủ 01 Mới");
    await ownerEdit(page).getByRole("button", { name: "Thêm số" }).click();
    await ownerEdit(page).getByPlaceholder(PHONE_PLACEHOLDER).last().fill("0900 000 014");
    await ownerHead(page).getByRole("button", { name: SAID.save }).click();
    await expect(ownerEdit(page)).toHaveCount(0);
    await expect(ownerLines(page).filter({ hasText: "[Tên] Chủ 01 Mới" })).toHaveCount(1);
    expect(sent).toHaveLength(1);
    expect(sent[0]!.what).toBe(`PATCH /api/v1/contacts/${w.l}`);
    expect(sent[0]!.body).toMatchObject({ version: v0, fullName: "[Tên] Chủ 01 Mới" });
    expect((sent[0]!.body as { phones: string[] }).phones.map((n) => n.replace(/\D/g, ""))).toEqual(
      ["0900000011", "0900000012", "0900000014"],
    );
    await openContacts(page);
    await nameFilter(page).fill("[Tên] Chủ 01 Mới");
    await expect(row(page, w.l).locator('td[data-col-id="Contact.fullName"]')).toHaveText(
      "[Tên] Chủ 01 Mới",
    );

    // Two sessions: the team lead saves first, P's save from the older version meets the conflict.
    const lead = await personPage(browser, w, "T", info);
    // P on a phone too: the conflict's buttons are measured where the 44 px rule holds (S4-r6 t10).
    const phone = await personPage(browser, w, "P", info, undefined, { width: 360, height: 780 });
    for (const p of [page, lead, phone]) {
      await openRecord(p, w.x);
      await ownerPart(p)
        .getByRole("button", { name: OWNER_COPY.moreOn("[Tên] Chủ 01 Mới") })
        .click();
      await p.getByRole("menuitem", { name: W.edit }).click();
      await expect(ownerEdit(p)).toBeVisible();
    }
    await ownerEdit(lead).getByLabel(W.ownerName, { exact: true }).fill("[Tên] Chủ 01 Bản T");
    await ownerHead(lead).getByRole("button", { name: SAID.save }).click();
    await expect(ownerEdit(lead)).toHaveCount(0);
    await ownerEdit(page).getByLabel(W.ownerName, { exact: true }).fill("[Tên] Chủ 01 Bản P");
    await ownerHead(page).getByRole("button", { name: SAID.save }).click();
    await expect(ownerPart(page).locator('[data-slot="owner-conflict"]')).toContainText(
      SAID.conflict,
    );
    await ownerHead(phone).getByRole("button", { name: SAID.save }).click();
    const choices = ownerPart(phone).locator('[data-slot="owner-conflict"]').getByRole("button");
    await expect(choices).toHaveText(["Giữ bản của tôi", "Dùng bản mới"]);
    for (const b of [
      ...(await ownerHead(phone).getByRole("button").all()),
      ...(await ownerEdit(phone).getByRole("button").all()),
    ])
      expect((await b.boundingBox())!.height, (await b.textContent())!).toBeGreaterThanOrEqual(44);
    await phone.context().close();
    await lead.context().close();
    const name = (
      await owner.query<{ full_name: string }>("select full_name from contacts where id = $1", [
        w.l,
      ])
    ).rows[0]!.full_name;
    expect(name).toBe("[Tên] Chủ 01 Bản T");

    // Hỏi-6: Q keeps Y, whose owner N is K's: no «Sửa», and the PATCH is refused. K has no owner part; its PATCH too.
    await signIn(page, w, "Q");
    await openRecord(page, w.y);
    await ownerPart(page)
      .getByRole("button", { name: OWNER_COPY.moreOn(N.name) })
      .click();
    await expect(page.getByRole("menuitem").first()).toBeVisible();
    await expect(page.getByRole("menuitem", { name: W.edit })).toHaveCount(0);
    await page.keyboard.press("Escape");
    const q = await page.request.patch(`/api/v1/contacts/${w.n}`, {
      data: { version: await contactVersion(w.n), fullName: "[Tên] Q đổi" },
    });
    expect(q.status()).toBe(403);
    await signIn(page, w, "K");
    await openRecord(page, w.x);
    await expect(page.locator('[data-slot="listings-of-unit"]')).toBeVisible();
    await expect(ownerPart(page), "đầu khách không có phần Chủ nhà").toHaveCount(0);
    expect(await recordItems(page, X.code, true), "đầu khách mở «…» của hồ sơ").not.toContain(
      W.edit,
    );
    const k = await page.request.patch(`/api/v1/contacts/${w.l}`, {
      data: { version: await contactVersion(w.l), fullName: "[Tên] K đổi" },
    });
    expect(k.status()).toBe(403);
  });

  test("xoá căn: P removes X2 from its record head — Thôi sends nothing, one DELETE with the version, the record closes, the row leaves Bảng hàng, the row stays in the table", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "xoa-can");
    const v = await listingVersion(w.x2);
    await signIn(page, w, "P");
    // Positive control of the page scan: the inventory carries X2 before.
    expect(await (await page.request.get("/inventory")).text()).toContain(w.x2);
    /**
     * The grid draws the rows in view only: the filter of the unit column brings the one asked for into view. After a
     * removal the row leaves with the page's next read, a moment after the line that says so, so the count is waited for
     * (S4-r9): one that never comes fails.
     */
    const seeRows = async (unit: string, id: string, count: number, why: string) => {
      const filter = page.getByLabel(`Lọc cột ${W.unit}`).first();
      await filter.fill(unit);
      await expect(filter).toHaveValue(unit);
      await dungYen(page);
      await expect(row(page, id), why).toHaveCount(count);
    };
    await page.goto("/inventory");
    await regionReady(page);
    await pageReady(page);
    await seeRows(X2.unit, w.x2, 1, "đối chứng: trước khi xoá");
    await openRecord(page, w.x2);
    const sent = writesTo(page, /^\/api\/v1\/listings\/[^/]+$/);
    await recordMore(page, X2.code).click();
    const items = page.getByRole("menuitem");
    await expect(items.last()).toHaveText(W.removeListing);
    await expect(items.last()).toHaveAttribute("data-variant", "destructive");
    await items.last().click();
    await expect(confirmBox(page).getByRole("heading")).toHaveText(SAID.removeTitle);
    await expect(confirmBox(page).locator('[data-part="what"]')).toHaveText(
      SAID.removeWhat(X2.code),
    );
    await confirmBox(page).getByRole("button", { name: SAID.cancel }).click();
    await expect(confirmBox(page)).toBeHidden();
    expect(sent).toEqual([]);
    // S4-r6 t7: edited in this record a moment ago, the page not read again. The removal carries the version that save
    // made, so it is not refused as someone else's edit.
    await page.locator('[data-slot="record-edit"]').click();
    await page.locator('input[data-edit-field="legalStatus"]').fill("Sổ hồng lâu dài");
    await page.locator('[data-slot="record-edit-save"]').click();
    await expect.poll(() => listingVersion(w.x2)).toBe(v + 1);
    await expect(page.locator('[data-slot="record-edit-save"]')).toHaveCount(0);
    sent.length = 0;
    await recordMore(page, X2.code).click();
    await page.getByRole("menuitem", { name: W.removeListing }).click();
    await pressAnswer(confirmBox(page).getByRole("button", { name: W.removeListing }));
    await expect(page.locator('[data-slot="listing-record"]')).toHaveCount(0);
    await expect(notice(page, SAID.removed(X2.code))).toBeVisible();
    await expect(
      notice(page, SAID.removed(X2.code)).getByRole("button", { name: SAID.undo }),
    ).toHaveCount(0);
    expect(sent).toEqual([{ what: `DELETE /api/v1/listings/${w.x2}`, body: { version: v + 1 } }]);
    await seeRows(X.unit, w.x, 1, "đối chứng: căn khác vẫn còn");
    await seeRows(X2.unit, w.x2, 0, "căn vừa xoá rời lưới, không tải lại trang");
    expect(await (await page.request.get("/inventory")).text()).not.toContain(w.x2);
    const kept = await owner.query(
      `select l.removed_at is not null as removed, l.removed_by, u.open
         from listings l join listing_units u on u.listing_id = l.id where l.id = $1`,
      [w.x2],
    );
    expect(kept.rows).toEqual([{ removed: true, removed_by: w.people.P.id, open: false }]);
    // A second remove: not found.
    const again = await page.request.delete(`/api/v1/listings/${w.x2}`, {
      data: { version: v + 1 },
    });
    expect(again.status()).toBe(404);
  });

  test("căn đã xoá: X2 is nowhere for P, Q, K and the team lead — Bảng hàng, Hôm nay, its record, its owners, events and photos", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(360_000);
    const w = await world(info, "da-xoa");
    await signIn(page, w, "P");
    // Positive controls: before the remove, Bảng hàng and Hôm nay carry X2 and its owners answer (S4-r1 t18: the scan
    // of «/» below is shown to see X2 first).
    expect(await (await page.request.get("/inventory")).text()).toContain(w.x2);
    expect(await (await page.request.get("/")).text(), "Hôm nay mang X2 trước khi xoá").toContain(
      w.x2,
    );
    for (const part of ["owners", "events", "photos"])
      expect(
        (await page.request.get(`/api/v1/listings/${w.x2}/${part}`)).status(),
        `trước khi xoá: ${part}`,
      ).toBe(200);
    // The code input of «Thêm căn» finds X2's listing on offer, and the grid lets X2 be ticked for a customer.
    const openInventory = async () => {
      await page.goto("/inventory");
      await page.waitForLoadState("networkidle");
      await regionReady(page);
      await pageReady(page);
      await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
    };
    /** The grid holds one box per unit it can send; the filter of the unit column brings the one asked for into view. */
    const seeBoxes = async (code: string, count: number, why: string) => {
      await page.getByLabel(`Lọc cột ${W.unit}`).first().fill(code);
      await expect(page.getByLabel(`Lọc cột ${W.unit}`).first()).toHaveValue(code);
      await dungYen(page);
      await expect(tickOf(page, code), why).toHaveCount(count);
    };
    await openInventory();
    await openDraft(page);
    await codeInput(page).fill(X2_CODE);
    await expect(openRecordLink(page), "ô tìm mã thấy căn đang chào").toBeVisible();
    await dropDraft(page);
    await openInventory();
    await tickShown(page, X2.code);
    await expect(tickOf(page, X2.code)).toBeChecked();
    await seeBoxes(X2.code, 1, "trước khi xoá: chọn được để gửi");
    const del = await page.request.delete(`/api/v1/listings/${w.x2}`, {
      data: { version: await listingVersion(w.x2) },
    });
    expect(del.status()).toBe(204);
    for (const who of ["P", "Q", "K", "T"] as const) {
      await signIn(page, w, who);
      // «/» lists the viewer's own units, so its scan could only ever find X2 for P, who kept it; the others' pages are
      // read all the same.
      for (const path of ["/inventory", "/"]) {
        const res = await page.request.get(path);
        expect(res.status(), `${who} ${path}`).toBe(200);
        const text = await res.text();
        if (path === "/inventory") expect(text, `${who}: đối chứng`).toContain(w.x);
        expect(text, `${who} ${path}`).not.toContain(w.x2);
      }
      // A buyer agent may read the owners of no unit at all (row 13, E5): that refusal comes before any unit is looked
      // up, so it reads 403 for a removed unit as for a live one; every other read by id is not found.
      for (const part of ["owners", "events", "photos"])
        expect(
          (await page.request.get(`/api/v1/listings/${w.x2}/${part}`)).status(),
          `${who} ${part}`,
        ).toBe(who === "K" && part === "owners" ? 403 : 404);
      await page.goto(`/inventory?record=${w.x2}`);
      await expect(notice(page, SAID.staleLink), who).toBeVisible();
      await page.waitForLoadState("networkidle");
      await pageReady(page);
      await expect(page.locator('[data-slot="listing-record"]'), who).toHaveCount(0);
      await expect(page.locator("main"), who).not.toContainText(X2.unit);
      // The grid draws the rows in view only: each is asked for by the filter of the unit column, X as the control.
      const filter = page.getByLabel(`Lọc cột ${W.unit}`).first();
      await filter.fill(X.unit);
      await expect(row(page, w.x), `${who}: đối chứng`).toHaveCount(1);
      await filter.fill(X2.unit);
      await expect(row(page, w.x), `${who}: ô lọc đã chạy`).toHaveCount(0);
      await expect(row(page, w.x2), who).toHaveCount(0);
      // «Gửi cho khách» takes the units ticked on the grid: X can be ticked, X2 has no box.
      await openInventory();
      await expect(
        page.getByRole("checkbox", { name: new RegExp(`^${PICK_PREFIX}`) }).first(),
        `${who}: lưới cho chọn căn để gửi`,
      ).toBeVisible();
      await seeBoxes(X.code, 1, `${who}: đối chứng`);
      await seeBoxes(X2.code, 0, `${who}: căn đã xoá`);
      // The code input is for those who may add a unit: the code still names the unit, on offer nowhere.
      if (who === "K") continue;
      await openInventory();
      await openDraft(page);
      await codeInput(page).fill(X2_CODE);
      await expect(unitInput(page, "floor"), `${who}: mã vẫn chỉ đúng căn`).toBeVisible();
      await expect(openRecordLink(page), `${who}: không lần chào nào đang mở`).toHaveCount(0);
      await dropDraft(page);
    }
    const kept = await owner.query(
      "select (select count(*) from listings where id = $1)::int as listings",
      [w.x2],
    );
    expect(kept.rows[0]).toEqual({ listings: 1 });
  });

  test("ai xoá được căn: the record head's item by person and unit; the API refuses the others and changes nothing; the team lead removes an unkept unit", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(480_000);
    const w = await world(info, "ai-can");
    const units = [
      { key: "x2", id: w.x2, code: X2.code },
      { key: "y", id: w.y, code: Y.code },
      { key: "u", id: w.u, code: U.code },
      { key: "z", id: w.z, code: Z.code },
      { key: "v", id: w.v, code: V.code },
    ] as const;
    // Written before: who has «Xoá căn» on P's unit, Q's unit, the unkept one, the sold one and the one already sent to
    // a customer (P keeps both). The company admin opens every record and has the item on none (sweep A2, A3).
    const WANT: Record<Who, Record<(typeof units)[number]["key"], boolean>> = {
      P: { x2: true, y: false, u: false, z: false, v: false },
      Q: { x2: false, y: true, u: false, z: false, v: false },
      K: { x2: false, y: false, u: false, z: false, v: false },
      T: { x2: true, y: true, u: true, z: false, v: false },
      S: { x2: false, y: false, u: false, z: false, v: false },
    };
    // S4-r7 t11: who has the record's «…» at all, from ontology/actions.yaml: whoever adds units (createListing) has it on
    // every one; a buyer agent may only link an open unit elsewhere (updateListing), so not on the sold one; the company
    // admin does neither.
    const EVERY = { x2: true, y: true, u: true, z: true, v: true };
    const NONE = { x2: false, y: false, u: false, z: false, v: false };
    const MENU: typeof WANT = { P: EVERY, Q: EVERY, K: { ...EVERY, z: false }, T: EVERY, S: NONE };
    const WHY: Partial<Record<(typeof units)[number]["key"], string>> = {
      z: "closed",
      v: "shared",
    };
    // V: P has the item until the real send command puts the unit in a customer's link.
    await signIn(page, w, "P");
    await openRecord(page, w.v);
    expect(await recordItems(page, V.code, true), "đối chứng: trước khi gửi").toContain(
      W.removeListing,
    );
    const sent = await page.request.post("/api/v1/share-links", { data: { listingIds: [w.v] } });
    expect(sent.status(), await sent.text()).toBe(201);
    const before = await digest("listings", w.company);
    for (const who of ["P", "Q", "K", "T", "S"] as const) {
      await signIn(page, w, who);
      for (const u of units) {
        await openRecord(page, u.id);
        const items = await recordItems(page, u.code, MENU[who][u.key]);
        expect(items.includes(W.removeListing), `${who} ${u.key}`).toBe(WANT[who][u.key]);
        if (WANT[who][u.key]) continue;
        const res = await page.request.delete(`/api/v1/listings/${u.id}`, {
          data: { version: await listingVersion(u.id) },
        });
        // The sold unit and the sent one are blocked for the one who could remove them otherwise; the rest are refused
        // by right.
        const reason = who === "P" || who === "T" ? WHY[u.key] : undefined;
        if (reason) {
          expect(res.status(), `${who} ${u.key}`).toBe(409);
          expect(await res.json(), `${who} ${u.key}`).toEqual({ error: "blocked", reason });
        } else {
          // S4-r1 t17: pinned — app.remove_listing answers «forbidden» before it reads the version or the status
          // (migration 044), so a refusal by right is 403 whatever the unit, never a 409.
          expect(res.status(), `${who} ${u.key}`).toBe(403);
          expect(await res.json(), `${who} ${u.key}`).toEqual({ error: "forbidden" });
        }
      }
    }
    expect(await digest("listings", w.company), "không dòng nào đổi").toBe(before);
    // Positive control: the team lead's DELETE of the unkept unit goes through.
    await signIn(page, w, "T");
    const ok = await page.request.delete(`/api/v1/listings/${w.u}`, {
      data: { version: await listingVersion(w.u) },
    });
    expect(ok.status()).toBe(204);
  });

  // S4-r6 t6: a unit has several listings and each has its own holder. X's current one is Q's here and its earlier one
  // P's: the item follows the listing the body turned to, and the server judges the listing it is asked about.
  test("ai xoá được căn: turned to an earlier listing, the item is its holder's; the API refuses the holder of the current one", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "lan-truoc");
    const upi = DATA.listingUnits.find((u) => u.listingId === X.sample)!.upi;
    const before = DATA.earlier.find(
      (l) =>
        l.standardStatus === "Withdrawn" &&
        DATA.listingUnits.some((u) => u.listingId === l.id && u.upi === upi),
    )!;
    const earlier = companyListingId(w.company, before.id);
    for (const [listing, who] of [
      [w.x, "Q"],
      [earlier, "P"],
    ] as const)
      await owner.query(
        "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where id = $1",
        [listing, w.people[who].id, PEOPLE[who].name],
      );
    // Written before: the item on the current listing, then on the earlier one.
    const WANT = { P: [false, true], Q: [true, false], T: [true, true] } as const;
    for (const who of ["P", "Q", "T"] as const) {
      await signIn(page, w, who);
      await openRecord(page, w.x);
      const now = (await recordItems(page, X.code, true)).includes(W.removeListing);
      const lines = page.locator('[data-slot="listings-of-unit"]');
      const inView = lines.locator('[data-slot="listing-in-view"]');
      const first = await inView.textContent();
      await lines
        .getByRole("listitem")
        .filter({ hasText: label("StatusWithdrawn") })
        .locator('[data-slot="listing-other"]')
        .click();
      await expect(inView, `${who}: hồ sơ đã quay sang lần chào trước`).not.toHaveText(first!);
      const then = (await recordItems(page, X.code, true)).includes(W.removeListing);
      expect([now, then], who).toEqual(WANT[who]);
    }
    // Q keeps the current listing only: the earlier one is refused by right and does not change.
    await signIn(page, w, "Q");
    const rows = await digest("listings", w.company);
    const no = await page.request.delete(`/api/v1/listings/${earlier}`, {
      data: { version: await listingVersion(earlier) },
    });
    expect(no.status()).toBe(403);
    expect(await digest("listings", w.company), "không dòng nào đổi").toBe(rows);
    // Positive control: its holder removes it, and the unit's current listing stays.
    await signIn(page, w, "P");
    const yes = await page.request.delete(`/api/v1/listings/${earlier}`, {
      data: { version: await listingVersion(earlier) },
    });
    expect(yes.status()).toBe(204);
    const left = await owner.query<{ id: string; gone: boolean }>(
      "select id, removed_at is not null as gone from listings where id = any ($1)",
      [[w.x, earlier]],
    );
    expect(Object.fromEntries(left.rows.map((r) => [r.id, r.gone]))).toEqual({
      [w.x]: false,
      [earlier]: true,
    });
  });

  // E10's fifth state, ST-inventory-chu-nha-da-xoa, which the sample company cannot open: at the four widths, light and
  // dark, the owner line reads the erased word, no number, no «…», nothing runs past its box, axe has nothing serious.
  test("bốn khổ: the owner erased on request in the unit record's owner part, light and dark, axe", async ({
    page,
  }, info) => {
    test.setTimeout(240_000);
    const w = await world(info, "kho");
    await signIn(page, w, "T");
    expect(await eraseOverApi(page, w.l)).toBe(200);
    await signIn(page, w, "P");
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openRecord(page, w.x);
      await ownerPart(page).scrollIntoViewIfNeeded();
      const line = ownerLines(page).first();
      await expect(line).toContainText(SAID.erasedOwner);
      await expect(line.locator('[data-slot="owner-phone"]')).toHaveCount(0);
      await expect(line.getByRole("button")).toHaveCount(0);
      await dungYen(page);
      const spill = await page.evaluate(() => {
        const doc = document.documentElement;
        const part = document.querySelector('[data-slot="record-owner"]')!;
        const box = part.getBoundingClientRect();
        const out: string[] = [];
        if (doc.scrollWidth > doc.clientWidth + 1) out.push("trang cuộn ngang");
        for (const el of part.querySelectorAll<HTMLElement>('[data-slot="owner-line"] *')) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && (r.right > box.right + 1 || r.left < box.left - 1))
            out.push(`ra ngoài: ${(el.textContent ?? "").slice(0, 30)}`);
        }
        return out;
      });
      expect(spill, scheme).toEqual([]);
      await page.mouse.move(0, 0);
      const r = await new AxeBuilder({ page })
        .withTags(AXE_TAGS)
        .include('[data-slot="record-owner"]')
        .exclude("nextjs-portal")
        .analyze();
      expect(
        r.violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => `${v.id}: ${v.nodes.map((n) => String(n.target)).join(" | ")}`),
        scheme,
      ).toEqual([]);
      const dir = process.env["SHOTS_DIR"];
      if (dir && scheme === "light") {
        mkdirSync(dir, { recursive: true });
        await chupAnh(page, { path: join(dir, `E10U-chu-nha-da-xoa-${info.project.name}.png`) });
      }
    }
  });
});
