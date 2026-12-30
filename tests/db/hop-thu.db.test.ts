// Row ZL-2 (hop-thu-doc-va-tra-loi, evals E1-E5), migration 072 on this lane's Postgres: who reads and writes a conversation
// with an owner, and where it goes when the unit, the contact or the number changes.
//   «ai doc duoc» — role × table × command against the table written here; the keeper of the unit of now, and nobody else.
//   «tin di va ghi chu» — no way to an outgoing message but the one function, and none from a note to Zalo.
//   «ten nguoi viet» — a message and a note carry the name of the person who writes, or they are refused.
//   «theo lien he» — merge, erase, a number removed; and a company without Zalo does not notice any of it.
//   «vai cua dich vu» — what the role behind the functions can reach, compared with the catalog.
//   «mo hinh khop bang» — the three entities of the ontology say what the three tables say.
import { execFileSync } from "node:child_process";

import { afterEach, describe, expect, it, vi } from "vitest";

import { addNote } from "@/modules/messaging/conversation-store";
import { placeTask } from "@/modules/messaging/tasks";

import { asPerson, dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  as,
  bring,
  contact,
  conversationOf,
  disown,
  handOver,
  inbox,
  lookUp,
  mergeContacts,
  message,
  nameOf,
  one,
  outcome,
  own,
  pass,
  phones,
  PHONE,
  poll,
  recognise,
  rows,
  send,
  talk,
  unit,
  inboxWorld,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(suffix);
  worlds.push(w);
  return w;
}

const note = (w: World, who: Person, conversation: string, author: Person = who) =>
  as(w, who, (c) =>
    c.query(
      `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
       select $1, $2, 'note', $3, name, 'Chủ muốn bán nhanh', gen_random_uuid()
         from company_members where user_id = $3`,
      [w.A, conversation, w.id[author]],
    ),
  );
const rename = (w: World, who: Person, name: string) =>
  w.db.owner.query("update company_members set name = $2 where user_id = $1", [w.id[who], name]);
/** What a person sees: the kind and author of each entry, in order. */
const seen = async (w: World, who: Person) =>
  (
    (await as(w, who, (c) =>
      c.query("select kind, author_name from conversation_entries order by seq"),
    )) as { rows: { kind: string; author_name: string | null }[] }
  ).rows.map((r) => (r.author_name ? `${r.kind} ${r.author_name}` : r.kind));

