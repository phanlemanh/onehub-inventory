// Row ZL-5 (nhan-chu-nha-tu-hom-nay, evals E4-E10): what the doors of Today, of the next tasks and of the records do to the rows
// of this lane's Postgres. The handlers are the real ones; only who is calling is given, because signing in and the refusal by
// the permission table are measured in bang-quyen-api.db.test.ts.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { Role } from "@/generated/ontology";
import { withCompany, type DbClient } from "@/modules/identity/with-company";
import { undoImport } from "@/modules/imports/store";
import { readToday, removeImportListings } from "@/modules/listings/server";
import type {
  AsksView,
  AskSent,
  AskView,
  ConversationView,
  EntryView,
  NextTasks,
  Talk,
} from "@/modules/messaging";
import { asking } from "@/modules/messaging/ask";
import { createAskHandlers } from "@/modules/messaging/ask-http";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";
import { readZaloPeople } from "@/modules/messaging/relation-store";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  ABLE,
  as,
  bring,
  connect,
  carryOut,
  channel,
  contact,
  DAY,
  disconnect,
  disown,
  eraseContact,
  handOver,
  HASH_2,
  inbox,
  look,
  message,
  nobody,
  one,
  own,
  pass,
  phones,
  poll,
  recognise,
  rows,
  saw,
  SCENE_PRICE,
  talk,
  task,
  unit,
  type Company,
} from "./hop-thu-world";

const worlds: World[] = [];
const make = async (suffix: string) => {
  const w = await inbox(`cua_${suffix}`);
  worlds.push(w);
  return w;
};
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const QUESTION = "Căn này mình còn bán không ạ?";
const UUID = /[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}/g;
type Said<T> = { status: number; body: T & { why?: string } };

