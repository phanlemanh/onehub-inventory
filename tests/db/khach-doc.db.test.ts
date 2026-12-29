// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E1, E7 and E12), migration 083 on this lane's Postgres: who reads which side of a
// conversation, asked under the role the product runs as.
//   «ai doc dong nao» — every line of the contract by every reader, before and after a line is tagged.
//   «ly do het dung» — a reason to read that no longer holds: a unit, an assignment, a role.
//   «dem va cau bao» — «Chờ trả lời», «Xong» and the sentence about a line nobody has placed.
//   «gan phia» — who tags, what cannot be tagged, and a tag beside the report of the service.
// The answers come from khach-bang.ts, written by hand from the contract. The doors are khach-quyen.db.test.ts.
import { randomUUID } from "node:crypto";

import { Client } from "pg";
import { afterEach, describe, expect, it } from "vitest";

import type { EntrySide } from "@/modules/messaging/entry-side";

import { CLOSED } from "../support/cot-da-dong";

import { dropWorld, type World } from "./bang-quyen-world";
import { as, code, mergeContacts, one, rows, unit } from "./hop-thu-world";
import {
  GIVEN_TO_F,
  LINES,
  READERS,
  TAGGED,
  type Line,
  type Reader,
  type Somebody,
} from "./khach-bang";
import {
  buyerWorld,
  PERSON,
  person,
  removeUnit,
  retype,
  say,
  wordsOf,
  type BuyerWorld,
} from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
const give = (w: World, conversations: string[], to: string) =>
  w.db.owner.query(
    `update conversations set assigned_to = $2, assigned_by = $3, assigned_at = now(), assignment = gen_random_uuid()
      where id = any ($1)`,
    [conversations, to, w.id.TL],
  );
/** The world of the contract, with what F was given by hand. */
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`doc_${suffix}`);
  worlds.push(w);
  await give(
    w,
    GIVEN_TO_F.map((of) => w.conversations[of as keyof BuyerWorld["conversations"]]),
    w.id[PERSON.F],
  );
  return w;
}

type Asked = Reader | "KB";
const seen = async <T>(w: World, who: Asked, sql: string, values: unknown[] = []): Promise<T[]> =>
  (
    await as(
      w,
      PERSON[who],
      (c) => c.query(`select t.x from (${sql}) t(x)`, values),
      who === "KB" ? "B" : "A",
    )
  ).rows.map((r) => (r as { x: T }).x);
/** The lines a person reads, by the words of the contract's table. */
async function readBy(w: BuyerWorld, who: Asked): Promise<string[]> {
  const words = new Map(Object.entries(w.lines).map(([say_, id]) => [id, say_]));
  const ids = await seen<string>(w, who, "select id from conversation_entries");
  return ids.map((id) => words.get(id) ?? `a line of nobody: ${id}`).sort();
}
/** The conversations a person sees, by whom they are with. */
async function talksOf(w: BuyerWorld, who: Asked): Promise<string[]> {
  const names = new Map(Object.entries(w.conversations).map(([name, id]) => [id, name]));
  const ids = await seen<string>(w, who, "select id from conversations");
  return ids.map((id) => names.get(id) ?? id).sort();
}
const written = LINES.filter((line) => line.of !== "N");
const wordsFor = (who: Reader, but: (line: Line) => boolean = () => false) =>
  written
    .filter((line) => line.readers.includes(who) && !but(line))
    .map(wordsOf)
    .sort();
const tag = async (w: World, entry: string, side: string, who: Asked = "T") =>
  (await seen<string>(w, who, "select app.messaging_set_entry_side($1, $2)", [entry, side]))[0];