describe("ai doc duoc", () => {
  type Command = (w: World, talk: { conversation: string; entry: string }) => [string, unknown[]];
  const COMMANDS: Record<string, Command> = {
    "conversations select": () => ["select id from conversations", []],
    "conversations insert": () => [
      `insert into conversations (company_id, channel_id, account, zalo_user)
       select company_id, id, 'x', 'x' from messaging_channels`,
      [],
    ],
    "conversations update": () => ["update conversations set status = 'done'", []],
    "conversations delete": () => ["delete from conversations", []],
    "entries select": () => ["select id from conversation_entries", []],
    "entries insert": (w, { conversation }) => [
      `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
       values ($1, $2, 'note', current_setting('app.user_id')::uuid, '[Tên]', 'ghi chú', gen_random_uuid())`,
      [w.A, conversation],
    ],
    "entries update": () => ["update conversation_entries set text = 'khác'", []],
    "entries delete": () => ["delete from conversation_entries", []],
    "tasks select": () => ["select id from messaging_tasks", []],
    "tasks insert": (w, { entry }) => [
      `insert into messaging_tasks (company_id, kind, entry_id) values ($1, 'send-text', $2)`,
      [w.A, entry],
    ],
    "tasks update": () => ["update messaging_tasks set state = 'waiting'", []],
    "tasks delete": () => ["delete from messaging_tasks", []],
  };
  const NO = "42501";
  // Row ZL-3 (migration 074): the team lead and the company admin have every conversation of the company.
  // [the agent who keeps the unit, another agent, buyer agent, team lead, company admin, company B's admin]
  const WANT: Record<string, unknown[]> = {
    "conversations select": [1, 0, 0, 1, 1, 0],
    "conversations insert": [NO, NO, NO, NO, NO, NO],
    "conversations update": [1, 0, 0, 1, 1, 0],
    "conversations delete": [NO, NO, NO, NO, NO, NO],
    "entries select": [1, 0, 0, 1, 1, 0],
    "entries insert": [1, NO, NO, 1, 1, NO],
    "entries update": [NO, NO, NO, NO, NO, NO],
    "entries delete": [NO, NO, NO, NO, NO, NO],
    // How a task ended is read through app.messaging_read_task only.
    "tasks select": [NO, NO, NO, NO, NO, NO],
    "tasks insert": [NO, NO, NO, NO, NO, NO],
    "tasks update": [NO, NO, NO, NO, NO, NO],
    "tasks delete": [NO, NO, NO, NO, NO, NO],
  };

  it("each command of each role is what the table says", async () => {
    const w = await make("quyen");
    const { conversation } = await talk(w);
    const { id: entry } = await one<{ id: string }>(w, "select id from conversation_entries");
    const people: [Person, string][] = [
      ["LA", w.A],
      ["X", w.A],
      ["BA", w.A],
      ["TL", w.A],
      ["CA", w.A],
      ["Y", w.B],
    ];
    const got: Record<string, unknown[]> = {};
    for (const [name, command] of Object.entries(COMMANDS)) {
      got[name] = [];
      for (const [who, company] of people) {
        const [sql, values] = command(w, { conversation, entry });
        got[name].push(await outcome(asPerson(w, who, company, (c) => c.query(sql, values))));
      }
    }
    expect(got).toEqual(WANT);
  });

  it("a conversation follows the unit: its new keeper reads every line, names and notes, and the old one none", async () => {
    const w = await make("doi_nguoi");
    await rename(w, "LA", "[Tên] LA");
    const { conversation, listing } = await talk(w);
    await note(w, "LA", conversation);
    await send(w, "LA", conversation, "Còn anh nhé");
    const all = ["in", "note [Tên] LA", "out [Tên] LA"];
    expect(await seen(w, "LA")).toEqual(all);
    expect(await seen(w, "X"), "X reads it").toEqual([]);
    await handOver(w, listing, "X");
    expect(await seen(w, "X")).toEqual(all);
    expect(await seen(w, "LA"), "LA still reads it").toEqual([]);
  });

  it("two keepers of two units of one owner read the same conversation", async () => {
    const w = await make("hai_can");
    const { owner } = await talk(w);
    await unit(w, "X", owner);
    expect(await seen(w, "LA")).toEqual(["in"]);
    expect(await seen(w, "X")).toEqual(["in"]);
  });

  it("an owner of no unit is read by no list agent, and by the keeper again once they own one", async () => {
    const w = await make("go_chu");
    const { owner, listing } = await talk(w);
    await disown(w, owner);
    for (const who of ["LA", "X"] as const) expect(await seen(w, who)).toEqual([]);
    for (const who of ["TL", "CA"] as const) expect(await seen(w, who)).toEqual(["in"]);
    expect(await rows(w, "select 1 from conversation_entries")).toHaveLength(1);
    await own(w, owner, listing);
    expect(await seen(w, "LA")).toEqual(["in"]);
  });

  it("a removed unit opens nothing, nor does someone who has not been recognised", async () => {
    const w = await make("can_da_xoa");
    const { listing } = await talk(w);
    await bring(w, await message(w, "u-la", "Chào sàn"));
    expect((await conversationOf(w, "u-la")).contact_id).toBeNull();
    expect(await seen(w, "LA"), "LA reads a stranger").toEqual(["in"]);
    const removed = await as(w, "TL", (c) =>
      c.query(
        "select code from app.remove_listing($1, (select version from listings where id = $1))",
        [listing],
      ),
    );
    expect(removed.rows).toEqual([{ code: "ok" }]);
    expect(await seen(w, "LA")).toEqual([]);
  });

  it("«Xong» counts only for the last message the person saw", async () => {
    const w = await make("xong");
    const { conversation } = await talk(w);
    // Row ZL-8a: each side of a conversation is waiting or done by itself; an owner's is «list».
    const side = () =>
      one<{ status: string; last_in_seq: string }>(
        w,
        "select status, last_in_seq from conversation_sides where conversation_id = $1 and transaction_side = 'list'",
        [conversation],
      );
    const { last_in_seq: saw } = await side();
    const done = () =>
      as(w, "LA", (c) =>
        c.query(
          `update conversation_sides set status = 'done'
            where conversation_id = $1 and transaction_side = 'list' and last_in_seq is not distinct from $2`,
          [conversation, saw],
        ),
      );
    expect((await done()).rowCount).toBe(1);
    await bring(w, await message(w, "u1", "Alo?"));
    expect((await side()).status).toBe("open");
    expect((await done()).rowCount).toBe(0);
    expect((await side()).status).toBe("open");
  });
});

