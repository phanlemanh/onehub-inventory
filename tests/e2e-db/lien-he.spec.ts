// Row 13a (lien-he-tren-luoi, _acceptance/lien-he-tren-luoi/evals.yaml), signed in, on the lane's Postgres: the Contacts
// screen with real sessions and the real door of /api/v1/contacts. The list read on the server (E1), the reveal of the
// agent who keeps the unit and the refusal of the buyer agent (E2), the name edited in its cell and two sessions saving
// the same contact (E4), merging (E6), who may do what among five people (E7), finding a contact by a whole number
// (E12). The same screen without a server is tests/e2e/lien-he.spec.ts. Test data only: «[Tên]» and 0900 000 0xx.
import { existsSync, readFileSync } from "node:fs";

import { expect, test, type Browser, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { CONTACT_TYPES } from "../../src/modules/contacts";
import { CONTACTS_COPY as C } from "../../src/modules/contacts/ui/contacts-copy";
import { companyListingId, seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { pageReady, themKieu } from "../e2e/sua-trang";
import { shellReady } from "./dang-nhap-vai";
import { sampleCodeOf } from "./ma-can-mau";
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
  create: label("CreateContact"),
  save: label("SaveContact"),
  edit: label("Edit"),
  remove: label("RemoveContact"),
  merge: label("MergeContacts"),
  mergeWith: label("MergeContactWith"),
  reveal: label("RevealOwnerPhone"),
  fullName: label("ContactFullName"),
  phones: label("ContactPhones"),
  notes: label("ContactNotes"),
};

const DATA = sampleInventoryData();
/** Two sample listings: R keeps X, Q keeps Y. */
const X = DATA.current[0]!;
const Y = DATA.current[1]!;

type Who = "P" | "Q" | "R" | "K" | "T" | "S";
const PEOPLE: Record<Who, { role: string; name: string }> = {
  P: { role: "ListAgent", name: "[Tên] Đầu chủ P" },
  Q: { role: "ListAgent", name: "[Tên] Đầu chủ Q" },
  R: { role: "ListAgent", name: "[Tên] Đầu chủ R" },
  K: { role: "BuyerAgent", name: "[Tên] Đầu khách K" },
  T: { role: "TeamLead", name: "[Tên] Trưởng nhóm" },
  S: { role: "CompanyAdmin", name: "[Tên] Quản trị sàn" },
};

/** L: P's contact, owner of X (kept by R). M: K's contact, owner of Y (kept by Q). N: P's contact, owner of nothing. */
const L = { name: "[Tên] Chủ L", phones: ["0900000031", "0900000032"] };
/** M was K's buyer before it became the owner of Y: a seller and a buyer, so a merge into L brings two types. */
const M = { name: "[Tên] Chủ M", phones: ["0900000033"], types: ["Seller", "Buyer"] };
const N = { name: "[Tên] Khách N", phones: ["0900000035"] };
const ALL_NUMBERS = [...L.phones, ...M.phones, ...N.phones];
/** The conflict's words, written here as design.md §3 says them, not read from the copy file under test (E4). */
const CONFLICT = {
  why: "[Tên] Trưởng nhóm vừa sửa liên hệ này.",
  keepMine: "Giữ bản của tôi",
  useTheirs: "Dùng bản mới",
};

interface World {
  company: string;
  people: Record<Who, { id: string; email: string }>;
  x: string;
  y: string;
  l: string;
  m: string;
  n: string;
}

/** A company with the sample inventory, six people and the two contacts L and M. */
async function world(info: TestInfo, tag: string): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[MAU liên hệ ${stamp}]`,
    ])
  ).rows[0]!.id;
  const people = {} as World["people"];
  for (const who of Object.keys(PEOPLE) as Who[]) {
    const email = `lh-${who.toLowerCase()}-${stamp}@example.test`;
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
  const x = companyListingId(company, X.id);
  const y = companyListingId(company, Y.id);
  for (const [listing, who] of [
    [x, "R"],
    [y, "Q"],
  ] as const)
    await owner.query(
      "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where id = $1",
      [listing, people[who].id, PEOPLE[who].name],
    );
  const contact = async (
    c: { name: string; phones: string[]; types?: string[] },
    by: Who,
    listing?: string,
  ) => {
    const id = crypto.randomUUID();
    await owner.query(
      `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member)
       values ($1, $2, $3, $4, $5, $6, $7, $7)`,
      [
        id,
        company,
        c.name,
        c.types ?? (listing ? ["Seller"] : ["Buyer"]),
        c.phones.join(", "),
        c.phones[0],
        people[by].id,
      ],
    );
    if (listing)
      await owner.query(
        `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
       values ($1, $2, $3, $4, 'Seller', $5)`,
        [crypto.randomUUID(), company, id, listing, people[by].id],
      );
    return id;
  };
  const l = await contact(L, "P", x);
  const m = await contact(M, "K", y);
  const n = await contact(N, "P");
  return { company, people, x, y, l, m, n };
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

async function openContacts(page: Page, query = ""): Promise<void> {
  await page.goto(`/contacts${query}`);
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

const compact = (text: string) => text.replace(/[\s.\-\u00a0]/g, "").replace(/\+84/g, "0");
/**
 * E2's digit scan: a text with every character that is not a digit taken out, searched for a number's last nine digits,
 * so «0900 000 031», «+84 900 000 031», «0900.000.031» and «0900-000-031» are all caught.
 */
const digits = (text: string) => text.replace(/\D/g, "");
const carries = (text: string, number: string) => digits(text).includes(number.slice(1));

/** Every answer the page receives (the page itself and every fetch), as text, from the moment this is called. */
function allAnswers(page: Page): string[] {
  const bodies: string[] = [];
  page.on("response", async (r) => {
    if (["document", "fetch", "xhr"].includes(r.request().resourceType()))
      bodies.push(await r.text().catch(() => ""));
  });
  return bodies;
}
const row = (page: Page, id: string) => page.locator(`tbody tr[data-row-id="${id}"]`);
const record = (page: Page) => page.locator('[data-slot="contact-record"]');
const nameFilter = (page: Page) => page.getByLabel(`Lọc cột ${W.fullName}`);
const phoneFilter = (page: Page) => page.getByLabel(`Lọc cột ${W.phones}`);

/** Every request the page sends to /api/v1/contacts, as «METHOD path», and every answer's body. */
function contactTraffic(page: Page): { sent: string[]; bodies: string[] } {
  const seen = { sent: [] as string[], bodies: [] as string[] };
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (url.pathname.startsWith("/api/v1/contacts"))
      seen.sent.push(`${r.method()} ${url.pathname}`);
  });
  page.on("response", async (r) => {
    if (new URL(r.url()).pathname.startsWith("/api/v1/contacts"))
      seen.bodies.push(await r.text().catch(() => ""));
  });
  return seen;
}

async function openMenu(page: Page, name: string): Promise<void> {
  await nameFilter(page).fill(name);
  await page
    .getByRole("button", { name: `Việc với ${name}` })
    .first()
    .click();
  await expect(page.getByRole("menu")).toBeVisible();
}

const ONE_WIDTH = "1440";
const TWO = new Set(["360", "1440"]);

test.describe("lien-he (Postgres của dãy)", () => {
  test("danh sách: the list is read on the server, masked; no request to /api/v1/contacts on load", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    const w = await world(info, "ds");
    await signIn(page, w, "P");
    const traffic = contactTraffic(page);
    await openContacts(page);
    await expect(row(page, w.l)).toHaveCount(1);
    await expect(row(page, w.m)).toHaveCount(1);
    await expect(row(page, w.l).locator('td[data-col-id="custom.phone"]')).toHaveText(
      /^•••• ••• 031 \+1 số$/,
    );
    const html = compact(await page.content());
    for (const n of ALL_NUMBERS) expect(html, n).not.toContain(n);
    expect(traffic.sent).toEqual([]);
    // Signed in with viewContacts, the side bar has the Contacts entry and its second column, one line per type (the
    // side bar is open from 768 px; below, the shell's menu holds it, measured by the shell's own suite).
    if (page.viewportSize()!.width >= 768) {
      const second = page.getByRole("navigation", { name: label("Contact") });
      await expect(second).toBeVisible();
      await expect(page.locator('a[href="/contacts"]').first()).toBeVisible();
      for (const t of CONTACT_TYPES)
        await expect(second.locator(`a[href="/contacts?loai=${t}"]`)).toBeVisible();
    }
    // The seven columns in order (AC-1), read from the server's list as on the sample page.
    const headers = await page.locator("thead th").evaluateAll((ths) =>
      ths
        .filter((th) => {
          const id = th.getAttribute("data-col-id") ?? th.id ?? "";
          return !/row-number|actions/.test(id) && th.querySelector("button");
        })
        .map((th) => (th.querySelector("button")?.textContent ?? "").trim()),
    );
    expect(headers).toEqual(
      [
        "ContactFullName",
        "ContactTypes",
        "ContactPhones",
        "OwnerOfUnits",
        "ContactOwnerMember",
        "LeadSource",
        "OriginalEntryTimestamp",
      ].map((k) => label(k as Parameters<typeof label>[0])),
    );
    // No search box; the foot counts the three rows; the name filter folds accents: «chu» keeps L and M («Chủ»).
    await expect(page.locator('[data-slot="data-region"] [role="searchbox"]')).toHaveCount(0);
    await expect(page.locator('[data-slot="data-region"] input[type="search"]')).toHaveCount(0);
    const foot = page.locator('[data-slot="region-footer-count"]');
    await expect(foot).toContainText("3");
    await nameFilter(page).fill("chu");
    await expect(row(page, w.n)).toHaveCount(0);
    await expect(row(page, w.l)).toHaveCount(1);
    await expect(row(page, w.m)).toHaveCount(1);
    await expect(foot).toContainText("2");
    await nameFilter(page).fill("");
    // The buyers' line of the second column: M (a seller and a buyer) and N stay, L (a seller only) leaves; the crumb
    // says «Người mua».
    await openContacts(page, "?loai=Buyer");
    await expect(page.locator('[data-slot="page-header-place"]')).toHaveText(label("Buyer"));
    await expect(row(page, w.m)).toHaveCount(1);
    await expect(row(page, w.n)).toHaveCount(1);
    await expect(row(page, w.l)).toHaveCount(0);
    expect(traffic.sent).toEqual([]);
  });

  test("hiện số: R, who keeps X, reveals L with one POST and one mark; K gets no «Hiện số» for M and 403 from the API", async ({
    page,
    browser,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    const w = await world(info, "hs");
    await signIn(page, w, "R");
    const traffic = contactTraffic(page);
    const answered = allAnswers(page);
    await openContacts(page, `?record=${w.l}`);
    await expect(record(page)).toBeVisible();
    // Đối chứng dương: each way a number may be written is caught by the scan, inside a page and alone.
    for (const v of ["0900 000 031", "+84 900 000 031", "0900.000.031", "0900-000-031"]) {
      expect(carries(v, L.phones[0]!), v).toBe(true);
      expect(carries(`<p data-x="a1">gọi ${v} nhé</p>`, L.phones[0]!), v).toBe(true);
    }
    expect(carries("•••• ••• 031 +1 số", L.phones[0]!)).toBe(false);
    const before = await page.content();
    for (const n of ALL_NUMBERS) expect(carries(before, n), n).toBe(false);
    expect(answered.length).toBeGreaterThan(0);
    for (const [i, body] of answered.entries())
      for (const n of ALL_NUMBERS) expect(carries(body, n), `answer ${i}: ${n}`).toBe(false);
    await record(page).getByRole("button", { name: W.reveal }).click();
    await expect(record(page).locator(`a[href="tel:${L.phones[0]}"]`)).toBeVisible();
    expect(traffic.sent).toEqual([`POST /api/v1/contacts/${w.l}/reveal`]);
    const marks = await owner.query<{ user_id: string }>(
      "select user_id from contact_phone_reveals where contact_id = $1",
      [w.l],
    );
    expect(marks.rows.map((r) => r.user_id)).toEqual([w.people.R.id]);
    const where = await page.evaluate(() => ({
      href: location.href,
      stored: [localStorage, sessionStorage]
        .flatMap((st) => Array.from({ length: st.length }, (_, i) => st.getItem(st.key(i)!) ?? ""))
        .join(" "),
    }));
    expect(carries(where.href, L.phones[0]!)).toBe(false);
    expect(carries(where.stored, L.phones[0]!)).toBe(false);
    // Opened again, the record is masked once more: the number lives in that one answer only (E2).
    await openContacts(page, `?record=${w.l}`);
    await expect(record(page)).toBeVisible();
    await expect(record(page).getByRole("button", { name: W.reveal })).toBeVisible();
    const again = await page.content();
    for (const n of ALL_NUMBERS) expect(carries(again, n), `again ${n}`).toBe(false);

    // Q (a list agent who neither made L nor keeps X) and K (a buyer agent) get no «Hiện số» for L.
    for (const who of ["Q", "K"] as const) {
      const other = await personPage(browser, w, who, info);
      await openContacts(other, `?record=${w.l}`);
      await expect(record(other), who).toBeVisible();
      // The masked line first: «no Hiện số» read before the numbers' field is drawn would hold for any record.
      await expect(
        record(other)
          .getByText(/•••• ••• \d{3}/)
          .first(),
        who,
      ).toBeVisible();
      await expect(record(other).getByRole("button", { name: W.reveal }), who).toHaveCount(0);
      for (const n of L.phones)
        expect(carries(await other.content(), n), `${who} ${n}`).toBe(false);
      await other.context().close();
    }

    // K made M, then M became the owner of Y, which Q keeps: K no longer sees M's numbers (Hỏi-2, the owner's word).
    const k = await personPage(browser, w, "K", info);
    await openContacts(k, `?record=${w.m}`);
    await expect(record(k)).toBeVisible();
    await expect(
      record(k)
        .getByText(/•••• ••• \d{3}/)
        .first(),
    ).toBeVisible();
    await expect(record(k).getByRole("button", { name: W.reveal })).toHaveCount(0);
    const answers = await k.evaluate(async (id) => {
      const reveal = await fetch(`/api/v1/contacts/${id}/reveal`, { method: "POST" });
      const patch = await fetch(`/api/v1/contacts/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ version: 1, phones: ["0900000034"] }),
      });
      return [reveal.status, patch.status];
    }, w.m);
    expect(answers).toEqual([403, 403]);
    await k.context().close();
  });

  test("sửa: the team lead renames L in its cell, one PATCH without numbers; P, in charge of L that R keeps, gets no editor; two sessions on N meet the conflict", async ({
    page,
    browser,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    const w = await world(info, "sua");
    const name = (p: Page) => row(p, w.l).locator('td[data-col-id="Contact.fullName"]');
    const editor = (p: Page) => p.getByRole("textbox", { name: W.fullName, exact: true });

    // P is in charge of L, but L owns X, which R keeps: P may not change its name or numbers (Hỏi-2).
    await signIn(page, w, "P");
    const mine = contactTraffic(page);
    await openContacts(page);
    await name(page).click({ position: { x: 4, y: 4 } });
    await page.keyboard.press("F2");
    // The key reached the cell (it is the selected one), so «no editor» is the answer, not a key lost on the way.
    await expect(name(page)).toHaveAttribute("data-cell-focused", /.*/);
    await expect(editor(page)).toHaveCount(0);
    await openMenu(page, L.name);
    await expect(page.getByRole("menuitem", { name: W.edit, exact: true })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await openContacts(page, `?record=${w.l}`);
    await expect(record(page)).toBeVisible();
    await expect(record(page).getByRole("button", { name: W.edit })).toHaveCount(0);
    expect(mine.sent).toEqual([]);

    const t = await personPage(browser, w, "T", info);
    const theirs = contactTraffic(t);
    await openContacts(t);
    await name(t).click({ position: { x: 4, y: 4 } });
    await t.keyboard.press("F2");
    await editor(t).fill("[Tên] Chủ L đổi");
    await editor(t).press("Enter");
    await expect(name(t)).toHaveText("[Tên] Chủ L đổi");
    expect(theirs.sent).toEqual([`PATCH /api/v1/contacts/${w.l}`]);
    const after = await owner.query<{ phones: string; version: number; updated_by: string }>(
      "select phones, version, updated_by from contacts where id = $1",
      [w.l],
    );
    expect(after.rows[0]).toEqual({
      phones: L.phones.join(", "),
      version: 2,
      updated_by: w.people.T.id,
    });
    // The new name is the one the unit's record says: X's «Chủ nhà» part reads the contact, not a copy (AC-4).
    await t.goto(`/inventory?record=${w.x}`);
    await t.waitForLoadState("networkidle");
    await regionReady(t);
    await pageReady(t);
    await expect(t.locator('[data-slot="listing-record"]')).toBeVisible();
    await expect(
      t
        .locator('[data-slot="record-owner"] [data-slot="owner-line"]')
        .filter({ hasText: "[Tên] Chủ L đổi" }),
    ).toHaveCount(1);

    // Two sessions open the edit of N, which owns no unit; T saves first, P's save from the older version meets T's.
    for (const p of [page, t]) {
      await openContacts(p, `?record=${w.n}`);
      await record(p).getByRole("button", { name: W.edit }).click();
      await expect(record(p)).toHaveAttribute("data-record-mode", "edit");
    }
    await record(t).getByLabel(W.notes, { exact: true }).fill("[Tên] ghi chú của trưởng nhóm");
    await t.getByRole("button", { name: W.save }).click();
    await expect(record(t)).toHaveAttribute("data-record-mode", "read");
    await record(page).getByLabel(W.notes, { exact: true }).fill("[Tên] ghi chú của P");
    await page.getByRole("button", { name: W.save }).click();
    const conflict = record(page).locator('[data-slot="contact-conflict"]');
    await expect(conflict).toContainText(CONFLICT.why);
    await expect(conflict.getByRole("button", { name: CONFLICT.keepMine })).toBeVisible();
    await expect(conflict.getByRole("button", { name: CONFLICT.useTheirs })).toBeVisible();
    await t.context().close();
  });

  test("sửa — hai phiên trên điện thoại: P and the team lead edit N; P's save meets the conflict, typed notes kept, 44 px choices", async ({
    page,
    browser,
  }, info) => {
    test.skip(!["360", "414"].includes(info.project.name), "360 and 414");
    const w = await world(info, "sua-dt");
    await signIn(page, w, "P");
    const t = await personPage(browser, w, "T", info);
    for (const p of [page, t]) {
      await openContacts(p, `?record=${w.n}`);
      await record(p).getByRole("button", { name: W.edit }).click();
      await expect(record(p)).toHaveAttribute("data-record-mode", "edit");
    }
    await record(t).getByLabel(W.notes, { exact: true }).fill("[Tên] ghi chú của trưởng nhóm");
    await t.getByRole("button", { name: W.save }).click();
    await expect(record(t)).toHaveAttribute("data-record-mode", "read");
    await record(page).getByLabel(W.notes, { exact: true }).fill("[Tên] ghi chú của P");
    await page.getByRole("button", { name: W.save }).click();
    const conflict = record(page).locator('[data-slot="contact-conflict"]');
    await expect(conflict).toContainText(CONFLICT.why);
    await expect(record(page).getByLabel(W.notes, { exact: true })).toHaveValue(
      "[Tên] ghi chú của P",
    );
    for (const choice of [CONFLICT.keepMine, CONFLICT.useTheirs]) {
      const button = conflict.getByRole("button", { name: choice });
      await expect(button).toBeVisible();
      const target = await button.evaluate(
        (el) => (el.closest('[data-slot="touch-target"]') ?? el).getBoundingClientRect().height,
      );
      expect(target, choice).toBeGreaterThanOrEqual(44);
    }
    await t.context().close();
  });

  test("gộp: the team lead merges M into L, one POST, M leaves the grid and points at L", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    const w = await world(info, "gop");
    await signIn(page, w, "T");
    const traffic = contactTraffic(page);
    await openContacts(page);
    await openMenu(page, L.name);
    await page.getByRole("menuitem", { name: W.mergeWith }).click();
    const box = page.getByRole("dialog").filter({ hasText: C.merge.description(L.name) });
    await expect(box).toContainText("không hoàn tác được");
    await box.getByPlaceholder(C.merge.search).fill(M.name);
    await box.getByRole("option", { name: M.name }).click();
    const preview = box.locator('[data-slot="contact-merge-preview"]');
    await expect(preview).toContainText(L.name);
    await expect(preview).toContainText(`${label("Seller")}, ${label("Buyer")}`);
    await expect(preview).toContainText("•••• ••• 031, •••• ••• 033");
    // The units L and M own, by the whole codes the screens show (row BH-2), worked out from the sample catalog.
    await expect(preview).toContainText(`${sampleCodeOf(X.id)}, ${sampleCodeOf(Y.id)}`);
    expect(traffic.sent).toEqual([]);
    await box.getByRole("button", { name: W.merge }).click();
    await expect(box).toBeHidden();
    await nameFilter(page).fill("");
    await expect(row(page, w.l)).toHaveCount(1);
    await expect(row(page, w.m)).toHaveCount(0);
    expect(traffic.sent).toEqual([`POST /api/v1/contacts/${w.l}/merge`]);
    const gone = await owner.query<{ merged_into: string; removed: boolean }>(
      "select merged_into, removed_at is not null as removed from contacts where id = $1",
      [w.m],
    );
    expect(gone.rows[0]).toEqual({ merged_into: w.l, removed: true });
  });

  test("xoá bị từ chối: N becomes an owner after P opened the list; the DELETE is refused and the screen says why, never «Đã xoá»", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    const w = await world(info, "xoa-tu-choi");
    await signIn(page, w, "P");
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const traffic = contactTraffic(page);
    await openContacts(page);
    // Someone records N as the owner of Y meanwhile: P's list still shows N with no unit, so the confirmation opens.
    await owner.query(
      `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
       values ($1, $2, $3, $4, 'Seller', $5)`,
      [crypto.randomUUID(), w.company, w.n, w.y, w.people.Q.id],
    );
    await openMenu(page, N.name);
    await page.getByRole("menuitem", { name: W.remove }).click();
    const ask = page.locator('[data-slot="confirm-change"]');
    await pressAnswer(ask.getByRole("button", { name: W.remove }));
    await expect(page.getByText(C.stillOwner.why(N.name, 1))).toBeVisible();
    await expect(page.getByText(C.removed(N.name))).toHaveCount(0);
    await expect(row(page, w.n)).toHaveCount(1);
    expect(traffic.sent).toEqual([`DELETE /api/v1/contacts/${w.n}`]);
    const kept = await owner.query<{ removed: boolean }>(
      "select removed_at is not null as removed from contacts where id = $1",
      [w.n],
    );
    expect(kept.rows[0]).toEqual({ removed: false });
    expect(errors).toEqual([]);
  });

  test("ai làm được gì: five sessions, the buttons each one gets, and the admin's «Không đủ quyền»", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "ai");
    const want: Record<"P" | "Q" | "K" | "T", { remove: boolean; merge: boolean }> = {
      P: { remove: true, merge: false },
      Q: { remove: false, merge: false },
      K: { remove: false, merge: false },
      T: { remove: true, merge: true },
    };
    for (const who of Object.keys(want) as (keyof typeof want)[]) {
      await signIn(page, w, who);
      await openContacts(page);
      await expect(
        page.locator('[data-slot="page-header"]').getByText(W.create),
        who,
      ).toBeVisible();
      await expect(row(page, w.l), who).toHaveCount(1);
      await nameFilter(page).fill(L.name);
      const more = page.getByRole("button", { name: `Việc với ${L.name}` }).first();
      if (!want[who].remove && !want[who].merge) {
        // No item of «…» for this person: either no «…», or one without remove and merge.
        if ((await more.count()) === 0) continue;
      }
      await more.click();
      // The menu first: a count of 0 read before it opens holds for any menu (round 8 self-check, E7 red direction).
      await expect(page.getByRole("menu"), who).toBeVisible();
      await expect(page.getByRole("menuitem").first(), who).toBeVisible();
      await expect(page.getByRole("menuitem", { name: W.remove }), who).toHaveCount(
        want[who].remove ? 1 : 0,
      );
      await expect(page.getByRole("menuitem", { name: W.mergeWith }), who).toHaveCount(
        want[who].merge ? 1 : 0,
      );
      await page.keyboard.press("Escape");
    }
    await signIn(page, w, "S");
    await page.goto("/contacts");
    await pageReady(page);
    await expect(page.getByRole("heading", { name: FRAME_COPY.forbidden.title })).toBeVisible();
    await expect(page.locator("tbody tr")).toHaveCount(0);
    // No region, so no head with a count, and no number anywhere in the main area.
    await expect(page.locator('[data-slot="data-region"]')).toHaveCount(0);
    await expect(page.locator('[data-slot="region-footer-count"]')).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText(/\d+ dòng/);
  });

  test("tra số: K types L's number three ways; one POST …/lookup each, nothing in the address, the one row; «031» asks nothing", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    const w = await world(info, "tra");
    await signIn(page, w, "K");
    const traffic = contactTraffic(page);
    await openContacts(page);
    for (const typed of ["0900 000 031", "0900000031", "+84 900 000 031"]) {
      const before = traffic.sent.length;
      await phoneFilter(page).fill(typed);
      await expect.poll(() => traffic.sent.length).toBe(before + 1);
      expect(traffic.sent.at(-1)).toBe("POST /api/v1/contacts/lookup");
      await expect(page.locator("tbody tr")).toHaveCount(1);
      await expect(row(page, w.l)).toHaveCount(1);
      await expect(row(page, w.l).locator('td[data-col-id="custom.phone"]')).toHaveText(typed);
      expect(compact(page.url())).not.toContain(L.phones[0]);
      // Only what K typed is a full number on the page.
      const shown = compact((await page.locator("main").innerText()) ?? "");
      for (const n of ALL_NUMBERS.filter((x) => x !== L.phones[0]))
        expect(shown, n).not.toContain(n);
      await phoneFilter(page).fill("");
    }
    const before = traffic.sent.length;
    await phoneFilter(page).fill("031");
    await page.waitForTimeout(500);
    expect(traffic.sent.length).toBe(before);
    for (const b of traffic.bodies)
      for (const n of ALL_NUMBERS) expect(compact(b)).not.toContain(n);
  });
});