describe("ai doc dong nao", () => {
  it("each reader has the lines of the contract, no more and no fewer", async () => {
    const w = await make("bang");
    for (const who of READERS)
      expect(await readBy(w, who), `lines ${who} reads`).toEqual(wordsFor(who));
    expect(await readBy(w, "KB"), "another brokerage reads").toEqual([]);
    // Who is in the inbox: a conversation nobody of it may read is not there, under any name.
    const talks: Record<Reader, string[]> = {
      ...{ K: ["M", "U"], K2: ["Q"], D: ["A", "P"], F: ["A2", "S"], H: ["R", "V"] },
      ...{ T: Object.keys(w.conversations).sort(), CA: Object.keys(w.conversations).sort() },
    };
    for (const who of READERS)
      expect(await talksOf(w, who), `conversations ${who} sees`).toEqual(talks[who]);
  });

  it("a line that is tagged goes to the side it was tagged to, and to nobody else", async () => {
    const w = await make("gan");
    for (const { of, to, readers, ...rest } of TAGGED) {
      const by = "by" in rest ? rest.by : undefined;
      const line = LINES.find((l) => l.of === of && l.side === "unclear" && l.by === by)!;
      const id = w.lines[wordsOf(line)]!;
      expect(await tag(w, id, to), `tagging ${wordsOf(line)}`).toBe("set");
      for (const who of READERS)
        expect(
          (await readBy(w, who)).includes(wordsOf(line)),
          `${who} reads ${wordsOf(line)} as ${to}`,
        ).toBe((readers as readonly Reader[]).includes(who));
    }
  });

  it("a former owner is merged into M: K reads what K read before, and no word of the other", async () => {
    const w = await make("gop_chu");
    const before = await readBy(w, "K");
    await mergeContacts(w, w.contacts.G, w.contacts.M);
    const kept = (
      await rows<{ n: number }>(
        w,
        "select count(*)::int as n from conversations where contact_id = $1",
        [w.contacts.M],
      )
    )[0]!.n;
    expect(kept, "the merge took no conversation along").toBe(2);
    expect(await readBy(w, "K"), "K reads a word of the time they owned").toEqual(before);
    expect(await readBy(w, "T")).toEqual(wordsFor("T"));
  });

  it("the list the unit guard reads SQL by is the list of columns that are really closed", async () => {
    const w = await make("cot_dong");
    const closed = await rows<{ t: string; c: string }>(
      w,
      `select a.attrelid::regclass::text as t, a.attname as c from pg_attribute a
        where a.attrelid = any ($1::regclass[]) and a.attnum > 0 and not a.attisdropped
          and not has_column_privilege('quy_hang_app', a.attrelid, a.attnum, 'SELECT') order by 1, 2`,
      [Object.keys(CLOSED)],
    );
    expect(closed.map(({ t, c }) => `${t}.${c}`)).toEqual(
      Object.entries(CLOSED)
        .flatMap(([t, columns]) => columns.map((c) => `${t}.${c}`))
        .sort(),
    );
  });

  it("a function that runs with the caller's rights and reads these tables is never the API role's to call", async () => {
    const w = await make("ham_nguoi_goi");
    const found = await rows<{ name: string; api: boolean; fires: boolean }>(
      w,
      `select p.proname as name, has_function_privilege('quy_hang_app', p.oid, 'EXECUTE') as api,
              exists (select from pg_trigger t where t.tgfoid = p.oid) as fires
         from pg_proc p
        where p.pronamespace in ('app'::regnamespace, 'public'::regnamespace) and not p.prosecdef
          and p.prosrc ~ $1`,
      [`\\m(${Object.keys(CLOSED).join("|")})\\M`],
    );
    expect(
      found.map((f) => f.name),
      "the search is blind",
    ).toContain("messaging_store_message");
    expect(found.filter((f) => f.api || f.fires)).toEqual([]);
  });

  it("the four columns that count both sides are closed, and the row of the conversation can be held", async () => {
    const w = await make("cot");
    for (const column of ["status", "last_in_seq", "last_delivered_seq", "last_entry_at"])
      for (const who of ["K", "T"] as const)
        expect(
          await seen(w, who, `select ${column} from conversations`).then(() => "read", code),
          `${who} reads ${column}`,
        ).toBe("42501");
    // «Lưu thành liên hệ» (ZL-3) holds the row under this very role; without a right to change a column Postgres refuses it.
    const { rows: held } = await as(w, "TL", (c) =>
      c.query("select id from conversations where id = $1 for update", [w.conversations.S]),
    );
    expect(held).toHaveLength(1);
  });
});

