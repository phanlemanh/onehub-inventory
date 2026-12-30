// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E1, E6, E8 and E9), migration 083 on this lane's Postgres: what each person may do
// with a buyer, asked of the database under the role of the product and under the role of the service.
//   «bay nguoi» — seven people, five contacts, six actions: the table of the contract, cell by cell.
//   «luc dich vu nhan viec» — a first message and a typed number, between the press and the grant.
//   «giao tay» — a buyer is not given by hand, and who is told why.
//   «vai cua dich vu» — what the service may read and ask.
// The answers come from khach-bang.ts. The hand-overs are khach-doi-tay.db.test.ts, the doors come with the product code.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { withCompany, type DbClient } from "@/modules/identity/with-company";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { asService, assign, lock, setRoles } from "./giao-world";
import { as, code, one, rows, unit } from "./hop-thu-world";
import { DOINGS, may, MAY_OF, READERS, type Doing, type Reader } from "./khach-bang";
import { buyerWorld, PERSON, person, PHONES, retype, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
type Of = (typeof MAY_OF)[number];

/** The world of the contract; everybody of the table wrote once, and F was given M and P by hand. */
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`quyen_${suffix}`);
  worlds.push(w);
  for (const of of MAY_OF)
    await rows(
      w,
      `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
       select company_id, id, 'in', '[lời thêm]', $2 from conversations where id = $1`,
      [w.conversations[of], `them-${of}`],
    );
  await rows(
    w,
    `update conversations v set last_in_seq = (select max(e.seq) from conversation_entries e
                                                where e.conversation_id = v.id and e.kind = 'in') where v.company_id = $1`,
    [w.A],
  );
  await rows(
    w,
    `update conversations set assigned_to = $2, assigned_by = $3, assigned_at = now(), assignment = gen_random_uuid()
      where id = any ($1)`,
    [[w.conversations.M, w.conversations.P], w.id[PERSON.F], w.id.TL],
  );
  return w;
}

const place = async (c: DbClient, task: Record<string, unknown>) =>
  (
    (
      await c.query("select app.messaging_place_task($1::jsonb) as r", [
        JSON.stringify({ requestId: randomUUID(), author: "[Tên]", ...task }),
      ])
    ).rows[0] as { r: { taskId?: string; why?: string } }
  ).r;
/** Whether the database lets this person do it; the other reasons to stop, such as a lock, are not about who asks. */
const DO: Record<Doing, (c: DbClient, w: BuyerWorld, of: Of, who: Person) => Promise<boolean>> = {
  find: async (c, w, of) =>
    (await place(c, { kind: "find-user", contactId: w.contacts[of], phone: PHONES[of] })).why !==
    "not-allowed",
  invite: async (c, w, of) =>
    (await place(c, { kind: "ask-friend", conversationId: w.conversations[of], greeting: "Chào" }))
      .why !== "not-allowed",
  read: async (c, w, of) =>
    (await c.query("select 1 from conversations where id = $1", [w.conversations[of]])).rowCount ===
    1,
  send: async (c, w, of) =>
    (await place(c, { kind: "send-text", conversationId: w.conversations[of], text: "Chào" }))
      .why !== "not-allowed",
  note: async (c, w, of, who) =>
    (
      await c.query(
        `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, request_id)
         values ($1, $2, 'note', '[ghi chú]', $3, '[Tên]', gen_random_uuid())`,
        [w.A, w.conversations[of], w.id[who]],
      )
    ).rowCount === 1,
  done: async (c, w, of) =>
    ((
      await c.query("update conversation_sides set status = 'done' where conversation_id = $1", [
        w.conversations[of],
      ])
    ).rowCount ?? 0) > 0,
};
async function able(w: BuyerWorld, who: Person, company: "A" | "B" = "A"): Promise<string[]> {
  return as(
    w,
    who,
    async (c) => {
      const done: string[] = [];
      for (const of of MAY_OF)
        for (const doing of DOINGS) {
          await c.query("savepoint cell");
          try {
            if (await DO[doing](c, w, of, who)) done.push(`${doing} ${of}`);
          } catch (e) {
            if (code(e) !== "42501") throw e;
          }
          await c.query("rollback to savepoint cell");
        }
      return done.sort();
    },
    company,
  );
}

