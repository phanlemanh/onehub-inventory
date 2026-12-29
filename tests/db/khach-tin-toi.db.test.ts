// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E6), migrations 082 to 084 on this lane's Postgres: a buyer writes, and the message
// reaches whoever looks after them, through the calls the service makes and the door a person reads by.
//   «tin toi» — a buyer who was found, one nobody looked up yet, a stranger who names a number.
//   «giao roi nhan ra» — a stranger given to a list agent turns out to be a buyer, and later an owner.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/server";
import { assignConversation } from "@/modules/messaging/assign-store";
import { readConversation, readInbox } from "@/modules/messaging/conversation-store";
import { readRelation } from "@/modules/messaging/relation-store";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { assign, inCharge, saveAs, stranger } from "./giao-world";
import {
  as,
  bring,
  connect,
  conversationOf,
  HASH,
  look,
  mergeContacts,
  message,
  nobody,
  phones,
  poll,
  ABLE,
  rows,
  saw,
  send,
  state,
  unit,
  type Company,
} from "./hop-thu-world";
import type { Reader } from "./khach-bang";
import { doors } from "./khach-doors";
import {
  buyerWorld,
  freshPhone,
  nameOf,
  PERSON,
  person,
  PHONES,
  removeUnit,
  retype,
  type BuyerWorld,
} from "./khach-world";
import { knock, written } from "./nhan-chu-nha-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`toi_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  return w;
}

/** The words a person is sent of a conversation, the oldest first; null when it is not there for them. */
async function reads(w: World, who: Reader, conversation: string): Promise<string[] | null> {
  const view = await as(w, PERSON[who], (c) => readConversation(c, null, { conversation }));
  if (typeof view === "string") return null;
  return view.entries.flatMap((entry) => ("text" in entry && entry.text ? [entry.text] : []));
}
async function list(w: World, who: Reader) {
  const view = await as(w, PERSON[who], (c) => readInbox(c));
  if (typeof view === "string") throw new Error(`${who}: ${view}`);
  return view;
}
const last = (words: string[] | null) => words?.at(-1);

