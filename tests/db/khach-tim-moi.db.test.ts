// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E2, E4, E6 and E12), migration 084 on this lane's Postgres: looking a buyer up,
// the buyers' share of the day, and what is said of a conversation after two contacts were made one.
//   «go so» — a number somebody types, whoever it belongs to.
//   «phan cua khach» — 40 lookups and 8 invitations of a day, inside the brokerage's own limit.
//   «vua gop» — the day, who merged and the three digits, until a message arrives.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { readContactPhones } from "@/modules/contacts/server";
import { withCompany } from "@/modules/identity/with-company";
import { createPeopleHandlers } from "@/modules/messaging/people-http";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { doors } from "./giao-world";
import {
  ABLE,
  as,
  conversationOf,
  invite,
  lookUp,
  outcome,
  place,
  phones,
  poll,
  readTask,
  rows,
  saw,
  settle,
  state,
} from "./hop-thu-world";
import type { Reader } from "./khach-bang";
import { buyerWorld, freshPhone, PERSON, PHONES, zaloOf, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`tim_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  return w;
}

/** Every way a lookup ends without its answer (migrations 072 to 076). `unclear` is a state of its own, and has no reason. */
const ENDINGS = [
  ...["refused", "offline", "waited", "wrong-account"],
  ...["unsupported", "not-allowed", "number-changed"],
];
describe("vi sao khong xong", () => {
  it("whoever still has the buyer is told why; without a reason it means one thing: the buyer is not theirs any more", async () => {
    const w = await make("vi_sao");
    const { taskId, why } = await lookUp(w, PERSON.K, PHONES.M, {
      contactId: w.contacts.M,
      card: true,
    });
    expect(why).toBeUndefined();
    const told = async (reason: string) => {
      await rows(
        w,
        `update messaging_tasks set state = 'not-done', why = $2, ended_at = now() where id = $1`,
        [taskId, reason],
      );
      return readTask(w, PERSON.K, taskId);
    };
    for (const reason of ENDINGS)
      expect(await told(reason)).toMatchObject({ state: "not-done", why: reason });
    await as(w, "TL", (c) =>
      c.query(
        "update contacts set owner_member = $2, updated_by = $3, version = version + 1 where id = $1",
        [w.contacts.M, w.id[PERSON.K2], w.id.TL],
      ),
    );
    for (const reason of ENDINGS) {
      const said = await told(reason);
      expect(said).toMatchObject({ state: "not-done" });
      expect(said, `told «${reason}» of a buyer who is another's`).not.toHaveProperty("why");
    }
  });
});

