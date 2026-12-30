// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E1 and E7), migration 083 on this lane's Postgres: a buyer changes hands in the
// twelve ways of AC-7. After each: who reads the buyer's lines, no line is lost, and nothing K pressed before still goes, also
// where K looks after M again. The table is `HAND_OVERS` of khach-bang.ts.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { requireAction } from "@/modules/identity/require-action";
import { withCompany } from "@/modules/identity/with-company";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";
import { readRelations } from "@/modules/messaging/relation-store";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { asService, lock, removeMember, setRoles, unlockMember } from "./giao-world";
import {
  ABLE,
  as,
  code,
  disown,
  eraseContact,
  invite,
  look,
  lookUp,
  mergeContacts,
  one,
  poll,
  readTask,
  removeContact,
  rows,
  saw,
  send,
  unit,
} from "./hop-thu-world";
import {
  CALLS_AFTER_HAND_OVER,
  DAY,
  HAND_OVERS,
  MOMENTS,
  READERS,
  type Reader,
  type Somebody,
} from "./khach-bang";
import { doors } from "./khach-doors";
import { buyerWorld, PERSON, PHONES, retype, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const lookedAfterBy = (w: BuyerWorld, who: Reader) =>
  as(w, "TL", (c) =>
    c.query(
      "update contacts set owner_member = $2, updated_by = $3, version = version + 1 where id = $1",
      [w.contacts.M, w.id[PERSON[who]], w.id.TL],
    ),
  );
const HOW: Record<string, (w: BuyerWorld) => Promise<unknown>> = {
  "K2 looks after M": (w) => lookedAfterBy(w, "K2"),
  "D looks after M": (w) => lookedAfterBy(w, "D"),
  "K is locked": async (w) => expect(await lock(w, PERSON.K)).toBe("ok"),
  // The product removes nobody who still looks after a contact: the team lead takes their contacts first.
  "K is removed": async (w) => {
    expect(await lock(w, PERSON.K)).toBe("ok");
    await as(w, "TL", (c) =>
      c.query(
        "update contacts set owner_member = $2, updated_by = $2, version = version + 1 where owner_member = $1",
        [w.id[PERSON.K], w.id.TL],
      ),
    );
    expect(await removeMember(w, PERSON.K)).toBe("ok");
  },
  "K loses the role": async (w) => expect(await setRoles(w, PERSON.K, "ListAgent")).toBe("ok"),
  "M is taken out of the book": (w) => removeContact(w, w.contacts.M),
  "M is merged into Q": (w) => mergeContacts(w, w.contacts.M, w.contacts.Q),
  "Q is merged into M": (w) => mergeContacts(w, w.contacts.Q, w.contacts.M),
  "M is no buyer any more": (w) => retype(w, w.contacts.M, ["Seller"]),
  "D records M as an owner": (w) => unit(w, "LA", w.contacts.M),
  "D records M as an owner and takes it back": async (w) => {
    await unit(w, "LA", w.contacts.M);
    return disown(w, w.contacts.M);
  },
  "the personal data of M is erased": (w) => eraseContact(w, w.contacts.M),
};

/** The moments of the table at which something K pressed waits; at the fourth, «writing», K has pressed nothing yet. */
const WAITS: Record<Exclude<(typeof MOMENTS)[number], "writing">, string> = {
  ...{ "looking up": "find-user", invited: "ask-friend", sent: "send-text" },
};
/** A lookup, an invitation and a message for M wait, of K unless said, put there by the owner of the tables. */
async function press(w: BuyerWorld, who: Person = PERSON.K): Promise<string[]> {
  const M = w.conversations.M;
  const said = await one<{ id: string }>(
    w,
    `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery, request_id)
     select company_id, id, 'out', $3, $2, '[Tên]', 'sending', gen_random_uuid() from conversations where id = $1 returning id`,
    [M, w.id[who], `[lời chờ ${randomUUID()}]`],
  );
  return (
    await rows<{ id: string }>(
      w,
      `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, entry_id, state)
       select v.company_id, v.channel_id, v.account, k.kind, $2, gen_random_uuid(), v.contact_id,
              case when k.kind = 'send-text' then $3::uuid end, 'waiting'
         from conversations v, unnest($4::text[]) k (kind) where v.id = $1 returning id`,
      [M, w.id[who], said.id, Object.values(WAITS)],
    )
  ).map((r) => r.id);
}
/** How many of them the service may still do. */
async function going(w: World, tasks: string[]): Promise<number> {
  const answers = await asService<{ r: boolean }>(
    w,
    null,
    "select app.messaging_task_still_stands(t) as r from unnest($1::uuid[]) t",
    [tasks],
  );
  return answers.filter((a) => a.r).length;
}
/** Who reads every buyer's line of these conversations, by the ids of the lines, asked under the role of the product. */
async function readers(w: BuyerWorld, of: readonly Somebody[]): Promise<string[]> {
  const talks = of.map((o) => w.conversations[o as keyof BuyerWorld["conversations"]]);
  const lines =
    "select id from conversation_entries where conversation_id = any ($1) and transaction_side = 'buyer' order by id";
  const all = (await rows<{ id: string }>(w, lines, [talks])).map((r) => r.id);
  const found: string[] = [];
  for (const who of READERS) {
    const read = (await as(w, PERSON[who], (c) => c.query(lines, [talks]))).rows.map(
      (r) => (r as { id: string }).id,
    );
    if (read.length === 0) continue;
    const isAll = read.length === all.length && read.every((id, i) => id === all[i]);
    found.push(isAll ? who : `${who} reads ${read.length} of ${all.length}`);
  }
  return found;
}
/** What the door says to K of a conversation of somebody else's: one answer, whatever happened to M. */
const NOT_THERE = { status: 404, body: { error: "not-found" } };
const OUT = { status: 403, body: { error: "forbidden" } };
/**
 * K presses at the door as the product has it past the sign-in: the table of rights is asked first, for the person of the
 * session. The stand-in of khach-doors.ts lets everybody in, also whoever was locked or removed.
 */
async function pressAtDoor(w: BuyerWorld, conversation: string, text: string) {
  const ctx = { userId: w.id[PERSON.K], companyId: w.A };
  const { send: press } = createInboxHandlers({
    withCompany,
    door: async (_req, action) => {
      const scope = await requireAction({ pool: w.pool }, ctx, action);
      return scope === null ? "forbidden" : { pool: w.pool, ctx, scope };
    },
  });
  const res = await press(
    new Request("http://127.0.0.1:3485/api/v1/x", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ requestId: randomUUID(), text }),
    }),
    conversation,
  );
  return { status: res.status, body: (await res.json()) as object };
}