describe("tin toi", () => {
  it("a buyer who was found writes: whoever looks after them reads it, no list agent does, and nobody is asked to place it", async () => {
    const w = await make("khach");
    await rows(w, "delete from conversation_entries where conversation_id = $1", [
      w.conversations.M,
    ]);
    await bring(w, await message(w, "zalo-M", "[lời M]"));
    const M = w.conversations.M;
    for (const who of ["K", "T", "CA"] as const)
      expect(last(await reads(w, who, M)), who).toBe("[lời M]");
    for (const who of ["D", "H", "K2", "F"] as const)
      expect(await reads(w, who, M), who).toBeNull();
    expect(await inCharge(w, M), "a buyer stands among the unassigned").toEqual(["BA contact"]);
    const row = (await list(w, "K")).conversations.find((r) => r.id === M);
    expect(row).toMatchObject({ waiting: true, status: "open", name: nameOf("M") });
    expect(row!.beingRead).toBeUndefined();
    // Nothing of a buyer raises the flag for messages of somebody not recognised.
    await rows(w, "delete from conversation_entries where conversation_id = $1", [
      w.conversations.S,
    ]);
    expect((await state(w, PERSON.D))!["held"], "D is told of a buyer's message").toBe(false);
  });

  it("a buyer nobody looked up writes: the team lead alone; once looked up, K reads all that was kept, in its order", async () => {
    const w = await make("chua_tim");
    const talk = await stranger(w, "zalo-N", "[một]");
    await bring(w, await message(w, "zalo-N", "[hai]"));
    await bring(w, await message(w, "zalo-N", "[quá hạn]"));
    await rows(
      w,
      "update conversation_entries set arrived_at = now() - interval '31 days', wrote_at = now() - interval '31 days' where conversation_id = $1 and text = '[quá hạn]'",
      [talk],
    );
    expect(await reads(w, "T", talk)).toEqual(["[một]", "[hai]"]);
    for (const who of ["K", "D", "K2"] as const) expect(await reads(w, who, talk), who).toBeNull();
    await look(w, PERSON.K, w.contacts.N, PHONES.N, saw("zalo-N", "none"));
    expect((await conversationOf(w, "zalo-N")).contact_id).toBe(w.contacts.N);
    expect(await reads(w, "K", talk), "what was kept is lost").toEqual(["[một]", "[hai]"]);
    expect(await reads(w, "D", talk)).toBeNull();
    await bring(w, await message(w, "zalo-N", "[ba]"));
    expect(last(await reads(w, "K", talk))).toBe("[ba]");
  });

  it("a stranger kept as a buyer by the number they gave: K reads nothing until a lookup shows that very person", async () => {
    const w = await make("tu_khai");
    const talk = await stranger(w, "zalo-la", "[lời lạ]");
    const saved = await person(w, ["Buyer"]);
    const [{ phones: phone }] = (await rows<{ phones: string }>(
      w,
      "select phones from contacts where id = $1",
      [saved],
    )) as [{ phones: string }];
    await saveAs(w, talk, saved, phone);
    expect(await reads(w, "K", talk), "K reads by a claim").toBeNull();
    expect((await list(w, "K")).conversations.map((r) => r.id)).not.toContain(talk);
    // The number is somebody else on Zalo: still nothing.
    await look(w, PERSON.K, saved, phone, saw("zalo-khac", "none"));
    expect(await reads(w, "K", talk), "K reads by a claim").toBeNull();
    // And then nobody at all: a claim is still only a claim.
    await rows(w, "delete from conversations where zalo_user = 'zalo-khac'");
    await look(w, PERSON.K, saved, phone, nobody);
    expect(await reads(w, "K", talk), "K reads by a claim").toBeNull();
    // It is theirs now.
    await look(w, PERSON.K, saved, phone, saw("zalo-la", "none"));
    expect(await reads(w, "K", talk)).toEqual(["[lời lạ]"]);
  });
});

