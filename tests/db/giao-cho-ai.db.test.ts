// Row ZL-3 (hop-thu-giao-va-quyen, evals E1, E3-E5, E8, E9), migration 075 on this lane's Postgres: giving a conversation to somebody, and
// who else has it open.
//   «bay buoc» — the steps of AC-4 through the real function: one line each, who reads it after each.
//   «cung luc» — twenty pairs of team leads at once: one line each, the other is told the name.
//   «bam lai» — the same press twice is one line; undoing what somebody replaced changes nothing.
//   «ai giao cho ai» — who may give, and to whom, straight at the functions under the API role.
//   «ten va can» — names, people in charge and units, each only for whoever reads the conversation.
//   «sang lien he khac» — a conversation that moves to another contact leaves its assignment behind; a merge does not.
//   «cung mo» — who else is here: never oneself, 44 seconds yes, 46 no, no history.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  age,
  ask,
  changeKeeper,
  claimUnit,
  inCharge,
  invite,
  lock,
  removeContact,
  removeMember,
  setRoles,
  stranger,
  without,
} from "./giao-world";
import { as, contact, inbox, one, rows, talk, unit } from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`cho_ai_${suffix}`);
  worlds.push(w);
  return w;
}

type Given = { assignment?: string | null; why?: string; by?: string | null; to?: string | null };
const give = async (
  w: World,
  who: Person,
  conversation: string,
  to: Person | null,
  seen: string | null,
  request = randomUUID(),
): Promise<Given> =>
  (
    await ask<{ r: Given }>(w, who, "select app.messaging_assign($1, $2, $3, $4) as r", [
      conversation,
      to && w.id[to],
      seen,
      request,
    ])
  ).r;
const here = async (w: World, who: Person, conversation: string, leaving = false) =>
  (
    await ask<{ r: string[] | null }>(w, who, "select app.messaging_here($1, $2) as r", [
      conversation,
      leaving,
    ])
  ).r;
const lines = (w: World, conversation: string) =>
  rows<{ by: string | null; to: string | null }>(
    w,
    `select author_name as by, about_name as to from conversation_entries
      where conversation_id = $1 and kind = 'assign' order by seq`,
    [conversation],
  );
const reads = async (w: World, who: Person, conversation: string) =>
  (await as(w, who, (c) => c.query("select id from conversations where id = $1", [conversation])))
    .rowCount === 1;
const nameOf = async (w: World, who: Person) =>
  (
    await one<{ name: string }>(
      w,
      "select name from company_members where company_id = $1 and user_id = $2",
      [w.A, w.id[who]],
    )
  ).name;
type Talk = {
  conversation_id: string;
  name: string | null;
  known: boolean;
  in_charge: { userId: string; how: string }[];
};
const people = async (w: World, who: Person) =>
  (await as(w, who, (c) => c.query("select * from app.conversation_people()"))).rows as Talk[];
const beside = async (w: World, who: Person) =>
  (
    (await as(w, who, (c) => c.query("select * from app.conversation_units()"))).rows as {
      conversation_id: string;
      listing_id: string;
    }[]
  )
    .map((r) => r.listing_id)
    .sort();

