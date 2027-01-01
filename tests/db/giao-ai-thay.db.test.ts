// Row ZL-3 (hop-thu-giao-va-quyen, evals E1-E5), migration 074 on this lane's Postgres: who looks after a conversation and who reads it.
//   «bang o thiet ke» — each row of the table «Chuyện → Người thấy» of design.md, through the real functions of the product; the set
//      of people in charge equals the set written here, and only they read it by «own».
//   «vai» — a team lead and a company admin read every conversation, a buyer's agent and a keeper of nothing none.
//   «30 ngay» — a stranger's line is unreadable on day 31 before anything deleted it; one who was saved keeps all.
//   «dong bao» — the inbox says there is somebody unknown only while nobody looks after them.
//   «dung sau cot» — what the identity role may read of a conversation; the sixth, whom a stranger was saved as, comes with 075.
//   «mat vai» — whoever lost the list agent's role reads no owner through a unit still in their name, whatever a later row allows
//      a buyer's agent.
//   «dich vu khong biet khach mua» — in nobody's session, which is the only one the Zalo service has, no question about a person says
//      who is a buyer, who keeps a unit or who works here.
//   «viec con duoc di» — while a task waits, what is asked is whether that task may still go, never who the contact is.
//   «nhieu cuoc» — two thousand conversations, forty people.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import { ACTIONS } from "@/generated/ontology";

import { asPerson, dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  age,
  ask,
  asService,
  assign,
  changeKeeper,
  claimUnit,
  DAY,
  inCharge,
  invite,
  lock,
  REMOVED,
  removeContact,
  removeMember,
  saveAs,
  setRoles,
  stranger,
  unlockMember,
  without,
} from "./giao-world";
import {
  as,
  connect,
  contact,
  entry,
  HASH,
  inbox,
  lookUp,
  one,
  poll,
  recognise,
  rows,
  send,
  state,
  talk,
  task,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`giao_${suffix}`);
  worlds.push(w);
  return w;
}

const readers = async (w: World, conversation: string, people: Person[]) => {
  const out: string[] = [];
  for (const who of people) {
    const { rows: got } = await as(w, who, (c) =>
      c.query("select id from conversations where id = $1", [conversation]),
    );
    if (got.length) out.push(who);
  }
  return out.sort();
};
const texts = async (w: World, who: Person) =>
  (
    (await as(w, who, (c) =>
      c.query("select coalesce(text, kind) as t from conversation_entries order by seq"),
    )) as { rows: { t: string }[] }
  ).rows.map((r) => r.t);
const note = (w: World, who: Person, conversation: string, text: string) =>
  as(w, who, (c) =>
    c.query(
      `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
       values ($1, $2, 'note', $3, (select name from company_members where company_id = $1 and user_id = $3), $4,
               gen_random_uuid())`,
      [w.A, conversation, w.id[who], text],
    ),
  );

