// Row ZL-3 (hop-thu-giao-va-quyen), migration 076: a person is erased while their conversation is on its way to another contact. Whoever
// is erased is marked before the conversation moved, and followed after it: nobody was told that their messages are at the other contact.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type World } from "./bang-quyen-world";
import { age, ask, changeContact, DAY, removeContact, stranger } from "./giao-world";
import {
  ABLE,
  as,
  carryOut,
  contact,
  inbox,
  look,
  lookUp,
  mergeContacts,
  nobody,
  one,
  poll,
  rows,
  saw,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const OWNER = "0900000001";
const OTHER = "0900000002";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`xoa_dua_${suffix}`);
  worlds.push(w);
  return w;
}
async function find(w: World, contactId: string, phone: string, user: string | null) {
  await poll(w);
  const { taskId, why } = await lookUp(w, "TL", phone, { contactId });
  expect(why).toBeUndefined();
  await carryOut(w, taskId, user ? saw(user, "none") : nobody);
}
const save = (w: World, talk: string, phone: string, contactId: string) =>
  ask(w, "TL", "select app.messaging_claim($1, $2, $3)", [talk, phone, contactId]);
async function confirm(w: World, talk: string) {
  const { r } = await ask<{ r: { number: string } }>(
    w,
    "TL",
    "select app.messaging_call_card($1) as r",
    [talk],
  );
  const done = await ask<{ r: unknown }>(w, "TL", "select app.messaging_confirm($1, $2, $3) as r", [
    talk,
    r.number,
    randomUUID(),
  ]);
  expect(done.r).toEqual({ confirmed: true });
}

/** An owner whose number is in the book since ten days, and a stranger who wrote yesterday. */
async function scene(suffix: string) {
  const w = await make(suffix);
  const A = await contact(w, [OWNER]);
  await unit(w, "LA", A);
  await w.db.owner.query("alter table listing_owners disable trigger user");
  await w.db.owner.query("update listing_owners set side = contact_id");
  await w.db.owner.query("alter table listing_owners enable trigger user");
  const M = await contact(w, [OTHER]);
  await age(w, 10 * DAY);
  const talk = await stranger(w, "x");
  return { w, A, M, talk };
}
type Scene = Awaited<ReturnType<typeof scene>>;

/**
 * The team lead erases `id` as the door does, mark first; `meanwhile` runs before the transaction ends. Says «ok», or the code it went
 * back with: the check runs as the transaction is committed.
 */
const erase = (w: World, id: string, meanwhile: () => Promise<void> = async () => {}) =>
  as(w, "TL", async (c) => {
    await c.query("select app.mark_same_number_for_erase($1, null, current_date - 1)", [id]);
    const done = await c.query(
      "select code from app.erase_contact($1, (select version from contacts where id = $1), current_date - 1)",
      [id],
    );
    expect(done.rows).toEqual([{ code: "ok" }]);
    await meanwhile();
  }).then(
    () => "ok",
    (error: { code?: string }) => error.code ?? "no code",
  );
const erased = async (w: World, id: string) =>
  (
    await one<{ gone: boolean }>(
      w,
      "select erased_at is not null as gone from contacts where id = $1",
      [id],
    )
  ).gone;
/** Whoever has the conversation now, and whether they are due: by a mark of their own or of one merged into them, as `dueOf` reads it. */
const holder = (w: World, talk: string) =>
  rows<{ contact: string; due: boolean }>(
    w,
    `select c.id as contact, exists (
              with recursive up (id) as (
                select c.id union select m.id from contacts m join up on m.merged_into = up.id)
              select from contacts d join up on up.id = d.id where d.erase_due_on is not null) as due
       from conversations v join contacts c on c.id = coalesce(v.contact_id, v.saved_contact) where v.id = $1`,
    [talk],
  );
const UNTOLD = "the messages of an erased person stay at another contact, and nobody is told";

type Move = { before: (s: Scene) => Promise<void>; move: (s: Scene) => Promise<void> };
const MOVES: Record<string, Move> = {
  "a call says they are the owner": {
    before: async ({ w, A, M }) => {
      await find(w, M, OTHER, "x");
      await find(w, A, OWNER, "x");
    },
    move: ({ w, talk }) => confirm(w, talk),
  },
  "somebody saved as the erased contact is found to be the owner": {
    before: ({ w, M, talk }) => save(w, talk, OTHER, M).then(() => undefined),
    move: ({ w, A }) => find(w, A, OWNER, "x"),
  },
  "the contact was removed first, and the owner is looked up (migration 073)": {
    before: async ({ w, M }) => {
      await find(w, M, OTHER, "x");
      await removeContact(w, M);
    },
    move: ({ w, A }) => find(w, A, OWNER, "x"),
  },
};