describe("bay buoc", () => {
  it("given, opened, given on, taken back; the keeper stays and a new keeper leaves the assignment alone", async () => {
    const w = await make("buoc");
    const F = await invite(w, "F", "ListAgent");
    const { conversation, owner } = await talk(w);
    await as(w, "LA", (c) =>
      c.query(
        `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
         values ($1, $2, 'note', $3, '[Tên]', 'ghi chú cũ', gen_random_uuid())`,
        [w.A, conversation, w.id.LA],
      ),
    );
    expect(await inCharge(w, conversation)).toEqual(["LA unit"]);

    // Whoever was found by a lookup has that one behind them: nothing is added to it.
    const tasks = () => rows(w, "select id, kind, state from messaging_tasks order by id");
    const before = await tasks();
    const first = await give(w, "TL", conversation, F, null);
    expect(first).toEqual({ assignment: expect.any(String) });
    expect(await inCharge(w, conversation), "keeper lost the conversation").toEqual([
      "F assigned",
      "LA unit",
    ]);
    expect(await tasks(), "message sent by an assignment").toEqual(before);
    const seen = () =>
      one<{ s: Date | null }>(
        w,
        "select assignment_seen_at as s from conversations where id = $1",
        [conversation],
      );
    expect((await seen()).s).toBeNull();
    // Everything written before, notes too.
    const read = await as(w, F, (c) =>
      c.query("select kind from conversation_entries where conversation_id = $1 order by seq", [
        conversation,
      ]),
    );
    expect((read.rows as { kind: string }[]).map((r) => r.kind)).toEqual(["in", "note", "assign"]);
    // The keeper opening it is not the person it was given to opening it.
    await here(w, "LA", conversation);
    expect((await seen()).s).toBeNull();
    await here(w, F, conversation);
    expect((await seen()).s).not.toBeNull();

    const second = await give(w, "CA", conversation, "X", first.assignment!);
    expect(await reads(w, F, conversation)).toBe(false);
    expect(await reads(w, "X", conversation)).toBe(true);
    expect(await reads(w, "LA", conversation)).toBe(true);
    expect((await seen()).s).toBeNull();

    const empty = await unit(w, "LA", owner);
    expect(await changeKeeper(w, empty, null)).toBe("ok");
    expect(await claimUnit(w, F, empty)).toBe("ok");
    expect(await inCharge(w, conversation)).toEqual(["F unit", "LA unit", "X assigned"]);

    const third = await give(w, "TL", conversation, null, second.assignment!);
    expect(await reads(w, "X", conversation)).toBe(false);
    expect(await lines(w, conversation)).toEqual([
      { by: await nameOf(w, "TL"), to: await nameOf(w, F) },
      { by: await nameOf(w, "CA"), to: await nameOf(w, "X") },
      { by: await nameOf(w, "TL"), to: null },
    ]);
    // Nobody to take it back from: no line, the same version.
    expect(await give(w, "TL", conversation, null, third.assignment!)).toEqual(third);
    expect(await lines(w, conversation)).toHaveLength(3);
  });

  it("does not make the owner wait less, nor move the conversation up", async () => {
    const w = await make("cho");
    const { conversation } = await talk(w);
    const of = () =>
      one(
        w,
        "select status, last_in_seq, last_delivered_seq, last_entry_at from conversations where id = $1",
        [conversation],
      );
    const before = await of();
    await give(w, "TL", conversation, "X", null);
    expect(await of()).toEqual(before);
  });
});

describe("cung luc", () => {
  it("two people give one conversation at once, twenty times: one line, and the other reads whom it went to", async () => {
    const w = await make("cung_luc");
    const { conversation } = await talk(w);
    let version: string | null = null;
    for (let i = 0; i < 20; i++) {
      const both: Given[] = await Promise.all([
        give(w, "TL", conversation, "LA", version),
        give(w, "CA", conversation, "X", version),
      ]);
      const won = both.findIndex((r) => r.assignment);
      expect(
        both.filter((r) => r.assignment),
        "second assignment overwrote the first",
      ).toHaveLength(1);
      expect(both[1 - won]).toEqual({
        why: "changed",
        by: await nameOf(w, won === 0 ? "TL" : "CA"),
        to: await nameOf(w, won === 0 ? "LA" : "X"),
      });
      version = both[won]!.assignment!;
      expect(await lines(w, conversation)).toHaveLength(i + 1);
    }
  });
});

describe("bam lai", () => {
  it("the same press twice is one line, and nobody else can use its id", async () => {
    const w = await make("bam_lai");
    const { conversation } = await talk(w);
    const other = await stranger(w);
    const request = randomUUID();
    const once = await give(w, "TL", conversation, "X", null, request);
    expect(await give(w, "TL", conversation, "X", null, request)).toEqual(once);
    expect(await lines(w, conversation)).toHaveLength(1);
    expect(await give(w, "CA", conversation, "X", null, request)).toEqual({ why: "not-allowed" });
    expect(await give(w, "TL", other, "X", null, request)).toEqual({ why: "not-allowed" });
    expect(await lines(w, other)).toEqual([]);
  });

  it("undoing an assignment somebody replaced changes nothing and says the name", async () => {
    const w = await make("hoan_tac");
    const { conversation } = await talk(w);
    const mine = await give(w, "TL", conversation, "X", null);
    await give(w, "CA", conversation, "LA", mine.assignment!);
    expect(await give(w, "TL", conversation, null, mine.assignment!)).toEqual({
      why: "changed",
      by: await nameOf(w, "CA"),
      to: await nameOf(w, "LA"),
    });
    expect(await lines(w, conversation)).toHaveLength(2);
  });
});