describe("go so", () => {
  it("a list agent who types the number of a buyer is answered as for a number nobody knows", async () => {
    const w = await make("go_so");
    const { result } = createPeopleHandlers({
      withCompany,
      door: async (req) => ({
        pool: w.pool,
        ctx: { userId: w.id[req.headers.get("x-who") as Person], companyId: w.A },
        scope: "company" as const,
      }),
    });
    const ask = async (phone: string, user: string) => {
      const { taskId, why } = await lookUp(w, PERSON.D, phone, { card: true });
      expect(why, "the number of a buyer was refused").toBeUndefined();
      await settle(w, taskId, { ...saw(user, "none"), name: "[Tên] Zalo" });
      const seen = JSON.stringify(await readTask(w, PERSON.D, taskId));
      const req = new Request("http://127.0.0.1:3485/api/v1/x", { headers: { "x-who": PERSON.D } });
      const door = JSON.stringify(await (await result(req, taskId)).json());
      const same = (text: string) =>
        text
          .replaceAll(taskId, "task")
          .replaceAll(user, "user")
          .replace(/"at": ?"[^"]*"/g, "at")
          // How long the name may still be read is counted from the answer, so it moves by itself.
          .replace(/"leftMs":\d+/g, "leftMs");
      return { seen: same(seen), door: same(door) };
    };
    const unknown = await ask(freshPhone(), "zalo-la");
    expect(unknown.door).toContain('"state":"found"');
    // N has no conversation yet, and M has one.
    expect(await ask(PHONES.N, "zalo-N"), "D learns whose number it is").toEqual(unknown);
    expect(await ask(PHONES.M, "zalo-M"), "D learns whose number it is").toEqual(unknown);
    expect((await conversationOf(w, "zalo-N"))?.contact_id, "N was not recognised").toBe(
      w.contacts.N,
    );
    // The number of N finds the person of M, who stands at another contact already: that is not told either.
    expect(await ask(PHONES.N, "zalo-M"), "D learns whose number it is").toEqual(unknown);
    const [last] = await rows<{ why: string }>(
      w,
      "select why from messaging_tasks where company_id = $1 order by ended_at desc limit 1",
      [w.A],
    );
    expect(last!.why, "the case is not the one of somebody tied already").toBe("attached");
  });

  it("the digits named are of the number that is looked up, and a typed number names none", async () => {
    const w = await make("ba_so");
    await phones(w, w.contacts.N, [PHONES.N, freshPhone()]);
    const placed = async (who: Person, more: object, phone: string) => {
      const { taskId, tail } = (await lookUp(w, who, phone, more)) as {
        taskId: string;
        tail?: string;
      };
      const [task] = await rows<{ phone: string }>(
        w,
        "select phone from messaging_tasks where id = $1",
        [taskId],
      );
      return { tail, went: task!.phone.slice(-3) };
    };
    const [first, second] = await as(w, PERSON.K, (c) => readContactPhones(c, w.contacts.N));
    for (const phone of [first!, second!])
      expect(
        await placed(PERSON.K, { contactId: w.contacts.N }, phone),
        "the digits of another number",
      ).toEqual({
        tail: phone.slice(-3),
        went: phone.slice(-3),
      });
    expect((await placed(PERSON.D, {}, PHONES.M)).tail, "a typed number says whose it is").toBe(
      undefined,
    );
  });

  it("whoever may not open the number gets no digits, and the right number is answered like a wrong one", async () => {
    const w = await make("khong_mo_duoc");
    const before = (await rows(w, "select 1 from messaging_tasks")).length;
    // K looks after M and N: neither the colleague nor the agents of the owners' side may open their numbers.
    for (const who of [PERSON.K2, PERSON.D] as const)
      for (const [contact, phone] of [
        [w.contacts.N, PHONES.N],
        [w.contacts.M, PHONES.M],
      ] as const) {
        const right = await place(w, who, { kind: "find-user", contactId: contact, phone });
        const wrong = await place(w, who, {
          kind: "find-user",
          contactId: contact,
          phone: freshPhone(),
        });
        expect(right, `${who} is told of a number that is not theirs`).toEqual({
          why: "not-allowed",
        });
        expect(wrong).toEqual(right);
        const talk = w.conversations.M;
        expect(
          JSON.stringify(await place(w, who, { kind: "find-user", conversationId: talk })),
          `${who} is told the digits through the conversation`,
        ).not.toContain("tail");
      }
    expect((await rows(w, "select 1 from messaging_tasks")).length).toBe(before);
  });

  it("the same press again, once M went to K2: K gets the task and no digits any more", async () => {
    const w = await make("bam_lai");
    const press = { kind: "find-user", contactId: w.contacts.M, phone: PHONES.M };
    const requestId = randomUUID();
    const first = await place(w, PERSON.K, { ...press, requestId });
    expect(first).toMatchObject({ tail: PHONES.M.slice(-3) });
    expect(await place(w, PERSON.K, { ...press, requestId })).toEqual(first);
    await as(w, "TL", (c) =>
      c.query(
        "update contacts set owner_member = $2, updated_by = $3, version = version + 1 where id = $1",
        [w.contacts.M, w.id[PERSON.K2], w.id.TL],
      ),
    );
    expect(await place(w, PERSON.K, { ...press, requestId }), "digits after the change").toEqual({
      taskId: first.taskId,
    });
    // Nobody else learns of the press, not even who looks after M now.
    expect(await place(w, PERSON.K2, { ...press, requestId })).toEqual({ why: "not-allowed" });
  });

  it("nobody signed in, or no brokerage chosen: refused before anything is read, and nothing is placed", async () => {
    const w = await make("khong_phien");
    const { owner } = w.db;
    const press = { kind: "find-user", conversationId: w.conversations.M, requestId: randomUUID() };
    for (const [user, company] of [
      ["", w.A],
      [w.id[PERSON.K], ""],
    ]) {
      await owner.query("begin; set local role quy_hang_app");
      await owner.query(
        "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
        [user, company],
      );
      const placed = await outcome(
        owner.query("select app.messaging_place_task($1::jsonb)", [JSON.stringify(press)]),
      );
      await owner.query("rollback");
      expect(placed, `answered with the person «${user}» and the brokerage «${company}»`).toBe(
        "42501",
      );
    }
    expect(
      await rows(w, "select 1 from messaging_tasks where request_id = $1", [press.requestId]),
    ).toEqual([]);
  });

  it("from the inbox, without a card: K learns that M is a friend, nobody else does, and no name is kept", async () => {
    const w = await make("tim_tu_hop_thu");
    const talk = w.conversations.M;
    // M wrote, and their number changed after it was looked up: the conversation asks for a lookup again.
    await rows(
      w,
      `update conversations v set phone_changed_at = now(),
              last_in_seq = (select max(e.seq) from conversation_entries e where e.conversation_id = v.id and e.kind = 'in')
        where id = $1`,
      [talk],
    );
    const placed = await place(w, PERSON.K, { kind: "find-user", conversationId: talk });
    expect(placed, "nothing was asked").toMatchObject({ taskId: expect.any(String) });
    const { taskId } = placed as { taskId: string };
    const [asked] = await rows(w, "select card, contact_id from messaging_tasks where id = $1", [
      taskId,
    ]);
    expect(asked).toEqual({ card: false, contact_id: w.contacts.M });
    await settle(w, taskId, { ...saw(zaloOf("M"), "friend"), name: "[Tên] Zalo của M" });
    await readTask(w, PERSON.K, taskId);
    const marks = await rows<{ talk: string; relation: string; by: string }>(
      w,
      "select conversation_id as talk, relation, looked_by as by from messaging_relations where looked_at is not null and company_id = $1",
      [w.A],
    );
    expect(marks, "the mark is on another conversation, or of somebody else").toEqual([
      { talk, relation: "friend", by: w.id[PERSON.K] },
    ]);
    const reads = async (who: Person, company: "A" | "B" = "A") =>
      (
        await as(
          w,
          who,
          (c) => c.query("select 1 from messaging_relations where conversation_id = $1", [talk]),
          company,
        )
      ).rows.length;
    expect([await reads(PERSON.K), await reads("TL")]).toEqual([1, 1]);
    expect([await reads(PERSON.K2), await reads(PERSON.D)], "told to somebody else").toEqual([
      0, 0,
    ]);
    expect(await reads("Y", "B"), "told to the other brokerage").toBe(0);
    const [{ kept }] = (await rows<{ kept: string }>(
      w,
      "select (select jsonb_agg(to_jsonb(t)) from messaging_tasks t)::text || (select jsonb_agg(to_jsonb(r)) from messaging_relations r)::text as kept",
    )) as [{ kept: string }];
    expect(kept, "the inbox keeps what Zalo calls them").not.toContain("[Tên] Zalo của M");
  });

  it("two contacts with one number are nobody, a buyer or not", async () => {
    const w = await make("hai_nguoi");
    await phones(w, w.contacts.G, [PHONES.G, PHONES.N]);
    const { taskId } = await lookUp(w, PERSON.D, PHONES.N);
    await settle(w, taskId, saw("zalo-N", "none"));
    expect(await conversationOf(w, "zalo-N")).toBeUndefined();
  });
});

