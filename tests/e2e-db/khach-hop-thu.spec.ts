// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E1), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: the inbox of a buyer's agent holds their own buyers and nobody else. Every pair of a reader and a contact is
// measured in tests/db/khach-cua.db.test.ts; the four states of the connection in ui/inbox/buyer-inbox.test.tsx.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { another, door, entryOf, openInbox, rowOf, search, unitsOf } from "./hop-thu-san";
import { buyersWorld, known, SEEN } from "./khach-san";

const EMPTY = "Chưa có khách nào của bạn nhắn tới. Mở Liên hệ để mời khách kết bạn.";
const LEAD_FIRST = "Khách chưa tìm trên Zalo mà nhắn tới thì Trưởng nhóm có thể thấy trước.";
const world = buyersWorld();
const { at } = world;

test("nobody wrote yet: K reads where to invite somebody, and who sees a buyer first", async ({
  page,
}) => {
  await signInWithCode(page, world.K.email);
  await openInbox(page);
  await expect(page.getByText(EMPTY)).toBeVisible();
  await expect(page.getByText(LEAD_FIRST)).toBeVisible();
  await expect(search(page)).toHaveAttribute("placeholder", "Gõ tên khách của bạn");
});

test("K has M, and neither the list, the search nor the screen holds a colleague's buyer, an owner or a unit", async ({
  page,
  browser,
}) => {
  const colleague = await world.secondAgent();
  const M = await world.buyer(31, world.K);
  const Q = await world.buyer(32, colleague);
  const P = await world.buyer(33, world.K, at.w.D);
  const owner = await at.person(34);
  await signInWithCode(page, world.K.email);
  await known(page, M);
  const other = await another(browser, page, colleague.email);
  await known(other, Q);
  const talk = await world.wrote(M, "[lời của M]");
  const theirs = await world.wrote(Q, "[lời của Q]");

  await openInbox(page);
  await expect(rowOf(page, { contactId: M.contact })).toBeVisible(SEEN);
  const list = await door(page, "GET", "/inbox");
  // The search looks through this very answer, so nobody it does not hold can be found with it.
  expect(list.text, "M is missing").toContain(talk);
  for (const hidden of [
    ...[theirs, Q.contact, P.contact, owner.contact, owner.listing],
    ...["[lời của Q]", "MAU-0", owner.phone, Q.phone],
  ])
    expect(list.text, "K is told of somebody who is not theirs").not.toContain(hidden);
  await search(page).fill(Q.name);
  await expect(page.getByText("Không có cuộc nào khớp")).toBeVisible();

  await openInbox(page, { contactId: M.contact });
  await expect(entryOf(page, "[lời của M]")).toBeVisible();
  await expect(unitsOf(page)).toHaveCount(0);
  await expect(page.locator("main button:disabled")).toHaveCount(0);
  await other.context().close();
});
