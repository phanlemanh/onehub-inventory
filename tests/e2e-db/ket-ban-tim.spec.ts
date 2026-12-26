// Row ZL-4 (so-co-zalo-va-ket-ban, evals E1 and E3), signed in, on the lane's Postgres, with the real service in front of the
// fake Zalo: from a number typed for a new owner to an invitation on the phone, one press at a time. What Zalo was asked is
// read from the fake's own list of calls. Test data only: «[Tên]» and 0900 000 0xx.
import { expect, test, type Locator, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { CODE_IMAGE } from "../support/fake-zalo-server";
import { signInWithCode } from "./dang-nhap-vai";
import { another } from "./hop-thu-san";
import {
  INVITE,
  LOOK,
  look,
  MARK,
  NOT_FRIEND,
  openContacts,
  openUnit,
  panel,
  part,
  peopleWorld,
  result,
} from "./ket-ban-san";
import { sleep } from "./zalo-san";

const PICTURE = "https://chuoi-anh.zdn.vn/a.png";
const at = peopleWorld();
test.beforeEach(({ page }) =>
  page.route("https://*.zdn.vn/**", (route) =>
    route.fulfill({ contentType: "image/png", body: Buffer.from(CODE_IMAGE, "base64") }),
  ),
);

/** Whole numbers shown to somebody, in the two books of it. */
const reveals = async () =>
  (
    await at.w.rows<{ n: string }>(
      `select (select count(*) from owner_phone_reveals where company_id = $1)
            + (select count(*) from contact_phone_reveals where company_id = $1) as n`,
      [at.w.companyId],
    )
  )[0]!.n;
/** The units Today puts before the agent, in order. */
async function today(page: Page): Promise<string[]> {
  await page.goto("/");
  const cards = page.locator('[data-slot="today-list"] [data-listing]').filter({ visible: true });
  await expect(cards.first()).toBeVisible();
  return cards.evaluateAll((all) => all.map((card) => (card as HTMLElement).dataset["listing"]!));
}
const press = (where: Locator, name: string) =>
  where.getByRole("button", { name, exact: true }).click();
/** A whole number of an owner, however the page writes it: the screens put spaces in it. */
const WHOLE = /09000000\d\d/;
const digitsOf = async (page: Page) =>
  (await page.locator("body").innerText()).replace(/[ .\u00a0]/g, "");
const noWholeNumber = async (page: Page) =>
  expect(await digitsOf(page), "a whole number shown").not.toMatch(WHOLE);
/** The words under the number, beside nothing else: name, picture, sentence, all within ten seconds. */
async function foundUnder(page: Page, name: string) {
  await expect(result(page).locator("img"), "no picture").toHaveAttribute("src", PICTURE);
  await expect(result(page), "no answer under the number").toContainText(name, { timeout: 10_000 });
  await expect(result(page)).toContainText(NOT_FRIEND);
}

test("a new owner: typing asks nothing, one press looks up once, saving keeps the answer, one press invites the right person", async ({
  page,
}) => {
  const phone = "0900000012";
  at.w.zalo.addPerson({
    ...{ user: "nguoi-12", phone, name: "[Tên] Zalo Mười Hai" },
    ...{ avatarUrl: PICTURE, relation: "none" },
  });
  const listing = await at.w.unit(at.w.D, "MAU-0101", []);
  await signInWithCode(page, at.w.D.email);
  await openUnit(page, listing);
  await press(part(page), label("AddListingOwner"));
  await part(page).getByLabel(label("OwnerName"), { exact: true }).fill("[Tên] Chủ mới");
  await part(page).getByLabel(label("OwnerPhone"), { exact: true }).fill(phone);
  await sleep(3_000);
  expect(at.asked("find-user"), "looked up without a press").toEqual([]);

  await press(part(page), LOOK);
  const typed = part(page).locator('[data-slot="zalo-typed"]');
  await expect(typed).toContainText("[Tên] Zalo Mười Hai", { timeout: 10_000 });
  await expect(typed).toContainText("Lưu chủ nhà rồi bấm «Kết bạn».");
  await expect(typed.locator("img"), "no picture").toHaveAttribute("src", PICTURE);
  await expect(typed.getByRole("button")).toHaveCount(0);
  expect(at.asked("find-user").map((c) => c["phone"])).toEqual([phone]);

  await press(panel(page), "Lưu");
  await expect(result(page), "result lost on save").toContainText("[Tên] Zalo Mười Hai");

  // Closed and opened again, here and on the other screen, before anybody is invited: the relation is known and may be acted
  // on, and nothing of who they are on Zalo is left.
  const [owner] = await at.w.rows<{ id: string }>(
    "select contact_id as id from listing_owners where listing_id = $1",
    [listing],
  );
  for (const open of [
    async () => {
      await openContacts(page);
      await page.getByText("[Tên] Chủ mới", { exact: true }).first().click();
    },
    () => openUnit(page, listing),
  ]) {
    await open();
    await expect(result(page)).toContainText(NOT_FRIEND);
    await expect(result(page).getByRole("button", { name: INVITE, exact: true })).toHaveCount(1);
    await expect(result(page).locator("img")).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("Zalo Mười Hai");
  }
  const relations = await at.w.rows(
    `select r.* from messaging_relations r left join conversations v on v.id = r.conversation_id
      where r.company_id = $1 and coalesce(r.contact_id, v.contact_id) = $2`,
    [at.w.companyId, owner!.id],
  );
  expect(relations, "one line of what is known").toHaveLength(1);
  expect(at.asked("find-user"), "looked up again by itself").toHaveLength(1);

  // The second press of a double one lands on the box, and sends nothing.
  await result(page).getByRole("button", { name: INVITE, exact: true }).dblclick();
  await sleep(1_000);
  expect(at.asked("ask-friend"), "sent by a double press on «Kết bạn»").toEqual([]);
  const box = result(page).getByRole("textbox", { name: "Lời chào" });
  const company = (
    await at.w.rows<{ name: string }>("select name from companies where id = $1", [at.w.companyId])
  )[0]!.name;
  expect(await box.inputValue()).toContain(company);
  expect(await box.inputValue()).not.toContain("MAU-0101");
  await expect(result(page)).toContainText("Gửi từ Zalo của sàn, chủ nhà không thấy tên bạn.");
  const words = "Chào chị ạ.\nEm xin kết bạn để trao đổi 🏠";
  await box.fill(words);
  await box.press("Enter");
  await box.press("Backspace");
  expect(at.asked("ask-friend"), "sent by Enter").toEqual([]);
  await result(page).getByRole("button", { name: "Gửi lời mời", exact: true }).dblclick();
  await expect(result(page)).toContainText(MARK, { timeout: 15_000 });
  await expect(result(page).getByRole("button")).toHaveCount(0);
  const invitations = at.asked("ask-friend");
  expect(invitations, "two invitations").toHaveLength(1);
  expect(invitations[0]).toMatchObject({ to: "nguoi-12" });
  expect(Object.values(invitations[0]!), "greeting changed").toContain(words);

  // Opened again, here and on the other screen: the mark, and nothing of who they are on Zalo.
  await openUnit(page, listing);
  await expect(result(page)).toHaveText(new RegExp(`^${MARK.source}[^]*$`));
  await openContacts(page);
  await page.getByText("[Tên] Chủ mới", { exact: true }).first().click();
  await expect(result(page)).toContainText(MARK);
  await expect(page.locator("body")).not.toContainText("Zalo Mười Hai");
  await expect(page.getByRole("gridcell", { name: "Đã mời", exact: true })).toHaveCount(1);
  expect(at.asked("find-user"), "looked up again by itself").toHaveLength(1);
  expect(await reveals(), "reveal mark written").toBe("0");
});

test("the three ways where the number is already written: one press, one lookup of that number, and no number shown", async ({
  page,
}) => {
  const people = [21, 22, 23].map((n) => ({
    phone: `09000000${n}`,
    name: `[Tên] Chủ ${n}`,
    zalo: `[Tên] Zalo số ${n}`,
  }));
  const units: string[] = [];
  const contacts: string[] = [];
  for (const { phone, name, zalo } of people) {
    const user = `nguoi-${phone}`;
    at.w.zalo.addPerson({ user, phone, name: zalo, avatarUrl: PICTURE, relation: "none" });
    // The first of them has a second number: the first one is asked about.
    const more = units.length ? [] : ["0900000029"];
    const id = await at.w.contact(name.replace("[Tên] ", ""), [phone, ...more]);
    contacts.push(id);
    units.push(await at.w.unit(at.w.D, `MAU-${phone.slice(-2)}`, [id]));
  }
  // Their prices were set weeks ago, each on a day of its own: Today puts all three before the agent, in that order.
  await at.owner.query("alter table listings disable trigger listings_price_set_at");
  try {
    for (const [n, id] of units.entries())
      await at.w.rows(
        "update listings set price_set_at = now() - make_interval(days => $2), last_confirmed_at = null where id = $1",
        [id, 20 + 5 * n],
      );
  } finally {
    await at.owner.query("alter table listings enable trigger listings_price_set_at");
  }
  await signInWithCode(page, at.w.D.email);
  const [first, second, third] = people as [
    (typeof people)[0],
    (typeof people)[0],
    (typeof people)[0],
  ];

  const before = await today(page);
  expect(before.length, "nothing on Today to keep in order").toBe(3);

  // Nobody asked for anything for eighty seconds: the first press is answered as soon as any other.
  await at.later(80);
  await openUnit(page, units[0]!);
  await look(page);
  await foundUnder(page, first.zalo);
  await noWholeNumber(page);

  await openContacts(page);
  await page.getByText(second.name, { exact: true }).first().click();
  await press(panel(page), LOOK);
  await foundUnder(page, second.zalo);
  await noWholeNumber(page);

  await openContacts(page);
  await page.getByRole("button", { name: `Việc với ${third.name}` }).click();
  await page.getByRole("menuitem", { name: LOOK, exact: true }).click();
  await expect(panel(page), "the record of the one pressed").toContainText(third.name);
  await foundUnder(page, third.zalo);

  expect(at.asked("find-user").map((c) => c["phone"])).toEqual(people.map((p) => p.phone));
  expect(at.asked("ask-friend"), "invited without a press").toEqual([]);
  expect(await reveals(), "reveal mark written").toBe("0");
  await noWholeNumber(page);
  // Who asked, about whom and when: the brokerage can say it afterwards.
  const tasks = await at.w.rows<{ by: string; contact: string; now: boolean }>(
    `select requested_by as by, contact_id as contact, placed_at > now() - interval '5 minutes' as now
       from messaging_tasks where company_id = $1 order by placed_at`,
    [at.w.companyId],
  );
  expect(tasks).toEqual([
    { by: at.w.D.id, contact: contacts[0], now: true },
    { by: at.w.D.id, contact: contacts[1], now: true },
    { by: at.w.D.id, contact: contacts[2], now: true },
  ]);
  expect(await today(page), "a lookup moved a unit on Today").toEqual(before);

  // The same two readings where the number is asked for: they do see one, so what they said above was not said blind.
  await openContacts(page);
  await page.getByText(second.name, { exact: true }).first().click();
  await press(panel(page), "Hiện số");
  await expect.poll(() => digitsOf(page), "a shown number is not read").toMatch(WHOLE);
  expect(await reveals(), "a shown number leaves no mark").toBe("1");
});

/** The form of a new owner on a fresh unit of D, with this number, and the lookup pressed. */
async function lookWhileTyping(page: Page, phone: string, code: string): Promise<string> {
  const listing = await at.w.unit(at.w.D, code, []);
  await openUnit(page, listing);
  await press(part(page), label("AddListingOwner"));
  await part(page).getByLabel(label("OwnerName"), { exact: true }).fill("[Tên] Chủ mới");
  await part(page).getByLabel(label("OwnerPhone"), { exact: true }).fill(phone);
  await press(part(page), LOOK);
  return listing;
}

test("saved while Zalo still looks, four seconds late: the answer comes to the line of the one just saved", async ({
  page,
}) => {
  const phone = "0900000041";
  at.w.zalo.addPerson({ user: "nguoi-41", phone, name: "[Tên] Zalo 41", relation: "none" });
  await signInWithCode(page, at.w.D.email);
  at.w.zalo.answerNext({ lateMs: 4_000 });
  await lookWhileTyping(page, phone, "MAU-0141");
  await expect(part(page)).toContainText("Đang tìm…");
  await press(panel(page), "Lưu");
  await expect(result(page), "result lost on save").toContainText("[Tên] Zalo 41", {
    timeout: 10_000,
  });
  await expect(result(page).getByRole("button", { name: INVITE, exact: true })).toHaveCount(1);
  expect(at.asked("find-user")).toHaveLength(1);
});

test("saved under a number the brokerage has already, and saved when nobody was found: the answer is on that owner, and the other keeper reads it too", async ({
  page,
  browser,
}) => {
  const [known, missing] = ["0900000042", "0900000043"];
  at.w.zalo.addPerson({ user: "nguoi-42", phone: known, name: "[Tên] Zalo 42", relation: "none" });
  for (const [n, phone] of [known, missing].entries()) {
    const contact = await at.w.contact(`Chủ cũ ${n + 1}`, [phone]);
    await at.w.unit(at.w.E, `MAU-014${n + 2}`, [contact]);
  }
  await signInWithCode(page, at.w.D.email);
  await lookWhileTyping(page, known, "MAU-0144");
  await expect(part(page)).toContainText("[Tên] Zalo 42", { timeout: 10_000 });
  await press(panel(page), "Lưu");
  await expect(result(page), "result lost on save").toContainText("[Tên] Zalo 42");

  await lookWhileTyping(page, missing, "MAU-0145");
  const NOBODY = "Số này không có Zalo, hoặc người ấy chặn tìm bằng số.";
  await expect(part(page)).toContainText(NOBODY, { timeout: 10_000 });
  await press(panel(page), "Lưu");
  await expect(result(page), "result lost on save").toContainText(NOBODY);

  const colleague = await another(browser, page, at.w.E.email);
  for (const reader of [page, colleague]) {
    await openContacts(reader);
    for (const word of ["Không thấy Zalo", "Chưa kết bạn"])
      await expect(reader.getByRole("gridcell", { name: word, exact: true })).toHaveCount(1);
  }
  expect(at.asked("find-user").map((c) => c["phone"])).toEqual([known, missing]);
  await colleague.context().close();
});
