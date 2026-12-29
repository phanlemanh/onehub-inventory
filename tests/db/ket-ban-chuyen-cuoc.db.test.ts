// Row ZL-4 (so-co-zalo-va-ket-ban, evals E5, E8), migration 073: whose conversation it is when a person on Zalo is found
// again behind another contact. It moves only from a contact removed from the brokerage that owns no unit any more, and only
// because someone looked. LA keeps D's unit, X keeps E's.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { migrate } from "./helpers";
import {
  ABLE,
  as,
  bring,
  connect,
  contact,
  conversationOf,
  DAY,
  disown,
  eraseContact,
  inbox,
  invite,
  linkFound,
  look,
  mergeContacts,
  message,
  nobody,
  one,
  pass,
  phones,
  poll,
  readTask,
  recognise,
  relationOf,
  removeContact,
  rewrite,
  rows,
  saw,
  settle,
  unit,
} from "./hop-thu-world";

const ONE = "0900000001";
const TWO = "0900000002";
const THREE = "0900000003";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

/** D: an owner LA keeps a unit of, recognised as u1 by the first number, with a message and a note. */
async function fill(w: World) {
  const d = await contact(w, [ONE]);
  const listing = await unit(w, "LA", d);
  const conversation = await recognise(w, "LA", d, ONE, "u1");
  await bring(w, await message(w, "u1", "Căn này còn không?"));
  await as(w, "LA", (c) =>
    c.query(
      `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
       select $1, $2, 'note', m.user_id, m.name, 'gọi lại', gen_random_uuid()
         from company_members m where m.company_id = $1 and m.user_id = $3`,
      [w.A, conversation, w.id.LA],
    ),
  );
  await poll(w, ABLE);
  return { w, d, conversation, listing };
}
async function make(suffix: string) {
  const w = await inbox(`ket_ban_chuyen_${suffix}`);
  worlds.push(w);
  return fill(w);
}
/** The team lead removes a unit; the row that names its owner stays, as migration 044 keeps it. */
async function removeUnit(w: World, listing: string): Promise<void> {
  const { version } = await one<{ version: number }>(
    w,
    "select version from listings where id = $1",
    [listing],
  );
  const done = await as(w, "TL", (c) =>
    c.query("select code from app.remove_listing($1, $2)", [listing, version]),
  );
  expect(done.rows).toEqual([{ code: "ok" }]);
}
const entriesOf = (w: World, who: Person) =>
  as(w, who, async (c) => (await c.query("select id from conversation_entries")).rowCount);
/** [what LA reads, what X reads, the contact, whether it is locked] */
const held = async (w: World) => {
  const v = await conversationOf(w, "u1");
  return [
    await entriesOf(w, "LA"),
    await entriesOf(w, "X"),
    v.contact_id,
    v["phone_changed_at"] !== null,
  ];
};

/** E: X saves an owner with this number and looks, or looks first and saves after. Both must end the same. */
const WAYS = {
  "saved first": async (w: World, phone: string) => {
    const e = await contact(w, [phone]);
    await unit(w, "X", e);
    const taskId = await look(w, "X", e, phone, saw("u1", "none"));
    const { why } = (await readTask(w, "X", taskId))!;
    return { e, end: why ?? "linked" };
  },
  "typed first": async (w: World, phone: string) => {
    const taskId = await look(w, "X", undefined, phone, saw("u1", "none"));
    const e = await contact(w, [phone]);
    await unit(w, "X", e);
    return { e, end: await linkFound(w, "X", taskId, e) };
  },
};
/** X looks once more, for the same owner. */
const again = async (w: World, e: string, phone: string) =>
  (await readTask(w, "X", await look(w, "X", e, phone, saw("u1", "none"))))!["why"] ?? "linked";

/** What the red side of E5 asks for (rang/pha.mjs). */
const PULLED = "conversation pulled from its holder";
const LOST = "invitation lost in the move";
const STUCK = "stuck behind a removed contact";

/** The door of invitations, for X, while the person is somebody else's. */
const notInvited = async (w: World) => {
  const { id } = await conversationOf(w, "u1");
  expect(await invite(w, "X", id), PULLED).toEqual({ why: "not-allowed" });
  expect(await rows(w, "select 1 from messaging_tasks where kind = 'ask-friend'")).toEqual([]);
};
/** And once it is X's: the invitation goes to that very person. */
const invitedByX = async (w: World) => {
  const { taskId } = await invite(w, "X", (await conversationOf(w, "u1")).id);
  expect(await one(w, "select zalo_user from messaging_tasks where id = $1", [taskId])).toEqual({
    zalo_user: "u1",
  });
};

