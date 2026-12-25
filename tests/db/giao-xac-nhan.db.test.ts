// Row ZL-3 (hop-thu-giao-va-quyen, E6, E7, E10, E13), migration 076: a team lead calls the owner and says «yes, they wrote». Every step
// goes through the function of the product: the lookup, what a stranger says of themselves, the card for the call, the press.
//   «mo khoa»       — the four locks a call opens; the owner is answered after it, and the press itself sends, looks up and invites nobody.
//   «khong mo duoc» — no sure number, a number not looked up, a role that may not, another company.
//   «dau goi»       — one line for one call, which nobody changes; a merge, an edit and an old message take its effect away.
//   «giao»          — the assignment follows a merge and ends when the conversation goes to another contact.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import { readCallCard } from "@/modules/messaging/unlock-store";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { age, ask, assign, DAY, invite, removeContact, stranger } from "./giao-world";
import {
  as,
  bring,
  carryOut,
  contact,
  conversationOf,
  inbox,
  lookUp,
  mergeContacts,
  message,
  nobody,
  one,
  outcome,
  phones,
  poll,
  rows,
  saw,
  send,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const Q = "0900000001"; // the owner's
const P = "0900000002"; // the one the stranger gives
const LATER = "0900000003";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`xac_nhan_${suffix}`);
  worlds.push(w);
  return w;
}

/** The door records whose the unit is; the helper of the inbox does not, and then every side of a merge would own it. */
async function ownSide(w: World) {
  await w.db.owner.query("alter table listing_owners disable trigger user");
  await w.db.owner.query("update listing_owners set side = contact_id");
  await w.db.owner.query("alter table listing_owners enable trigger user");
}
/** An owner of a unit LA keeps, in the book since ten days. */
async function owner(w: World, ...numbers: string[]) {
  const A = await contact(w, numbers);
  const listing = await unit(w, "LA", A);
  await ownSide(w);
  await age(w, 10 * DAY);
  return { A, listing };
}
async function find(w: World, contactId: string, phone: string, user: string | null) {
  // The service speaks up first: a world made older has not heard from it for days, and would say «offline».
  await poll(w);
  const { taskId, why } = await lookUp(w, "TL", phone, { contactId });
  expect(why, `lookup of ${phone}`).toBeUndefined();
  await carryOut(w, taskId, user ? saw(user, "none") : nobody);
}
const claim = async (w: World, who: Person, talk: string, phone: string, saved?: string) =>
  (
    await ask<{ r: string }>(w, who, "select app.messaging_claim($1, $2, $3) as r", [
      talk,
      phone,
      saved,
    ])
  ).r;
type Card = {
  why?: string;
  contact?: string;
  tail?: string;
  number: string;
  wroteAt?: string;
};
const card = async (w: World, who: Person, talk: string) =>
  (await ask<{ r: Card }>(w, who, "select app.messaging_call_card($1) as r", [talk])).r;
const confirm = async (
  w: World,
  who: Person,
  talk: string,
  number: string,
  request: string = randomUUID(),
) =>
  (
    await ask<{ r: { confirmed?: true; why?: string } }>(
      w,
      who,
      "select app.messaging_confirm($1, $2, $3) as r",
      [talk, number, request],
    )
  ).r;
/** The code the unit is known by, as an import writes it. */
const codeIt = async (w: World, listing: string, code: string) => {
  const { id } = await one<{ id: string }>(
    w,
    "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id",
    [w.A, code],
  );
  await rows(
    w,
    "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, false)",
    [listing, w.A, id],
  );
};
const lock = async (w: World, who: Person, talk: string) =>
  (
    await ask<{ r: { why?: string; find?: boolean; call?: string | null } | null }>(
      w,
      who,
      "select app.conversation_lock($1) as r",
      [talk],
    )
  ).r;
const calls = (w: World) =>
  rows<{ id: string; author: string; contact: string; number: string }>(
    w,
    `select id, author_user_id as author, owner_contact_id as contact, number_id as number
       from conversation_entries where kind = 'confirm' order by seq`,
  );
const tasks = async (w: World) =>
  (await one<{ n: number }>(w, "select count(*)::int as n from messaging_tasks")).n;
const numberId = async (w: World, contactId: string, phone: string) =>
  (
    await one<{ id: string }>(
      w,
      "select id from contact_numbers where contact_id = $1 and phone = $2",
      [contactId, phone],
    )
  ).id;
