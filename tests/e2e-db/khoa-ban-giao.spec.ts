// Row 18a (khoa-nguoi-ban-giao), the browser half of its evals on this lane's Postgres, at the four sizes. Each case
// builds its own company with the owner connection; people sign in through the real sign-in page.
//   khoa-tren-man-thanh-vien (E2) — a company admin locks a list agent from the members screen: the dialog says three
//     things and no number; the row shows the locked tag and the unlock button, after a reload too.
//   loi-khoa-tren-hop (E6) — the admin presses lock on their own row: the dialog shows the self sentence, never a code.
//   nut-theo-vai (E6) — no lock or unlock button for the list agent, buyer agent and team lead; the handover screen is
//     refused, and its entry absent, for the list agent, buyer agent and company admin; the team lead sees the entry.
//   mo-khoa-tren-man (E7b) — the admin unlocks a locked person, who then signs in to the company.
//   ban-giao-tren-man (E9) — a team lead hands over three units and four contacts: missing choices are reported under
//     their fields and nothing is sent (Hỏi-6); Esc closes and gives the focus back; the preview names who gets what;
//     the row turns to handed over, with undo.
//   o-chon-bo-nguoi-khoa (E10b) — the two choice fields hold exactly the working list agents and the working members;
//     a person locked after a first look is gone from both.
//   hoan-tac-tren-man (E12) — after one unit changed keeper, the undo reports one kept item and the row comes back.
//   axe-sang-toi (E16) — no serious axe finding in each state, light and dark, and every picture E15 reads is drawn:
//     into the record's evidence/ when the grading round sets KHOA_BAN_GIAO_ANH (the capture flag the record guard of
//     tests/e2e-db/canh-ho-so.ts reads), else under .acceptance-runs/.
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { HANDOVER_COPY } from "../../src/app/(app)/settings/handover/copy";
import { MEMBERS_COPY } from "../../src/app/(app)/settings/members/copy";
import { label } from "../../src/modules/company-config";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { openSheet } from "../../tools/e2e_templates/settle";
import { chupAnh } from "../e2e/sua-trang";
import { shellReady, signInWithCode } from "./dang-nhap-vai";
import { pressAnswer } from "../e2e/dung-yen";

const MEMBERS = "/settings/members";
const HANDOVER = "/settings/handover";
const LOCK = "Khoá";
const UNLOCK = "Mở khoá";
const HAND_OVER = "Bàn giao";
const UNDO = "Hoàn tác bàn giao";
// The dialogs' submits differ from their openers in the first word (button guard, rule AC-7).
const CONFIRM_LOCK = label("ConfirmLock");
const CONFIRM_HAND_OVER = label("ConfirmHandover");
const CONFIRM_UNDO = label("ConfirmUndoHandover");
const LISTINGS_TO = "Người nhận căn";
const CONTACTS_TO = "Người nhận khách";
const FORBIDDEN = "Không đủ quyền";
// The record's folder is named only on the line that reads the capture flag (tests/canh-ho-so.test.ts).
const RECORD = process.env["KHOA_BAN_GIAO_ANH"] && join("_acceptance", "khoa-nguoi-ban-giao");
const SHOTS = RECORD
  ? join(RECORD, "evidence")
  : join(".acceptance-runs", "khoa-nguoi-ban-giao", "anh");

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

type Person = { email: string; id: string; name: string };
type Company = { id: string; name: string; p: Record<string, Person> };

/** One company, one person per entry; emails are unique to this test and screen size. */
async function company(
  info: TestInfo,
  tag: string,
  people: Record<string, string[]>,
): Promise<Company> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const name = `[Sàn ${tag}]`;
  const id = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      name,
    ])
  ).rows[0]!.id;
  const p: Record<string, Person> = {};
  for (const [key, roles] of Object.entries(people)) {
    const email = `${key.toLowerCase()}-${stamp}@example.test`;
    const person = `[Tên] ${key}`;
    const user = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, person],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [id, user, person, roles],
    );
    p[key] = { email, id: user, name: person };
  }
  return { id, name, p };
}

