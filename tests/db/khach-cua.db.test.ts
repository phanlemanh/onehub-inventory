// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E1, E6, E7, E8 and E12), migration 083 on this lane's Postgres: the doors of the
// inbox as a person calls them, over the world of the contract. What the database lets each role read is
// khach-doc.db.test.ts and khach-quyen.db.test.ts; here is what the answers carry.
//   «danh sach va cuoc» — the list and one conversation, for every reader.
//   «xong va cho tra loi» — each side is counted, and closed, for whoever reads it.
//   «quan he tren Zalo» — what is known of a buyer on the network, for who looks after them.
//   «loi mo cuoc» — who is offered the way into a conversation, by the side its lines stand on.
//   «gan phia o cua» — a team lead places a line; nobody else has the door.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { ConversationRow, InboxView } from "@/modules/messaging/conversation";
import {
  readRelation,
  readRelations,
  readTalksOf,
  readZaloOffer,
  readZaloPeople,
} from "@/modules/messaging/relation-store";

import { dropWorld, type World } from "./bang-quyen-world";
import { setRoles } from "./giao-world";
import { as, disown, mergeContacts, one, rows, unit } from "./hop-thu-world";
import { GIVEN_TO_F, LINES, READERS, type Reader, type Somebody } from "./khach-bang";
import { doors } from "./khach-doors";
import {
  buyerWorld,
  nameOf,
  person,
  PERSON,
  removeUnit,
  say,
  wordsOf,
  type BuyerWorld,
} from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
type Talk = keyof BuyerWorld["conversations"];
const TALKS = (w: BuyerWorld) => Object.keys(w.conversations) as Talk[];

async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`cua_${suffix}`);
  worlds.push(w);
  await rows(
    w,
    `update conversations set assigned_to = $2, assigned_by = $3, assigned_at = now(), assignment = gen_random_uuid()
      where id = any ($1)`,
    [GIVEN_TO_F.map((of) => w.conversations[of as Talk]), w.id[PERSON.F], w.id.TL],
  );
  return w;
}

/** The lines of the world are written straight into the table: this says that what came in did, as the service does. */
const wrote = (w: World, conversation: string) =>
  rows(
    w,
    `update conversations v set last_in_seq = (select max(e.seq) from conversation_entries e
                                                where e.conversation_id = v.id and e.kind = 'in') where v.id = $1`,
    [conversation],
  );

const textOf = (entry: { text?: string } | object) => ("text" in entry ? entry.text : undefined);
const rowOf = (view: InboxView, id: string): ConversationRow | undefined =>
  view.conversations.find((row) => row.id === id);