describe("muoi hai lan doi tay", () => {
  it("the table and the ways to do it are the same twelve", () => {
    expect(Object.keys(HOW).sort()).toEqual(HAND_OVERS.map((h) => h.how).sort());
  });

  it("the moments measured below are the four of the table", () => {
    expect(["writing", ...Object.keys(WAITS)].sort()).toEqual([...MOMENTS].sort());
  });

  it.each(HAND_OVERS.map((h) => [h.how, h] as const))("%s", async (how, { of, readers: want }) => {
    const w = await buyerWorld("doi_tay");
    worlds.push(w);
    // Q wrote as well, so that a merge has two conversations with lines.
    await rows(
      w,
      `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
       select company_id, id, 'in', '[lời của Q]', 'loi-cua-q' from conversations where id = $1`,
      [w.conversations.Q],
    );
    await rows(w, "update conversations set last_in_seq = 1 where company_id = $1", [w.A]);
    const pressed = await press(w);
    expect(await going(w, pressed)).toBe(pressed.length);
    expect(await readers(w, ["M"])).toEqual(["K", "T", "CA"]);
    const lines = async () =>
      (
        await one<{ n: number }>(
          w,
          "select count(*)::int as n from conversation_entries where conversation_id = any ($1)",
          [[w.conversations.M, w.conversations.Q]],
        )
      ).n;
    const before = await lines();

    await HOW[how]!(w);

    expect(await going(w, pressed), "press outlived the hand-over").toBe(CALLS_AFTER_HAND_OVER);
    // And asked for each of them, the service is let do none: that is how many calls Zalo gets.
    expect(
      (await poll(w, { ...ABLE, claims: pressed })).granted ?? [],
      "the service was let do a press from before the hand-over",
    ).toHaveLength(CALLS_AFTER_HAND_OVER);
    expect(await readers(w, of), "readers after the hand-over").toEqual([...want]);
    if (how !== "the personal data of M is erased")
      expect(await lines(), "a line was lost").toBe(before);
    // At the door of the product: M as before, or the one answer that says nothing of what happened.
    const out = how === "K is locked" || how === "K is removed";
    const said = await doors(w).read("K", w.conversations.M);
    if (want.includes("K")) expect(said.status, "K looks after M and is refused").toBe(200);
    // Locked or removed, K has no part in the brokerage any more: that is said of K, whatever is asked for, and not of M.
    else if (out)
      expect(
        [said, await doors(w).read("K", randomUUID())],
        "K is told what happened to M",
      ).toEqual([OUT, OUT]);
    else expect(said, "K is told what happened to M").toEqual(NOT_THERE);
    const list = await doors(w).list("K");
    if (out) expect(list, "K still has a list").toEqual(OUT.body);
    else
      expect(list.conversations.some((row) => row.id === w.conversations.M)).toBe(
        want.includes("K"),
      );
    // Where K looks after M again, K may press again, and that goes.
    if (want.includes("K")) expect(await going(w, await press(w))).toBe(pressed.length);
  });

  it.each(HAND_OVERS.map((h) => [h.how, h] as const))(
    "%s, while K is writing: the press comes after it",
    async (how, { readers: want }) => {
      const w = await buyerWorld("dang_viet");
      worlds.push(w);
      await rows(
        w,
        `update conversations v set last_in_seq = (select max(e.seq) from conversation_entries e
                                                    where e.conversation_id = v.id and e.kind = 'in') where v.company_id = $1`,
        [w.A],
      );
      await poll(w, ABLE);
      // K has found M, so that nothing but the hand-over can stand in the way.
      await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
      const { M } = w.conversations;
      const left = async (words: string) =>
        (await rows(w, "select 1 from conversation_entries where text = $1", [words])).length;
      const sends = async () =>
        (await rows(w, "select 1 from messaging_tasks where kind = 'send-text'")).length;
      expect(
        (await send(w, PERSON.K, M, "[lời trước]")).why,
        "K cannot write to M",
      ).toBeUndefined();
      const before = await sends();

      await HOW[how]!(w);

      const stays = want.includes("K");
      // Locked or removed, K is nobody of the brokerage: the function stops before it asks about M.
      const out = how === "K is locked" || how === "K is removed";
      const base = await send(w, PERSON.K, M, "[lời ở cơ sở dữ liệu]").then(
        ({ why }) => why ?? "placed",
        (err: unknown) => String(code(err)),
      );
      expect(base, "the database: a press after the hand-over").toBe(
        stays ? "placed" : out ? "42501" : "not-allowed",
      );
      expect(await left("[lời ở cơ sở dữ liệu]"), "a line of a refused press").toBe(Number(stays));
      const door = await pressAtDoor(w, M, "[lời ở cửa]");
      // One answer whatever happened to M, the same as for a conversation that is not there.
      if (!stays)
        expect(
          [door, await pressAtDoor(w, randomUUID(), "[lời ở cửa]")],
          "the door: a press after the hand-over",
        ).toEqual([OUT, OUT]);
      else expect(door.status, "the door: a press after the hand-over").toBeLessThan(300);
      expect(await left("[lời ở cửa]"), "a line of a refused press").toBe(Number(stays));
      if (how !== "the personal data of M is erased")
        expect(await sends(), "a task of a refused press").toBe(before + 2 * Number(stays));
    },
  );

  /** There and back while the service has not taken the task: today K looks after M as before. */
  const AND_BACK: Record<string, (w: BuyerWorld) => Promise<unknown>> = {
    "K2 looks after M for a while": async (w) => {
      await lookedAfterBy(w, "K2");
      await lookedAfterBy(w, "K");
    },
    "K is locked for a while": async (w) => {
      expect(await lock(w, PERSON.K)).toBe("ok");
      expect(await unlockMember(w, PERSON.K)).toBe("ok");
    },
    "K is out of the role for a while": async (w) => {
      expect(await setRoles(w, PERSON.K, "ListAgent")).toBe("ok");
      expect(await setRoles(w, PERSON.K, "BuyerAgent")).toBe("ok");
    },
    "M is no buyer for a while": async (w) => {
      await retype(w, w.contacts.M, ["Seller"]);
      await retype(w, w.contacts.M, ["Buyer"]);
    },
  };
  it.each(Object.keys(AND_BACK))("%s: what K pressed before does not go", async (how) => {
    const w = await buyerWorld("doi_ve");
    worlds.push(w);
    await rows(w, "update conversations set last_in_seq = 1 where company_id = $1", [w.A]);
    const [mine, lead] = [await press(w), await press(w, "TL")];
    expect(await going(w, mine)).toBe(mine.length);
    await AND_BACK[how]!(w);
    expect(await readers(w, ["M"]), "K looks after M again").toContain("K");
    expect(await going(w, mine), "press outlived the hand-over").toBe(0);
    expect(await going(w, lead), "what the team lead pressed was stopped with it").toBe(
      lead.length,
    );
    expect(await going(w, await press(w)), "K can press nothing any more").toBe(mine.length);
  });

  it("a press that was stopped says the same, whether M was recorded as an owner or only went to somebody else", async () => {
    const told: string[] = [];
    const ways = [
      "D records M as an owner and takes it back",
      "K2 looks after M for a while",
      "K is locked for a while",
    ];
    for (const [i, how] of ways.entries()) {
      const w = await buyerWorld(`noi_gi_${i}`);
      worlds.push(w);
      await rows(w, "update conversations set last_in_seq = 1 where company_id = $1", [w.A]);
      const pressed = await press(w);
      await (HOW[how] ?? AND_BACK[how])!(w);
      // The service asks for work, is given none of it, and K asks what became of each press.
      expect((await poll(w, { ...ABLE, claims: pressed })).granted ?? [], how).toEqual([]);
      const tasks = await Promise.all(pressed.map((t) => readTask(w, PERSON.K, t)));
      const { rows: lines } = await as(w, PERSON.K, (c) =>
        c.query(
          "select delivery, why from conversation_entries where author_user_id = $1 and text like '[lời chờ%'",
          [w.id[PERSON.K]],
        ),
      );
      const answer = { tasks: tasks.map((t) => [t?.["state"], t?.["why"]]), lines };
      expect(JSON.stringify(answer), how).toContain("not-done");
      told.push(JSON.stringify(answer));
    }
    expect(new Set(told).size, told.join("\n")).toBe(1);
  });

  it("a message stopped because the contact changed: K, who still looks after M, reads no reason and may send it again", async () => {
    const w = await buyerWorld("chua_di");
    worlds.push(w);
    const M = w.conversations.M;
    await poll(w, ABLE);
    await rows(
      w,
      `update conversations v set last_in_seq = (select max(e.seq) from conversation_entries e
                                                  where e.conversation_id = v.id and e.kind = 'in') where v.company_id = $1`,
      [w.A],
    );
    // K has found M by the number in the book: without that the conversation is shut for another reason.
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    const words = "[lời chưa đi]";
    const { taskId, why } = await send(w, PERSON.K, M, words);
    expect(taskId, `K cannot send at all: ${why}`).toBeTruthy();
    await mergeContacts(w, w.contacts.Q, w.contacts.M);
    expect((await poll(w, { ...ABLE, claims: [taskId] })).granted ?? []).toEqual([]);
    const left = async (who: "K" | "T") => {
      const { body } = await doors(w).read(who, M);
      return body.entries.find((e) => e.kind === "out" && e.text === words);
    };
    const mine = await left("K");
    expect(mine).toMatchObject({ delivery: "not-sent" });
    expect(mine, "K is told that K has no right any more").not.toHaveProperty("why");
    expect((await doors(w).read("K", M)).body.block, "nothing to press «Gửi lại» for").toBeNull();
    expect((await doors(w).send("K", M, words)).body, "the same words do not go").toMatchObject({
      text: words,
      delivery: "sending",
    });
  });

  it("a line on no side is written only by whoever keeps a unit of that person, and is gone with that unit", async () => {
    const w = await buyerWorld("hai_vai");
    worlds.push(w);
    await poll(w, ABLE);
    await rows(
      w,
      `update conversations v set last_in_seq = (select max(e.seq) from conversation_entries e
                                                  where e.conversation_id = v.id and e.kind = 'in') where v.company_id = $1`,
      [w.A],
    );
    for (const of of ["P", "R"] as const)
      await look(w, "TL", w.contacts[of], PHONES[of], saw(`zalo-${of}`, "none"));
    const { P, R } = w.conversations;
    const words = "[lời của người hai vai]";
    // K takes the second role: P is still their buyer, and owns a unit D keeps.
    expect(await setRoles(w, PERSON.K, "ListAgent", "BuyerAgent")).toBe("ok");
    expect(await send(w, PERSON.K, P, words)).toEqual({ why: "not-allowed" });
    const door = doors(w);
    expect((await door.note("K", P, words)).status).toBe(404);
    expect((await door.read("K", P)).status, "K reads a buyer who owns a unit of D").toBe(404);
    // H has both roles as well, and keeps the unit of R themselves.
    const { entryId, why } = await send(w, PERSON.H, R, words);
    expect(why).toBeUndefined();
    const sideOf = async () =>
      (
        await one<{ side: string }>(
          w,
          "select transaction_side as side from conversation_entries where id = $1",
          [entryId],
        )
      ).side;
    expect(await sideOf()).toBe("unclear");
    const line = (await door.read("H", R)).body.entries.find(
      (e) => e.kind === "out" && e.text === words,
    );
    expect(line, "H does not read what H wrote").toBeDefined();
    expect(line, "only whoever places lines is told the side").not.toHaveProperty("side");
    // The unit goes to D: H has nothing of R any more, their own line included.
    await rows(w, "update listings set list_agent_user_id = $2 where id = $1", [
      w.units.R,
      w.id.LA,
    ]);
    expect((await door.read("H", R)).status).toBe(404);
    expect(
      await as(
        w,
        PERSON.H,
        async (c) =>
          (await c.query("select 1 from conversation_entries where id = $1", [entryId])).rowCount,
      ),
      "the database still gives H the line",
    ).toBe(0);
  });

  it("a lookup that was stopped takes no turn of the day: the last one of the buyers is still there", async () => {
    const w = await buyerWorld("luot");
    worlds.push(w);
    await poll(w, ABLE);
    const last = DAY.buyers["find-user"];
    await rows(
      w,
      `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, state, ended_at)
       select v.company_id, v.channel_id, v.account, 'find-user', $2, gen_random_uuid(), v.contact_id, 'done', now()
         from conversations v, generate_series(1, $3) where v.id = $1`,
      [w.conversations.Q, w.id[PERSON.K2], last - 1],
    );
    const press = () => lookUp(w, PERSON.K, PHONES.M, { contactId: w.contacts.M });
    const { taskId } = await press();
    expect(taskId, "the last turn of the buyers").toBeTruthy();
    expect((await press()).why, "one more than the day has").toBeTruthy();
    await lookedAfterBy(w, "K2");
    expect((await poll(w, { ...ABLE, claims: [taskId] })).granted ?? []).toEqual([]);
    expect((await readTask(w, PERSON.K, taskId))?.["state"]).toBe("not-done");
    const next = await lookUp(w, PERSON.K2, PHONES.M, { contactId: w.contacts.M });
    expect(next.taskId, "the turn of a stopped lookup is spent").toBeTruthy();
  });

  it("an invitation that was stopped holds nothing for 30 days: K2 looks M up and invites", async () => {
    const w = await buyerWorld("loi_moi");
    worlds.push(w);
    const M = w.conversations.M;
    await poll(w, ABLE);
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    const { taskId } = await invite(w, PERSON.K, M);
    expect(taskId).toBeTruthy();
    await lookedAfterBy(w, "K2");
    expect((await poll(w, { ...ABLE, claims: [taskId] })).granted ?? []).toEqual([]);
    // The mark names its task, so one that never went is no invitation to whoever reads it.
    const known = await as(w, PERSON.K2, (c) => readRelations(c, [w.contacts.M]));
    expect(known[w.contacts.M], "K2 knows nothing of M").toBeDefined();
    expect(known[w.contacts.M], "an invitation nobody sent is marked").not.toHaveProperty(
      "invitation",
    );
    await look(w, PERSON.K2, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    expect(
      (await invite(w, PERSON.K2, M)).taskId,
      "K2 waits for an invitation that never went",
    ).toBeTruthy();
  });

  it("a message K was writing when M went away is refused at the press, and leaves no line", async () => {
    const w = await buyerWorld("dang_viet");
    worlds.push(w);
    await rows(w, "update conversations set last_in_seq = 1 where company_id = $1", [w.A]);
    await poll(w, ABLE);
    await lookedAfterBy(w, "K2");
    expect((await send(w, PERSON.K, w.conversations.M, "[lời đang viết]")).why).toBe("not-allowed");
    expect(
      await rows(w, "select 1 from conversation_entries where text = '[lời đang viết]'"),
    ).toEqual([]);
  });
});