// D of the design is LA, E is X; F is somebody who keeps no unit of this owner.
describe("bang o thiet ke", () => {
  /** In charge is exactly `want`; of the list agents who work, exactly they read the conversation. */
  const check = async (
    w: World,
    conversation: string,
    want: string[],
    agents: Person[],
    why = "",
  ) => {
    expect(await inCharge(w, conversation), why).toEqual([...want].sort());
    const people = want.map((x) => x.split(" ")[0]!).filter((x) => agents.includes(x as Person));
    expect(await readers(w, conversation, agents)).toEqual(people.sort());
  };

  it("giving, giving again, taking back, and a unit that changes hands", async () => {
    const w = await make("doi_tay");
    const F = await invite(w, "F", "ListAgent");
    const all: Person[] = ["LA", "X", F];
    const { conversation, listing, owner } = await talk(w);
    await check(w, conversation, ["LA unit"], all);
    await assign(w, conversation, F);
    await check(w, conversation, ["LA unit", "F assigned"], all);
    await assign(w, conversation, "X");
    await check(w, conversation, ["LA unit", "X assigned"], all);
    await assign(w, conversation, null);
    await check(w, conversation, ["LA unit"], all);

    expect(await changeKeeper(w, listing, "X")).toBe("ok");
    await check(w, conversation, ["X unit"], all);
    expect(await changeKeeper(w, listing, "LA")).toBe("ok");
    await assign(w, conversation, F);
    expect(await changeKeeper(w, listing, "X")).toBe("ok");
    await check(w, conversation, ["X unit", "F assigned"], all, "assignment ended by a transfer");

    // Another unit of the same owner stands empty, and a third agent takes it: who still keeps the first one stays.
    const H = await invite(w, "H", "ListAgent");
    const empty = await unit(w, "LA", owner);
    expect(await changeKeeper(w, empty, null)).toBe("ok");
    await check(w, conversation, ["X unit", "F assigned"], [...all, H]);
    expect(await claimUnit(w, H, empty)).toBe("ok");
    await check(
      w,
      conversation,
      ["X unit", "F assigned", "H unit"],
      [...all, H],
      "assignment ended by a claim",
    );

    // Nobody keeps a unit of the owner and nobody was given the conversation.
    expect(await changeKeeper(w, empty, null)).toBe("ok");
    expect(await changeKeeper(w, listing, null)).toBe("ok");
    await assign(w, conversation, null);
    await check(w, conversation, [], [...all, H]);
  });

  it("a keeper who is given it too is there once, as the keeper", async () => {
    const w = await make("mot_dong");
    const { conversation } = await talk(w);
    await assign(w, conversation, "LA");
    expect(await inCharge(w, conversation)).toEqual(["LA unit"]);
  });

  it("the keeper is locked, handed over, and the handover undone while they are still locked", async () => {
    const w = await make("khoa");
    const F = await invite(w, "F", "ListAgent");
    const { conversation } = await talk(w);
    await assign(w, conversation, F);
    expect(await lock(w, "LA")).toBe("ok");
    await check(w, conversation, ["F assigned"], ["X", F], "conversation in no place");
    await assign(w, conversation, null);
    await check(w, conversation, [], ["X", F], "conversation in no place");

    const handed = await ask<{ status: string; handover_id: string }>(
      w,
      "TL",
      "select * from app.member_hand_over($1, $2, $2)",
      [w.id.LA, w.id.X],
    );
    expect(handed.status).toBe("ok");
    await check(w, conversation, ["X unit"], ["X", F]);
    const undone = await ask<{ status: string }>(
      w,
      "TL",
      "select status from app.member_hand_over_undo($1)",
      [handed.handover_id],
    );
    expect(undone.status).toBe("ok");
    await check(w, conversation, [], ["X", F]);
    expect(await unlockMember(w, "LA")).toBe("ok");
    await check(w, conversation, ["LA unit"], ["LA", "X", F]);
  });

  it("the keeper becomes a team lead, then a buyer's agent, with the unit still in their name", async () => {
    const w = await make("doi_vai");
    const { conversation } = await talk(w);
    expect(await setRoles(w, "LA", "TeamLead")).toBe("ok");
    expect(await inCharge(w, conversation)).toEqual(["LA unit"]);
    expect(await setRoles(w, "LA", "BuyerAgent")).toBe("ok");
    expect(await inCharge(w, conversation), "conversation in no place").toEqual([]);
    expect(await readers(w, conversation, ["LA"])).toEqual([]);
  });

  it("who was given it is locked, loses the role, is removed; coming back does not bring it back", async () => {
    const w = await make("nguoi_duoc_giao");
    const F = await invite(w, "F", "ListAgent");
    const { conversation } = await talk(w);
    await assign(w, conversation, F);
    expect(await setRoles(w, F, "BuyerAgent")).toBe("ok");
    await check(w, conversation, ["LA unit"], ["LA", F]);
    expect(await setRoles(w, F, "ListAgent")).toBe("ok");
    await check(w, conversation, ["LA unit", "F assigned"], ["LA", F]);
    expect(await lock(w, F)).toBe("ok");
    await check(w, conversation, ["LA unit"], ["LA"]);
    expect(await removeMember(w, F)).toBe("ok");
    await check(w, conversation, ["LA unit"], ["LA"]);
    await invite(w, "F", "ListAgent");
    await check(w, conversation, ["LA unit"], ["LA", F]);
    await assign(w, conversation, F);
    await check(w, conversation, ["LA unit", "F assigned"], ["LA", F]);
  });

  it("a stranger: nobody, whoever they are given to, and the keeper only once they are found", async () => {
    const w = await make("nguoi_la");
    const F = await invite(w, "F", "ListAgent");
    const all: Person[] = ["LA", "X", F];
    const conversation = await stranger(w, "u-la");
    await check(w, conversation, [], all);
    await assign(w, conversation, F);
    await check(w, conversation, ["F assigned"], all);

    // Saved with the number they give; that number then becomes the owner of a unit LA keeps. LA still does not see them.
    const claimed = await contact(w, ["0900000031"]);
    await saveAs(w, conversation, claimed, "0900000031");
    await unit(w, "LA", claimed);
    await check(w, conversation, ["F assigned"], all);

    await recognise(w, "LA", claimed, "0900000031", "u-la");
    await check(w, conversation, ["F assigned", "LA unit"], all);
  });
});