describe("tin di va ghi chu", () => {
  it("the API role writes notes in the person's own name, and nothing else", async () => {
    const w = await make("ghi_chu");
    const { conversation } = await talk(w);
    const insert = (columns: string, values: string) =>
      outcome(
        asPerson(w, "LA", w.A, (c) =>
          c.query(
            `insert into conversation_entries (company_id, conversation_id, text, ${columns})
             values ('${w.A}', '${conversation}', 'chữ', ${values})`,
          ),
        ),
      );
    const me = `'${w.id.LA}', '[Tên]'`;
    expect(
      await insert(
        "kind, author_user_id, author_name, request_id",
        `'note', ${me}, gen_random_uuid()`,
      ),
    ).toBe(1);
    expect(await insert("kind, author_user_id, author_name", `'out', ${me}`)).toBe("42501");
    expect(
      await insert("kind, author_user_id, author_name, delivery", `'out', ${me}, 'sending'`),
    ).toBe("42501");
    expect(await insert("kind", "'note'")).toBe("42501");
    expect(await insert("kind, message_ref", "'in', 'x'")).toBe("42501");
    expect(await insert("kind, author_user_id, author_name", `'note', '${w.id.X}', '[Tên]'`)).toBe(
      "42501",
    );
  });

  describe("ten nguoi viet", () => {
    const REFUSED = "conversation_entries: not the name of the person who writes";
    const refusal = (run: Promise<unknown>) =>
      run.then(
        () => "stored",
        (e: Error) => e.message,
      );
    /** A note and a message by LA under `name`, straight at the database. */
    const both = async (w: World, conversation: string, name: string) => [
      await refusal(
        as(w, "LA", (c) =>
          c.query(
            `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
             values ($1, $2, 'note', $3, $4, 'chữ', gen_random_uuid())`,
            [w.A, conversation, w.id.LA, name],
          ),
        ),
      ),
      await refusal(send(w, "LA", conversation, "chữ", { author: name })),
    ];

    it("a message or a note under another person's name is refused, and leaves no line and no task", async () => {
      const w = await make("ten_khac");
      await rename(w, "LA", "[Tên] LA");
      await rename(w, "X", "[Tên] X");
      const { conversation } = await talk(w);
      expect(await both(w, conversation, "[Tên] X")).toEqual([REFUSED, REFUSED]);
      // What stands where the person has no name on record.
      expect(await both(w, conversation, "—")).toEqual([REFUSED, REFUSED]);
      expect(await seen(w, "LA")).toEqual(["in"]);
      expect(await rows(w, "select 1 from messaging_tasks where kind = 'send-text'")).toEqual([]);
      expect(await both(w, conversation, "[Tên] LA")).toEqual(["stored", "stored"]);
    });

    it("the check reads the members itself, whichever role writes, and nobody can call it", async () => {
      const w = await make("ten_ai_doc");
      const f = "'app.messaging_author_name()'";
      expect(
        await one(
          w,
          `select pg_get_userbyid(proowner) as owner, prosecdef as own_rights,
                  has_function_privilege('quy_hang_app', oid, 'execute')
                    or has_function_privilege('quy_hang_messaging', oid, 'execute') as callable,
                  has_any_column_privilege('quy_hang_messaging', 'company_members', 'select') as service_reads
             from pg_proc where oid = ${f}::regprocedure`,
        ),
      ).toEqual({
        owner: "quy_hang_identity",
        own_rights: true,
        callable: false,
        service_reads: false,
      });
      const { conversation } = await talk(w);
      const name = await nameOf(w, "LA");
      expect(await both(w, conversation, name)).toEqual(["stored", "stored"]);
      // Under the rights of whoever writes it could not answer: the service's role reads no member.
      await w.db.owner.query("alter function app.messaging_author_name() security invoker");
      await w.db.owner.query(`grant execute on function app.messaging_author_name() to public`);
      expect(await both(w, conversation, name)).toEqual([
        "stored",
        "permission denied for table company_members",
      ]);
    });

    it("a name of the other company is not a name here", async () => {
      const w = await make("ten_san_khac");
      await w.db.owner.query(
        "update company_members set name = '[Tên] ' || case company_id when $1 then 'A' else 'B' end where user_id = $2",
        [w.A, w.id.X],
      );
      const { conversation, listing } = await talk(w);
      await handOver(w, listing, "X");
      const write = (author: string) => refusal(send(w, "X", conversation, "chữ", { author }));
      expect([await write("[Tên] B"), await write("[Tên] A")]).toEqual([REFUSED, "stored"]);
    });

    it("a person renamed in the middle writes on under the new name; the lines before keep the old one", async () => {
      const w = await make("doi_ten");
      await rename(w, "LA", "[Tên] cũ");
      const { conversation } = await talk(w);
      const write = () =>
        as(w, "LA", async (c) => {
          const who = { userId: w.id.LA, companyId: w.A };
          const written = { requestId: crypto.randomUUID(), text: "chữ" };
          return [
            typeof (await addNote(c, who, conversation, written)),
            (
              await placeTask(c, {
                kind: "send-text",
                conversationId: conversation,
                text: "chữ",
                requestId: crypto.randomUUID(),
              })
            ).placed,
          ];
        });
      expect(await write()).toEqual(["object", true]);
      await rename(w, "LA", "[Tên] mới");
      expect(await write()).toEqual(["object", true]);
      expect(await seen(w, "LA")).toEqual([
        "in",
        "note [Tên] cũ",
        "out [Tên] cũ",
        "note [Tên] mới",
        "out [Tên] mới",
      ]);
    });

    it("a note sent again after its writer was renamed is the note kept the first time", async () => {
      const w = await make("doi_ten_gui_lai");
      await rename(w, "LA", "[Tên] cũ");
      const { conversation } = await talk(w);
      const written = { requestId: crypto.randomUUID(), text: "chữ" };
      const write = () =>
        as(w, "LA", (c) => addNote(c, { userId: w.id.LA, companyId: w.A }, conversation, written));
      const first = await write();
      await rename(w, "LA", "[Tên] mới");
      expect(await write()).toEqual(first);
      // Sent again under the name read before the change: nothing new is kept, so no name is asked.
      const again = as(w, "LA", (c) =>
        c.query(
          `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
           values ($1, $2, 'note', $3, '[Tên] cũ', 'chữ', $4) on conflict (company_id, request_id) do nothing`,
          [w.A, conversation, w.id.LA, written.requestId],
        ),
      );
      expect(await refusal(again)).toBe("stored");
      expect(await seen(w, "LA")).toEqual(["in", "note [Tên] cũ"]);
    });

    it("what an owner of a unit writes asks nobody's name", async () => {
      const w = await make("ten_tin_toi");
      const { conversation } = await talk(w);
      await rename(w, "LA", "[Tên] LA");
      await w.db.owner.query(
        `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
         values ($1, $2, 'in', 'chữ', 'm-ten')`,
        [w.A, conversation],
      );
      expect(await seen(w, "LA")).toEqual(["in", "in"]);
    });
  });

  it("no role turns a note into a message, nor gives one to Zalo", async () => {
    const w = await make("ghi_chu_khong_di");
    const { conversation } = await talk(w);
    await note(w, "LA", conversation);
    const { id } = await one<{ id: string }>(
      w,
      "select id from conversation_entries where kind = 'note'",
    );
    const turn = "update conversation_entries set kind = 'out', delivery = 'sending' where id = $1";
    const give = `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, zalo_user, entry_id)
                  select company_id, id, account, 'send-text', $2, gen_random_uuid(), 'u1', $1 from messaging_channels`;
    for (const [sql, values] of [
      [turn, [id]],
      [give, [id, w.id.LA]],
    ] as const) {
      expect(await outcome(asPerson(w, "LA", w.A, (c) => c.query(sql, [...values])))).toBe("42501");
      await w.db.owner.query("begin; set local role quy_hang_messaging");
      const refused = await outcome(w.db.owner.query(sql, [...values]));
      await w.db.owner.query("rollback");
      expect(refused, "note can be sent").toBe(sql === turn ? "42501" : "23503");
    }
  });

  it("the shape of a row: an author where a person writes, a delivery only on what goes out", async () => {
    const w = await make("khuon_dong");
    const { conversation } = await talk(w);
    const insert = (columns: string, values: string) =>
      outcome(
        w.db.owner.query(
          `insert into conversation_entries (company_id, conversation_id, ${columns})
           values ('${w.A}', '${conversation}', ${values})`,
        ),
      );
    const me = `'${w.id.LA}', '[Tên]', gen_random_uuid()`;
    const by = "author_user_id, author_name, request_id";
    for (const [columns, values] of [
      ["kind, text, delivery", "'out', 'chữ', 'sending'"],
      [`kind, text, ${by}`, `'out', 'chữ', ${me}`],
      [`kind, text, delivery, ${by}`, `'note', 'chữ', 'sending', ${me}`],
      [`kind, text, delivery, ${by}`, `'out', '  ', 'sending', ${me}`],
      [`kind, text, delivery, ${by}`, `'out', repeat('a', 2001), 'sending', ${me}`],
      [`kind, body, delivery, ${by}`, `'out', 'photo', 'sending', ${me}`],
      ["kind, text", "'in', 'chữ'"],
    ] as const)
      expect(await insert(columns, values), `${columns}: ${values.slice(0, 40)}`).toBe("23514");
    expect(
      await insert(`kind, text, delivery, ${by}`, `'out', repeat('a', 2000), 'sending', ${me}`),
    ).toBe(1);
  });
});

