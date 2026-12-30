// Row ZL-4 (so-co-zalo-va-ket-ban, eval E7), signed in, on the lane's Postgres, with the real service in front of the fake Zalo:
// who may look an owner up and invite. The matrix of roles and doors is measured in tests/db; here are the cases that
// only a person at a screen meets.
import { randomUUID } from "node:crypto";

import { expect, test, type Locator } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { another, door } from "./hop-thu-san";
import {
  cell,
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
  openContacts,
  openUnit,
  panel,
  part,
  peopleWorld,
  pressOnceRead,
  result,
  SEND,
  sendAsItIs,
  SOON,
  ways,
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
  await pressOnceRead(inResult(page, SEND));
  await expect(result(page)).toContainText(NOT_MINE, SOON);
  await expect(greeting(page)).toHaveValue("Chào chị, em xin kết bạn ạ.");
  expect(at.asked("ask-friend"), "sent by somebody who no longer keeps the unit").toEqual([]);

  const next = await another(browser, page, at.w.E.email);
  await openUnit(next, who.listing);
  await expect(result(next)).toContainText(NOT_FRIEND);
  await inResult(next, INVITE).click();
  await sendAsItIs(result(next));
  await expect(result(next)).toContainText(MARK, SOON);
  await openContacts(page);
  await expect(page.locator("body")).not.toContainText("Đã mời");
  await next.context().close();
});

test("somebody else's owner, a former owner, a contact who owns nothing and a buyer: a dash, one locked line, nothing in the «…», and the door says nothing of Zalo", async ({
  page,
}) => {
  const theirs = await at.person(62, at.w.E);
  const former = await at.person(63);
  await at.w.disown(former.listing, former.contact);
  const nobodys = await at.w.contact("Chủ 64", ["0900000064"]);
  const [buyer] = await at.w.rows<{ id: string }>(
    `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
     values ($1, '[Tên] Khách 69', '{Buyer}', '0900000069', '0900000069', $2, 'Referral') returning id`,
    [at.w.companyId, at.w.people.CompanyAdmin.id],
  );
  const mine = await at.person(65);
  await signInWithCode(page, at.w.D.email);
  await openContacts(page);
  // One's own owner is the only one the column says a word of.
  await expect(cell(page, "Chưa tìm")).toHaveCount(1);
  const place = await page
    .getByRole("columnheader", { name: /Zalo/ })
    .evaluate((th) => [...th.parentElement!.children].indexOf(th));
  const lookupIn = async (row: Locator) => {
    const more = row.locator('[data-slot="row-actions"]');
    if ((await more.count()) === 0) return false;
    await more.first().click();
    await expect(page.getByRole("menu")).toBeVisible();
    const offered = await page.getByRole("menuitem", { name: LOOK, exact: true }).count();
    await page.keyboard.press("Escape");
    return offered > 0;
  };
  expect(
    await lookupIn(page.getByRole("row").filter({ hasText: mine.name })),
    "one's own owner has no lookup in the «…»: this test would see nothing",
  ).toBe(true);
  for (const [name, contactId] of [
    [theirs.name, theirs.contact],
    [former.name, former.contact],
    ["[Tên] Chủ 64", nobodys],
    ["[Tên] Khách 69", buyer!.id],
  ] as const) {
    await openContacts(page);
    const row = page.getByRole("row").filter({ hasText: name });
    await expect(row.getByRole("gridcell").nth(place), `${name}: the column`).toHaveText("—");
    // A row nobody may do anything with has no «…» at all; where there is one, it does not offer the lookup.
    expect(await lookupIn(row), `${name}: the «…»`).toBe(false);
    // The door: refused, with no word of Zalo in the answer.
    const refused = await door(page, "POST", "/lookups/contact", {
      ...{ requestId: randomUUID(), contactId },
    });
    expect([refused.status, refused.body], `${name}: the door`).toEqual([
      403,
      { error: "forbidden" },
    ]);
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
  await sendAsItIs(result(page));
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

test("the name of the brokerage's own Zalo is for the admin alone: no page, no door and no answer to a press says it to the others", async ({
  page,
  browser,
}) => {
  test.setTimeout(300_000);
  const SELF = "[Tên] Số của sàn";
  const who = await at.person(68);
  const told: string[] = [];
  /** What the agent's presses were answered, read to the end; one the page left behind is not counted. */
  const heardOut: string[] = [];
  const answers: Promise<void>[] = [];
  page.on("response", (response) => {
    const { pathname } = new URL(response.url());
    if (!pathname.startsWith("/api/v1/")) return;
    const said = `${response.request().method()} ${pathname}`;
    answers.push(
      response.text().then(
        (text) => {
          heardOut.push(said);
          if (text.includes(SELF)) told.push(`the agent, pressing: ${said}`);
        },
        () => undefined,
      ),
    );
  });
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, who);
  await greet(page);
  await expect(result(page)).toContainText(MARK, SOON);
  await openContact(page, who.name);
  await Promise.all(answers);
  // The walk below only reads. These two are the presses themselves, and no other line of this test hears them.
  for (const press of [
    "POST /api/v1/messaging/lookups/contact",
    "POST /api/v1/messaging/invitations",
  ])
    expect(heardOut, "the answer to a press was not read").toContain(press);

  const [looked] = await at.w.rows<{ id: string; conversation: string }>(
    `select t.id, v.id as conversation from messaging_tasks t join conversations v on v.contact_id = $2
      where t.company_id = $1 and t.kind = 'find-user'`,
    [at.w.companyId, who.contact],
  );
  const ids: Record<string, string> = {
    ...{ contacts: who.contact, listings: who.listing, owners: who.contact },
    ...{ relations: who.contact, inbox: who.contact },
    ...{ lookups: looked!.id, tasks: looked!.id, conversations: looked!.conversation },
  };
  const reads = ways((before) => ids[before] ?? "00000000-0000-4000-8000-000000000000").filter(
    ({ method }) => method === "GET",
  );
  const { ListAgent: other, TeamLead, BuyerAgent, CompanyAdmin } = at.w.people;
  const heard = async (email: string) => {
    const theirs = await another(browser, page, email);
    const where: string[] = [];
    for (const { name, path } of reads)
      if ((await (await theirs.request.get(path)).text()).includes(SELF)) where.push(name);
    await theirs.context().close();
    return where;
  };
  // The admin reads it: the walk can see the name where it is told.
  expect(await heard(CompanyAdmin.email)).toContain("GET /api/v1/messaging/channel");
  for (const [role, { email }] of Object.entries({ keeper: at.w.D, other, TeamLead, BuyerAgent }))
    told.push(...(await heard(email)).map((name) => `${role}: ${name}`));
  expect(told, "the name of the brokerage's Zalo is told").toEqual([]);
});
