// Row ZL-4 (so-co-zalo-va-ket-ban, eval E6), signed in, on the lane's Postgres, with the real service in front of the fake Zalo:
// the brokerage's account is disconnected or expired. Disconnected: the pages say nothing of it. Expired: what is known
// stays readable, one locked line names who may scan again. No door takes a task in either. Connected again, all is back.
import { randomUUID } from "node:crypto";

import { expect, test, type Page } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { door } from "./hop-thu-san";
import {
  cell,
  greet,
  INVITE,
  LOOK,
  lookUp,
  MARK,
  openContact,
  openContacts,
  openUnit,
  panel,
  part,
  peopleWorld,
  result,
  SOON,
} from "./ket-ban-san";

const at = peopleWorld();

/** The three doors, called without a screen: each refuses, and no task is written. */
async function doorsRefuse(page: Page, who: { contact: string; listing: string }, talk: string) {
  const before = (await at.w.tasks()).length;
  for (const [path, body] of [
    ["/lookups/contact", { contactId: who.contact }],
    ["/lookups/number", { listingId: who.listing, phone: "0900000079" }],
    ["/invitations", { conversationId: talk, greeting: "Chào chị ạ." }],
  ] as const) {
    const answer = await door(page, "POST", path, { requestId: randomUUID(), ...body });
    expect(answer.status, path).toBeGreaterThanOrEqual(400);
    expect(answer.body["taskId"], path).toBeUndefined();
  }
  expect(await at.w.tasks()).toHaveLength(before);
}
const noButton = async (page: Page) => {
  for (const name of [LOOK, INVITE])
    await expect(page.getByRole("button", { name, exact: true }), name).toHaveCount(0);
};
async function invited(page: Page, n: number) {
  const who = await at.person(n);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await greet(page);
  await expect(result(page)).toContainText(MARK, SOON);
  const [talk] = await at.w.rows<{ id: string }>(
    "select id from conversations where contact_id = $1",
    [who.contact],
  );
  return { who, talk: talk!.id };
}

test("connected: «Tìm trên Zalo» stands at each of the four ways", async ({ page }) => {
  const who = await at.person(74);
  await signInWithCode(page, at.w.D.email);
  await openUnit(page, who.listing);
  const looks = page.getByRole("menuitem", { name: LOOK, exact: true });
  await part(page)
    .getByRole("button", { name: /^Việc với/ })
    .click();
  await expect(looks, "the «…» of the owner").toHaveCount(1);
  await page.keyboard.press("Escape");
  await part(page).getByRole("button", { name: "Ghi chủ nhà", exact: true }).click();
  await part(page).getByLabel("Số chủ nhà", { exact: true }).fill("0900000075");
  await expect(
    part(page).getByRole("button", { name: LOOK, exact: true }),
    "under the number being typed",
  ).toHaveCount(1);
  await openContacts(page);
  await page
    .getByRole("row")
    .filter({ hasText: who.name })
    .locator('[data-slot="row-actions"]')
    .first()
    .click();
  await expect(looks, "the «…» of the row").toHaveCount(1);
  await openContact(page, who.name);
  await expect(
    panel(page).getByRole("button", { name: LOOK, exact: true }),
    "beside the number",
  ).toHaveCount(1);
  expect(at.asked("find-user"), "looked up without a press").toEqual([]);
});

test("expired: the mark and the column stay, one locked line names the admin, no button; the same number again and all is back", async ({
  page,
}) => {
  const { who, talk } = await invited(page, 71);
  const other = await at.person(72);
  at.w.zalo.refuse();
  await at.w.reaches("expired", "the account never expired", 60_000);

  const locked = `Zalo của sàn đã hết phiên. Nhờ Quản trị sàn ${at.w.people.CompanyAdmin.name} quét lại mã ở Cài đặt › Zalo của sàn.`;
  await openUnit(page, who.listing);
  await expect(result(page)).toContainText(MARK);
  await openUnit(page, other.listing);
  await expect(part(page).getByText(locked, { exact: true })).toHaveCount(1);
  await noButton(page);
  await openContact(page, other.name);
  await expect(cell(page, "Đã mời")).toHaveCount(1);
  await expect(panel(page).getByText(locked, { exact: true })).toHaveCount(1);
  await noButton(page);
  await doorsRefuse(page, who, talk);

  await at.w.connect();
  await openContact(page, other.name);
  await expect(panel(page).getByRole("button", { name: LOOK, exact: true })).toHaveCount(1);
  await openUnit(page, who.listing);
  await expect(result(page)).toContainText(MARK);
});

test("disconnected: nothing of it on either page, not even the mark of an invitation, and the doors refuse", async ({
  page,
  browser,
}) => {
  const { who, talk } = await invited(page, 73);
  const context = await browser.newContext({ baseURL: new URL(page.url()).origin });
  const admin = await context.newPage();
  await signInWithCode(admin, at.w.people.CompanyAdmin.email);
  const off = await admin.request.post("/api/v1/messaging/channel/disconnect", { data: {} });
  expect(off.ok(), await off.text()).toBe(true);
  await at.w.reaches("disconnected", "the account never disconnected", 30_000);
  await context.close();

  await openUnit(page, who.listing);
  await expect(part(page)).toContainText(who.name);
  await expect(part(page), "zalo shown while not connected").not.toContainText("Zalo");
  await expect(page.locator('[data-slot="zalo-result"]')).toHaveCount(0);
  await openContacts(page);
  await expect(page.getByRole("columnheader", { name: "Zalo", exact: true })).toHaveCount(0);
  await expect(cell(page, "Đã mời")).toHaveCount(0);
  await openContact(page, who.name);
  await expect(page.locator('[data-slot="zalo-result"]')).toHaveCount(0);
  await expect(page.getByRole("button", { name: LOOK, exact: true })).toHaveCount(0);
  await doorsRefuse(page, who, talk);

  await at.w.connect();
  await openUnit(page, who.listing);
  await expect(result(page), "the mark did not come back").toContainText(MARK);
});