/** Lookups or invitations of today, for one contact, as if they had been pressed one by one. */
const spend = (w: BuyerWorld, kind: "find-user" | "ask-friend", contact: string, times: number) =>
  rows(
    w,
    `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, phone, zalo_user, greeting, state, ended_at)
     select c.company_id, c.id, c.account, $2, $3, gen_random_uuid(), $4,
            case $2 when 'find-user' then '0900000099' end, case $2 when 'ask-friend' then 'x' end,
            case $2 when 'ask-friend' then 'x' end, 'done', now()
       from messaging_channels c, generate_series(1, $5::int) where c.company_id = $1`,
    [w.A, kind, w.id.TL, contact, times],
  );

describe("phan cua khach", () => {
  it("the 41st lookup of buyers is refused, the owners still have theirs, and the screen is told first", async () => {
    const w = await make("luot_tim");
    const room = async (who: Reader) => (await state(w, PERSON[who]))!["buyerRoom"];
    await spend(w, "find-user", w.contacts.M, 39);
    expect(await room("K")).toEqual({ "find-user": true, "ask-friend": true });
    // The team lead's lookup of a buyer is one of the buyers' own.
    expect((await lookUp(w, PERSON.T, PHONES.M, { contactId: w.contacts.M })).taskId).toBeTruthy();
    expect(await room("K")).toEqual({ "find-user": false, "ask-friend": true });
    const full = { why: "buyer-day-full" };
    for (const who of ["K", "T"] as const)
      expect(
        await lookUp(w, PERSON[who], PHONES.M, { contactId: w.contacts.M }),
        `the 41st of ${who}`,
      ).toEqual(full);
    expect(
      (await lookUp(w, PERSON.D, PHONES.A, { contactId: w.contacts.A })).taskId,
      "the buyers took the owners' share",
    ).toBeTruthy();
    // Said to D, it would tell that the number is a buyer's.
    expect(
      (await lookUp(w, PERSON.D, PHONES.N)).why,
      "D learns whose number it is",
    ).toBeUndefined();
    // P stands on a unit now: their lookup is an owner's.
    expect((await lookUp(w, PERSON.D, PHONES.P, { contactId: w.contacts.P })).taskId).toBeTruthy();
  });

  it("the ninth invitation of buyers is refused; when the brokerage has none left, everybody is told that", async () => {
    const w = await make("luot_moi");
    await rows(
      w,
      `insert into messaging_relations (company_id, conversation_id, relation, found_at, looked_at, looked_by)
       select company_id, id, 'none', now(), now(), $2 from conversations where id = any ($1)`,
      [[w.conversations.M, w.conversations.A], w.id.TL],
    );
    await spend(w, "ask-friend", w.contacts.M, 8);
    expect(await invite(w, PERSON.K, w.conversations.M)).toEqual({ why: "buyer-day-full" });
    expect((await invite(w, PERSON.D, w.conversations.A)).taskId).toBeTruthy();
    await spend(w, "ask-friend", w.contacts.A2, 11);
    expect(await invite(w, PERSON.K, w.conversations.M)).toEqual({ why: "day-full" });
  });
});

