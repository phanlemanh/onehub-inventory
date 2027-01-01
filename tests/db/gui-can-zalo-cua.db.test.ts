// Row ZL-8 (gui-can-qua-zalo-cua-san, evals E1 to E4, E6 and E8): the door that sends units to a buyer and the one that finds the
// buyer, on this lane's Postgres. What the screen does with the answers is tests/gui-can-zalo-*.test.tsx.
import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { withCompany } from "@/modules/identity/with-company";
import { createSendUnitsHandlers } from "@/modules/messaging/send-units-http";
import { tabOwner, TAB_OWNER } from "@/modules/messaging/tab-owner";
import { unitsMessage } from "@/modules/sharing";

import { WORDS, sendDoors, type Who } from "./gui-can-zalo-doors";
import { buyerInTouch, dropSendWorld, sendWorld, type SendWorld } from "./gui-can-zalo-world";
import { ABLE, as, one, pass, poll, rows, unit } from "./hop-thu-world";
import { person, PERSON, removeUnit } from "./khach-world";

vi.mock("server-only", () => ({}));

let w: SendWorld;
let d: ReturnType<typeof sendDoors>;
beforeAll(async () => {
  w = await sendWorld("cua");
  d = sendDoors(w);
});
afterAll(() => dropSendWorld(w));

let before: { tasks: number; lines: number; cards: number };
const count = async () => {
  const n = await one<{ tasks: string; lines: string; cards: string }>(
    w,
    `select (select count(*) from messaging_tasks where kind = 'send-text') tasks,
            (select count(*) from conversation_entries where kind = 'out') lines, (select count(*) from conversation_cards) cards`,
  );
  return { tasks: Number(n.tasks), lines: Number(n.lines), cards: Number(n.cards) };
};
beforeEach(async () => {
  // The hour's room and the day's are other rows': here a message waits for nothing.
  await rows(
    w,
    "update messaging_tasks set state = 'done', ended_at = now() where state <> 'done'",
  );
  before = await count();
});
const nothingStored = async (what = "something was stored") =>
  expect(await count(), what).toEqual(before);
const change = (listing: string, sql: string) =>
  rows(w, `update listings set ${sql} where id = $1`, [listing]);
/** The team lead changes a contact; its version grows by one, as at every change. */
const changeContact = (id: string, sql: string, value: unknown) =>
  as(w, "TL", (c) =>
    c.query(
      `update contacts set ${sql}, version = version + 1, updated_at = now(), updated_by = $3 where id = $1`,
      [id, value, w.id.TL],
    ),
  );
/** M is with K2 while `run` lasts, and with K again whatever it finds. */
async function whileWithK2(run: () => Promise<void>): Promise<void> {
  await changeContact(w.contacts.M, "owner_member = $2", w.id[PERSON.K2]);
  try {
    await run();
  } finally {
    await changeContact(w.contacts.M, "owner_member = $2", w.id[PERSON.K]);
  }
}
const entryOf = (id: string) =>
  one<{ text: string; delivery: string; conversation_id: string }>(
    w,
    "select text, delivery, conversation_id from conversation_entries where id = $1",
    [id],
  );
const three = () => [w.ready[2]!, w.ready[0]!, w.ready[1]!];

describe("one press", () => {
  it("one message of three units, letter for letter what was shown, in the order ticked", async () => {
    const units = three();
    const texts = await d.shown(PERSON.K, units);
    expect(texts).toHaveLength(3);
    const { status, body } = await d.press("K", w.conversations.M, units);
    expect([status, body]).toEqual([
      200,
      { taskId: expect.any(String), entryId: expect.any(String) },
    ]);
    const stored = await entryOf(body.entryId!);
    expect(stored).toEqual({
      text: unitsMessage(WORDS, texts),
      delivery: "sending",
      conversation_id: w.conversations.M,
    });
    const cards = await rows<{
      listing_id: string;
      text: string;
      mark: string;
      for_buyer: boolean;
    }>(
      w,
      "select listing_id, text, mark, for_buyer from conversation_cards where entry_id = $1 order by position",
      [body.entryId],
    );
    expect(cards).toEqual(
      units.map((listing_id, i) => ({
        listing_id,
        text: texts[i],
        mark: expect.stringMatching(/^[0-9a-f]{64}$/),
        for_buyer: true,
      })),
    );
    expect(await count(), "one press made more than one message").toEqual({
      tasks: before.tasks + 1,
      lines: before.lines + 1,
      cards: before.cards + 3,
    });
  });

  it("without words the message begins at the first unit", async () => {
    const units = [w.ready[4]!];
    const { body } = await d.press("K", w.conversations.M, units, { words: " \n" });
    expect((await entryOf(body.entryId!)).text).toMatch(/^1\. /);
  });

  it("two equal presses at the same moment are one message", async () => {
    const requestId = randomUUID();
    const said = await Promise.all(
      [1, 2].map(() => d.press("K", w.conversations.M, three(), { requestId })),
    );
    expect(
      said.map(({ status }) => status),
      "one of two equal presses was refused",
    ).toEqual([200, 200]);
    expect(said[0]!.body, "one press made two messages").toEqual(said[1]!.body);
    expect((await count()).tasks).toBe(before.tasks + 1);
  });
});