// The owner, 26/12/2026: «Vào thẳng». Zalo itself shows the number of who wrote; it is one buyer's number, so nobody has to look first.
describe("so Zalo la cua mot khach mua", () => {
  /** They write, and Zalo gives the number of their profile, or none. */
  async function writes(
    w: World,
    user: string,
    words: string,
    phone?: string,
    company: Company = "A",
  ) {
    await bring(w, await message(w, user, words, {}, company));
    const { id } = (
      await rows<{ id: string }>(
        w,
        "select id from messaging_tasks where company_id = $1 and kind = 'read-profile' and zalo_user = $2",
        [w[company], user],
      )
    )[0]!;
    expect((await poll(w, { claims: [id] }, company)).granted?.map((g) => g.taskId)).toEqual([id]);
    const result = {
      taskId: id,
      outcome: "done",
      kind: "read-profile",
      ...(phone && { phone }),
    } as const;
    expect((await poll(w, { results: [result] }, company)).settled).toContain(id);
    const [talk] = await rows<{ id: string; contact_id: string | null }>(
      w,
      "select id, contact_id from conversations where company_id = $1 and zalo_user = $2",
      [w[company], user],
    );
    return talk!;
  }
  const readsIn = (w: World, who: Person, conversation: string, company: Company) =>
    as(
      w,
      who,
      async (c) => {
        const view = await readConversation(c, null, { conversation });
        return typeof view === "string"
          ? null
          : view.entries.flatMap((e) => ("text" in e && e.text ? [e.text] : []));
      },
      company,
    );
  const both = async (suffix: string) => {
    const w = await make(suffix);
    await connect(w, HASH, "B");
    await poll(w, ABLE, "B");
    return w;
  };

  it("one buyer's number: whoever looks after them reads it at once, in each company its own", async () => {
    const w = await both("so_mot");
    const inA = await writes(w, "zalo-moi", "[lời A]", PHONES.N);
    expect(inA.contact_id, "their agent waits for somebody to look first").toBe(w.contacts.N);
    expect(await reads(w, "K", inA.id), "their agent waits for somebody to look first").toEqual([
      "[lời A]",
    ]);
    for (const who of ["D", "K2"] as const) expect(await reads(w, who, inA.id), who).toBeNull();
    expect(await inCharge(w, inA.id), "it stands among the unassigned").toEqual(["BA contact"]);
    // The other company knows the number of M too, as a buyer of KB.
    const inB = await writes(w, "zalo-M", "[lời B]", PHONES.M, "B");
    expect(await readsIn(w, PERSON.KB, inB.id, "B")).toEqual(["[lời B]"]);
    expect(await reads(w, "K", inB.id), "a message to B is read in A").toBeNull();
    expect(await reads(w, "T", inB.id), "a message to B is read in A").toBeNull();
    // N is nobody in B.
    const unknown = await writes(w, "zalo-moi", "[lời lạ]", PHONES.N, "B");
    expect(unknown.contact_id, "a contact of A was found from B").toBeNull();
    expect(await readsIn(w, PERSON.KB, unknown.id, "B")).toBeNull();
  });

  it("a number that two contacts have is nobody's: the team lead alone, in both companies", async () => {
    const w = await both("so_hai");
    for (const [company, by, phone] of [
      ["A", PERSON.K, PHONES.N],
      ["B", PERSON.KB, PHONES.M],
    ] as const) {
      const own = freshPhone();
      await rows(
        w,
        `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member, lead_source)
         values ($1, '[Tên]', '{Buyer}', $2, $3, $4, $4, 'Referral')`,
        [w[company], `${own}, ${phone}`, own, w.id[by]],
      );
      const talk = await writes(w, `zalo-hai-${company}`, "[lời]", phone, company);
      expect(talk.contact_id, "one of two was picked").toBeNull();
      expect(await readsIn(w, by, talk.id, company), company).toBeNull();
    }
  });

  it("a number they only said is not the number of their Zalo", async () => {
    const w = await both("so_khai");
    const talk = await writes(w, "zalo-khai", `số của mình là ${PHONES.N}`);
    expect(talk.contact_id).toBeNull();
    await saveAs(w, talk.id, w.contacts.N, PHONES.N);
    expect(await reads(w, "K", talk.id), "K reads by a claim").toBeNull();
    const inB = await writes(w, "zalo-khai", `số của mình là ${PHONES.M}`, undefined, "B");
    expect(inB.contact_id).toBeNull();
    expect(await readsIn(w, PERSON.KB, inB.id, "B")).toBeNull();
  });

  it("a buyer a list agent is responsible for: known, and still with the team lead until that changes", async () => {
    const w = await make("so_dau_chu");
    const buyer = await person(w, ["Buyer"], PERSON.D);
    const [{ phones: phone }] = (await rows<{ phones: string }>(
      w,
      "select phones from contacts where id = $1",
      [buyer],
    )) as [{ phones: string }];
    const talk = await writes(w, "zalo-cua-D", "[lời]", phone);
    expect(talk.contact_id).toBe(buyer);
    expect(await inCharge(w, talk.id), "somebody who sells looks after a buyer").toEqual([]);
    for (const who of ["D", "K"] as const) expect(await reads(w, who, talk.id), who).toBeNull();
    expect(await reads(w, "T", talk.id)).toEqual(["[lời]"]);
  });
});