describe.each(Object.entries(WAYS))("dang thuoc lien he khac, %s", (name, way) => {
  const tag = name.split(" ")[0]!;

  it("a contact that never had the number: the person stays with D", async () => {
    const { w, d } = await make(`${tag}_chua_tung`);
    const { e, end } = await way(w, TWO);
    expect(end, PULLED).toBe("attached");
    await notInvited(w);
    expect(await held(w)).toEqual([2, 0, d, false]);
    expect(await relationOf(w, e)).toMatchObject({ result: "attached", relation: "none" });
  });

  it("D went from the first number to the second, the person to a third: locked, and still D's", async () => {
    const { w, d } = await make(`${tag}_mot_hai_ba`);
    await phones(w, d, [TWO]);
    const { end } = await way(w, THREE);
    expect(end, PULLED).toBe("attached");
    await notInvited(w);
    expect(await held(w)).toEqual([2, 0, d, true]);
  });

  it("D removed from the brokerage: it moves, as old as it was, and unlocked", async () => {
    const { w, d } = await make(`${tag}_da_xoa`);
    await pass(w, 5 * DAY);
    await disown(w, d);
    await removeContact(w, d);
    const before = await conversationOf(w, "u1");
    expect(before["phone_changed_at"]).not.toBeNull();
    await poll(w, ABLE);
    const { e, end } = await way(w, ONE);
    expect(end, STUCK).toBe("linked");
    expect(await held(w)).toEqual([0, 2, e, false]);
    await invitedByX(w);
    expect((await conversationOf(w, "u1"))["started_at"]).toEqual(before["started_at"]);
  });

  it("D removed while a unit still names it: it stays; that row ends, someone looks again: it moves", async () => {
    const { w, d } = await make(`${tag}_con_la_chu`);
    await removeContact(w, d);
    const { e, end } = await way(w, ONE);
    expect(end, PULLED).toBe("attached");
    await notInvited(w);
    expect((await conversationOf(w, "u1")).contact_id).toBe(d);
    expect(await entriesOf(w, "X")).toBe(0);
    await disown(w, d);
    expect(await again(w, e, ONE), STUCK).toBe("linked");
    expect(await held(w)).toEqual([0, 2, e, false]);
    await invitedByX(w);
  });

  it("D's unit removed, then D: a removed unit holds nothing back, but a second one still does", async () => {
    const { w, d, listing } = await make(`${tag}_can_da_xoa`);
    const second = await unit(w, "LA", d);
    await removeUnit(w, listing);
    await removeContact(w, d);
    const { e, end } = await way(w, ONE);
    expect(end, PULLED).toBe("attached");
    await notInvited(w);
    await removeUnit(w, second);
    expect(await again(w, e, ONE), STUCK).toBe("linked");
    expect(await held(w)).toEqual([0, 2, e, false]);
    await invitedByX(w);
  });

  it("D took off the very number E looks up: it stays, locked; D removed, E looks again: it moves", async () => {
    const { w, d } = await make(`${tag}_bo_dung_so`);
    await phones(w, d, [TWO]);
    const { e, end } = await way(w, ONE);
    expect(end, PULLED).toBe("attached");
    await notInvited(w);
    expect(await held(w)).toEqual([2, 0, d, true]);
    const { id } = await conversationOf(w, "u1");
    expect(await invite(w, "X", id)).toEqual({ why: "not-allowed" });
    expect(await relationOf(w, id)).toBeUndefined();
    await disown(w, d);
    await removeContact(w, d);
    expect(await again(w, e, ONE), STUCK).toBe("linked");
    expect(await held(w)).toEqual([0, 2, e, false]);
    await invitedByX(w);
  });
});

