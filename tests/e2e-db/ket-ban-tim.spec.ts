// Row ZL-4 (so-co-zalo-va-ket-ban, evals E1 and E3), signed in, on the lane's Postgres, with the real service in front of the
// fake Zalo: from a number typed for a new owner to an invitation on the phone, one press at a time. What Zalo was asked is
// read from the fake's own list of calls. Test data only: «[Tên]» and 0900 000 0xx.
import { expect, test, type Locator, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { signInWithCode } from "./dang-nhap-vai";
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

const at = peopleWorld();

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
/** The words under the number, beside nothing else: name, picture, sentence, all within ten seconds. */
async function foundUnder(page: Page, name: string) {
  await expect(result(page), "no answer under the number").toContainText(name, { timeout: 10_000 });
  await expect(result(page)).toContainText(NOT_FRIEND);
}

test("a new owner: typing asks nothing, one press looks up once, saving keeps the answer, one press invites the right person", async ({
  page,
}) => {
  const phone = "0900000012";
  at.w.zalo.addPerson({ user: "nguoi-12", phone, name: "[Tên] Zalo Mười Hai", relation: "none" });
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
  await expect(typed.getByRole("button")).toHaveCount(0);
  expect(at.asked("find-user").map((c) => c["phone"])).toEqual([phone]);

  await press(panel(page), "Lưu");
  await expect(result(page), "result lost on save").toContainText("[Tên] Zalo Mười Hai");
  await press(result(page), INVITE);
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
  for (const { phone, name, zalo } of people) {
    at.w.zalo.addPerson({ user: `nguoi-${phone}`, phone, name: zalo, relation: "none" });
    const id = await at.w.contact(name.replace("[Tên] ", ""), [phone]);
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

  await openContacts(page);
  await page.getByText(second.name, { exact: true }).first().click();
  await press(panel(page), LOOK);
  await foundUnder(page, second.zalo);

  await openContacts(page);
  await page.getByRole("button", { name: `Việc với ${third.name}` }).click();
  await page.getByRole("menuitem", { name: LOOK, exact: true }).click();
  await expect(panel(page), "the record of the one pressed").toContainText(third.name);
  await foundUnder(page, third.zalo);

  expect(at.asked("find-user").map((c) => c["phone"])).toEqual(people.map((p) => p.phone));
  expect(at.asked("ask-friend"), "invited without a press").toEqual([]);
  expect(await reveals(), "reveal mark written").toBe("0");
  await expect(page.locator("body")).not.toContainText(/09000000\d\d/);
  expect(await today(page), "a lookup moved a unit on Today").toEqual(before);
});