/** The doors as `who`. Every answer is kept, to search it for what must not leave; every question to the database is counted. */
function doors(w: World, who: Person, company: Company = "A") {
  let asked = 0;
  const counted: typeof withCompany = (pool, ctx, fn) =>
    withCompany(pool, ctx, (client) =>
      fn({
        ...client,
        query: (text: string, values?: unknown[]) => {
          asked += 1;
          return client.query(text, values);
        },
      } as DbClient),
    );
  const deps = {
    door: async () => ({
      pool: w.pool,
      ctx: { userId: w.id[who], companyId: w[company] },
      scope: "own" as const,
    }),
    withCompany: counted,
  };
  const h = createAskHandlers(deps);
  const talks = createInboxHandlers(deps);
  const said: string[] = [];
  const read = async <T>(answer: Promise<Response>): Promise<Said<T>> => {
    const res = await answer;
    const text = await res.text();
    said.push(text);
    return { status: res.status, body: JSON.parse(text) as Said<T>["body"] };
  };
  const request = (method: string, body?: unknown, search = "") =>
    new Request(`http://127.0.0.1/x${search}`, {
      method,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  return {
    said: () => said.join("\n"),
    /**
     * Without the ids: about three random ids in a hundred have nine digits in a row, as a phone number has. Without the price of
     * the scene too; any other number in that field is looked at like the rest.
     */
    saidOfPeople: () => said.join("\n").replaceAll(UUID, "<id>").replaceAll(SCENE_PRICE, "<price>"),
    asked: () => asked,
    list: (...press: string[]) =>
      read<AsksView>(h.list(request("GET", undefined, asking({ press })))),
    open: (listing: string, owner?: string, ...press: string[]) =>
      read<AskView>(
        h.open(request("GET", undefined, asking({ press, ...(owner && { owner }) })), listing),
      ),
    /** Read again by a drawer that shows this conversation. */
    stay: (listing: string, owner: string, talk: string) =>
      read<AskView>(h.open(request("GET", undefined, asking({ owner, talk, press: [] })), listing)),
    /**
     * The message as stored; `taskId` alone when it can be read no more. Without a conversation in `more` it is the last one of this
     * owner, as the database holds it: whoever is refused is refused with the right id in hand. An owner without any has none to name,
     * and a test says itself which one it presses with.
     */
    send: async (
      listing: string,
      contactId: string,
      more: { requestId?: string; conversationId?: string; text?: string } = {},
    ) => {
      const [last] = await rows<{ id: string }>(
        w,
        "select id from conversations where contact_id = $1 order by last_entry_at desc nulls last, id limit 1",
        [contactId],
      );
      const conversationId = more.conversationId ?? last?.id;
      if (!conversationId)
        throw new Error("no conversation of this owner: the test has to name one");
      const { status, body } = await read<AskSent>(
        h.send(
          request("POST", {
            ...{ requestId: randomUUID(), text: QUESTION },
            ...{ ...more, contactId, conversationId },
          }),
          listing,
        ),
      );
      const { entry, taskId, why, elsewhere } = body;
      return {
        status,
        body: { ...(entry as EntryView), ...(taskId && { taskId }), why, elsewhere },
      };
    },
    tasks: async () => (await read<{ tasks: NextTasks }>(h.tasks(request("GET")))).body.tasks,
    keeps: async () => (await read<{ keeps: boolean }>(h.tasks(request("GET")))).body.keeps,
    talks: async (of: string) =>
      (await read<{ talks: Talk[] }>(h.talks(request("GET", undefined, `?${of}`)))).body.talks,
    again: (conversation: string, entry: string) =>
      read<EntryView>(
        talks.send(
          request("POST", { requestId: randomUUID(), text: QUESTION, again: entry }),
          conversation,
        ),
      ),
    inbox: async (conversation: string) =>
      (await read<ConversationView>(talks.read(request("GET"), conversation))).body,
    read: async (conversation: string) =>
      (await read<{ entries: EntryView[] }>(talks.read(request("GET"), conversation))).body.entries,
  };
}

const sent = () => ({ outcome: "done", kind: "send-text", messageRef: randomUUID() }) as const;
const taskOf = async (w: World, entryId: string) =>
  (await one<{ id: string }>(w, "select id from messaging_tasks where entry_id = $1", [entryId]))
    .id;
const counts = async (w: World) => ({
  tasks: (await rows(w, "select 1 from messaging_tasks")).length,
  entries: (await rows(w, "select 1 from conversation_entries")).length,
});
const roles = (w: World, who: Person, some: Role[]) =>
  w.db.owner.query("update company_members set roles = $3 where company_id = $1 and user_id = $2", [
    w.A,
    w.id[who],
    some,
  ]);

const codeOf = (listing: string) => `CU-${listing.slice(0, 8)}`;
/** The unit has a code, and has stood in this status, at this price, for so many days: without a code Today does not read it. */
async function stand(w: World, listing: string, days: number, status = "Active"): Promise<void> {
  await w.db.owner.query("alter table listings disable trigger listings_price_set_at");
  await w.db.owner.query(
    `update listings set standard_status = $2, price_set_at = now() - make_interval(days => $3), last_confirmed_at = null,
            original_entry_timestamp = now() - make_interval(days => $3) where id = $1`,
    [listing, status, days],
  );
  await w.db.owner.query("alter table listings enable trigger listings_price_set_at");
  await w.db.owner.query(
    `with coded as (insert into company_pending_units (company_id, raw_code)
                    select $1, $2 where not exists (select from listing_pending_units where listing_id = $3) returning id)
     insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) select $3, $1, id, true from coded`,
    [w.A, codeOf(listing), listing],
  );
}
const call = (w: World, who: Person, listing: string, outcome: string) =>
  as(w, who, (c) =>
    c.query(
      `insert into owner_calls (company_id, listing_id, outcome, called_at, caller_user_id, caller_roles)
       values (app.current_company_id(), $1, $2, now(), current_setting('app.user_id')::uuid, app.member_roles())`,
      [listing, outcome],
    ),
  );

/** LA keeps a unit that has been on Today for twenty days; its owner once wrote to the brokerage. */
async function scene(w: World) {
  const s = await talk(w);
  await stand(w, s.listing, 20);
  await pass(w, 60);
  return s;
}
/** Asked from Today, and it arrived. */
async function ask(w: World, listing: string, owner: string, who: Person = "LA"): Promise<string> {
  const { status, body } = await doors(w, who).send(listing, owner);
  expect(status).toBe(200);
  await carryOut(w, await taskOf(w, body.id), sent());
  return body.id;
}
const kinds = async (w: World, who: Person) =>
  Object.fromEntries(
    Object.entries((await doors(w, who).list()).body.marks).map(([id, mark]) => [id, mark.kind]),
  );

describe("sending", () => {
  it("one press: one message, one task, the unit it asks about", async () => {
    const w = await make("gui");
    const { owner, listing, conversation } = await scene(w);
    const before = await counts(w);
    const requestId = randomUUID();
    const d = doors(w, "LA");
    const first = await d.send(listing, owner, { requestId });
    const second = await d.send(listing, owner, { requestId });
    expect([first.status, second.status, second.body.id]).toEqual([200, 200, first.body.id]);
    expect(first.body).toMatchObject({
      kind: "out",
      text: QUESTION,
      delivery: "sending",
      ask: { again: true },
    });
    expect(await counts(w)).toEqual({ tasks: before.tasks + 1, entries: before.entries + 1 });
    expect(
      await one(w, "select listing_id, conversation_id from conversation_entries where id = $1", [
        first.body.id,
      ]),
    ).toEqual({ listing_id: listing, conversation_id: conversation });
  });

  it("a unit of another owner, of a colleague, of another company: refused, and nothing is written", async () => {
    const w = await make("tu_choi");
    const { owner, listing, conversation } = await scene(w);
    const other = await contact(w, ["0900000002"]);
    const ofOther = await unit(w, "LA", other);
    const ofColleague = await unit(w, "X", owner);
    const abroad = await contact(w, ["0900000003"], "B");
    const ofAbroad = await unit(w, "Y", abroad, "B");
    const before = await counts(w);
    const d = doors(w, "LA");
    for (const [what, at, why] of [
      ["unit of another owner accepted", ofOther, "not-owner"],
      ["unit of a colleague accepted", ofColleague, "unit-moved"],
      ["unit of another company", ofAbroad, "unit-moved"],
    ] as const) {
      const { status, body } = await d.send(at, owner);
      expect([status, body.why], what).toEqual([409, why]);
    }
    const sentAbroad = await d.send(listing, abroad, { conversationId: conversation });
    expect([sentAbroad.status, sentAbroad.body.why]).toEqual([409, "not-owner"]);
    expect(await counts(w)).toEqual(before);
  });

  it("the unit changes hands before the message goes: not sent, and its new keeper sees nothing asked", async () => {
    const w = await make("mat_can");
    const { owner, listing } = await scene(w);
    await unit(w, "LA", owner);
    const { body } = await doors(w, "LA").send(listing, owner);
    await handOver(w, listing, "X");
    const { granted } = await poll(w, { claims: [await taskOf(w, body.id)] });
    expect(granted ?? []).toEqual([]);
    expect(await task(w, await taskOf(w, body.id))).toMatchObject({ why: "unit-moved" });
    expect(await kinds(w, "LA")).toEqual({});
    expect(await kinds(w, "X")).toEqual({});
    expect((await doors(w, "X").open(listing)).body.last).toBeUndefined();
  });

  it("the same press again, after the unit went: its task, and no second message", async () => {
    const w = await make("bam_lai");
    const { owner, listing } = await scene(w);
    const requestId = randomUUID();
    const d = doors(w, "LA");
    const { body } = await d.send(listing, owner, { requestId });
    await handOver(w, listing, "X");
    const before = await counts(w);
    const again = await d.send(listing, owner, { requestId });
    expect([again.status, again.body.taskId, again.body.id]).toEqual([200, body.taskId, undefined]);
    const other = await d.send(listing, owner);
    expect([other.status, other.body.why], "a new press").toEqual([409, "unit-moved"]);
    expect(await counts(w)).toEqual(before);
  });

  it("a press whose answer was lost: read again by its id, by whoever pressed and nobody else, and nothing is placed", async () => {
    const w = await make("doc_lai");
    const { owner, listing } = await scene(w);
    const [requestId, never] = [randomUUID(), randomUUID()];
    const d = doors(w, "LA");
    const { body } = await d.send(listing, owner, { requestId });
    const mine = { requestId, taskId: body.taskId };
    const read = await d.open(listing, owner, requestId, never);
    expect(read.body.stored).toEqual([
      { ...mine, entry: expect.objectContaining({ id: body.id }) },
    ]);
    expect((await d.open(listing, owner)).body, "said without being asked").not.toHaveProperty(
      "stored",
    );

    // The unit goes to X, a member of both brokerages: LA hears of the task and reads no word of the conversation any more.
    await handOver(w, listing, "X");
    expect((await d.list(requestId, never)).body.stored).toEqual([{ ...mine, entry: null }]);
    expect((await d.open(listing, owner, requestId)).status).toBe(404);
    expect((await doors(w, "X").list(requestId)).body.stored, "a colleague hears of it").toEqual(
      [],
    );

    // The same person, at their other brokerage.
    const theirs = randomUUID();
    await doors(w, "X").send(listing, owner, { requestId: theirs });
    expect((await doors(w, "X").list(theirs)).body.stored).toHaveLength(1);
    await w.db.owner.query(
      "update company_members set roles = '{ListAgent}' where company_id = $1 and user_id = $2",
      [w.B, w.id.X],
    );
    const elsewhere = await doors(w, "X", "B").list(theirs);
    expect([elsewhere.status, elsewhere.body.stored], "it crosses to another brokerage").toEqual([
      200,
      [],
    ]);
    const after = await counts(w);
    expect((await d.list(never)).body.stored).toEqual([]);
    expect(await counts(w), "a reading placed something").toEqual(after);
  });

  it("sent again: by the keeper of now, about the same unit; everybody else is told who keeps it", async () => {
    const w = await make("gui_lai");
    const { owner, listing, conversation } = await scene(w);
    await unit(w, "LA", owner);
    const { body } = await doors(w, "LA").send(listing, owner);
    await carryOut(w, await taskOf(w, body.id), { outcome: "not-done", why: "refused" });
    expect(await kinds(w, "LA")).toEqual({ [listing]: "not-sent" });
    const asksOf = async (who: Person) =>
      (await doors(w, who).read(conversation)).flatMap((e) =>
        e.kind === "out" && e.ask ? [e.ask] : [],
      );
    expect(await asksOf("LA")).toEqual([{ unitCode: codeOf(listing), again: true }]);
    expect(await asksOf("TL")).toEqual([{ unitCode: codeOf(listing), holder: "[Tên]" }]);
    await handOver(w, listing, "X");
    const before = await counts(w);
    for (const who of ["LA", "TL"] as const)
      expect((await doors(w, who).again(conversation, body.id)).status, who).toBe(409);
    expect(await counts(w)).toEqual(before);
    const again = await doors(w, "X").again(conversation, body.id);
    expect(again.status).toBe(200);
    expect(
      await one(w, "select listing_id from conversation_entries where id = $1", [again.body.id]),
    ).toEqual({ listing_id: listing });
    await w.db.owner.query(
      "update listings set list_agent_user_id = null, list_agent_full_name = null where id = $1",
      [listing],
    );
    expect((await asksOf("TL")).at(0)).toEqual({ unitCode: codeOf(listing), holder: null });
  });

  it("the unit was removed from the inventory since: nobody sends the question again, and nobody is told its code", async () => {
    const w = await make("gui_lai_da_go");
    const { owner, listing, conversation } = await scene(w);
    // They still answer this owner, for another unit.
    await unit(w, "LA", owner);
    const { body } = await doors(w, "LA").send(listing, owner);
    await carryOut(w, await taskOf(w, body.id), { outcome: "not-done", why: "refused" });
    await as(w, "TL", (c) =>
      c.query(
        "select code from app.remove_listing($1, (select version from listings where id = $1))",
        [listing],
      ),
    );
    const before = await counts(w);
    for (const who of ["LA", "TL"] as const) {
      const d = doors(w, who);
      const entry = (await d.read(conversation)).find(({ id }) => id === body.id);
      expect(
        entry,
        `${who}: a question about a removed unit reads as a plain message`,
      ).toMatchObject({ delivery: "not-sent", ask: { gone: true } });
      const again = await d.again(conversation, body.id);
      expect([again.status, again.body.why], who).toEqual([409, "unit-moved"]);
      for (const of of [codeOf(listing), listing]) expect(d.said(), who).not.toContain(of);
    }
    expect(await counts(w)).toEqual(before);
  });
});

describe("an import is undone after an owner was asked", () => {
  /** An import by LA of so many units of one owner, none of them changed since. */
  async function imported(
    w: World,
    owner: string,
    count: number,
  ): Promise<{ run: string; units: string[] }> {
    const run = randomUUID();
    await w.db.owner.query(
      `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count, created_count, status, learned)
       values ($1, $2, $3, $3, 'mau.xlsx', '{a}', $4, $4, 'done',
               '{"labelIds":[],"fieldCodes":[],"aliasIds":[],"templateId":null,"pendingUnits":[]}')`,
      [run, w.A, w.id.LA, count],
    );
    const units = (
      await rows<{ id: string }>(
        w,
        `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name, import_run_id)
         select gen_random_uuid(), $1, 'Active', 3000000000, $2, '[Tên]', $3 from generate_series(1, $4::int) returning id`,
        [w.A, w.id.LA, run, count],
      )
    ).map(({ id }) => id);
    await w.db.owner.query(
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
       select $1, $2, unnest($3::uuid[]), 'Seller', $4`,
      [w.A, owner, units, w.id.TL],
    );
    await w.db.owner.query(
      `with coded as (insert into company_pending_units (company_id, raw_code)
                      select $1, 'CU-' || left(u::text, 8) from unnest($2::uuid[]) u returning id, raw_code)
       insert into listing_pending_units (listing_id, company_id, pending_unit_id, open)
       select u, $1, coded.id, true from unnest($2::uuid[]) u join coded on coded.raw_code = 'CU-' || left(u::text, 8)`,
      [w.A, units],
    );
    return { run, units };
  }
  const undo = (w: World, who: Person, run: string) =>
    as(w, who, (c) => undoImport(c, run, w.id[who]));

  it.each(["LA", "TL"] as const)(
    "%s: the units asked about stay and are named, the others go",
    async (who) => {
      const w = await make(`hoan_tac_${who.toLowerCase()}`);
      const { owner } = await scene(w);
      const { run, units } = await imported(w, owner, 9);
      const about = [units[0]!, units[4]!, units[8]!];
      for (const listing of about) await ask(w, listing, owner);
      const end = await undo(w, who, run).catch((err: { constraint?: string }) => err.constraint);
      expect(end, "the undo failed as a whole").toMatchObject({ ok: true });
      const { kept, keptCodes, removed } = end as {
        kept: string[];
        keptCodes: string[];
        removed: string[];
      };
      expect(kept.toSorted()).toEqual(about.toSorted());
      expect(keptCodes.toSorted()).toEqual(about.map(codeOf).toSorted());
      expect(removed).toHaveLength(6);
      expect(
        (await rows<{ id: string }>(w, "select id from listings where import_run_id = $1", [run]))
          .map(({ id }) => id)
          .toSorted(),
      ).toEqual(about.toSorted());
      // What was asked is still about its unit.
      expect(
        await rows(w, "select 1 from conversation_entries where listing_id = any ($1::uuid[])", [
          about,
        ]),
      ).toHaveLength(3);
    },
  );

  /** What else stands on a unit, each with the rows that must stay whole. The first two are older than this row. */
  const STANDS: Record<
    string,
    { put: (w: World, unit: string) => Promise<unknown>; table: string }
  > = {
    "a photo": {
      table: "listing_photos",
      put: (w, unit) =>
        w.db.owner.query(
          `insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width, thumb_height, full_bytes, thumb_bytes, added_by)
             values ($1, $2, 'Public', 'image/webp', 2560, 1920, 480, 360, 3, 3, $3)`,
          [w.A, unit, w.id.LA],
        ),
    },
    "a link sent to a customer": {
      table: "share_link_listing",
      put: (w, unit) =>
        w.db.owner.query(
          `with sent as (insert into share_link (company_id, sender_id, code) values ($1, $2, $4) returning id)
             insert into share_link_listing (share_link_id, listing_id, company_id, position) select id, $3, $1, 0 from sent`,
          [w.A, w.id.LA, unit, randomUUID().replaceAll("-", "").slice(0, 22)],
        ),
    },
    "a table no code names": {
      table: "added_later",
      put: async (w, unit) => {
        await w.db.owner.query(
          "create table if not exists added_later (listing_id uuid constraint later_key references listings (id))",
        );
        await w.db.owner.query("insert into added_later values ($1)", [unit]);
      },
    },
  };
  it.each(Object.entries(STANDS))("%s keeps its unit, whole", async (what, { put, table }) => {
    const w = await make("hoan_tac_giu");
    const { owner } = await scene(w);
    const { run, units } = await imported(w, owner, 5);
    await put(w, units[2]!);
    const end = await undo(w, "TL", run).catch((err: { constraint?: string }) => err.constraint);
    expect(end, `the undo failed as a whole: ${what}`).toMatchObject({
      ok: true,
      kept: [units[2]],
      keptCodes: [codeOf(units[2]!)],
    });
    expect((end as { removed: string[] }).removed).toHaveLength(4);
    for (const of of [table, "listing_owners", "listing_pending_units"])
      expect(
        await rows(w, `select 1 from ${of} where listing_id = $1`, [units[2]!]),
        of,
      ).toHaveLength(1);
  });

  it("a unit whose owner was only called stays with its call, beside one that was asked about", async () => {
    const w = await make("hoan_tac_da_goi");
    const { owner } = await scene(w);
    const { run, units } = await imported(w, owner, 4);
    await ask(w, units[0]!, owner);
    await call(w, "LA", units[3]!, "NoAnswer");
    const end = await undo(w, "TL", run);
    expect(
      await rows(w, "select 1 from owner_calls where listing_id = $1", [units[3]!]),
      "a call is lost with its unit",
    ).toHaveLength(1);
    expect((end as { kept: string[] }).kept.toSorted()).toEqual([units[0], units[3]].toSorted());
  });

  it("another import that nobody touched either keeps every unit, in both ways of undoing", async () => {
    const w = await make("hoan_tac_hai_lan");
    const { owner } = await scene(w);
    const [all, some, other] = [
      await imported(w, owner, 3),
      await imported(w, owner, 3),
      await imported(w, owner, 3),
    ];
    await ask(w, some.units[1]!, owner);
    // A team lead may delete the untouched units of any import, so only the undo itself tells one import from another.
    const ends = [await undo(w, "TL", all.run), await undo(w, "TL", some.run)];
    expect(
      (
        await rows<{ id: string }>(w, "select id from listings where import_run_id = $1", [
          other.run,
        ])
      )
        .map(({ id }) => id)
        .toSorted(),
      "units of another import are gone",
    ).toEqual(other.units.toSorted());
    expect(ends).toMatchObject([
      { ok: true, kept: [] },
      { ok: true, kept: [some.units[1]] },
    ]);
  });

  it("whoever undoes may no longer read what was asked", async () => {
    const w = await make("hoan_tac_khong_doc");
    const { owner } = await scene(w);
    const { run, units } = await imported(w, owner, 3);
    await ask(w, units[1]!, owner);
    // The question stays about the unit; its conversation is nobody's to read for LA.
    await w.db.owner.query(
      "update listing_owners set removed_at = now(), removed_by = $2 where contact_id = $1",
      [owner, w.id.TL],
    );
    expect(
      await as(w, "LA", async (c) => (await c.query("select 1 from conversation_entries")).rows),
      "LA still reads it",
    ).toEqual([]);
    expect(await undo(w, "LA", run)).toMatchObject({ ok: true, kept: [units[1]] });
  });

  it.each(["", "not-an-id", "'; delete from listings; --"])(
    "an import named %j is refused before anything runs",
    async (name) => {
      const w = await make("hoan_tac_ma_sai");
      const { owner } = await scene(w);
      await imported(w, owner, 2);
      const before = await rows(w, "select id from listings order by id");
      const ran: string[] = [];
      const end = as(w, "TL", (c) =>
        removeImportListings(
          { query: (text, values) => (ran.push(text), c.query(text, values)) },
          name,
        ),
      );
      await expect(end).rejects.toMatchObject({ code: "22P02" });
      expect(ran, "more than the first question ran").toHaveLength(1);
      expect(await rows(w, "select id from listings order by id")).toEqual(before);
    },
  );

  it("a refusal behind a unit, of something that does not point at it, stops the undo", async () => {
    const w = await make("hoan_tac_loi_khac");
    const { owner } = await scene(w);
    const { run, units } = await imported(w, owner, 3);
    await w.db.owner.query(
      "create table on_owner_rows (id uuid constraint not_of_a_unit references listing_owners (id))",
    );
    await w.db.owner.query(
      "insert into on_owner_rows select id from listing_owners where listing_id = $1",
      [units[1]!],
    );
    const stoppedBy = () =>
      undo(w, "TL", run).then(
        () => "nothing",
        (err: { constraint?: string }) => err.constraint,
      );
    expect(await stoppedBy(), "a refusal not about a unit was passed over").toBe("not_of_a_unit");
    // With a unit held for good as well, the one by one way stops at it too.
    await ask(w, units[0]!, owner);
    expect(await stoppedBy(), "a refusal not about a unit was passed over").toBe("not_of_a_unit");
    expect(await rows(w, "select 1 from listings where import_run_id = $1", [run])).toHaveLength(3);
  });
});

describe("the marks", () => {
  it("asked, answered, called without an answer, called, handed over, erased", async () => {
    const w = await make("dau");
    const { owner, listing } = await scene(w);
    expect(await kinds(w, "LA")).toEqual({});
    await ask(w, listing, owner);
    expect(await kinds(w, "LA")).toEqual({ [listing]: "waiting" });
    await call(w, "LA", listing, "NoAnswer");
    expect(await kinds(w, "LA")).toEqual({ [listing]: "waiting" });
    await bring(w, await message(w, "u1", "Vẫn giá cũ em nhé."));
    expect((await doors(w, "LA").list()).body.marks[listing]).toMatchObject({
      kind: "replied",
      from: null,
      reply: { body: "text", text: "Vẫn giá cũ em nhé." },
    });
    await handOver(w, listing, "X");
    expect(await kinds(w, "LA")).toEqual({});
    expect(await kinds(w, "X")).toEqual({ [listing]: "replied" });
    await handOver(w, listing, "LA");
    await pass(w, 60);
    await call(w, "LA", listing, "PriceKept");
    expect(await kinds(w, "LA"), "stale mark in a new round").toEqual({});
  });

  it("a day later in the same round the mark stays; asked again, it has the time of the later question", async () => {
    const w = await make("hoi_lai");
    const { owner, listing } = await scene(w);
    const wrote = async (entry: string) =>
      (
        await one<{ at: Date }>(
          w,
          "select wrote_at as at from conversation_entries where id = $1",
          [entry],
        )
      ).at.toISOString();
    const mark = async () => (await doors(w, "LA").list()).body.marks[listing];
    const first = await ask(w, listing, owner);
    await pass(w, DAY);
    await poll(w);
    expect(await mark(), "a day took the mark away").toEqual({
      kind: "waiting",
      at: await wrote(first),
    });
    const second = await ask(w, listing, owner);
    expect(await mark(), "the mark has the time of an earlier question").toEqual({
      kind: "waiting",
      at: await wrote(second),
    });
  });

  it("an owner erased on request leaves no question, no answer and no mark", async () => {
    const w = await make("xoa");
    const { owner, listing } = await scene(w);
    await ask(w, listing, owner);
    await bring(w, await message(w, "u1", "Vẫn giá cũ em nhé."));
    const before = doors(w, "LA");
    expect(Object.keys((await before.list()).body.marks), "no mark before").toEqual([listing]);
    expect((await before.open(listing)).status).toBe(200);
    expect(before.said()).toMatch(/Vẫn giá cũ/);
    await eraseContact(w, owner);
    const d = doors(w, "LA");
    const marks = await d.list();
    expect([marks.status, marks.body.marks]).toEqual([200, {}]);
    const opened = await d.open(listing);
    expect([opened.status, opened.body.why], "the drawer still opens").toEqual([409, "not-owner"]);
    expect(d.said()).not.toMatch(/Vẫn giá cũ|Căn này mình/);
  });

  it("somebody who is no longer an owner of the unit takes their question and answer off it", async () => {
    const w = await make("chu_cu");
    const { owner, listing } = await scene(w);
    await ask(w, listing, owner);
    await own(w, await contact(w, ["0900000002"]), listing);
    // The conversation stays theirs to read, through another unit of the same person.
    await unit(w, "LA", owner);
    expect(await kinds(w, "LA")).toEqual({ [listing]: "waiting" });
    await w.db.owner.query(
      "update listing_owners set removed_at = now(), removed_by = $3 where contact_id = $1 and listing_id = $2",
      [owner, listing, w.id.TL],
    );
    expect(await kinds(w, "LA")).toEqual({});
    // The unit is kept all the same, and so is the right to read that conversation: the drawer is told about the owner alone.
    const d = doors(w, "LA");
    const opened = await d.open(listing, owner);
    expect([opened.status, opened.body.why]).toEqual([409, "not-owner"]);
    expect(opened.body.owners).toHaveLength(1);
    expect(opened.body.owners[0]!.contactId, "somebody who is no owner is offered").not.toBe(owner);
    expect(opened.body.talk, "words of somebody who is no owner").toBeUndefined();
    const before = await counts(w);
    const pressed = await d.send(listing, owner);
    expect([pressed.status, pressed.body.why], "told that the unit went").toEqual([
      409,
      "not-owner",
    ]);
    expect(await counts(w)).toEqual(before);
  });

  it("the owner leaves the unit before the message goes: not sent, and the unit is still its keeper's", async () => {
    const w = await make("chu_thoi");
    const { owner, listing } = await scene(w);
    await unit(w, "LA", owner);
    const { body } = await doors(w, "LA").send(listing, owner);
    await disown(w, owner);
    const { granted } = await poll(w, { claims: [await taskOf(w, body.id)] });
    expect(granted ?? []).toEqual([]);
    expect(await task(w, await taskOf(w, body.id))).toMatchObject({ why: "unit-moved" });
    expect(await kinds(w, "LA")).toEqual({});
    const left = await doors(w, "LA").open(listing);
    expect([left.status, left.body.why, left.body.owners]).toEqual([409, "not-owner", []]);
  });

  it("words the owner wrote before the question are no answer", async () => {
    const w = await make("tin_cu");
    const { owner, listing } = await scene(w);
    await ask(w, listing, owner);
    await bring(w, await message(w, "u1", "Tin cũ", { agoMs: 120_000 }));
    expect(await kinds(w, "LA"), "old message counted as reply").toEqual({ [listing]: "waiting" });
  });

  it("a fixed number of questions to the database, for two units as for sixty", async () => {
    const w = await make("dem");
    const { owner, listing } = await scene(w);
    await ask(w, listing, owner);
    const few = doors(w, "LA");
    await few.list();
    for (let n = 0; n < 60; n += 1) await unit(w, "LA", owner);
    const many = doors(w, "LA");
    expect((await many.list()).body.reach).toHaveLength(61);
    expect(many.asked()).toBe(few.asked());
  });

  it("without a channel no unit can be written from, and what was asked stays", async () => {
    const w = await make("ngat");
    const { owner, listing } = await scene(w);
    await ask(w, listing, owner);
    expect((await doors(w, "LA").list()).body).toMatchObject({
      zalo: "connected",
      reach: [listing],
    });
    await disconnect(w);
    const { body } = await doors(w, "LA").list();
    expect(body).toMatchObject({ zalo: null, reach: [] });
    expect(body.marks[listing]?.kind).toBe("waiting");
  });

  it("a unit whose owner is no longer in the book has nobody to write to", async () => {
    // Every contact has a number until it is erased, so an owner without one is an owner who is gone.
    const w = await make("khong_so");
    const { listing } = await scene(w);
    const removed = await contact(w, ["0900000009"]);
    const erased = await contact(w, ["0900000008"]);
    const quiet = [await unit(w, "LA", removed), await unit(w, "LA", erased)];
    expect((await doors(w, "LA").list()).body.reach.sort()).toEqual([listing, ...quiet].sort());
    await disown(w, removed);
    await eraseContact(w, erased);
    expect((await doors(w, "LA").list()).body.reach).toEqual([listing]);
    for (const one of quiet) {
      const { status, body } = await doors(w, "LA").open(one);
      expect([status, body.why, body.owners]).toEqual([409, "not-owner", []]);
    }
  });
});

describe("the drawer of one unit", () => {
  it("its owners with a number, one conversation at a time, and what a press would answer", async () => {
    const w = await make("ngan");
    const { owner, listing, conversation } = await scene(w);
    const second = await contact(w, ["0900000002"]);
    await own(w, second, listing);
    const d = doors(w, "LA");
    const of = (await d.open(listing, owner)).body;
    expect(of.owners.map((o) => o.contactId).sort()).toEqual([owner, second].sort());
    expect(of).toMatchObject({
      contactId: owner,
      shared: false,
      talk: { conversationId: conversation, block: null },
    });
    expect(of.talk.entries.map((e) => "text" in e && e.text)).toEqual(["Căn này còn không?"]);
    expect((await d.open(listing, second)).body).toMatchObject({
      contactId: second,
      talk: { conversationId: null, entries: [], block: "never-wrote" },
    });
    const stranger = (await d.open(listing, randomUUID())).body;
    expect([stranger.why, stranger.owners.length]).toEqual(["not-owner", 2]);
    expect(d.saidOfPeople(), "a phone number in the drawer").not.toMatch(/\d{9}/);
  });

  it("the connection is gone: said in a word the drawer has, and what was said stays", async () => {
    const w = await make("ngan_mat_noi");
    const { owner, listing } = await scene(w);
    await pass(w, 600);
    const { talk: of, channel } = (await doors(w, "LA").open(listing, owner)).body;
    expect([channel.state, of.block]).toEqual(["lost", "lost"]);
    expect(of.entries).toHaveLength(1);
  });

  it("the last question that did not go is there to be sent again; another unit of the owner is told", async () => {
    const w = await make("ngan_hong");
    const { owner, listing } = await scene(w);
    const { body } = await doors(w, "LA").send(listing, owner);
    await carryOut(w, await taskOf(w, body.id), { outcome: "not-done", why: "refused" });
    expect((await doors(w, "LA").open(listing)).body.last).toEqual({
      text: QUESTION,
      delivery: "not-sent",
      why: "refused",
    });
    const beside = await unit(w, "LA", owner);
    await stand(w, beside, 30);
    expect((await doors(w, "LA").open(listing)).body.shared).toBe(false);
    await ask(w, beside, owner);
    expect((await doors(w, "LA").open(listing)).body.shared).toBe(true);
  });
});

describe("who", () => {
  it("only the keeper of the unit reads it on Today and sends from there", async () => {
    const w = await make("ai");
    const { owner, listing } = await scene(w);
    await ask(w, listing, owner);
    // One and the same person: a list agent of A who keeps nothing here, a company admin of B; and a list agent of B.
    await w.db.owner.query(
      "update company_members set roles = '{ListAgent}' where company_id = $1 and user_id = $2",
      [w.B, w.id.Y],
    );
    const before = await counts(w);
    const NOT_KEPT = [409, "unit-moved"];
    const NO_TODAY = [404, undefined];
    for (const [who, company, list, refusal] of [
      ["X", "A", 200, NOT_KEPT],
      ["TL", "A", 404, NO_TODAY],
      ["CA", "A", 404, NO_TODAY],
      // The role alone is refused by the permission table, which these handlers are not given: past it nothing is found.
      ["BA", "A", 404, NO_TODAY],
      ["X", "B", 404, NO_TODAY],
      ["Y", "B", 200, NOT_KEPT],
    ] as const) {
      const d = doors(w, who, company);
      const what = `${who} ${company}`;
      const answer = await d.list();
      expect(answer.status, what).toBe(list);
      if (answer.status === 200) expect(answer.body, what).toMatchObject({ reach: [], marks: {} });
      expect((await d.open(listing)).status, what).toBe(404);
      const sent = await d.send(listing, owner);
      expect([sent.status, sent.body.why], `reader can send from today: ${what}`).toEqual(refusal);
      expect(d.said(), what).not.toContain(QUESTION);
    }
    expect(await counts(w)).toEqual(before);
  });

  it("a team lead who is a list agent too: their own units only", async () => {
    const w = await make("hai_vai");
    const { owner, listing } = await scene(w);
    await ask(w, listing, owner);
    await roles(w, "TL", ["TeamLead", "ListAgent"]);
    const mine = await contact(w, ["0900000005"]);
    const kept = await unit(w, "TL", mine);
    await stand(w, kept, 20);
    const { body } = await doors(w, "TL").list();
    expect(body).toMatchObject({ reach: [kept], marks: {} });
    expect((await doors(w, "TL").open(listing)).status).toBe(404);
    expect(Object.keys(await doors(w, "TL").tasks())).toEqual([mine]);
  });
});

describe("the next tasks and the way to a conversation", () => {
  it("are the units of Today one by one, by owner; a saved call takes one away", async () => {
    const w = await make("viec_ke");
    const { owner, listing } = await scene(w);
    const paused = await unit(w, "LA", owner);
    await stand(w, paused, 40, "Hold");
    const second = await contact(w, ["0900000002"]);
    const fresh = await unit(w, "LA", second);
    await stand(w, fresh, 1);
    const other = await contact(w, ["0900000003"]);
    const long = await unit(w, "LA", other);
    await stand(w, long, 30);
    const today = await as(w, "LA", (c) => readToday(c, w.id.LA, new Date()));
    const expected = [
      ...today.queue.items.map((i) => ({ listingId: i.listing.id, task: "price" })),
      ...(today.queue.reminders?.items ?? []).map((i) => ({
        listingId: i.listing.id,
        task: "waiting",
      })),
    ];
    expect(expected.map((t) => t.listingId).sort()).toEqual([listing, paused, long].sort());
    const tasks = await doors(w, "LA").tasks();
    expect(
      tasks[second],
      `a next task for a unit that is not on Today: ${codeOf(fresh)}`,
    ).toBeUndefined();
    expect(tasks[owner]).toEqual(
      expected
        .filter((t) => t.listingId !== long)
        .map((t) => expect.objectContaining(t) as unknown),
    );
    expect(tasks[other]).toEqual([expect.objectContaining({ listingId: long, task: "price" })]);
    await call(w, "LA", paused, "StillPaused");
    expect((await doors(w, "LA").tasks())[owner]).toHaveLength(1);
    await stand(w, listing, 1);
    await stand(w, long, 1);
    expect(await doors(w, "LA").tasks()).toEqual({});
    expect(await doors(w, "LA").keeps(), "a keeper with nothing left today").toBe(true);
    expect(await doors(w, "X").keeps(), "a list agent without a unit").toBe(false);
    for (const who of ["TL", "CA"] as const)
      expect(await doors(w, who).tasks(), "next task shown to a non-holder").toEqual({});
  });

  it("a record opens the conversation for the keeper and the team lead, by its id, and for nobody else", async () => {
    const w = await make("mo");
    const { owner, listing, conversation } = await scene(w);
    const namesake = await contact(w, ["0900000002"]);
    const theirs = await unit(w, "X", namesake);
    const silent = await contact(w, ["0900000003"]);
    await own(w, silent, listing);
    await recognise(w, "LA", silent, "0900000003", "u3");
    const wanted = [{ contactId: owner, conversationId: conversation }];
    /** What the pages of the units and of the contacts are drawn with. */
    const onPage = (who: Person) =>
      withCompany(w.pool, { userId: w.id[who], companyId: w.A }, async (client) =>
        Object.entries((await readZaloPeople(client))?.talks ?? {}),
      );
    for (const who of ["LA", "TL"] as const) {
      expect(await doors(w, who).talks(`listing=${listing}`), who).toEqual(wanted);
      expect(await doors(w, who).talks(`contact=${owner}`), who).toEqual(wanted);
      expect(await doors(w, who).talks(`listing=${theirs}`), who).toEqual([]);
    }
    for (const who of ["X", "CA", "BA"] as const) {
      expect(await doors(w, who).talks(`listing=${listing}`), who).toEqual([]);
      expect(await doors(w, who).talks(`contact=${owner}`), who).toEqual([]);
    }
    for (const who of ["LA", "TL"] as const)
      expect(await onPage(who), who).toEqual([[owner, conversation]]);
    for (const who of ["X", "CA", "BA"] as const) expect(await onPage(who), who).toEqual([]);
    await disconnect(w);
    expect(await doors(w, "LA").talks(`listing=${listing}`)).toEqual([]);
    expect(await onPage("LA")).toEqual([]);
  });

  it("a lookup older than a day changes none of it", async () => {
    const w = await make("hom_sau");
    const { owner, listing } = await scene(w);
    await ask(w, listing, owner);
    await stand(w, listing, 25);
    await pass(w, DAY);
    expect(await kinds(w, "LA")).toEqual({ [listing]: "waiting" });
  });
});

describe("an owner who never wrote (migration 079)", () => {
  const PHONE = "0900000003";
  /** A unit LA keeps, and what the network last said of its owner. */
  async function silent(w: World, says: "friend" | "none") {
    const owner = await contact(w, [PHONE]);
    const listing = await unit(w, "LA", owner);
    const conversation = await recognise(w, "LA", owner, PHONE, "u3");
    await poll(w, ABLE);
    await look(w, "LA", owner, PHONE, saw("u3", says));
    return { owner, listing, conversation };
  }

  it("a friend: the drawer and the inbox open alike for whoever keeps the unit, and the press goes", async () => {
    const w = await make("ban");
    const { owner, listing, conversation } = await silent(w, "friend");
    const { talk: shown, zalo } = (await doors(w, "LA").open(listing)).body;
    expect(shown).toMatchObject({ conversationId: conversation, block: null });
    expect(zalo?.relations?.[owner]).toMatchObject({ known: "person", relation: "friend" });
    expect((await doors(w, "LA").inbox(conversation)).block, "two places disagree").toBeNull();
    expect((await doors(w, "TL").inbox(conversation)).block).toBe("never-wrote");
    expect((await doors(w, "LA").send(listing, owner)).status).toBe(200);
  });

  it("not a friend: neither opens, the press is refused, and the drawer knows how they stand", async () => {
    const w = await make("chua_ban");
    const { owner, listing, conversation } = await silent(w, "none");
    const { talk: shown, zalo } = (await doors(w, "LA").open(listing)).body;
    expect([shown.block, zalo?.relations?.[owner]?.relation]).toEqual(["never-wrote", "none"]);
    expect(Object.keys(zalo?.relations ?? {}), "another owner in the drawer").toEqual([owner]);
    expect((await doors(w, "LA").inbox(conversation)).block).toBe("never-wrote");
    expect((await doors(w, "LA").send(listing, owner)).body.why).toBe("never-wrote");
  });

  it("nobody was found: it does not open, and the drawer knows that", async () => {
    const w = await make("khong_ra");
    const owner = await contact(w, [PHONE]);
    const listing = await unit(w, "LA", owner);
    await poll(w, ABLE);
    await look(w, "LA", owner, PHONE, nobody);
    const { talk: shown, zalo } = (await doors(w, "LA").open(listing)).body;
    expect([shown.block, zalo?.relations?.[owner]?.known]).toEqual(["never-wrote", "not-found"]);
  });

  it("while the connection is lost, only whoever could be written to keeps the box", async () => {
    const w = await make("mat_noi");
    const { listing: friend } = await silent(w, "friend");
    const stranger = await unit(w, "LA", await contact(w, ["0900000004"]));
    const { listing: wrote } = await talk(w);
    await pass(w, 600);
    const waits = async (id: string) => {
      const { block, waits: kept } = (await doors(w, "LA").open(id)).body.talk;
      return [block, kept];
    };
    expect(await waits(friend)).toEqual(["lost", true]);
    expect(await waits(wrote)).toEqual(["lost", true]);
    expect(await waits(stranger)).toEqual(["lost", undefined]);
  });

  it("of two people behind two numbers, the question goes to the one who is a friend", async () => {
    const w = await make("hai_so");
    const owner = await contact(w, [PHONE, "0900000004"]);
    const listing = await unit(w, "LA", owner);
    const friend = await recognise(w, "LA", owner, PHONE, "u3");
    await poll(w, ABLE);
    await look(w, "LA", owner, PHONE, saw("u3", "friend"));
    await poll(w, ABLE);
    await look(w, "LA", owner, "0900000004", saw("u4", "none"));
    const { talk: shown } = (await doors(w, "LA").open(listing)).body;
    expect(shown).toMatchObject({ conversationId: friend, block: null });
    const { body } = await doors(w, "LA").send(listing, owner, {
      conversationId: shown.conversationId!,
    });
    expect(
      await one(w, "select conversation_id as id from conversation_entries where id = $1", [
        body.id,
      ]),
    ).toEqual({ id: friend });
  });
});

describe("an owner who is two people on the network, both certain, and both wrote", () => {
  /**
   * B wrote last, so the drawer opens on B; then A writes while it is open. On the real clock: `pass` makes a conversation older
   * and not the lookup, and whoever wrote before they were looked up is not certain any more.
   */
  async function overtaken(w: World) {
    const owner = await contact(w, ["0900000003", "0900000004"]);
    const listing = await unit(w, "LA", owner);
    const a = await recognise(w, "LA", owner, "0900000003", "u3");
    const b = await recognise(w, "LA", owner, "0900000004", "u4");
    await bring(w, await message(w, "u3", "Tôi nghe đây."));
    await bring(w, await message(w, "u4", "Em cứ nhắn số này."));
    const { talk: shown } = (await doors(w, "LA").open(listing)).body;
    expect(shown).toMatchObject({ conversationId: b, block: null });
    await bring(w, await message(w, "u3", "Ai đấy ạ?"));
    // Both can be written to all the same, and a drawer opened now is with the other one: nothing but the screen says who is meant.
    for (const id of [a, b])
      expect((await doors(w, "LA").inbox(id)).block, "the scene: one of them is closed").toBeNull();
    expect((await doors(w, "LA").open(listing)).body.talk.conversationId, "the scene").toBe(a);
    return { owner, listing, a, b };
  }
  const receiverOf = async (w: World, entry: string) =>
    (
      await one<{ id: string }>(
        w,
        "select conversation_id as id from conversation_entries where id = $1",
        [entry],
      )
    ).id;

  it("the press goes to whoever the drawer shows, though the other one wrote since", async () => {
    const w = await make("hai_nguoi");
    const { owner, listing, b } = await overtaken(w);
    const press = { requestId: randomUUID(), conversationId: b };
    const { status, body } = await doors(w, "LA").send(listing, owner, press);
    expect(status, `refused: ${body.why}`).toBe(200);
    expect(await receiverOf(w, body.id), "it went to somebody the drawer does not show").toBe(b);
    // The same press again is the same message, whoever wrote in between.
    const after = await counts(w);
    await bring(w, await message(w, "u3", "Alô?"));
    const again = await doors(w, "LA").send(listing, owner, press);
    expect([again.status, again.body.id, again.body.taskId]).toEqual([200, body.id, body.taskId]);
    expect(await counts(w), "one press, two messages").toEqual({
      ...after,
      entries: after.entries + 1,
    });
  });

  it("the drawer that is open stays with them; one opened anew is with whoever wrote last", async () => {
    const w = await make("hai_nguoi_mo");
    const { owner, listing, a, b } = await overtaken(w);
    const d = doors(w, "LA");
    const { talk: still } = (await d.stay(listing, owner, b)).body;
    expect(still, "the drawer moved to somebody else by itself").toMatchObject({
      conversationId: b,
      block: null,
    });
    expect(JSON.stringify(still.entries), "words of somebody else").not.toContain("Ai đấy ạ?");
    expect((await d.open(listing)).body.talk.conversationId).toBe(a);
  });

  it("the press whose answer was lost, called again with another conversation on the screen: the message that is stored", async () => {
    const w = await make("hai_nguoi_mat_loi");
    const { owner, listing, a, b } = await overtaken(w);
    const another = await contact(w, ["0900000008"]);
    const ofAnother = await unit(w, "LA", another);
    const talkOfAnother = await recognise(w, "LA", another, "0900000008", "u8");
    await own(w, another, listing);
    const d = doors(w, "LA");
    const requestId = randomUUID();
    const { body } = await d.send(listing, owner, { requestId, conversationId: b });
    const after = await counts(w);
    const again = await d.send(listing, owner, { requestId, conversationId: a });
    expect([again.status, again.body.id, again.body.taskId], "not the message stored").toEqual([
      ...[200, body.id, body.taskId],
    ]);
    expect(again.body.elsewhere, "nothing says that it went to the other one").toBe(true);
    // The id of that press for another question is a mistake of the caller: nothing is told as gone, and nothing goes.
    for (const [what, at, to, more] of [
      ["other words", listing, owner, { conversationId: a, text: "Chữ khác" }],
      ["another unit", await unit(w, "LA", owner), owner, { conversationId: a }],
      ["another owner", ofAnother, another, { conversationId: talkOfAnother }],
      ["the other owner of the unit", listing, another, { conversationId: talkOfAnother }],
    ] as const) {
      const other = await d.send(at, to, { requestId, ...more });
      expect([other.status, other.body.id], `${what}: told as the message stored`).toEqual([
        ...[409, undefined],
      ]);
    }
    // The conversation is this owner's no longer: the press is still the one that was stored.
    await w.db.owner.query("update conversations set contact_id = $2 where id = $1", [
      b,
      await contact(w, ["0900000005"]),
    ]);
    const late = await d.send(listing, owner, { requestId, conversationId: b });
    expect([late.status, late.body.taskId], "refused before it was looked for").toEqual([
      ...[200, body.taskId],
    ]);
    expect(await counts(w), "one press, two messages").toEqual(after);
  });

  it("a conversation that is not this owner's: closed, refused, nothing written, and not a word of whether there is one", async () => {
    const w = await make("hai_nguoi_la");
    const { owner, listing, a, b } = await overtaken(w);
    const d = doors(w, "LA");
    const answers: [string, unknown, unknown][] = [];
    const refuses = async (conversation: string, what: string) => {
      const before = await counts(w);
      const shown = await d.stay(listing, owner, conversation);
      expect(shown.body.talk, what).toMatchObject({
        ...{ conversationId: null, entries: [], block: "locked" },
      });
      const press = await d.send(listing, owner, { conversationId: conversation });
      expect([press.status, press.body.why], what).toEqual([409, "never-wrote"]);
      expect(await counts(w), what).toEqual(before);
      answers.push([what, shown.body.talk, press.body]);
    };
    await refuses(randomUUID(), "a conversation nobody has");
    // Both kept by the same person, so both are theirs to read: only the owner it is under says no.
    const other = await contact(w, ["0900000005"]);
    await unit(w, "LA", other);
    await refuses(
      await recognise(w, "LA", other, "0900000005", "u5"),
      "a conversation of the owner of another unit was taken",
    );
    const beside = await contact(w, ["0900000006"]);
    await own(w, beside, listing);
    const ofBeside = await recognise(w, "LA", beside, "0900000006", "u6");
    await bring(w, await message(w, "u6", "Chào em."));
    await refuses(ofBeside, "a conversation of the other owner of this unit was taken");
    await connect(w, HASH_2, "B");
    const abroad = await one<{ id: string }>(
      w,
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
       values ($1, $2, $3, 'u7', $4) returning id`,
      [w.B, (await channel(w, "B")).id, HASH_2, await contact(w, ["0900000007"], "B")],
    );
    await refuses(abroad.id, "a conversation of another company was taken");
    for (const [what, shown, press] of answers.slice(1))
      expect([shown, press], `${what}: told apart from none`).toEqual(answers[0]!.slice(1));

    // It was theirs when the drawer opened. Closed and opened again, the drawer is with the one who can be written to.
    await w.db.owner.query("update conversations set contact_id = $2 where id = $1", [b, other]);
    await refuses(b, "the conversation went to another contact");
    // By name: the unit has two owners by now, and a drawer that names none opens on whoever wrote last.
    const { talk: reopened } = (await d.open(listing, owner)).body;
    expect([reopened.conversationId, reopened.block], "opened again on the closed one").toEqual([
      ...[a, null],
    ]);
  });

  it("the number of the one on the screen is changed: nothing goes, and the drawer opened again offers to look", async () => {
    const w = await make("hai_nguoi_doi_so");
    const { owner, listing, a, b } = await overtaken(w);
    await bring(w, await message(w, "u4", "Tôi đây."));
    await phones(w, owner, ["0900000003"]);
    const before = await counts(w);
    const d = doors(w, "LA");
    const press = await d.send(listing, owner, { conversationId: b });
    expect([press.status, press.body.why]).toEqual([409, "number-changed"]);
    expect(await counts(w)).toEqual(before);
    expect((await d.stay(listing, owner, b)).body.talk).toMatchObject({
      ...{ conversationId: b, block: "number-changed" },
    });
    // A number that was dropped closes every conversation of the owner until somebody is looked up again, and the drawer offers that.
    const { talk: reopened } = (await d.open(listing)).body;
    expect([reopened.conversationId, reopened.block]).toEqual([a, "number-changed"]);
    expect(reopened.find, "no way on").toBeDefined();
  });

  it("an owner without any conversation: refused as before, and nothing is written", async () => {
    const w = await make("chua_co_cuoc");
    const { conversation } = await scene(w);
    const owner = await contact(w, ["0900000008"]);
    const listing = await unit(w, "LA", owner);
    const before = await counts(w);
    const d = doors(w, "LA");
    expect((await d.open(listing)).body.talk).toMatchObject({
      ...{ conversationId: null, block: "never-wrote" },
    });
    for (const conversationId of [randomUUID(), conversation]) {
      const press = await d.send(listing, owner, { conversationId });
      expect([press.status, press.body.why]).toEqual([409, "never-wrote"]);
    }
    expect(await counts(w)).toEqual(before);
  });
});

it("an answer that came on the brokerage's new account answers the question asked on the old one", async () => {
  const w = await make("doi_so");
  const { owner, listing } = await scene(w);
  await ask(w, listing, owner);
  expect(await kinds(w, "LA")).toEqual({ [listing]: "waiting" });
  await connect(w, HASH_2);
  await recognise(w, "LA", owner, "0900000001", "u1-moi");
  await bring(w, await message(w, "u1-moi", "Vẫn giá cũ em nhé.", { account: HASH_2 }));
  expect(await kinds(w, "LA")).toEqual({ [listing]: "replied" });
});