describe("chuyen roi", () => {
  it("an invitation three days old goes along: E is told, and reads how it ended", async () => {
    const { w, d, conversation } = await make("loi_moi_di_cung");
    const { taskId } = await invite(w, "LA", conversation);
    await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    await pass(w, 3 * DAY);
    await disown(w, d);
    await removeContact(w, d);
    await poll(w, ABLE);
    expect(await readTask(w, "X", taskId)).toBeNull();
    const { e, end } = await WAYS["saved first"](w, ONE);
    expect(end).toBe("linked");
    expect(await invite(w, "X", conversation), LOST).toEqual({ why: "asked" });
    expect(await readTask(w, "X", taskId), LOST).toMatchObject({ state: "done", now: "asked" });
    expect(await one(w, "select contact_id from messaging_tasks where id = $1", [taskId])).toEqual({
      contact_id: e,
    });
  });

  it("nothing moves without somebody's lookup: a profile the service read leaves it", async () => {
    const { w, d } = await make("doc_ho_so");
    await disown(w, d);
    await removeContact(w, d);
    const e = await contact(w, [ONE]);
    await unit(w, "X", e);
    const readProfile = async () => {
      const { id } = await one<{ id: string }>(
        w,
        `insert into messaging_tasks (company_id, channel_id, account, kind, zalo_user)
         select company_id, channel_id, account, 'read-profile', zalo_user from conversations returning id`,
      );
      await settle(w, id, { outcome: "done", kind: "read-profile", phone: ONE });
      return (await conversationOf(w, "u1")).contact_id;
    };
    expect(await readProfile()).toBe(d);
    // Two locks hold it. With the first gone, a profile that may move a conversation, the second still does; with both, it moves.
    await rewrite(w, "app.messaging_take_result", (f) =>
      f.replace("v_task.zalo_user, v_contact);", "v_task.zalo_user, v_contact, true);"),
    );
    expect(await readProfile()).toBe(d);
    await rewrite(w, "app.messaging_take_result", (f) =>
      f.replace(/\s+and v\.contact_id is null\)/, ")"),
    );
    expect(await readProfile()).toBe(e);
  });

  it("a contact that took a number off and is then merged brings its conversation, as before", async () => {
    const { w, d } = await make("bo_so_roi_gop");
    await phones(w, d, [TWO]);
    const e = await contact(w, [THREE]);
    await unit(w, "X", e);
    await mergeContacts(w, d, e);
    expect((await conversationOf(w, "u1")).contact_id).toBe(e);
  });

  it("a contact removed before 073 needs nothing of its own", async () => {
    const w = await world(`hop_thu_truoc_073_${process.pid}`, undefined, 72);
    worlds.push(w);
    await connect(w);
    const { d } = await fill(w);
    await disown(w, d);
    await removeContact(w, d);
    expect((await conversationOf(w, "u1"))["phone_changed_at"]).toBeNull();
    migrate(w.db.name);
    const { e, end } = await WAYS["saved first"](w, ONE);
    expect(end).toBe("linked");
    expect(await held(w)).toEqual([0, 2, e, false]);
  });

  it("removing a contact keeps its conversation and every entry", async () => {
    const { w, d } = await make("xoa_con_nguyen");
    await disown(w, d);
    await removeContact(w, d);
    expect(await rows(w, "select 1 from conversations")).toHaveLength(1);
    expect(await rows(w, "select 1 from conversation_entries")).toHaveLength(2);
  });
});