describe("danh sach va cuoc", () => {
  it("each reader is sent the lines of the contract, and the rest of the conversations are not there", async () => {
    const w = await make("doc");
    const door = doors(w);
    const said = (of: Talk, who: Reader) =>
      LINES.filter(
        (line) =>
          line.of === of &&
          line.readers.includes(who) &&
          !["assign", "confirm"].includes(line.kind),
      ).map(wordsOf);
    for (const who of READERS)
      for (const of of TALKS(w)) {
        const { status, body } = await door.read(who, w.conversations[of]);
        const want = said(of, who);
        const got = status === 200 ? body.entries.map(textOf).filter(Boolean) : [];
        expect(got.sort(), `what ${who} is sent of ${of}`).toEqual(want.sort());
      }
  });

  it("the list of K holds the buyers K looks after, and no word of an owner, a unit or an assignment", async () => {
    const w = await make("k");
    const door = doors(w);
    const view = await door.list("K");
    expect(view.conversations.map((row) => row.name).sort()).toEqual([nameOf("M"), nameOf("U")]);
    for (const row of view.conversations) {
      expect(row.units, "a unit").toEqual([]);
      expect(row.givenBy).toBeUndefined();
      expect(row.beingRead).toBeUndefined();
    }
    // Whom K may look up: the buyers K looks after, N too, who never wrote. P stands on a unit, so K is not told of P.
    expect(view.owners.map((row) => row.name).sort()).toEqual([
      nameOf("M"),
      nameOf("N"),
      nameOf("U"),
    ]);
    for (const row of view.owners) {
      expect(row.buyer, "K is sent somebody as an owner").toBe(true);
      expect(row.units, "a unit").toEqual([]);
    }
    for (const of of ["M", "U"] as const) {
      const { body } = await door.read("K", w.conversations[of]);
      expect(body.assignedTo, "K learns whom it was given to").toBeNull();
      expect(body.assignment, "K learns whom it was given to").toBeNull();
      expect(body.isBuyer).toBeUndefined();
      expect(
        body.entries.some((entry) => "side" in entry),
        "K is sent the side of a line",
      ).toBe(false);
      expect(JSON.stringify(body)).not.toContain(w.id[PERSON.D]);
      expect(JSON.stringify(body)).not.toContain(w.id[PERSON.F]);
    }
    // Nobody has placed a line K wrote: K still reads it, and is not told that it waits for a side.
    const own = LINES.find((line) => line.of === "M" && line.by === "K" && line.kind === "out")!;
    const placed = "update conversation_entries set transaction_side = $2 where id = $1";
    await rows(w, placed, [w.lines[wordsOf(own)], "unclear"]);
    const unplaced = (await door.read("K", w.conversations.M)).body.entries.find(
      (entry) => textOf(entry) === wordsOf(own),
    );
    expect(unplaced, "K lost a line of their own").toBeDefined();
    expect("side" in unplaced!, "K is sent the side of a line").toBe(false);
    await rows(w, placed, [w.lines[wordsOf(own)], "buyer"]);
    // P stands on a unit, Q is K2's and A only owns: one answer for the three, and nothing in the list.
    const [p, q, a] = [
      await door.read("K", w.conversations.P),
      await door.read("K", w.conversations.Q),
      await door.read("K", w.conversations.A),
    ];
    expect(p).toEqual({ status: 404, body: { error: "not-found" } });
    expect(q).toEqual(p);
    expect(a, "K is told that A is no buyer").toEqual(p);
    expect(await door.read("K", randomUUID()), "an id of nothing is told apart").toEqual(p);
    expect(JSON.stringify(view)).not.toContain(w.conversations.P);
  });

  it("whoever keeps the unit is told that a line is being looked at, after the rows that have an hour, and without one", async () => {
    const w = await make("cau_bao");
    const door = doors(w);
    const M = w.conversations.V;
    // H keeps the unit of V, whom K looks after; every line H may read is taken away.
    await rows(
      w,
      "delete from conversation_entries where conversation_id = $1 and transaction_side <> 'unclear'",
      [M],
    );
    await rows(w, "delete from conversation_entries where conversation_id = $1 and kind <> 'in'", [
      M,
    ]);
    const view = await door.list("H");
    const row = rowOf(view, M);
    expect(row, "nobody told the keeper").toMatchObject({ beingRead: true, name: nameOf("V") });
    expect(row!.last).toBeUndefined();
    expect(row!.lastAt, "the hour of a line nobody may read").toBeUndefined();
    expect(view.conversations.at(-1)!.id).toBe(M);
    const { body } = await door.read("H", M);
    expect(body).toMatchObject({ beingRead: true, entries: [] });
    for (const who of ["T", "CA"] as const)
      expect(rowOf(await door.list(who), M)!.beingRead, who).toBeUndefined();
    expect(rowOf(await door.list("K"), M)).toBeUndefined();
  });

  it("whoever reads the whole brokerage is told that the person is a buyer, and the team lead alone sees the sides", async () => {
    const w = await make("truong_nhom");
    const door = doors(w);
    const read = async (who: Reader, of: Talk) => (await door.read(who, w.conversations[of])).body;
    for (const who of ["T", "CA"] as const) {
      expect((await read(who, "M")).isBuyer, who).toBe(true);
      expect((await read(who, "A")).isBuyer, who).toBeUndefined();
    }
    const sides = (await read("T", "P")).entries.map((e) => ("side" in e ? e.side : undefined));
    expect(new Set(sides)).toEqual(new Set(["buyer", "unclear", "list"]));
    for (const who of ["CA", "D"] as const)
      expect(
        (await read(who, "P")).entries.some((e) => "side" in e),
        `${who} is sent a side`,
      ).toBe(false);
    expect((await read("T", "M")).assignedTo).toBe(w.id[PERSON.F]);
  });

  it("a buyer's number changed: who looks after them is offered the lookup, and whoever may not look up is not", async () => {
    const w = await make("doi_so");
    const door = doors(w);
    const M = w.conversations.M;
    await rows(w, "update conversations set phone_changed_at = now() where id = $1", [M]);
    const { body } = await door.read("K", M);
    expect(body).toMatchObject({ block: "number-changed", closed: "number-changed" });
    expect(body.find, "K is offered no lookup").toEqual({ phones: 1, version: 1 });
    expect((await door.read("T", M)).body.find).toEqual({ phones: 1, version: 1 });
    expect((await door.read("CA", M)).body.find).toBeUndefined();
  });

  it("a conversation that is locked: K is told that it is and nothing beside it, the team lead reads why", async () => {
    const w = await make("khoa");
    const door = doors(w);
    const M = w.conversations.M;
    await wrote(w, M);
    // G once owned a unit: merged into M, the owner's rule of row ZL-3 locks the conversation.
    await mergeContacts(w, w.contacts.G, w.contacts.M);
    const { body } = await door.read("K", M);
    expect(body.block, "K may write where nothing goes").toBe("locked");
    expect(body.lock, "K is told why").toEqual({ why: "locked" });
    expect(body.merged, "a reminder beside a lock").toBeUndefined();
    const lead = (await door.read("T", M)).body;
    expect(lead.block).toBe("locked");
    expect(lead.lock?.why).toMatch(/^merged/);
  });

  it("after a merge of two buyers the reminder stands in the conversation, and it can still be answered", async () => {
    const w = await make("vua_gop");
    const door = doors(w);
    const M = w.conversations.M;
    await wrote(w, M);
    await rows(
      w,
      `insert into number_lookups (company_id, number_id, account, conversation_id, first_at, last_at)
       select v.company_id, n.id, v.account, v.id, now() - interval '1 day', now() - interval '1 day'
         from conversations v join contact_numbers n on n.contact_id = v.contact_id and n.company_id = v.company_id
        where v.id = $1`,
      [M],
    );
    await rows(w, "update conversations set started_at = now() - interval '3 days' where id = $1", [
      M,
    ]);
    expect((await door.read("K", M)).body.merged).toBeUndefined();
    await mergeContacts(w, w.contacts.Q, w.contacts.M);
    const { body } = await door.read("K", M);
    expect(body.block).toBeNull();
    expect(body.merged, "nobody told K of the merge").toMatchObject({ by: "[Tên]", tail: "011" });
    expect((await door.read("CA", M)).body.merged).not.toHaveProperty("tail");
  });
});

