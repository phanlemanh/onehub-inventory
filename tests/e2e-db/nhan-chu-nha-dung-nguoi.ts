// Whose Today it is (row ZL-5, E8, SP-1): who may do what at each door, by the permission table and the shared rule of the inbox. The
// matrix is written by hand from the criterion; what the database lets each role read and write is in tests/db/nhan-chu-nha*.db.test.ts.
import { expect, type Page } from "@playwright/test";

import { give, into, listOf, pagesOf, type Scenes, talkOf, written } from "./giao-san";
import { another, door } from "./hop-thu-san";
import {
  arrived,
  askDoor,
  askFor,
  ASKS,
  oneAsk,
  openToday,
  ownerOf,
  QUESTION,
  writeOn,
  wroteBefore,
} from "./nhan-chu-nha-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

scene("E8 · bốn vai, Đầu chủ khác, sàn khác × từng cửa", 600_000, async (page, w, browser) => {
  const { D, E, F, G, Q, K } = w;
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  const near = await w.neighbour();
  w.startService();
  await w.connect();
  await wroteBefore(w, a);
  const id = await talkOf(w, a.user);
  const pages = await pagesOf(browser, page, { D, E, F, G, Q, K });
  const next = await another(browser, page, near.agent.email);
  await give(pages.G, w, id, F.id);
  await openToday(page);
  await askFor(page, a);
  await arrived(w, page, a);

  /** Reads the question in the inbox · its marks on Today · opens the drawer · how a press from Today is refused. */
  const TABLE: [
    string,
    Page,
    reads: boolean,
    marks: boolean,
    drawer: boolean,
    refusal: unknown[],
  ][] = [
    ["whoever keeps the unit", page, true, true, true, []],
    ["another list agent", pages.E, false, false, false, [409, "unit-moved"]],
    ["whoever was given the conversation", pages.F, true, false, false, [409, "unit-moved"]],
    ["the team lead", pages.G, true, false, false, [404, undefined]],
    ["the admin", pages.Q, true, false, false, [404, undefined]],
    // They have an inbox of their own since row ZL-8a, and no Today: answered as the two above, not by the permission table.
    ["a buyer's agent", pages.K, false, false, false, [404, undefined]],
    ["a list agent of another brokerage", next, false, false, false, [409, "unit-moved"]],
  ];
  const calls = w.zalo.calls.length;
  for (const [who, one, reads, marks, opens, refusal] of TABLE) {
    const talk = await door(one, "GET", `/conversations/${id}`);
    expect(talk.status === 200 && talk.text.includes(QUESTION), `${who}: reads the question`).toBe(
      reads,
    );
    const all = await one.request.get(ASKS);
    expect(all.ok() && (await all.text()).includes(a.listing), `${who}: marks on Today`).toBe(
      marks,
    );
    const view = await one.request.get(`${ASKS}/${a.listing}`);
    expect(view.ok(), `${who}: opens the drawer`).toBe(opens);
    expect((await view.text()).includes(QUESTION), `${who}: reads it there`).toBe(opens);
    if (refusal.length === 0) continue;
    const before = await written(w);
    const refused = await askDoor(one, a.listing, await oneAsk(w, a.contactId, `của ${who}`));
    expect([refused.status, refused.body.why], `reader can send from today: ${who}`).toEqual(
      refusal,
    );
    expect(await written(w), `${who}: a refusal wrote something`).toEqual(before);
  }
  await w.asked(2);
  expect(w.zalo.calls, "a refused question went out").toHaveLength(calls);
  expect(await listOf(next), "another brokerage").toEqual([]);
  expect(
    (await askDoor(page, a.listing, await oneAsk(w, a.contactId, "của người giữ"))).status,
  ).toBe(200);

  // The screen says the same: a button for whoever keeps the unit, and for nobody else.
  for (const [who, one, , marks] of TABLE) {
    await one.goto("/");
    await expect(one.locator("html[data-hydrated]")).toBeAttached();
    await expect(writeOn(one, a), `${who}: the button`).toHaveCount(marks ? 1 : 0);
  }
});

scene("E8 · mã của sàn khác: từ chối, không dòng nào đổi", 420_000, async (page, w, browser) => {
  const a = await ownerOf(w, "A", 1, "SA5 12.08");
  const near = await w.neighbour();
  // Written down by a member of that brokerage, as every contact is: `w.contact` signs with the admin of this one.
  const [{ id: owner }] = (await w.rows<{ id: string }>(
    `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
     values ($1, '[Tên] Bên cạnh', '{Seller}', '0900000099', '0900000099', $2, 'Referral') returning id`,
    [near.companyId, near.agent.id],
  )) as [{ id: string }];
  const theirs = await w.unit(near.agent, "S9 09.09", [owner], { companyId: near.companyId });
  w.startService();
  await w.connect();
  await wroteBefore(w, a);
  const id = await talkOf(w, a.user);
  const pages = await pagesOf(browser, page, { D: w.D });
  const next = await another(browser, page, near.agent.email);
  const before = await written(w);
  const calls = w.zalo.calls.length;
  for (const [one, listing, contact, why] of [
    [pages.D, theirs, owner, "unit-moved"],
    [pages.D, theirs, a.contactId, "unit-moved"],
    [pages.D, a.listing, owner, "not-owner"],
    [next, a.listing, a.contactId, "unit-moved"],
    [next, theirs, a.contactId, "not-owner"],
  ] as const) {
    const refused = await askDoor(one, listing, await oneAsk(w, contact, undefined, id));
    expect([refused.status, refused.body.why], "unit of another company").toEqual([409, why]);
    expect(
      (await one.request.get(`${ASKS}/${listing}?owner=${contact}`)).status(),
      "unit of another company",
    ).toBe(why === "not-owner" ? 409 : 404);
  }
  // The same address tells their own agent of the conversation, and nobody of another company.
  for (const [one, wanted] of [
    [pages.D, [{ contactId: a.contactId, conversationId: id }]],
    [next, []],
  ] as const) {
    const talks = await one.request.get(`/api/v1/messaging/talks?contact=${a.contactId}`);
    expect(talks.status(), "conversation of another company").toBe(200);
    expect(await talks.json(), "conversation of another company").toEqual({ talks: wanted });
  }
  await w.asked(2);
  expect(await written(w)).toEqual(before);
  expect(w.zalo.calls).toHaveLength(calls);
});
