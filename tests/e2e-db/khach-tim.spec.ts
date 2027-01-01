// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E2), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: a buyer is looked up from the inbox, from their record and from their row in the table of the contacts, one press for one
// question with the number on the screen, and what a changed number or a merge does to a conversation. The other endings are measured in
// tests/db/khach-tim-moi.db.test.ts and khach-tim-lai.db.test.ts.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { another, box, door, entryOf, openInbox, search, send } from "./hop-thu-san";
import {
  INVITE,
  LOOK,
  NOT_FRIEND,
  openContact,
  openContacts,
  panel,
  result,
  SOON,
} from "./ket-ban-san";
import { buyersWorld, found, known, MERGED, SEEN } from "./khach-san";
import { allOver } from "./nhan-chu-nha-san";
import { button } from "./zalo-san";

const CHANGED = "Số của khách đã đổi. Tìm lại trên Zalo trước khi nhắn.";
const world = buyersWorld();
const { at } = world;
const asked = () => at.asked("find-user").map((call) => call["phone"]);

test("from the inbox, the record and the table of the contacts: each press asks Zalo once, for the number of that buyer", async ({
  page,
}) => {
  const [first, second] = [await world.buyer(71, world.K), await world.buyer(72, world.K)];
  const third = await world.buyer(77, world.K);
  await signInWithCode(page, world.K.email);
  await openInbox(page);
  await search(page).fill(first.name);
  await button(page, LOOK).dblclick();
  // The frame of the invitation (row ZL-4) speaks of a buyer as of an owner: what is known of them, and the next step.
  await expect(page.getByText(/^Đã thấy trên Zalo|^Chưa kết bạn với/)).toBeVisible(SOON);
  await expect(button(page, INVITE)).toBeVisible();
  await allOver(at.w);
  expect(asked()).toEqual([first.phone]);
  await found(page, second);
  expect(asked()).toEqual([first.phone, second.phone]);
  await openContacts(page);
  const row = page.getByRole("row").filter({ hasText: third.name });
  await row.getByRole("button", { name: `Việc với ${third.name}`, exact: true }).click();
  await page.getByRole("menuitem", { name: LOOK, exact: true }).click();
  // It opens their record, where the answer stands.
  await expect(panel(page)).toContainText(third.name);
  await expect(result(page)).toContainText(third.zalo, SOON);
  await expect(result(page)).toContainText(NOT_FRIEND);
  await allOver(at.w);
  expect(asked()).toEqual([first.phone, second.phone, third.phone]);
});

test("the number of M changes: K still reads, nothing goes until M is looked up again", async ({
  page,
}) => {
  const M = await world.buyer(73, world.K);
  await signInWithCode(page, world.K.email);
  await known(page, M);
  const talk = await world.wrote(M, "[lời của M]");
  await openInbox(page, { contactId: M.contact });
  await expect(box(page)).toBeVisible(SEEN);
  const now = "0900000074";
  at.w.zalo.addPerson({ user: M.user, phone: now, name: M.zalo, relation: "none" });
  await at.w.renumber(M.contact, now);
  await expect(page.getByText(CHANGED).first()).toBeVisible(SEEN);
  await expect(entryOf(page, "[lời của M]")).toBeVisible();
  const refused = await door(page, "POST", `/conversations/${talk}/messages`, {
    ...{ requestId: crypto.randomUUID(), text: "[chưa được gửi]" },
  });
  expect(refused.status, refused.text).toBe(409);

  await openContact(page, M.name);
  await panel(page).getByRole("button", { name: LOOK, exact: true }).click();
  await expect(result(page)).toContainText(M.zalo, SOON);
  await openInbox(page, { contactId: M.contact });
  await send(page, "[lời sau khi tìm lại]");
  const sent = () => at.w.calls("send-text").map((call) => call["text"]);
  await expect.poll(sent, SEEN).toEqual(["[lời sau khi tìm lại]"]);
  await allOver(at.w);
  expect(sent(), "the refused message went").toEqual(["[lời sau khi tìm lại]"]);
  expect(asked()).toEqual([M.phone, now]);
});

test("two contacts were made one: K and the team lead read the day, the name and three digits, the admin no digit; gone after the first message", async ({
  page,
  browser,
}) => {
  const M = await world.buyer(75, world.K);
  const twin = await world.buyer(76, world.K);
  await signInWithCode(page, world.K.email);
  await known(page, M);
  await world.wrote(M, "[lời của M]");
  await world.asLead(MERGED, (lead) => [twin.contact, M.contact, lead]);
  const notice = /^Gộp từ hai liên hệ ngày \d\d\/\d\d, /;
  const reads = async (reader: typeof page) => {
    await openInbox(reader, { contactId: M.contact });
    const said = reader.getByText(notice).first();
    await expect(said).toBeVisible(SEEN);
    return said.innerText();
  };
  const told = await reads(page);
  expect(told).toContain(`${world.lead.name} gộp.`);
  expect(told).toContain(`số đuôi ${M.phone.slice(-3)}`);
  const [lead, admin] = [
    await another(browser, page, world.lead.email),
    await another(browser, page, at.w.people.CompanyAdmin.email),
  ];
  expect(await reads(lead)).toBe(told);
  expect(await reads(admin)).not.toContain("số đuôi");
  const { text } = await door(admin, "GET", `/inbox/${M.contact}`);
  expect(text, "the admin is sent the digits").not.toMatch(/"tail"/);

  await send(page, "[lời đầu sau khi gộp]");
  await expect(page.getByText(notice)).toHaveCount(0, SEEN);
  await Promise.all([lead, admin].map((reader) => reader.context().close()));
});
