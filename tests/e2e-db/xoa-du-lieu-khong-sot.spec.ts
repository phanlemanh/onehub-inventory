// decision:wcag-aa
// decision:no-sideways-scroll
// decision:theme-modes
// Row 18e (xoa-du-lieu-khong-sot, _acceptance/xoa-du-lieu-khong-sot/evals.yaml E1, E2, E6, E8, E9, E10), signed in, on
// the lane's Postgres: the erase of a person goes through but its answer is cut on the way back, then «Thôi» (E1) or a
// reload (E2); the team lead erases every due row in turn (E6); who sees the due rows among four real sessions (E8); the
// state «dòng đến hạn sau tải lại» at 360 and 1440, light and dark, with axe (E10) and the gate frames with their step
// log (E9). Test data only: «[Tên]», 0900 000 0xx and the deliberate off-pattern 0900 001 011 of the contract.
//
// Two-way pairs. Each measure has a break switch, XDK_PHA, read here and run by the lane on the same scene through
// `bash _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh <E>-do`, which expects the run red with the pinned message:
//   khong-doc-lai     (E1)  every GET /api/v1/contacts is cut too, so the screen cannot read who is due again
//                           → «R1 not drawn after Thôi»
//   chi-bo-nho        (E2)  the marks are cleared on the server before the reload (as the table owner, past the
//                           044/049 guards): what a grid that kept `left` in its memory only would come back to
//                           → «due rows gone after reload»
//   bao-xong-som      (E6)  the screen is made to know one due row only (the page drawn while the other three had no mark, the
//                           marks put back after), and the erase answers lose `left` and `more`: it says «done» while
//                           the server still holds three marks → «done while someone is due»
//   dai-chu-co-o-xoa  (E8)  P's membership also holds TeamLead, as a list that skipped the erase cell's door would treat
//                           P → «ListAgent sees due rows»
//   mau-co-dinh       (E10) the reminder line is painted a fixed colour instead of its token (#c8c8c8 light,
//                           #3a3a3a dark) → «color-contrast» (this file's own contrast measure; axe leaves the
//                           notice it cannot judge «incomplete», and the lane saw it pass this break)
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { CONTACTS_COPY } from "../../src/modules/contacts/ui/contacts-copy";
import { dungYen, pressAnswer } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";
import { seedSampleInventory } from "../db/can-mau";
import { shellReady } from "./dang-nhap-vai";

/** The break switches of this file (header); an unknown one stops the run, so a typo never reads as a green red side. */
const PHAS = [
  "khong-doc-lai",
  "chi-bo-nho",
  "bao-xong-som",
  "dai-chu-co-o-xoa",
  "mau-co-dinh",
] as const;
type Pha = (typeof PHAS)[number];
const PHA = process.env["XDK_PHA"] ?? "";
if (PHA !== "" && !(PHAS as readonly string[]).includes(PHA))
  throw new Error(`XDK_PHA=${PHA} is not a break switch of this file: ${PHAS.join(", ")}`);
const pha = (name: Pha): boolean => PHA === name;

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const W = {
  erase: label("EraseContactPersonalData"),
  requestedOn: label("EraseRequestedOn"),
  fullName: label("ContactFullName"),
};

/** The sentences of the contract, written here before, not read from copy files. */
const SAID = {
  erased: "Đã xoá tên và số theo yêu cầu.",
  cancel: "Thôi",
  /** Every reminder line of row 18e carries these words; a line without a count is not one. */
  reminder: "đã gỡ mang cùng số",
};

type Who = "P" | "K" | "T" | "S";
const PEOPLE: Record<Who, { role: string; name: string }> = {
  P: { role: "ListAgent", name: "[Tên] Đầu chủ P" },
  K: { role: "BuyerAgent", name: "[Tên] Đầu khách K" },
  T: { role: "TeamLead", name: "[Tên] Trưởng nhóm" },
  S: { role: "CompanyAdmin", name: "[Tên] Quản trị sàn" },
};

/**
 * The scene of the contract: L in use, kept by P; M merged into L keeping 0900 001 011, which L no longer has and which
 * shares its last three digits with 0900 000 011; R1 (0900 000 011, removed today), R4 (the same number, two days ago),
 * R2 (0900 000 012), R3 (0900 001 011). Controls: X removed with 0900 000 022 (never marked), N in use kept by K, Q in use
 * kept by P.
 */
