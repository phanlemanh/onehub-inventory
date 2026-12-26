// Row ZL-3 (hop-thu-giao-va-quyen, E5): people and units change hands while somebody has pressed send, each through the function of the
// product. The tables are written out before the code: who has the conversation after each way, with and without an assignment.
//   «moi duong doi nguoi»  — twelve ways a unit or a person changes; every message stays, and only who is still in charge sends.
//   «gop hai lien he»  — two owners given to two people become one: the turn that still counts wins, and of those the later one.
//   «nguoi dieu phoi»      — a team lead or a company admin who is locked, removed or loses the role reads, sends and gives nothing more.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  ask,
  assign,
  changeKeeper,
  inCharge,
  invite,
  lock,
  removeMember,
  setRoles,
  unlockMember,
} from "./giao-world";
import { as, inbox, mergeContacts, one, poll, rows, send, talk, unit } from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`mat_nguoi_${suffix}`);
  worlds.push(w);
  return w;
}

const reads = async (w: World, who: Person) =>
  (await as(w, who, (c) => c.query("select id from conversations"))).rows.length;
const received = (w: World) =>
  rows(w, "select id, text from conversation_entries where kind = 'in' order by seq");
/** What became of a message that waited, once the service asks to send it. One goes at a time, so it is sent before the next asks. */
async function ends(w: World, taskId: string) {
  const { granted } = await poll(w, { claims: [taskId] });
  const task = await one<{ state: string; why: string | null }>(
    w,
    "select state, why from messaging_tasks where id = $1",
    [taskId],
  );
  if (granted?.length)
    await poll(w, {
      results: [{ taskId, kind: "send-text", outcome: "done", messageRef: `da-${taskId}` }],
    });
  return { went: (granted ?? []).length, ...task };
}
const LEFT = { went: 0, state: "not-done", why: "not-allowed" };

// D of the design is LA, E is X, and F keeps no unit of this owner.
type Stage = { listing: string; owner: string };
async function handOver(w: World): Promise<string> {
  const { status, handover_id } = await ask<{ status: string; handover_id: string }>(
    w,
    "TL",
    "select * from app.member_hand_over($1, $2, $2)",
    [w.id.LA, w.id.X],
  );
  expect(status).toBe("ok");
  return handover_id;
}
const undo = async (w: World, id: string) =>
  (await ask<{ s: string }>(w, "TL", "select status as s from app.member_hand_over_undo($1)", [id]))
    .s;
const F = "F" as Person;

/** Who has it by a unit afterwards, and whether an assignment to F still counts. */
const WAYS: Record<string, [(w: World, s: Stage) => Promise<unknown>, Person[], boolean]> = {
  "the unit gets another keeper": [(w, s) => changeKeeper(w, s.listing, "X"), ["X"], true],
  "the unit is left without a keeper": [(w, s) => changeKeeper(w, s.listing, null), [], true],
  "one of two units gets another keeper": [
    async (w, s) => {
      const second = await unit(w, "LA", s.owner);
      return changeKeeper(w, second, "X");
    },
    ["LA", "X"],
    true,
  ],
  "the keeper is locked": [(w) => lock(w, "LA"), [], true],
  "the keeper loses the role with the unit in their name": [
    (w) => setRoles(w, "LA", "BuyerAgent"),
    [],
    true,
  ],
  "the keeper is handed over": [
    async (w) => {
      await lock(w, "LA");
      await handOver(w);
    },
    ["X"],
    true,
  ],
  "the handover is undone": [
    async (w) => {
      await lock(w, "LA");
      const id = await handOver(w);
      await unlockMember(w, "LA");
      expect(await undo(w, id)).toBe("ok");
    },
    ["LA"],
    true,
  ],
  "the handover is undone while the keeper is still locked": [
    async (w) => {
      await lock(w, "LA");
      expect(await undo(w, await handOver(w))).toBe("ok");
    },
    [],
    true,
  ],
  "F is locked": [(w) => lock(w, F), ["LA"], false],
  "F is locked and unlocked": [
    async (w) => {
      await lock(w, F);
      return unlockMember(w, F);
    },
    ["LA"],
    true,
  ],
  "F is removed": [
    async (w) => {
      await lock(w, F);
      return removeMember(w, F);
    },
    ["LA"],
    false,
  ],
  "F loses the role": [(w) => setRoles(w, F, "BuyerAgent"), ["LA"], false],
};

