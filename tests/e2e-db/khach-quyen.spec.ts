// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E8), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: what a person at the screen learns of somebody who is not theirs. The matrix of people, rights and layers is measured in
// tests/db/khach-quyen.db.test.ts.
import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { another, door, openInbox } from "./hop-thu-san";
import { LOOK, openContact, openUnit, panel, part, result, SOON } from "./ket-ban-san";
import { buyersWorld, NOT_FROM_INBOX, saysOf } from "./khach-san";
import { allOver } from "./nhan-chu-nha-san";

const world = buyersWorld();
const { at } = world;

test("a buyer who owns a unit now and a buyer of a colleague: the same sentence letter for letter, and the same answer of the door", async ({
  page,
}) => {
  const colleague = await world.secondAgent();
  const P = await world.buyer(21, world.K, at.w.D);
  const Q = await world.buyer(22, colleague);
  await signInWithCode(page, world.K.email);
  const told: string[] = [];
  for (const who of [P, Q]) {
    await openContact(page, who.name);
    told.push(await saysOf(page, who.name));
    await expect(panel(page).getByRole("button", { name: LOOK, exact: true })).toHaveCount(0);
  }
  expect(told, "the two differ").toEqual([NOT_FROM_INBOX, NOT_FROM_INBOX]);
  const [ofP, ofQ] = await Promise.all(
    [P, Q].map((who) => door(page, "GET", `/relations/${who.contact}`)),
  );
  expect([ofP!.status, ofP!.text.replaceAll(P.contact, "id")]).toEqual([
    ofQ!.status,
    ofQ!.text.replaceAll(Q.contact, "id"),
  ]);
  for (const who of [P, Q]) {
    const pressed = await door(page, "POST", "/lookups/contact", {
      ...{ contactId: who.contact, requestId: randomUUID() },
    });
    expect(pressed.status, "looked up somebody who is not theirs").toBe(403);
  }
  expect(await world.tasks("find-user")).toHaveLength(0);
});

test("K opens the address of a colleague's buyer, of an owner and of nobody: one answer", async ({
  page,
}) => {
  const Q = await world.buyer(23, await world.secondAgent());
  const owner = await at.person(24);
  const nobody = { contact: randomUUID() };
  await signInWithCode(page, world.K.email);
  const answers: string[] = [];
  for (const who of [Q, owner, nobody]) {
    const answer = await door(page, "GET", `/inbox/${who.contact}`);
    answers.push(`${answer.status} ${answer.text.replaceAll(who.contact, "id")}`);
    await openInbox(page, { contactId: who.contact });
    await expect(page.getByText("Không đủ quyền", { exact: true })).toBeVisible(SOON);
    await expect(page.locator("body")).not.toContainText("chủ nhà");
  }
  expect(new Set(answers).size, "the door tells them apart").toBe(1);
});

test("a list agent types the number of a buyer, then one nobody has: the same card, no way to invite or write, and one turn each", async ({
  page,
  browser,
}) => {
  const M = await world.buyer(25, world.K);
  const mine = await at.person(26);
  at.w.zalo.addPerson({
    user: "la-27",
    phone: "0900000027",
    name: "[Tên] Zalo 27",
    relation: "none",
  });
  await signInWithCode(page, at.w.D.email);
  // K found M already, so that there is a conversation the list agent must not hear of.
  const agent = await another(browser, page, world.K.email);
  await openContact(agent, M.name);
  await panel(agent).getByRole("button", { name: LOOK, exact: true }).click();
  await expect(result(agent)).toContainText(M.zalo, SOON);
  await agent.context().close();

  const told: string[] = [];
  for (const [phone, zalo] of [
    [M.phone, M.zalo],
    ["0900000027", "[Tên] Zalo 27"],
  ] as const) {
    await openUnit(page, mine.listing);
    await part(page).getByRole("button", { name: "Ghi chủ nhà", exact: true }).click();
    await part(page).getByLabel("Số chủ nhà", { exact: true }).fill(phone);
    const typed = part(page).locator('[data-slot="zalo-typed"]');
    await typed.getByRole("button", { name: LOOK, exact: true }).click();
    await expect(typed).toContainText(zalo, SOON);
    told.push((await typed.innerText()).replaceAll(zalo, "[ai]"));
  }
  expect(told[0], "the number of a buyer reads otherwise").toBe(told[1]);
  await allOver(at.w);
  expect(at.asked("find-user")).toHaveLength(3);

  const [talk] = await at.w.rows<{ id: string }>(
    "select id from conversations where contact_id = $1",
    [M.contact],
  );
  const invited = await door(page, "POST", "/invitations", {
    ...{ requestId: randomUUID(), conversationId: talk!.id, greeting: "Chào chị ạ." },
  });
  const wrote = await door(page, "POST", `/conversations/${talk!.id}/messages`, {
    ...{ requestId: randomUUID(), text: "chào chị" },
  });
  for (const answer of [invited, wrote]) expect([403, 404]).toContain(answer.status);
  expect([...(await world.tasks("ask-friend")), ...(await world.tasks("send-text"))]).toEqual([]);
});