describe("ly do het dung", () => {
  it("a buyer who is recorded as an owner leaves K, says nothing of it, and comes back", async () => {
    const w = await make("dung_ten");
    const talk = w.conversations.M;
    const buyerLines = wordsFor("K").filter((words) => words.startsWith("[lời M"));
    const listing = await unit(w, "LA", w.contacts.M);
    const wrote = async (when: string) =>
      say(w, talk, { of: "M", kind: "in", when: when as "owner", side: "unclear", readers: [] });
    const unclear = await wrote("owner");
    const kept = async () => (await readBy(w, "K")).filter((words) => words.startsWith("[lời M"));
    const silent = async (moment: string) => {
      expect(await talksOf(w, "K"), `K, ${moment}`).toEqual(["U"]);
      expect(await kept(), `K, ${moment}`).toEqual([]);
      for (const from of [
        "select conversation_id from app.my_conversation_sides()",
        "select app.messaging_unclear()",
        "select conversation_id from app.conversation_people()",
        "select conversation_id from app.conversation_units()",
        "select conversation_id from conversation_sides",
      ])
        expect(await seen(w, "K", from), `K, ${moment}: ${from}`).not.toContain(talk);
      expect(await seen(w, "K", "select app.messaging_wrote($1)", [talk])).toEqual([null]);
    };
    await silent("while M stands on a unit");
    // D reads none of what M said before, and is told that something waits.
    expect(await talksOf(w, "D")).toContain("M");
    expect(
      await seen(w, "D", "select id from conversation_entries where conversation_id = $1", [talk]),
    ).toEqual(["assign", "confirm"].map((kind) => w.lines[`[lời M-${kind}-T]`]));
    expect(
      await seen(w, "D", "select app.messaging_unclear()"),
      "nobody told the keeper",
    ).toContain(talk);

    expect(await tag(w, unclear, "buyer")).toBe("set");
    await silent("after T tagged a line «Về việc mua»");
    const waiting = await wrote("buyer");
    await removeUnit(w, listing);
    const back = await seen<string>(
      w,
      "K",
      "select id from conversation_entries where conversation_id = $1",
      [talk],
    );
    expect(back, "K has the tagged line again").toContain(unclear);
    expect(back, "K reads a line nobody placed").not.toContain(waiting);
    expect(back).toHaveLength(buyerLines.length + 1);
    expect(
      await seen(w, "K", "select app.messaging_unclear()"),
      "K was told of a line nobody placed",
    ).toEqual([]);
  });

  it("an assignment stands still while the person carries a buyer type, and then holds again", async () => {
    const w = await make("giao_tay");
    expect(await talksOf(w, "F"), "assignment lived on beside the unit").toEqual(["A2", "S"]);
    await retype(w, w.contacts.A2, ["Seller", "Tenant"]);
    expect(await talksOf(w, "F")).toEqual(["S"]);
    await retype(w, w.contacts.A2, ["Seller"]);
    expect(await talksOf(w, "F")).toEqual(["A2", "S"]);
    // The stranger is found to be a buyer: at the next call F has nothing, the line that gave it included.
    await w.db.owner.query("update conversations set contact_id = $2 where id = $1", [
      w.conversations.S,
      await person(w, ["Buyer"]),
    ]);
    expect(await readBy(w, "F")).toEqual(wordsFor("F", (line) => line.of === "S"));
    for (const of of ["M", "P"] as const) await retype(w, w.contacts[of], ["Seller"]);
    // Whoever is no buyer any more: F reads the owner's side, and none of what was said about buying.
    expect((await readBy(w, "F")).filter((words) => /^\[lời [MP]/.test(words))).toEqual(
      written
        .filter((l) => (l.of === "M" || l.of === "P") && l.side === "list")
        .map(wordsOf)
        .sort(),
    );
  });

  it("whoever lost the list agent's role reads no owner through a unit still in their name", async () => {
    const w = await make("mat_vai");
    const roles = (who: Reader, to: string[]) =>
      w.db.owner.query("update company_members set roles = $2 where user_id = $1", [
        w.id[PERSON[who]],
        to,
      ]);
    await roles("D", ["BuyerAgent"]);
    expect(await readBy(w, "D"), "own old line opened the owner side").toEqual([]);
    expect(await seen(w, "D", "select app.my_owner_contacts()")).toEqual([]);
    // Responsible for U by now: the buyer's side of U, and not one line of the time D kept the unit.
    await as(w, "TL", (c) =>
      c.query(
        "update contacts set owner_member = $2, updated_by = $3, version = version + 1 where id = $1",
        [w.contacts.U, w.id[PERSON.D], w.id.TL],
      ),
    );
    expect(await readBy(w, "D"), "own old line opened the owner side").toEqual(
      written
        .filter((l) => l.of === "U" && l.side === "buyer")
        .map(wordsOf)
        .sort(),
    );
    await roles("D", ["TeamLead"]);
    expect(await readBy(w, "D")).toEqual(wordsFor("T"));
    await roles("K", ["ListAgent"]);
    expect(await readBy(w, "K")).toEqual([]);
  });
});

describe("dem va cau bao", () => {
  type Row = { side: EntrySide; status: string };
  const sidesOf = async (w: BuyerWorld, who: Reader, of: Somebody) =>
    (
      await as(w, PERSON[who], (c) =>
        c.query(
          "select transaction_side as side, status from conversation_sides where conversation_id = $1 order by 1",
          [w.conversations[of as "M"]],
        ),
      )
    ).rows as Row[];
  const close = async (w: BuyerWorld, who: Reader, of: Somebody) =>
    (
      await as(w, PERSON[who], (c) =>
        c.query("update conversation_sides set status = 'done' where conversation_id = $1", [
          w.conversations[of as "M"],
        ]),
      )
    ).rowCount;

  it("each side is counted for whoever reads it, and closed by nobody else", async () => {
    const w = await make("xong");
    const names = async (who: Reader, of: Somebody) =>
      (await sidesOf(w, who, of)).map((r) => r.side);
    expect(await names("K", "M")).toEqual(["buyer"]);
    expect(await names("K", "U")).toEqual(["buyer"]);
    expect(await names("D", "P")).toEqual(["list"]);
    expect(await names("H", "R")).toEqual(["buyer", "list"]);
    expect(await names("H", "V")).toEqual(["list"]);
    expect(await names("T", "P")).toEqual(["buyer", "list", "unclear"]);
    expect(await names("K", "P")).toEqual([]);
    expect(await close(w, "K", "P")).toBe(0);
    expect(await close(w, "D", "P")).toBe(1);
    expect(await sidesOf(w, "T", "P"), "D closed what is not theirs").toEqual([
      { side: "buyer", status: "open" },
      { side: "list", status: "done" },
      { side: "unclear", status: "open" },
    ]);
  });

  it("the keeper of a unit is told that a line waits for a side, and nobody else", async () => {
    const w = await make("cau_bao");
    const told = async (who: Asked) =>
      (await seen<string>(w, who, "select app.messaging_unclear()")).sort();
    const { P, R, V } = w.conversations;
    expect(await told("D")).toEqual([P]);
    expect(await told("H")).toEqual([R, V].sort());
    for (const who of ["K", "K2", "F", "CA", "KB"] as const)
      expect(await told(who), `${who} was told of a line nobody placed`).toEqual([]);
    const line = LINES.find((l) => l.of === "P" && l.side === "unclear" && l.kind === "in")!;
    await tag(w, w.lines[wordsOf(line)]!, "buyer");
    expect(await told("D")).toEqual([]);
  });

  it("whether somebody ever wrote is told of a conversation one may read, and of no other", async () => {
    const w = await make("da_nhan");
    // The service counts these; the lines of this world were not brought by it.
    await w.db.owner.query("update conversations set last_in_seq = 1 where contact_id <> $1", [
      w.contacts.U,
    ]);
    const wrote = async (who: Asked, of: Somebody) =>
      (await seen(w, who, "select app.messaging_wrote($1)", [w.conversations[of as "M"]]))[0] ??
      null;
    expect(await wrote("K", "M")).toBe(true);
    expect(await wrote("T", "P")).toBe(true);
    expect(await wrote("K", "U")).toBe(false);
    for (const [who, of] of [
      ["K", "Q"],
      ["K", "P"],
      ["D", "M"],
      ["KB", "M"],
    ] as const)
      expect(await wrote(who, of), `${who} asks about ${of}`).toBeNull();
  });

  it("2,000 conversations and 40 people: the lines one reads in under a second", async () => {
    const w = await make("hai_nghin");
    await w.db.owner.query(
      `with people as (
         insert into identity.users (email, name) select 'n' || n || '@example.test', '[Tên]' from generate_series(1, 38) n returning id
       ) insert into company_members (company_id, user_id, name, roles) select $1, id, '[Tên]', '{BuyerAgent}' from people`,
      [w.A],
    );
    await w.db.owner.query(
      `with who as (select array_agg(user_id) as ids from company_members where company_id = $1 and roles = '{BuyerAgent}')
       insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member, lead_source)
       select $1, '[Tên]', '{Buyer}', '09100' || lpad(n::text, 5, '0'), '09100' || lpad(n::text, 5, '0'), ids[1 + n % cardinality(ids)],
              ids[1 + n % cardinality(ids)], 'Referral' from who, generate_series(1, 2000) n`,
      [w.A],
    );
    await w.db.owner.query(
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
       select c.company_id, v.channel_id, v.account, 'n-' || c.id, c.id from contacts c, conversations v
        where v.id = $1 and c.phones like '09100%'`,
      [w.conversations.M],
    );
    await w.db.owner.query(
      `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
       select company_id, id, 'in', '[lời]', 'n-' || n from conversations, generate_series(1, 3) n where zalo_user like 'n-%'`,
    );
    await w.db.owner.query("analyze");
    for (const who of ["K", "T"] as const)
      for (const from of [
        `select last.id from conversations v cross join lateral
           (select e.id from conversation_entries e where e.conversation_id = v.id order by e.seq desc limit 1) last`,
        "select conversation_id from conversation_sides",
        "select conversation_id from app.conversation_people()",
      ]) {
        const at = performance.now();
        const got = await seen(w, who, from);
        const ms = Math.round(performance.now() - at);
        if (process.env.THU_RA)
          (await import("node:fs")).appendFileSync(
            process.env.THU_RA,
            `${who} ${ms}ms ${got.length} ${from.slice(0, 60)}\n`,
          );
        expect(ms, `${who}: ${from.slice(0, 60)}`).toBeLessThan(1000);
      }
  });
});

describe("gan phia", () => {
  it("only a team lead tags, only a line nobody placed, and a wrong tag can be put right", async () => {
    const w = await make("ai_gan");
    const line = LINES.find((l) => l.of === "P" && l.side === "unclear" && l.kind === "in")!;
    const id = w.lines[wordsOf(line)]!;
    for (const who of ["K", "D", "F", "H", "CA", "KB"] as const)
      expect(await tag(w, id, "list", who), `${who} tags`).toBe("not-allowed");
    for (const to of ["list", "buyer", "buyer"] as const) expect(await tag(w, id, to)).toBe("set");
    expect(
      await one(
        w,
        "select transaction_side as side, side_set_by as by from conversation_entries where id = $1",
        [id],
      ),
    ).toEqual({ side: "buyer", by: w.id.TL });
    for (const placed of written.filter((l) => l.side !== "unclear"))
      expect(await tag(w, w.lines[wordsOf(placed)]!, "buyer"), wordsOf(placed)).toBe("not-unclear");
    expect(await tag(w, randomUUID(), "list")).toBe("not-found");
    for (const side of ["none", "unclear", "x"])
      expect(await tag(w, id, side).then(() => "set", code)).toBe("22023");
    // Not even a team lead writes the column itself.
    expect(
      await as(w, "TL", (c) =>
        c.query("update conversation_entries set transaction_side = 'list' where id = $1", [id]),
      ).then(() => "changed", code),
    ).toBe("42501");
  });

  it("a tag waits for the channel before it holds the conversation, as the service does", async () => {
    // The service holds the channel, writes the line, then asks for its conversation (`messaging_end_task`). Whoever tags and
    // holds the conversation first would wait for the line, and each for the other.
    const w = await make("gan_va_bao");
    const line = LINES.find((l) => l.of === "P" && l.side === "unclear" && l.kind === "out")!;
    const id = w.lines[wordsOf(line)]!;
    const service = new Client({ connectionString: w.db.url });
    await service.connect();
    try {
      await service.query("begin");
      await service.query("select 1 from messaging_channels where company_id = $1 for update", [
        w.A,
      ]);
      const tagged = tag(w, id, "list");
      tagged.catch(() => {});
      for (let i = 0; ; i += 1) {
        const waits =
          "select 1 from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'";
        if ((await rows(w, waits)).length) break;
        expect(i, "the tag did not wait for the channel").toBeLessThan(60);
        await new Promise((r) => setTimeout(r, 50));
      }
      await service.query("update conversation_entries set delivery = 'delivered' where id = $1", [
        id,
      ]);
      await service.query("select 1 from conversations where id = $1 for update nowait", [
        w.conversations.P,
      ]);
      await service.query("commit");
      expect(await tagged).toBe("set");
    } finally {
      await service.end();
    }
  });
});
