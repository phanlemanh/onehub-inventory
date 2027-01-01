// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E9), migrations 082 to 084 on this lane's Postgres: the personal data of a buyer.
//   «mot vong» — K looks M up, invites them, writes a note and a message: what the service is handed, word by word.
//   «hai phut» — the name on Zalo, the picture and the greeting: read for two minutes, by nobody after, gone at the next call.
//   «vai cua dich vu» — the tables the service may read at all, and what the approved list says it may not do, with a buyer.
//   «xoa» — M is erased while a message and an invitation wait.
// The same for owners is of ZL-2 and ZL-4 (hop-thu-*, ket-ban*); the log of both sides and the customer page are the browser's.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { readRelations } from "@/modules/messaging/relation-store";
import { readServiceRequest } from "@/modules/messaging/service-request";

import { dropWorld, type World } from "./bang-quyen-world";
import { asService } from "./giao-world";
import {
  ABLE,
  as,
  bring,
  call,
  carryOut,
  code,
  eraseContact,
  invite,
  look,
  lookUp,
  message,
  pass,
  poll,
  readTask,
  rows,
  RUN,
  saw,
  SERVICE,
  send,
} from "./hop-thu-world";
import type { Reader } from "./khach-bang";
import { doors } from "./khach-doors";
import { buyerWorld, PERSON, PHONES, zaloOf, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`du_lieu_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  return w;
}
/** Words found nowhere else, so that each one tells where it came from. */
const SAID = "[lời chờ gửi]";
const NOTE = "[ghi chú kín]";
const HELLO = "[lời chào]";
const CAME = "[tin M gửi]";
const ZALO_NAME = "[Tên] trên Zalo";
const PICTURE = "https://anh.example.test/m.jpg";

const note = (w: BuyerWorld) =>
  as(w, PERSON.K, (c) =>
    c.query(
      `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, request_id)
       values ($1, $2, 'note', $3, $4, '[Tên]', gen_random_uuid())`,
      [w.A, w.conversations.M, NOTE, w.id[PERSON.K]],
    ),
  );
/** Everything the doors tell a person of M: the task, the marks, the list and the conversation. */
const told = async (w: BuyerWorld, who: Reader, taskId: string) =>
  JSON.stringify([
    await readTask(w, PERSON[who], taskId),
    await as(w, PERSON[who], (c) => readRelations(c, [w.contacts.M])),
    await doors(w).list(who),
    await doors(w).read(who, w.conversations.M),
  ]);
/** The tables a text is found in, over the whole database. */
async function where(w: World, text: string): Promise<string[]> {
  const tables = await rows<{ t: string }>(
    w,
    `select format('%I.%I', n.nspname, c.relname) as t from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where c.relkind in ('r', 'p') and n.nspname in ('public', 'app', 'identity') order by 1`,
  );
  const found: string[] = [];
  for (const { t } of tables) {
    const [row] = await rows<{ n: number }>(
      w,
      `select count(*)::int as n from ${t} x where strpos(x::text, $1) > 0`,
      [text],
    );
    if (row!.n > 0) found.push(t);
  }
  return found;
}

describe("mot vong", () => {
  it("the service is handed the number, the greeting and the words, one of each, and nothing else of the buyer or of K", async () => {
    const w = await make("vong");
    await bring(w, await message(w, zaloOf("M"), CAME));
    await note(w);
    const handed: string[] = [];
    /** The service asks, is granted what waits, and does it. */
    const work = async (taskId: string, result: Parameters<typeof carryOut>[2]) => {
      const offered = await poll(w, ABLE);
      const granted = await poll(w, { ...ABLE, claims: [taskId] });
      expect(granted.granted?.map((g) => g.taskId)).toEqual([taskId]);
      handed.push(JSON.stringify(offered), JSON.stringify(granted));
      handed.push(JSON.stringify(await poll(w, { ...ABLE, results: [{ taskId, ...result }] })));
    };
    const found = await lookUp(w, PERSON.K, PHONES.M, { contactId: w.contacts.M });
    await work(found.taskId, saw(zaloOf("M"), "none"));
    const asked = await invite(w, PERSON.K, w.conversations.M, { greeting: HELLO });
    await work(asked.taskId, { outcome: "done", kind: "ask-friend", now: "asked" } as never);
    const sent = await send(w, PERSON.K, w.conversations.M, SAID);
    await work(sent.taskId, { outcome: "done", kind: "send-text", messageRef: "da-gui" });

    const all = handed.join("\n");
    const times = (text: string) => all.split(text).length - 1;
    expect(times(NOTE), "a note reached the service").toBe(0);
    expect(times(CAME), "a line of the past reached the service").toBe(0);
    expect(times("[Tên]"), "a name reached the service").toBe(0);
    expect(times(w.id[PERSON.K]), "who pressed reached the service").toBe(0);
    expect(times(w.contacts.M), "whose number it is reached the service").toBe(0);
    for (const once of [PHONES.M, HELLO, SAID]) expect(times(once), once).toBeGreaterThan(0);
    expect(all).not.toMatch(/buyer|Buyer|transaction/);
  });
});

describe("hai phut", () => {
  it("the name and the picture on Zalo are read for two minutes, and are gone from the database at the next call", async () => {
    const w = await make("hai_phut");
    const { taskId } = await lookUp(w, PERSON.K, PHONES.M, { contactId: w.contacts.M, card: true });
    await carryOut(w, taskId, {
      ...saw(zaloOf("M"), "none"),
      ...{ name: ZALO_NAME, avatarUrl: PICTURE },
    } as never);
    const seen = async () => JSON.stringify(await readTask(w, PERSON.K, taskId));
    for (const text of [ZALO_NAME, PICTURE])
      expect(await seen(), "not read while it may be").toContain(text);
    expect(
      JSON.stringify(await readTask(w, PERSON.K2, taskId)),
      "K2 reads what K looked up",
    ).not.toContain(ZALO_NAME);
    await pass(w, 121);
    expect(await seen(), "still read after two minutes").not.toContain(ZALO_NAME);
    expect(await seen(), "still read after two minutes").not.toContain(PICTURE);
    for (const who of ["K", "T"] as const)
      for (const text of [ZALO_NAME, PICTURE])
        expect(await told(w, who, taskId), `${who} still reads it`).not.toContain(text);
    await poll(w, ABLE);
    expect(await where(w, ZALO_NAME), "name kept").toEqual([]);
    expect(await where(w, PICTURE), "picture kept").toEqual([]);
  });

  it("the greeting of an invitation is gone two minutes after it ended", async () => {
    const w = await make("loi_chao");
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw(zaloOf("M"), "none"));
    const { taskId } = await invite(w, PERSON.K, w.conversations.M, { greeting: HELLO });
    expect(await where(w, HELLO)).toEqual(["public.messaging_tasks"]);
    await carryOut(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" } as never);
    expect(await where(w, HELLO), "gone while it may be kept").toEqual(["public.messaging_tasks"]);
    await pass(w, 121);
    for (const who of ["K", "T"] as const)
      expect(await told(w, who, taskId), `${who} reads the greeting`).not.toContain(HELLO);
    await poll(w, ABLE);
    expect(await where(w, HELLO), "greeting kept").toEqual([]);
  });
});

describe("vai cua dich vu", () => {
  it("reads no table outside the approved ones", async () => {
    const w = await make("bang");
    const open = await rows<{ t: string }>(
      w,
      `select c.relname as t from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where c.relkind in ('r', 'p', 'v', 'm') and n.nspname in ('public', 'identity')
          and has_any_column_privilege('quy_hang_messaging', c.oid, 'SELECT') order by 1`,
    );
    // Those of ZL-1 to ZL-4 and no other: neither of the two tables of this row, no contact, no unit, no member.
    expect(open.map((r) => r.t)).toEqual([
      ...["contact_numbers", "conversation_entries", "conversation_viewers", "conversations"],
      ...[
        "messaging_channel_codes",
        "messaging_channels",
        "messaging_relations",
        "messaging_tasks",
      ],
      ...["number_lookups"],
    ]);
  });

  it("with a buyer as with an owner: changes and removes no line, makes none that goes out, touches no note", async () => {
    const w = await make("khong_lam");
    await note(w);
    const M = w.conversations.M;
    const refused: Record<string, string> = {
      "change the words of a line": `update conversation_entries set text = 'x' where conversation_id = '${M}'`,
      "read the contacts": "select full_name from contacts",
      "read the units": "select id from listings",
      "read who owns what": "select contact_id from listing_owners",
      "read the members": "select name from company_members",
      "read whose side a line is on": "select transaction_side from conversation_entries",
      "read the sides": "select status from conversation_sides",
      "read which tasks are of buyers": "select task_id from messaging_buyer_tasks",
    };
    const went: string[] = [];
    for (const [what, sql] of Object.entries(refused))
      await asService(w, null, sql).then(
        () => went.push(what),
        (e: unknown) => expect(code(e), what).toBe("42501"),
      );
    expect(went, "the service did it").toEqual([]);
  });

  it("writes in the tables of messages alone, and of a line that went only how it ended", async () => {
    const w = await make("ghi");
    const writes = await rows<{ t: string }>(
      w,
      `select c.relname || ' ' || string_agg(q, ',' order by q) as t
         from pg_class c join pg_namespace n on n.oid = c.relnamespace, unnest(array['INSERT','UPDATE','DELETE']) q
        where n.nspname in ('public', 'app', 'identity') and c.relkind in ('r', 'v', 'm', 'p')
          and (has_table_privilege('quy_hang_messaging', c.oid, q)
               or (q <> 'DELETE' and has_any_column_privilege('quy_hang_messaging', c.oid, q)))
        group by c.relname order by 1`,
    );
    expect(writes.map((r) => r.t)).toEqual([
      "conversation_entries DELETE,INSERT,UPDATE",
      "conversation_viewers DELETE,INSERT,UPDATE",
      "conversations DELETE,INSERT,UPDATE",
      "messaging_channel_codes UPDATE",
      "messaging_channels UPDATE",
      "messaging_relations DELETE,INSERT,UPDATE",
      "messaging_tasks DELETE,INSERT,UPDATE",
      "number_lookups DELETE,INSERT,UPDATE",
    ]);
    const changed = await rows<{ c: string }>(
      w,
      `select a.attname as c from pg_attribute a
        where a.attrelid = 'conversation_entries'::regclass and a.attnum > 0 and not a.attisdropped
          and has_column_privilege('quy_hang_messaging', a.attrelid, a.attnum, 'UPDATE') order by 1`,
    );
    expect(
      changed.map((r) => r.c),
      "what the service may change of a line",
    ).toEqual(["delivery", "message_ref", "why"]);
  });

  it("asks the questions of the approved list and three about buyers, each answered by yes or no", async () => {
    const w = await make("ham");
    const asked = await rows<{ f: string; r: string }>(
      w,
      `select p.oid::regprocedure::text as f, p.prorettype::regtype::text as r
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname in ('app', 'identity') and pg_get_userbyid(p.proowner) <> 'quy_hang_messaging'
          and has_function_privilege('quy_hang_messaging', p.oid, 'execute')
          and has_schema_privilege('quy_hang_messaging', n.oid, 'usage')`,
    );
    const OF_BUYERS = [
      "app.messaging_buyer_full(uuid,uuid,text)",
      "app.messaging_buyer_has_room(uuid,text)",
      "app.messaging_told_why(uuid)",
    ];
    // Row ZL-5: whether somebody may write first, which its migration 079 lets the service ask.
    const OF_THE_FIRST_WORD = ["app.messaging_may_go_first(uuid,uuid)"];
    // Its migration 078: whether the person who pressed still keeps the unit a message asks about; it says so in one word.
    const OF_A_UNIT = "app.messaging_ask_refusal(uuid,uuid,uuid,uuid)";
    // Row ZL-3 (migration 077): who of the people named still may read, so that nobody else is told to have it open; ids only.
    // Row ZL-7 (migration 081): whether the unit of a message is still what it was at the press; nothing, or one reason.
    const OF_THE_OTHER_ROWS = [
      "app.messaging_who_may_read(uuid,uuid[])",
      "app.unit_card_refusal_at_grant(uuid,uuid,uuid,uuid)",
    ];
    expect(asked.map((a) => a.f).sort(), "the service asks something else").toEqual(
      [
        ...["app.company_admin_names()", "app.contact_number_ids(uuid,uuid,text)"],
        ...[
          "app.contact_phones(uuid)",
          "app.conversations_in_charge()",
          "app.current_company_id()",
        ],
        ...["app.messaging_clean_codes()", "app.messaging_contact_for_phone(uuid,text,uuid)"],
        "app.messaging_contact_removed(uuid,uuid)",
        "app.messaging_kept(uuid,uuid,timestamp with time zone)",
        ...["app.messaging_numbers(uuid,uuid)", "app.messaging_people(uuid)"],
        "app.messaging_pointed(uuid,uuid[])",
        "app.messaging_sides(uuid,uuid,timestamp with time zone)",
        "app.messaging_still_allowed(uuid,uuid,uuid,text,uuid,text)",
        ...["app.messaging_task_still_stands(uuid)", "identity.session_user_id()"],
        ...[...OF_BUYERS, ...OF_THE_FIRST_WORD, OF_A_UNIT, ...OF_THE_OTHER_ROWS],
      ].sort(),
    );
    for (const f of [...OF_BUYERS, ...OF_THE_FIRST_WORD])
      expect(asked.find((a) => a.f === f)!.r, f).toBe("boolean");
    expect(asked.find((a) => a.f === OF_A_UNIT)!.r).toBe("text");
  });

  it("tries at its own door what it may not do: no line changes, none goes out, and nothing of another brokerage", async () => {
    const w = await make("thu_cua");
    const M = w.conversations.M;
    const came = await message(w, zaloOf("M"), CAME);
    await bring(w, came);
    await note(w);
    const { taskId } = await send(w, PERSON.K, M, SAID);
    const lines = () =>
      rows<{ id: string; kind: string }>(
        w,
        `select id, kind, text, author_user_id, author_name, delivery, message_ref from conversation_entries
          where conversation_id = $1 order by seq`,
        [M],
      );
    const before = await lines();
    // Zalo gives one message twice, the second time with other words.
    await bring(w, { ...came, body: { kind: "text", text: "[lời đã sửa]" } });
    expect(await lines(), "a line was changed").toEqual(before);
    // It says of a note, and of a line that came, that Zalo took them.
    const settled = before
      .filter((line) => line.kind !== "out")
      .map(({ id }) => ({
        taskId: id,
        outcome: "done" as const,
        kind: "send-text" as const,
        messageRef: "gia-mao",
      }));
    await poll(w, { ...ABLE, results: settled });
    expect(await lines(), "a note was touched").toEqual(before);
    // It says who wrote a message, and that it went out: one more line that came, from nobody of the brokerage.
    const claimed = await message(w, zaloOf("M"), "[lời giả người của sàn]");
    await bring(w, { ...claimed, kind: "out", author: w.id[PERSON.K] } as never);
    const more = (await lines()).slice(before.length);
    expect(more, "the service made a line that goes out").toMatchObject([
      { kind: "in", author_user_id: null, author_name: null, delivery: null },
    ]);
    // Work of A for a service that holds the other brokerage alone.
    const { granted } = await call(w, {
      ...ABLE,
      run: RUN,
      holds: [{ companyId: w.B, generation: 1 }],
      claims: [taskId],
    });
    expect(granted ?? [], "work of another brokerage").toEqual([]);

    const asks = (more: object) =>
      readServiceRequest(
        new Request("http://127.0.0.1:3485/x", {
          method: "POST",
          body: JSON.stringify({
            instance: SERVICE,
            holds: [],
            channels: [],
            attempts: [],
            ...more,
          }),
        }),
      );
    expect(await asks({}), "a plain call is refused").not.toBeNull();
    for (const [what, body] of Object.entries({
      "remove a line": { remove: [before[0]!.id] },
      "write a line": { entries: [{ conversationId: M, kind: "out", text: "x" }] },
      "read the past": { history: M },
      "read the notes": { notes: M },
      "read the contacts": { contacts: true },
    }))
      expect(await asks(body), what).toBeNull();
    const run = randomUUID();
    expect((await asks({ run, messages: [{ ...claimed, kind: "out" }] }))?.messages).toEqual([
      { messageRef: claimed.messageRef },
    ]);
  });
});

describe("xoa", () => {
  it("M is erased while a message and an invitation wait: nothing of them stays, and the service is given neither", async () => {
    const w = await make("xoa");
    await bring(w, await message(w, zaloOf("M"), CAME));
    await note(w);
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw(zaloOf("M"), "none"));
    const asked = await invite(w, PERSON.K, w.conversations.M, { greeting: HELLO });
    const sent = await send(w, PERSON.K, w.conversations.M, SAID);
    expect([asked.why, sent.why]).toEqual([undefined, undefined]);
    for (const text of [CAME, NOTE, SAID, HELLO, zaloOf("M")])
      expect(await where(w, text), `${text} before`).not.toEqual([]);

    await eraseContact(w, w.contacts.M);

    for (const text of [CAME, NOTE, SAID, HELLO, zaloOf("M")])
      expect(await where(w, text), `${text} is kept`).toEqual([]);
    expect(
      await rows(w, "select 1 from conversations where zalo_user = $1", [zaloOf("M")]),
    ).toEqual([]);
    expect(
      await rows(w, "select 1 from conversation_sides where conversation_id = $1", [
        w.conversations.M,
      ]),
    ).toEqual([]);
    expect(await where(w, w.conversations.M), "the conversation is named somewhere").toEqual([]);
    const next = await poll(w, { ...ABLE, claims: [asked.taskId, sent.taskId] });
    expect(next.granted ?? [], "a call after the erasure").toEqual([]);
    expect(next.offers ?? []).toEqual([]);
    const tasks = [asked.taskId, sent.taskId];
    expect(
      await rows(w, "select id, state from messaging_tasks where id = any ($1)", [tasks]),
      "a task outlived the erasure",
    ).toEqual([]);
    for (const taskId of tasks) expect(await readTask(w, PERSON.K, taskId)).toBeNull();
  });
});