// AC-8 beside AC-5: the one whose conversation moved asks to be erased, at the contact it moved from.
describe("xoa du lieu ca nhan cua lien he cu", () => {
  const namesFor = async (w: World, phone: string) => {
    const [active, removed] = await as(w, "TL", async (c) => [
      (await c.query("select app.contact_for_phone($1) as id", [phone])).rows,
      (await c.query("select id from app.removed_contacts_for_phone($1) as id", [phone])).rows,
    ]);
    return {
      active: (active![0] as { id: string | null }).id,
      removed: removed!.map((r) => (r as { id: string }).id),
    };
  };

  /** The team lead erases at the person's request, as the contacts door does: marks first, in one transaction. */
  const eraseAsked = async (w: World, id: string, on = "current_date - 1") => {
    const { version } = await one<{ version: number }>(
      w,
      "select version from contacts where id = $1",
      [id],
    );
    return as(w, "TL", async (c) => {
      const marked = await c.query(
        `select x as id from app.mark_same_number_for_erase($1, null, ${on}) x order by 1`,
        [id],
      );
      const done = await c.query(`select code from app.erase_contact($1, $2, ${on})`, [
        id,
        version,
      ]);
      expect(done.rows).toEqual([{ code: "ok" }]);
      return marked.rows.map((r) => (r as { id: string }).id);
    });
  };
  /** Who waits to be erased, in use or removed. */
  const waiting = async (w: World) =>
    (
      await rows<{ id: string }>(
        w,
        "select id from contacts where erase_due_on is not null order by id",
      )
    ).map((r) => r.id);
  const nothingLeft = async (w: World) => {
    for (const table of [
      "conversations",
      "conversation_entries",
      "messaging_relations",
      "messaging_tasks",
    ])
      expect(await rows(w, `select 1 from ${table}`), table).toEqual([]);
    expect(await waiting(w)).toEqual([]);
  };
  /** The one who holds the conversation leaves the brokerage; the same person is found again behind another number. */
  const movesOn = async (w: World, from: string, phone: string) => {
    await disown(w, from);
    await removeContact(w, from);
    const { e, end } = await WAYS["saved first"](w, phone);
    expect(end).toBe("linked");
    return e;
  };

  it("two numbers, one person: erasing the old contact names the one in use; that one erased, nothing stays", async () => {
    const { w, d } = await make("xoa_khac_so");
    const e = await movesOn(w, d, TWO);
    expect(await namesFor(w, ONE)).toEqual({ active: null, removed: [d] });
    expect(await eraseAsked(w, d)).toEqual([e]);
    expect(await waiting(w)).toEqual([e]);
    // Marked, not touched: nothing is erased by itself, and E is still in use.
    expect(await held(w)).toEqual([0, 2, e, false]);
    expect(await one(w, "select removed_at, version from contacts where id = $1", [e])).toEqual({
      removed_at: null,
      version: 1,
    });
    expect(await eraseAsked(w, e)).toEqual([]);
    await nothingLeft(w);
  });

  it("moved twice: erasing the first names the last, and so does erasing the second", async () => {
    const { w, d } = await make("xoa_ba_lien_he");
    const e = await movesOn(w, d, TWO);
    const f = await movesOn(w, e, THREE);
    expect(await eraseAsked(w, d), "named somebody else than who holds the talk").toEqual([f]);
    expect(await eraseAsked(w, e)).toEqual([f]);
    expect(await waiting(w)).toEqual([f]);
    expect(await eraseAsked(w, f)).toEqual([]);
    await nothingLeft(w);
  });

  it("marked, then removed, and the conversation moves again: the mark stays, and its erasure names the last", async () => {
    const { w, d } = await make("xoa_giua_chung");
    const e = await movesOn(w, d, TWO);
    expect(await eraseAsked(w, d)).toEqual([e]);
    const f = await movesOn(w, e, THREE);
    expect(await waiting(w)).toEqual([e]);
    expect(await eraseAsked(w, e)).toEqual([f]);
    expect(await eraseAsked(w, f)).toEqual([]);
    await nothingLeft(w);
  });

  it("the one in use merged before the erasure: the contact kept is named", async () => {
    const { w, d } = await make("xoa_sau_khi_gop");
    const e = await movesOn(w, d, TWO);
    const kept = await contact(w, [THREE]);
    await mergeContacts(w, e, kept);
    expect(await eraseAsked(w, d)).toEqual([kept]);
    expect(await eraseAsked(w, kept)).toEqual([]);
    await nothingLeft(w);
  });

  it("the one in use marked, then merged: the row merged still waits, and its erasure names the contact kept", async () => {
    const { w, d } = await make("xoa_truoc_khi_gop");
    const e = await movesOn(w, d, TWO);
    expect(await eraseAsked(w, d)).toEqual([e]);
    const kept = await contact(w, [THREE]);
    await mergeContacts(w, e, kept);
    expect(await waiting(w)).toEqual([e]);
    expect(await eraseAsked(w, e)).toEqual([kept]);
    expect(await eraseAsked(w, kept)).toEqual([]);
    await nothingLeft(w);
  });

  it("merged while the mark was on its way: the row merged got it after, and its erasure still names the contact kept", async () => {
    const { w, d } = await make("xoa_dung_luc_gop");
    const e = await movesOn(w, d, TWO);
    const kept = await contact(w, [THREE]);
    // The merge has moved the conversation and is not over when the erasure of D reads who holds it: E, still. It waits
    // for E's row, and marks it once the merge is over.
    let asking: Promise<string[]> | undefined;
    await as(w, "TL", async (c) => {
      await c.query(
        "update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3, version = version + 1 where id = $1",
        [e, kept, w.id.TL],
      );
      asking = eraseAsked(w, d);
      await vi.waitFor(
        async () =>
          expect(
            (
              await w.db.owner.query(
                "select 1 from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'",
              )
            ).rowCount,
          ).toBe(1),
        { timeout: 5000, interval: 50 },
      );
    });
    expect(await asking).toEqual([e]);
    expect(await waiting(w)).toEqual([e]);
    expect(await eraseAsked(w, e)).toEqual([kept]);
    expect(await eraseAsked(w, kept)).toEqual([]);
    await nothingLeft(w);
  });

  it("the one in use marked, then merged, then the contact kept is erased first: both marks go", async () => {
    const { w, d } = await make("xoa_ca_chuoi");
    const e = await movesOn(w, d, TWO);
    await eraseAsked(w, d);
    const kept = await contact(w, [THREE]);
    await mergeContacts(w, e, kept);
    expect(await eraseAsked(w, kept)).toEqual([]);
    await nothingLeft(w);
  });

  it("two requests: the earlier day stays, and the holder is named once when it shares the number too", async () => {
    const { w, d } = await make("xoa_hai_ngay");
    const e = await movesOn(w, d, ONE);
    await disown(w, e);
    await removeContact(w, e);
    // E is removed, holds the conversation and has D's number: both branches find it.
    expect(await eraseAsked(w, d, "current_date - 5")).toEqual([e]);
    expect(
      await one(w, "select erase_due_on = current_date - 5 as kept from contacts where id = $1", [
        e,
      ]),
    ).toEqual({ kept: true });
  });

  it("another company sees nothing of it, and an agent may not ask", async () => {
    const { w, d } = await make("xoa_san_khac");
    const e = await movesOn(w, d, TWO);
    const asked = (c: { query: (s: string, v: unknown[]) => Promise<{ rows: unknown[] }> }) =>
      c.query("select * from app.mark_same_number_for_erase($1, null, current_date - 1)", [d]);
    // The sharpest case: the same team lead, signed in to another company.
    await w.db.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{TeamLead}')",
      [w.B, w.id.TL],
    );
    expect((await as(w, "TL", asked, "B")).rows).toEqual([]);
    expect((await as(w, "TL", (c) => c.query("select id from conversations"), "B")).rows).toEqual(
      [],
    );
    await expect(as(w, "X", asked)).rejects.toMatchObject({ code: "42501" });
    // Nothing writes a contact of B into a conversation of A; were it there, B's erasure would still name nobody of A.
    const theirs = await contact(w, [THREE], "B");
    const earlier = (change: string) =>
      w.db.owner.query(
        `update conversations set earlier_contact_ids = ${change}(earlier_contact_ids, $1::uuid)`,
        [theirs],
      );
    await earlier("array_append");
    const named = await as(
      w,
      "TL",
      (c) =>
        c.query("select * from app.mark_same_number_for_erase($1, null, current_date - 1)", [
          theirs,
        ]),
      "B",
    );
    expect(named.rows, "erasure names a contact of another company").toEqual([]);
    await earlier("array_remove");
    expect(await waiting(w)).toEqual([]);
    // Control: the same question by A's team lead names E, and they read that conversation (row ZL-3, Hỏi-4).
    expect((await as(w, "TL", asked)).rows).toEqual([{ mark_same_number_for_erase: e }]);
    // Since row ZL-8a nobody reads whose the conversation was before: the row is read by its id, what it holds by the owner of the table.
    const [kept] = (await as(w, "TL", (c) => c.query("select id from conversations"))).rows as {
      id: string;
    }[];
    expect(
      await one(w, "select earlier_contact_ids from conversations where id = $1", [kept!.id]),
    ).toEqual({ earlier_contact_ids: [d] });
  });

  it("one number: the filter finds the contact in use; erased, nothing stays", async () => {
    const { w, d } = await make("xoa_cung_so");
    await disown(w, d);
    await removeContact(w, d);
    const { e } = await WAYS["saved first"](w, ONE);
    expect(await namesFor(w, ONE)).toEqual({ active: e, removed: [d] });
    // D is removed and keeps the number, as row 18e reminds; erased too, no mark is left.
    expect(await eraseAsked(w, e)).toEqual([d]);
    expect(await eraseAsked(w, d)).toEqual([]);
    await nothingLeft(w);
  });
});

describe("dong cua lien he", () => {
  it.each([
    ["merged", (w: World, id: string, into: string) => mergeContacts(w, id, into), false],
    ["erased", (w: World, id: string) => eraseContact(w, id), false],
    ["removed", (w: World, id: string) => removeContact(w, id), false],
    ["without a number it had", (w: World, id: string) => phones(w, id, [TWO]), false],
    ["given a second number", (w: World, id: string) => phones(w, id, [ONE, TWO]), true],
  ])("a contact %s", async (name, change, stays) => {
    const w = await inbox(`ket_ban_dong_${name.replaceAll(" ", "_")}`);
    worlds.push(w);
    const owner = await contact(w, [ONE]);
    await unit(w, "LA", owner);
    const into = await contact(w, [THREE]);
    await poll(w, ABLE);
    await look(w, "LA", owner, ONE, nobody);
    const before = await relationOf(w, owner);
    expect(before).toMatchObject({ result: "not-found" });
    await change(w, owner, into);
    expect(await relationOf(w, owner)).toEqual(stays ? before : undefined);
    expect(await relationOf(w, into)).toBeUndefined();
  });
});