describe("bay nguoi", () => {
  it("each may do what the table says, and nothing else", async () => {
    const w = await make("bang");
    for (const who of READERS) {
      const want = MAY_OF.flatMap((of) =>
        DOINGS.filter((doing) => may(of, who, doing)).map((doing) => `${doing} ${of}`),
      );
      expect(await able(w, PERSON[who]), `what ${who} may do`).toEqual(want.sort());
    }
    expect(await able(w, PERSON.KB, "B"), "a buyer's agent of another brokerage").toEqual([]);
  });

  it("the team lead looks up a buyer from the contact and by a typed number, and both go", async () => {
    const w = await make("truong_nhom");
    const placed = await as(w, "TL", async (c) => [
      await place(c, { kind: "find-user", contactId: w.contacts.M, phone: PHONES.M }),
      await place(c, { kind: "find-user", phone: PHONES.Q }),
    ]);
    expect(
      placed.map((p) => p.why ?? "placed"),
      "buyer's typed number refused at the press",
    ).toEqual(["placed", "placed"]);
    for (const { taskId } of placed) expect(await stands(w, taskId!)).toBe(true);
  });

  it("who reads the marks of a buyer on Zalo: whoever looks after them and the team lead, by the contact", async () => {
    const w = await make("dau_quan_he");
    for (const of of ["M", "Q", "P"] as const)
      await rows(
        w,
        `insert into messaging_relations (company_id, conversation_id, relation, found_at)
         select company_id, id, 'friend', now() from conversations where id = $1`,
        [w.conversations[of]],
      );
    const names = Object.fromEntries(Object.entries(w.conversations).map(([k, id]) => [id, k]));
    const marks = async (who: Reader) =>
      (
        await as(w, PERSON[who], (c) =>
          c.query("select conversation_id as id from messaging_relations"),
        )
      ).rows
        .map((r) => names[(r as { id: string }).id])
        .sort();
    const got = Object.fromEntries(
      await Promise.all(READERS.map(async (who) => [who, await marks(who)])),
    );
    expect(got, "marks read").toEqual({
      ...{ K: ["M"], K2: ["Q"], D: ["P"], F: [], H: [], T: ["M", "P", "Q"], CA: [] },
    });
  });
});

const stands = async (w: World, task: string) =>
  (
    await asService<{ r: boolean }>(w, null, "select app.messaging_task_still_stands($1) as r", [
      task,
    ])
  )[0]!.r;
/** A message waits in a conversation, put there by the owner of the tables: nobody is asked whether it may be written. */
async function waiting(w: BuyerWorld, conversation: string, who: Person): Promise<string> {
  const { id } = await one<{ id: string }>(
    w,
    `with e as (insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name,
                                                  delivery, request_id)
                  select company_id, id, 'out', 'Chào', $2, '[Tên]', 'sending', gen_random_uuid()
                    from conversations where id = $1 returning id)
     insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, entry_id, state)
     select v.company_id, v.channel_id, v.account, 'send-text', $2, gen_random_uuid(), v.contact_id, e.id, 'waiting'
       from conversations v, e where v.id = $1 returning id`,
    [conversation, w.id[who]],
  );
  return id;
}

describe("dat thang", () => {
  it("nobody who pressed, and the product's own role past the function: refused, with no task and no line that goes out", async () => {
    const w = await make("dat_thang");
    const M = w.conversations.M;
    const count = () =>
      one<{ tasks: number; out: number }>(
        w,
        `select (select count(*)::int from messaging_tasks) as tasks,
                (select count(*)::int from conversation_entries where kind = 'out') as out`,
      );
    const before = await count();
    const nobodys = { kind: "send-text", conversationId: M, text: "Chào", author: "[Tên]" };
    await expect(
      withCompany(w.pool, { userId: "", companyId: w.A }, (c) => place(c, nobodys)),
      "a message of nobody",
    ).rejects.toMatchObject({ code: "42501" });
    const straight: Record<string, string> = {
      "a task": `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, state)
                 select company_id, channel_id, account, 'ask-friend', $2, gen_random_uuid(), contact_id, 'waiting'
                   from conversations where id = $1`,
      "a line that goes out": `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery, request_id)
                 select company_id, id, 'out', 'Chào', $2, '[Tên]', 'sending', gen_random_uuid() from conversations where id = $1`,
    };
    for (const [what, sql] of Object.entries(straight))
      for (const who of ["K", "T"] as const)
        await expect(
          as(w, PERSON[who], (c) => c.query(sql, [M, w.id[PERSON[who]]])),
          `${what}, by ${who}`,
        ).rejects.toMatchObject({ code: "42501" });
    expect(await count()).toEqual(before);
  });
});