const sent = async (w: World, who: Person, talk: string) => {
  await poll(w);
  const { taskId, why } = await send(w, who, talk, "Chào anh/chị");
  return taskId ? "sent" : why;
};

/** The person of the lock: X, a stranger. Each returns the contact a call is about and the number it goes to. */
type Locked = { talk: string; A: string; listing: string; number: string };
const LOCKS: Record<string, (w: World) => Promise<Locked>> = {
  "gave the number of an owner nobody is found by": async (w) => {
    const { A, listing } = await owner(w, Q);
    const talk = await stranger(w, "x");
    expect(await claim(w, "TL", talk, Q)).toBe("saved");
    await find(w, A, Q, null);
    return { talk, A, listing, number: Q };
  },
  "the owner's number shows them now, and the owner has somebody else": async (w) => {
    const { A, listing } = await owner(w, Q);
    await find(w, A, Q, "cu");
    await age(w, DAY);
    const talk = await stranger(w, "x");
    await find(w, A, Q, "x");
    return { talk, A, listing, number: Q };
  },
  "merged into the owner, whose own number is on no Zalo": async (w) => {
    const { A, listing } = await owner(w, Q);
    const B = await contact(w, [P]);
    await age(w, DAY);
    const talk = await stranger(w, "x");
    await find(w, B, P, "x");
    await mergeContacts(w, B, A);
    await find(w, A, Q, null);
    return { talk, A, listing, number: Q };
  },
  "merged, the own number shows nobody and one written later shows them": async (w) => {
    const { A, listing } = await owner(w, Q);
    const B = await contact(w, [P]);
    await age(w, DAY);
    const talk = await stranger(w, "x");
    await find(w, B, P, "x");
    await mergeContacts(w, B, A);
    await phones(w, A, [Q, P, LATER]);
    await find(w, A, Q, null);
    await find(w, A, LATER, "x");
    return { talk, A, listing, number: Q };
  },
};
const first = LOCKS["gave the number of an owner nobody is found by"]!;

describe("mo khoa", () => {
  it.each(Object.entries(LOCKS))("%s: a call opens it", async (name, build) => {
    const w = await make(`mo_${Object.keys(LOCKS).indexOf(name)}`);
    const { talk, A, listing, number } = await build(w);
    for (const who of ["TL", "CA"] as const) expect(await sent(w, who, talk)).toBe("locked");
    const said = await lock(w, "TL", talk);
    expect(said, "read door hides the merge lock").toMatchObject({ find: false, call: "sure" });
    expect(said!.why?.startsWith("merged"), "read door hides the merge lock").toBe(
      name.startsWith("merged"),
    );

    const shown = await card(w, "TL", talk);
    // An id, three digits and an hour: the name and the units are read as the team lead, and never by the role that talks to Zalo.
    expect(shown).toEqual({
      contact: A,
      tail: number.slice(-3),
      number: expect.any(String),
      wroteAt: expect.any(String),
    });
    await codeIt(w, listing, "ZZ-01");
    const read = await as(w, "TL", (c) => readCallCard(c, talk));
    expect(read).toMatchObject({ name: "[Tên] Chủ", units: ["ZZ-01"] });
    expect(JSON.stringify(read), "the contact's id went out").not.toContain(A);
    expect(shown.number, "dialog offers the stranger number").toBe(await numberId(w, A, number));
    expect(Date.now() - Date.parse(shown.wroteAt!)).toBeLessThan(2 * DAY * 1000);

    const before = await tasks(w);
    expect(await confirm(w, "TL", talk, shown.number)).toEqual({ confirmed: true });
    expect(await tasks(w), "the press itself did something on Zalo").toBe(before);
    expect(await calls(w), "unlock left no trace").toEqual([
      expect.objectContaining({ author: w.id.TL, contact: A, number: shown.number }),
    ]);
    expect(await lock(w, "LA", talk)).toBeNull();
    expect(await sent(w, "LA", talk)).toBe("sent");
    expect((await conversationOf(w, "x")).contact_id).toBe(A);
  });

  it("whoever stood at the owner before is read, and not answered any more", async () => {
    const w = await make("nguoi_cu");
    const { talk, A } =
      await LOCKS["the owner's number shows them now, and the owner has somebody else"]!(w);
    await bring(w, await message(w, "cu", "tôi đây"));
    const old = (await conversationOf(w, "cu")).id;
    await confirm(w, "TL", talk, (await card(w, "TL", talk)).number);
    expect(await sent(w, "TL", old)).toBe("locked");
    expect(await lock(w, "LA", old)).toMatchObject({ why: "other-confirmed", call: null });
    await find(w, A, Q, "x");
    expect(await sent(w, "LA", old), "impostor open again").toBe("locked");
    expect(await sent(w, "LA", talk)).toBe("sent");
  });

  it("whoever was set aside is not called back by a number written after they wrote", async () => {
    const w = await make("so_viet_sau");
    const { talk, A } =
      await LOCKS["the owner's number shows them now, and the owner has somebody else"]!(w);
    await bring(w, await message(w, "cu", "tôi đây"));
    const old = (await conversationOf(w, "cu")).id;
    await confirm(w, "TL", talk, (await card(w, "TL", talk)).number);
    await phones(w, A, [Q, LATER]);
    await find(w, A, Q, null);
    await find(w, A, LATER, "cu");
    expect(await card(w, "TL", old), "dialog offers the stranger number").toEqual({
      why: "another-person",
    });
  });
});

