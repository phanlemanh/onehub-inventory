// Row ZL-4 (so-co-zalo-va-ket-ban, evals E3 and E5), signed in, on the lane's Postgres, with the real service in front of the
// fake Zalo: a person who takes their time, and a person on Zalo who is already tied to another contact.
import { expect, test, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { signInWithCode } from "./dang-nhap-vai";
import {
  greet,
  greeting,
  inResult,
  INVITE,
  LOOK,
  look,
  lookUp,
  MARK,
  NOT_FRIEND,
  openContact,
  openUnit,
  panel,
  part,
  peopleWorld,
  pressOnceRead,
  result,
  SEND,
  SOON,
} from "./ket-ban-san";

const OTHER_CONTACT =
  "Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ.";
const at = peopleWorld();

/** A number typed for a new owner and found, but not saved yet. */
async function typedAndFound(page: Page, n: number): Promise<void> {
  const phone = `09000000${n}`;
  at.w.zalo.addPerson({ user: `nguoi-${n}`, phone, name: `[Tên] Zalo ${n}`, relation: "none" });
  const listing = await at.w.unit(at.w.D, `MAU-05${n}`, []);
  await signInWithCode(page, at.w.D.email);
  await openUnit(page, listing);
  await part(page)
    .getByRole("button", { name: label("AddListingOwner"), exact: true })
    .click();
  await part(page).getByLabel(label("OwnerName"), { exact: true }).fill(`[Tên] Chủ ${n}`);
  await part(page).getByLabel(label("OwnerPhone"), { exact: true }).fill(phone);
  await part(page).getByRole("button", { name: LOOK, exact: true }).click();
  await expect(part(page)).toContainText(`[Tên] Zalo ${n}`, SOON);
}
const save = (page: Page) => panel(page).getByRole("button", { name: "Lưu", exact: true }).click();

test("saved fourteen minutes after the lookup: invited without another one, though the greeting takes over two minutes", async ({
  page,
}) => {
  await typedAndFound(page, 11);
  await at.later(14 * 60);
  await save(page);
  await inResult(page, INVITE).click();
  await greeting(page).fill("Chào chị, em xin kết bạn ạ.");
  await at.later(130);
  await pressOnceRead(inResult(page, SEND));
  await expect(result(page)).toContainText(MARK, SOON);
  expect(at.asked("find-user"), "looked up again by itself").toHaveLength(1);
  expect(at.asked("ask-friend").map((c) => c["to"])).toEqual(["nguoi-11"]);
});

test("found the day before: invited today from the contacts, without another lookup", async ({
  page,
}) => {
  const who = await at.person(13);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await at.later(24 * 3600);
  await openContact(page, who.name);
  await expect(result(page)).toContainText(NOT_FRIEND);
  await expect(page.locator("body"), "a name kept for a day").not.toContainText(who.zalo);
  await greet(page);
  await expect(result(page)).toContainText(MARK, SOON);
  expect(at.asked("find-user"), "looked up again by itself").toHaveLength(1);
  expect(at.asked("ask-friend").map((c) => c["to"])).toEqual([who.user]);
});

test("saved sixteen minutes after it: no invitation is offered and nobody is looked up until one presses again", async ({
  page,
}) => {
  await typedAndFound(page, 12);
  await at.later(16 * 60);
  await save(page);
  await expect(part(page)).toContainText("[Tên] Chủ 12");
  await at.w.asked(2);
  await expect(part(page).getByRole("button", { name: INVITE, exact: true })).toHaveCount(0);
  expect(at.asked("find-user"), "looked up again by itself").toHaveLength(1);
  await look(page);
  await expect(result(page)).toContainText(NOT_FRIEND, SOON);
  await greet(page);
  await expect(result(page)).toContainText(MARK, SOON);
  expect(at.asked("ask-friend")).toHaveLength(1);
});

test("the same person under a colleague's contact: told to have the two merged, no invitation, nothing of the talk is read", async ({
  page,
}) => {
  const theirs = await at.person(56, at.w.E);
  at.w.zalo.message({ from: theirs.user, text: "chuoi-tin-cua-dong-nghiep" });
  // Found once for the colleague's contact, so the person is tied to it.
  await signInWithCode(page, at.w.E.email);
  await lookUp(page, theirs);
  // The person moved to a new number, and D wrote that one down as another contact.
  at.w.zalo.addPerson({
    user: theirs.user,
    phone: "0900000057",
    name: theirs.zalo,
    relation: "none",
  });
  const contact = await at.w.contact("Chủ 57", ["0900000057"]);
  const listing = await at.w.unit(at.w.D, "MAU-0357", [contact]);
  await page.context().clearCookies();
  await signInWithCode(page, at.w.D.email);
  await openUnit(page, listing);
  await look(page);
  await expect(result(page), "invited past the other contact").toContainText(OTHER_CONTACT, SOON);
  await expect(result(page).getByRole("button")).toHaveCount(0);
  const talks = await page.request.get("/api/v1/messaging/inbox");
  expect(await talks.text(), "a colleague's talk is read").not.toContain("chuoi-tin");
  expect(at.asked("ask-friend")).toEqual([]);
});