describe("moi duong doi nguoi", () => {
  it.each(
    Object.entries(WAYS).flatMap(([name, way]) =>
      (["given to F", "given to nobody"] as const).map((how) => [name, how, way] as const),
    ),
  )("%s, %s", async (name, how, [move, keepers, counts]) => {
    const w = await make(`${Object.keys(WAYS).indexOf(name)}_${how === "given to F" ? 1 : 0}`);
    await invite(w, F, "ListAgent");
    const { conversation, listing, owner } = await talk(w);
    const given = how === "given to F";
    if (given) await assign(w, conversation, F);
    const before = await received(w);
    // Everybody who has it presses send just before.
    const waiting: [Person, string][] = [];
    for (const who of given ? (["LA", F] as const) : (["LA"] as const))
      waiting.push([who, (await send(w, who, conversation, `của ${who}`)).taskId]);

    const said = await move(w, { listing, owner });
    if (said !== undefined) expect(said).toBe("ok");

    const has = [...keepers, ...(given && counts ? [F] : [])];
    expect(
      await inCharge(w, conversation),
      given ? "assignment ended by a transfer" : "conversation in no place",
    ).toEqual([...(given && counts ? ["F assigned"] : []), ...keepers.map((who) => `${who} unit`)]);
    for (const who of ["LA", "X", F] as const)
      expect(await reads(w, who), `${who} after: ${name}`).toBe(has.includes(who) ? 1 : 0);
    expect(await received(w), "a message of theirs was lost").toEqual(before);
    for (const [who, taskId] of waiting) {
      const end = await ends(w, taskId);
      if (has.includes(who)) expect(end, `${who} still has it`).toMatchObject({ went: 1 });
      else expect(end, `${who}: message left after the right was gone`).toEqual(LEFT);
    }
    // And whoever was writing when it happened presses send only now.
    for (const who of ["LA", "X", F] as const) {
      const now = await send(w, who, conversation, `viết dở của ${who}`).catch(
        (error: { code?: string }): { taskId?: string; why?: string } => ({ why: error.code }),
      );
      if (has.includes(who))
        expect(await ends(w, now.taskId!), `${who} still has it`).toMatchObject({ went: 1 });
      else {
        expect(now.taskId, `${who}: sends after: ${name}`).toBeUndefined();
        expect(["not-allowed", "42501"], `${who} after: ${name}`).toContain(now.why);
      }
    }
  });

  it("the ways are the twelve of the contract", () => {
    expect(Object.keys(WAYS)).toHaveLength(12);
  });

  it("taken back while whoever it was given to is locked, or has lost the role: they come back and have nothing", async () => {
    const GONE: Record<string, [(w: World) => Promise<string>, (w: World) => Promise<string>]> = {
      locked: [(w) => lock(w, F), (w) => unlockMember(w, F)],
      "no role for it": [(w) => setRoles(w, F, "BuyerAgent"), (w) => setRoles(w, F, "ListAgent")],
    };
    for (const [name, [goes, returns]] of Object.entries(GONE)) {
      const w = await make(`bo_giao_${Object.keys(GONE).indexOf(name)}`);
      const { conversation } = await talk(w);
      await invite(w, F, "ListAgent");
      const seen = await assign(w, conversation, F);
      expect(await goes(w), name).toBe("ok");
      const { r } = await ask<{ r: { assignment: string } }>(
        w,
        "TL",
        "select app.messaging_assign($1, null, $2, $3) as r",
        [conversation, seen, randomUUID()],
      );
      expect(r, name).toEqual({ assignment: expect.any(String) });
      expect(r.assignment, `${name}: nothing was written`).not.toBe(seen);
      expect(await returns(w), name).toBe("ok");
      expect(await reads(w, F), `${name}: has it again though it was taken back`).toBe(0);
      expect(await inCharge(w, conversation), name).toEqual(["LA unit"]);
    }
  });

  it("a team lead it was given to loses the role: the same as a list agent", async () => {
    const w = await make("truong_nhom");
    const { conversation } = await talk(w);
    await invite(w, F, "TeamLead");
    await assign(w, conversation, F);
    const { taskId } = await send(w, F, conversation, "chờ gửi");
    expect(await inCharge(w, conversation)).toEqual(["F assigned", "LA unit"]);
    const before = await received(w);
    expect(await setRoles(w, F, "BuyerAgent")).toBe("ok");
    expect(await inCharge(w, conversation)).toEqual(["LA unit"]);
    expect(await reads(w, F)).toBe(0);
    expect(await ends(w, taskId)).toEqual(LEFT);
    expect(await send(w, F, conversation, "bấm sau"), "sent after the role was gone").toEqual({
      why: "not-allowed",
    });
    expect(await received(w), "a message was lost with the role").toEqual(before);
  });
});