describe("theo lien he", () => {
  const erase = async (w: World, id: string) => {
    const { version } = await one<{ version: number }>(
      w,
      "select version from contacts where id = $1",
      [id],
    );
    const done = (await as(w, "TL", (c) =>
      c.query("select code from app.erase_contact($1, $2, current_date - 1)", [id, version]),
    )) as { rows: { code: string }[] };
    expect(done.rows).toEqual([{ code: "ok" }]);
  };
  /** Every row of the three tables that says something of this person. */
  const left = async (w: World, user: string, phone: string) =>
    (
      await rows(
        w,
        `select 1 from conversations where zalo_user = $1
         union all select 1 from messaging_tasks where zalo_user = $1 or phone = $2`,
        [user, phone],
      )
    ).length;

  it("a merge takes the conversation along, and the erase of the one who stays finds it", async () => {
    const w = await make("gop");
    const { owner, conversation } = await talk(w);
    const keep = await contact(w, ["0900000002"]);
    await unit(w, "X", keep);
    await mergeContacts(w, owner, keep);
    expect((await conversationOf(w, "u1")).contact_id).toBe(keep);
    expect(await seen(w, "X")).toEqual(["in"]);
    await erase(w, keep);
    expect(await rows(w, "select 1 from conversations where id = $1", [conversation])).toEqual([]);
    expect(await rows(w, "select 1 from conversation_entries")).toEqual([]);
    expect(await left(w, "u1", PHONE)).toBe(0);
  });

  it("an erase leaves no row of the person, and a message from before does not bring them back", async () => {
    const w = await make("xoa");
    const { owner, conversation } = await talk(w);
    await note(w, "LA", conversation);
    const waiting = await send(w, "LA", conversation, "Còn anh nhé");
    const other = await talk(w, "u2", "0900000002");
    await erase(w, owner);
    expect(await left(w, "u1", PHONE)).toBe(0);
    expect(await rows(w, "select conversation_id from conversation_entries")).toEqual([
      { conversation_id: other.conversation },
    ]);
    // The service still asks for the task that is gone: it is over, so that it lets go of it.
    expect((await poll(w, { claims: [waiting.taskId] })).settled).toEqual([waiting.taskId]);

    const old = await message(w, "u1", "tin cũ", { agoMs: 60_000 });
    await w.db.owner.query(
      "update messaging_channels set account_since = now() - interval '1 day'",
    );
    expect((await bring(w, old)).received).toEqual([old.messageRef]);
    expect(await left(w, "u1", PHONE)).toBe(0);
    // Someone we do talk with is caught up all the same.
    await bring(w, await message(w, "u2", "tin cũ", { agoMs: 60_000 }));
    expect(await rows(w, "select 1 from conversation_entries")).toHaveLength(2);
    // Written after the erase: a new person to us.
    await pass(w, 5);
    await bring(w, await message(w, "u1", "tin mới"));
    expect((await conversationOf(w, "u1")).contact_id).toBeNull();
  });

  // Known limit 1 of the contract, held as it is: the connection remembers the time of its last erase, not whose data it was.
  it("an erase also lets go what anyone without a conversation wrote before it and brings after, and nothing says so", async () => {
    const w = await make("xoa_nguoi_khac");
    const { owner } = await talk(w);
    await w.db.owner.query(
      "update messaging_channels set account_since = now() - interval '1 day'",
    );
    const words = async (user: string) =>
      rows(
        w,
        `select e.text from conversation_entries e join conversations v on v.id = e.conversation_id
          where v.zalo_user = $1 order by e.seq`,
        [user],
      );
    // The same late message, before any erase: kept.
    await bring(w, await message(w, "u-truoc", "tin tới muộn", { agoMs: 60_000 }));
    expect(await words("u-truoc")).toEqual([{ text: "tin tới muộn" }]);

    await erase(w, owner);
    const told = () => rows(w, "select gap_from, gap_to from messaging_channels");
    const before = await told();
    const late = await message(w, "u-sau", "tin tới muộn", { agoMs: 60_000 });
    expect((await bring(w, late)).received).toEqual([late.messageRef]);
    expect(await rows(w, "select 1 from conversations where zalo_user = 'u-sau'")).toEqual([]);
    expect(await told()).toEqual(before);

    await pass(w, 5);
    await bring(w, await message(w, "u-sau", "tin mới"));
    expect(await words("u-sau")).toEqual([{ text: "tin mới" }]);
  });

  // Known limit 2 of the contract, held as it is: nothing ties someone whose number Zalo hides to the contact who asked.
  it("an erase does not reach what the person wrote under a hidden number: it stays until its 30 days are over", async () => {
    const w = await make("xoa_giau_so");
    const owner = await contact(w, [PHONE]);
    await bring(w, await message(w, "u-giau", "Anh là chủ căn này"));
    const kept = () =>
      rows(
        w,
        `select e.text from conversation_entries e join conversations v on v.id = e.conversation_id
          where v.zalo_user = 'u-giau' and v.contact_id is null`,
      );
    await erase(w, owner);
    expect(await kept()).toEqual([{ text: "Anh là chủ căn này" }]);
    await pass(w, 29 * 86_400);
    await poll(w);
    expect(await kept()).toHaveLength(1);
    await pass(w, 2 * 86_400);
    await poll(w);
    expect(await kept()).toEqual([]);
  });

  it("a number taken away locks sending until a lookup finds the same person; one added does not", async () => {
    const w = await make("doi_so");
    const { owner, conversation } = await talk(w);
    const changed = async () => (await conversationOf(w, "u1"))["phone_changed_at"] !== null;
    await phones(w, owner, [PHONE, "0900000003"]);
    expect(await changed()).toBe(false);
    await phones(w, owner, ["0900000003"]);
    expect(await changed()).toBe(true);
    expect(await send(w, "LA", conversation, "Chào anh")).toEqual({ why: "number-changed" });
    expect(await seen(w, "LA")).toEqual(["in"]);
    await recognise(w, "LA", owner, "0900000003", "u1");
    expect(await changed()).toBe(false);
    expect(await send(w, "LA", conversation, "Chào anh")).toHaveProperty("entryId");
  });

  it("a company that never connected Zalo gets the same answers and rows with the trigger and without", async () => {
    const w = await inboxWorld("khong_zalo");
    worlds.push(w);
    const story = async () => {
      const said: unknown[] = [];
      const a = await contact(w, ["0900000011"]);
      const b = await contact(w, ["0900000012", "0900000013"]);
      const say = async (run: Promise<{ rowCount: number | null }>) =>
        said.push(await outcome(run));
      await say(phones(w, b, ["0900000012"]));
      await say(phones(w, b, ["0900000012", "0900000014"]));
      await say(phones(w, b, ["0900000011"])); // someone else's number
      await say(mergeContacts(w, a, b));
      await say(phones(w, b, ["0900000012", "0900000011"]));
      await erase(w, b);
      await say(as(w, "TL", (c) => c.query("update contacts set notes = 'x' where id = $1", [b])));
      said.push(
        await rows(
          w,
          `select phones, merged_into is not null as merged, removed_at is not null as removed,
                  erased_at is not null as erased, version from contacts order by created_at, id`,
        ),
      );
      await w.db.owner.query("delete from contacts where merged_into is not null");
      await w.db.owner.query("delete from contacts");
      return said;
    };
    const withIt = await story();
    await w.db.owner.query("drop trigger messaging_follow_contact on contacts");
    expect(await story()).toEqual(withIt);
    expect(withIt).toContain("23505");
  });
});