/** Units and contacts kept by one person, written by the owner: the database tests prove the real writers. */
async function keeps(c: Company, who: string, units: number, contacts: number): Promise<void> {
  const k = c.p[who]!;
  for (let i = 0; i < units; i += 1)
    await owner.query(
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, $3)`,
      [c.id, k.id, k.name],
    );
  for (let i = 0; i < contacts; i += 1) {
    const phone = `09000000${String(10 + i)}`;
    await owner.query(
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member)
       values ($1, $2, '{Buyer}', $3, $3, $4, $4)`,
      [c.id, `[Tên] Khách ${i + 1}`, phone, k.id],
    );
  }
}

async function lock(c: Company, by: string, ...who: string[]): Promise<void> {
  await owner.query(
    "update company_members set locked_at = now(), locked_by = $2 where company_id = $1 and user_id = any ($3)",
    [c.id, c.p[by]!.id, who.map((w) => c.p[w]!.id)],
  );
}

async function signIn(page: Page, who: Person, to: string): Promise<void> {
  await page.context().clearCookies();
  await signInWithCode(page, who.email);
  await page.goto(to);
}

const button = (page: Page, action: string, who: Person) =>
  page.getByRole("button", { name: `${action} · ${who.name}`, exact: true });
const dialog = (page: Page) => page.getByRole("dialog");
/** Row 18c (option B): a member's lock and unlock are items of the row's «…», named «Việc với <tên>». */
const more = (page: Page, who: Person) =>
  page.getByRole("button", { name: `Việc với ${who.name}`, exact: true });
/**
 * Opens the row's «…» and waits until its trigger says it is open. A visible item is not that signal: the menu closed by
 * the last pick stays on screen through its closing animation, already drawing the reloaded row's items, so an Escape
 * sent on seeing them can land before the new menu opens and leave it open (mo-khoa-tren-man at 414, 2026-12-20).
 */