describe("vai", () => {
  it("each role reads what the table says, a stranger's words too", async () => {
    const w = await make("vai");
    const F = await invite(w, "F", "ListAgent");
    const { conversation } = await talk(w);
    const unknown = await stranger(w);
    await assign(w, unknown, F);
    const count = async (who: Person, company = w.A) => [
      (await asPerson(w, who, company, (c) => c.query("select id from conversations"))).rowCount,
      (await asPerson(w, who, company, (c) => c.query("select id from conversation_entries")))
        .rowCount,
    ];
    // The line of assigning is one more entry of the stranger's conversation.
    expect(await count("TL"), "outcome lost after reload").toEqual([2, 3]);
    expect({
      LA: await count("LA"),
      F: await count(F),
      X: await count("X"),
      BA: await count("BA"),
      TL: await count("TL"),
      CA: await count("CA"),
      "X at B": await count("X", w.B),
      Y: await count("Y", w.B),
    }).toEqual({
      LA: [1, 1],
      F: [1, 2],
      X: [0, 0],
      BA: [0, 0],
      TL: [2, 3],
      CA: [2, 3],
      "X at B": [0, 0],
      Y: [0, 0],
    });

    // A person with two roles has the wider of the two.
    expect(await setRoles(w, "X", "ListAgent", "TeamLead")).toBe("ok");
    expect(await count("X")).toEqual([2, 3]);

    // The team lead and the admin write a note and close a conversation nobody gave them; the buyer's agent neither.
    for (const who of ["TL", "CA"] as const) {
      await note(w, who, conversation, `ghi chú ${who}`);
      const closed = await as(w, who, (c) =>
        c.query("update conversations set status = 'done' where id = $1", [conversation]),
      );
      expect(closed.rowCount).toBe(1);
    }
    await expect(note(w, "BA", conversation, "x")).rejects.toMatchObject({ code: "42501" });
    await expect(note(w, F, conversation, "x")).rejects.toMatchObject({ code: "42501" });
  });

  it("nobody writes a line of assigning, of a call, or a column of the assignment by hand", async () => {
    const w = await make("khong_ghi_tay");
    const { conversation } = await talk(w);
    for (const sql of [
      `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, request_id)
       values ('${w.A}', '${conversation}', 'assign', '${w.id.TL}', '[Tên]', gen_random_uuid())`,
      `update conversations set assigned_to = '${w.id.X}'`,
      "update conversations set saved_contact = gen_random_uuid()",
      "select phone from contact_numbers",
      "select 1 from number_lookups",
      "select 1 from conversation_viewers",
    ])
      await expect(asPerson(w, "TL", w.A, (c) => c.query(sql))).rejects.toMatchObject({
        code: "42501",
      });
  });

  it("the rights in the database are the live cells of the table of actions", async () => {
    const w = await make("bang_quyen");
    const names = [
      "viewConversations",
      "sendMessage",
      "addInternalNote",
      "changeConversationStatus",
      "findOwnerOnZalo",
    ];
    const got = await rows<{ action: string; role: string; scope: string }>(
      w,
      "select action, role, scope from app.permissions where action = any ($1)",
      [names],
    );
    const want = ACTIONS.filter((a) => names.includes(a.name)).flatMap((a) =>
      Object.entries(a.scope).map(([role, scope]) => ({ action: a.name, role, scope })),
    );
    const key = (r: { action: string; role: string }) => `${r.action} ${r.role}`;
    const sorted = <T extends { action: string; role: string }>(list: T[]) =>
      [...list].sort((a, b) => key(a).localeCompare(key(b)));
    expect(sorted(got)).toEqual(sorted(want));
    // Fourteen, and one for a buyer's agent in each of the five (row ZL-8a).
    expect(got).toHaveLength(19);
  });

  it("still allowed: the whole company, one's own conversation, one's own owner, and a buyer is given to nobody", async () => {
    const w = await make("con_duoc");
    const F = await invite(w, "F", "ListAgent");
    const { owner, conversation } = await talk(w);
    await assign(w, conversation, F);
    const buyer = (
      await one<{ id: string }>(
        w,
        `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
         values ($1, '[Tên] Khách', '{Buyer}', '0900000061', '0900000061', $2, 'Referral') returning id`,
        [w.A, w.id.TL],
      )
    ).id;
    const may = async (who: Person, contactId: string | null, action: string, talk?: string) =>
      (
        await asService<{ ok: boolean }>(
          w,
          who,
          "select app.messaging_still_allowed($1, $2, $3, $4, $5) as ok",
          [w.A, w.id[who], contactId, action, talk ?? null],
        )
      )[0]!.ok;
    expect(await may(F, owner, "sendMessage", conversation)).toBe(true);
    // Being given it is not keeping a unit: no lookup, and without the conversation no message either.
    expect(await may(F, owner, "sendMessage"), "shared rule too wide").toBe(false);
    expect(await may(F, owner, "findOwnerOnZalo"), "shared rule too wide").toBe(false);
    expect(await may("LA", owner, "findOwnerOnZalo")).toBe(true);
    expect(await may("X", owner, "sendMessage", conversation), "shared rule too wide").toBe(false);
    expect(await may("TL", owner, "findOwnerOnZalo")).toBe(true);
    expect(await may("TL", buyer, "findOwnerOnZalo"), "a lookup of a buyer").toBe(true);
    expect(await may("LA", buyer, "findOwnerOnZalo"), "somebody else's buyer").toBe(false);
    expect(await may("TL", owner, "assignConversation")).toBe(true);
    expect(await may("TL", buyer, "assignConversation"), "a buyer is given by hand").toBe(false);
    expect(await may("CA", owner, "sendMessage", conversation)).toBe(true);
    expect(await may("CA", owner, "findOwnerOnZalo"), "shared rule too wide").toBe(false);
    expect(await may("BA", owner, "sendMessage", conversation), "shared rule too wide").toBe(false);
    expect(await lock(w, "TL")).toBe("ok");
    expect(await may("TL", owner, "sendMessage", conversation), "shared rule too wide").toBe(false);
  });
});

describe("mat vai", () => {
  it("a buyer's agent reads no owner through a unit still in their name, even once their role may write", async () => {
    const w = await make("mat_vai");
    const { owner, conversation } = await talk(w);
    expect(await setRoles(w, "LA", "BuyerAgent")).toBe("ok");
    // What row ZL-8a adds: the role holds the actions on what is its own.
    await w.db.owner.query(
      `insert into app.permissions (action, role, scope)
       select a, 'BuyerAgent', 'own' from unnest(array['viewConversations', 'sendMessage', 'findOwnerOnZalo']) a on conflict do nothing`,
    );
    const mayLookUp = async () =>
      (
        await asService<{ ok: boolean }>(
          w,
          "LA",
          "select app.messaging_still_allowed($1, $2, $3, 'findOwnerOnZalo') as ok",
          [w.A, w.id.LA, owner],
        )
      )[0]!.ok;
    expect(await inCharge(w, conversation)).toEqual([]);
    expect(await readers(w, conversation, ["LA"])).toEqual([]);
    expect(await texts(w, "LA")).toEqual([]);
    expect(await mayLookUp()).toBe(false);

    // Both roles again: the unit counts through the other one.
    expect(await setRoles(w, "LA", "BuyerAgent", "ListAgent")).toBe("ok");
    expect(await readers(w, conversation, ["LA"])).toEqual(["LA"]);
    expect(await mayLookUp()).toBe(true);

    // The measure sees it: the two functions without the name of the role.
    expect(await setRoles(w, "LA", "BuyerAgent")).toBe("ok");
    await without(w, "app.messaging_stands(uuid, uuid, uuid)", " and p.role <> 'BuyerAgent'");
    await without(
      w,
      "app.messaging_right_holds(uuid, uuid, uuid, text, uuid)",
      "s.beside_buyers and ",
    );
    expect(await readers(w, conversation, ["LA"])).toEqual(["LA"]);
    expect(await mayLookUp()).toBe(true);
  });
});

