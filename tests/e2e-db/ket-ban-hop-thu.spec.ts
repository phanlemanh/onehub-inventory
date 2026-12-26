// Row ZL-4 (so-co-zalo-va-ket-ban, evals E3, E4 and E5), signed in, on the lane's Postgres, with the real service in front of
// the fake Zalo: the third place an owner is invited from, the inbox. The sentences are those of the state table, written by
// hand. Test data only.
import { expect, test, type Page } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { another, box, openInbox, rowOf, search } from "./hop-thu-san";
import {
  FRIEND,
  INVITE,
  LOOK,
  lookUp,
  MARK,
  NOT_FRIEND,
  openContact,
  panel,
  peopleWorld,
  result,
  SEND,
  SOON,
} from "./ket-ban-san";
import { until } from "./zalo-san";
import { pressAnswer } from "../e2e/dung-yen";

const GREETING = "Chào chị, em xin kết bạn ạ.";
const COMES_HERE = "Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.";
const LOST = "Chưa mời được: Zalo của sàn đang mất kết nối.";
const UNCLEAR = "Chưa rõ lời mời đã đi chưa. Tìm trên Zalo để biết trước khi mời lại.";
/** The list and the conversation ask by themselves; an answer is on the screen within this long. */
const SEEN = { timeout: 30_000 };

const at = peopleWorld();
type Who = Awaited<ReturnType<typeof at.person>>;

/** The owner in the list, among those without a conversation. */
async function find(page: Page, { name }: Who) {
  await openInbox(page);
  await search(page).fill(name);
  return page.getByRole("listitem").filter({ hasText: name });
}
/** The conversation; the place of its messages, inside it, carries the same name. */
const talk = (page: Page, { name }: Who) =>
  page.getByRole("region", { name: `Cuộc trò chuyện với ${name}`, exact: true }).first();
const greeting = (page: Page) => page.getByRole("textbox", { name: "Lời chào" });
const press = (where: ReturnType<typeof talk>, name: string) =>
  where.getByRole("button", { name, exact: true }).click();
const invitations = () => at.asked("ask-friend");

/** Looked up in the list of the inbox, which says that they are not friends; then «Kết bạn». */
async function begin(page: Page, who: Who) {
  await signInWithCode(page, at.w.D.email);
  const row = await find(page, who);
  await press(row, LOOK);
  await expect(row).toContainText(NOT_FRIEND, SEEN);
  await press(row, INVITE);
  return talk(page, who);
}

test("looked up from the inbox: whether they are friends is said, a friend is not invited, no name of Zalo is shown", async ({
  page,
}) => {
  const [who, friend] = [await at.person(71), await at.person(75, at.w.D, [], "friend")];
  await signInWithCode(page, at.w.D.email);
  for (const [one, says, buttons] of [
    [who, NOT_FRIEND, [INVITE]],
    [friend, FRIEND, []],
  ] as const) {
    const row = await find(page, one);
    await press(row, LOOK);
    await expect(row).toContainText(says, SEEN);
    await expect(row.getByRole("button"), `the buttons beside «${says}»`).toHaveText([...buttons]);
    await expect(page.locator("body"), "a name of Zalo in the inbox").not.toContainText(one.zalo);
  }
  await openInbox(page, { contactId: friend.contact });
  await expect(talk(page, friend)).toContainText(FRIEND, SEEN);
  await expect(talk(page, friend).getByRole("button", { name: INVITE, exact: true })).toHaveCount(
    0,
  );
  expect(at.asked("find-user"), "one press, one lookup").toHaveLength(2);
  expect(invitations()).toEqual([]);
});

test("the greeting of the inbox: Enter and «Thôi» send nothing", async ({ page }) => {
  const here = await begin(page, await at.person(76));
  await expect(here).toContainText(COMES_HERE, SOON);
  await expect(greeting(page)).toHaveValue(/Em xin kết bạn/);
  await expect(greeting(page)).not.toHaveValue(/MAU-/);
  await expect(box(page)).toHaveCount(0);
  await expect(here).not.toContainText("Enter để gửi");
  await greeting(page).press("Enter");
  await greeting(page).fill(GREETING);
  await press(here, "Thôi");
  await pressAnswer(page.getByRole("alertdialog").getByRole("button", { name: "Bỏ thay đổi" }));
  await expect(greeting(page)).toHaveCount(0);
  expect(invitations(), "sent without a press on send").toEqual([]);
});

test("the greeting of the inbox: a double press on send sends one invitation with those words", async ({
  page,
}) => {
  const who = await at.person(77);
  const here = await begin(page, who);
  await greeting(page).fill(GREETING);
  await here.getByRole("button", { name: SEND, exact: true }).dblclick();
  await expect(here).toContainText(MARK, SEEN);
  expect(
    invitations().map((c) => [c["to"], c["greeting"]]),
    "the invitation of the inbox",
  ).toEqual([[who.user, GREETING]]);
});

