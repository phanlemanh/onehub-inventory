// Row ZL-5 (nhan-chu-nha-tu-hom-nay, E7, AC-7): what became of a press whose answer was lost, asked of app.messaging_stored by the id of
// the press. A reading must place nothing, say nothing of anybody else's press, and not take a press that is still being stored for one
// that is there.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/with-company";
import type { AsksView, StoredPress } from "@/modules/messaging/ask";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  ABLE,
  as,
  carryOut,
  disconnect,
  inbox,
  lookUp,
  one,
  PHONE,
  place,
  poll,
  talk,
  type Company,
} from "./hop-thu-world";
import { knock } from "./nhan-chu-nha-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
/** One owner of LA, who wrote; TL looks after the whole brokerage and may write to them too. */
async function make(suffix: string) {
  const w = await inbox(`doc_lai_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  const { conversation, owner } = await talk(w);
  return { w, conversation, owner };
}

const question = (requestId: string, more: object = {}) =>
  JSON.stringify({ kind: "send-text", requestId, author: "[Tên]", text: "Chào", ...more });
const PLACE = "select app.messaging_place_task($1::jsonb) as r";
const placeIn = async (c: DbClient, task: string) =>
  ((await c.query(PLACE, [task])).rows[0] as { r: { taskId?: string; why?: string } }).r;
/** The function itself, asked about one press. */
const known = (w: World, who: Person, requestId: string, company?: Company) =>
  as(
    w,
    who,
    async (c) =>
      (
        await c.query('select task_id::text as "taskId" from app.messaging_stored($1::uuid[])', [
          [requestId],
        ])
      ).rows as { taskId: string }[],
    company,
  );
/** Today as this person reads it, with these presses to ask about. */
async function reads(w: World, who: Person, ...press: string[]): Promise<StoredPress[]> {
  const { status, body } = await knock(w, who, "list", { query: `?press=${press.join(",")}` });
  expect(status, JSON.stringify(body)).toBe(200);
  return (body as AsksView).stored ?? [];
}
/** Every message, task and conversation, to the letter. */
const everything = (w: World) =>
  one(
    w,
    `select (select count(*)::int from messaging_tasks) as tasks, (select count(*)::int from conversation_entries) as entries,
            (select count(*)::int from conversations) as talks,
            (select md5(string_agg(t::text, '|' order by t.id)) from messaging_tasks t) as each_task,
            (select md5(string_agg(e::text, '|' order by e.id)) from conversation_entries e) as each_entry,
            (select md5(string_agg(v::text, '|' order by v.id)) from conversations v) as each_talk`,
  );
/** A press that is being stored: `end` lets its transaction finish, or fail. */
function storing(w: World, who: Person, task: string) {
  let end!: (how: "stored" | "lost") => void;
  const ended = new Promise<"stored" | "lost">((r) => (end = r));
  let placed!: (taskId: string) => void;
  const taskId = new Promise<string>((r) => (placed = r));
  const run = as(w, who, async (c) => {
    placed((await placeIn(c, task)).taskId!);
    if ((await ended) === "lost") throw new Error("lost");
  }).catch((error: Error) => {
    if (error.message !== "lost") throw error;
  });
  return { taskId, end: (how: "stored" | "lost") => (end(how), run) };
}

describe("doc lai lan bam", () => {
  it("a press nobody stored: nothing is known of it, and no message, task or conversation is there or changed for it", async () => {
    const { w, conversation } = await make("chua_luu");
    const before = await everything(w);
    for (const who of ["LA", "TL", "CA", "X"] as const) {
      expect(await known(w, who, randomUUID()), `${who}: a reading placed something`).toEqual([]);
    }
    for (const who of ["LA", "X"] as const)
      expect(await reads(w, who, randomUUID(), randomUUID())).toEqual([]);
    expect(await everything(w), "a reading placed something").toEqual(before);
    // The service is given nothing to send for it either; a real press is what it is given.
    expect((await poll(w, ABLE)).offers ?? [], "a reading gave Zalo something").toEqual([]);
    const { taskId } = await place(w, "LA", {
      ...{ kind: "send-text", conversationId: conversation, text: "Chào" },
    });
    expect((await poll(w, ABLE)).offers).toEqual([expect.objectContaining({ taskId })]);

    // It went, so nothing is left waiting that the first reading after the connection is gone would have to end.
    await carryOut(w, taskId, { outcome: "done", kind: "send-text", messageRef: randomUUID() });
    await disconnect(w);
    const closed = await everything(w);
    expect(await known(w, "LA", randomUUID())).toEqual([]);
    expect(await everything(w), "a reading placed something").toEqual(closed);
  });

  it("somebody else's press, here or in another brokerage, is answered as one that never was", async () => {
    const { w, conversation, owner } = await make("cua_ai");
    const [ofLA, ofTL, lookedUp] = [randomUUID(), randomUUID(), randomUUID()];
    const { taskId } = await place(w, "LA", {
      ...{ kind: "send-text", conversationId: conversation, text: "Chào", requestId: ofLA },
    });
    const others = [
      await place(w, "TL", {
        ...{ kind: "send-text", conversationId: conversation, text: "Chào", requestId: ofTL },
      }),
      await lookUp(w, "LA", PHONE, { contactId: owner, requestId: lookedUp }),
    ];
    for (const stored of [{ taskId }, ...others])
      expect(stored).toEqual(expect.objectContaining({ taskId: expect.any(String) }));
    const before = await everything(w);
    expect(await known(w, "LA", ofLA)).toEqual([{ taskId }]);
    for (const [who, press, company] of [
      ["LA", ofTL, "A"],
      ["TL", ofLA, "A"],
      ["X", ofLA, "A"],
      ["X", ofLA, "B"],
      ["Y", ofLA, "B"],
      ["LA", lookedUp, "A"],
    ] as const) {
      const never = await known(w, who, randomUUID(), company);
      expect(never).toEqual([]);
      expect(await known(w, who, press, company), `${who} hears of a press of others`).toEqual(
        never,
      );
    }
    expect(await reads(w, "X", ofLA, randomUUID())).toEqual([]);
    expect(await everything(w), "a reading placed something").toEqual(before);
  });

  it("still being stored: a reading does not wait and says nothing of it, and the next one finds it", async () => {
    const { w, conversation } = await make("dang_ghi");
    const press = randomUUID();
    const { taskId, end } = storing(w, "LA", question(press, { conversationId: conversation }));
    const id = await taskId;
    expect(await reads(w, "LA", press), "found before it was stored").toEqual([]);
    await end("stored");
    expect(await reads(w, "LA", press)).toEqual([
      { requestId: press, taskId: id, entry: expect.objectContaining({ text: "Chào" }) },
    ]);

    const failing = randomUUID();
    const other = storing(w, "LA", question(failing, { conversationId: conversation }));
    await other.taskId;
    await other.end("lost");
    expect(await reads(w, "LA", failing, press)).toHaveLength(1);
  });
});
