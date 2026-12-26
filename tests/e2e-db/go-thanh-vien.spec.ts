// Remove a member from the company, on the signed-in lane's Postgres (row 18c, _acceptance/go-thanh-vien/evals.yaml
// E2, E4, E7, E9, E11, E12, E15). Each case carries the name the record's runner greps for, and its pinned message:
//   go-tren-man-thanh-vien (E2) — the company admin removes a locked person who holds nothing through the row's «…»;
//     the row leaves the list and the count drops by one, after a reload too; Esc and «Thôi» close the dialog with
//     focus back on the «…»; a blocked send keeps the dialog open with «Thử lại»; two quick presses send one request.
//   loi-go-tren-hop (E4) — a locked person who still holds units and contacts: the dialog shows the labels' sentence,
//     no number, no raw code, and the row stays.
//   nut-go-theo-vai (E7) — «Gỡ khỏi sàn» only in a locked row's «…», for the company admin; other roles have no «…».
//   ban-giao-sau-go (E9) — after a handover, the removed person leaves the handover screen.
//   moi-lai-tren-man (E11) — a removed person invited again comes back with the new role, unlocked, and signs in.
//   nhat-ky-go-tren-man (E12) — the admin log shows the remove line in the labels' words, never the kind's code.
//   axe-go-sang-toi (E15) — no serious axe finding in each state the row adds, light and dark, and every picture E14
//     reads is drawn: into the record's evidence/ when the grading round sets GO_THANH_VIEN_ANH (the capture flag the
//     record guard of tests/e2e-db/canh-ho-so.ts reads), else under .acceptance-runs/.
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { HANDOVER_COPY } from "../../src/app/(app)/settings/handover/copy";
import { MEMBERS_COPY } from "../../src/app/(app)/settings/members/copy";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { expect, test } from "../../tools/e2e_templates/fixture";
import { chupAnh } from "../e2e/sua-trang";
import { shellReady, signInWithCode } from "./dang-nhap-vai";
import { pressAnswer } from "../e2e/dung-yen";

const MEMBERS = "/settings/members";
const HANDOVER = "/settings/handover";
const ADMIN_LOG = "/settings/admin-log";
const REMOVE = label("RemoveMember");
const CONFIRM_REMOVE = label("ConfirmRemoveMember");
const STILL_HOLDS = MEMBERS_COPY.removeStillHolds(label("TeamLead"));
const UNLOCK = label("UnlockMember");
const CHANGE = label("ChangeRoles");
const HAND_OVER = label("HandOverMember");
const UNDO = label("UndoHandover");
const CONFIRM_HAND_OVER = label("ConfirmHandover");
const LISTINGS_TO = label("ListingsReceiver");
const CONTACTS_TO = label("ContactsReceiver");
const RAW_CODES = /\b(still-holds|not-locked|not-member|member-removed|self|forbidden)\b/;
// The record's folder is named only on the line that reads the capture flag (tests/canh-ho-so.test.ts).
const RECORD = process.env["GO_THANH_VIEN_ANH"] && join("_acceptance", "go-thanh-vien");
const SHOTS = RECORD ? join(RECORD, "evidence") : join(".acceptance-runs", "go-thanh-vien", "anh");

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
    const phone = `09000000${String(20 + i)}`;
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

const dialog = (page: Page) => page.getByRole("dialog");
const row = (page: Page, who: Person) => page.locator(`[data-member="${who.email}"]`);
const more = (page: Page, who: Person) =>
  page.getByRole("button", { name: `Việc với ${who.name}`, exact: true });
const count = (page: Page) =>
  page.locator('[data-slot="members-frame"] [data-slot="frame-panel-description"]');

/** The items of a row's «…», in order, with the red ones marked; the menu closes again. */
async function items(page: Page, who: Person): Promise<{ text: string; danger: boolean }[]> {
  await more(page, who).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  const out = await menu.getByRole("menuitem").evaluateAll((els) =>
    els.map((el) => ({
      text: (el.textContent ?? "").trim(),
      danger: el.getAttribute("data-variant") === "destructive",
    })),
  );
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  return out;
}

async function openRemove(page: Page, who: Person): Promise<void> {
  await more(page, who).click();
  await page.getByRole("menuitem", { name: REMOVE, exact: true }).click();
  await expect(dialog(page)).toBeVisible();
}