describe("nguoi la khai so cua khach mua", () => {
  it("whoever was given them is told whose kind of number it is and is offered no lookup; the team lead is", async () => {
    const w = await make("khai_so");
    const talk = await stranger(w, "zalo-khai", "[lời khai]");
    await assign(w, talk, PERSON.D);
    await rows(w, "update conversations set claimed_phone = $2 where id = $1", [talk, PHONES.N]);
    const sender = async (who: Reader) => {
      const view = await as(w, PERSON[who], (c) =>
        readConversation(c, null, { conversation: talk }),
      );
      return typeof view === "string" ? view : view.sender;
    };
    const D = await sender("D");
    expect(D, "D is not told that the number is a buyer's").toMatchObject({ ofBuyer: true });
    expect(D, "D is offered a lookup of a buyer").not.toHaveProperty("find");
    expect(await sender("T")).toMatchObject({ ofBuyer: true });
    expect(await sender("K"), "K reads by a claim").toBe("not-found");
  });

  it("only the number of one buyer is called a buyer's, and only to whoever may save the person who gave it", async () => {
    const w = await make("so_cua_ai");
    const talk = await stranger(w, "zalo-khai", "[lời khai]");
    await assign(w, talk, PERSON.D);
    // An account the brokerage left: nothing can be sent there, so no lock speaks before the number is asked about.
    await rows(w, "update conversations set account = 'tai-khoan-truoc' where id = $1", [talk]);
    const onceOwned = await person(w, ["Buyer"]);
    await removeUnit(w, await unit(w, PERSON.H, onceOwned));
    // A second contact with the number of M, whom somebody else looks after.
    await phones(w, await person(w, ["Buyer"], PERSON.K2), [freshPhone(), PHONES.M]);
    // Two contacts are merged into M: whoever does it keeps the number of the first and drops that of the second.
    const [kept, dropped] = [await person(w, ["Buyer"]), await person(w, ["Buyer"])];
    const byId = new Map(
      (
        await rows<{ id: string; phones: string }>(
          w,
          "select id, phones from contacts where id = any ($1)",
          [[onceOwned, kept, dropped]],
        )
      ).map((c) => [c.id, c.phones]),
    );
    for (const from of [kept, dropped]) await mergeContacts(w, from, w.contacts.M);
    await phones(w, w.contacts.M, [PHONES.M, byId.get(kept)!]);
    const numbers = [
      { of: "a buyer", phone: PHONES.N, kind: "buyer" },
      { of: "an owner", phone: PHONES.U, kind: "owner" },
      { of: "a buyer who owned a unit", phone: byId.get(onceOwned)!, kind: "owner" },
      { of: "two buyers", phone: PHONES.M, kind: "two" },
      { of: "a contact merged into a buyer", phone: byId.get(kept)!, kind: "buyer" },
      { of: "a contact merged into a buyer, dropped then", phone: byId.get(dropped)!, kind: null },
      { of: "nobody", phone: freshPhone(), kind: null },
    ];
    for (const { of, phone, kind } of numbers) {
      await rows(w, "update conversations set claimed_phone = $2 where id = $1", [talk, phone]);
      for (const who of ["T", "D", "CA"] as const) {
        const [view, is] = await as(w, PERSON[who], async (c) => [
          await readConversation(c, null, { conversation: talk }),
          (await c.query("select app.messaging_claimed_is($1) as is", [talk])).rows[0] as {
            is: string | null;
          },
        ]);
        if (typeof view === "string") throw new Error(`${who} cannot read it: ${view}`);
        expect(view.block, "a lock would answer first, and the number is not asked about").toBe(
          "old-account",
        );
        // A company admin reads the conversation and may save nobody: they are told nothing of the number.
        const told = who === "CA" ? null : kind;
        expect(is.is, `${who} asks whose the number of ${of} is`).toBe(told);
        expect(
          view.sender?.ofBuyer ?? false,
          `${who}: the number of ${of} is called a buyer's, or that of a buyer is not`,
        ).toBe(told === "buyer");
        expect(JSON.stringify(view), `${who} is given the number of ${of}`).not.toContain(phone);
      }
      // A buyer's agent saves nobody: not at the conversation of the stranger, nor at that of a buyer of their own.
      for (const [who, own] of [
        ["K", w.conversations.M],
        ["K2", w.conversations.Q],
      ] as const) {
        const before = "select claimed_phone from conversations where id = $1";
        const [was] = await rows<{ claimed_phone: string | null }>(w, before, [own]);
        await rows(w, "update conversations set claimed_phone = $2 where id = $1", [own, phone]);
        const asked = (reader: Reader, conversation: string) =>
          as(
            w,
            PERSON[reader],
            async (c) =>
              (
                (await c.query("select app.messaging_claimed_is($1) as is", [conversation]))
                  .rows[0] as { is: string | null }
              ).is,
          );
        expect(await asked("T", own), `nothing is known there of the number of ${of}`).toBe(kind);
        for (const conversation of [talk, own])
          expect(
            await asked(who, conversation),
            `${who} is told whose the number of ${of} is`,
          ).toBeNull();
        await rows(w, "update conversations set claimed_phone = $2 where id = $1", [
          own,
          was!.claimed_phone,
        ]);
      }
    }
  });
});