describe("dich vu khong biet khach mua", () => {
  const PEOPLE: Person[] = ["LA", "X", "BA", "TL", "CA"];
  /** What a team lead may do to an owner and not to a buyer: give the conversation to somebody. A lookup and an invitation are
   *  for both since row ZL-8a (083). */
  const TOLD = ["TL assignConversation"];
  /** For each member and action: is the answer about a buyer another one than about an owner of no unit? */
  async function toldApart(w: World, buyer: string, seller: string, session: Person | null) {
    const out: string[] = [];
    for (const who of PEOPLE)
      for (const action of new Set([...ACTIONS.map((a) => a.name), "sendFriendInvitation"])) {
        const [row] = await asService<{ apart: boolean }>(
          w,
          session,
          `select app.messaging_still_allowed($1, $2, $3, $5) <> app.messaging_still_allowed($1, $2, $4, $5) as apart`,
          [w.A, w.id[who], buyer, seller, action],
        );
        if (row!.apart) out.push(`${who} ${action}`);
      }
    return out;
  }
  const person = async (w: World, type: string, phone: string) =>
    (
      await one<{ id: string }>(
        w,
        `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
         values ($1, '[Tên]', array[$2], $3, $3, $4, 'Referral') returning id`,
        [w.A, type, phone, w.id.TL],
      )
    ).id;

  it("still allowed: only the person who presses is told that a contact is a buyer", async () => {
    const w = await make("khach_mua");
    const buyer = await person(w, "Buyer", "0900000061");
    const seller = await person(w, "Seller", "0900000062");
    expect(await toldApart(w, buyer, seller, null)).toEqual([]);
    expect(await toldApart(w, buyer, seller, "TL")).toEqual(TOLD);
    // Somebody else's session does not open it either.
    expect(await toldApart(w, buyer, seller, "LA")).toEqual([]);
    // The measure sees it: a copy that answers in every session.
    await without(
      w,
      "app.messaging_still_allowed(uuid, uuid, uuid, text, uuid, text)",
      "and coalesce(identity.session_user_id() = p_user, false)",
    );
    // Whoever may assign: the team lead, and the admin.
    expect(await toldApart(w, buyer, seller, null)).toEqual([...TOLD, "CA assignConversation"]);
  });

  it("who works here, and which conversation somebody looks after: nothing without a person", async () => {
    const w = await make("khong_phien");
    const { conversation } = await talk(w);
    const people = "select user_id from app.messaging_people($1)";
    const charge = "select * from app.conversations_in_charge() c (id)";
    expect(await asService(w, null, people, [w.A])).toEqual([]);
    expect(await asService(w, null, charge)).toEqual([]);
    expect((await asService(w, "TL", people, [w.A])).length).toBeGreaterThan(3);
    expect(await asService(w, "TL", people, [w.B])).toEqual([]);
    expect(await asService(w, "TL", charge)).toEqual([{ id: conversation }]);
    // The function that names the keeper of a unit, and whose a number is, are out of its reach in any session.
    for (const sql of [
      `select * from app.messaging_in_charge('${w.A}')`,
      "select contact_id from contact_numbers",
      "select phone from contact_numbers",
    ])
      for (const session of [null, "TL"] as const)
        await expect(asService(w, session, sql), sql).rejects.toMatchObject({ code: "42501" });
    // The measure sees it: copies that do not ask for a person.
    await without(
      w,
      "app.messaging_people(uuid)",
      "and p_company = app.current_company_id() and identity.session_user_id() is not null",
    );
    expect((await asService(w, null, people, [w.A])).length).toBeGreaterThan(3);
  });

  it("which of these people read a conversation: only to somebody who reads it, and only of those asked about", async () => {
    const w = await make("ai_con_doc");
    const { conversation } = await talk(w);
    const asked = ["LA", "X", "BA", "TL", "CA"] as const;
    const read = async (who: Person | null, of = conversation) =>
      (
        await asService<{ id: string }>(
          w,
          who,
          "select id from app.messaging_who_may_read($1, $2) r (id)",
          [of, asked.map((p) => w.id[p])],
        )
      )
        .map(({ id }) => asked.find((p) => w.id[p] === id))
        .sort();
    expect(await read("TL")).toEqual(["CA", "LA", "TL"]);
    expect(await read("LA")).toEqual(["CA", "LA", "TL"]);
    expect(
      await asService(w, "TL", "select app.messaging_who_may_read($1, $2)", [conversation, []]),
    ).toEqual([]);
    for (const who of [null, "X", "BA"] as const)
      expect(await read(who), `${who ?? "nobody's session"} is told who reads it`).toEqual([]);
    // A conversation that is not here: not even who could read any.
    expect(await read("TL", randomUUID())).toEqual([]);
    await without(
      w,
      "app.messaging_who_may_read(uuid, uuid[])",
      "app.messaging_right_holds(app.current_company_id(), identity.session_user_id(), null, 'viewConversations', p_conversation)",
      "true",
    );
    expect(await read("X"), "the measure sees it").toEqual(["CA", "LA", "TL"]);
  });
});

