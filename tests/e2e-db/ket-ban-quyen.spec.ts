// Row ZL-4 (so-co-zalo-va-ket-ban, eval E7), signed in, on the lane's Postgres, with the real service in front of the fake Zalo:
// who may look an owner up and invite. The matrix of roles and doors is measured in tests/db; here are the cases that
// only a person at a screen meets.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { another } from "./hop-thu-san";
import {
  cell,
  greeting,
  inResult,
  INVITE,
  LOOK,
  look,
  lookUp,
  MARK,
  NOT_FRIEND,
  openContact,
  openContacts,
  openUnit,
  panel,
  part,
  peopleWorld,
  result,
  SEND,
  SOON,
} from "./ket-ban-san";

const NOT_MINE = "Chưa đi: Bạn không còn giữ căn của chủ nhà này.";
const NOT_OWNER = "Chỉ kết bạn được với chủ nhà của căn bạn giữ.";
const at = peopleWorld();

test("the unit goes to B while A writes: nothing is sent, A is told why, B may go on and A sees nothing of it", async ({
  page,
  browser,
}) => {
  const who = await at.person(61);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await inResult(page, INVITE).click();
  await greeting(page).fill("Chào chị, em xin kết bạn ạ.");
  await at.w.handOver(who.listing, at.w.E);
  await inResult(page, SEND).click();
  await expect(result(page)).toContainText(NOT_MINE, SOON);
  await expect(greeting(page)).toHaveValue("Chào chị, em xin kết bạn ạ.");
  expect(at.asked("ask-friend"), "sent by somebody who no longer keeps the unit").toEqual([]);

  const next = await another(browser, page, at.w.E.email);
  await openUnit(next, who.listing);
  await expect(result(next)).toContainText(NOT_FRIEND);
  await inResult(next, INVITE).click();
  await inResult(next, SEND).click();
  await expect(result(next)).toContainText(MARK, SOON);
  await openContacts(page);
  await expect(page.locator("body")).not.toContainText("Đã mời");
  await next.context().close();
});

test("somebody else's owner, a former owner and a contact who owns nothing: a dash, one locked line, no button", async ({
  page,
}) => {
  await at.person(62, at.w.E);
  const former = await at.person(63);
  await at.w.disown(former.listing, former.contact);
  await at.w.contact("Chủ 64", ["0900000064"]);
  const mine = await at.person(65);
  await signInWithCode(page, at.w.D.email);
  await openContacts(page);
  // One's own owner is the only one the column says a word of.
  await expect(cell(page, "Chưa tìm")).toHaveCount(1);
  for (const name of ["[Tên] Chủ 62", "[Tên] Chủ 63", "[Tên] Chủ 64"]) {
    await openContact(page, name);
    await expect(panel(page), name).toContainText(NOT_OWNER);
    await expect(panel(page).getByRole("button", { name: LOOK, exact: true })).toHaveCount(0);
  }
  await openContact(page, mine.name);
  await expect(panel(page).getByRole("button", { name: LOOK, exact: true })).toHaveCount(1);
  expect(at.asked("find-user")).toEqual([]);
});

test("a contact a colleague is in charge of, on a unit A keeps: A looks up and invites from the contacts", async ({
  page,
}) => {
  const who = await at.person(66);
  const [row] = await at.w.rows<{ charge: string }>(
    "select owner_member::text as charge from contacts where id = $1",
    [who.contact],
  );
  expect(row!.charge, "A must not be the one in charge here").not.toBe(at.w.D.id);
  await signInWithCode(page, at.w.D.email);
  await openContact(page, who.name);
  await panel(page).getByRole("button", { name: LOOK, exact: true }).click();
  await expect(result(page), "holder refused").toContainText(who.zalo, SOON);
  await inResult(page, INVITE).click();
  await inResult(page, SEND).click();
  await expect(result(page)).toContainText(MARK, SOON);
  expect(at.asked("ask-friend").map((c) => c["to"])).toEqual([who.user]);
});

// Row ZL-3 (AC-2): a team lead has the owners of every unit. Who it was stays with the one who pressed.
test("a team lead reads how they stand and not who it is; a buyer's agent and the admin read nothing", async ({
  page,
  browser,
}) => {
  const who = await at.person(67);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  const lead = await another(browser, page, at.w.people.TeamLead.email);
  await openUnit(lead, who.listing);
  await expect(part(lead)).toContainText(NOT_FRIEND);
  await expect(part(lead), "a colleague's result").not.toContainText(who.zalo);
  await lead.context().close();
  for (const role of ["BuyerAgent", "CompanyAdmin"] as const) {
    const other = await another(browser, page, at.w.people[role].email);
    await openUnit(other, who.listing);
    await expect(other.locator('[data-slot="zalo-result"]'), `${role} reads zalo`).toHaveCount(0);
    await expect(other.getByText(NOT_FRIEND)).toHaveCount(0);
    await other.context().close();
  }
  await openUnit(page, who.listing);
  await expect(part(page)).toContainText(NOT_FRIEND);
  await look(page);
  await expect(result(page)).toContainText(who.zalo, SOON);
});