describe("luc dich vu nhan viec", () => {
  it("a first message goes only while its writer has a reason of their own", async () => {
    const w = await make("tin_dau");
    const { M, U } = w.conversations;
    await rows(w, "update conversations set last_in_seq = null where company_id = $1", [w.A]);
    const [byK, byLead] = [await waiting(w, M, PERSON.K), await waiting(w, M, "TL")];
    expect(await stands(w, byK)).toBe(true);
    expect(await stands(w, byLead)).toBe(true);
    // The buyer becomes an owner: the team lead keeps no unit of theirs, the list agent who does may write.
    const listing = await unit(w, "LA", w.contacts.M);
    expect(await stands(w, byLead), "first message outlived its right").toBe(false);
    expect(await stands(w, byK), "first message outlived its right").toBe(false);
    const byKeeper = await waiting(w, M, "LA");
    expect(await stands(w, byKeeper)).toBe(true);
    await rows(
      w,
      "update listing_owners set removed_at = now(), removed_by = $2 where listing_id = $1",
      [listing, w.id.TL],
    );
    expect(await stands(w, byKeeper), "first message outlived its right").toBe(false);
    // Whoever was given somebody who never wrote reads the conversation and still sends no first message.
    const owner = await person(w, ["Seller"], "LA");
    await rows(w, "update conversations set contact_id = $2 where id = $1", [U, owner]);
    await assign(w, U, PERSON.F);
    const byGiven = await waiting(w, U, PERSON.F);
    expect(await stands(w, byGiven), "first message outlived its right").toBe(false);
    await rows(w, "update conversations set last_in_seq = 1 where id = $1", [U]);
    expect(await stands(w, byGiven), "an answer needs no reason of one's own").toBe(true);
  });

  it("a number typed by a list agent goes, and stops once the agent is locked", async () => {
    const w = await make("so_go");
    const { taskId } = await as(w, PERSON.D, (c) =>
      place(c, { kind: "find-user", phone: "0900000077" }),
    );
    expect(await stands(w, taskId!), "typed number dropped at the grant").toBe(true);
    expect(await lock(w, PERSON.D)).toBe("ok");
    expect(await stands(w, taskId!)).toBe(false);
  });

  it("an ended task and an id that is none do not stand", async () => {
    const w = await make("viec_het");
    const task = await waiting(w, w.conversations.M, PERSON.K);
    await rows(w, "update messaging_tasks set state = 'not-done', ended_at = now() where id = $1", [
      task,
    ]);
    expect(await stands(w, task)).toBe(false);
    expect(await stands(w, randomUUID())).toBe(false);
  });
});