describe("viec con duoc di", () => {
  const STANDS = "app.messaging_task_still_stands(uuid)";
  /** What the Zalo service hears about one task, in nobody's session as when it calls. */
  const stands = async (w: World, taskId: string) =>
    (
      await asService<{ ok: boolean }>(
        w,
        null,
        "select app.messaging_task_still_stands($1) as ok",
        [taskId],
      )
    )[0]!.ok;
  const person = async (w: World, phone: string) => {
    const id = await contact(w, [phone]);
    return { id, becomes: (type: string) => retype(w, id, type) };
  };
  const retype = (w: World, id: string, type: string) =>
    as(w, "TL", (c) =>
      c.query(
        "update contacts set contact_types = array[$2], updated_by = $3, version = version + 1 where id = $1",
        [id, type, w.id.TL],
      ),
    );
  const placed = async (w: World, who: Person, phone: string, contactId?: string) => {
    const { taskId, why } = await lookUp(w, who, phone, contactId ? { contactId } : {});
    expect(why ?? null).toBeNull();
    return taskId;
  };

  it("a lookup of a team lead goes on when the contact becomes a buyer while it waits, and stops when they are removed", async () => {
    const w = await make("viec_khach_mua");
    await connect(w);
    const { id, becomes } = await person(w, "0900000071");
    const task = await placed(w, "TL", "0900000071", id);
    expect(await stands(w, task)).toBe(true);
    // Row ZL-8a: a team lead looks buyers up too, so what they are called changes nothing.
    for (const type of ["Buyer", "Tenant", "Landlord"]) {
      await becomes(type);
      expect(await stands(w, task), type).toBe(true);
    }
    // Whoever has ever stood as the owner of a unit is an owner, whatever their type says now.
    await becomes("Buyer");
    await unit(w, "LA", id);
    expect(await stands(w, task)).toBe(true);
    await removeContact(w, id);
    expect(await stands(w, task), "asks nothing at all").toBe(false);
  });

  it("what waits for a contact stops when they are removed: a message and a lookup, each with the reason every stop has", async () => {
    const w = await make("viec_da_go");
    const { conversation, owner } = await talk(w);
    const lookup = await placed(w, "TL", "0900000001", owner);
    const { taskId, entryId } = await send(w, "TL", conversation, "viết dở");
    for (const waiting of [lookup, taskId]) expect(await stands(w, waiting)).toBe(true);
    await removeContact(w, owner);
    for (const waiting of [lookup, taskId]) expect(await stands(w, waiting)).toBe(false);
    // The measure sees it: without the rule both would go.
    const { d } = await one<{ d: string }>(w, "select pg_get_functiondef($1::regprocedure) as d", [
      REMOVED.act[0],
    ]);
    await without(w, ...REMOVED.act);
    for (const waiting of [lookup, taskId]) expect(await stands(w, waiting)).toBe(true);
    await w.db.owner.query(d);
    // The service asks for the message and is not given it.
    expect((await poll(w, { claims: [taskId] })).granted ?? []).toEqual([]);
    expect(await task(w, taskId)).toMatchObject({ state: "not-done", why: "not-allowed" });
    expect(await entry(w, entryId!)).toMatchObject({ delivery: "not-sent", why: "not-allowed" });
  });

  it("a number typed by hand still goes, and stops with the person who typed it", async () => {
    const w = await make("viec_so_tay");
    await connect(w);
    const task = await placed(w, "LA", "0900000072");
    expect(await stands(w, task)).toBe(true);
    expect(await lock(w, "LA")).toBe("ok");
    expect(await stands(w, task)).toBe(false);
    expect(await unlockMember(w, "LA")).toBe("ok");
    expect(await stands(w, task)).toBe(true);
    // The right of the company the task is of counts, not the one its person has at another company.
    await w.db.owner.query("update messaging_tasks set requested_by = $2 where id = $1", [
      task,
      w.id.Y,
    ]);
    expect(await stands(w, task)).toBe(false);
  });

  it("a typed number saved as a buyer while it waits still goes: a limit, not a rule to lean on", async () => {
    // The role that knows who is a buyer reads no number of a task. Closing this means letting it (0103).
    const w = await make("viec_so_tay_mua");
    await connect(w);
    const task = await placed(w, "TL", "0900000077");
    const { becomes } = await person(w, "0900000077");
    await becomes("Buyer");
    expect(await stands(w, task)).toBe(true);
  });

  it("a lookup of a list agent goes while they keep a unit of the owner", async () => {
    const w = await make("viec_giu_can");
    await connect(w);
    const owner = await contact(w, ["0900000073"]);
    const listing = await unit(w, "LA", owner);
    const task = await placed(w, "LA", "0900000073", owner);
    expect(await stands(w, task)).toBe(true);
    expect(await changeKeeper(w, listing, "X")).toBe("ok");
    expect(await stands(w, task)).toBe(false);
  });

  it("a message goes while its sender is in charge of the conversation, by a unit or by being given it", async () => {
    const w = await make("viec_tin");
    const { conversation, listing } = await talk(w);
    const { taskId, why } = await send(w, "LA", conversation, "Chào anh");
    expect(why ?? null).toBeNull();
    expect(await stands(w, taskId)).toBe(true);
    expect(await changeKeeper(w, listing, "X")).toBe("ok");
    expect(await stands(w, taskId)).toBe(false);
    await assign(w, conversation, "LA");
    expect(await stands(w, taskId), "accepted message never left").toBe(true);
  });

  // One way of leaving at a time, with the unit still in the name: a scene of two would hide which rule stops the task.
  const HOLDS = "app.messaging_right_holds(uuid, uuid, uuid, text, uuid)";
  // Who looks after a conversation, and why, is written here since row ZL-8a; app.messaging_in_charge reads it.
  const CHARGE = "app.messaging_stands(uuid, uuid, uuid)";
  const pressed = async (w: World) => {
    const { conversation, owner } = await talk(w);
    const lookup = await placed(w, "LA", "0900000001", owner);
    const { taskId: message } = await send(w, "LA", conversation, "Chào anh");
    const go = async () => ({
      lookup: await stands(w, lookup),
      message: await stands(w, message),
      charge: (await inCharge(w, conversation)).length > 0,
    });
    expect(await go()).toEqual({ lookup: true, message: true, charge: true });
    return go;
  };
  const NOTHING = { lookup: false, message: false, charge: false };

  it("whoever pressed is locked while the unit is still theirs: nothing of theirs goes", async () => {
    const w = await make("viec_khoa");
    const go = await pressed(w);
    expect(await lock(w, "LA")).toBe("ok");
    expect(await go()).toEqual(NOTHING);
    // The measure sees it, one function after the other: the lookup asks the first, the message both.
    await without(w, HOLDS, "m.locked_at is null", "true");
    expect(await go()).toEqual({ lookup: true, message: false, charge: false });
    await without(w, CHARGE, "m.locked_at is null", "true");
    expect(await go()).toEqual({ lookup: true, message: true, charge: true });
  });

  it("whoever pressed has left while the unit is still theirs: nothing of theirs goes, for that reason alone", async () => {
    const w = await make("viec_go_khoi_san");
    const go = await pressed(w);
    // Whoever is removed was locked first, so the rule about the lock is taken away to see the other one at work.
    expect(await lock(w, "LA")).toBe("ok");
    await without(w, HOLDS, "m.locked_at is null", "true");
    await without(w, CHARGE, "m.locked_at is null", "true");
    expect(await go()).toEqual({ lookup: true, message: true, charge: true });
    // The function of the product refuses while a unit is theirs; a unit given to them a moment later is this scene.
    await w.db.owner.query(
      "update company_members set removed_at = now(), removed_by = $2 where user_id = $1 and company_id = $3",
      [w.id.LA, w.id.CA, w.A],
    );
    expect(await go()).toEqual(NOTHING);
    await without(w, HOLDS, "m.removed_at is null", "true");
    expect(await go()).toEqual({ lookup: true, message: false, charge: false });
    await without(w, CHARGE, "m.removed_at is null", "true");
    expect(await go()).toEqual({ lookup: true, message: true, charge: true });
  });

  it("whoever pressed lost the role while the unit is still theirs: nothing of theirs goes", async () => {
    const w = await make("viec_mat_vai");
    const go = await pressed(w);
    expect(await setRoles(w, "LA", "BuyerAgent")).toBe("ok");
    expect(await go()).toEqual(NOTHING);
    // Also once their new role may write to people of their own (what row ZL-8a adds).
    await w.db.owner.query(
      `insert into app.permissions (action, role, scope)
       select a, 'BuyerAgent', 'own' from unnest(array['sendMessage', 'findOwnerOnZalo']) a on conflict do nothing`,
    );
    expect(await go()).toEqual(NOTHING);
    await without(w, HOLDS, "s.beside_buyers and ");
    expect(await go()).toEqual({ lookup: true, message: false, charge: false });
    await without(w, CHARGE, " and p.role <> 'BuyerAgent'");
    expect(await go()).toEqual({ lookup: true, message: true, charge: true });
  });

  it("does not lean on the question about a person: that one is shut outside a session, and tasks still go", async () => {
    const w = await make("viec_vo_dong");
    const { conversation, owner } = await talk(w);
    const tasks = [
      (await send(w, "LA", conversation, "Chào anh")).taskId,
      await placed(w, "LA", "0900000076"),
    ];
    const allowed = async (session: Person | null) =>
      (
        await asService<{ ok: boolean }>(
          w,
          session,
          "select app.messaging_still_allowed($1, $2, $3, 'findOwnerOnZalo') as ok",
          [w.A, w.id.LA, owner],
        )
      )[0]!.ok;
    expect(await allowed(null)).toBe(false);
    expect(await allowed("TL"), "somebody else's session").toBe(false);
    expect(await allowed("LA")).toBe(true);
    for (const task of tasks) expect(await stands(w, task)).toBe(true);
    // The measure sees it: a copy that asks through the shut question, and nothing is ever handed out.
    await without(w, STANDS, "app.messaging_right_holds(", "app.messaging_still_allowed(");
    for (const task of tasks) expect(await stands(w, task)).toBe(false);
  });

  it("migration 076 lets the messaging role ask, and nobody else", async () => {
    const w = await make("viec_da_cap");
    const nothing = "00000000-0000-4000-8000-000000000000";
    expect(await stands(w, nothing)).toBe(false);
    await expect(
      as(w, "TL", (c) => c.query("select app.messaging_task_still_stands($1)", [nothing])),
    ).rejects.toMatchObject({ code: "42501" });
  });

  it("only a task that waits is answered about, and never to a person", async () => {
    const w = await make("viec_dang_cho");
    await connect(w);
    const task = await placed(w, "TL", "0900000074");
    expect(await stands(w, task)).toBe(true);
    await expect(
      as(w, "TL", (c) => c.query("select app.messaging_task_still_stands($1)", [task])),
    ).rejects.toMatchObject({ code: "42501" });
    for (const inner of [
      `app.messaging_person_now('${w.A}', '${task}')`,
      `app.messaging_right_holds('${w.A}', '${w.id.TL}', null, 'findOwnerOnZalo', null)`,
    ])
      await expect(asService(w, null, `select ${inner}`), inner).rejects.toMatchObject({
        code: "42501",
      });
    await w.db.owner.query(
      "update messaging_tasks set state = 'granted', run = gen_random_uuid(), granted_at = now() where id = $1",
      [task],
    );
    expect(await stands(w, task)).toBe(false);
    expect(await stands(w, "00000000-0000-4000-8000-000000000000")).toBe(false);
  });
});