describe("gop hai lien he", () => {
  const removed = async (w: World, who: Person) => {
    await lock(w, who);
    return removeMember(w, who);
  };
  /** E's turn is the earlier one, F's the later. Who has both conversations after the merge, whichever contact is kept. */
  const MERGED: Record<string, [(w: World) => Promise<unknown>, string[], string]> = {
    "both work here": [async () => "ok", ["F assigned"], "the earlier turn won"],
    "E works, F was removed": [(w) => removed(w, F), ["E assigned"], ""],
    "E works, F is locked": [(w) => lock(w, F), ["E assigned"], ""],
    "E works, F lost the role": [(w) => setRoles(w, F, "BuyerAgent"), ["E assigned"], ""],
    "E works, F was removed and invited again": [
      async (w) => {
        await removed(w, F);
        return (await invite(w, F, "ListAgent")) && "ok";
      },
      ["E assigned"],
      "",
    ],
    "E was removed, F works": [(w) => removed(w, "E" as Person), ["F assigned"], ""],
    "both were removed": [
      async (w) => (await removed(w, "E" as Person)) && removed(w, F),
      [],
      "given to nobody who works here",
    ],
  };
  it.each(
    Object.keys(MERGED).flatMap((name) =>
      (["E's", "F's"] as const).map((kept) => [name, kept] as const),
    ),
  )("gop hai lien he: %s, %s contact is kept", async (name, kept) => {
    const [happens, has, say] = MERGED[name]!;
    const w = await make(`gop_${Object.keys(MERGED).indexOf(name)}_${kept[0]!.toLowerCase()}`);
    const E = await invite(w, "E", "ListAgent");
    await invite(w, F, "ListAgent");
    const ofE = await talk(w, "u1", "0900000001");
    const ofF = await talk(w, "u2", "0900000002");
    await assign(w, ofE.conversation, E);
    await assign(w, ofF.conversation, F);
    const before = await received(w);
    expect(await happens(w)).toBe("ok");
    const [from, into] = kept === "E's" ? [ofF.owner, ofE.owner] : [ofE.owner, ofF.owner];
    await mergeContacts(w, from, into);
    for (const { conversation } of [ofE, ofF])
      expect(
        await inCharge(w, conversation),
        say || "the one who works here lost it to one who does not",
      ).toEqual([...has, "LA unit"]);
    expect(await received(w), "a merge lost a message").toEqual(before);
  });

  // Whether a turn still counts is told only to somebody who reads the conversation, so whoever merges has to read both.
  it("gop hai lien he: whoever does not read both conversations cannot merge them, and the team lead reads both", async () => {
    const w = await make("gop_ai");
    const E = await invite(w, "E", "ListAgent");
    await invite(w, F, "ListAgent");
    const D = await invite(w, "D", "BuyerAgent");
    const ofE = await talk(w, "u1", "0900000001");
    const ofF = await talk(w, "u2", "0900000002");
    await assign(w, ofE.conversation, E);
    await assign(w, ofF.conversation, F);
    for (const who of [E, F, D, "X", "CA"] as Person[]) {
      const merged = await mergeContacts(w, ofF.owner, ofE.owner, who).then(
        ({ rowCount }) => rowCount,
        (error: { code?: string }) => error.code,
      );
      expect([0, "42501"], `${who} merged two contacts`).toContain(merged);
    }
    expect(await inCharge(w, ofE.conversation)).toEqual(["E assigned", "LA unit"]);
    expect(await inCharge(w, ofF.conversation)).toEqual(["F assigned", "LA unit"]);
    expect(await reads(w, "TL"), "the one who may merge does not read both").toBe(2);
  });

  it("gop hai lien he: both were removed and one comes back, and still has nothing", async () => {
    const w = await make("gop_moi_lai");
    const E = await invite(w, "E", "ListAgent");
    await invite(w, F, "ListAgent");
    const ofE = await talk(w, "u1", "0900000001");
    const ofF = await talk(w, "u2", "0900000002");
    await assign(w, ofE.conversation, E);
    await assign(w, ofF.conversation, F);
    for (const who of [E, F]) expect(await removed(w, who)).toBe("ok");
    await mergeContacts(w, ofF.owner, ofE.owner);
    await invite(w, F, "ListAgent");
    for (const { conversation } of [ofE, ofF])
      expect(await inCharge(w, conversation), "a turn came back with the invitation").toEqual([
        "LA unit",
      ]);
  });
});

