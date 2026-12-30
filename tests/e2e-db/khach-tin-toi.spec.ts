// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E6), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: whose inbox a buyer's words come into. Every pair of a sender and a reader is measured in
// tests/db/khach-tin-toi.db.test.ts.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { give, listOf, openTalk, rowOfTalk } from "./giao-san";
import { another, box, door, entryOf, openInbox, rowOf } from "./hop-thu-san";
import { buyersWorld, known, SEEN } from "./khach-san";

const PAUSED = "Người này là khách mua. Trưởng nhóm lo tiếp cuộc trò chuyện này.";
const world = buyersWorld();
const { at } = world;

test("a buyer K looked up writes: K has it within 30 seconds without a reload; a list agent has nothing and no notice", async ({
  page,
  browser,
}) => {
  const M = await world.buyer(51, world.K);
  await signInWithCode(page, world.K.email);
  await known(page, M);
  await openInbox(page);
  const keeper = await another(browser, page, at.w.D.email);
  const talk = await world.wrote(M, "[lời mới của M]");
  await expect(rowOf(page, { contactId: M.contact })).toBeVisible(SEEN);
  const { body, text } = await door(keeper, "GET", "/inbox");
  expect(body["held"], "a list agent is told of a buyer").toBe(false);
  expect(text).not.toContain(talk);
  await keeper.context().close();
});

test("a buyer nobody looked up writes: the team lead has it, K has nothing until K finds them, then every line in order", async ({
  page,
  browser,
}) => {
  const N = await world.buyer(52, world.K);
  await signInWithCode(page, world.K.email);
  const words = ["[N một]", "[N hai]", "[N ba]"];
  let talk = "";
  for (const line of words) talk = await world.wrote(N, line);
  expect(await listOf(page), "K is told before anybody looked").toEqual([]);
  const lead = await another(browser, page, world.lead.email);
  await openTalk(lead, talk);
  await expect(entryOf(lead, words[0]!)).toBeVisible(SEEN);

  await known(page, N);
  await openInbox(page, { contactId: N.contact });
  for (const line of words) await expect(entryOf(page, line)).toBeVisible(SEEN);
  const said = await page.getByRole("log").innerText();
  const places = words.map((line) => said.indexOf(line));
  expect(places, "out of order").toEqual([...places].sort((a, b) => a - b));
  await lead.context().close();
});

test("a conversation was given to D by hand and turns out to be a buyer's: the words go, D reads why, and can still copy", async ({
  page,
  browser,
}) => {
  const N = await world.buyer(53, world.K);
  const talk = await world.wrote(N, "[lời của người lạ]");
  await signInWithCode(page, at.w.D.email);
  const lead = await another(browser, page, world.lead.email);
  await openInbox(lead);
  await give(lead, at.w, talk, at.w.D.id);
  await openTalk(page, talk);
  await expect(entryOf(page, "[lời của người lạ]")).toBeVisible(SEEN);
  await box(page).fill("[D viết dở]");

  await known(lead, N);
  await expect(page.getByText(PAUSED)).toBeVisible(SEEN);
  await expect(page.getByText("[lời của người lạ]")).toHaveCount(0);
  await expect(page.locator("textarea[readonly]")).toHaveValue("[D viết dở]");
  await openInbox(page);
  await expect(rowOfTalk(page, talk)).toHaveCount(0);
  await lead.context().close();
});
