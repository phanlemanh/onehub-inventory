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
import {
  owner,
  find,
  claim,
  card,
  confirm,
  codeIt,
  lock,
  calls,
  tasks,
  numberId,
  given,
  reaches,
  sent,
  ownSide,
} from "./giao-goi-world";
import {
  age,
  assign,
  DAY,
  doors,
  erase,
  invite,
  lock as lockMember,
  removeContact,
  removeMember,
  stranger,
} from "./giao-world";
import {
  as,
  bring,
  contact,
  conversationOf,
  inbox,
  mergeContacts,
  message,
  one,
  outcome,
  phones,
  poll,
  rows,
  send,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const Q = "0900000001"; // the owner's
const P = "0900000002"; // the one the stranger gives
const LATER = "0900000003";
const THIRD = "0900000004";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`xac_nhan_${suffix}`);
  worlds.push(w);
  return w;
}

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
/** A unit LA keeps, that has no owner yet. */
const free = async (w: World) =>
  (
    await one<{ id: string }>(
      w,
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, '[Tên]') returning id`,
      [w.A, w.id.LA],
    )
  ).id;
const first = LOCKS["gave the number of an owner nobody is found by"]!;

describe("mo khoa", () => {
  it.each(Object.entries(LOCKS))("%s: a call opens it", async (name, build) => {
    const w = await make(`mo_${Object.keys(LOCKS).indexOf(name)}`);
    const { talk, A, listing, number } = await build(w);
    const F = await invite(w, "F", "ListAgent");
    await assign(w, talk, F);
    for (const who of ["TL", "CA", F] as const) expect(await sent(w, who, talk)).toBe("locked");
    expect(await given(w, talk), "a message reached them before the call").toBe(0);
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
    // Whoever reads the conversation reads who called, and when.
    for (const who of ["LA", F, "CA", "TL"] as Person[]) {
      const marks = await as(w, who, (c) =>
        c.query(
          "select author_user_id as by, wrote_at as at from conversation_entries where conversation_id = $1 and kind = 'confirm'",
          [talk],
        ),
      );
      expect(marks.rows, `unlock left no trace for ${who}`).toEqual([
        { by: w.id.TL, at: expect.any(Date) },
      ]);
    }
    expect(await lock(w, "LA", talk)).toBeNull();
    expect(await given(w, talk), "the press itself sent something").toBe(0);
    expect(await reaches(w, "LA", talk)).toBe(1);
    expect(await given(w, talk), "more than one message reached them").toBe(1);
    expect((await conversationOf(w, "x")).contact_id).toBe(A);
  });

  // The number the unit is recorded by came in after the merge, so nobody knows which of the two owns that unit.
  it.each([
    ["beside a unit the owner had before", true],
    ["the only unit there is", false],
  ])(
    "a unit nobody knows the side of, %s: the owner is called, never the stranger",
    async (_, hadOne) => {
      const w = await make(`can_khong_ro_${hadOne ? "hai" : "mot"}`);
      const { addOwner, merge } = doors(w);
      const [A, B] = [await contact(w, [Q]), await contact(w, [P])];
      if (hadOne) await addOwner(await free(w), Q);
      await age(w, DAY);
      const talk = await stranger(w, "x");
      await find(w, B, P, "x");
      await merge(B, A);
      await phones(w, A, [Q, P, LATER]);
      await addOwner(await free(w), LATER);
      await find(w, A, Q, null);
      await find(w, A, LATER, null);
      expect(await sent(w, "TL", talk)).toBe("locked");
      expect(await card(w, "TL", talk), "dialog offers the stranger number").toMatchObject({
        contact: A,
        tail: Q.slice(-3),
      });
      const theirs = await numberId(w, A, P);
      expect(await confirm(w, "TL", talk, theirs), "unlocked by the stranger number").not.toEqual({
        confirmed: true,
      });
      expect(await sent(w, "TL", talk)).toBe("locked");
    },
  );

  it("three contacts merged and a unit nobody knows the side of: a number the stranger may have brought is not called", async () => {
    const w = await make("ba_lien_he");
    const { addOwner, merge } = doors(w);
    // The third contact is the stranger's too, and nothing in the book says so.
    const D = await contact(w, [THIRD]);
    await age(w, DAY);
    const [A, B] = [await contact(w, [Q]), await contact(w, [P])];
    await age(w, DAY);
    const talk = await stranger(w, "x");
    await find(w, B, P, "x");
    await merge(B, A);
    await merge(D, A);
    await phones(w, A, [Q, P, THIRD, LATER]);
    await addOwner(await free(w), LATER);
    for (const number of [Q, THIRD, LATER]) await find(w, A, number, null);
    expect(await sent(w, "TL", talk)).toBe("locked");
    expect(await card(w, "TL", talk), "dialog offers a number of the third contact").toEqual({
      why: "no-sure-number",
    });
  });

  it("an owner of two units on two sides, who writes from a number of their own: a call opens it", async () => {
    const w = await make("chu_hai_ben");
    const { A } = await owner(w, Q);
    const B = await contact(w, [P]);
    await unit(w, "LA", B);
    await ownSide(w);
    await age(w, DAY);
    const talk = await stranger(w, "x");
    await find(w, B, P, "x");
    await mergeContacts(w, B, A);
    await find(w, A, Q, null);
    expect(await sent(w, "TL", talk)).toBe("locked");
    const shown = await card(w, "TL", talk);
    expect(shown, "the owner of both has no way to be opened").toMatchObject({ contact: A });
    expect(await confirm(w, "TL", talk, shown.number)).toEqual({ confirmed: true });
    expect(await sent(w, "TL", talk)).toBe("sent");
  });

  it.each([
    ["Zalo shows them by it", "x"],
    ["Zalo shows nobody", null],
  ])(
    "one owner, two contacts on one unit, merged, %s: the number from before is called",
    async (_, seen) => {
      const w = await make(`mot_chu_hai_lien_he_${seen ?? "khong"}`);
      const { addOwner, removeOwner, merge } = doors(w);
      const listing = await free(w);
      const [A, B] = [await contact(w, [Q]), await contact(w, [P])];
      await addOwner(listing, Q);
      await addOwner(listing, P);
      await age(w, DAY);
      const talk = await stranger(w, "x");
      if (!seen) expect(await claim(w, "TL", talk, Q)).toBe("saved");
      await find(w, A, Q, seen);
      await merge(B, A);
      await find(w, A, P, null);
      expect(await sent(w, "TL", talk)).toBe("locked");
      const shown = await card(w, "TL", talk);
      expect(shown, "an owner of two contacts lost the number to call").toMatchObject({
        contact: A,
        tail: Q.slice(-3),
      });

      // The number of the second contact is taken off the book: the first one is still the owner's.
      await phones(w, A, [Q]);
      if (seen) await find(w, A, Q, seen);
      const still = await card(w, "TL", talk);
      expect(still, "an owner of two contacts lost the number to call").toMatchObject({
        tail: Q.slice(-3),
      });

      // The way out without a call: the unit's owner is recorded again by the number that is surely theirs.
      const F = await invite(w, "F", "ListAgent");
      await assign(w, talk, F);
      await expect(removeOwner(listing, F), "whoever does not keep the unit").rejects.toThrow(
        "403",
      );
      await expect(addOwner(listing, Q, "LA")).rejects.toThrow("already-owner");
      await removeOwner(listing, "LA");
      await addOwner(listing, Q, "LA");
      expect(await sent(w, "TL", talk)).toBe(seen ? "sent" : "locked");
      if (seen) return;
      expect(await confirm(w, "TL", talk, (await card(w, "TL", talk)).number)).toEqual({
        confirmed: true,
      });
      expect(await sent(w, "TL", talk)).toBe("sent");
    },
  );

  it("two contacts merged, then a third one: three sides are not two, and the unit recorded again opens the way", async () => {
    const w = await make("gop_hai_lan");
    const { addOwner, removeOwner, merge } = doors(w);
    const listing = await free(w);
    const [A, B, C] = [await contact(w, [Q]), await contact(w, [P]), await contact(w, [THIRD])];
    await addOwner(listing, Q);
    await addOwner(listing, P);
    await age(w, DAY);
    const talk = await stranger(w, "x");
    expect(await claim(w, "TL", talk, Q)).toBe("saved");
    await find(w, A, Q, null);
    await merge(B, A);
    await find(w, A, P, null);
    expect(await card(w, "TL", talk)).toMatchObject({ tail: Q.slice(-3) });

    await merge(C, A);
    await find(w, A, THIRD, null);
    expect(await card(w, "TL", talk), "three sides are taken for two").toEqual({
      why: "no-sure-number",
    });
    await removeOwner(listing, "LA");
    await addOwner(listing, Q, "LA");
    expect(await card(w, "TL", talk), "no way out for the owner").toMatchObject({
      contact: A,
      tail: Q.slice(-3),
    });
  });

  it("a stranger once recorded as the owner by mistake, taken off by hand and then merged: not called", async () => {
    const w = await make("ghi_nham_roi_go");
    const { addOwner, removeOwner, merge } = doors(w);
    const listing = await free(w);
    const B = await contact(w, [P]);
    await age(w, DAY);
    const A = await contact(w, [Q]);
    await addOwner(listing, P);
    await removeOwner(listing);
    await age(w, DAY);
    const talk = await stranger(w, "x");
    await find(w, B, P, "x");
    await merge(B, A);
    await phones(w, A, [Q, P, LATER]);
    await addOwner(listing, LATER);
    for (const number of [Q, LATER]) await find(w, A, number, null);
    expect(
      await card(w, "TL", talk),
      "whoever was taken off by hand counts as an owner",
    ).toMatchObject({ contact: A, tail: Q.slice(-3) });
  });

  it("a unit both owned is recorded again by a number typed after the merge: nobody knows any more", async () => {
    const w = await make("ghi_lai_so_moi");
    const { addOwner, removeOwner, merge } = doors(w);
    const listing = await free(w);
    const [A, B] = [await contact(w, [Q]), await contact(w, [P])];
    await addOwner(listing, Q);
    await addOwner(listing, P);
    await age(w, DAY);
    const talk = await stranger(w, "x");
    expect(await claim(w, "TL", talk, Q)).toBe("saved");
    await merge(B, A);
    await phones(w, A, [Q, P, LATER]);
    await removeOwner(listing);
    await addOwner(listing, LATER);
    for (const number of [Q, P, LATER]) await find(w, A, number, null);
    expect(await card(w, "TL", talk), "an owner taken off by hand is still called").toEqual({
      why: "no-sure-number",
    });
  });

  it("whoever was set aside and has the owner's number now: a call opens it", async () => {
    const w = await make("tro_lai");
    const { talk, A, number } =
      await LOCKS["the owner's number shows them now, and the owner has somebody else"]!(w);
    await bring(w, await message(w, "cu", "tôi đây"));
    const old = (await conversationOf(w, "cu")).id;
    await confirm(w, "TL", talk, (await card(w, "TL", talk)).number);
    expect(await lock(w, "TL", old)).toMatchObject({ why: "other-confirmed" });
    await find(w, A, Q, "cu");
    const shown = await card(w, "TL", old);
    expect(shown, "the owner who came back has no way to be opened").toMatchObject({
      contact: A,
      tail: number.slice(-3),
    });
    expect(await confirm(w, "TL", old, shown.number)).toEqual({ confirmed: true });
    expect(await sent(w, "TL", old)).toBe("sent");
  });

  it("whoever stood at the owner before is read, and not answered any more", async () => {
    const w = await make("nguoi_cu");
    const { talk, A } =
      await LOCKS["the owner's number shows them now, and the owner has somebody else"]!(w);
    await bring(w, await message(w, "cu", "tôi đây"), await message(w, "cu", "gọi lại nhé"));
    const old = (await conversationOf(w, "cu")).id;
    const lines = () =>
      rows(w, "select * from conversation_entries where conversation_id = $1", [old]);
    const before = await lines();
    expect(before).toHaveLength(2);
    await confirm(w, "TL", talk, (await card(w, "TL", talk)).number);
    expect(await lines(), "a message of whoever stood there before was lost").toEqual(before);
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
      unsure: "claimed-owner",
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
      unsure: "claimed-other-person",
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

  it("all they wrote is deleted after 30 days, and what the brokerage answered is not: the call asks about an hour they did write at", async () => {
    const w = await make("het_tin");
    const { A } = await owner(w, Q);
    const talk = await stranger(w, "x");
    await age(w, 10 * DAY);
    expect(await sent(w, "TL", talk)).toBe("sent");
    await claim(w, "TL", talk, Q);
    await find(w, A, Q, null);
    await age(w, 21 * DAY);
    await poll(w);
    expect(
      await rows(w, "select kind from conversation_entries where conversation_id = $1", [talk]),
      "not the case it is about",
    ).toEqual([{ kind: "out" }]);
    const { at } = await one<{ at: Date }>(
      w,
      "select started_at as at from conversations where id = $1",
      [talk],
    );
    expect(
      await as(w, "TL", (c) => readCallCard(c, talk)),
      "asks about an hour nobody wrote at",
    ).toMatchObject({
      name: "[Tên] Chủ",
      wroteAt: at.toISOString(),
    });
  });

  it("found by a lookup and never wrote: no hour is asked about, for there is none", async () => {
    const w = await make("chua_nhan");
    const { A } = await owner(w, Q);
    await find(w, A, Q, "x");
    const { id: talk } = await conversationOf(w, "x");
    expect(
      await one(w, "select last_in_seq as wrote from conversations where id = $1", [talk]),
      "not the case it is about",
    ).toEqual({ wrote: null });
    expect(
      await as(w, "TL", (c) => readCallCard(c, talk)),
      "asks about an hour nobody wrote at",
    ).toEqual({
      refused: "changed",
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
                                           request_id) values ($1, $2, 'confirm', $3, '[Tên]', $4, $5, gen_random_uuid())`,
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

  it("a message of long ago comes in, written after the number was in the book: still open", async () => {
    const w = await make("tin_cu_van_mo");
    const { talk } = await first(w);
    await confirm(w, "TL", talk, (await card(w, "TL", talk)).number);
    // The number is in the book since ten days.
    await bring(w, await message(w, "x", "tin cũ", { agoMs: 5 * DAY * 1000 }));
    expect(await lock(w, "TL", talk), "a late message locked for nothing").toBeNull();
    expect(await sent(w, "LA", talk)).toBe("sent");
  });

  it("erased: the owner's data goes, and with it the call, the hours of the numbers and the conversation", async () => {
    const w = await make("xoa_chu");
    const { talk, A } = await first(w);
    await confirm(w, "TL", talk, (await card(w, "TL", talk)).number);
    expect(await calls(w)).toHaveLength(1);
    await erase(w, A);
    expect(
      await one(
        w,
        `select (select count(*)::int from conversations) as talks, (select count(*)::int from conversation_entries) as lines,
                (select count(*)::int from messaging_tasks) as tasks,
                (select count(*)::int from contact_numbers where contact_id = $1) as numbers`,
        [A],
      ),
      "something of an erased owner is left",
    ).toEqual({ talks: 0, lines: 0, tasks: 0, numbers: 0 });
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
      const answered = called ? await sent(w, "LA", talk) : null;
      const lines = () =>
        rows<{ id: string; kind: string }>(
          w,
          "select id, kind from conversation_entries where conversation_id = $1 order by seq",
          [talk],
        );
      const before = await lines();
      await age(w, 31 * DAY);
      await poll(w);
      expect(
        await lines(),
        called ? "confirmed messages expired" : "a trace of the stranger outlived 30 days",
      ).toEqual(called ? before : []);
      expect(before.map(({ kind }) => kind)).toEqual(called ? ["in", "confirm", "out"] : ["in"]);
      expect(answered).toBe(called ? "sent" : null);
    }
  });
});