async function openMore(page: Page, who: Person): Promise<void> {
  await more(page, who).click();
  await expect(more(page, who)).toHaveAttribute("aria-expanded", "true");
}
async function chooseItem(page: Page, action: string, who: Person): Promise<void> {
  await openMore(page, who);
  await page.getByRole("menuitem", { name: action, exact: true }).click();
}
/** The row's «…» offers this action; the menu closes again. */
async function offers(page: Page, action: string, who: Person): Promise<void> {
  await openMore(page, who);
  await expect(page.getByRole("menuitem", { name: action, exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
}
const locked = (page: Page) => page.locator('[data-slot="member-locked"]');
// A page the session's roles may not open is refused on the server, by the shared page state.
const refusedPage = (page: Page) => page.locator('[data-slot="page-state"][data-kind="forbidden"]');

/** The names a choice field offers; the list closes again. */
async function options(page: Page, field: string): Promise<string[]> {
  await dialog(page).getByLabel(field).click();
  const list = page.getByRole("option");
  await expect(list.first()).toBeVisible();
  const names = (await list.allInnerTexts()).map((t) => t.trim()).sort();
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
  return names;
}

async function choose(page: Page, field: string, who: Person): Promise<void> {
  await dialog(page).getByLabel(field).click();
  await page.getByRole("option", { name: who.name, exact: true }).click();
}

async function seriousAxe(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => v.id);
}

/** Axe in light and dark; with `shot`, the picture of each scheme as <shot>-<size>-<sang|toi>.png. */
async function state(page: Page, info: TestInfo, what: string, shot?: string): Promise<string[]> {
  const drawn: string[] = [];
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.waitForTimeout(250);
    expect(await seriousAxe(page), `axe-sang-toi: ${what} (${scheme})`).toEqual([]);
    if (shot) {
      const tone = scheme === "light" ? "sang" : "toi";
      const file = join(SHOTS, `${shot}-${info.project.name}-${tone}.png`);
      mkdirSync(SHOTS, { recursive: true });
      await chupAnh(page, { path: file, fullPage: true });
      drawn.push(file);
    }
  }
  await page.emulateMedia({ colorScheme: "light" });
  return drawn;
}

const mobile = (info: TestInfo) => Number(info.project.name) < 768;

/** The handover entry of the settings rail; on a phone the rail sheet is opened first. */
async function handoverEntry(page: Page, info: TestInfo) {
  await page.goto("/settings");
  await shellReady(page);
  if (mobile(info)) await openSheet(page);
  return page.getByRole("link", { name: HAND_OVER, exact: true });
}

// ---- E2 · khoa-tren-man-thanh-vien --------------------------------------------------------------------------------

test("khoa-tren-man-thanh-vien", async ({ page }, info) => {
  const c = await company(info, "khoa", { AD: ["CompanyAdmin"], LA: ["ListAgent"] });
  await signIn(page, c.p["AD"]!, MEMBERS);
  await expect(locked(page)).toHaveCount(0);
  await chooseItem(page, LOCK, c.p["LA"]!);
  const points = dialog(page).locator('[data-slot="lock-points"] li');
  await expect(points).toHaveCount(3);
  const said = (await points.allInnerTexts()).join(" ");
  expect(said, "khoa-tren-man-thanh-vien: hộp xác nhận nêu số").not.toMatch(/\d/);
  await pressAnswer(dialog(page).getByRole("button", { name: CONFIRM_LOCK, exact: true }));
  await expect(dialog(page)).toHaveCount(0);
  for (const pass of ["sau-khi-khoa", "sau-khi-tai-lai"]) {
    if (pass === "sau-khi-tai-lai") await page.reload();
    await expect(
      locked(page),
      "khoa-tren-man-thanh-vien: dòng không mang nhãn Đã khoá",
    ).toHaveCount(1);
    await offers(page, UNLOCK, c.p["LA"]!);
  }
});

// ---- E6 · loi-khoa-tren-hop · nut-theo-vai ------------------------------------------------------------------------

test("loi-khoa-tren-hop", async ({ page }, info) => {
  const c = await company(info, "tu-khoa", { AD: ["CompanyAdmin"], AE: ["CompanyAdmin"] });
  await signIn(page, c.p["AD"]!, MEMBERS);
  await chooseItem(page, LOCK, c.p["AD"]!);
  await pressAnswer(dialog(page).getByRole("button", { name: CONFIRM_LOCK, exact: true }));
  await expect(dialog(page).locator('[data-slot="form-error"]')).toHaveText(MEMBERS_COPY.lockSelf);
  const text = await page.locator("body").innerText();
  expect(text, "loi-khoa-tren-hop: hộp hiện mã lỗi thô").not.toMatch(/\b(self|last-admin)\b/);
});

test("nut-theo-vai", { tag: "@cho" }, async ({ page }, info) => {
  const c = await company(info, "vai", {
    AD: ["CompanyAdmin"],
    TL: ["TeamLead"],
    LA: ["ListAgent"],
    BA: ["BuyerAgent"],
    LB: ["ListAgent"],
  });
  await lock(c, "AD", "LB");
  for (const who of ["LA", "BA", "TL"]) {
    await signIn(page, c.p[who]!, MEMBERS);
    await expect(
      page.locator('[data-state="ready"], [data-slot="page-state"]').first(),
    ).toBeVisible();
    // Row 18c (option B): lock and unlock live in the row's «…», so a role without them has no «…» at all.
    for (const action of [LOCK, UNLOCK])
      await expect(
        page.getByRole("button", { name: /^Việc với / }),
        `nut-theo-vai: ${who} thấy ${action}`,
      ).toHaveCount(0);
  }
  for (const who of ["LA", "BA", "AD"]) {
    await signIn(page, c.p[who]!, HANDOVER);
    await expect(refusedPage(page), `nut-theo-vai: ${who} mở được màn`).toBeVisible();
    await expect(page.getByText(FORBIDDEN).first()).toBeVisible();
    await expect(await handoverEntry(page, info), `nut-theo-vai: ${who} thấy mục`).toHaveCount(0);
  }
  // Control: the team lead has the entry, so the absence above is not a blind look.
  await signIn(page, c.p["TL"]!, "/settings");
  await expect(await handoverEntry(page, info)).toHaveCount(1);
});

// ---- E7b · mo-khoa-tren-man ---------------------------------------------------------------------------------------

test("mo-khoa-tren-man", async ({ page }, info) => {
  const c = await company(info, "mo-khoa", { AD: ["CompanyAdmin"], LA: ["ListAgent"] });
  await lock(c, "AD", "LA");
  await signIn(page, c.p["AD"]!, MEMBERS);
  await expect(locked(page)).toHaveCount(1);
  await chooseItem(page, UNLOCK, c.p["LA"]!);
  await expect(locked(page)).toHaveCount(0);
  await offers(page, LOCK, c.p["LA"]!);
  await page.context().clearCookies();
  try {
    await signInWithCode(page, c.p["LA"]!.email);
  } catch (e) {
    throw new Error("mo-khoa-tren-man: người được mở khoá không vào lại sàn", { cause: e });
  }
  await expect(page.locator('[data-slot="company-name"]').first()).toHaveText(c.name);
});

// ---- E9 · ban-giao-tren-man ---------------------------------------------------------------------------------------

test("ban-giao-tren-man", async ({ page }, info) => {
  const c = await company(info, "ban-giao", {
    AD: ["CompanyAdmin"],
    TL: ["TeamLead"],
    LA: ["ListAgent"],
    LC: ["ListAgent"],
    BA: ["BuyerAgent"],
  });
  await keeps(c, "LA", 3, 4);
  await lock(c, "AD", "LA");
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && new URL(r.url()).pathname.startsWith("/api/v1/handovers"))
      sent.push(r.url());
  });
  await signIn(page, c.p["TL"]!, HANDOVER);
  await expect(page.getByText(HANDOVER_COPY.keeps(3, 4), { exact: true })).toBeVisible();
  const open = button(page, HAND_OVER, c.p["LA"]!);
  await open.click();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await expect(open).toBeFocused();
  await open.click();
  await dialog(page).getByRole("button", { name: CONFIRM_HAND_OVER, exact: true }).click();
  await expect(dialog(page).getByText(HANDOVER_COPY.missingListings).first()).toBeVisible();
  await expect(dialog(page).getByText(HANDOVER_COPY.missingContacts).first()).toBeVisible();
  expect(sent, "ban-giao-tren-man: bấm khi chưa chọn vẫn gửi").toEqual([]);
  await choose(page, LISTINGS_TO, c.p["LC"]!);
  await choose(page, CONTACTS_TO, c.p["BA"]!);
  await expect(
    dialog(page).locator('[data-slot="handover-preview"]'),
    "ban-giao-tren-man: xem trước lệch số sẽ chuyển",
  ).toHaveText(HANDOVER_COPY.preview(3, c.p["LC"]!.name, 4, c.p["BA"]!.name));
  await dialog(page).getByRole("button", { name: CONFIRM_HAND_OVER, exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.getByText(`Đã bàn giao cho ${c.p["LC"]!.name}`)).toBeVisible();
  await expect(button(page, UNDO, c.p["LA"]!)).toBeVisible();
  expect(sent).toHaveLength(1);
});