describe("lan bam cua ai", () => {
  it("what became of a press is told to whoever pressed, and to nobody else", async () => {
    const w = await make("lan_bam");
    await bring(w, await message(w, "zalo-M", "[lời M]"));
    // Found by the number in the book: without that the conversation is shut.
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    const requestId = randomUUID();
    const { M } = w.conversations;
    const { taskId, why } = await send(w, PERSON.K, M, "[lời của K]", { requestId });
    expect(why, "K may not write to M, so there is no press to ask about").toBeUndefined();
    const told = (who: Reader) =>
      as(
        w,
        PERSON[who],
        async (c) =>
          (
            await c.query("select task_id::text as task from app.messaging_stored($1::uuid[])", [
              [requestId],
            ])
          ).rows,
      );
    expect(await told("K"), "K is not told of their own press").toEqual([{ task: taskId }]);
    for (const who of ["K2", "D", "F", "H", "T", "CA"] as const)
      expect(await told(who), `${who} is told of the press of K`).toEqual([]);
  });
});

describe("mo cuoc nao cung co cau tra loi", () => {
  // A read that a role has asks the database what that role may not ask, and the whole conversation is an error for them.
  it("every reader opens every kind of conversation: it is there or it is not theirs, never an error", async () => {
    const w = await make("moi_loai");
    const claims = async (user: string, phone: string | null) => {
      const talk = await stranger(w, user, "[lời]");
      await assign(w, talk, PERSON.D);
      await rows(w, "update conversations set claimed_phone = $2 where id = $1", [talk, phone]);
      return talk;
    };
    const strangers = {
      "a stranger who gave no number": await claims("zalo-x1", null),
      "a stranger with the number of a buyer": await claims("zalo-x2", PHONES.N),
      "a stranger with the number of an owner": await claims("zalo-x3", PHONES.A),
      "a stranger with a number nobody has": await claims("zalo-x4", freshPhone()),
    };
    // M wrote; then G, who once owned a unit, is merged into M: the conversation is locked.
    await bring(w, await message(w, "zalo-M", "[lời M]"));
    await mergeContacts(w, w.contacts.G, w.contacts.M);
    const { M, Q, P, A, S } = w.conversations;
    const kinds: Record<string, string> = {
      ...strangers,
      ...{ "a buyer": Q, "a buyer who is locked": M, "a buyer who owns a unit": P, "an owner": A },
      ...{ "somebody not recognised": S, "a conversation that is not there": randomUUID() },
    };
    const locked = ["a stranger with the number of an owner", "a buyer who is locked"];
    const answer = async (who: Reader, what: string, read: (c: DbClient) => Promise<unknown>) => {
      const got = await as(w, PERSON[who], read).catch((error: Error) => error);
      const why = got instanceof Error ? got.message : null;
      expect(why, `${who} is answered by an error: ${what}`).toBeNull();
      return got;
    };
    for (const who of ["T", "D", "CA", "K", "K2", "H", "F"] as const) {
      for (const [kind, conversation] of Object.entries(kinds)) {
        const view = (await answer(who, kind, (c) =>
          readConversation(c, null, { conversation }),
        )) as Awaited<ReturnType<typeof readConversation>>;
        const isThere = typeof view !== "string";
        if (!isThere) expect(["not-found", "forbidden", "assignment-paused"]).toContain(view);
        if (who === "T" || who === "CA")
          expect(isThere, `${who} does not read ${kind}`).toBe(!kind.endsWith("not there"));
        if (who === "D" && kind in strangers) expect(isThere, `D does not read ${kind}`).toBe(true);
        if (who === "T" && isThere)
          expect(view.lock !== undefined, `${kind}: locked`).toBe(locked.includes(kind));
      }
      for (const [of, contact] of Object.entries(w.contacts)) {
        await answer(who, `the conversation under ${of}`, (c) => readConversation(c, contact, {}));
        await answer(who, `how the brokerage stands with ${of}`, (c) => readRelation(c, contact));
      }
      await answer(who, "the list", (c) => readInbox(c));
      await answer(who, "the list of everybody's owners", (c) => readInbox(c, { owners: "all" }));
    }
  });
});