describe("ai giao cho ai", () => {
  it("only a team lead or a company admin gives, and only within the brokerage", async () => {
    const w = await make("ai_giao");
    const { conversation } = await talk(w);
    for (const who of ["LA", "BA", "X"] as const) {
      expect(await give(w, who, conversation, "X", null), who).toEqual({ why: "not-allowed" });
      await expect(ask(w, who, "select * from app.conversation_assignees()")).rejects.toMatchObject(
        {
          code: "42501",
        },
      );
    }
    const foreign = await one<{ id: string }>(
      w,
      `with k as (insert into messaging_channels (company_id) values ($1) returning id)
       insert into conversations (company_id, channel_id, account, zalo_user) select $1, k.id, 'x', 'u-b' from k returning id`,
      [w.B],
    );
    expect(await give(w, "TL", foreign.id, "X", null)).toEqual({ why: "not-found" });
    expect(await here(w, "TL", foreign.id)).toBeNull();
    expect(await rows(w, "select 1 from conversation_viewers")).toEqual([]);
    expect(await lines(w, conversation)).toEqual([]);
    // The API role has no other way to the columns or the line.
    await expect(
      ask(w, "TL", "update conversations set assigned_to = $1", [w.id.X]),
    ).rejects.toMatchObject({ code: "42501" });
    await expect(ask(w, "TL", "select * from conversation_viewers")).rejects.toMatchObject({
      code: "42501",
    });
  });

  it("to somebody who works here as a list agent or a team lead; to nobody else", async () => {
    const w = await make("cho_nguoi");
    const F = await invite(w, "F", "ListAgent");
    const { conversation } = await talk(w);
    // At the other brokerage Y could be given a conversation: only the brokerage keeps them off this list.
    const lead = await w.db.owner.query(
      "update company_members set roles = array_append(roles, 'TeamLead') where user_id = $1 and company_id = $2",
      [w.id.Y, w.B],
    );
    expect(lead.rowCount).toBe(1);
    const { rows: list } = await as(w, "TL", (c) =>
      c.query("select user_id from app.conversation_assignees()"),
    );
    const ids = (list as { user_id: string }[]).map((r) => r.user_id);
    expect([...ids].sort(), "assignee of another company").toEqual(
      [w.id.LA, w.id.X, w.id.TL, w.id[F]].sort(),
    );

    expect(await lock(w, F)).toBe("ok");
    // BA and CA hold no role that looks after owners, Y is a team lead of another brokerage.
    for (const to of [F, "BA", "CA", "Y"] as Person[])
      expect(await give(w, "TL", conversation, to, null), to).toEqual({ why: "not-a-member" });
    expect(await removeMember(w, F)).toBe("ok");
    expect(await give(w, "TL", conversation, F, null)).toEqual({ why: "not-a-member" });
    expect(await lines(w, conversation)).toEqual([]);
    expect(await give(w, "TL", conversation, "TL", null)).toEqual({
      assignment: expect.any(String),
    });
  });

  it("a team lead locked a moment before gives nothing", async () => {
    const w = await make("vua_khoa");
    const G = await invite(w, "G", "TeamLead");
    const { conversation } = await talk(w);
    expect(await lock(w, G)).toBe("ok");
    const answer = await give(w, G, conversation, "X", null).catch(
      (err: { code: string }) => err.code,
    );
    expect([{ why: "not-allowed" }, "42501"]).toContainEqual(answer);
    expect(await lines(w, conversation)).toEqual([]);
  });
});

describe("ten va can", () => {
  it("whoever was given it reads the name and every unit, the keeper their own, an outsider nothing", async () => {
    const w = await make("ten_can");
    const F = await invite(w, "F", "ListAgent");
    const { conversation, listing, owner } = await talk(w);
    const second = await unit(w, "X", owner);
    const sold = await unit(w, "X", owner);
    await w.db.owner.query(
      "update listing_owners set removed_at = now(), removed_by = $2 where listing_id = $1",
      [sold, w.id.TL],
    );
    const nobody = await stranger(w);
    const both = [listing, second].sort();

    expect(await people(w, F)).toEqual([]);
    expect(await beside(w, F)).toEqual([]);
    expect(await beside(w, "LA")).toEqual([listing]);
    expect(await beside(w, "X")).toEqual([second]);
    for (const who of ["TL", "CA"] as const) expect(await beside(w, who), who).toEqual(both);
    expect(await people(w, "BA")).toEqual([]);
    expect(await beside(w, "BA")).toEqual([]);

    await give(w, "TL", conversation, F, null);
    expect(await beside(w, F)).toEqual(both);
    const { full_name } = await one<{ full_name: string }>(
      w,
      "select full_name from contacts where id = $1",
      [owner],
    );
    const [mine, ...rest] = await people(w, F);
    expect(rest).toEqual([]);
    expect(mine).toMatchObject({ conversation_id: conversation, name: full_name, known: true });
    expect(mine!.in_charge.map((p) => [p.userId, p.how]).sort()).toEqual(
      [
        [w.id.LA, "unit"],
        [w.id.X, "unit"],
        [w.id[F], "assigned"],
      ].sort(),
    );
    // The company admin reads no contact at all (viewContacts), and still sees whom each conversation is with.
    const admin = await as(w, "CA", (c) =>
      c.query("select id from contacts where id = $1", [owner]),
    );
    expect(admin.rowCount).toBe(0);
    expect((await people(w, "CA"))[0]).toMatchObject({ name: full_name });

    const all = await people(w, "TL");
    expect(all.find((t) => t.conversation_id === nobody)).toEqual({
      conversation_id: nobody,
      name: null,
      known: false,
      in_charge: [],
    });
    const saved = await contact(w, ["0900000077"]);
    await w.db.owner.query("update conversations set saved_contact = $2 where id = $1", [
      nobody,
      saved,
    ]);
    const after = (await people(w, "TL")).find((t) => t.conversation_id === nobody)!;
    expect(after).toMatchObject({ known: false, name: expect.stringContaining("[") });
  });
});