const L = { name: "[Tên] Chủ 01", phones: ["0900000011", "0900000012"] };
const M = { name: "[Tên] Chủ 02", phones: ["0900001011"] };
const R = {
  R1: { name: "[Tên] Chủ 11", phones: ["0900000011"], days: 0 },
  R2: { name: "[Tên] Chủ 12", phones: ["0900000012"], days: 1 },
  R3: { name: "[Tên] Chủ 13", phones: ["0900001011"], days: 1 },
  R4: { name: "[Tên] Chủ 14", phones: ["0900000011"], days: 2 },
} as const;
type RKey = keyof typeof R;
const R_KEYS = Object.keys(R) as RKey[];
const R_NAMES = R_KEYS.map((k) => R[k].name);
const X = { name: "[Tên] Chủ 17", phones: ["0900000022"] };
const N = { name: "[Tên] Khách N", phones: ["0900000015"] };
const Q = { name: "[Tên] Chủ 21", phones: ["0900000021"] };

interface World {
  company: string;
  people: Record<Who, { id: string; email: string }>;
  l: string;
  m: string;
  r: Record<RKey, string>;
  x: string;
  n: string;
  q: string;
}

/** A company of its own with the four people and the scene above, written as the owner. */
async function world(info: TestInfo, tag: string): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[MAU xoá không sót ${stamp}]`,
    ])
  ).rows[0]!.id;
  const people = {} as World["people"];
  for (const who of Object.keys(PEOPLE) as Who[]) {
    const email = `xk-${who.toLowerCase()}-${stamp}@example.test`;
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
  const contact = async (
    c: { name: string; phones: readonly string[] },
    by: Who,
    extra: { mergedInto?: string; removedDaysAgo?: number } = {},
  ) => {
    const id = crypto.randomUUID();
    const removed = extra.mergedInto !== undefined || extra.removedDaysAgo !== undefined;
    await owner.query(
      `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member,
         merged_into, removed_at, removed_by)
       values ($1, $2, $3, '{Seller}', $4, $5, $6, $6, $7,
         case when $8 then now() - make_interval(days => $9) end, case when $8 then $6::uuid end)`,
      [
        id,
        company,
        c.name,
        c.phones.join(", "),
        c.phones[0],
        people[by].id,
        extra.mergedInto ?? null,
        removed,
        extra.removedDaysAgo ?? 0,
      ],
    );
    return id;
  };
  const l = await contact(L, "P");
  const m = await contact(M, "P", { mergedInto: l });
  const r = {} as Record<RKey, string>;
  for (const k of R_KEYS) r[k] = await contact(R[k], "P", { removedDaysAgo: R[k].days });
  const x = await contact(X, "P", { removedDaysAgo: 1 });
  const n = await contact(N, "K");
  const q = await contact(Q, "P");
  return { company, people, l, m, r, x, n, q };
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

/** A page of its own for one person: a browser context each, so the four sessions run side by side. */
async function personPage(browser: Browser, w: World, who: Who, info: TestInfo): Promise<Page> {
  const context = await browser.newContext({
    baseURL: info.project.use.baseURL!,
    viewport: info.project.use.viewport!,
  });
  const page = await context.newPage();
  await signIn(page, w, who);
  return page;
}

async function contactsReady(page: Page): Promise<void> {
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

async function openContacts(page: Page): Promise<void> {
  await page.goto("/contacts");
  await contactsReady(page);
}

/** The reload of the contract: the page read again from the server, nothing kept but the session. */
async function reloadContacts(page: Page): Promise<void> {
  await page.reload();
  await contactsReady(page);
}

/** A day in Vietnam (UTC+7), `days` from today, as YYYY-MM-DD. */
function vnDay(days: number): string {
  return new Date(Date.now() + 7 * 3_600_000 + days * 86_400_000).toISOString().slice(0, 10);
}
const YESTERDAY = vnDay(-1);

const rowsOf = (page: Page) => page.locator("tbody tr[data-row-id]");
const row = (page: Page, id: string) => page.locator(`tbody tr[data-row-id="${id}"]`);
const dimRows = (page: Page) => page.locator("tbody tr[data-row-id]:has([data-row-muted])");
const nameFilter = (page: Page) => page.getByLabel(`Lọc cột ${W.fullName}`);
const eraseBox = (page: Page) => page.locator('[data-slot="contact-erase"]');
const dayInput = (page: Page) => eraseBox(page).getByLabel(W.requestedOn, { exact: true });
const notice = (page: Page, text: string) =>
  page.locator("[data-sonner-toast]").filter({ hasText: text });
/** The reminder line with its count and day, as the contract says it (the words are the copy's, the numbers ours). */
const reminderOf = (left: number, since = YESTERDAY) =>
  CONTACTS_COPY.erase.unfinished({ left, more: false, since });

/** The marks the server holds for the company: contact id → day. */
async function marks(company: string): Promise<Record<string, string>> {
  const r = await owner.query<{ id: string; d: string }>(
    `select id, to_char(erase_due_on, 'YYYY-MM-DD') as d from contacts
      where company_id = $1 and erase_due_on is not null`,
    [company],
  );
  return Object.fromEntries(r.rows.map((x) => [x.id, x.d]));
}

/**
 * Sets the marks of `ids` as the table owner, past the guards of 044/049 (which let only the marking function change
 * them): for the break switches only, inside one transaction with replication triggers off.
 */
async function setMarksAsOwner(ids: readonly string[], on: string | null): Promise<void> {
  await owner.query("begin");
  try {
    await owner.query("set local session_replication_role = replica");
    await owner.query("update contacts set erase_due_on = $2::date where id = any($1::uuid[])", [
      ids,
      on,
    ]);
    await owner.query("commit");
  } catch (err) {
    await owner.query("rollback");
    throw err;
  }
}

const contactVersion = async (id: string) =>
  (await owner.query<{ version: number }>("select version from contacts where id = $1", [id]))
    .rows[0]!.version;

/** Erases a contact through the real API as the person signed in on `page`. */
async function eraseOverApi(page: Page, id: string, on = YESTERDAY): Promise<number> {
  const res = await page.request.post(`/api/v1/contacts/${id}/erase`, {
    data: { version: await contactVersion(id), requestedOn: on },
  });
  return res.status();
}

/**
 * The step log of the gate frames (gap-probe P2-5): one line per step, the cut of the erase answer and every reload
 * before a frame, so the panel reads how each frame was reached. A test without frames logs nowhere.
 */
type Log = (line: string) => void;
const noLog: Log = () => undefined;
function stepLog(dir: string, info: TestInfo): Log {
  mkdirSync(dir, { recursive: true });
  return (line) =>
    appendFileSync(
      join(dir, "buoc.log"),
      `${new Date().toISOString()} [${info.project.name}] ${line}\n`,
    );
}

/**
 * The erase of L from its «…», day yesterday, whose answer is cut on the way back: the server erases and marks, the page
 * reads a closed connection. Then «Thôi», and the question about the typed day is answered «discard». Returns once the
 * dialog is gone.
 */
async function eraseLWithAnswerCut(page: Page, w: World, log: Log): Promise<void> {
  await page.route(
    (u) => /^\/api\/v1\/contacts\/[^/]+\/erase$/.test(u.pathname),
    async (route) => {
      const res = await route.fetch();
      await res.body();
      log(
        `cắt câu trả lời: ${route.request().method()} ${new URL(route.request().url()).pathname} — máy chủ trả ${res.status()}, trang nhận kết nối đóng`,
      );
      await route.abort("connectionclosed");
    },
    { times: 1 },
  );
  // Row 18f: the question «erased?» (GET …/erase) that follows the lost answer is cut too, so the box stays open on
  // «Chưa rõ…» and «Thôi» closes it, as this scene always did.
  await page.route(
    (u) => /^\/api\/v1\/contacts\/[^/]+\/erase$/.test(u.pathname),
    async (route) => {
      if (route.request().method() !== "GET") return route.fallback();
      log(`cắt câu hỏi đã xoá chưa: GET ${new URL(route.request().url()).pathname}`);
      await route.abort("connectionclosed");
    },
  );
  if (pha("khong-doc-lai"))
    await page.route(
      (u) => u.pathname === "/api/v1/contacts",
      (route) =>
        route.request().method() === "GET" ? route.abort("connectionclosed") : route.fallback(),
    );
  await nameFilter(page).fill(L.name);
  await row(page, w.l)
    .getByRole("button", { name: `Việc với ${L.name}` })
    .click();
  await page.getByRole("menuitem", { name: W.erase }).click();
  await expect(eraseBox(page)).toContainText(L.name);
  await dayInput(page).fill(YESTERDAY);
  await pressAnswer(eraseBox(page).getByRole("button", { name: W.erase }));
  await expect(eraseBox(page)).toContainText(CONTACTS_COPY.erase.unknown);
  await eraseBox(page).getByRole("button", { name: SAID.cancel }).click();
  // The day was typed: leaving asks before it is dropped (S4-r11 t4).
  await pressAnswer(
    page
      .locator('[data-slot="discard-changes"]')
      .getByRole("button", { name: FRAME_COPY.discard.discard }),
  );
  await expect(eraseBox(page)).toHaveCount(0);
}

/** The server did the erase the page could not hear: L empty, R1–R4 marked yesterday, nobody else. */
async function serverErasedAndMarked(w: World): Promise<void> {
  const l = await owner.query<{ full_name: string | null; phones: string | null; erased: boolean }>(
    "select full_name, phones, erased_at is not null as erased from contacts where id = $1",
    [w.l],
  );
  expect(l.rows, "L emptied by the cut erase").toEqual([
    { full_name: null, phones: null, erased: true },
  ]);
  expect(await marks(w.company), "R1–R4 marked yesterday, nobody else").toEqual(
    Object.fromEntries(R_KEYS.map((k) => [w.r[k], YESTERDAY])),
  );
}

/** R1–R4 are the first four rows of the grid, dim, and no other row is dim; `message` is the pinned failure. */
async function dueAtTop(page: Page, w: World, message: string): Promise<void> {
  await expect(dimRows(page), message).toHaveCount(4);
  const drawn = await rowsOf(page).evaluateAll((trs) =>
    trs.map((tr) => ({
      id: tr.getAttribute("data-row-id"),
      dim: tr.querySelector("[data-row-muted]") !== null,
    })),
  );
  expect(
    drawn.slice(0, 4).map((d) => d.dim),
    `${message}: dim rows at the top`,
  ).toEqual([true, true, true, true]);
  expect(
    drawn
      .slice(0, 4)
      .map((d) => d.id)
      .sort(),
    message,
  ).toEqual(R_KEYS.map((k) => w.r[k]).sort());
}

/** Every key of both browser stores that holds anything of the Contacts screen. */
async function screenCopies(page: Page, w: World): Promise<string[]> {
  const kept = await page.evaluate(() =>
    [localStorage, sessionStorage].flatMap((s) =>
      Array.from({ length: s.length }, (_, i) => {
        const k = s.key(i)!;
        return `${k}=${s.getItem(k) ?? ""}`;
      }),
    ),
  );
  const ids = [w.l, w.m, w.x, ...R_KEYS.map((k) => w.r[k])];
  return kept.filter(
    (e) =>
      /contact|lien-?he|liên hệ|\[Tên\]|erase|due/i.test(e) || ids.some((id) => e.includes(id)),
  );
}

/**
 * Every notice the screen says from now on, in order, kept in the page: a notice leaves the screen after a few seconds,
 * and a check made on a loaded machine may come later than that (S4-r2 of this record). What is said stays said.
 */
async function recordNotices(page: Page): Promise<() => Promise<string[]>> {
  await page.evaluate(() => {
    const said: string[] = [];
    const seen = new WeakSet<Element>();
    const scan = () => {
      for (const el of document.querySelectorAll("[data-sonner-toast]")) {
        const text = el.textContent?.trim() ?? "";
        if (seen.has(el) || text === "") continue;
        seen.add(el);
        said.push(text);
      }
    };
    scan();
    new MutationObserver(scan).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    (window as unknown as { __xdksSaid: string[] }).__xdksSaid = said;
  });
  return () => page.evaluate(() => [...(window as unknown as { __xdksSaid: string[] }).__xdksSaid]);
}

/**
 * The erase box as it is at one instant, read in one step: its text, or null when no box is open. Never a count then a
 * read: a box that closes between the two leaves the read waiting for a box that never comes back (S4-r2: the last
 * erase of E9 at 1440 on a loaded machine).
 */
const boxNow = (page: Page) =>
  eraseBox(page).evaluateAll((els) => (els.length === 0 ? null : (els[0]!.textContent ?? "")));

/**
 * The team lead erases every due row in turn, from the first dim row's «…»: each box names one of R1–R4, its line counts
 * down by one, one dim row fewer each time, and «done» only once the server holds no mark. What a box shows is read
 * before its erase and checked after the «done» check of that erase, so a «done» said too early is the first thing a run
 * reports. `log` names each erase.
 */
async function eraseEveryDue(page: Page, w: World, log: Log = noLog): Promise<void> {
  const eraseUrl = (u: URL) => /^\/api\/v1\/contacts\/[^/]+\/erase$/.test(u.pathname);
  if (pha("bao-xong-som")) {
    // The screen knows one due row only: the page is drawn while the others carry no mark, then the marks come back.
    const first = await dimRows(page).first().getAttribute("data-row-id");
    const others = R_KEYS.map((k) => w.r[k]).filter((id) => id !== first);
    await setMarksAsOwner(others, null);
    await reloadContacts(page);
    await setMarksAsOwner(others, YESTERDAY);
    await page.route(eraseUrl, async (route) => {
      const res = await route.fetch();
      const body = (await res.json()) as Record<string, unknown>;
      delete body["left"];
      delete body["more"];
      await route.fulfill({ response: res, json: body });
    });
  }
  const said = await recordNotices(page);
  const doneSaid = async () => (await said()).filter((t) => t.includes(SAID.erased)).length;
  const seen: string[] = [];
  await dimRows(page)
    .first()
    .getByRole("button", { name: /^Việc với / })
    .click();
  await page.getByRole("menuitem", { name: W.erase }).click();
  for (let i = 0; i < 4; i++) {
    await expect(eraseBox(page)).toBeVisible();
    // Read now, checked after this erase's «done» check.
    const text = (await eraseBox(page).textContent()) ?? "";
    const name = R_NAMES.find((n) => text.includes(`${n} (`));
    const day = i === 0 ? await dayInput(page).inputValue() : YESTERDAY;
    const dim = await dimRows(page).count();
    const answered = page.waitForResponse(
      (r) => eraseUrl(new URL(r.url())) && r.request().method() === "POST",
    );
    const saidBefore = (await said()).length;
    await pressAnswer(eraseBox(page).getByRole("button", { name: W.erase }));
    const answer = await answered;
    log(`xoá ${name ?? "(?)"}`);
    // An answer that is not 200 leaves the box open on its error: said here, with the status, not as a timeout.
    expect(answer.status(), `answer to the erase of ${name}`).toBe(200);
    // Settled: the box moved to another contact, or it closed and the screen said what it did.
    await expect
      .poll(
        async () => {
          const box = await boxNow(page);
          if (box === null)
            return (await said()).length > saidBefore ? "settled" : "closed, nothing said";
          return box.includes(`${name} (`) ? `box still on ${name}` : "settled";
        },
        { message: `the screen after erasing ${name}` },
      )
      .toBe("settled");
    const marked = Object.keys(await marks(w.company)).length;
    if (marked > 0) expect(await doneSaid(), "done while someone is due").toBe(0);

    const left = 4 - i;
    expect(text, `line of box ${i + 1}`).toContain(CONTACTS_COPY.erase.sameNumber(left));
    expect(name, `box ${i + 1} names one of R1–R4`).toBeDefined();
    expect(seen, `box ${i + 1} opened twice on ${name}`).not.toContain(name);
    seen.push(name!);
    expect(day, "a due row's dialog opens with its mark's day").toBe(YESTERDAY);
    expect(dim, `dim rows while box ${i + 1} is open`).toBe(left);
    expect(marked, `marks left after erasing ${name}`).toBe(left - 1);
    if (left > 1) await expect(eraseBox(page), `box ${i + 2} opens`).toBeVisible();
  }
  await expect.poll(doneSaid, "done once, after the last").toBe(1);
  await expect(eraseBox(page)).toHaveCount(0);
  await expect(dimRows(page)).toHaveCount(0);
}

/** The reminder kept on screen while it is measured: sonner holds its timers while the pointer is on the notices. */
async function holdReminder(page: Page, left: number): Promise<void> {
  const line = notice(page, reminderOf(left));
  await expect(line).toBeVisible();
  await line.hover();
}

/**
 * The contrast of every text of the reminder line against what is drawn under it (WCAG 1.4.3, 4.5:1),
 * measured here because axe passed a notice painted with a failing colour (lane run on 23d8d9ac). Colours
 * are read through a canvas, so the oklch tokens of the theme come back as sRGB; a background with alpha is laid over
 * the ones under it. Each finding reads «color-contrast: <text> <ratio>».
 */
async function lowContrast(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    type C = [number, number, number, number];
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    const rgba = (color: string): C => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = "#000";
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      return [d[0]!, d[1]!, d[2]!, d[3]! / 255];
    };
    const over = (top: C, base: C): C => [
      top[0] * top[3] + base[0] * (1 - top[3]),
      top[1] * top[3] + base[1] * (1 - top[3]),
      top[2] * top[3] + base[2] * (1 - top[3]),
      1,
    ];
    const ground = (el: Element): C => {
      const layers: C[] = [];
      for (let e: Element | null = el; e; e = e.parentElement) {
        const c = rgba(getComputedStyle(e).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] >= 1) break;
      }
      return layers.reverse().reduce<C>((base, top) => over(top, base), [255, 255, 255, 1]);
    };
    const lum = (c: C) => {
      const f = (v: number) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const out: string[] = [];
    const texts = document.querySelectorAll("[data-sonner-toast], [data-sonner-toast] *");
    for (const el of texts) {
      const own = [...el.childNodes].some(
        (n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim() !== "",
      );
      if (!own || !(el as HTMLElement).checkVisibility()) continue;
      const bg = ground(el);
      const fg = over(rgba(getComputedStyle(el).color), bg);
      const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x) as [number, number];
      const ratio = (hi + 0.05) / (lo + 0.05);
      if (ratio < 4.5)
        out.push(
          `color-contrast: ${(el.textContent ?? "").trim().slice(0, 30)} ${ratio.toFixed(2)}`,
        );
    }
    return out;
  });
}

const ONE_WIDTH = "1440";
const TWO_WIDTHS = ["360", "1440"];
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
/** The screen's own width for a setup done through the grid's «…» before the frames are read at the project's width. */
const WIDE = { width: 1440, height: 900 };

test.describe("xoa-du-lieu-khong-sot (Postgres của dãy)", () => {
  test("câu trả lời bị mất · Thôi: the erase goes through, its answer is cut, «Thôi» — R1–R4 dim at the top and one line with 4 and the day; no «done»", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "mat");
    await signIn(page, w, "T");
    await openContacts(page);
    await eraseLWithAnswerCut(page, w, noLog);
    await serverErasedAndMarked(w);

    await dueAtTop(page, w, "R1 not drawn after Thôi");
    const line = reminderOf(4);
    expect(line, "the line counts four").toContain("Còn 4 ");
    expect(line, "the line names the day").toContain(
      `${YESTERDAY.slice(8, 10)}/${YESTERDAY.slice(5, 7)}`,
    );
    await expect(notice(page, line), "R1 not drawn after Thôi").toHaveCount(1);
    await expect(notice(page, SAID.erased), "done while someone is due").toHaveCount(0);
    await expect(row(page, w.l), "L, erased, is gone").toHaveCount(0);
    await expect(row(page, w.x), "X keeps no mark").toHaveCount(0);
  });

  test("tải lại trang: after the cut answer the page is reloaded — R1–R4 still dim at the top with the line, read from the server; nothing of the screen kept in the browser", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "tai-lai");
    await signIn(page, w, "T");
    await openContacts(page);
    await eraseLWithAnswerCut(page, w, noLog);
    await serverErasedAndMarked(w);
    await dueAtTop(page, w, "R1 not drawn after Thôi");

    if (pha("chi-bo-nho"))
      await setMarksAsOwner(
        R_KEYS.map((k) => w.r[k]),
        null,
      );
    const lists: string[] = [];
    page.on("response", (r) => {
      const u = new URL(r.url());
      if (u.pathname === "/contacts" || u.pathname === "/api/v1/contacts") lists.push(u.pathname);
    });
    await reloadContacts(page);
    expect(lists, "the reload read the page from the server").toContain("/contacts");
    await dueAtTop(page, w, "due rows gone after reload");
    await expect(notice(page, reminderOf(4)), "due rows gone after reload").toHaveCount(1);
    await expect(notice(page, SAID.erased)).toHaveCount(0);
    expect(await screenCopies(page, w), "a copy of the Contacts screen in the browser").toEqual([]);
  });

  test("xoá hết người được nhắc: each due row erased in turn — the line counts down by one, «done» once after the last, and a reload draws none", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(300_000);
    const w = await world(info, "het");
    await signIn(page, w, "T");
    expect(await eraseOverApi(page, w.l)).toBe(200);
    expect(Object.keys(await marks(w.company)).sort(), "đối chứng: R1–R4 marked").toEqual(
      R_KEYS.map((k) => w.r[k]).sort(),
    );
    await openContacts(page);
    await dueAtTop(page, w, "due rows not drawn on opening");
    await expect(notice(page, reminderOf(4))).toHaveCount(1);

    await eraseEveryDue(page, w);
    expect(await marks(w.company), "no mark left on the server").toEqual({});
    const left = await owner.query<{ n: number }>(
      "select count(*)::int as n from contacts where company_id = $1 and full_name = any($2)",
      [w.company, R_NAMES],
    );
    expect(left.rows[0]!.n, "R1–R4 keep no name").toBe(0);

    await reloadContacts(page);
    await expect(row(page, w.q), "đối chứng: the grid drew its list").toHaveCount(1);
    await expect(dimRows(page)).toHaveCount(0);
    await expect(notice(page, SAID.reminder)).toHaveCount(0);
  });

  test("ai thấy dòng đến hạn: four real sessions — only the team lead sees the dim rows and the line; P and K see neither and their list carries nothing of R1–R4; S gets «Không đủ quyền»", async ({
    browser,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(360_000);
    const w = await world(info, "ai");
    if (pha("dai-chu-co-o-xoa"))
      await owner.query(
        "update company_members set roles = '{ListAgent,TeamLead}' where company_id = $1 and user_id = $2",
        [w.company, w.people.P.id],
      );
    const lead = await personPage(browser, w, "T", info);
    try {
      expect(await eraseOverApi(lead, w.l)).toBe(200);
      expect(Object.keys(await marks(w.company))).toHaveLength(4);
      const rIds = R_KEYS.map((k) => w.r[k]);
      /** What of R1–R4 an answer carries: an id, a name, or one of their three-digit tails as a list item field. */
      const traces = (text: string) => [
        ...rIds.filter((id) => text.includes(id)),
        ...R_NAMES.filter((n) => text.includes(n)),
        ...(/phoneTail\\?":\\?"01[12]\\?"/.test(text) ? ["phoneTail 011/012"] : []),
      ];

      for (const [who, own] of [
        ["P", Q.name],
        ["K", N.name],
      ] as const) {
        const page = await personPage(browser, w, who, info);
        try {
          const documents: string[] = [];
          page.on("response", async (r) => {
            if (r.request().resourceType() === "document")
              await r.text().then(
                (t) => documents.push(t),
                () => documents.push("(unread)"),
              );
          });
          await openContacts(page);
          // Their own row first, so an absent dim row is absent, not late.
          await expect(page.locator("tbody tr").filter({ hasText: own })).toHaveCount(1);
          await expect(dimRows(page), "ListAgent sees due rows").toHaveCount(0);
          await expect(notice(page, SAID.reminder), "ListAgent sees due rows").toHaveCount(0);
          const body = (await page.locator("body").innerText()) ?? "";
          expect(
            R_NAMES.filter((n) => body.includes(n)),
            "ListAgent sees due rows",
          ).toEqual([]);
          const list = await page.request.get("/api/v1/contacts");
          expect(list.status(), `${who} reads the list`).toBe(200);
          expect(traces(await list.text()), `ListAgent sees due rows (${who}, GET)`).toEqual([]);
          expect(documents, `${who}: the page was read`).not.toEqual([]);
          expect(
            documents.flatMap(traces),
            `ListAgent sees due rows (${who}, the page itself)`,
          ).toEqual([]);
        } finally {
          await page.context().close();
        }
      }

      const admin = await personPage(browser, w, "S", info);
      try {
        await admin.goto("/contacts");
        await pageReady(admin);
        await expect(
          admin.getByRole("heading", { name: FRAME_COPY.forbidden.title }),
        ).toBeVisible();
        await expect(admin.locator("tbody tr")).toHaveCount(0);
        expect((await admin.request.get("/api/v1/contacts")).status(), "S GET").toBe(403);
      } finally {
        await admin.context().close();
      }

      // Control: the team lead's own grid and list carry them.
      await openContacts(lead);
      await dueAtTop(lead, w, "the team lead does not see the due rows");
      await expect(notice(lead, reminderOf(4))).toHaveCount(1);
      const mine = await lead.request.get("/api/v1/contacts");
      expect(traces(await mine.text()), "đối chứng: T's list names R1–R4").toEqual(
        expect.arrayContaining([...rIds, ...R_NAMES]),
      );
    } finally {
      await lead.context().close();
    }
  });

  test("hai khổ · axe: the state «dòng đến hạn sau tải lại» at 360 and 1440, light and dark — nothing serious, the line inside the frame", async ({
    page,
  }, info) => {
    test.skip(!TWO_WIDTHS.includes(info.project.name), "360 and 1440");
    test.setTimeout(300_000);
    const w = await world(info, "kho");
    await signIn(page, w, "T");
    expect(await eraseOverApi(page, w.l)).toBe(200);
    await openContacts(page);
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await reloadContacts(page);
      if (pha("mau-co-dinh"))
        await themKieu(page, {
          content: `[data-sonner-toast], [data-sonner-toast] * { color: ${scheme === "light" ? "#c8c8c8" : "#3a3a3a"} !important; }`,
        });
      await dueAtTop(page, w, `${scheme}: due rows gone after reload`);
      await holdReminder(page, 4);
      await dungYen(page);
      const spill = await page.evaluate(() => {
        const doc = document.documentElement;
        const frame = doc.clientWidth;
        const out: string[] = [];
        if (doc.scrollWidth > frame + 1) out.push("trang cuộn ngang");
        for (const el of document.querySelectorAll<HTMLElement>(
          "[data-sonner-toast], [data-sonner-toast] *",
        )) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && (r.width > frame + 1 || r.right > frame + 1 || r.left < -1))
            out.push(`dòng nhắc ra ngoài khung: ${(el.textContent ?? "").slice(0, 30)}`);
        }
        return out;
      });
      expect(spill, scheme).toEqual([]);
      expect(await lowContrast(page), `${scheme}: color-contrast`).toEqual([]);
      const r = await new AxeBuilder({ page })
        .withTags(AXE_TAGS)
        .include('[data-slot="data-region"]')
        .include("[data-sonner-toaster]")
        .exclude("nextjs-portal")
        .analyze();
      expect(
        r.violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => `${v.id}: ${v.nodes.map((n) => String(n.target)).join(" | ")}`),
        scheme,
      ).toEqual([]);
    }
  });

  test("ảnh cổng: the gate frames of E9 after the cut answer and a reload, light and dark, and after the last one is erased, with the step log", async ({
    page,
  }, info) => {
    test.skip(!TWO_WIDTHS.includes(info.project.name), "360 and 1440");
    test.setTimeout(360_000);
    const dir = process.env["SHOTS_DIR"] ?? info.outputPath("anh-cong");
    const log = stepLog(dir, info);
    const w = await world(info, "anh");
    const width = info.project.name;
    // The cut is done through the grid at 1440, where the «…» of a row is in reach; the frames at the project's width.
    await page.setViewportSize(WIDE);
    await signIn(page, w, "T");
    await openContacts(page);
    await eraseLWithAnswerCut(page, w, log);
    await serverErasedAndMarked(w);
    await page.setViewportSize(info.project.use.viewport!);
    for (const [scheme, file] of [
      ["light", `E9U-dong-den-han-${width}.png`],
      ["dark", `E9U-dong-den-han-toi-${width}.png`],
    ] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      log(`page.reload() trước khung ${file} (${scheme})`);
      await reloadContacts(page);
      await dueAtTop(page, w, `${file}: due rows gone after reload`);
      await holdReminder(page, 4);
      await dungYen(page);
      await chupAnh(page, { path: join(dir, file) });
      log(`chụp ${file}`);
    }
    if (width !== ONE_WIDTH) return;
    await page.emulateMedia({ colorScheme: "light" });
    await eraseEveryDue(page, w, log);
    const file = "E9U-khong-dong-den-han-1440.png";
    log(`page.reload() trước khung ${file} (light)`);
    await reloadContacts(page);
    await expect(row(page, w.q)).toHaveCount(1);
    await expect(dimRows(page)).toHaveCount(0);
    await expect(notice(page, SAID.reminder)).toHaveCount(0);
    await dungYen(page);
    await chupAnh(page, { path: join(dir, file) });
    log(`chụp ${file}`);
  });

  // The screen proof's «Ảnh cạnh màn mẫu» (_acceptance/xoa-du-lieu-khong-sot/chung-minh-man.md): Contacts with the due
  // rows and the reminder line, beside Bảng hàng (the family's model screen), at each of the four widths, light, the
  // same company on both sides (the sample inventory, the scene of this file), as the team lead. Behind XDKS_ANH=1: it
  // writes into the record's evidence folder.
  test("anh-canh-man-mau: Contacts with due rows beside Bảng hàng at the project's width, light", async ({
    page,
  }, info) => {
    test.skip(process.env["XDKS_ANH"] !== "1", "XDKS_ANH=1");
    test.setTimeout(300_000);
    const dir = join(process.cwd(), "_acceptance", "xoa-du-lieu-khong-sot", "evidence");
    mkdirSync(dir, { recursive: true });
    const w = await world(info, "canh");
    await seedSampleInventory(owner, w.company, { id: w.people.T.id, name: PEOPLE.T.name });
    const viewport = info.project.use.viewport!;
    await page.emulateMedia({ colorScheme: "light" });
    // The cut is done through the grid at 1440, where a row's «…» is in reach; the pictures at the project's width.
    await page.setViewportSize(WIDE);
    await signIn(page, w, "T");
    await openContacts(page);
    await eraseLWithAnswerCut(page, w, noLog);
    await serverErasedAndMarked(w);
    await page.setViewportSize(viewport);
    await reloadContacts(page);
    await dueAtTop(page, w, "due rows gone after reload");
    await holdReminder(page, 4);
    await dungYen(page);
    const shots = [join(dir, `contacts-${viewport.width}.png`)];
    await chupAnh(page, { path: shots[0]! });
    await page.mouse.move(0, 0);
    await page.goto("/inventory");
    await page.waitForLoadState("networkidle");
    await regionReady(page);
    await pageReady(page);
    await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
    await dungYen(page);
    shots.push(join(dir, `inventory-${viewport.width}.png`));
    await chupAnh(page, { path: shots[1]! });
    for (const file of shots) {
      expect(existsSync(file), file).toBe(true);
      // A PNG's width is the big-endian number at bytes 16–19 (its IHDR chunk).
      expect(readFileSync(file).readUInt32BE(16), `${file}: as wide as the project`).toBe(
        viewport.width,
      );
    }
  });
});
