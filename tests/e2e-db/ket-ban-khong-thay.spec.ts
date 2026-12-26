// Row ZL-4 (so-co-zalo-va-ket-ban, eval E2), signed in, on the lane's Postgres, with the real service in front of the fake Zalo:
// a lookup that gives nobody. Every sentence is the one of the state table, written by hand; the typed name and number
// stay as they were, and each «Chưa tìm được:» brings its own button. Test data only: «[Tên]» and 0900 000 0xx.
import { expect, test, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { signInWithCode } from "./dang-nhap-vai";
import {
  LOOK,
  look,
  openContact,
  openContacts,
  openUnit,
  panel,
  part,
  peopleWorld,
  result,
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

test("the service goes away before it takes the lookup: «Đang tìm…» until the task ends, then the reason and the button", async ({
  page,
}) => {
  await typing(page, "0900000033");
  await at.w.kill(at.w.services[0]!);
  await lookButton(page).click();
  await until(async () => (await at.w.tasks("find-user")).length === 1, "no task was placed");
  await expect(typed(page)).toContainText("Đang tìm…");
  // Before the time is up the screen does not give up by itself.
  await page.waitForTimeout(3_000);
  await expect(typed(page), "screen gave up before the task").toContainText("Đang tìm…");
  await at.w.pass(61);
  await expect(typed(page)).toContainText(OFFLINE, { timeout: 10_000 });
  await expect(lookButton(page)).toBeEnabled();
  await kept(page, "0900000033");
  expect(lookups()).toEqual([]);
});

test("the service goes away once it was let look: save and go on meanwhile, «Zalo không trả lời.» at the end, and found when it is back", async ({
  page,
}) => {
  const phone = "0900000036";
  at.w.zalo.addPerson({ user: "nguoi-36", phone, name: "[Tên] Zalo 36", relation: "none" });
  await at.person(37);
  at.w.zalo.answerNext("silence");
  await typing(page, phone);
  await lookButton(page).click();
  await until(() => lookups().length === 1, "Zalo was never asked");
  await at.w.kill(at.w.services[0]!);
  const [task] = await at.w.tasks("find-user");
  expect(task!.state, "not let go yet: another case").toBe("granted");
  await expect(typed(page)).toContainText("Đang tìm…");

  // Nothing of the work waits for it: the owner is saved, and the next record opens.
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
  await expect(result(page), "screen gave up before the task").toContainText("Đang tìm…");

  await at.w.pass(61);
  await expect(result(page)).toContainText("Chưa tìm được: Zalo không trả lời.", {
    timeout: 10_000,
  });
  at.w.startService();
  await at.w.ready();
  await look(page);
  await expect(result(page)).toContainText("[Tên] Zalo 36", { timeout: 15_000 });
  expect(lookups().map((c) => c["phone"])).toEqual([phone, phone]);
});

test("the brokerage looked up a hundred times today: a locked line at all four places, no button, no task", async ({
  page,
}) => {
  const contact = await at.w.contact("Chủ cũ", ["0900000034"]);
  const listing = await at.w.unit(at.w.D, "MAU-0202", [contact]);
  await at.owner.query(
    `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, state, ended_at)
     select $1, c.id, 'x', 'find-user', $2, gen_random_uuid(), 'done', now()
       from messaging_channels c, generate_series(1, 100) where c.company_id = $1`,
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