describe("vai cua dich vu", () => {
  it("reaches the messaging tables, the ids of the numbers and the functions listed here, nothing else", async () => {
    const w = await make("vai");
    const tables = await rows<{ t: string }>(
      w,
      `select c.relname || ' ' || string_agg(q, ',' order by q) as t
         from pg_class c join pg_namespace n on n.oid = c.relnamespace,
              unnest(array['SELECT','INSERT','UPDATE','DELETE']) q
        where n.nspname in ('public', 'app', 'identity') and c.relkind in ('r', 'v', 'm', 'p')
          and (has_table_privilege('quy_hang_messaging', c.oid, q)
               or (q <> 'DELETE' and has_any_column_privilege('quy_hang_messaging', c.oid, q)))
        group by c.relname order by 1`,
    );
    expect(tables.map((r) => r.t)).toEqual([
      // Row ZL-3 (migration 074): of a number its id alone; what Zalo answered about it, and who has a conversation open.
      "contact_numbers SELECT",
      "conversation_entries DELETE,INSERT,SELECT,UPDATE",
      "conversation_viewers DELETE,INSERT,SELECT,UPDATE",
      "conversations DELETE,INSERT,SELECT,UPDATE",
      "messaging_channel_codes SELECT,UPDATE",
      "messaging_channels SELECT,UPDATE",
      // Row ZL-4 (migration 073).
      "messaging_relations DELETE,INSERT,SELECT,UPDATE",
      "messaging_tasks DELETE,INSERT,SELECT,UPDATE",
      "number_lookups DELETE,INSERT,SELECT,UPDATE",
    ]);
    const foreign = await rows<{ f: string }>(
      w,
      `select p.oid::regprocedure::text as f
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname in ('app', 'identity') and pg_get_userbyid(p.proowner) <> 'quy_hang_messaging'
          and has_function_privilege('quy_hang_messaging', p.oid, 'execute')
          and has_schema_privilege('quy_hang_messaging', n.oid, 'usage')
        order by 1`,
    );
    expect(foreign.map((r) => r.f)).toEqual([
      "app.company_admin_names()",
      // Row ZL-3 (migration 076): five narrow questions the lock asks; ids, hours and yes or no, never a number, a name or a kind.
      "app.contact_number_ids(uuid,uuid,text)",
      "app.contact_phones(uuid)",
      // Row ZL-3: this one and app.messaging_people answer in a person's session only (giao-ai-thay.db.test.ts).
      "app.conversations_in_charge()",
      "app.current_company_id()",
      // Row ZL-5 (migration 078): whether somebody still keeps a unit of this owner; yes or no, never a unit, a name or a number.
      "app.messaging_ask_refusal(uuid,uuid,uuid,uuid)",
      // Of migration 064: it touches the codes of the service's own table.
      // Row ZL-8a (082, 083), three questions with yes or no for an answer, in the session of a person only: the owner approved
      // the list on 25/12/2026 (ket-ban-va-nhan-tin-khach, section 1 of the table of rights).
      "app.messaging_buyer_full(uuid,uuid,text)",
      "app.messaging_buyer_has_room(uuid,text)",
      "app.messaging_clean_codes()",
      "app.messaging_contact_for_phone(uuid,text,uuid)",
      // Row ZL-4 (migration 073): the owner said yes on 25/12 (decision 0102).
      "app.messaging_contact_removed(uuid,uuid)",
      "app.messaging_kept(uuid,uuid,timestamp with time zone)",
      // Row ZL-5 (migration 079): whether the person of the session, or who pressed a message that waits, may write first.
      "app.messaging_may_go_first(uuid,uuid)",
      "app.messaging_numbers(uuid,uuid)",
      "app.messaging_people(uuid)",
      "app.messaging_pointed(uuid,uuid[])",
      "app.messaging_sides(uuid,uuid,timestamp with time zone)",
      // From 076 on it answers in the session of the person asked about only; at the grant the question is about the task.
      "app.messaging_still_allowed(uuid,uuid,uuid,text,uuid,text)",
      "app.messaging_task_still_stands(uuid)",
      "app.messaging_told_why(uuid)",
      // Row ZL-3 (a second file 077): which of these people still read this conversation, asked by somebody who reads it.
      "app.messaging_who_may_read(uuid,uuid[])",
      // Row ZL-7 (migration 081): whether the units of a message are still what they were at the press; nothing, or a reason of a
      // closed list, never a value (the owner's word of 2026-12-26, the-can-va-anh-chu-gui#d-20261226T005548Z-75).
      "app.unit_card_refusal_at_grant(uuid,uuid,uuid,uuid)",
      "identity.session_user_id()",
    ]);
  });

  it("is refused on contacts, units and members", async () => {
    const w = await make("vai_bi_chan");
    for (const table of ["contacts", "listings", "listing_owners", "company_members"]) {
      await w.db.owner.query("begin; set local role quy_hang_messaging");
      const got = await outcome(w.db.owner.query(`select 1 from ${table} limit 1`));
      await w.db.owner.query("rollback");
      expect(got, table).toBe("42501");
    }
  });

  // app.contact_phones is on the list above for the functions a person calls. The three cases below hold that the service,
  // which has no person's session, gets no number through it; each measure is also run against a broken copy.
  const NUMBERS = "select app.contact_phones($1) as p";
  /** What the function answers in every session that is not one person's, in the service's own role and the API role. */
  async function numbersWithoutAPerson(w: World, owner: string): Promise<string[][]> {
    const got: string[][] = [];
    for (const session of [
      { userId: "", companyId: null },
      { userId: "", companyId: w.A },
      { userId: w.id.LA, companyId: null },
    ])
      for (const role of ["quy_hang_messaging", "quy_hang_app"]) {
        await w.db.owner.query("begin");
        await w.db.owner.query(
          "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
          [session.userId, session.companyId ?? ""],
        );
        await w.db.owner.query(`set local role ${role}`);
        got.push((await w.db.owner.query(NUMBERS, [owner])).rows[0].p);
        await w.db.owner.query("rollback");
      }
    return got;
  }
  /** Rewrites a function in this world's own database; the edit must change it. */
  async function rewrite(w: World, name: string, edit: (body: string) => string) {
    const { d } = await one<{ d: string }>(w, "select pg_get_functiondef($1::regproc) as d", [
      name,
    ]);
    const after = edit(d);
    expect(after, name).not.toBe(d);
    await w.db.owner.query(after);
  }

  it("gets no number without a person's session, and the person who keeps the unit gets it", async () => {
    const w = await make("so_khong_phien");
    const { owner } = await talk(w);
    expect(await numbersWithoutAPerson(w, owner)).toEqual(Array(6).fill([]));
    const mine = await as(w, "LA", (c) => c.query(NUMBERS, [owner]));
    expect(mine.rows).toEqual([{ p: [PHONE] }]);
    // The measure sees it: a copy that answers before it asks for a person.
    await rewrite(w, "app.contact_phones", (d) =>
      d.replace(
        "return '{}'",
        "return (select string_to_array(x.phones, ', ') from public.contacts x where x.id = contact)",
      ),
    );
    expect(await numbersWithoutAPerson(w, owner)).toEqual(Array(6).fill([PHONE]));
  });

  it("is never asked by the service while it works, and the service hears only the number being looked up", async () => {
    const w = await make("so_dich_vu");
    await w.db.owner.query(
      "create table public.numbers_asked (who text); grant insert on public.numbers_asked to quy_hang_identity",
    );
    await rewrite(w, "app.contact_phones", (d) =>
      d
        .replace(/ STABLE /, " ")
        .replace(
          /\nbegin\n/i,
          "\nbegin\n  insert into public.numbers_asked values (current_setting('app.user_id', true));\n",
        ),
    );
    const asked = async () =>
      (
        await rows<{ who: string; n: number }>(
          w,
          "select coalesce(who, '') as who, count(*)::int as n from public.numbers_asked group by 1",
        )
      ).map((r) => r.who);

    const other = "0900000002";
    const owner = await contact(w, [PHONE, other]);
    await unit(w, "LA", owner);
    const { taskId } = await lookUp(w, "LA", PHONE, { contactId: owner });
    const heard = [await poll(w), await poll(w, { claims: [taskId] })];
    heard.push(
      await poll(w, {
        results: [
          { taskId, outcome: "done", kind: "find-user", found: true, user: "u1", relation: "none" },
        ],
      }),
    );
    await bring(w, await message(w, "u1", "Căn này còn không?"), await message(w, "u-la", "Chào"));
    const conversation = (await conversationOf(w, "u1")).id;
    const sent = await send(w, "LA", conversation, "Còn anh ạ");
    heard.push(await poll(w), await poll(w, { claims: [sent.taskId] }), await poll(w));

    const words = JSON.stringify(heard);
    expect(words).toContain(PHONE);
    expect(words).not.toContain(other);
    // The person who pressed asked for the numbers; nobody else did.
    expect(await asked()).toEqual([w.id.LA]);

    // The measure sees it: a copy of the service's function that asks.
    await rewrite(w, "app.messaging_service_work", (d) =>
      d.replace(/\nbegin\n/i, `\nbegin\n  perform app.contact_phones('${owner}');\n`),
    );
    await poll(w);
    expect((await asked()).sort()).toEqual(["", w.id.LA].sort());
  });

  it("no branch of the service's two functions names it, nor puts a person in the session", async () => {
    const w = await make("so_moi_nhanh");
    /** The two functions, the triggers of the messaging tables, and every function of ours any of them names. */
    async function reached(): Promise<Map<string, string>> {
      const all = new Map(
        (
          await rows<{ f: string; src: string }>(
            w,
            `select n.nspname || '.' || p.proname as f, string_agg(p.prosrc, ' ') as src
               from pg_proc p join pg_namespace n on n.oid = p.pronamespace
              where n.nspname in ('app', 'identity') group by 1`,
          )
        ).map((r) => [r.f, r.src]),
      );
      const queue = [
        "app.messaging_service_report",
        "app.messaging_service_work",
        ...(
          await rows<{ f: string }>(
            w,
            `select distinct n.nspname || '.' || p.proname as f
               from pg_trigger t join pg_proc p on p.oid = t.tgfoid join pg_namespace n on n.oid = p.pronamespace
              where not t.tgisinternal and t.tgrelid in ('conversations'::regclass, 'conversation_entries'::regclass,
                    'messaging_tasks'::regclass, 'messaging_channels'::regclass, 'messaging_channel_codes'::regclass)`,
          )
        ).map((r) => r.f),
      ];
      const found = new Map<string, string>();
      for (let f = queue.pop(); f; f = queue.pop()) {
        if (found.has(f) || !all.has(f)) continue;
        found.set(f, all.get(f)!);
        queue.push(...(all.get(f)!.match(/\b(app|identity)\.\w+/g) ?? []));
      }
      return found;
    }
    const before = await reached();
    expect([...before.keys()]).toEqual(
      expect.arrayContaining([
        "app.messaging_attach",
        "app.messaging_store_message",
        "app.messaging_take_result",
        "app.messaging_tidy",
        "app.messaging_contact_for_phone",
        "app.messaging_still_allowed",
      ]),
    );
    expect(before.has("app.contact_phones")).toBe(false);
    expect(
      [...before].filter(([, src]) => /set_config|\bset\s+(local|session)\b/i.test(src)),
    ).toEqual([]);
    // The measure sees it, three calls down.
    await rewrite(w, "app.messaging_attach", (d) =>
      d.replace(/\nbegin\n/i, "\nbegin\n  perform app.contact_phones(p_contact);\n"),
    );
    expect((await reached()).has("app.contact_phones")).toBe(true);
  });
});