describe("xong va cho tra loi", () => {
  const waits = async (w: BuyerWorld, who: Reader, of: Talk) =>
    rowOf(await doors(w).list(who), w.conversations[of])?.waiting;

  it("a side that is done for one reader still waits for whoever reads the other", async () => {
    const w = await make("xong");
    const door = doors(w);
    const P = w.conversations.P;
    // P writes twice more, after every answer; the team lead says that one is about the unit and the other about buying.
    for (const side of ["list", "buyer"] as const) {
      const { id } = await one<{ id: string }>(
        w,
        `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
         select company_id, id, 'in', '[lời mới]', $2 from conversations where id = $1 returning id`,
        [P, `moi-${side}`],
      );
      expect((await door.tag("T", P, id, side)).status).toBe(200);
    }
    const seq = Number(
      (
        await one<{ n: string }>(
          w,
          "select max(seq) as n from conversation_entries where conversation_id = $1",
          [P],
        )
      ).n,
    );
    expect(await waits(w, "D", "P")).toBe(true);
    expect(await waits(w, "T", "P")).toBe(true);
    expect(await door.mark("D", P, "done", seq)).toEqual({ status: 200, body: { status: "done" } });
    expect(await waits(w, "D", "P")).toBe(false);
    expect((await door.read("D", P)).body.status).toBe("done");
    expect(await waits(w, "T", "P"), "D closed what D does not read").toBe(true);
  });

  it("two list agents keep a unit each of one owner who buys: what D closes still waits for H on the buyer's side", async () => {
    const w = await make("hai_dau_chu");
    const door = doors(w);
    const R = w.conversations.R;
    // R owns a second unit, which D keeps. R writes about the units and about buying.
    await rows(
      w,
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values ($1, $2, $3, 'Seller', $4)`,
      [w.A, w.contacts.R, w.units.A, w.id.TL],
    );
    for (const side of ["list", "buyer"] as const) {
      const { id } = await one<{ id: string }>(
        w,
        `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
         select company_id, id, 'in', '[lời mới]', $2 from conversations where id = $1 returning id`,
        [R, `moi-${side}`],
      );
      expect((await door.tag("T", R, id, side)).status).toBe(200);
    }
    expect([await waits(w, "D", "R"), await waits(w, "H", "R")]).toEqual([true, true]);
    expect((await door.mark("D", R, "done", Number.MAX_SAFE_INTEGER)).status).toBe(200);
    expect(await waits(w, "D", "R")).toBe(false);
    expect(await waits(w, "H", "R"), "D closed what H still has to answer").toBe(true);
  });

  it("done covers what was seen: a line since is a conflict, on any side the person reads", async () => {
    const w = await make("xung_dot");
    const door = doors(w);
    const M = w.conversations.M;
    expect((await door.mark("K", M, "done", 0)).status, "a line nobody saw was closed").toBe(409);
    expect((await door.read("K", M)).body.status).toBe("open");
    expect((await door.mark("K", M, "done", Number.MAX_SAFE_INTEGER)).status).toBe(200);
    expect((await door.mark("K", M, "open", 0)).status).toBe(200);
    expect((await door.mark("K", w.conversations.Q, "done", 0)).status).toBe(404);
  });
});

describe("dong khong co chu", () => {
  it("to whom a conversation was given and who confirmed a number: by the id of the line, for every reader", async () => {
    const w = await make("dong_giao");
    const door = doors(w);
    const silent = LINES.filter((line) => line.kind === "assign" || line.kind === "confirm");
    for (const who of READERS)
      for (const of of TALKS(w)) {
        const mine = silent.filter((line) => line.of === of);
        const { status, body } = await door.read(who, w.conversations[of]);
        const sent = new Set(status === 200 ? body.entries.map((entry) => entry.id) : []);
        const got = mine.filter((line) => sent.has(w.lines[wordsOf(line)]!)).map(wordsOf);
        const want = mine.filter((line) => line.readers.includes(who)).map(wordsOf);
        expect(got, `lines of giving ${who} is sent of ${of}`).toEqual(want);
      }
  });

  it("the unit of V goes to D: H is not sent the line H wrote there any more", async () => {
    const w = await make("doi_can");
    const door = doors(w);
    const wrote = LINES.filter((l) => l.of === "V" && l.by === "H").map(wordsOf);
    const sent = async () =>
      (await door.read("H", w.conversations.V)).body.entries?.map(textOf) ?? [];
    expect(await sent()).toEqual(expect.arrayContaining(wrote));
    await rows(w, "update listings set list_agent_user_id = $2 where id = $1", [
      w.units.V,
      w.id[PERSON.D],
    ]);
    const after = await sent();
    for (const words of wrote) expect(after, "H reads after the unit went").not.toContain(words);
  });

  it("while M owns a unit no answer to K names the conversation, also after T tags a line «Về việc mua»", async () => {
    const w = await make("dung_ten");
    const door = doors(w);
    const M = w.conversations.M;
    await rows(
      w,
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values ($1, $2, $3, 'Seller', $4)`,
      [w.A, w.contacts.M, w.units.A, w.id.TL],
    );
    const { id } = await one<{ id: string }>(
      w,
      `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
       select company_id, id, 'in', '[lời chưa rõ]', 'chua-ro' from conversations where id = $1 returning id`,
      [M],
    );
    const said = async () =>
      JSON.stringify([
        await door.list("K"),
        await door.read("K", M),
        await door.relation("K", w.contacts.M),
      ]);
    for (const moment of ["before", "after"] as const) {
      if (moment === "after") expect((await door.tag("T", M, id, "buyer")).status).toBe(200);
      const all = await said();
      expect(all, `K is sent the conversation of M, ${moment} the tag`).not.toContain(M);
      expect(all, `K is told that a line waits, ${moment} the tag`).not.toContain("beingRead");
    }
  });
});