describe("khong mo duoc", () => {
  it("a number not looked up yet: look first", async () => {
    const w = await make("chua_tim");
    const { A } = await owner(w, Q);
    const talk = await stranger(w, "x");
    await claim(w, "TL", talk, Q);
    expect(await lock(w, "TL", talk), "call confirmed before the lookup").toEqual({
      why: "claimed-owner",
      find: true,
      call: null,
    });
    expect(await card(w, "TL", talk), "call confirmed before the lookup").toEqual({
      why: "look-first",
    });
    expect(
      await confirm(w, "TL", talk, await numberId(w, A, Q)),
      "call confirmed before the lookup",
    ).toEqual({
      why: "look-first",
    });
    expect(await calls(w)).toEqual([]);
  });

  it("the owner's number shows somebody else: no button at all, for the lead either", async () => {
    const w = await make("ra_nguoi_khac");
    const { A } = await owner(w, Q);
    await find(w, A, Q, "chu");
    const talk = await stranger(w, "x");
    await claim(w, "TL", talk, Q);
    expect(await lock(w, "TL", talk)).toEqual({
      why: "claimed-other-person",
      find: false,
      call: null,
    });
    expect(await confirm(w, "TL", talk, await numberId(w, A, Q))).toEqual({
      why: "another-person",
    });
    expect(await calls(w)).toEqual([]);
  });

  it("a number written after they first wrote is not sure", async () => {
    const w = await make("ghi_sau");
    const talk = await stranger(w, "x");
    await claim(w, "TL", talk, Q);
    const A = await contact(w, [Q]);
    await unit(w, "LA", A);
    await find(w, A, Q, null);
    expect(await card(w, "TL", talk), "unlocked without an old number").toEqual({
      why: "no-sure-number",
    });
    expect(
      await confirm(w, "TL", talk, await numberId(w, A, Q)),
      "unlocked without an old number",
    ).toEqual({
      why: "no-sure-number",
    });
    expect(await sent(w, "TL", talk)).toBe("locked");
  });

  it("their first words are deleted after 30 days, and the hour they wrote them still counts", async () => {
    const w = await make("tin_dau");
    const talk = await stranger(w, "x");
    await age(w, DAY);
    const A = await contact(w, [Q]);
    await unit(w, "LA", A);
    await age(w, 5 * DAY);
    await bring(w, await message(w, "x", "ngày 6"));
    await age(w, 25 * DAY);
    await poll(w);
    expect(
      (await rows<{ text: string }>(w, "select text from conversation_entries")).map((e) => e.text),
    ).toEqual(["ngày 6"]);
    await claim(w, "TL", talk, Q);
    await find(w, A, Q, null);
    expect(await card(w, "TL", talk), "first message time lost with the expired text").toEqual({
      why: "no-sure-number",
    });
  });

  it("only a team lead: nobody else sees the card or is heard, nor does a lead of another company", async () => {
    const w = await make("vai");
    // They stand at the owner, so whoever keeps the unit has the conversation too.
    const { talk, A } = await LOCKS["merged into the owner, whose own number is on no Zalo"]!(w);
    const F = await invite(w, "F", "ListAgent");
    await assign(w, talk, F);
    const number = await numberId(w, A, Q);
    for (const who of ["LA", F, "X", "BA", "CA"] as Person[]) {
      const holder = { LA: "unit holder", CA: "company admin" }[who as string] ?? who;
      expect(await card(w, who, talk), `${holder} unlocked the conversation`).toEqual({
        why: "not-allowed",
      });
      expect(await confirm(w, who, talk, number), `${holder} unlocked the conversation`).toEqual({
        why: "not-allowed",
      });
    }
    const other = await as(
      w,
      "Y",
      (c) =>
        c.query("select app.messaging_confirm($1, $2, gen_random_uuid()) as r", [talk, number]),
      "B",
    );
    expect((other.rows[0] as { r: { why: string } }).r.why).toMatch(/^not-(allowed|found)$/);
    expect(await calls(w)).toEqual([]);
    expect(await sent(w, F, talk)).toBe("locked");
  });

  it("another number than the one of the card is refused", async () => {
    const w = await make("so_khac");
    const { talk } = await first(w);
    expect(await confirm(w, "TL", talk, randomUUID())).toEqual({ why: "changed" });
    expect(await calls(w)).toEqual([]);
  });
});