// ---- E10b · o-chon-bo-nguoi-khoa ----------------------------------------------------------------------------------

test("o-chon-bo-nguoi-khoa", async ({ page }, info) => {
  const c = await company(info, "o-chon", {
    AD: ["CompanyAdmin"],
    TL: ["TeamLead"],
    LA: ["ListAgent"],
    LC: ["ListAgent"],
    LD: ["ListAgent"],
    BA: ["BuyerAgent"],
  });
  await keeps(c, "LA", 1, 1);
  await lock(c, "AD", "LA");
  const working = async (listAgent: boolean) =>
    (
      await owner.query<{ name: string }>(
        `select name from company_members where company_id = $1 and locked_at is null
           and ($2 = false or 'ListAgent' = any (roles))`,
        [c.id, listAgent],
      )
    ).rows
      .map((r) => r.name)
      .sort();
  await signIn(page, c.p["TL"]!, HANDOVER);
  for (const pass of ["truoc", "sau"]) {
    if (pass === "sau") {
      await lock(c, "AD", "LD");
      await page.reload();
    }
    await button(page, HAND_OVER, c.p["LA"]!).click();
    const units = await options(page, LISTINGS_TO);
    const people = await options(page, CONTACTS_TO);
    const banned = pass === "sau" ? [c.p["LA"]!.name, c.p["LD"]!.name] : [c.p["LA"]!.name];
    for (const [field, got] of [
      [LISTINGS_TO, units],
      [CONTACTS_TO, people],
    ] as const)
      expect(
        got.filter((n) => banned.includes(n)),
        `o-chon-bo-nguoi-khoa: ô ${field} còn người đã khoá`,
      ).toEqual([]);
    expect(units).toEqual(await working(true));
    expect(people).toEqual(await working(false));
    // Control: before LD is locked, LD is offered in both fields.
    if (pass === "truoc") {
      expect(units).toContain(c.p["LD"]!.name);
      expect(people).toContain(c.p["LD"]!.name);
    }
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toHaveCount(0);
  }
});