describe("xoa dua voi chuyen cuoc", () => {
  it.each(Object.entries(MOVES))("%s", async (name, { before, move }) => {
    const s = await scene(`${Object.keys(MOVES).indexOf(name)}`);
    await before(s);
    // The mark was made while the conversation was still theirs: the whole erase goes back, and nothing of it stays.
    expect(await erase(s.w, s.M, () => move(s)), UNTOLD).toBe("40001");
    expect(await erased(s.w, s.M), "half an erase").toBe(false);
    expect(await holder(s.w, s.talk)).toEqual([{ contact: s.A, due: false }]);
    // Pressed again, it sees where the conversation is.
    expect(await erase(s.w, s.M)).toBe("ok");
    expect(await erased(s.w, s.M)).toBe(true);
    expect(await holder(s.w, s.talk), UNTOLD).toEqual([{ contact: s.A, due: true }]);
  });

  it("nothing moved meanwhile: erased at the first press", async () => {
    const s = await scene("yen");
    await save(s.w, s.talk, OTHER, s.M);
    expect(await erase(s.w, s.M)).toBe("ok");
    expect(await rows(s.w, "select 1 from conversations")).toEqual([]);
  });

  // Somebody unknown was saved as M, and M was merged into A: their messages are at A by the saving alone.
  it("saved, the contact merged, and then erased: whoever has the messages now is told, at the first press", async () => {
    const { w, A, M, talk } = await scene("luu_gop");
    await save(w, talk, OTHER, M);
    await mergeContacts(w, M, A);
    expect(await holder(w, talk)).toEqual([{ contact: A, due: false }]);
    expect(await erase(w, M), "the erase can never be done").toBe("ok");
    expect(await holder(w, talk), UNTOLD).toEqual([{ contact: A, due: true }]);
  });

  it("merged three times over, and the one that is kept erased: nothing stays, and nothing is stuck", async () => {
    const { w, A, M, talk } = await scene("ba_tang");
    const [low, mid] = [await contact(w, ["0900000004"]), await contact(w, ["0900000005"])];
    await save(w, talk, "0900000004", low);
    for (const [from, into] of [
      [low, mid],
      [mid, M],
      [M, A],
    ] as const)
      await mergeContacts(w, from, into);
    await w.db.owner.query("update listing_owners set removed_at = now(), removed_by = $1", [
      w.id.TL,
    ]);
    expect(await erase(w, A), "the erase can never be done").toBe("ok");
    expect(await rows(w, "select 1 from conversations")).toEqual([]);
  });

  // The owner of a unit has somebody already; the number shows the stranger who was saved as M. What the app said of them is at the owner.
  it("somebody saved is erased: what a lookup kept of them at another owner goes too", async () => {
    const { w, A, M, talk } = await scene("so_khac");
    await save(w, talk, OTHER, M);
    await find(w, A, OWNER, "chu-nha");
    await changeContact(w, A, "phones = $2", `${OWNER}, 0900000004`);
    await poll(w, ABLE);
    await look(w, "LA", A, "0900000004", saw("x", "none"));
    const kept = () => rows(w, "select result from messaging_relations where contact_id = $1", [A]);
    expect(await kept()).toEqual([{ result: "attached" }]);
    expect(await erase(w, M)).toBe("ok");
    expect(await rows(w, "select 1 from conversations where id = $1", [talk])).toEqual([]);
    expect(await kept(), "what the app said of an erased person stays at an owner").toEqual([]);
  });

  // The erase holds the person and then asks for the account; a merge holds the two contacts and then asks for the account.
  it.each(["the merge is first", "the erase is first", "both at once"])(
    "whoever has the conversation is merged into another contact, %s: neither waits for the other for ever",
    async (order) => {
      const s = await scene(`gop_${order.split(" ")[1]}`);
      const { w, A, M, talk } = s;
      await save(w, talk, OTHER, M);
      await find(w, A, OWNER, "x");
      const C = await contact(w, ["0900000003"]);
      const merge = (hold: () => Promise<void> = async () => {}) =>
        as(w, "TL", async (c) => {
          await c.query(
            `update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3, version = version + 1
              where id = $1`,
            [A, C, w.id.TL],
          );
          await hold();
        }).then(
          () => "ok",
          (error: { code?: string }) => error.code ?? "no code",
        );
      const waits = () =>
        vi.waitFor(
          async () =>
            expect(
              await rows(
                w,
                "select 1 from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'",
              ),
              "nobody waits",
            ).not.toEqual([]),
          { timeout: 5_000, interval: 50 },
        );

      let first: Promise<string>;
      let merged: string;
      if (order === "the merge is first") {
        let start = () => {};
        const held = new Promise<void>((resolve) => (start = resolve));
        first = held.then(() => erase(w, M));
        merged = await merge(async () => {
          start();
          await waits();
        });
      } else if (order === "the erase is first") {
        let other: Promise<string> = Promise.resolve("");
        first = erase(w, M, async () => {
          other = merge();
          await waits();
        });
        await first;
        merged = await other;
      } else
        [first, merged] = await Promise.all([Promise.resolve(erase(w, M)), merge()]).then(
          ([e, m]) => [Promise.resolve(e), m] as const,
        );
      const said = await first;
      expect([said, merged], "each waited for the other").not.toContain("40P01");
      expect(merged).toBe("ok");
      expect(["ok", "40001"]).toContain(said);
      if (said !== "ok") expect(await erase(w, M)).toBe("ok");
      expect(await holder(w, talk), UNTOLD).toEqual([{ contact: C, due: true }]);
    },
  );
});