describe("a body the door does not take", () => {
  const good = async () => ({
    requestId: randomUUID() as string,
    listingIds: three(),
    words: WORDS,
    digest: "0".repeat(64),
  });
  it.each<[string, (body: Awaited<ReturnType<typeof good>>) => object]>([
    ["the text of a unit", (b) => ({ ...b, text: "Căn của tôi" })],
    ["a second buyer", (b) => ({ ...b, contactIds: [w.contacts.M, w.contacts.Q] })],
    ["a group", (b) => ({ ...b, group: "nhom-1" })],
    ["no unit", (b) => ({ ...b, listingIds: [] })],
    ["eleven units", (b) => ({ ...b, listingIds: w.ready.slice(0, 11) })],
    ["one unit twice", (b) => ({ ...b, listingIds: [w.ready[0], w.ready[0]] })],
    ["a thousand and one characters of words", (b) => ({ ...b, words: "a".repeat(1_001) })],
    ["no digest", ({ digest: _, ...b }) => b],
  ])("%s", async (what, edit) => {
    const { status } = await d.post("K", w.conversations.M, edit(await good()));
    expect(status, what).toBe(400);
    await nothingStored(what);
  });

  it("a message of 2.001 characters; of 2.000 it goes", async () => {
    const units = w.ready.slice(0, 10);
    // Ten units with long names of buildings: with short ones no words the door takes would fill a message.
    await rows(
      w,
      `update company_pending_units set building_text = repeat('T', 80)
        where id in (select pending_unit_id from listing_pending_units where listing_id = any ($1::uuid[]))`,
      [units],
    );
    const texts = await d.shown(PERSON.K, units);
    const room = 2_000 - unitsMessage("x", texts).length + 1;
    expect(room, "ten short units leave the words too little room to measure").toBeLessThan(1_001);
    const over = await d.press("K", w.conversations.M, units, { words: "a".repeat(room + 1) });
    expect(over.status, "a message too long was taken").toBe(400);
    await nothingStored();
    const fits = await d.press("K", w.conversations.M, units, { words: "a".repeat(room) });
    expect(fits.status).toBe(200);
    expect((await entryOf(fits.body.entryId!)).text).toHaveLength(2_000);
  });
});

describe("a press without a person, or for more than one buyer", () => {
  it("nobody is signed in: the door says so, and the database is not asked", async () => {
    const asked = vi.fn();
    const { send } = createSendUnitsHandlers({
      door: async () => "unauthenticated",
      withCompany: asked,
    });
    const body = { requestId: randomUUID(), listingIds: three(), words: WORDS };
    const said = await send(
      new Request("http://127.0.0.1:3485/api/v1/x", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...body, digest: "0".repeat(64) }),
      }),
      w.conversations.M,
      PUBLIC_UNIT_WORDS,
    );
    expect(said.status, "a press of nobody was let in").toBe(401);
    expect(asked).not.toHaveBeenCalled();
    await nothingStored();
  });

  /** The statement that stores a message, under the API role, without the door in front of it. */
  const written = (userId: string, conversationId: unknown): Promise<string> =>
    withCompany(w.pool, { userId, companyId: w.A }, async (c) => {
      const task = { kind: "send-text", requestId: randomUUID(), text: "[lời]", author: "[Tên]" };
      const { rows: said } = await c.query("select app.messaging_place_task($1::jsonb) as r", [
        JSON.stringify({ ...task, conversationId }),
      ]);
      return (said[0] as { r: { why?: string } }).r.why ?? "stored";
    }).catch((error: { code?: string }) => String(error.code));
  it.each<[string, () => [string, unknown], string]>([
    ["nobody", () => ["", w.conversations.M], "42501"],
    ["two buyers", () => [w.id[PERSON.T], [w.conversations.M, w.conversations.Q]], "22P02"],
    ["a group", () => [w.id[PERSON.T], "nhom-1"], "22P02"],
  ])("%s, at the statement itself: refused, and nothing is stored", async (who, press, code) => {
    expect(await written(...press()), `the statement took a press of ${who}`).toBe(code);
    await nothingStored();
    // The same statement takes a press of one person for one buyer: what refused was not the way it was asked here.
    expect(await written(w.id[PERSON.T], w.conversations.M)).toBe("stored");
  });
});