/** Removes one person through the row's «…» and the dialog; the dialog closes. */
async function remove(page: Page, who: Person): Promise<void> {
  await openRemove(page, who);
  await pressAnswer(dialog(page).getByRole("button", { name: CONFIRM_REMOVE, exact: true }));
  await expect(dialog(page)).toHaveCount(0);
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

/** Axe in light and dark; with `shot`, one picture per tone. Returns the pictures drawn. */
async function state(page: Page, info: TestInfo, what: string, shot?: string): Promise<string[]> {
  const drawn: string[] = [];
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.waitForTimeout(250);
    expect(await seriousAxe(page), `axe-go-sang-toi: ${what} (${scheme})`).toEqual([]);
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

// ---- E2 · go-tren-man-thanh-vien ------------------------------------------------------------------------------------

test("go-tren-man-thanh-vien", async ({ page }, info) => {
  const c = await company(info, "go", {
    AD: ["CompanyAdmin"],
    LA: ["ListAgent"],
    BA: ["BuyerAgent"],
  });
  await lock(c, "AD", "LA");
  await signIn(page, c.p["AD"]!, MEMBERS);
  await expect(count(page)).toHaveText(MEMBERS_COPY.peopleCount(3));
  await expect(row(page, c.p["LA"]!).locator('[data-slot="member-locked"]')).toHaveCount(1);
  expect(await items(page, c.p["LA"]!)).toEqual([
    { text: CHANGE, danger: false },
    { text: UNLOCK, danger: false },
    { text: REMOVE, danger: true },
  ]);

  // Esc, then «Thôi»: the dialog closes, nothing changes, focus goes back to the row's «…».
  await openRemove(page, c.p["LA"]!);
  await expect(
    dialog(page).getByRole("button", { name: CONFIRM_REMOVE, exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await expect(more(page, c.p["LA"]!)).toBeFocused();
  await openRemove(page, c.p["LA"]!);
  await dialog(page).getByRole("button", { name: FRAME_COPY.confirm.cancel, exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(more(page, c.p["LA"]!)).toBeFocused();
  await expect(row(page, c.p["LA"]!)).toHaveCount(1);

  // A send the network drops keeps the dialog open and offers «Thử lại».
  await page.route("**/api/v1/members/*/remove", (route) => route.abort());
  await openRemove(page, c.p["LA"]!);
  await pressAnswer(dialog(page).getByRole("button", { name: CONFIRM_REMOVE, exact: true }));
  const retry = dialog(page).getByRole("button", { name: FRAME_COPY.retry, exact: true });
  await expect(retry).toBeVisible();
  await page.unroute("**/api/v1/members/*/remove");

  // Two quick presses send one request, and no error shows.
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/remove")) sent.push(r.url());
  });
  await retry.dblclick();
  await expect(dialog(page)).toHaveCount(0);
  expect(sent).toHaveLength(1);

  for (const pass of ["sau-khi-go", "sau-khi-tai-lai"]) {
    if (pass === "sau-khi-tai-lai") await page.reload();
    await expect(
      row(page, c.p["LA"]!),
      "go-tren-man-thanh-vien: dòng người đã gỡ còn trên danh sách",
    ).toHaveCount(0);
    await expect(count(page)).toHaveText(MEMBERS_COPY.peopleCount(2));
    await expect(row(page, c.p["BA"]!)).toHaveCount(1);
  }
});

// ---- E4 · loi-go-tren-hop -------------------------------------------------------------------------------------------

test("loi-go-tren-hop", async ({ page }, info) => {
  const c = await company(info, "con-giu", { AD: ["CompanyAdmin"], LA: ["ListAgent"] });
  await keeps(c, "LA", 2, 1);
  await lock(c, "AD", "LA");
  await signIn(page, c.p["AD"]!, MEMBERS);
  await openRemove(page, c.p["LA"]!);
  await pressAnswer(dialog(page).getByRole("button", { name: CONFIRM_REMOVE, exact: true }));
  const error = dialog(page).locator('[data-slot="form-error"]');
  await expect(error).toHaveText(STILL_HOLDS);
  expect(await error.innerText(), "loi-go-tren-hop: câu còn giữ nêu số").not.toMatch(/\d/);
  // Nothing to try again until a team lead hands the things over: only «Thôi» stays.
  await expect(dialog(page).getByRole("button", { name: CONFIRM_REMOVE, exact: true })).toHaveCount(
    0,
  );
  await expect(dialog(page).getByRole("button", { name: FRAME_COPY.retry })).toHaveCount(0);
  const text = await page.locator("body").innerText();
  expect(text, "loi-go-tren-hop: hộp hiện mã lỗi thô").not.toMatch(RAW_CODES);
  await page.keyboard.press("Escape");
  await expect(row(page, c.p["LA"]!)).toHaveCount(1);
});

// ---- E7 · nut-go-theo-vai -------------------------------------------------------------------------------------------

test("nut-go-theo-vai", async ({ page }, info) => {
  const c = await company(info, "nut-go", {
    AD: ["CompanyAdmin"],
    TL: ["TeamLead"],
    LA: ["ListAgent"],
    BA: ["BuyerAgent"],
    LB: ["ListAgent"],
  });
  await lock(c, "AD", "LB");
  await signIn(page, c.p["AD"]!, MEMBERS);
  // The control: the locked row offers it, so the absences below are not a blind look.
  expect((await items(page, c.p["LB"]!)).map((i) => i.text)).toContain(REMOVE);
  for (const who of ["LA", "AD"])
    expect(
      (await items(page, c.p[who]!)).map((i) => i.text),
      `nut-go-theo-vai: dòng ${who} chưa khoá có Gỡ khỏi sàn`,
    ).not.toContain(REMOVE);
  // The three roles cannot open the screen at all: the page says so, which is why nothing below can show. That the remove
  // item follows its own permission on rows a role does see is measured two ways in remove-dialog.test.tsx (E7).
  for (const who of ["LA", "BA", "TL"]) {
    await signIn(page, c.p[who]!, MEMBERS);
    await expect(
      page.locator('[data-slot="page-state"][data-kind="forbidden"]'),
      `nut-go-theo-vai: ${who} không bị từ chối ở màn Thành viên`,
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /^Việc với / }),
      `nut-go-theo-vai: ${who} thấy Gỡ khỏi sàn`,
    ).toHaveCount(0);
    await expect(
      page.getByText(REMOVE, { exact: true }),
      `nut-go-theo-vai: ${who} thấy Gỡ khỏi sàn`,
    ).toHaveCount(0);
  }
});

// ---- E9 · ban-giao-sau-go -------------------------------------------------------------------------------------------

test("ban-giao-sau-go", async ({ page }, info) => {
  const c = await company(info, "bg-go", {
    AD: ["CompanyAdmin"],
    TL: ["TeamLead"],
    LA: ["ListAgent"],
    LC: ["ListAgent"],
    BA: ["BuyerAgent"],
  });
  await keeps(c, "LA", 1, 1);
  await lock(c, "AD", "LA");

  await signIn(page, c.p["TL"]!, HANDOVER);
  const giver = page.locator(`[data-handover="${c.p["LA"]!.name}"]`);
  await page
    .getByRole("button", { name: `${HAND_OVER} · ${c.p["LA"]!.name}`, exact: true })
    .click();
  await dialog(page).getByLabel(LISTINGS_TO).click();
  await page.getByRole("option", { name: c.p["LC"]!.name, exact: true }).click();
  await dialog(page).getByLabel(CONTACTS_TO).click();
  await page.getByRole("option", { name: c.p["BA"]!.name, exact: true }).click();
  await dialog(page).getByRole("button", { name: CONFIRM_HAND_OVER, exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(giver).toContainText(`Đã bàn giao cho`);
  await expect(
    page.getByRole("button", { name: `${UNDO} · ${c.p["LA"]!.name}`, exact: true }),
  ).toBeVisible();

  await signIn(page, c.p["AD"]!, MEMBERS);
  await remove(page, c.p["LA"]!);

  await signIn(page, c.p["TL"]!, HANDOVER);
  await shellReady(page);
  await expect(giver, "ban-giao-sau-go: màn Bàn giao còn người đã gỡ").toHaveCount(0);
  await expect(page.getByText(HANDOVER_COPY.emptyTitle)).toBeVisible();
});

// ---- E11 · moi-lai-tren-man -----------------------------------------------------------------------------------------

test("moi-lai-tren-man", async ({ page }, info) => {
  test.skip(!["1440", "360"].includes(info.project.name), "mời lại ở 1440 và 360");
  const c = await company(info, "moi-lai", { AD: ["CompanyAdmin"], LA: ["ListAgent"] });
  await lock(c, "AD", "LA");
  await signIn(page, c.p["AD"]!, MEMBERS);
  await remove(page, c.p["LA"]!);
  await expect(row(page, c.p["LA"]!)).toHaveCount(0);

  await page.getByRole("button", { name: label("Invite"), exact: true }).click();
  const invite = page.locator('[data-slot="invite-dialog"]');
  await invite.getByLabel(MEMBERS_COPY.emailLabel).fill(c.p["LA"]!.email);
  await invite.getByLabel(MEMBERS_COPY.nameLabel).fill(c.p["LA"]!.name);
  await invite.getByRole("checkbox", { name: label("BuyerAgent"), exact: true }).check();
  await invite.getByRole("button", { name: label("SendInvite"), exact: true }).click();
  await expect(invite, "moi-lai-tren-man: không mời lại được người đã gỡ").toHaveCount(0);
  const back = row(page, c.p["LA"]!);
  await expect(back).toHaveCount(1);
  await expect(back.locator('[data-part="tags"] [data-slot="badge"]')).toHaveText([
    label("BuyerAgent"),
  ]);
  await expect(back.locator('[data-slot="member-locked"]')).toHaveCount(0);

  await signIn(page, c.p["LA"]!, "/");
  await shellReady(page);
  await expect(page.locator('[data-slot="page-state"][data-kind="forbidden"]')).toHaveCount(0);
  await expect(page.getByText(c.name).first()).toBeVisible();
});

// ---- E12 · nhat-ky-go-tren-man --------------------------------------------------------------------------------------

test("nhat-ky-go-tren-man", async ({ page }, info) => {
  test.skip(!["1440", "360"].includes(info.project.name), "nhật ký ở 1440 và 360");
  const c = await company(info, "nk-go", { AD: ["CompanyAdmin"], LA: ["ListAgent"] });
  await lock(c, "AD", "LA");
  await signIn(page, c.p["AD"]!, MEMBERS);
  await remove(page, c.p["LA"]!);
  await page.goto(ADMIN_LOG);
  const top = page.locator('[data-slot="admin-log"] [data-slot="settings-row"]').first();
  await expect(
    top.locator('[data-slot="item-title"]'),
    "nhat-ky-go-tren-man: màn nhật ký thiếu dòng gỡ",
  ).toHaveText(`${REMOVE} ${c.p["LA"]!.name}`);
  expect(await page.locator("body").innerText()).not.toContain("member-removed");
});

// ---- E15 · axe-go-sang-toi ------------------------------------------------------------------------------------------

test("axe-go-sang-toi", async ({ page }, info) => {
  test.setTimeout(240_000);
  const size = info.project.name;
  const c = await company(info, "axe-go", {
    AD: ["CompanyAdmin"],
    TL: ["TeamLead"],
    LA: ["ListAgent"],
    LB: ["ListAgent"],
    BA: ["BuyerAgent"],
  });
  await keeps(c, "LB", 2, 1);
  await lock(c, "AD", "LA", "LB");
  await signIn(page, c.p["AD"]!, MEMBERS);
  const drawn: string[] = [];
  const wanted: string[] = [];
  const want = (shot: string, tones: string[] = ["sang", "toi"]) =>
    wanted.push(...tones.map((t) => join(SHOTS, `${shot}-${size}-${t}.png`)));

  // The members screen as it opens, light only: the reference screen of the handover pair below (the proof file).
  await expect(row(page, c.p["LA"]!)).toHaveCount(1);
  drawn.push(...(await state(page, info, "màn Thành viên", "thanh-vien")));
  want("thanh-vien", ["sang"]);

  // A locked row's «…», open: «Mở khoá» and «Gỡ khỏi sàn».
  await more(page, c.p["LA"]!).click();
  await expect(page.getByRole("menu")).toBeVisible();
  drawn.push(...(await state(page, info, "dòng đã khoá, «…» mở", "thanh-vien-go")));
  want("thanh-vien-go");
  await page.keyboard.press("Escape");

  // The remove dialog.
  await openRemove(page, c.p["LA"]!);
  drawn.push(...(await state(page, info, "hộp Gỡ", "thanh-vien-go-hop")));
  want("thanh-vien-go-hop");
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);

  // The dialog of a person who still holds things.
  await openRemove(page, c.p["LB"]!);
  await pressAnswer(dialog(page).getByRole("button", { name: CONFIRM_REMOVE, exact: true }));
  await expect(dialog(page).locator('[data-slot="form-error"]')).toHaveText(STILL_HOLDS);
  const big = size === "1440";
  drawn.push(...(await state(page, info, "hộp Gỡ còn giữ", big ? "go-con-giu" : undefined)));
  if (big) want("go-con-giu");
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);

  // The list after a remove.
  await remove(page, c.p["LA"]!);
  await expect(row(page, c.p["LA"]!)).toHaveCount(0);
  drawn.push(
    ...(await state(page, info, "danh sách sau gỡ", big ? "thanh-vien-sau-go" : undefined)),
  );
  if (big) want("thanh-vien-sau-go");

  // The admin log's line.
  await page.goto(ADMIN_LOG);
  await expect(
    page.locator('[data-slot="admin-log"] [data-slot="settings-row"]').first(),
  ).toBeVisible();
  drawn.push(...(await state(page, info, "nhật ký với dòng gỡ", big ? "nhat-ky-go" : undefined)));
  if (big) want("nhat-ky-go");

  // The handover screen after a remove, at every width: the person removed has no row, the one still holding does.
  await signIn(page, c.p["TL"]!, HANDOVER);
  await expect(page.locator(`[data-handover="${c.p["LB"]!.name}"]`)).toBeVisible();
  await expect(page.locator(`[data-handover="${c.p["LA"]!.name}"]`)).toHaveCount(0);
  drawn.push(...(await state(page, info, "màn Bàn giao sau gỡ", "ban-giao-sau-go")));
  want("ban-giao-sau-go", ["sang"]);

  for (const file of wanted)
    expect(drawn.includes(file) && existsSync(file), `axe-go-sang-toi: thiếu ảnh ${file}`).toBe(
      true,
    );
});