describe("30 ngay", () => {
  it("a stranger's line goes by its own day, whether or not anything deleted it yet", async () => {
    const w = await make("ba_muoi");
    const F = await invite(w, "F", "ListAgent");
    const conversation = await stranger(w, "u-la", "ngày 1");
    await age(w, DAY);
    await note(w, "TL", conversation, "ghi chú ngày 2");
    await assign(w, conversation, F);
    await age(w, 28 * DAY);
    expect(await texts(w, "TL")).toEqual(["ngày 1", "ghi chú ngày 2", "assign"]);
    await age(w, 1.5 * DAY);
    // Day 30 and a half: the first line is past its day, what was written on day 2 is not; given to F changes nothing.
    expect(await rows(w, "select 1 from conversation_entries")).toHaveLength(3);
    for (const who of ["TL", F] as const)
      expect(await texts(w, who), "a line read after its 30 days").toEqual([
        "ghi chú ngày 2",
        "assign",
      ]);
    await poll(w);
    expect(
      await rows(w, "select text from conversation_entries where text = 'ngày 1'"),
      "expired text still in the dump",
    ).toEqual([]);
    expect(await rows(w, "select 1 from conversation_entries")).toHaveLength(2);
    await age(w, DAY);
    expect(await texts(w, "TL")).toEqual([]);
    await poll(w);
    expect(await rows(w, "select 1 from conversations")).toEqual([]);
  });

  it("one who was saved, and an owner, keep everything", async () => {
    const w = await make("da_luu");
    await talk(w);
    const conversation = await stranger(w, "u-la", "tin người lạ");
    await saveAs(w, conversation, await contact(w, ["0900000032"]), "0900000032");
    await age(w, 400 * DAY);
    await poll(w);
    expect(await texts(w, "TL")).toEqual(["Căn này còn không?", "tin người lạ"]);
  });
});