describe("a unit that is not as it was shown", () => {
  it("another price: nothing goes, and the text as it is now comes back", async () => {
    const units = three();
    const seen = await d.shown(PERSON.K, units);
    await change(units[1]!, "list_price = 4100000000");
    const now = await d.shown(PERSON.K, units);
    expect(now[1]).not.toBe(seen[1]);
    const { status, body } = await d.press("K", w.conversations.M, units, { seen });
    expect([status, body.why], "an old text was sent").toEqual([409, "units-moved"]);
    expect(body.units).toEqual(units.map((listingId, i) => ({ listingId, copyText: now[i] })));
    await nothingStored();
    await change(units[1]!, "list_price = 3000000000");
  });

  it("what the buyer does not see, and who keeps it, stop nothing", async () => {
    const units = [w.ready[5]!];
    const seen = await d.shown(PERSON.K, units);
    await change(units[0]!, `list_agent_user_id = '${w.id[PERSON.H]}'`);
    expect((await d.press("K", w.conversations.M, units, { seen })).status).toBe(200);
  });

  it("one that cannot go any more leaves with its reason; one of another brokerage is like none at all", async () => {
    const [hold, bare, fine] = w.ready.slice(6, 9) as [string, string, string];
    // One of its own: a unit that is in a message cannot be removed.
    const gone = await unit(w, PERSON.D, w.contacts.A);
    await change(hold, "standard_status = 'Hold'");
    await change(bare, "legal_status = null");
    await removeUnit(w, gone);
    const nowhere = randomUUID();
    const units = [hold, bare, fine, gone, w.theirs, nowhere];
    const { status, body } = await d.press("K", w.conversations.M, units, { seen: ["x"] });
    expect([status, body.why]).toEqual([409, "units-moved"]);
    expect(body.units).toEqual([
      { listingId: hold, gone: "not-active" },
      { listingId: bare, gone: "not-ready" },
      { listingId: fine, copyText: expect.any(String) },
      ...[gone, w.theirs, nowhere].map((listingId) => ({ listingId, gone: "removed" })),
    ]);
    await nothingStored();
  });

  it.each<[string, RegExp]>([
    ["before the message is stored", /messaging_place_task/],
    ["before its units are", /insert into conversation_cards/],
  ])(
    "changed by somebody else %s: nothing is stored, never a text without its mark",
    async (_, at) => {
      const units = three();
      const seen = await d.shown(PERSON.K, units);
      d.during(at, () => change(units[2]!, "list_price = 5200000000"));
      const { status, body } = await d.press("K", w.conversations.M, units, { seen });
      expect([status, body.why], "a text went whose unit had changed").toEqual([
        409,
        "units-moved",
      ]);
      expect(body.units).toEqual(
        (await d.shown(PERSON.K, units)).map((copyText, i) => ({ listingId: units[i], copyText })),
      );
      await nothingStored();
      await change(units[2]!, "list_price = 3000000000");
    },
  );

  it("removed by somebody else while the message is being stored: its reason, and nothing is stored", async () => {
    const units = [w.ready[0]!, w.ready[10]!];
    const seen = await d.shown(PERSON.K, units);
    d.during(/insert into conversation_cards/, () => removeUnit(w, units[1]!));
    const { status, body } = await d.press("K", w.conversations.M, units, { seen });
    expect([status, body.why]).toEqual([409, "units-moved"]);
    expect(body.units?.[1]).toEqual({ listingId: units[1], gone: "removed" });
    await nothingStored();
  });
});

