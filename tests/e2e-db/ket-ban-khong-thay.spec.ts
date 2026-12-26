// Row ZL-4 (so-co-zalo-va-ket-ban, eval E2), signed in, on the lane's Postgres, with the real service in front of the fake Zalo:
// a lookup that gives nobody. Every sentence is the one of the state table, written by hand; the typed name and number
// stay as they were, and each «Chưa tìm được:» brings its own button. Test data only: «[Tên]» and 0900 000 0xx.
import { expect, test, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { signInWithCode } from "./dang-nhap-vai";
import {
  INVITE,
  LOOK,
  look,
  lookUp,
  NOT_FRIEND,
  NUMBER_CHANGED,
  openContact,
  openContacts,
  openUnit,
  panel,
  part,
  peopleWorld,
  result,
  SOON,
} from "./ket-ban-san";
import { until } from "./zalo-san";

const NOT_FOUND = "Số này không có Zalo, hoặc người ấy chặn tìm bằng số.";
const REFUSED = "Chưa tìm được: Zalo từ chối lần tìm này.";
const OFFLINE = "Chưa tìm được: Zalo của sàn đang mất kết nối.";
const DAY_FULL = "Hôm nay sàn đã hết lượt tìm trên Zalo.";
const NAME = "[Tên] Chủ mới";

const at = peopleWorld();

const lookups = () => at.asked("find-user");
const typed = (page: Page) => part(page).locator('[data-slot="zalo-typed"]');
const nameField = (page: Page) => part(page).getByLabel(label("OwnerName"), { exact: true });
const number = (page: Page) => part(page).getByLabel(label("OwnerPhone"), { exact: true });
const lookButton = (page: Page) => typed(page).getByRole("button", { name: LOOK, exact: true });

/** The form of a new owner, open on a unit of D, with a name and this number. */
async function typing(page: Page, phone: string): Promise<void> {
  const listing = await at.w.unit(at.w.D, "MAU-0201", []);
  await signInWithCode(page, at.w.D.email);
  await openUnit(page, listing);
  await part(page)
    .getByRole("button", { name: label("AddListingOwner"), exact: true })
    .click();
  await nameField(page).fill(NAME);
  await number(page).fill(phone);
}
async function kept(page: Page, phone: string): Promise<void> {
  await expect(nameField(page)).toHaveValue(NAME);
  await expect(number(page)).toHaveValue(phone);
}

test("half a number asks nobody; nobody found; refused, then found by the button beside the reason", async ({
  page,
}) => {
  await typing(page, "0900000");
  await lookButton(page).click();
  await expect(part(page)).toContainText("Số chủ nhà cần 10 chữ số, bắt đầu bằng 0 hoặc +84.");
  expect(await at.w.tasks("find-user"), "a task for half a number").toEqual([]);
  await kept(page, "0900000");

  await number(page).fill("0900000031");
  await lookButton(page).click();
  await expect(typed(page)).toContainText(NOT_FOUND, { timeout: 10_000 });
  await kept(page, "0900000031");

  const phone = "0900000032";
  at.w.zalo.addPerson({ user: "nguoi-32", phone, name: "[Tên] Zalo 32", relation: "none" });
  at.w.zalo.answerNext({ refuse: 221 });
  await number(page).fill(phone);
  await expect(typed(page), "stale result shown").not.toContainText(NOT_FOUND);
  await lookButton(page).click();
  await expect(typed(page)).toContainText(REFUSED, { timeout: 10_000 });
  await kept(page, phone);
  await lookButton(page).click();
  await expect(typed(page)).toContainText("[Tên] Zalo 32", { timeout: 10_000 });
  await expect(typed(page)).not.toContainText(REFUSED);
  expect(lookups().map((c) => c["phone"])).toEqual(["0900000031", phone, phone]);
});

/** Nothing of the work waits for a lookup: the owner is saved, the next record opens, and coming back it still looks. */
async function workGoesOn(page: Page): Promise<void> {
  const saved = page.waitForResponse(
    (r) => r.request().method() === "POST" && r.url().endsWith("/owners"),
  );
  await panel(page).getByRole("button", { name: "Lưu", exact: true }).click();
  expect((await saved).status()).toBe(201);
  await expect(result(page)).toContainText("Đang tìm…");
  const [on, back] = (await panel(page).locator('[aria-label="Sau"]').first().isEnabled())
    ? ["Sau", "Trước"]
    : ["Trước", "Sau"];
  await panel(page).locator(`[aria-label="${on}"]`).first().click();
  await expect(panel(page)).toContainText("[Tên] Chủ 37");
  await panel(page).locator(`[aria-label="${back}"]`).first().click();
  await expect(part(page)).toContainText(NAME);
}

for (const [when, says, times] of [
  ["before it takes the lookup", OFFLINE, 0],
  ["once it was let look", "Chưa tìm được: Zalo không trả lời.", 1],
] as const)
  test(`the service goes away ${when}: save and go on meanwhile, the reason at the end, and found when it is back`, async ({
    page,
  }) => {
    const phone = "0900000036";
    at.w.zalo.addPerson({ user: "nguoi-36", phone, name: "[Tên] Zalo 36", relation: "none" });
    await at.person(37);
    await typing(page, phone);
    if (times) at.w.zalo.answerNext("silence");
    else await at.w.kill(at.w.services[0]!);
    await lookButton(page).click();
    await until(async () => (await at.w.tasks("find-user")).length === 1, "no task was placed");
    if (times) {
      await until(() => lookups().length === 1, "Zalo was never asked");
      await at.w.kill(at.w.services[0]!);
    }
    const [task] = await at.w.tasks("find-user");
    expect(task!.state, "another case than the one named").toBe(times ? "granted" : "waiting");
    await expect(typed(page)).toContainText("Đang tìm…");
    await kept(page, phone);
    await workGoesOn(page);
    // Before the time is up the screen does not give up by itself.
    await page.waitForTimeout(3_000);
    await expect(result(page), "screen gave up before the task").toContainText("Đang tìm…");

    await at.w.pass(61);
    await expect(result(page)).toContainText(says, { timeout: 10_000 });
    expect(lookups()).toHaveLength(times);
    at.w.startService();
    await at.w.ready();
    await look(page);
    await expect(result(page)).toContainText("[Tên] Zalo 36", { timeout: 15_000 });
    expect(lookups().map((c) => c["phone"])).toEqual(Array(times + 1).fill(phone));
  });

for (const [what, away] of [
  ["Zalo's own line falls", () => at.w.zalo.drop()],
  [
    "the service has been silent for a hundred seconds",
    async () => {
      await at.w.kill(at.w.services[0]!);
      await at.w.pass(100);
    },
  ],
] as const)
  test(`${what}: said within five seconds of the press, with the button, and nobody is asked`, async ({
    page,
  }) => {
    await typing(page, "0900000038");
    await away();
    if (what.startsWith("Zalo")) await at.w.reaches("dropped", "the line never fell", 60_000);
    await lookButton(page).click();
    await expect(typed(page)).toContainText(OFFLINE, { timeout: 5_000 });
    await expect(lookButton(page)).toBeEnabled();
    await kept(page, "0900000038");
    expect(lookups()).toEqual([]);
  });

test("the number is changed while Zalo still looks: the late answer about the old one is never shown", async ({
  page,
}) => {
  const old = "0900000039";
  at.w.zalo.addPerson({ user: "nguoi-39", phone: old, name: "[Tên] Zalo 39", relation: "none" });
  await typing(page, old);
  at.w.zalo.answerNext({ lateMs: 4_000 });
  await lookButton(page).click();
  await expect(typed(page)).toContainText("Đang tìm…");
  await number(page).fill("0900000040");
  await until(
    async () => (await at.w.tasks("find-user"))[0]!.state === "done",
    "the old number was never answered",
    15_000,
  );
  // Long enough for a screen that still asks about it to have heard.
  await page.waitForTimeout(3_000);
  await expect(page.locator("body"), "stale result shown").not.toContainText("[Tên] Zalo 39");
  await expect(lookButton(page)).toBeEnabled();
  await kept(page, "0900000040");
});

test("nobody was found, then the number is corrected to one that ends in the same three: the answer goes, the look comes back", async ({
  page,
}) => {
  // Written by D, who is then in charge of the contact: only so may D correct its number.
  await typing(page, "0900000041");
  await part(page).getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(nameField(page)).toHaveCount(0);
  await look(page);
  await expect(result(page)).toContainText(NOT_FOUND, SOON);
  const menu = part(page).getByRole("button", { name: /^Việc với/ });
  await menu.click();
  await page.getByRole("menuitem", { name: label("Edit"), exact: true }).click();
  // The page holds the last three digits of a number and no more. This one is nobody's: no number begins with 00.
  await part(page).locator("input[inputmode=tel]").fill("0000000041");
  const read = page.waitForResponse((r) => /\/relations\/[^/]+$/.test(r.url()));
  await part(page).getByRole("button", { name: "Lưu", exact: true }).click();
  expect(await (await read).json()).toMatchObject({ relation: { known: "never" } });
  await expect(part(page), "the old number's answer").not.toContainText(NOT_FOUND);
  await menu.click();
  await expect(page.getByRole("menuitem", { name: LOOK, exact: true })).toBeVisible();
  expect(lookups(), "Zalo was asked without a press").toHaveLength(1);
});

test("somebody was found, then somebody else changes the number while another record is read: nobody of the old one is there to invite", async ({
  page,
}) => {
  const who = await at.person(42);
  const other = await at.person(44);
  const row = (listing: string) => page.locator(`[data-record-open="${listing}"]`).first();
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await panel(page).getByRole("button", { name: "Đóng", exact: true }).click();
  await expect(panel(page)).toHaveCount(0);
  // Opened again with nothing between, a record keeps the owners as it read them, the old number too.
  await row(other.listing).click();
  await expect(part(page)).toContainText(other.name);
  await at.w.renumber(who.contact, "0900000043");
  await row(who.listing).click();
  await expect(part(page)).toContainText("043");
  await expect(part(page), "the old number's person").not.toContainText(who.zalo);
  await expect(part(page), "the old number's person").not.toContainText(NOT_FRIEND);
  await expect(part(page)).toContainText(NUMBER_CHANGED);
  await expect(part(page).getByRole("button", { name: INVITE, exact: true })).toHaveCount(0);
  expect(lookups(), "Zalo was asked without a press").toHaveLength(1);
});

test("the brokerage looked up a hundred times today: a locked line at all four places, no button, no task", async ({
  page,
}) => {
  const contact = await at.w.contact("Chủ cũ", ["0900000034"]);
  const listing = await at.w.unit(at.w.D, "MAU-0202", [contact]);
  // Half of them from the inbox, which asks for no name and no picture.
  await at.owner.query(
    `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, card, state, ended_at)
     select $1, c.id, 'x', 'find-user', $2, gen_random_uuid(), n % 2 = 0, 'done', now()
       from messaging_channels c, generate_series(1, 100) n where c.company_id = $1`,
    [at.w.companyId, at.w.E.id],
  );
  await typing(page, "0900000035");
  await expect(typed(page)).toContainText(DAY_FULL);
  await expect(lookButton(page), "a lookup is still offered").toHaveCount(0);
  await kept(page, "0900000035");

  await openUnit(page, listing);
  await expect(part(page)).toContainText(DAY_FULL);
  await part(page)
    .getByRole("button", { name: /^Việc với/ })
    .click();
  await expect(page.getByRole("menuitem", { name: DAY_FULL, exact: true })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: LOOK, exact: true })).toHaveCount(0);

  await openContacts(page);
  await page
    .getByRole("row")
    .filter({ hasText: "[Tên] Chủ cũ" })
    .locator('[data-slot="row-actions"]')
    .click();
  const line = page.getByRole("menuitem", { name: DAY_FULL, exact: true });
  await expect(line, "no reason in the row's «…»").toBeVisible();
  await expect(line).toHaveAttribute("aria-disabled", "true");
  await expect(page.getByRole("menuitem", { name: LOOK, exact: true })).toHaveCount(0);

  await openContact(page, "[Tên] Chủ cũ");
  await expect(panel(page)).toContainText(DAY_FULL);
  await expect(page.getByRole("button", { name: LOOK, exact: true })).toHaveCount(0);
  expect(await at.w.tasks("find-user"), "101st lookup placed").toHaveLength(100);
  expect(lookups()).toEqual([]);
});