// ---- E12 · hoan-tac-tren-man --------------------------------------------------------------------------------------

/** Hands LA's things over to LC (units) and BA (contacts) through the dialog. */
async function handOver(page: Page, c: Company): Promise<void> {
  await button(page, HAND_OVER, c.p["LA"]!).click();
  await choose(page, LISTINGS_TO, c.p["LC"]!);
  await choose(page, CONTACTS_TO, c.p["BA"]!);
  await dialog(page).getByRole("button", { name: CONFIRM_HAND_OVER, exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(button(page, UNDO, c.p["LA"]!)).toBeVisible();
}

test("hoan-tac-tren-man", async ({ page }, info) => {
  const c = await company(info, "hoan-tac", {
    AD: ["CompanyAdmin"],
    TL: ["TeamLead"],
    LA: ["ListAgent"],
    LC: ["ListAgent"],
    LD: ["ListAgent"],
    BA: ["BuyerAgent"],
  });
  await keeps(c, "LA", 3, 4);
  await lock(c, "AD", "LA");
  await signIn(page, c.p["TL"]!, HANDOVER);
  await handOver(page, c);
  // After the handover, LC gives one of the three units to LD.
  await owner.query(
    `update listings set list_agent_user_id = $3, list_agent_full_name = $4, version = version + 1
      where id = (select id from listings where company_id = $1 and list_agent_user_id = $2 limit 1)`,
    [c.id, c.p["LC"]!.id, c.p["LD"]!.id, c.p["LD"]!.name],
  );
  await button(page, UNDO, c.p["LA"]!).click();
  await pressAnswer(dialog(page).getByRole("button", { name: CONFIRM_UNDO, exact: true }));
  await expect(
    page.getByText(HANDOVER_COPY.kept(1)).first(),
    "hoan-tac-tren-man: thiếu lời báo mục đã đổi",
  ).toBeVisible();
  await expect(page.getByText(HANDOVER_COPY.keeps(2, 4), { exact: true })).toBeVisible();
  await expect(button(page, HAND_OVER, c.p["LA"]!)).toBeVisible();
});

// ---- E9 · khoa-lai-ban-giao-lai (AC-6, found by round 1) ------------------------------------------------------------
// A member locked, handed over, unlocked, given one more unit and locked again keeps something again: the row says what
// they keep now and offers «Bàn giao» (AC-6), and the earlier handover can still be undone.

test("khoa-lai-ban-giao-lai", async ({ page }, info) => {
  const c = await company(info, "khoa-lai", {
    AD: ["CompanyAdmin"],
    TL: ["TeamLead"],
    LA: ["ListAgent"],
    LC: ["ListAgent"],
    BA: ["BuyerAgent"],
  });
  await keeps(c, "LA", 2, 1);
  await lock(c, "AD", "LA");
  await signIn(page, c.p["TL"]!, HANDOVER);
  await handOver(page, c);
  await owner.query(
    "update company_members set locked_at = null, locked_by = null where company_id = $1 and user_id = $2",
    [c.id, c.p["LA"]!.id],
  );
  await keeps(c, "LA", 1, 0);
  await lock(c, "AD", "LA");
  await page.reload();
  await expect(page.locator('[data-state="ready"]')).toBeVisible();
  const row = page.locator(`[data-handover="${c.p["LA"]!.name}"]`);
  await expect(
    row.getByText(HANDOVER_COPY.keeps(1, 0), { exact: true }),
    "khoa-lai-ban-giao-lai: dòng không nêu căn đang giữ",
  ).toBeVisible();
  await expect(
    button(page, HAND_OVER, c.p["LA"]!),
    "khoa-lai-ban-giao-lai: dòng không có nút Bàn giao",
  ).toBeVisible();
  await expect(button(page, UNDO, c.p["LA"]!)).toBeVisible();
  // The second handover goes through and leaves the member nothing.
  await button(page, HAND_OVER, c.p["LA"]!).click();
  await choose(page, LISTINGS_TO, c.p["LC"]!);
  await dialog(page).getByRole("button", { name: CONFIRM_HAND_OVER, exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
  const left = await owner.query<{ n: number }>(
    "select count(*)::int as n from listings where company_id = $1 and list_agent_user_id = $2",
    [c.id, c.p["LA"]!.id],
  );
  expect(left.rows[0]!.n, "khoa-lai-ban-giao-lai: căn mới còn đứng tên người đã khoá").toBe(0);
});

// ---- E16 · axe-sang-toi -------------------------------------------------------------------------------------------

// ---- Cột thẳng hàng (round 2, E15): every part of a row starts where the same part of every other row starts. Measured
// where the parts sit side by side; on a phone each row stacks, so there is no column to keep.
const SIDE_BY_SIDE = 1024;

/** The left edge of each part in every row, by part: a part whose rows disagree is a column out of line. */
async function partEdges(page: Page, rows: string): Promise<Record<string, number[]>> {
  return page.locator(rows).evaluateAll((els) => {
    const edges: Record<string, number[]> = {};
    for (const el of els)
      for (const part of el.querySelectorAll<HTMLElement>("[data-part]")) {
        const name = part.dataset["part"]!;
        if (name !== "note")
          (edges[name] ??= []).push(Math.round(part.getBoundingClientRect().left));
      }
    return edges;
  });
}

function inLine(
  edges: Record<string, number[]>,
  parts: string[],
  rows: number,
  what: string,
): void {
  for (const part of parts) {
    expect(edges[part]?.length, `${what}: thiếu cột ${part}`).toBe(rows);
    expect(
      new Set(edges[part]).size,
      `${what}: cột ${part} lệch giữa các dòng (${edges[part]})`,
    ).toBe(1);
  }
}

test("cot-thang-hang-thanh-vien", async ({ page }, info) => {
  test.skip(Number(info.project.name) < SIDE_BY_SIDE, "cột chỉ đứng cạnh nhau từ 1024");
  const c = await company(info, "cot-tv", {
    AD: ["CompanyAdmin"],
    TL: ["TeamLead"],
    LA: ["ListAgent"],
    BA: ["BuyerAgent"],
  });
  await lock(c, "AD", "LA");
  await signIn(page, c.p["AD"]!, MEMBERS);
  await expect(locked(page)).toHaveCount(1);
  await offers(page, UNLOCK, c.p["LA"]!);
  await offers(page, LOCK, c.p["BA"]!);
  inLine(
    await partEdges(page, "[data-member]"),
    ["secondary", "tags", "control"],
    4,
    "cot-thang-hang-thanh-vien",
  );
});

test("cot-thang-hang-ban-giao", async ({ page }, info) => {
  test.skip(Number(info.project.name) < SIDE_BY_SIDE, "cột chỉ đứng cạnh nhau từ 1024");
  const c = await company(info, "cot-bg", {
    AD: ["CompanyAdmin"],
    TL: ["TeamLead"],
    LA: ["ListAgent"],
    LB: ["ListAgent"],
    LC: ["ListAgent"],
    BA: ["BuyerAgent"],
  });
  await keeps(c, "LA", 2, 1);
  await keeps(c, "LB", 1, 0);
  await lock(c, "AD", "LA", "LB");
  await signIn(page, c.p["TL"]!, HANDOVER);
  await handOver(page, c);
  // LA comes back, takes a new unit and leaves again: the row offers both actions, LB's row only «Bàn giao».
  await owner.query(
    "update company_members set locked_at = null, locked_by = null where company_id = $1 and user_id = $2",
    [c.id, c.p["LA"]!.id],
  );
  await keeps(c, "LA", 1, 0);
  await lock(c, "AD", "LA");
  await page.reload();
  await expect(button(page, UNDO, c.p["LA"]!)).toBeVisible();
  await expect(button(page, HAND_OVER, c.p["LA"]!)).toBeVisible();
  await expect(button(page, HAND_OVER, c.p["LB"]!)).toBeVisible();
  await expect(button(page, UNDO, c.p["LB"]!)).toHaveCount(0);
  inLine(
    await partEdges(page, "[data-handover]"),
    ["tags", "control"],
    2,
    "cot-thang-hang-ban-giao",
  );
});

test("axe-sang-toi", async ({ page }, info) => {
  const size = info.project.name;
  const drawn: string[] = [];
  const c = await company(info, "axe", {
    AD: ["CompanyAdmin"],
    TL: ["TeamLead"],
    LA: ["ListAgent"],
    LB: ["ListAgent"],
    LC: ["ListAgent"],
    BA: ["BuyerAgent"],
  });
  await keeps(c, "LA", 3, 4);
  await keeps(c, "LB", 1, 0);
  await lock(c, "AD", "LB");

  // Members: a locked row behind the lock dialog of another.
  await signIn(page, c.p["AD"]!, MEMBERS);
  await expect(locked(page)).toHaveCount(1);
  await state(page, info, "members, dòng Đã khoá");
  await chooseItem(page, LOCK, c.p["LA"]!);
  await expect(dialog(page)).toBeVisible();
  drawn.push(...(await state(page, info, "members, hộp Khoá", "thanh-vien-khoa")));
  await pressAnswer(dialog(page).getByRole("button", { name: CONFIRM_LOCK, exact: true }));
  await expect(dialog(page)).toHaveCount(0);

  // Handover refused for the company admin.
  await page.goto(HANDOVER);
  await expect(refusedPage(page)).toBeVisible();
  const refusedShot = size === "360" ? "ban-giao-khong-du-quyen" : undefined;
  drawn.push(...(await state(page, info, "handover, Không đủ quyền", refusedShot)));

  // Handover rows, the dialog with its preview, and a handed-over row.
  await signIn(page, c.p["TL"]!, HANDOVER);
  await expect(page.locator('[data-state="ready"]')).toBeVisible();
  await state(page, info, "handover, có dòng");
  await button(page, HAND_OVER, c.p["LA"]!).click();
  await choose(page, LISTINGS_TO, c.p["LC"]!);
  await choose(page, CONTACTS_TO, c.p["BA"]!);
  await expect(dialog(page).locator('[data-slot="handover-preview"]')).toHaveText(
    HANDOVER_COPY.preview(3, c.p["LC"]!.name, 4, c.p["BA"]!.name),
  );
  drawn.push(...(await state(page, info, "handover, hộp Bàn giao", "ban-giao")));
  await dialog(page).getByRole("button", { name: CONFIRM_HAND_OVER, exact: true }).click();
  await expect(button(page, UNDO, c.p["LA"]!)).toBeVisible();
  drawn.push(...(await state(page, info, "handover, đã bàn giao", "ban-giao-xong")));

  // Empty: a company with no locked person.
  const e = await company(info, "rong", { AD: ["CompanyAdmin"], TL: ["TeamLead"] });
  await signIn(page, e.p["TL"]!, HANDOVER);
  await expect(page.locator('[data-state="empty"]')).toBeVisible();
  const emptyShot = size === "1440" ? "ban-giao-rong" : undefined;
  drawn.push(...(await state(page, info, "handover, rỗng", emptyShot)));

  for (const file of drawn) expect(existsSync(file), `axe-sang-toi: thiếu ảnh ${file}`).toBe(true);
  expect(drawn.length).toBeGreaterThanOrEqual(6);
});

// ---- Proof pairs (chung-minh-man.md, «Ảnh cạnh màn mẫu») ----------------------------------------------------------
// The handover screen beside the family's reference screen, members, for one person who opens both (company admin and
// team lead) in one company, light, at each width. Drawn into the record only behind the capture flag.

test("anh-canh-man-mau", async ({ page }, info) => {
  test.skip(!process.env["KHOA_BAN_GIAO_ANH"], "pictures only behind KHOA_BAN_GIAO_ANH");
  const c = await company(info, "canh", {
    QT: ["CompanyAdmin", "TeamLead"],
    LA: ["ListAgent"],
    LC: ["ListAgent"],
    BA: ["BuyerAgent"],
  });
  await keeps(c, "LA", 2, 1);
  await lock(c, "QT", "LA");
  mkdirSync(SHOTS, { recursive: true });
  for (const [name, href, ready] of [
    ["members", MEMBERS, locked(page)],
    ["handover", HANDOVER, page.locator('[data-state="ready"]')],
  ] as const) {
    await signIn(page, c.p["QT"]!, href);
    await expect(ready).toBeVisible();
    const file = join(SHOTS, `${name}-${info.project.name}.png`);
    await chupAnh(page, { path: file, fullPage: true });
    expect(existsSync(file), `anh-canh-man-mau: thiếu ${file}`).toBe(true);
  }
});