describe("the same press again", () => {
  it("the answer was lost and a price changed since: the first message is the answer", async () => {
    const units = three();
    const [requestId, seen] = [randomUUID(), await d.shown(PERSON.K, units)];
    const first = await d.press("K", w.conversations.M, units, { requestId, seen });
    await change(units[0]!, "list_price = 6300000000");
    const second = await d.press("K", w.conversations.M, units, { requestId, seen });
    expect([second.status, second.body], "a second message").toEqual([200, first.body]);
    expect((await count()).tasks).toBe(before.tasks + 1);
    await change(units[0]!, "list_price = 3000000000");
  });

  it("the page shows the new price by then: still the first message, and a press of its own takes the new one", async () => {
    const units = three();
    const [requestId, seen] = [randomUUID(), await d.shown(PERSON.K, units)];
    const first = await d.press("K", w.conversations.M, units, { requestId, seen });
    const { text } = await entryOf(first.body.entryId!);
    await change(units[0]!, "list_price = 6300000000");
    try {
      const now = await d.shown(PERSON.K, units);
      expect(now[0], "the buyer would see no change").not.toBe(seen[0]);
      const second = await d.press("K", w.conversations.M, units, { requestId, seen: now });
      expect(
        [second.status, second.body],
        "the end of the first message cannot be told (AC-6)",
      ).toEqual([200, first.body]);
      expect((await count()).tasks, "one press made two messages").toBe(before.tasks + 1);
      expect((await entryOf(first.body.entryId!)).text, "a stored message changed").toBe(text);
      // It did not go: the person presses once more, and that is another message with the price of now.
      await rows(
        w,
        "update messaging_tasks set state = 'not-done', ended_at = now() where id = $1",
        [first.body.taskId],
      );
      await rows(w, "update conversation_entries set delivery = 'not-sent' where id = $1", [
        first.body.entryId,
      ]);
      const third = await d.press("K", w.conversations.M, units, { seen: now });
      expect(third.status).toBe(200);
      expect(third.body.entryId).not.toBe(first.body.entryId);
      expect((await entryOf(third.body.entryId!)).text).toBe(unitsMessage(WORDS, now));
    } finally {
      await change(units[0]!, "list_price = 3000000000");
    }
  });

  it("a unit is not for sale any more: still the first message", async () => {
    const units = three();
    const [requestId, seen] = [randomUUID(), await d.shown(PERSON.K, units)];
    const first = await d.press("K", w.conversations.M, units, { requestId, seen });
    const after = await count();
    await change(units[0]!, "standard_status = 'Hold'");
    try {
      const second = await d.press("K", w.conversations.M, units, { requestId, seen });
      expect([second.status, second.body], "the first message is not the answer").toEqual([
        200,
        first.body,
      ]);
      expect(await count(), "something was stored").toEqual(after);
    } finally {
      await change(units[0]!, "standard_status = 'Active'");
    }
  });

  it("the id of a colleague's press, or of one in another brokerage: refused, and nothing of it is told", async () => {
    const [requestId, units] = [randomUUID(), three()];
    const first = await d.press("K", w.conversations.M, units, { requestId });
    const after = await count();
    for (const who of ["T", "KB"] as const) {
      const said = await d.press(who, w.conversations.M, units, { requestId });
      expect(said.status, `${who} was answered with the press of K`).toBe(404);
      const told = JSON.stringify(said.body);
      expect(told).not.toContain(first.body.entryId);
      expect(told).not.toContain(first.body.taskId);
    }
    expect(await count(), "something was stored").toEqual(after);
  });

  it("the same buyer on another Zalo account: the id is refused", async () => {
    const [requestId, units] = [randomUUID(), three()];
    await d.press("K", w.conversations.M, units, { requestId });
    const after = await count();
    const { id } = await one<{ id: string }>(
      w,
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
       select company_id, channel_id, account || '-2', zalo_user, contact_id from conversations where id = $1 returning id`,
      [w.conversations.M],
    );
    try {
      const said = await d.press("K", id, units, { requestId });
      expect([said.status, said.body.why]).toEqual([409, "another-press"]);
      expect(await count(), "something was stored").toEqual(after);
    } finally {
      await rows(w, "delete from conversations where id = $1", [id]);
    }
  });

  it.each<[string, (units: string[]) => [string, string[], string]]>([
    ["another buyer", (units) => [w.conversations.Q, units, WORDS]],
    ["other words", (units) => [w.conversations.M, units, "Chào chị"]],
    ["the units in another order", (units) => [w.conversations.M, [...units].reverse(), WORDS]],
  ])("the id of a press with %s is refused", async (what, edit) => {
    const [requestId, units] = [randomUUID(), three()];
    await d.press("T", w.conversations.M, units, { requestId });
    const [conversation, ids, words] = edit(units);
    const again = await d.press("T", conversation, ids, { requestId, words });
    expect([again.status, again.body.why], what).toEqual([409, "another-press"]);
    expect((await count()).tasks).toBe(before.tasks + 1);
  });

  it("the first buyer went to a colleague: the id is refused with another buyer, and heard again with the first", async () => {
    const [requestId, units, next] = [randomUUID(), three(), await buyerInTouch(w, "zalo-M3")];
    before = await count();
    const first = await d.press("K", w.conversations.M, units, { requestId });
    await whileWithK2(async () => {
      const other = await d.press("K", next.conversation, units, { requestId });
      expect(
        [other.status, other.body.why],
        "a press that was another buyer's is told as something else",
      ).toEqual([409, "another-press"]);
      const same = await d.press("K", w.conversations.M, units, { requestId });
      expect([same.status, same.body]).toEqual([200, first.body]);
      expect(await count()).toEqual({
        tasks: before.tasks + 1,
        lines: before.lines + 1,
        cards: before.cards + 3,
      });
    });
  });

  it("from a page drawn for somebody else: refused, and nothing is stored", async () => {
    const units = three();
    const said = await d.post(
      "K",
      w.conversations.M,
      { requestId: randomUUID(), listingIds: units, words: WORDS, digest: "0".repeat(64) },
      { [TAB_OWNER]: tabOwner(w.id[PERSON.T], w.A) },
    );
    expect([said.status, said.body.why]).toEqual([409, "another-owner"]);
    await nothingStored();
  });
});

describe("a message that did not go, sent again", () => {
  const failed = async () => {
    const units = [w.ready[3]!, w.ready[4]!];
    const { body } = await d.press("K", w.conversations.M, units);
    await rows(w, "update messaging_tasks set state = 'not-done', ended_at = now() where id = $1", [
      body.taskId,
    ]);
    await rows(w, "update conversation_entries set delivery = 'not-sent' where id = $1", [
      body.entryId,
    ]);
    return { units, entry: body.entryId! };
  };
  it("the units are as they were: the same text, as a message of its own", async () => {
    const { entry } = await failed();
    const { status, body } = await d.again("K", w.conversations.M, entry);
    expect(status).toBe(200);
    expect(body.entryId).not.toBe(entry);
    expect((await entryOf(body.entryId!)).text).toBe((await entryOf(entry)).text);
    expect(
      await rows(w, "select 1 from conversation_cards where entry_id = $1", [body.entryId]),
    ).toHaveLength(2);
  });

  it("one of them changed: nothing goes", async () => {
    const { units, entry } = await failed();
    await change(units[1]!, "list_price = 7400000000");
    before = await count();
    const { status, body } = await d.again("K", w.conversations.M, entry);
    expect([status, body.why], "an old text was sent again").toEqual([409, "units-moved"]);
    await nothingStored();
    await change(units[1]!, "list_price = 3000000000");
  });

  it("a message without units, one of another conversation, one nobody reads: not found", async () => {
    const { entry } = await failed();
    const [plain] = await rows<{ id: string }>(
      w,
      `select e.id from conversation_entries e where e.conversation_id = $1 and e.kind = 'out'
          and not exists (select from conversation_cards c where c.entry_id = e.id) limit 1`,
      [w.conversations.M],
    );
    before = await count();
    for (const [who, conversation, id] of [
      ["K", w.conversations.M, plain!.id],
      ["T", w.conversations.Q, entry],
      ["K2", w.conversations.M, entry],
      ["K", w.conversations.M, randomUUID()],
    ] as const)
      expect((await d.again(who, conversation, id)).status, `${who} ${id}`).toBe(404);
    await nothingStored();
  });
});

/** The pause between two messages is over, and the service is there. */
const quiet = async () => {
  await pass(w, 120);
  await poll(w, ABLE);
};
/** All the service is told of this message when it asks what there is to do and then asks for it. */
async function given(taskId: string) {
  const { offers } = await poll(w, ABLE);
  const { granted } = await poll(w, { claims: [taskId] });
  const { why } = await one<{ why: string | null }>(
    w,
    "select why from messaging_tasks where id = $1",
    [taskId],
  );
  return {
    offers: (offers ?? []).filter((offer) => offer.taskId === taskId),
    granted: (granted ?? []).map((grant) => grant.taskId),
    why,
  };
}
describe("who may", () => {
  const TABLE: Record<Who, [M: number, Q: number, A: number]> = {
    ...{ K: [200, 404, 404], K2: [404, 200, 404], T: [200, 200, 404], KB: [404, 404, 404] },
    ...{ D: [403, 403, 403], F: [403, 403, 403], CA: [403, 403, 403], H: [404, 404, 404] },
  };
  it.each(Object.entries(TABLE))(
    "%s to a buyer, another's buyer, an owner: %j",
    async (who, expected) => {
      const got: number[] = [];
      for (const of of ["M", "Q", "A"] as const)
        got.push((await d.press(who as Who, w.conversations[of], [w.ready[11]!])).status);
      expect(got, who).toEqual(expected);
    },
  );

  it("given to somebody else after the press: the service may not send it", async () => {
    await quiet();
    const { body } = await d.press("K", w.conversations.M, three());
    await whileWithK2(async () => {
      // The service may see it waiting; whether it goes is decided when it asks for it.
      const { granted, why } = await given(body.taskId!);
      expect([granted, why], "a message went for somebody who lost the buyer").toEqual([
        [],
        "not-allowed",
      ]);
      expect((await entryOf(body.entryId!)).delivery).toBe("not-sent");
    });
  });

  it("nothing changed: the service is given the words and no unit", async () => {
    await quiet();
    const units = three();
    const { body } = await d.press("K", w.conversations.M, units);
    const told = await given(body.taskId!);
    expect(told).toMatchObject({ granted: [body.taskId], why: null });
    const all = JSON.stringify(told.offers);
    expect(all).toContain(JSON.stringify((await entryOf(body.entryId!)).text));
    const codes = await rows<{ raw_code: string }>(
      w,
      `select p.raw_code from company_pending_units p join listing_pending_units l on l.pending_unit_id = p.id
        where l.listing_id = any ($1::uuid[])`,
      [units],
    );
    expect(codes).toHaveLength(3);
    for (const secret of [...units, ...codes.map((of) => of.raw_code)])
      expect(all, "the service is told which unit").not.toContain(secret);
  });
});

describe("whom units can be sent to", () => {
  const ids = async (who: Who, body: object = {}) =>
    (await d.buyers(who, body)).body.buyers.map(({ contactId }) => contactId);
  it("a buyer's agent: their own who own no unit; a team lead: every buyer; nobody else", async () => {
    const { M, Q, P, N, U, V, A } = w.contacts;
    const k = await ids("K");
    expect(k, "a buyer of a colleague is listed").not.toContain(Q);
    expect([M, N].filter((id) => !k.includes(id))).toEqual([]);
    expect(
      [P, V, A].filter((id) => k.includes(id)),
      "an owner is listed",
    ).toEqual([]);
    const t = await ids("T");
    expect([M, Q, P, N, U, V].filter((id) => !t.includes(id))).toEqual([]);
    expect(t).not.toContain(A);
    for (const who of ["D", "CA", "F"] as const)
      expect((await d.buyers(who, {})).status, who).toBe(403);
    expect(await ids("KB")).not.toContain(M);
  });

  it("tells a name and the last three digits, and nothing else", async () => {
    const { body } = await d.buyers("K", { contactId: w.contacts.M });
    expect(body).toEqual({
      buyers: [{ contactId: w.contacts.M, name: "[Tên] M", tails: ["011"] }],
    });
    expect((await d.buyers("K", { contactId: w.contacts.Q })).body).toEqual({ buyers: [] });
  });

  it("finds by a name without its marks and by three digits, of every number", async () => {
    await changeContact(w.contacts.N, "full_name = $2", "[Tên] Đặng Ngọc");
    await changeContact(w.contacts.N, "phones = $2", "0900000015, 0900000777");
    for (const words of ["dang ngoc", "ĐẶNG", "ngọc đặng", "015", "777"])
      expect(await ids("K", { words }), words).toEqual([w.contacts.N]);
    for (const words of ["0900000777", "77 7x", "khong co ai"])
      expect(await ids("K", { words }), words).toEqual([]);
  });

  it("fifty at most, by name, and says that there are more", async () => {
    for (let n = 0; n < 51; n += 1) await person(w, ["Buyer"], PERSON.K2);
    const { body } = await d.buyers("K2", {});
    expect([body.buyers.length, body.more]).toEqual([50, true]);
  });
});