describe("vua gop", () => {
  type Notice = { at: string; by: string; tail?: string } | null;
  const notice = async (w: World, who: Reader, conversation: string): Promise<Notice> =>
    (
      (
        await as(w, PERSON[who], (c) =>
          c.query("select app.messaging_merge_notice($1) as r", [conversation]),
        )
      ).rows[0] as { r: Notice }
    ).r;
  /** The number a conversation was found by. */
  const foundBy = (w: BuyerWorld, conversation: string, phone: string, days: number) =>
    rows(
      w,
      `insert into number_lookups (company_id, number_id, account, conversation_id, first_at, last_at)
       select v.company_id, n.id, v.account, v.id, now() - make_interval(days => $3), now() - make_interval(days => $3)
         from conversations v join contact_numbers n on n.contact_id = v.contact_id and n.company_id = v.company_id
        where v.id = $1 and n.phone = $2`,
      [conversation, phone, days],
    );
  const sent = (w: BuyerWorld, conversation: string, delivery: string) =>
    rows(
      w,
      `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, request_id, delivery, message_ref)
       select company_id, id, 'out', 'x', $2, '[Tên]', $3::uuid, $4::text, case $4::text when 'delivered' then $3::uuid::text end
         from conversations where id = $1`,
      [conversation, w.id[PERSON.K], randomUUID(), delivery],
    );

  it("after a merge: the day, who merged and three digits, by who may read them, until a message arrives", async () => {
    const w = await make("nhac");
    const { M, Q } = w.conversations;
    await rows(
      w,
      "update conversations set started_at = now() - interval '3 days' where company_id = $1",
      [w.A],
    );
    await foundBy(w, M, PHONES.M, 2);
    await foundBy(w, Q, PHONES.Q, 1);
    expect(await notice(w, "K", M)).toBeNull();
    await doors(w).merge(w.contacts.Q, w.contacts.M);
    const told = await notice(w, "K", M);
    expect(told).toMatchObject({ by: "[Tên]", tail: PHONES.M.slice(-3) });
    expect(new Date(told!.at).getTime()).toBeGreaterThan(Date.now() - 60_000);
    // Each conversation has its own number and its own reminder.
    expect(await notice(w, "K", Q)).toMatchObject({ tail: PHONES.Q.slice(-3) });
    expect(await notice(w, "T", M)).toEqual(told);
    const admin = await notice(w, "CA", M);
    expect(admin).toMatchObject({ at: told!.at, by: told!.by });
    expect(admin, "the admin reads digits of a number").not.toHaveProperty("tail");
    for (const who of ["K2", "D", "F", "H"] as const)
      expect(await notice(w, who, M), `${who} is told of a merge`).toBeNull();
    for (const delivery of ["not-sent", "unclear", "sending"] as const) await sent(w, M, delivery);
    expect(await notice(w, "K", M), "a message that did not arrive ended the reminder").toEqual(
      told,
    );
    await sent(w, M, "delivered");
    expect(await notice(w, "K", M), "the reminder outlived a message").toBeNull();
    expect(
      await notice(w, "K", Q),
      "one conversation ended the reminder of another",
    ).not.toBeNull();
  });

  it("a conversation younger than the merge has none, and a number the reader cannot open shows no digit", async () => {
    const w = await make("tre");
    const { M, Q } = w.conversations;
    await foundBy(w, M, PHONES.M, 2);
    await rows(
      w,
      "update conversations set started_at = now() + interval '1 minute' where id = $1",
      [Q],
    );
    await doors(w).merge(w.contacts.Q, w.contacts.M);
    expect(await notice(w, "K", Q), "a conversation younger than the merge").toBeNull();
    await phones(w, w.contacts.M, [freshPhone()]);
    expect(
      await notice(w, "K", M),
      "digits of a number that is no longer theirs",
    ).not.toHaveProperty("tail");
  });

  it("an owner's merge is not told here: that lock has sentences of its own", async () => {
    const w = await make("chu_nha");
    await rows(
      w,
      "update conversations set started_at = now() - interval '3 days' where company_id = $1",
      [w.A],
    );
    await doors(w).merge(w.contacts.A2, w.contacts.A);
    for (const who of ["D", "T"] as const)
      expect(await notice(w, who, w.conversations.A), who).toBeNull();
    // P buys and stands on a unit of D: D reads the owner's side and is told nothing that says they buy.
    await doors(w).merge(w.contacts.G, w.contacts.P);
    expect(await notice(w, "D", w.conversations.P), "D is told of a merge").toBeNull();
  });
});