describe("giao", () => {
  // The line says who gave it then. Whoever that was may have another name by now, or be gone; the merge is somebody else's.
  it.each([
    ["", "o_lai"],
    [" (whoever gave it came back under another name)", "doi_ten"],
    [" (whoever gave it left the brokerage)", "da_roi"],
  ])(
    "two contacts, each given to somebody, are merged: the later one has both conversations%s",
    async (_what, giver) => {
      const w = await make(`gop_giao_${giver}`);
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
      if (giver !== "o_lai") {
        // Nobody leaves who still has a contact in their name.
        await w.db.owner.query("alter table contacts disable trigger user");
        await w.db.owner.query("update contacts set owner_member = $1", [w.id.LA]);
        await w.db.owner.query("alter table contacts enable trigger user");
        expect([await lockMember(w, "TL"), await removeMember(w, "TL")]).toEqual(["ok", "ok"]);
        if (giver === "doi_ten") await invite(w, "TL", "TeamLead");
      }
      const M = await invite(w, "M", "TeamLead");
      const merged = await as(w, M, (c) =>
        c.query(
          `update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3, version = version + 1
          where id = $1`,
          [B, A, w.id[M]],
        ),
      );
      expect(merged.rowCount).toBe(1);
      const has = await rows<{ id: string; assigned_to: string; assignment: string }>(
        w,
        "select id, assigned_to, assignment from conversations",
      );
      expect(
        has.map((r) => r.assigned_to),
        "the older assignment won",
      ).toEqual([w.id[E], w.id[E]]);
      const lines = await rows<{ id: string; conversation_id: string; author_name: string }>(
        w,
        "select id, conversation_id, author_name from conversation_entries where kind = 'assign'",
      );
      expect(lines).toHaveLength(3);
      expect(new Set(lines.map((l) => l.author_name)), "the line names somebody else").toEqual(
        new Set(["[Tên]"]),
      );
      for (const row of has)
        expect(
          lines.find((l) => l.id === row.assignment)?.conversation_id,
          "line of another conversation",
        ).toBe(row.id);
    },
  );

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