describe("giao tay", () => {
  type Given = { why?: string; assignment?: string };
  const give = (w: BuyerWorld, who: Person, of: Of | "A2", to: Person | null) =>
    as(w, who, async (c) => {
      const talk = w.conversations[of];
      const { rows: seen } = await c.query(
        "select assignment from app.conversation_given() where conversation_id = $1",
        [talk],
      );
      const { rows: said } = await c.query("select app.messaging_assign($1, $2, $3, $4) as r", [
        ...[
          talk,
          to && w.id[to],
          (seen[0] as { assignment?: string } | undefined)?.assignment ?? null,
        ],
        randomUUID(),
      ]);
      return (said[0] as { r: Given }).r;
    });
  const marked = async (w: BuyerWorld, who: Person, of: Of | "A2") =>
    (
      (
        await as(w, who, (c) =>
          c.query("select is_buyer from app.conversation_given() where conversation_id = $1", [
            w.conversations[of],
          ]),
        )
      ).rows[0] as { is_buyer: boolean | null } | undefined
    )?.is_buyer;

  it("a buyer is given to nobody, and whoever reads the whole brokerage is told that it is a buyer", async () => {
    const w = await make("giao_khach");
    for (const who of ["TL", "CA"] as const) {
      expect(await give(w, who, "Q", "LA"), "a buyer was given by hand").toEqual({
        why: "not-allowed",
      });
      expect(await marked(w, who, "Q"), `${who} is not told why`).toBe(true);
      expect((await marked(w, who, "A2")) ?? false).toBe(false);
    }
    // Whoever reads one side only is not told which of their people buys.
    expect((await marked(w, "LA", "P")) ?? null, "a list agent was told that P buys").toBeNull();
    const ended = await rows(
      w,
      "select 1 from conversation_entries where conversation_id = $1 and kind = 'assign' and request_id is not null and author_user_id = any ($2)",
      [w.conversations.Q, [w.id.TL, w.id.CA]],
    );
    expect(ended, "a line was written all the same").toEqual([]);
  });

  it("an owner is given as before, and an assignment that is suspended can be taken back", async () => {
    const w = await make("giao_chu");
    expect((await give(w, "TL", "A2", "LA")).assignment).toBeTruthy();
    expect(
      (await give(w, "TL", "M", null)).assignment,
      "a suspended assignment cannot end",
    ).toBeTruthy();
    expect(
      await one(w, "select assigned_to from conversations where id = $1", [w.conversations.M]),
    ).toEqual({ assigned_to: null });
  });

  it("nobody is given an owner through the role of a buyer's agent, and who falls back to it reads that owner no more", async () => {
    const w = await make("giao_dau_khach");
    expect(await give(w, "TL", "A2", PERSON.K), "a buyer's agent was given an owner").toEqual({
      why: "not-a-member",
    });
    const names = await as(w, "TL", (c) =>
      c.query("select user_id from app.conversation_assignees()"),
    );
    const listed = names.rows.map((r) => (r as { user_id: string }).user_id);
    expect(listed, "a buyer's agent is in the list").not.toContain(w.id[PERSON.K]);
    expect(listed).toContain(w.id[PERSON.F]);
    const reads = async (who: Person) =>
      (
        await as(w, who, (c) =>
          c.query("select 1 from conversation_entries where conversation_id = $1", [
            w.conversations.A2,
          ]),
        )
      ).rowCount;
    expect((await give(w, "TL", "A2", PERSON.F)).assignment).toBeTruthy();
    expect(await reads(PERSON.F)).toBeGreaterThan(0);
    expect(await setRoles(w, PERSON.F, "BuyerAgent")).toBe("ok");
    expect(await reads(PERSON.F), "an assignment outlived the role").toBe(0);
  });

  it("whoever holds a suspended assignment is told so, and nobody else is told anything", async () => {
    const w = await make("lan_giao_treo");
    const told = async (who: Person, of: Of) =>
      (
        (
          await as(w, who, (c) =>
            c.query("select app.conversation_set_aside($1) as r", [w.conversations[of]]),
          )
        ).rows[0] as { r: boolean }
      ).r;
    expect(await told(PERSON.F, "M"), "F is not told").toBe(true);
    expect(await told(PERSON.F, "Q")).toBe(false);
    for (const who of [PERSON.K, "LA", "TL"] as const) expect(await told(who, "M")).toBe(false);
    await retype(w, w.contacts.M, ["Seller"]);
    expect(await told(PERSON.F, "M")).toBe(false);
  });

  it("whoever kept only the role of a buyer's agent is not told that the person once given to them buys", async () => {
    const w = await make("lan_giao_het_vai");
    const told = async () =>
      (
        await as(w, PERSON.F, (c) =>
          c.query("select app.conversation_set_aside($1) as r", [w.conversations.M]),
        )
      ).rows[0] as { r: boolean };
    expect(await told()).toEqual({ r: true });
    expect(await setRoles(w, PERSON.F, "BuyerAgent")).toBe("ok");
    expect(await told(), "an assignment that ended with the role says who buys").toEqual({
      r: false,
    });
    expect(await setRoles(w, PERSON.F, "ListAgent", "BuyerAgent")).toBe("ok");
    expect(await told()).toEqual({ r: true });
  });
});

describe("vai cua dich vu", () => {
  it("reads every column of a line but the side, who placed it and when", async () => {
    const w = await make("cot_dich_vu");
    const closed = await rows<{ c: string }>(
      w,
      `select a.attname as c from pg_attribute a where a.attrelid = 'conversation_entries'::regclass and a.attnum > 0
          and not a.attisdropped and not has_column_privilege('quy_hang_messaging', a.attrelid, a.attnum, 'SELECT') order by 1`,
    );
    expect(
      closed.map((r) => r.c),
      "service can tell a buyer from an owner",
    ).toEqual([...["side_set_at", "side_set_by", "transaction_side"]]);
    for (const table of ["conversation_sides", "messaging_buyer_tasks", "contacts"])
      await expect(asService(w, null, `select 1 from ${table}`), table).rejects.toMatchObject({
        code: "42501",
      });
  });

  it("is told nothing about who may know why a conversation is locked, unless somebody asks", async () => {
    const w = await make("ngoai_phien");
    const told = async (who: Person | null, of: Of | "A") =>
      (
        await asService<{ r: boolean | null }>(w, who, "select app.messaging_told_why($1) as r", [
          w.conversations[of],
        ])
      )[0]!.r;
    for (const of of ["M", "P", "A"] as const)
      expect(await told(null, of), "answered without a session").toBeNull();
    expect(await told(PERSON.K, "M")).toBe(false);
    expect(await told("LA", "P")).toBe(true);
    expect(await told("CA", "M")).toBe(true);
  });

  it("the two functions that held a buyer back are gone", async () => {
    const w = await make("ham_bo");
    expect(
      await rows(
        w,
        "select proname from pg_proc where proname in ('messaging_only_buys', 'messaging_number_withheld')",
      ),
    ).toEqual([]);
  });
});