describe("gan phia o cua", () => {
  const unclear = async (w: BuyerWorld, of: Somebody) =>
    (
      await one<{ id: string }>(
        w,
        `select id from conversation_entries where conversation_id = $1 and kind = 'in' and transaction_side = 'unclear'
          order by seq desc limit 1`,
        [w.conversations[of as Talk]],
      )
    ).id;

  it("the team lead places a line and puts it right; a line the machine placed stays; nobody else has the door", async () => {
    const w = await make("gan");
    const door = doors(w);
    const P = w.conversations.P;
    const entry = await unclear(w, "P");
    const sent = async () => (await door.read("D", P)).body.entries.map((e) => e.id);
    expect(await sent()).not.toContain(entry);
    for (const who of ["K", "D", "H", "CA"] as const)
      expect((await door.tag(who, P, entry, "list")).status, who).toBe(403);
    expect(await door.tag("T", P, entry, "list")).toEqual({ status: 200, body: { side: "list" } });
    expect(await sent(), "D does not read what was placed on their side").toContain(entry);
    // Read again, the team lead is told that a line may still be moved, and nobody else is.
    const mayMove = async (who: Reader, of: string) =>
      (await door.read(who, of)).body.bothSides === true;
    expect(await mayMove("T", P), "a wrong press cannot be put right later").toBe(true);
    expect(await mayMove("D", P), "a list agent is told that the owner buys").toBe(false);
    expect(await mayMove("T", w.conversations.M), "a menu for nothing").toBe(false);
    expect((await door.tag("T", P, entry, "buyer")).status).toBe(200);
    expect(await sent(), "D still reads what was moved to the buyer's side").not.toContain(entry);
    const stamped = (
      await one<{ id: string }>(
        w,
        "select id from conversation_entries where conversation_id = $1 and kind = 'out' and transaction_side = 'list' limit 1",
        [P],
      )
    ).id;
    expect(await door.tag("T", P, stamped, "buyer")).toMatchObject({
      status: 409,
      body: { why: "not-unclear" },
    });
    // A line of another conversation, and an id that is none, are answered alike.
    expect((await door.tag("T", w.conversations.M, entry, "buyer")).status).toBe(404);
    expect((await door.tag("T", P, w.conversations.M, "buyer")).status).toBe(404);
    expect((await door.tag("T", P, entry, "none")).status).toBe(400);
    // The last unit is taken from P, who only buys now: what went wrong before can still be moved.
    await removeUnit(w, w.units.P);
    expect(await mayMove("T", P), "a former owner's line cannot be moved").toBe(true);
  });
});