describe("sang lien he khac", () => {
  // The way ZL-4 has it (migration 073): the old contact was removed, and a lookup from the contact that now carries the number
  // finds the same Zalo person. The rule stands on the row, so what writes it does not matter here.
  const move = (w: World, conversation: string, to: string) =>
    w.db.owner.query("update conversations set contact_id = $2 where id = $1", [conversation, to]);
  const screen = async (w: World, who: Person) =>
    (await people(w, who)).map((t) => t.conversation_id);

  it("whoever it was given to for the old contact reads nothing of the new one, and one line says why", async () => {
    const w = await make("sang_lien_he");
    const F = await invite(w, "F", "ListAgent");
    const { conversation, owner } = await talk(w);
    const { assignment } = await give(w, "TL", conversation, F, null);
    await here(w, F, conversation);
    expect(await reads(w, F, conversation)).toBe(true);
    await removeContact(w, owner);
    const next = await contact(w, ["0900000088"]);
    await unit(w, "X", next);
    await move(w, conversation, next);

    expect(await reads(w, F, conversation)).toBe(false);
    expect(await screen(w, F)).toEqual([]);
    expect(await here(w, F, conversation)).toBeNull();
    // The line that says so is read by those who read the conversation now, and by nobody else.
    const told = async (who: Person) =>
      (
        await as(w, who, (c) =>
          c.query(
            "select 1 from conversation_entries where author_name is null and kind = 'assign'",
          ),
        )
      ).rowCount;
    for (const [who, count] of [
      [F, 0],
      ["LA", 0],
      ["X", 1],
      ["TL", 1],
    ] as const)
      expect(await told(who), who).toBe(count);
    expect(await reads(w, "LA", conversation)).toBe(false);
    expect(await inCharge(w, conversation)).toEqual(["X unit"]);
    const f = await nameOf(w, F);
    expect(await lines(w, conversation)).toEqual([
      { by: await nameOf(w, "TL"), to: f },
      { by: null, to: f },
    ]);
    // What the team lead still has on the screen is not the last one any more, so undoing it changes nothing.
    expect(await give(w, "TL", conversation, null, assignment!)).toEqual({
      why: "changed",
      by: null,
      to: null,
    });
    // Given again, for the new contact this time.
    const { v } = await one<{ v: string }>(
      w,
      "select assignment as v from conversations where id = $1",
      [conversation],
    );
    expect(await give(w, "TL", conversation, F, v)).toEqual({ assignment: expect.any(String) });
    expect(await reads(w, F, conversation)).toBe(true);

    // The measure sees it: a rule that takes every move for a merge leaves the conversation open to them.
    await without(
      w,
      "app.end_assignment_on_move()",
      "if not exists (",
      "if false and not exists (",
    );
    const third = await contact(w, ["0900000089"]);
    await move(w, conversation, third);
    expect(await reads(w, F, conversation)).toBe(true);
  });

  it("nobody keeps a unit of the new contact: the conversation waits unassigned", async () => {
    const w = await make("sang_khong_ai");
    const F = await invite(w, "F", "ListAgent");
    const { conversation, owner } = await talk(w);
    await give(w, "TL", conversation, F, null);
    await removeContact(w, owner);
    await move(w, conversation, await contact(w, ["0900000088"]));
    expect(await inCharge(w, conversation)).toEqual([]);
    expect(await reads(w, "TL", conversation)).toBe(true);
    for (const who of [F, "LA", "X"] as const)
      expect(await reads(w, who, conversation), who).toBe(false);
  });

  it("two contacts merged are one person: the assignment stays, and no line is added", async () => {
    const w = await make("gop_giu_giao");
    const F = await invite(w, "F", "ListAgent");
    const { conversation, owner } = await talk(w);
    await give(w, "TL", conversation, F, null);
    const kept = await contact(w, ["0900000088"]);
    await as(w, "TL", (c) =>
      c.query(
        `update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3, version = version + 1
          where id = $1`,
        [owner, kept, w.id.TL],
      ),
    );
    const { at } = await one<{ at: string }>(
      w,
      "select contact_id as at from conversations where id = $1",
      [conversation],
    );
    expect(at).toBe(kept);
    expect(await reads(w, F, conversation)).toBe(true);
    expect(await lines(w, conversation)).toHaveLength(1);
  });
});