describe("dong bao", () => {
  it("says there is somebody unknown while one of them has nobody", async () => {
    const w = await make("dong_bao");
    const F = await invite(w, "F", "ListAgent");
    const held = async () => {
      await poll(w);
      return (await state(w, "LA"))!["held"];
    };
    await talk(w);
    expect(await held()).toBe(false);
    const x = await stranger(w, "u-x");
    expect(await held()).toBe(true);
    await assign(w, x, F);
    expect(await held(), "banner stays on for a handled stranger").toBe(false);
    expect(await lock(w, F)).toBe("ok");
    expect(await held(), "given to somebody who is locked").toBe(true);
    expect(await unlockMember(w, F)).toBe("ok");
    await assign(w, x, null);
    expect(await held()).toBe(true);
    await saveAs(w, x, await contact(w, ["0900000033"]), "0900000033");
    expect(await held(), "banner stays on for a handled stranger").toBe(false);
    // The other way round: saved while somebody has them, and then taken back from that person.
    const z = await stranger(w, "u-z");
    await assign(w, z, F);
    await saveAs(w, z, await contact(w, ["0900000034"]), "0900000034");
    await assign(w, z, null);
    expect(await held(), "banner stays on for a saved stranger").toBe(false);
    await stranger(w, "u-y");
    expect(await held(), "banner off while a stranger waits").toBe(true);
    await assign(w, await stranger(w, "u-v"), F);
    expect(await held(), "banner off while a stranger waits: another one was given").toBe(true);
    // Their words are past their day and no tidy has run: there is nobody to speak of any more.
    await age(w, 31 * DAY);
    await w.db.owner.query(
      "update messaging_channels set service_seen_at = now(), asked_at = now()",
    );
    expect((await state(w, "LA"))!["held"]).toBe(false);
    expect(await rows(w, "select 1 from conversations where zalo_user = 'u-y'")).toHaveLength(1);
  });
});