describe("hop thu cua ai", () => {
  it("whom a person may look up from the inbox, and whether the buyers' share is theirs to know", async () => {
    const w = await make("ai_tim");
    const { M, N, U, Q, P } = w.contacts;
    const of = async (who: Reader) => {
      const { buyers, owners } = await list(w, who);
      return {
        buyers,
        ids: owners.map((o) => o.contactId),
        marked: owners.filter((o) => o.buyer).length,
      };
    };
    const K = await of("K");
    expect(K.buyers).toEqual({ dayHasRoom: true, mine: "only" });
    for (const mine of [M, N, U])
      expect(K.ids, "K cannot find a buyer of their own").toContain(mine);
    for (const other of [Q, P, w.contacts.A])
      expect(K.ids, "K finds somebody else's").not.toContain(other);
    expect(K.marked, "one of them is called an owner").toBe(K.ids.length);
    const D = await of("D");
    expect(D.buyers, "a list agent is told of the buyers' share").toBeUndefined();
    expect(D.ids).toContain(P);
    expect(D.marked).toBe(0);
    expect((await of("H")).buyers).toEqual({ dayHasRoom: true, mine: "beside" });
    expect((await of("T")).buyers).toEqual({ dayHasRoom: true });
    expect((await of("CA")).buyers).toBeUndefined();
  });

  it("a stranger gave the number of a buyer: said to the team lead and to whom they were given; saved as that buyer, not said", async () => {
    const w = await make("khai_khach");
    const talk = await stranger(w, "zalo-la", "[lời lạ]");
    await rows(w, "update conversations set claimed_phone = $2 where id = $1", [talk, PHONES.N]);
    const sender = async (who: Reader) => {
      const view = await as(w, PERSON[who], (c) =>
        readConversation(c, null, { conversation: talk }),
      );
      return typeof view === "string" ? view : view.sender;
    };
    expect(await sender("T")).toMatchObject({ claim: "unchecked", ofBuyer: true, find: true });
    await rows(w, "update conversations set saved_contact = $2 where id = $1", [
      talk,
      w.contacts.N,
    ]);
    expect(await sender("T")).not.toHaveProperty("ofBuyer");
  });

  it("the team lead gives the conversation of a buyer to somebody: refused with the reason", async () => {
    const w = await make("giao_khach");
    const give = (to: string | null) =>
      as(w, "TL", (c) =>
        assignConversation(c, w.conversations.M, { requestId: randomUUID(), to, seen: null }),
      );
    expect(await give(w.id[PERSON.D])).toEqual({ refused: "buyer" });
    expect(await give(null)).toEqual({ assignment: null });
  });
});