describe("quan he tren Zalo", () => {
  it("whoever looks after a buyer reads what is known of them; who invited, only of an invitation of their own", async () => {
    const w = await make("quan_he");
    const { M, P, Q } = w.contacts;
    const invited = (of: Talk, by: string) =>
      rows(
        w,
        `insert into messaging_relations (company_id, conversation_id, relation, found_at, looked_at, looked_by, invited_at, invited_by, confirmed_at)
         select company_id, id, 'asked', now(), now(), $2, now(), $2, now() from conversations where id = $1`,
        [w.conversations[of], by],
      );
    await invited("M", w.id.TL);
    await invited("P", w.id[PERSON.D]);
    const read = (who: Reader) => as(w, PERSON[who], (c) => readRelations(c, [M, P, Q]));
    const known = async (who: Reader) => Object.keys(await read(who)).sort();
    // P stands on a unit of D, and Q is K2's: neither is there for K, and nothing says why.
    expect(await known("K"), "whose marks K reads").toEqual([M]);
    expect(await known("K2")).toEqual([Q]);
    expect(await known("D")).toEqual([P]);
    expect(await known("T"), "the team lead reads the marks of every buyer").toEqual(
      [M, P, Q].sort(),
    );
    for (const who of ["CA", "F", "H"] as const) expect(await known(who), who).toEqual([]);
    // P buys as well, and owns a unit now: spoken of as an owner. The others are greeted and counted as buyers.
    const buyers = async (who: Reader) =>
      Object.entries(await read(who)).flatMap(([id, seen]) => (seen.buyer ? [id] : []));
    expect(await buyers("K")).toEqual([M]);
    expect(await buyers("D"), "an owner is called a buyer").toEqual([]);
    expect((await buyers("T")).sort()).toEqual([M, Q].sort());
    // Another contact of K's becomes one with M: said of the buyer alone, to whoever reads them.
    const merged = async (who: Reader) =>
      Object.entries(await read(who)).flatMap(([id, seen]) => (seen.merged ? [id] : []));
    expect(await merged("T"), "nobody was merged yet").toEqual([]);
    await mergeContacts(w, w.contacts.N, M);
    expect([await merged("K"), await merged("T")], "a buyer who was merged").toEqual([[M], [M]]);
    await mergeContacts(w, w.contacts.U, P);
    expect(await merged("D"), "a list agent is told of a merge").toEqual([]);
    const share = async (who: Reader) => (await as(w, PERSON[who], readZaloOffer))?.buyers;
    expect(await share("K")).toMatchObject({ lookRoom: true, inviteRoom: true });
    expect(await share("T")).toMatchObject({ greeting: expect.stringMatching(/^Chào anh chị/) });
    expect(await share("D"), "a list agent is told of the buyers' share").toBeUndefined();
    const ofM = (await read("K"))[M]!;
    expect(ofM).toMatchObject({ known: "person", relation: "asked", talked: true });
    expect(ofM.invitation).toMatchObject({ state: "asked", mine: false, held: true });
    expect(ofM.invitation!.by, "K was told who invited").toBeUndefined();
    expect((await read("T"))[M]!.invitation).toMatchObject({ mine: true, by: "[Tên]" });
    expect((await read("D"))[P]!.invitation).toMatchObject({ mine: true, by: "[Tên]" });
    await rows(w, "update messaging_relations set invited_by = $2 where conversation_id = $1", [
      w.conversations.M,
      w.id[PERSON.K],
    ]);
    expect((await read("K"))[M]!.invitation).toMatchObject({ mine: true, by: "[Tên]" });
  });

  it("who invited, asked straight of the database for every conversation: only what the person may know", async () => {
    const w = await make("ai_moi");
    for (const [of, by] of Object.entries({ M: PERSON.K, Q: PERSON.T, P: PERSON.T, A: PERSON.D }))
      await rows(
        w,
        `insert into messaging_relations (company_id, conversation_id, invited_at, invited_by)
         select company_id, id, now(), $2 from conversations where id = $1`,
        [w.conversations[of as Talk], w.id[by]],
      );
    const all = [...Object.values(w.conversations), "00000000-0000-4000-8000-000000000000"];
    const told = async (who: Reader) => {
      const { rows: got } = await as(w, PERSON[who], (c) =>
        c.query("select conversation_id as id from app.messaging_inviters($1)", [all]),
      );
      return got
        .map((r) => TALKS(w).find((of) => w.conversations[of] === (r as { id: string }).id))
        .sort();
    };
    const got = Object.fromEntries(await Promise.all(READERS.map(async (r) => [r, await told(r)])));
    expect(got, "who is told who invited").toEqual({
      ...{ K: ["M"], K2: [], D: ["A", "P"], F: [], H: [], T: ["A", "M", "P", "Q"], CA: [] },
    });
  });

  it("whether they talked is asked of the lines the person reads", async () => {
    const w = await make("da_noi");
    const { M } = w.contacts;
    const talked = async (who: Reader) =>
      (await as(w, PERSON[who], (c) => readRelations(c, [M])))[M]!.talked;
    await rows(w, "delete from conversation_sides where conversation_id = $1", [w.conversations.M]);
    await rows(
      w,
      `insert into conversation_sides (company_id, conversation_id, transaction_side, last_entry_at)
       select company_id, id, 'unclear', now() from conversations where id = $1`,
      [w.conversations.M],
    );
    // The service counts what came over the whole conversation; the lines of this world were not brought by it.
    await rows(w, "update conversations set last_in_seq = 1 where id = $1", [w.conversations.M]);
    expect(await talked("T")).toBe(true);
    expect(await talked("K"), "K is told of a line nobody placed").toBe(false);
  });
});

