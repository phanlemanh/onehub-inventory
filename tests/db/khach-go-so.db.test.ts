// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E4 and E8), migrations 083 and 084 on this lane's Postgres: a number typed by hand, and
// what the person who typed it can do next. That the two answers are the same is khach-tim-moi.db.test.ts.
//   «truong nhom» — a number of nobody that becomes a buyer's while the lookup waits.
//   «dau chu» — after the lookup, straight at the database; and the buyer recorded as the owner of their unit.
//   «dau khach» — no number without its buyer.
//   «cau tra loi» — what K is told of two people who are not K's.
//   «hai san» — one number known to two brokerages.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { withCompany } from "@/modules/identity/with-company";
import { readConversation } from "@/modules/messaging/conversation-store";
import { createPeopleHandlers } from "@/modules/messaging/people-http";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { asService } from "./giao-world";
import {
  ABLE,
  as,
  bring,
  connect,
  HASH_2,
  invite,
  linkFound,
  look,
  lookUp,
  message,
  one,
  pass,
  place,
  poll,
  readTask,
  rows,
  saw,
  send,
  settle,
  state,
  unit,
} from "./hop-thu-world";
import { buyerWorld, freshPhone, PERSON, person, PHONES, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`go_so_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  return w;
}
const tasks = async (w: World) =>
  (await one<{ n: number }>(w, "select count(*)::int as n from messaging_tasks")).n;

describe("truong nhom", () => {
  it("a number of nobody is saved as a buyer while it waits: it goes, once, and is a buyer's turn when it is tied", async () => {
    const w = await make("cho");
    await rows(
      w,
      `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, phone, state, ended_at)
       select c.company_id, c.id, c.account, 'find-user', $2, gen_random_uuid(), $3, '0900000099', 'done', now()
         from messaging_channels c, generate_series(1, 39) where c.company_id = $1`,
      [w.A, w.id.TL, w.contacts.M],
    );
    const buyer = await person(w, ["Seller"]);
    const typed = freshPhone();
    const { taskId } = await lookUp(w, PERSON.T, typed, { card: true });
    expect(taskId, "a number nobody knows was refused").toBeTruthy();
    // Somebody saves the number as a buyer's before the service asks.
    await as(w, "TL", (c) =>
      c.query(
        "update contacts set contact_types = '{Buyer}', phones = $2, phone_key = $2, updated_by = $3, version = version + 1 where id = $1",
        [buyer, typed, w.id.TL],
      ),
    );
    const { granted } = await poll(w, { ...ABLE, claims: [taskId] });
    expect(
      granted?.map((g) => g.taskId),
      "a buyer's typed number was dropped",
    ).toEqual([taskId]);
    await poll(w, { ...ABLE, results: [{ taskId, ...saw("zalo-moi", "none") }] });
    expect((await poll(w, { ...ABLE, claims: [taskId] })).granted ?? [], "called again").toEqual(
      [],
    );
    const room = async () =>
      ((await state(w, PERSON.T))!["buyerRoom"] as Record<string, boolean>)["find-user"];
    expect(await room()).toBe(true);
    expect(await linkFound(w, PERSON.T, taskId, buyer)).toBe("linked");
    expect(await room(), "a lookup tied to a buyer is not a buyer's turn").toBe(false);
  });
});

describe("dau chu", () => {
  it("after typing the number of a buyer, D presses in their conversation: refused, and no task", async () => {
    const w = await make("bam_thang");
    const { taskId } = await lookUp(w, PERSON.D, PHONES.M, { card: true });
    await settle(w, taskId, saw("zalo-M", "none"));
    await readTask(w, PERSON.D, taskId);
    const before = await tasks(w);
    const refused = { why: "not-allowed" };
    expect(await invite(w, PERSON.D, w.conversations.M), "D invited a buyer").toEqual(refused);
    expect(await send(w, PERSON.D, w.conversations.M, "Chào"), "D wrote to a buyer").toEqual(
      refused,
    );
    expect(await tasks(w)).toBe(before);
  });

  it("D records M as the owner of a unit while K's invitation holds: no second one, and no line of the buyer", async () => {
    const w = await make("thanh_chu");
    const { M } = w.conversations;
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    const { taskId } = await invite(w, PERSON.K, M);
    await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    await unit(w, PERSON.D, w.contacts.M);
    expect(await invite(w, PERSON.D, M), "a second invitation").toEqual({ why: "asked" });
    const ofBuyer = await rows<{ id: string; text: string | null }>(
      w,
      "select id::text, text from conversation_entries where conversation_id = $1 and transaction_side in ('buyer', 'unclear')",
      [M],
    );
    expect(ofBuyer.length, "the scene has lines of a buyer").toBeGreaterThan(0);
    const read = await as(w, PERSON.D, (c) =>
      c.query(
        "select 1 from conversation_entries where conversation_id = $1 and transaction_side in ('buyer', 'unclear')",
        [M],
      ),
    );
    expect(read.rowCount, "D reads a line of the buyer").toBe(0);
    const view = await as(w, PERSON.D, (c) => readConversation(c, null, { conversation: M }));
    const words = typeof view === "string" ? "" : JSON.stringify(view.entries);
    // That the conversation was given to somebody is a line of the owner's side, which D reads.
    for (const { id, text } of ofBuyer) {
      expect(words, "D is sent a line of the buyer").not.toContain(id);
      if (text) expect(words, "D is sent a line of the buyer").not.toContain(text);
    }
  });
});

describe("dau khach", () => {
  it("a number without its buyer is refused whoever it belongs to, K's own buyer too, and nothing is placed", async () => {
    const w = await make("khong_kem");
    const before = await tasks(w);
    for (const [of, phone] of Object.entries({
      ...{ M: PHONES.M, P: PHONES.P, Q: PHONES.Q, A: PHONES.A, nobody: freshPhone() },
    }))
      expect(
        await lookUp(w, PERSON.K, phone, { card: true }),
        `K looked up a typed number: ${of}`,
      ).toEqual({ why: "not-allowed" });
    expect(await tasks(w)).toBe(before);
    // With the buyer it goes, and K reads how it ended.
    const { taskId } = await lookUp(w, PERSON.K, PHONES.M, { contactId: w.contacts.M, card: true });
    await settle(w, taskId, saw("zalo-M", "none"));
    expect(await readTask(w, PERSON.K, taskId), "K cannot read their own lookup").toMatchObject({
      state: "done",
      result: { found: true, relation: "none" },
    });
  });

  it("whoever has both roles types a number as a list agent, until that role is taken away", async () => {
    const w = await make("hai_vai");
    const { taskId } = await lookUp(w, PERSON.H, freshPhone(), { card: true });
    const stands = async () =>
      (
        await asService<{ r: boolean }>(
          w,
          null,
          "select app.messaging_task_still_stands($1) as r",
          [taskId],
        )
      )[0]!.r;
    expect(await stands()).toBe(true);
    await rows(
      w,
      "update company_members set roles = '{BuyerAgent}' where company_id = $1 and user_id = $2",
      [w.A, w.id[PERSON.H]],
    );
    expect(await stands(), "a typed number went for a buyer's agent").toBe(false);
  });

  it("whoever typed a number and is only a buyer's agent by now reads that it ended, not whom it found", async () => {
    const w = await make("het_vai");
    const { taskId } = await lookUp(w, PERSON.H, freshPhone(), { card: true });
    await settle(w, taskId, saw("zalo-la", "none"));
    expect(await readTask(w, PERSON.H, taskId)).toMatchObject({ result: { found: true } });
    await rows(
      w,
      "update company_members set roles = '{BuyerAgent}' where company_id = $1 and user_id = $2",
      [w.A, w.id[PERSON.H]],
    );
    const readsOnlyTheEnd = async (says: string) => {
      const left = await readTask(w, PERSON.H, taskId);
      expect(left).toMatchObject({ state: "done" });
      for (const told of ["result", "now", "why"]) expect(left, says).not.toHaveProperty(told);
    };
    await readsOnlyTheEnd("a typed number is read by a buyer's agent");
    // A quarter of an hour later the number is no longer on the task.
    await pass(w, 16 * 60);
    await poll(w, ABLE);
    const { phone } = await one<{ phone: string | null }>(
      w,
      "select phone from messaging_tasks where id = $1",
      [taskId],
    );
    expect(phone, "the scene still has the number").toBeNull();
    await readsOnlyTheEnd("a typed number is read by a buyer's agent once it is cleared");
  });

  it("a lookup of nobody, without a number, a buyer or a conversation: not a task, for every role", async () => {
    const w = await make("khong_so");
    const before = await tasks(w);
    for (const who of [PERSON.K, PERSON.D, PERSON.T, PERSON.H])
      for (const phone of [{}, { phone: "" }])
        await expect(
          place(w, who, { kind: "find-user", ...phone }),
          "a lookup of nobody was placed",
        ).rejects.toMatchObject({ code: "22023" });
    expect(await tasks(w)).toBe(before);
  });
});

describe("cau tra loi", () => {
  it("K asks about P, who owns now, and about Q, who is K2's: one answer, letter by letter", async () => {
    const w = await make("p_va_q");
    const people = createPeopleHandlers({
      withCompany,
      door: async (req) => ({
        pool: w.pool,
        ctx: { userId: w.id[req.headers.get("x-who") as Person], companyId: w.A },
        scope: "company" as const,
      }),
    });
    const request = (body?: unknown) =>
      new Request("http://127.0.0.1:3485/api/v1/x", {
        method: body ? "POST" : "GET",
        headers: { "content-type": "application/json", "x-who": PERSON.K },
        ...(body !== undefined && { body: JSON.stringify(body) }),
      });
    const requestId = "bbbbbbbb-1111-4111-8111-111111111111";
    const said = async (of: "M" | "P" | "Q") => {
      const contactId = w.contacts[of];
      const answers = [
        await people.relation(request(), contactId),
        await people.lookContact(request({ requestId, contactId })),
        await people.invite(
          request({ requestId, conversationId: w.conversations[of], greeting: "Chào" }),
        ),
      ];
      return Promise.all(
        answers.map(async (r) => `${r.status} ${(await r.text()).replaceAll(contactId, "id")}`),
      );
    };
    const ofQ = await said("Q");
    expect(ofQ.every((text) => text.startsWith("403"))).toBe(true);
    expect(await said("P"), "why it is not P").toEqual(ofQ);
    expect((await said("M"))[0]).toMatch(/^200/);
  });
});

describe("hai san", () => {
  it("both brokerages know the number of M: what M writes to one is in that one alone", async () => {
    const w = await make("tin");
    await connect(w, HASH_2, "B");
    await poll(w, ABLE, "B");
    const { id: inB } = await one<{ id: string }>(
      w,
      "select id from contacts where company_id = $1",
      [w.B],
    );
    const { taskId } = await place(
      w,
      PERSON.KB,
      { kind: "find-user", contactId: inB, phone: PHONES.M },
      "B",
    );
    await poll(w, { ...ABLE, claims: [taskId] }, "B");
    await poll(w, { ...ABLE, results: [{ taskId, ...saw("zalo-M", "none") }] }, "B");
    const where = (text: string) =>
      rows<{ company: string; contact: string }>(
        w,
        `select e.company_id as company, v.contact_id as contact from conversation_entries e
           join conversations v on v.id = e.conversation_id where e.text = $1`,
        [text],
      );
    await bring(w, await message(w, "zalo-M", "[lời cho A]"));
    await bring(w, await message(w, "zalo-M", "[lời cho B]", { account: HASH_2 }, "B"));
    expect(await where("[lời cho A]"), "the message is in another brokerage").toEqual([
      { company: w.A, contact: w.contacts.M },
    ]);
    expect(await where("[lời cho B]"), "the message is in another brokerage").toEqual([
      { company: w.B, contact: inB },
    ]);
    const reads = async (who: Person, company: "A" | "B") =>
      (
        await as(
          w,
          who,
          (c) => c.query("select text from conversation_entries where text like '[lời cho %'"),
          company,
        )
      ).rows.map((r) => (r as { text: string }).text);
    expect(await reads(PERSON.K, "A")).toEqual(["[lời cho A]"]);
    expect(await reads(PERSON.KB, "B")).toEqual(["[lời cho B]"]);
  });
});