test("the three places: one sentence in the box, a double press on «Kết bạn» sends nothing, and the words arrive letter for letter", async ({
  page,
}) => {
  await at.owner.query("update companies set name = 'An Cư Mẫu' where id = $1", [at.w.companyId]);
  const SENTENCE =
    "Chào anh chị, em ở sàn An Cư Mẫu. Em xin kết bạn để tiện trao đổi về căn của anh chị ạ.";
  const WORDS = "Chào chị ạ,\nem là đầu chủ 🙂, xin kết bạn để trao đổi về căn hộ. Đặng – ưỡẫ";
  await signInWithCode(page, at.w.D.email);
  const people = [await at.person(31), await at.person(32), await at.person(33)];
  const [unit, contacts, inbox] = people as [Who, Who, Who];
  const onUnit = async () => {
    await lookUp(page, unit);
    return result(page);
  };
  const inContacts = async () => {
    await openContact(page, contacts.name);
    await press(panel(page), LOOK);
    await expect(result(page)).toContainText(NOT_FRIEND, SOON);
    return result(page);
  };
  const inInbox = async () => {
    const row = await find(page, inbox);
    await press(row, LOOK);
    await expect(row).toContainText(NOT_FRIEND, SEEN);
    return row;
  };
  for (const [n, arrive] of [onUnit, inContacts, inInbox].entries()) {
    const who = people[n]!;
    const here = await arrive();
    await here.getByRole("button", { name: INVITE, exact: true }).dblclick();
    await expect(greeting(page), `the sentence of place ${n + 1}`).toHaveValue(SENTENCE);
    await page.waitForTimeout(1_000);
    expect(invitations(), "sent by a double press on «Kết bạn»").toHaveLength(n);
    await greeting(page).fill(WORDS);
    await page.getByRole("button", { name: SEND, exact: true }).dblclick();
    const said = n === 2 ? talk(page, who) : result(page);
    await expect(said).toContainText(MARK, SEEN);
    expect(invitations(), "two invitations").toHaveLength(n + 1);
    expect(invitations().at(-1), "greeting changed").toMatchObject({
      ...{ to: who.user, greeting: WORDS },
    });
  }
  // The words hold no code of a unit: the owner may have several.
  expect(SENTENCE).not.toContain("MAU-");
});

test("a greeting begun and left for the list: «Kết bạn» goes back to the same words, and nothing was sent", async ({
  page,
}) => {
  const who = await at.person(78);
  await begin(page, who);
  await greeting(page).fill(GREETING);
  // The list stands beside the conversation at this width.
  const row = page.getByRole("listitem").filter({ hasText: who.name });
  await press(row, INVITE);
  await expect(greeting(page), "the words were begun anew").toHaveValue(GREETING);
  expect(invitations()).toEqual([]);
});

test("invited on a unit: the one who did and a colleague read the same mark in the inbox, and nobody looks up again", async ({
  page,
  browser,
}) => {
  const who = await at.person(72);
  await at.w.unit(at.w.E, "MAU-0472", [who.contact]);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  const row = await find(page, who);
  await press(row, INVITE);
  await press(talk(page, who), SEND);
  await expect(talk(page, who)).toContainText(MARK, SEEN);
  const colleague = await another(browser, page, at.w.E.email);
  for (const reader of [page, colleague]) {
    const line = await find(reader, who);
    await expect(line).toContainText(MARK, SEEN);
    await expect(line).toContainText(at.w.D.name);
    await expect(line.getByRole("button")).toHaveCount(0);
    await openInbox(reader, { contactId: who.contact });
    await expect(talk(reader, who)).toContainText(at.w.D.name, SEEN);
    await expect(reader.locator("body")).not.toContainText(who.zalo);
  }
  expect(at.asked("find-user"), "looked up again by itself").toHaveLength(1);
  expect(invitations()).toHaveLength(1);
  await colleague.context().close();
});

test("the other ends: nobody found is said at once, an unclear one is looked up before it is sent again, a lost connection takes the button", async ({
  page,
}) => {
  await signInWithCode(page, at.w.D.email);
  const who = await at.person(73);
  await lookUp(page, who);
  const row = await find(page, who);
  await press(row, INVITE);
  const here = talk(page, who);
  at.w.zalo.answerNext("silence");
  await press(here, SEND);
  await until(() => invitations().length === 1, "the invitation never went out");
  await at.w.pass(61);
  await expect(here, "unclear reported as not sent").toContainText(UNCLEAR, SEEN);
  await expect(here.getByRole("button", { name: INVITE, exact: true })).toHaveCount(0);
  // Only the database's clock moved: the service still waits for that answer, and would for its own minute.
  await at.w.kill(at.w.services[0]!);
  at.w.startService();
  await at.w.asked(2);
  await at.w.ready();
  await press(here, LOOK);
  await expect(here).toContainText(NOT_FRIEND, SEEN);
  expect(invitations(), "sent again by itself").toHaveLength(1);

  await press(here, INVITE);
  await greeting(page).fill(GREETING);
  await at.w.kill(at.w.services[1]!);
  await at.w.pass(100);
  await expect(here).toContainText(LOST, SEEN);
  await expect(here.getByRole("button", { name: SEND, exact: true })).toHaveCount(0);
  await expect(greeting(page)).toHaveValue(GREETING);
  at.w.startService();
  await at.w.ready();
  await expect(here.getByRole("button", { name: SEND, exact: true })).toBeVisible(SEEN);
  await expect(greeting(page)).toHaveValue(GREETING);
});

test("the owner writes while the greeting is written: the conversation is theirs, the words are there to copy, nothing was sent", async ({
  page,
}) => {
  const who = await at.person(74);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await press(await find(page, who), INVITE);
  await greeting(page).fill(GREETING);
  at.w.zalo.message({ from: who.user, text: "Căn này còn không em" });
  await expect(talk(page, who)).toContainText("Căn này còn không em", SEEN);
  await expect(box(page)).toBeVisible();
  await expect(page.getByText("Chữ bạn viết dở chưa gửi, còn ở đây để chép.")).toBeVisible();
  await expect(greeting(page)).toHaveValue(GREETING);
  await expect(rowOf(page, { contactId: who.contact })).toBeVisible();
  expect(invitations()).toEqual([]);
});