describe("loi mo cuoc", () => {
  /** A conversation of its own, with nothing in it yet, of somebody who owns a unit and buys. */
  async function talkOf(w: BuyerWorld, contact: string, zalo: string): Promise<string> {
    const { id } = await one<{ id: string }>(
      w,
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
       select company_id, channel_id, account, $3, $2 from conversations where id = $1 returning id`,
      [w.conversations.M, contact, zalo],
    );
    return id;
  }
  /** What came in, of two people whose words are nobody else's in this world. */
  const came = (of: "N" | "S") => ({ of, kind: "in", side: "unclear", readers: [] }) as const;
  /** What opens the conversation of a contact: the page of contacts, their record, and what the door of Today reads. */
  const opens = (w: World, who: Reader, contact: string) =>
    as(w, PERSON[who], async (c) => ({
      page: (await readZaloPeople(c))?.talks?.[contact],
      record: (await readRelation(c, contact))?.talk,
      door: (await readTalksOf(c, [contact]))[contact],
    }));
  const all = (talk: string | undefined) => ({ page: talk, record: talk, door: talk });
  const place = (w: World, talk: string, side: "list" | "buyer" | "unclear") =>
    rows(w, "update conversation_entries set transaction_side = $2 where conversation_id = $1", [
      talk,
      side,
    ]);

  it("whoever reads a line, or is told that it waits to be placed, can open the conversation; a line on the other side opens nothing", async () => {
    const w = await make("loi_mo");
    // K looks after them and D keeps their unit; H does both for the other one.
    const both = await person(w, ["Buyer"]);
    await unit(w, PERSON.D, both);
    const ofH = await person(w, ["Buyer"], PERSON.H);
    await unit(w, PERSON.H, ofH);
    const talk = await talkOf(w, both, "zalo-hai-phia");
    const talkOfH = await talkOf(w, ofH, "zalo-hai-phia-h");
    for (const who of ["K", "D", "T"] as const)
      expect(await opens(w, who, both), `${who}: nobody wrote yet`).toEqual(all(undefined));

    await say(w, talk, came("N"));
    await say(w, talkOfH, came("S"));
    /** Who of K, D and T is offered the way in, by the side the line stands on. */
    const offered = async (when: string, table: Record<"unclear" | "list" | "buyer", string>) => {
      for (const [side, readers] of Object.entries(table)) {
        for (const id of [talk, talkOfH]) await place(w, id, side as "unclear" | "list" | "buyer");
        for (const who of ["K", "D", "T"] as const)
          expect(
            await opens(w, who, both),
            `${who}, ${when}, a line on the side «${side}»`,
          ).toEqual(all(readers.split(" ").includes(who) ? talk : undefined));
        expect(await opens(w, "H", ofH), `H, a line on the side «${side}»`).toEqual(all(talkOfH));
      }
    };
    // Whoever looks after a buyer who owns a unit of somebody else is not told of the conversation at all (AC-1).
    await offered("the unit is theirs", { unclear: "D T", list: "D T", buyer: "T" });
    await disown(w, both);
    await offered("the unit is sold", { unclear: "T", list: "T", buyer: "K T" });
  });

  it("whoever does both wrote first and nobody has placed it: their own line opens the conversation, to them alone", async () => {
    const w = await make("dong_minh");
    const both = await person(w, ["Buyer"], PERSON.H);
    await unit(w, PERSON.H, both);
    await unit(w, PERSON.D, both);
    const talk = await talkOf(w, both, "zalo-viet-truoc");
    await say(w, talk, { ...came("N"), kind: "out", by: "H" });
    await place(w, talk, "unclear");
    expect(await opens(w, "H", both), "the line H wrote").toEqual(all(talk));
    expect(await opens(w, "D", both), "D is told that H wrote").toEqual(all(undefined));
  });

  it("whoever does both wrote first and nobody has placed it: the conversation stands in their list, and in no list of who may not read it", async () => {
    const w = await make("danh_sach_minh");
    const door = doors(w);
    // K2 has the two roles of H, and neither looks after this buyer nor keeps a unit of theirs. D keeps one and did not write.
    expect(await setRoles(w, PERSON.K2, "ListAgent", "BuyerAgent")).toBe("ok");
    const both = await person(w, ["Buyer"], PERSON.H);
    await unit(w, PERSON.H, both);
    await unit(w, PERSON.D, both);
    const talk = await talkOf(w, both, "zalo-danh-sach");
    expect(rowOf(await door.list("H"), talk), "nobody wrote yet").toBeUndefined();

    const line = await say(w, talk, { ...came("N"), kind: "out", by: "H" });
    const { side, at } = await one<{ side: string; at: Date }>(
      w,
      "select transaction_side as side, wrote_at as at from conversation_entries where id = $1",
      [line],
    );
    expect(side, "the side the database gives what H wrote").toBe("unclear");
    const view = await door.list("H");
    expect(rowOf(view, talk), "H does not see what H just wrote").toMatchObject({
      ...{ contactId: both, status: "open", waiting: false, lastAt: at.toISOString() },
      last: { id: line, kind: "out" },
    });
    expect(
      view.owners.find((row) => row.contactId === both)?.relation,
      "H is told to invite somebody H wrote to",
    ).toBeUndefined();
    for (const who of ["D", "K2", "K", "F"] as const) {
      const other = await door.list(who);
      expect(rowOf(other, talk), `${who} is sent the conversation`).toBeUndefined();
      expect(JSON.stringify(other), `${who} is sent the line of H`).not.toContain(line);
      expect((await door.read(who, talk)).body.entries ?? [], `${who} reads it`).toEqual([]);
    }
    expect(rowOf(await door.list("T"), talk)).toMatchObject({ last: { id: line } });

    // They answer, and nobody places it: H is told that a line waits, and neither its words nor its hour.
    const answer = await say(w, talk, came("N"));
    await rows(
      w,
      "update conversation_entries set wrote_at = now() + interval '1 hour' where id = $1",
      [answer],
    );
    const after = await door.list("H");
    expect(rowOf(after, talk)).toMatchObject({
      ...{ beingRead: true, lastAt: at.toISOString(), last: { id: line } },
    });
    expect(JSON.stringify(after), "H is sent a line nobody placed").not.toContain(answer);
  });

  it("a line of their own on the list: no word or hour of a line they may not read, and it follows the side and the client", async () => {
    const w = await make("gan_roi");
    const door = doors(w);
    // K looks after the buyer and H keeps the unit, so a line about buying is not H's to read.
    const both = await person(w, ["Buyer"]);
    const listing = await unit(w, PERSON.H, both);
    const talk = await talkOf(w, both, "zalo-gan-roi");
    const own = await say(w, talk, { ...came("N"), kind: "out", by: "H" });
    const rowFor = async (who: Reader) => rowOf(await door.list(who), talk);
    const before = await rowFor("H");
    expect(before).toMatchObject({ last: { id: own }, status: "open", waiting: false });

    // A line of the team lead, newer by an hour, first unplaced and then about buying: nothing of the row moves.
    const theirs = await say(w, talk, { ...came("N"), kind: "out", by: "T" });
    await rows(
      w,
      "update conversation_entries set wrote_at = now() + interval '1 hour' where id = $1",
      [theirs],
    );
    expect(await rowFor("H"), "a line of the team lead nobody placed").toEqual(before);
    expect((await door.tag("T", talk, theirs, "buyer")).status).toBe(200);
    expect(await rowFor("H"), "a line of the team lead about buying").toEqual(before);
    // What the client writes about buying: that it waits for an answer is not said either.
    const answer = await say(w, talk, came("N"));
    expect((await door.tag("T", talk, answer, "buyer")).status).toBe(200);
    expect(await rowFor("H"), "a line of the client about buying").toEqual(before);
    expect(await rowFor("T"), "the team lead is told that it waits").toMatchObject({
      waiting: true,
    });

    // Placed, the line is read by whoever reads that side, and its writer has no more than that.
    expect((await door.tag("T", talk, own, "buyer")).status).toBe(200);
    expect(await rowFor("H"), "a line of H about buying").toBeUndefined();
    expect((await door.tag("T", talk, own, "list")).status).toBe(200);
    expect(await rowFor("H"), "a line of H about the unit").toMatchObject({ last: { id: own } });

    // Unplaced again, and the unit goes to D: the line does not keep the conversation with H, nor give it to D.
    await place(w, talk, "unclear");
    expect(await rowFor("H")).toMatchObject({ last: { id: own } });
    await rows(w, "update listings set list_agent_user_id = $2 where id = $1", [
      listing,
      w.id[PERSON.D],
    ]);
    expect(await rowFor("H"), "H keeps nothing of theirs any more").toBeUndefined();
    expect((await rowFor("D"))?.last, "D is sent the line of H").toBeUndefined();

    // The same for whoever looks after a buyer and gives them up.
    const ofH = await person(w, ["Buyer"], PERSON.H);
    await unit(w, PERSON.H, ofH);
    const second = await talkOf(w, ofH, "zalo-roi-khach");
    const last = await say(w, second, { ...came("S"), kind: "out", by: "H" });
    await disown(w, ofH);
    expect(rowOf(await door.list("H"), second)).toMatchObject({ last: { id: last } });
    await as(w, "TL", (c) =>
      c.query(
        "update contacts set owner_member = $2, updated_by = $3, version = version + 1 where id = $1",
        [ofH, w.id[PERSON.K], w.id.TL],
      ),
    );
    for (const who of ["H", "K"] as const)
      expect(rowOf(await door.list(who), second), `${who}, after K took over`).toBeUndefined();
  });

  it("the hour of a conversation is that of the newest line the person reads, also when they wrote it and nobody has placed it", async () => {
    const w = await make("gio_minh");
    const door = doors(w);
    const own =
      w.lines[wordsOf(LINES.find((l) => l.of === "R" && l.by === "H" && l.kind === "out")!)]!;
    const { at } = await one<{ at: Date }>(
      w,
      "update conversation_entries set wrote_at = now() + interval '1 minute' where id = $1 returning wrote_at as at",
      [own],
    );
    const view = await door.list("H");
    expect(rowOf(view, w.conversations.R)).toMatchObject({
      last: { id: own },
      lastAt: at.toISOString(),
    });
    expect(view.conversations[0]!.id, "the newest stands first").toBe(w.conversations.R);
  });

  it("of two conversations the one with something to read comes first", async () => {
    const w = await make("hai_cuoc");
    const both = await person(w, ["Buyer"]);
    await unit(w, PERSON.D, both);
    const read = await talkOf(w, both, "zalo-doc-duoc");
    const waits = await talkOf(w, both, "zalo-cho-xep");
    await say(w, read, came("N"));
    await place(w, read, "list");
    await say(w, waits, came("S"));
    expect(await opens(w, "D", both), "D opens the conversation with nothing to read").toEqual(
      all(read),
    );
  });
});