describe("nguoi dieu phoi", () => {
  const OUT: Record<string, (w: World, who: Person) => Promise<string>> = {
    locked: (w, who) => lock(w, who),
    removed: async (w, who) => {
      await lock(w, who);
      return removeMember(w, who);
    },
    "without the role": (w, who) => setRoles(w, who, "BuyerAgent"),
  };
  it.each(
    (["TeamLead", "CompanyAdmin"] as const).flatMap((role) =>
      Object.keys(OUT).map((how) => [role, how] as const),
    ),
  )("a %s who is %s reads, sends and gives nothing more", async (role, how) => {
    const w = await make(`${role === "TeamLead" ? "g" : "q"}_${Object.keys(OUT).indexOf(how)}`);
    const { conversation } = await talk(w);
    const G = await invite(w, "G", role);
    // The call that comes back with what was seen before: nobody had it then, and nobody was given it since.
    const give = () =>
      ask<{ r: { why?: string; assignment?: string } }>(
        w,
        G,
        "select app.messaging_assign($1, $2, null, $3) as r",
        [conversation, w.id.X, randomUUID()],
      );
    expect(await reads(w, G)).toBe(1);
    const { taskId } = await send(w, G, conversation, "chờ gửi");
    expect(taskId).toBeDefined();
    const lines = await rows(w, "select id from conversation_entries order by id");

    expect(await OUT[how]!(w, G)).toBe("ok");

    expect(await reads(w, G), "reads the whole brokerage still").toBe(0);
    expect(await ends(w, taskId), "message left after the right was gone").toEqual(LEFT);
    // Whoever is out of the brokerage has no company any more; whoever only lost the role is told no.
    const refused = (error: { code?: string }) => ({ why: error.code });
    const NO = how === "without the role" ? "not-allowed" : "42501";
    expect(await send(w, G, conversation, "nữa").catch(refused), "sends still").toEqual({
      why: NO,
    });
    expect(await give().then(({ r }) => r, refused), "gives still").toEqual({ why: NO });
    expect(await inCharge(w, conversation)).toEqual(["LA unit"]);
    expect(await rows(w, "select id from conversation_entries order by id")).toEqual(lines);
  });

  it("a team lead who is a list agent too, and stays only that, keeps what is theirs by a unit or an assignment", async () => {
    const w = await make("hai_vai");
    const G = await invite(w, "G", "TeamLead", "ListAgent");
    const [byUnit, given, theirs] = [
      await talk(w, "u1", "0900000001"),
      await talk(w, "u2", "0900000002"),
      await talk(w, "u3", "0900000003"),
    ];
    await changeKeeper(w, byUnit!.listing, G);
    await assign(w, given!.conversation, G);
    expect(await reads(w, G)).toBe(3);
    expect(await setRoles(w, G, "ListAgent")).toBe("ok");
    const left = await as(w, G, (c) => c.query("select id from conversations"));
    expect(
      (left.rows as { id: string }[]).map(({ id }) => id).sort(),
      "lost more than the role",
    ).toEqual([byUnit!.conversation, given!.conversation].sort());
    expect(await send(w, G, given!.conversation, "vẫn gửi")).toHaveProperty("taskId");
    expect(await send(w, G, theirs!.conversation, "không gửi")).toEqual({ why: "not-allowed" });
  });
});
