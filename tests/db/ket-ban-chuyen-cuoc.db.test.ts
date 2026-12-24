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
       values ($1, $2, 'note', $3, '[Tên]', 'gọi lại', gen_random_uuid())`,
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

describe.each(Object.entries(WAYS))("dang thuoc lien he khac, %s", (name, way) => {
  const tag = name.split(" ")[0]!;

  it("a contact that never had the number: the person stays with D", async () => {
    const { w, d } = await make(`${tag}_chua_tung`);
    const { e, end } = await way(w, TWO);
    expect(end).toBe("attached");
    expect(await held(w)).toEqual([2, 0, d, false]);
    expect(await relationOf(w, e)).toMatchObject({ result: "attached", relation: "none" });
  });

  it("D went from the first number to the second, the person to a third: locked, and still D's", async () => {
    const { w, d } = await make(`${tag}_mot_hai_ba`);
    await phones(w, d, [TWO]);
    const { end } = await way(w, THREE);
    expect(end).toBe("attached");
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
    expect(end).toBe("linked");
    expect(await held(w)).toEqual([0, 2, e, false]);
    expect((await conversationOf(w, "u1"))["started_at"]).toEqual(before["started_at"]);
  });

  it("D removed while a unit still names it: it stays; that row ends, someone looks again: it moves", async () => {
    const { w, d } = await make(`${tag}_con_la_chu`);
    await removeContact(w, d);
    const { e, end } = await way(w, ONE);
    expect(end).toBe("attached");
    expect((await conversationOf(w, "u1")).contact_id).toBe(d);
    expect(await entriesOf(w, "X")).toBe(0);
    await disown(w, d);
    expect(await again(w, e, ONE)).toBe("linked");
    expect(await held(w)).toEqual([0, 2, e, false]);
  });

  it("D's unit removed, then D: a removed unit holds nothing back, but a second one still does", async () => {
    const { w, d, listing } = await make(`${tag}_can_da_xoa`);
    const second = await unit(w, "LA", d);
    await removeUnit(w, listing);
    await removeContact(w, d);
    const { e, end } = await way(w, ONE);
    expect(end).toBe("attached");
    await removeUnit(w, second);
    expect(await again(w, e, ONE)).toBe("linked");
    expect(await held(w)).toEqual([0, 2, e, false]);
  });

  it("D took off the very number E looks up: it stays, locked; D removed, E looks again: it moves", async () => {
    const { w, d } = await make(`${tag}_bo_dung_so`);
    await phones(w, d, [TWO]);
    const { e, end } = await way(w, ONE);
    expect(end).toBe("attached");
    expect(await held(w)).toEqual([2, 0, d, true]);
    const { id } = await conversationOf(w, "u1");
    expect(await invite(w, "X", id)).toEqual({ why: "not-allowed" });
    expect(await relationOf(w, id)).toBeUndefined();
    await disown(w, d);
    await removeContact(w, d);
    expect(await again(w, e, ONE)).toBe("linked");
    expect(await held(w)).toEqual([0, 2, e, false]);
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
    expect(await invite(w, "X", conversation)).toEqual({ why: "asked" });
    expect(await readTask(w, "X", taskId)).toMatchObject({ state: "done", now: "asked" });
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