describe("giao roi nhan ra", () => {
  it("a stranger given to a list agent turns out to be a buyer: the agent reads nothing and is told it stands still", async () => {
    const w = await make("giao");
    const talk = await stranger(w, "zalo-N", "[lời lạ]");
    await assign(w, talk, PERSON.D);
    expect(await reads(w, "D", talk)).toEqual(["[lời lạ]"]);
    const aside = async () =>
      (await as(w, PERSON.D, (c) => c.query("select app.conversation_set_aside($1) as r", [talk])))
        .rows[0] as { r: boolean | null };
    expect((await aside()).r).not.toBe(true);
    await look(w, PERSON.K, w.contacts.N, PHONES.N, saw("zalo-N", "none"));
    expect(await reads(w, "D", talk), "D reads a buyer by an old assignment").toBeNull();
    expect((await aside()).r, "D is not told why it went").toBe(true);
    const said = (who: Reader) =>
      as(w, PERSON[who], (c) => readConversation(c, null, { conversation: talk }));
    expect(await said("D"), "D reads that it is not there").toBe("assignment-paused");
    expect(await said("K2"), "K2 learns that somebody was given it").toBe("not-found");
    // At the door: the reason goes to the one it was given to. Anybody else reads what an id of nothing is answered.
    const door = doors(w);
    const bare = { status: 404, body: { error: "not-found" } };
    expect(await door.read("D", talk)).toEqual({
      status: 404,
      body: { error: "not-found", why: "assignment-paused" },
    });
    for (const who of ["K2", "F", "H"] as const)
      expect(await door.read(who, talk), `${who} learns that somebody was given it`).toEqual(bare);
    expect(await door.read("D", randomUUID()), "D is told of an id of nothing").toEqual(bare);
    expect(await reads(w, "K", talk)).toEqual(["[lời lạ]"]);
    // They own a unit and buy no more: what D was given holds again, and K is out of it.
    await retype(w, w.contacts.N, ["Seller"]);
    const listing = await unit(w, PERSON.H, w.contacts.N);
    await bring(w, await message(w, "zalo-N", "[lời chủ nhà]"));
    expect(last(await reads(w, "D", talk)), "the assignment did not come back").toBe(
      "[lời chủ nhà]",
    );
    expect(await reads(w, "K", talk)).toBeNull();
    await removeUnit(w, listing);
  });

  it("the drawer «Nhắn» with a conversation that stands still: answered like one that is not there, and no message is stored", async () => {
    const w = await make("ngan");
    const talk = await stranger(w, "zalo-N", "[lời lạ]");
    await assign(w, talk, PERSON.D);
    await look(w, PERSON.K, w.contacts.N, PHONES.N, saw("zalo-N", "none"));
    const paused = await as(w, PERSON.D, (c) => readConversation(c, null, { conversation: talk }));
    expect(paused, "the scene: it does not stand still").toBe("assignment-paused");
    // A unit D keeps, and its owner: the drawer is open with them when the id of the other conversation comes along.
    const listing = await unit(w, PERSON.D, w.contacts.A2);
    const owner = w.contacts.A2;
    const before = await written(w);
    for (const [what, conversationId] of [
      ["stands still", talk],
      ["is not there", randomUUID()],
    ] as const) {
      const drawer = await knock(w, PERSON.D, "open", {
        id: listing,
        query: `?owner=${owner}&talk=${conversationId}`,
      });
      expect([drawer.status, drawer.body], `${what}: the drawer`).toMatchObject([
        ...[200, { talk: { conversationId: null, entries: [], block: "locked" } }],
      ]);
      const answers = [];
      for (const contactId of [owner, w.contacts.N]) {
        const body = {
          requestId: randomUUID(),
          contactId,
          conversationId,
          text: "Còn bán không ạ?",
        };
        answers.push(await knock(w, PERSON.D, "send", { id: listing, body }));
      }
      expect(answers, `${what}: the press`).toEqual([
        { status: 409, body: { error: "conflict", why: "never-wrote" } },
        { status: 409, body: { error: "conflict", why: "not-owner" } },
      ]);
    }
    expect(await written(w), "a message is stored").toEqual(before);
    await removeUnit(w, listing);
  });
});
