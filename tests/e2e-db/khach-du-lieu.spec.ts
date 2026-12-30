// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E9), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: what Zalo said of a buyer and what was written to them stays where it may be. The tables, the roles and the
// erased contact are measured in tests/db/khach-du-lieu.db.test.ts and khach-xoa-dua.db.test.ts.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { door, entryOf, noteBox, openInbox, send, tab } from "./hop-thu-san";
import {
  greeting,
  INVITE,
  inResult,
  MARK,
  openContact,
  pressOnceRead,
  result,
  SEND,
  SOON,
} from "./ket-ban-san";
import { buyersWorld, found, known, SEEN } from "./khach-san";
import { allOver } from "./nhan-chu-nha-san";
import { button, seenIn } from "./zalo-san";

const world = buyersWorld();
const { at } = world;

test("a message, a note and a greeting carry marks: Zalo gets the two K sent, no log and no file has any", async ({
  page,
}) => {
  const M = await world.buyer(81, world.K);
  const [hello, reply, note] = ["dau-loi-chao-81", "dau-tra-loi-81", "dau-ghi-chu-81"];
  await signInWithCode(page, world.K.email);
  await found(page, M);
  await inResult(page, INVITE).click();
  await greeting(page).fill(hello);
  await pressOnceRead(inResult(page, SEND));
  await expect(result(page)).toContainText(MARK, SOON);
  await world.wrote(M, "dau-tin-toi-81");
  await openInbox(page, { contactId: M.contact });
  await expect(entryOf(page, "dau-tin-toi-81")).toBeVisible(SEEN);
  await send(page, reply);
  await tab(page, "Ghi chú nội bộ").click();
  await noteBox(page).fill(note);
  await button(page, "Lưu ghi chú").click();
  await expect(entryOf(page, note)).toBeVisible();
  await expect.poll(() => at.w.calls("send-text").length, SEEN).toBe(1);
  await allOver(at.w);

  const said = JSON.stringify(at.w.zalo.calls);
  for (const mark of [hello, reply]) expect(said, `${mark} never reached Zalo`).toContain(mark);
  for (const mark of [note, "dau-tin-toi-81", world.K.name])
    expect(said, `Zalo was told ${mark}`).not.toContain(mark);
  for (const mark of [hello, reply, note, "dau-tin-toi-81"]) {
    const places = await seenIn(at.w, mark);
    expect(places, `${mark} is in a log`).not.toContain("log");
    expect(places, `${mark} is in a file of the service`).not.toContain("files");
  }
});

test("what Zalo calls them is read for two minutes and then by nobody, and the database forgets it", async ({
  page,
}) => {
  const M = await world.buyer(82, world.K);
  await signInWithCode(page, world.K.email);
  const lookup = `/lookups/${await known(page, M)}`;
  const name = M.zalo;
  expect((await door(page, "GET", lookup)).text, "the name was never told").toContain(name);
  expect(await seenIn(at.w, name), "the name was never kept").toContain("database");
  expect((await door(page, "GET", `/relations/${M.contact}`)).status).toBe(200);
  await at.later(130);
  for (const path of [lookup, `/relations/${M.contact}`, "/inbox"])
    expect((await door(page, "GET", path)).text, `${path} still tells`).not.toContain(name);
  await openContact(page, M.name);
  await expect(page.locator("body")).not.toContainText(name);
  expect(await seenIn(at.w, name), "the database still has it").not.toContain("database");
});