describe("dau goi", () => {
  it("two leads at once, and a press sent twice: one line", async () => {
    const w = await make("hai_nguoi");
    const { talk } = await first(w);
    const G = await invite(w, "G", "TeamLead");
    const { number } = await card(w, "TL", talk);
    const request = randomUUID();
    const said = await Promise.all([
      confirm(w, "TL", talk, number, request),
      confirm(w, G, talk, number),
    ]);
    expect(said.filter((a) => a.confirmed)).toHaveLength(1);
    expect(await calls(w)).toHaveLength(1);
    if (said[0]!.confirmed)
      expect(await confirm(w, "TL", talk, number, request)).toEqual({ confirmed: true });
    expect(await calls(w)).toHaveLength(1);
  });

  it("nobody writes, changes or takes the line away by hand", async () => {
    const w = await make("dong");
    const { talk } = await first(w);
    await confirm(w, "TL", talk, (await card(w, "TL", talk)).number);
    const [line] = await calls(w);
    for (const [sql, values] of [
      ["update conversation_entries set author_name = 'x' where id = $1", [line!.id]],
      ["delete from conversation_entries where id = $1", [line!.id]],
      [
        `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, number_id, owner_contact_id,
                                           request_id) values ($1, $2, 'confirm', $3, 'x', $4, $5, gen_random_uuid())`,
        [w.A, talk, w.id.TL, line!.number, line!.contact],
      ],
    ] as const)
      expect(await outcome(as(w, "TL", (c) => c.query(sql, [...values]))), sql).toBe("42501");
    expect(await calls(w)).toHaveLength(1);
  });

  it("the number is changed, or the owner is merged with one more: locked again", async () => {
    for (const how of ["sua", "gop"] as const) {
      const w = await make(`het_${how}`);
      const { talk, A } = await first(w);
      await confirm(w, "TL", talk, (await card(w, "TL", talk)).number);
      expect(await sent(w, "LA", talk)).toBe("sent");
      if (how === "sua") await phones(w, A, [LATER]);
      else {
        const C = await contact(w, [LATER]);
        await unit(w, "LA", C);
        await mergeContacts(w, C, A);
      }
      expect(
        await sent(w, "LA", talk),
        how === "gop"
          ? "old confirmation survived a new merge"
          : "old confirmation survived a new number",
      ).not.toBe("sent");
    }
  });

  it("a message of long ago comes in: the card is refused before the call, and the lock is back after it", async () => {
    // Connected ten days ago, the number typed five days ago, and the message written in between.
    const w = await make("tin_cu");
    await age(w, 5 * DAY);
    const A = await contact(w, [Q]);
    await unit(w, "LA", A);
    await age(w, 5 * DAY);
    const talk = await stranger(w, "x");
    await claim(w, "TL", talk, Q);
    await find(w, A, Q, null);
    const { number } = await card(w, "TL", talk);
    const late = await message(w, "x", "tin cũ", { agoMs: 8 * DAY * 1000 });
    const again = await make("tin_cu_sau");
    await age(again, 5 * DAY);
    const A2 = await contact(again, [Q]);
    await unit(again, "LA", A2);
    await age(again, 5 * DAY);
    const talk2 = await stranger(again, "x");
    await claim(again, "TL", talk2, Q);
    await find(again, A2, Q, null);
    await confirm(again, "TL", talk2, (await card(again, "TL", talk2)).number);
    expect(await sent(again, "LA", talk2)).toBe("sent");

    await bring(w, late);
    expect(
      await confirm(w, "TL", talk, number),
      "sure number decided before the late message",
    ).toEqual({
      why: "no-sure-number",
    });
    expect(await calls(w)).toEqual([]);
    await bring(again, await message(again, "x", "tin cũ", { agoMs: 8 * DAY * 1000 }));
    expect(await sent(again, "LA", talk2), "late message left the unlock standing").toBe("locked");
    expect(await lock(again, "TL", talk2)).toMatchObject({ why: "late-message" });
  });

  // The service may be down, or pass over a conversation somebody holds: what nobody may read any more stays so.
  it.each(["called", "found"])(
    "%s on day 31, before anything was tidied: the line of day 0 does not come back",
    async (how) => {
      const w = await make(`ngay_31_${how}`);
      const { talk, A } = await first(w);
      await age(w, 10 * DAY);
      await bring(w, await message(w, "x", "ngày 10"));
      await age(w, 21 * DAY);
      if (how === "called") {
        const { number } = await card(w, "TL", talk);
        expect(await confirm(w, "TL", talk, number)).toEqual({ confirmed: true });
      } else {
        await w.db.owner.query(
          `select app.messaging_attach(v.channel_id, v.account, v.zalo_user, $2) from conversations v where v.id = $1`,
          [talk, A],
        );
      }
      expect((await conversationOf(w, "x")).contact_id).toBe(A);
      expect(
        await rows(
          w,
          "select text from conversation_entries where conversation_id = $1 and kind = 'in'",
          [talk],
        ),
        "a line past its 30 days came back",
      ).toEqual([{ text: "ngày 10" }]);
    },
  );

  it("day 31 after the call: every line is still there; without a call they are gone", async () => {
    for (const called of [true, false]) {
      const w = await make(`ngay_31_${called}`);
      const { talk } = await first(w);
      if (called) await confirm(w, "TL", talk, (await card(w, "TL", talk)).number);
      await age(w, 31 * DAY);
      await poll(w);
      const left = await rows(
        w,
        "select 1 from conversation_entries where conversation_id = $1 and kind = 'in'",
        [talk],
      );
      expect(
        left,
        called ? "confirmed messages expired" : "a trace of the stranger outlived 30 days",
      ).toHaveLength(called ? 1 : 0);
    }
  });
});