describe("mo hinh khop bang", () => {
  type Property = { required?: boolean; default?: unknown; type: string; values?: string[] };
  const propertiesOf = (entity: string): Record<string, Property> =>
    JSON.parse(
      execFileSync(
        "python3",
        [
          "-c",
          "import json,sys;from pathlib import Path;sys.path.insert(0,'tools');from repo_ontology import load_yaml_file;print(json.dumps(load_yaml_file(Path(sys.argv[1]))['properties']))",
          `ontology/entities/${entity}.yaml`,
        ],
        { encoding: "utf8" },
      ),
    );

  it("every column is a property, with the same say on being empty and the same values", async () => {
    const w = await make("mo_hinh");
    for (const [table, entity] of [
      ["conversations", "Conversation"],
      ["conversation_entries", "ConversationEntry"],
      ["conversation_sides", "ConversationSide"],
      ["messaging_tasks", "MessagingTask"],
      ["messaging_relations", "MessagingRelation"],
      ["owner_reply_suggestions", "OwnerReplySuggestion"],
      ["owner_reply_records", "OwnerReplyRecord"],
      ["owner_reply_dismissals", "OwnerReplyDismissal"],
      ["owner_reply_switches", "OwnerReplyReading"],
    ] as const) {
      const columns = await rows<{ name: string; filled: boolean; check: string | null }>(
        w,
        `select a.attname as name, a.attnotnull as filled,
                (select pg_get_constraintdef(c.oid) from pg_constraint c
                  where c.conrelid = a.attrelid and c.contype = 'c' and c.conkey = array[a.attnum]
                    and pg_get_constraintdef(c.oid) like '%ARRAY[%') as check
           from pg_attribute a
          where a.attrelid = $1::regclass and a.attnum > 0 and not a.attisdropped and a.attgenerated = ''`,
        [table],
      );
      const inTable = columns.map(({ name, filled, check }) => [
        name.replace(/_(\w)/g, (_, c: string) => c.toUpperCase()),
        filled ? "always there" : "may be empty",
        [...(check ?? "").matchAll(/'([^']+)'::text/g)].map(([, v]) => v!).sort(),
      ]);
      const inModel = Object.entries(propertiesOf(entity)).map(([name, p]) => [
        name,
        p.required || p.default !== undefined ? "always there" : "may be empty",
        [...(p.values ?? [])].sort(),
      ]);
      expect(inModel.sort(), entity).toEqual(inTable.sort());
    }
  });
});