describe("cung mo", () => {
  it("names the others and never oneself, for 45 seconds, one row each, gone on leaving", async () => {
    const w = await make("cung_mo");
    const { conversation } = await talk(w);
    const [TL, LA] = [await nameOf(w, "TL"), await nameOf(w, "LA")];
    expect(await here(w, "TL", conversation)).toEqual([]);
    expect(await here(w, "LA", conversation)).toEqual([TL]);
    expect(await here(w, "TL", conversation)).toEqual([LA]);
    for (let i = 0; i < 10; i++) await here(w, "TL", conversation);
    const count = async () => (await rows(w, "select 1 from conversation_viewers")).length;
    expect(await count()).toBe(2);

    await age(w, 44);
    expect(await here(w, "TL", conversation)).toEqual([LA]);
    await age(w, 2);
    expect(await here(w, "TL", conversation), "ghost viewer").toEqual([]);
    expect(await count()).toBe(1);

    await here(w, "LA", conversation);
    expect(await here(w, "LA", conversation, true)).toEqual([]);
    expect(await here(w, "TL", conversation)).toEqual([]);
  });

  it("somebody who may not read the conversation gets no name and leaves no row", async () => {
    const w = await make("khong_doc");
    const { conversation } = await talk(w);
    await here(w, "TL", conversation);
    for (const who of ["X", "BA"] as const)
      expect(await here(w, who, conversation), `a name given to ${who}`).toBeNull();
    expect(await here(w, "TL", randomUUID())).toBeNull();
    expect(await rows(w, "select user_id from conversation_viewers")).toEqual([
      { user_id: w.id.TL },
    ]);
  });

  it("whoever may no longer read it is not named, from the next time somebody asks", async () => {
    const w = await make("mat_quyen");
    const { owner, conversation } = await talk(w);
    const { id } = await one<{ id: string }>(
      w,
      "select listing_id as id from listing_owners where contact_id = $1",
      [owner],
    );
    const given = await invite(w, "given", "ListAgent");
    const keeper = await invite(w, "keeper", "ListAgent");
    const admin = await invite(w, "admin", "CompanyAdmin");
    await changeKeeper(w, id, keeper);
    const { assignment } = await give(w, "TL", conversation, given, null);
    for (const who of [given, keeper, admin]) await here(w, who, conversation);
    const names: string[] = [];
    for (const who of [admin, given, keeper]) names.push(await nameOf(w, who));
    expect(new Set(names).size, "two of them have one name").toBe(3);
    const [ofAdmin, , ofKeeper] = names;
    expect((await here(w, "TL", conversation))!.sort()).toEqual([...names].sort());

    // Whoever is given it reads it as well without the unit, and the keeper by another unit of the same owner.
    const second = await unit(w, keeper, owner);
    await changeKeeper(w, id, "X");
    expect((await here(w, "TL", conversation))!.sort(), "not named, and still reads it").toEqual(
      [...names].sort(),
    );

    // Each loses the right right after they said they were here, and says nothing any more.
    await give(w, "TL", conversation, null, assignment!);
    expect(
      (await here(w, "TL", conversation))!.sort(),
      "named after the conversation was taken back",
    ).toEqual([ofAdmin, ofKeeper].sort());
    await changeKeeper(w, second, "X");
    expect(await here(w, "TL", conversation), "named after the unit went to somebody else").toEqual(
      [ofAdmin],
    );
    await setRoles(w, admin, "BuyerAgent");
    expect(await here(w, "TL", conversation), "named without the role").toEqual([]);
  });
});