describe("giao", () => {
  it("two contacts, each given to somebody, are merged: the later one has both conversations", async () => {
    const w = await make("gop_giao");
    const { A } = await owner(w, Q);
    const B = await contact(w, [P]);
    await find(w, A, Q, "a");
    await find(w, B, P, "b");
    await bring(w, await message(w, "a", "chào"), await message(w, "b", "chào"));
    const [a, b] = [(await conversationOf(w, "a")).id, (await conversationOf(w, "b")).id];
    const F = await invite(w, "F", "ListAgent");
    const E = await invite(w, "E", "ListAgent");
    await assign(w, a, F);
    await age(w, 60);
    await assign(w, b, E);
    await mergeContacts(w, B, A);
    const has = await rows<{ id: string; assigned_to: string; assignment: string }>(
      w,
      "select id, assigned_to, assignment from conversations",
    );
    expect(
      has.map((r) => r.assigned_to),
      "the older assignment won",
    ).toEqual([w.id[E], w.id[E]]);
    const lines = await rows<{ id: string; conversation_id: string }>(
      w,
      "select id, conversation_id from conversation_entries where kind = 'assign'",
    );
    for (const row of has)
      expect(
        lines.find((l) => l.id === row.assignment)?.conversation_id,
        "line of another conversation",
      ).toBe(row.id);
  });

  it("the conversation goes to a new contact: whoever had it reads nothing, and their message stops", async () => {
    const w = await make("chuyen");
    const { A } = await owner(w, Q);
    await find(w, A, Q, "a");
    await bring(w, await message(w, "a", "chào"));
    const talk = (await conversationOf(w, "a")).id;
    const F = await invite(w, "F", "ListAgent");
    await assign(w, talk, F);
    const waiting = await send(w, F, talk, "chờ gửi");
    expect(waiting.taskId).toBeDefined();
    await removeContact(w, A);
    const N = await contact(w, [Q]);
    await unit(w, "LA", N);
    await find(w, N, Q, "a");
    expect((await conversationOf(w, "a")).contact_id).toBe(N);
    expect(
      (await as(w, F, (c) => c.query("select 1 from conversations where id = $1", [talk])))
        .rowCount,
      "the assignment outlived the move",
    ).toBe(0);
    expect((await poll(w, { claims: [waiting.taskId] })).granted ?? []).toEqual([]);
    expect(await sent(w, "LA", talk)).toBe("sent");
  });
});