describe("dung sau cot", () => {
  it("the identity role reads and writes the columns listed here, and of a message no word", async () => {
    const w = await make("nam_cot");
    const columns = await rows<{ t: string; c: string; p: string }>(
      w,
      `select c.relname as t, a.attname as c, p
         from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
        cross join unnest(array['SELECT', 'INSERT', 'UPDATE']) p
        where c.relnamespace = 'public'::regnamespace
          and c.relname in ('conversations', 'conversation_entries', 'messaging_tasks', 'number_lookups', 'conversation_viewers',
                            'messaging_channels')
          and has_column_privilege('quy_hang_identity', c.oid, a.attnum, p)
        order by c.relname, a.attnum`,
    );
    const may = (p: string) => (t: string, list: string) =>
      list.split(" ").map((c) => `${t}.${c} ${p}`);
    const [read, write] = [may("SELECT"), may("UPDATE")];
    // The number they gave of themselves is the one 076 adds: `messaging_pointed` reads it here, so that nobody hands it one.
    // Row ZL-8a adds what tells a side: never the words, a name, or whom a number finds. `id` is written only to hold the row.
    expect(columns.map(({ t, c, p }) => `${t}.${c} ${p}`).sort()).toEqual(
      [
        ...read("conversation_entries", "id conversation_id"),
        ...read(
          "conversation_entries",
          "company_id kind seq author_user_id delivery wrote_at arrived_at transaction_side side_set_by",
        ),
        ...write("conversation_entries", "transaction_side side_set_by side_set_at"),
        // Row ZL-7 (081): the key of a photo, read as its conversation is erased; the right to change it holds the row still
        // meanwhile, and nothing changes it (the owner's word of 2026-12-26, the-can-va-anh-chu-gui#d-20261226T005548Z-76).
        ...read("conversation_entries", "photo_key"),
        ...write("conversation_entries", "photo_key"),
        ...read(
          "conversations",
          "id company_id contact_id earlier_contact_ids assigned_to assigned_at saved_contact claimed_phone",
        ),
        ...read("conversations", "last_in_seq assignment assignment_seen_at started_at"),
        // Row ZL-8a (085): whether the conversation left a merge, for app.conversation_given. An hour, and nothing of whose.
        ...read("conversations", "left_merge_at"),
        ...write("conversations", "id"),
        ...read("messaging_channels", "id company_id"),
        ...write("messaging_channels", "id"),
        ...read("messaging_tasks", "id company_id kind requested_by contact_id entry_id state"),
        ...read("messaging_tasks", "why placed_at"),
        ...read("number_lookups", "conversation_id number_id last_at"),
      ].sort(),
    );
    // The two tables of row ZL-8a hold no word, name or number either, and nothing is deleted there but with its conversation.
    const whole = await rows<{ t: string; p: string }>(
      w,
      `select t, p from unnest(array['conversation_sides', 'messaging_buyer_tasks']) t
        cross join unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']) p
        where has_table_privilege('quy_hang_identity', t, p) order by t, p`,
    );
    expect(whole.map(({ t, p }) => `${t} ${p}`)).toEqual([
      "conversation_sides DELETE",
      "conversation_sides INSERT",
      "conversation_sides SELECT",
      "conversation_sides UPDATE",
      "messaging_buyer_tasks INSERT",
      "messaging_buyer_tasks SELECT",
      "messaging_buyer_tasks UPDATE",
    ]);
    const service = await rows<{ c: string }>(
      w,
      `select a.attname as c from pg_attribute a
        where a.attrelid = 'contact_numbers'::regclass and a.attnum > 0
          and has_column_privilege('quy_hang_messaging', a.attrelid, a.attnum, 'SELECT') order by a.attnum`,
    );
    expect(service.map((r) => r.c)).toEqual(["id"]);
  });

  it("asked in one company, both functions answer nothing of another", async () => {
    const w = await make("san_khac");
    await connect(w, HASH, "B");
    const { conversation } = await talk(w);
    const other = await contact(w, ["0900000071"], "B");
    await w.db.owner.query(
      "update company_members set roles = '{ListAgent}' where company_id = $1",
      [w.B],
    );
    await unit(w, "X", other, "B");
    const at = await one<{ id: string }>(
      w,
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
       select company_id, id, account, 'u-b', $2 from messaging_channels where company_id = $1 returning id`,
      [w.B, other],
    );
    const mine = (who: Person, company: string) =>
      asPerson(w, who, company, (c) => c.query("select app.my_conversations() as id"));
    expect((await mine("X", w.B)).rows).toEqual([{ id: at.id }]);
    expect((await mine("X", w.A)).rows).toEqual([]);
    expect((await mine("LA", w.A)).rows).toEqual([{ id: conversation }]);
    expect(await inCharge(w, at.id, w.A)).toEqual([]);
    expect(await inCharge(w, conversation, w.B)).toEqual([]);
    // Given to a person of another company: nobody has it.
    await assign(w, conversation, "Y");
    expect(await inCharge(w, conversation), "assignee of another company").toEqual(["LA unit"]);
  });
});

describe("nhieu cuoc", () => {
  it("two thousand conversations and forty people: the list in under a second, the rule asked once", async () => {
    const w = await make("nhieu");
    await w.db.owner.query(
      `with people as (
         insert into identity.users (email, name)
           select 'nguoi' || i || '@example.test', '[Tên] ' || i from generate_series(1, 40) i returning id)
       insert into company_members (company_id, user_id, name, roles)
         select $1, id, '[Tên]', '{ListAgent}' from people`,
      [w.A],
    );
    await w.db.owner.query(
      `with n as (select i, gen_random_uuid() as contact, gen_random_uuid() as listing,
                         '09' || lpad(i::text, 8, '0') as phone from generate_series(1, 2000) i),
            k as (select user_id, row_number() over (order by user_id) - 1 as r from company_members
                   where company_id = $1 and roles = '{ListAgent}'),
            c as (insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
                    select contact, $1, '[Tên]', '{Seller}', phone, phone, $2, 'Referral' from n),
            l as (insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
                    select n.listing, $1, 'Incomplete', 3000000000, k.user_id, '[Tên]'
                      from n join k on k.r = n.i % (select count(*) from k))
       insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
         select $1, (select id from messaging_channels where company_id = $1), 'tai-khoan-1', 'u' || i, contact from n`,
      [w.A, w.id.TL],
    );
    await w.db.owner.query(
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
       select $1, c.id, l.id, 'Seller', $2
         from (select id, row_number() over (order by phones) as r from contacts where company_id = $1) c
         join (select id, row_number() over (order by id) as r from listings where company_id = $1) l using (r)`,
      [w.A, w.id.TL],
    );
    await w.db.owner.query("analyze");
    // The API role reads neither the hour of the last line nor who it was given to here since row ZL-8a; the whole inbox of two
    // thousand conversations is timed in khach-nhieu.db.test.ts.
    const list = "select id, contact_id from conversations order by zalo_user desc nulls last";
    for (const [who, least] of [
      ["LA", 40],
      ["TL", 2000],
    ] as const) {
      const from = performance.now();
      const got = await asPerson(w, who, w.A, (c) => c.query(list));
      const took = performance.now() - from;
      expect(got.rowCount).toBeGreaterThanOrEqual(least);
      expect(took, `${who} waits for the list`).toBeLessThan(1000);
    }
    const plan = await asPerson(w, "LA", w.A, (c) =>
      c.query(`explain (analyze, costs off) ${list}`),
    );
    const lines = (plan.rows as Record<string, string>[]).map((r) => r["QUERY PLAN"]!);
    const calls = lines.filter((l) => /my_conversations|ProjectSet/.test(l));
    expect(calls.length).toBeGreaterThan(0);
    for (const line of calls) expect(line).toMatch(/loops=1\b/);
  });
});
