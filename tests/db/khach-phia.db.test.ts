// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E12 and E1), migration 082 on this lane's Postgres: every line of a
// conversation has one side of the deal, written with it and never worked out again.
//   «moi dong mot phia» — real inserts against the table of the contract and against `sideOf`, the same rule in code.
//   «gan phia lan dau» — lines of a stranger get their side when the person is known, once.
//   «dem tung phia» — the row of each side is what its lines say, whoever wrote last.
//   «cung luc» — two connections at once leave no line without a side and no deadlock.
//   «dong co truoc» — lines from before the migration, against a table of their own and never against `sideOf`.
import { randomUUID } from "node:crypto";
import { appendFileSync } from "node:fs";

import pg from "pg";
import { afterEach, describe, expect, it } from "vitest";

import {
  sideOf,
  type EntrySide,
  type PersonNow,
  type Writer,
} from "@/modules/messaging/entry-side";
import { SET_CONTEXT_SQL } from "@/modules/identity/with-company";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { migrate } from "./helpers";
import {
  as,
  bring,
  channel,
  code,
  connect,
  conversationOf,
  disown,
  HASH,
  inbox,
  mergeContacts,
  message,
  one,
  outcome,
  poll,
  rewrite,
  rows,
  send,
  talk,
  unit,
} from "./hop-thu-world";
import { LINES, OLD_LINES, type Reader } from "./khach-bang";
import {
  buyerWorld,
  freshPhone,
  GIVEN,
  person,
  PERSON,
  removeUnit,
  retype,
  wordsOf,
  type ContactType,
} from "./khach-world";

const BEFORE_SIDES = 81;
const ROUNDS = 50;

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
const kept = <W extends World>(w: W): W => {
  worlds.push(w);
  return w;
};

async function talkOf(w: World, contact: string | null): Promise<string> {
  const { id } = await channel(w);
  return (
    await one<{ id: string }>(
      w,
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
       values ($1, $2, $3, $4, $5) returning id`,
      [w.A, id, HASH, `zalo-${randomUUID()}`, contact],
    )
  ).id;
}
type Kind = "in" | "out" | "note" | "assign" | "confirm";
type Db = Pick<pg.Client, "query">;
/** One line, by the owner of the tables or on another connection. */
async function write(
  w: World,
  conversation: string,
  kind: Kind,
  by?: Person,
  { delivery = "delivered", db = w.db.owner as Db, listing = null as string | null } = {},
): Promise<string> {
  const { rows: written } = await db.query(
    `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery,
                                       message_ref, request_id, about_user_id, about_name, number_id, owner_contact_id,
                                       told_apart, listing_id)
     select company_id, id, $2, case when $2 in ('in', 'out', 'note') then '[lời]' end, $3::uuid,
            case when $3::uuid is null then null else '[Tên]' end,
            case when $2 = 'out' then $4 end, case when $2 in ('in', 'out') then gen_random_uuid()::text end,
            case when $3::uuid is null then null else gen_random_uuid() end, ${GIVEN}, $6::uuid
       from conversations where id = $1 returning id`,
    [conversation, kind, by ? w.id[by] : null, delivery, w.id.LA, listing],
  );
  return (written[0] as { id: string }).id;
}
const sideOfEntry = async (w: World, entry: string) =>
  (
    await one<{ transaction_side: EntrySide }>(
      w,
      "select transaction_side from conversation_entries where id = $1",
      [entry],
    )
  ).transaction_side;
/** The sides of all lines of a conversation, in order. */
const sidesOf = async (w: World, conversation: string) =>
  (
    await rows<{ transaction_side: EntrySide }>(
      w,
      "select transaction_side from conversation_entries where conversation_id = $1 order by seq",
      [conversation],
    )
  ).map((r) => r.transaction_side);
const tag = (w: World, entry: string, side: EntrySide) =>
  w.db.owner.query(
    "update conversation_entries set transaction_side = $2, side_set_by = $3, side_set_at = now() where id = $1",
    [entry, side, w.id.TL],
  );

interface SideRow {
  status: string;
  /** The line the row names, by id, so that a wrong one is told from none. */
  lastIn: string | null;
  lastDelivered: string | null;
}
const sideRow = (w: World, conversation: string, side: EntrySide) =>
  one<SideRow | undefined>(
    w,
    `select s.status,
            (select e.id from conversation_entries e where e.seq = s.last_in_seq) as "lastIn",
            (select e.id from conversation_entries e where e.seq = s.last_delivered_seq) as "lastDelivered"
       from conversation_sides s where s.conversation_id = $1 and s.transaction_side = $2`,
    [conversation, side],
  );
const close = (w: World, conversation: string, side: EntrySide) =>
  w.db.owner.query(
    "update conversation_sides set status = 'done' where conversation_id = $1 and transaction_side = $2",
    [conversation, side],
  );

describe("moi dong mot phia", () => {
  it("the lines of the contract's people have the side its table gives them", async () => {
    const w = kept(await buyerWorld("phia_bang"));
    let compared = 0;
    for (const line of LINES) {
      const id = w.lines[wordsOf(line)];
      if (!id) continue;
      expect(await sideOfEntry(w, id), `side of ${wordsOf(line)}`).toBe(line.side);
      compared += 1;
    }
    expect(compared, "a line of the table was not played").toBe(LINES.length);
  });

  const WRITERS: Partial<Record<Reader, Writer>> = {
    ...{ D: "list-agent", K: "buyer-agent", H: "other", T: "other", CA: "other" },
  };
  type Story = { is: PersonNow; make: (w: World) => Promise<string | null> };
  const now = (buyerType: boolean, units: "now" | "once" | "never", tied = true): PersonNow => ({
    ...{ tied, buyerType, ownsNow: units === "now", everOwned: units !== "never" },
  });
  const STORIES: Record<string, Story> = {
    "a stranger": { is: now(false, "never", false), make: async () => null },
    "an owner's type and no unit": {
      is: now(false, "never"),
      make: (w) => person(w, ["Seller", "Landlord"]),
    },
    "an owner": {
      is: now(false, "now"),
      make: async (w) => {
        const id = await person(w, ["Seller"]);
        await unit(w, "LA", id);
        return id;
      },
    },
    "an owner once": {
      is: now(false, "once"),
      make: async (w) => {
        const id = await person(w, ["Seller"]);
        await unit(w, "LA", id);
        await disown(w, id);
        return id;
      },
    },
    "one into whom an owner once was merged": {
      is: now(false, "once"),
      make: async (w) => {
        const [old, id] = [await person(w, ["Seller"]), await person(w, ["Seller"])];
        await unit(w, "LA", old);
        await disown(w, old);
        await mergeContacts(w, old, id);
        return id;
      },
    },
    "a buyer": { is: now(true, "never"), make: (w) => person(w, ["Buyer"]) },
    "a tenant": { is: now(true, "never"), make: (w) => person(w, ["Tenant"]) },
    "a buyer who was an owner": {
      is: now(true, "once"),
      make: async (w) => {
        const id = await person(w, ["Seller", "Buyer"]);
        await unit(w, "LA", id);
        await disown(w, id);
        return id;
      },
    },
    "a buyer who owns": {
      is: now(true, "now"),
      make: async (w) => {
        const id = await person(w, ["Seller", "Buyer"]);
        await unit(w, "LA", id);
        return id;
      },
    },
    "a buyer whose unit was sold": {
      is: now(true, "now"),
      make: async (w) => {
        const id = await person(w, ["Seller", "Buyer"]);
        const listing = await unit(w, "LA", id);
        await w.db.owner.query(
          "update listings set standard_status = 'Closed', close_price = 3000000000, close_date = current_date where id = $1",
          [listing],
        );
        return id;
      },
    },
    "a buyer whose unit was removed": {
      is: now(true, "once"),
      make: async (w) => {
        const id = await person(w, ["Seller", "Buyer"]);
        await removeUnit(w, await unit(w, "LA", id));
        return id;
      },
    },
  };

  it("eleven kinds of person, each line and each writer: what `sideOf` says", async () => {
    const w = kept(await buyerWorld("phia_luat"));
    const wrong: string[] = [];
    let compared = 0;
    for (const [name, { is, make }] of Object.entries(STORIES)) {
      const conversation = await talkOf(w, await make(w));
      const check = async (kind: Kind, by?: Reader) => {
        const id = await write(w, conversation, kind, by && PERSON[by]);
        const [got, want] = [await sideOfEntry(w, id), sideOf(kind, is, by && WRITERS[by])];
        if (got !== want) wrong.push(`${name}, ${kind} ${by ?? ""}: ${got}, not ${want}`);
        compared += 1;
      };
      await check("in");
      for (const by of Object.keys(WRITERS) as Reader[])
        for (const kind of ["out", "note"] as const) await check(kind, by);
      for (const kind of ["assign", "confirm"] as const) await check(kind, "T");
    }
    expect(wrong).toEqual([]);
    expect(compared).toBe(Object.keys(STORIES).length * (3 + 2 * Object.keys(WRITERS).length));
  });

  // The owner, 26/12/2026: «Xếp thẳng». Before, a team lead had to tag their own question about a unit.
  it("a message about a unit to a person who is both: the owner's side, whoever of the company wrote it", async () => {
    const w = kept(await buyerWorld("phia_hoi_can"));
    const both = await person(w, ["Seller", "Buyer"]);
    const listing = await unit(w, "LA", both);
    const conversation = await talkOf(w, both);
    for (const by of ["T", "CA", "H", "D"] as const) {
      const about = await write(w, conversation, "out", PERSON[by], { listing });
      expect(await sideOfEntry(w, about), `asked about a unit by ${by}`).toBe("list");
    }
    for (const kind of ["out", "note"] as const)
      expect(
        await sideOfEntry(w, await write(w, conversation, kind, PERSON.T)),
        `said without a unit: ${kind}`,
      ).toBe("unclear");
  });

  it("a line cannot name its own side, and the API role can neither write nor change one", async () => {
    const w = kept(await buyerWorld("phia_tu_ghi"));
    const { id } = await one<{ id: string }>(
      w,
      `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref, transaction_side)
       values ($1, $2, 'in', '[lời]', 'tu-ghi', 'buyer') returning id`,
      [w.A, w.conversations.A],
    );
    expect(await sideOfEntry(w, id), "a line named its own side").toBe("list");
    const note = (columns: string, values: string) =>
      outcome(
        as(w, "LA", (c) =>
          c.query(
            `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id${columns})
             values ($1, $2, 'note', $3, '[Tên]', '[lời]', gen_random_uuid()${values})`,
            [w.A, w.conversations.A, w.id.LA],
          ),
        ) as Promise<{ rowCount: number }>,
      );
    // The same note without the column goes in, so the refusal is about the column.
    expect(await note("", "")).toBe(1);
    expect(await note(", transaction_side", ", 'buyer'")).toBe("42501");
    expect(
      await outcome(
        as(w, "LA", (c) =>
          c.query("update conversation_entries set transaction_side = 'buyer'"),
        ) as Promise<{ rowCount: number }>,
      ),
    ).toBe("42501");
  });

  it("a message or a note under somebody else's name leaves nothing behind: no line, no side, no count", async () => {
    const w = kept(await buyerWorld("phia_ten_sai"));
    const M = w.conversations.M;
    const standing = () =>
      one(
        w,
        `select (select count(*)::int from conversation_entries e where e.conversation_id = v.id) as lines, to_jsonb(v) as talk,
                (select jsonb_agg(to_jsonb(s) order by s.transaction_side) from conversation_sides s where s.conversation_id = v.id) as sides
           from conversations v where v.id = $1`,
        [M],
      );
    const before = await standing();
    for (const kind of ["out", "note"])
      await expect(
        rows(
          w,
          `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery, request_id)
           values ($1, $2, $3, '[lời]', $4, '[Tên] khác', case $3 when 'out' then 'sending' end, gen_random_uuid())`,
          [w.A, M, kind, w.id[PERSON.K]],
        ),
        kind,
      ).rejects.toMatchObject({ code: "23514", constraint: "conversation_entries_author_name" });
    expect(await standing(), "a refused line was counted").toEqual(before);
    await write(w, M, "out", PERSON.K);
    expect(await standing(), "the measure sees no line at all").not.toEqual(before);
  });
});

describe("gan phia lan dau", () => {
  const tie = (w: World, conversation: string, contact: string) =>
    w.db.owner.query("update conversations set contact_id = $2 where id = $1", [
      conversation,
      contact,
    ]);
  const stranger = async (w: World) => {
    const conversation = await talkOf(w, null);
    for (const [kind, by] of [["in"], ["out", "X"], ["note", "X"]] as [Kind, Person?][])
      await write(w, conversation, kind, by);
    expect(await sidesOf(w, conversation)).toEqual(["none", "none", "none"]);
    return conversation;
  };

  it("a stranger tied to a buyer: three lines of the buyer; tied to an owner: three of the owner", async () => {
    const w = kept(await inbox("khach_phia_nhan_ra"));
    const buyer = await stranger(w);
    await tie(w, buyer, await person(w, ["Buyer"]));
    expect(await sidesOf(w, buyer)).toEqual(["buyer", "buyer", "buyer"]);
    const owner = await stranger(w);
    const contact = await person(w, ["Seller"]);
    await unit(w, "LA", contact);
    await tie(w, owner, contact);
    expect(await sidesOf(w, owner)).toEqual(["list", "list", "list"]);
    const { rowCount } = await as(w, "LA", (c) =>
      c.query("select 1 from conversation_entries where conversation_id = $1", [owner]),
    );
    expect(rowCount, "whoever keeps the unit has not all that was kept").toBe(3);
  });

  it("a stranger given to somebody, and then known as a buyer: the line of giving stays the owner's", async () => {
    const w = kept(await inbox("khach_phia_giao_roi_tim"));
    const conversation = await stranger(w);
    await write(w, conversation, "assign", "TL");
    await write(w, conversation, "confirm", "TL");
    expect(await sidesOf(w, conversation)).toEqual(["none", "none", "none", "list", "list"]);
    await tie(w, conversation, await person(w, ["Buyer"]));
    expect(await sidesOf(w, conversation), "to whom it was given is shown to K").toEqual([
      ...["buyer", "buyer", "buyer"],
      ...["list", "list"],
    ]);
  });

  it("a buyer wrote first, was recorded as an owner, then looked up: what they wrote is unclear, not the owner's", async () => {
    const w = kept(await inbox("khach_phia_ghi_roi_tim"));
    const conversation = await stranger(w);
    const contact = await person(w, ["Buyer"]);
    await unit(w, "LA", contact);
    expect(await sidesOf(w, conversation), "a side before anybody is known").toEqual([
      "none",
      "none",
      "none",
    ]);
    await tie(w, conversation, contact);
    // X is a list agent only, so what X sent and noted is about the unit.
    expect(await sidesOf(w, conversation)).toEqual(["unclear", "list", "list"]);
  });

  it("tied to someone who is neither: a side comes with the type, and stays when they own a unit later", async () => {
    const w = kept(await inbox("khach_phia_mot_lan"));
    const conversation = await stranger(w);
    const contact = await person(w, ["Seller"]);
    await tie(w, conversation, contact);
    expect(await sidesOf(w, conversation)).toEqual(["none", "none", "none"]);
    await retype(w, contact, ["Seller", "Buyer"]);
    expect(await sidesOf(w, conversation)).toEqual(["buyer", "buyer", "buyer"]);
    await unit(w, "LA", contact);
    await disown(w, contact);
    expect(await sidesOf(w, conversation), "a side was worked out again").toEqual([
      "buyer",
      "buyer",
      "buyer",
    ]);
  });

  it("tied to someone who is neither: a side comes with their unit", async () => {
    const w = kept(await inbox("khach_phia_co_can"));
    const conversation = await stranger(w);
    const contact = await person(w, ["Seller"]);
    await tie(w, conversation, contact);
    await unit(w, "LA", contact);
    expect(await sidesOf(w, conversation)).toEqual(["list", "list", "list"]);
  });

  it("merging two contacts changes the side of no line", async () => {
    const w = kept(await buyerWorld("phia_gop"));
    const all = () => rows(w, "select id, transaction_side from conversation_entries order by seq");
    const before = await all();
    await mergeContacts(w, w.contacts.G, w.contacts.M);
    await mergeContacts(w, w.contacts.Q, w.contacts.U);
    expect(await all(), "a merge changed a side").toEqual(before);
  });
});

describe("dem tung phia", () => {
  /** Buys and owns at once: every side can have lines. */
  const both = async (suffix: string) => {
    const w = kept(await inbox(`khach_phia_${suffix}`));
    const contact = await person(w, ["Seller", "Buyer"]);
    await unit(w, "LA", contact);
    return { w, conversation: await talkOf(w, contact) };
  };

  it("a reply about the unit does not answer an unclear line", async () => {
    const { w, conversation } = await both("tra_loi");
    const asked = await write(w, conversation, "in");
    const reply = await write(w, conversation, "out", "LA");
    expect(await sideRow(w, conversation, "unclear"), "one answer for two sides").toEqual({
      ...{ status: "open", lastIn: asked, lastDelivered: null },
    });
    expect(await sideRow(w, conversation, "list")).toEqual({
      ...{ status: "open", lastIn: null, lastDelivered: reply },
    });
    expect(await sideRow(w, conversation, "buyer"), "a side without lines").toBeUndefined();
  });

  it("a message that did not go answers nothing until it goes", async () => {
    const w = kept(await inbox("khach_phia_chua_di"));
    const conversation = await talkOf(w, await person(w, ["Buyer"]));
    const asked = await write(w, conversation, "in");
    const reply = await write(w, conversation, "out", "BA", { delivery: "sending" });
    const waits = { status: "open", lastIn: asked, lastDelivered: null };
    expect(await sideRow(w, conversation, "buyer")).toEqual(waits);
    const say = (delivery: string) =>
      w.db.owner.query("update conversation_entries set delivery = $2 where id = $1", [
        reply,
        delivery,
      ]);
    await say("not-sent");
    expect(await sideRow(w, conversation, "buyer")).toEqual(waits);
    await say("delivered");
    expect(await sideRow(w, conversation, "buyer")).toEqual({ ...waits, lastDelivered: reply });
  });

  it("lines that are deleted are not counted any more, and the last one takes the row with it", async () => {
    const w = kept(await inbox("khach_phia_xoa_dong"));
    const conversation = await talkOf(w, await person(w, ["Buyer"]));
    const [first, second] = [
      await write(w, conversation, "in"),
      await write(w, conversation, "in"),
    ];
    const drop = (id: string) =>
      w.db.owner.query("delete from conversation_entries where id = $1", [id]);
    await drop(second);
    expect((await sideRow(w, conversation, "buyer"))?.lastIn).toBe(first);
    await drop(first);
    expect(await sideRow(w, conversation, "buyer")).toBeUndefined();
    await write(w, conversation, "in");
    await w.db.owner.query("delete from conversations where id = $1", [conversation]);
    expect(await rows(w, "select 1 from conversation_sides")).toEqual([]);
  });

  it.each(["list", "buyer"] as const)(
    "a closed «%s» opens when a line is tagged there, and not for one that was answered since",
    async (side) => {
      const { w, conversation } = await both(`gan_${side}`);
      const by: Person = side === "list" ? "LA" : "BA";
      const answered = await write(w, conversation, "in");
      await write(w, conversation, "out", by);
      await close(w, conversation, side);
      await tag(w, answered, side);
      expect((await sideRow(w, conversation, side))?.status, "an answered line opened it").toBe(
        "done",
      );
      const asked = await write(w, conversation, "in");
      await tag(w, asked, side);
      expect(await sideRow(w, conversation, side), "tagged line left the side done").toMatchObject({
        ...{ status: "open", lastIn: asked },
      });
      expect(
        await sideRow(w, conversation, "unclear"),
        "the line is counted twice",
      ).toBeUndefined();
    },
  );

  it("a line that comes in opens a closed side, and a note does not", async () => {
    const w = kept(await inbox("khach_phia_mo_lai"));
    const conversation = await talkOf(w, await person(w, ["Buyer"]));
    await write(w, conversation, "in");
    await close(w, conversation, "buyer");
    await write(w, conversation, "note", "BA");
    expect((await sideRow(w, conversation, "buyer"))?.status).toBe("done");
    await write(w, conversation, "in");
    expect((await sideRow(w, conversation, "buyer"))?.status).toBe("open");
  });

  it.each([
    ["done", "buyer", ["Buyer"]],
    ["open", "buyer", ["Buyer"]],
    ["done", "list", ["Seller"]],
  ] as const)(
    "a stranger's conversation that is %s stays so as «%s», whoever wrote last",
    async (status, side, types) => {
      const w = kept(await inbox(`khach_phia_giu_${status}_${side}`));
      const conversation = await talkOf(w, null);
      await write(w, conversation, "in");
      await write(w, conversation, "out", "TL");
      await write(w, conversation, "in");
      if (status === "done") await close(w, conversation, "none");
      const contact = await person(w, [...types]);
      if (side === "list") await unit(w, "LA", contact);
      await w.db.owner.query("update conversations set contact_id = $2 where id = $1", [
        conversation,
        contact,
      ]);
      expect(await sidesOf(w, conversation)).toEqual([side, side, side]);
      expect((await sideRow(w, conversation, side))?.status, "the mark was lost on the way").toBe(
        status,
      );
      await write(w, conversation, "in");
      expect((await sideRow(w, conversation, side))?.status).toBe("open");
    },
  );

  it("a missed message stands at the hour it arrived", async () => {
    const w = kept(await inbox("khach_phia_toi_muon"));
    const conversation = await talkOf(w, await person(w, ["Buyer"]));
    await w.db.owner.query(
      `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref, wrote_at)
       values ($1, $2, 'in', '[lời]', 'toi-muon', now() - interval '5 hours')`,
      [w.A, conversation],
    );
    expect(
      await one(
        w,
        `select s.last_entry_at = e.arrived_at as "atArrival", e.arrived_at > e.wrote_at as late
           from conversation_sides s join conversation_entries e using (conversation_id)
          where conversation_id = $1`,
        [conversation],
      ),
    ).toEqual({ atArrival: true, late: true });
  });
});

describe("cung luc", () => {
  const connections: pg.Client[] = [];
  afterEach(async () => {
    for (const c of connections.splice(0)) await c.end();
  });
  const connection = async (w: World) => {
    const c = new pg.Client({ connectionString: w.db.url });
    await c.connect();
    connections.push(c);
    return c;
  };
  /** «ok», or the database's code when it refused: 40P01 is a deadlock. */
  const both = async (...acts: Promise<unknown>[]) =>
    (await Promise.allSettled(acts)).map((r) => (r.status === "fulfilled" ? "ok" : code(r.reason)));

  it("two lines at once: the later one is the last, 50 times", async () => {
    const w = kept(await inbox("khach_phia_hai_dong"));
    const conversation = await talkOf(w, await person(w, ["Buyer"]));
    const [a, b] = [await connection(w), await connection(w)];
    for (let i = 0; i < ROUNDS; i += 1) {
      expect(
        await both(
          write(w, conversation, "in", undefined, { db: a }),
          write(w, conversation, "in", undefined, { db: b }),
        ),
      ).toEqual(["ok", "ok"]);
      const { id } = await one<{ id: string }>(
        w,
        "select id from conversation_entries where conversation_id = $1 order by seq desc limit 1",
        [conversation],
      );
      expect((await sideRow(w, conversation, "buyer"))?.lastIn, `time ${i}`).toBe(id);
    }
  });

  it.each(["a message comes in", "a note is written"] as const)(
    "somebody becomes a buyer while %s: no line stays without a side, 50 times",
    async (what) => {
      const w = kept(await inbox(`khach_phia_dua_${what.split(" ")[1]}`));
      const writer = await connection(w);
      for (let i = 0; i < ROUNDS; i += 1) {
        const contact = await person(w, ["Seller"]);
        const conversation = await talkOf(w, contact);
        const { zalo_user: user } = await one<{ zalo_user: string }>(
          w,
          "select zalo_user from conversations where id = $1",
          [conversation],
        );
        await write(w, conversation, "in");
        const next = await message(w, user, `tin ${i}`);
        const act = () =>
          what === "a message comes in"
            ? bring(w, next)
            : // Nobody may write in the conversation of a person without a side yet, so the owner of the tables does.
              write(w, conversation, "note", "TL", { db: writer });
        expect(await both(act(), retype(w, contact, ["Seller", "Buyer"])), `time ${i}`).toEqual([
          "ok",
          "ok",
        ]);
        expect(await sidesOf(w, conversation), `a line without a side, time ${i}`).toEqual([
          "buyer",
          "buyer",
        ]);
      }
    },
  );

  it.each(["type and number", "merge"] as const)(
    "a change of %s while the service reports: no deadlock, 50 times",
    async (what) => {
      const w = kept(await inbox(`khach_phia_khoa_${what.split(" ")[0]}`));
      const keep = await person(w, ["Buyer"]);
      for (let i = 0; i < ROUNDS; i += 1) {
        const contact = await person(w, ["Seller"]);
        const conversation = await talkOf(w, contact);
        const { zalo_user: user } = await one<{ zalo_user: string }>(
          w,
          "select zalo_user from conversations where id = $1",
          [conversation],
        );
        await write(w, conversation, "in");
        const next = await message(w, user, `tin ${i}`);
        const change = () =>
          what === "merge"
            ? mergeContacts(w, contact, keep)
            : as(w, "TL", (c) =>
                c.query(
                  `update contacts set contact_types = '{Seller,Buyer}', phones = $2, phone_key = $2, updated_by = $3,
                          version = version + 1 where id = $1`,
                  [contact, freshPhone(), w.id.TL],
                ),
              );
        expect(await both(bring(w, next), change()), `time ${i}`).toEqual(["ok", "ok"]);
        expect(await sidesOf(w, conversation), `time ${i}`).toEqual(["buyer", "buyer"]);
      }
    },
  );

  /** Until so many on this database wait for a lock. */
  const blocked = async (w: World, many = 1) => {
    for (let i = 0; i < 100; i += 1) {
      const waiting = await rows(
        w,
        "select 1 from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'",
      );
      if (waiting.length >= many) return;
      await new Promise((r) => setTimeout(r, 50));
    }
    throw new Error("nobody waited for a lock in 5 seconds");
  };

  it("a conversation is given while the service says a reply went: no deadlock", async () => {
    const w = kept(await inbox("khach_phia_giao_bao"));
    const { conversation } = await talk(w);
    const { taskId } = await send(w, "LA", conversation, "[lời]");
    await poll(w, { claims: [taskId] });
    // The lead holds the conversation, as `messaging_assign` does; the service has written the line and waits for it.
    const lead = await connection(w);
    await lead.query("begin");
    await lead.query(SET_CONTEXT_SQL, [w.id.TL, w.A]);
    await lead.query("select 1 from conversations where id = $1 for update", [conversation]);
    const report = poll(w, {
      results: [{ taskId, outcome: "done", kind: "send-text", messageRef: "ref-1" }],
    });
    // Its refusal is read below; until then nobody listens, and that must not end the process.
    report.catch(() => {});
    await blocked(w);
    const given = lead
      .query("select app.messaging_assign($1, $2, null, gen_random_uuid()) as r", [
        conversation,
        w.id.LA,
      ])
      .then(() => lead.query("commit"));
    expect(await both(given, report), "a side was held before the conversation").toEqual([
      "ok",
      "ok",
    ]);
    expect(await sidesOf(w, conversation)).toEqual(["list", "list", "list"]);
  });

  it("a conversation is given while a note is written in it: no deadlock", async () => {
    const w = kept(await inbox("khach_phia_ghi_chu"));
    const conversation = await talkOf(w, null);
    // The note stops between the trigger that gives it a side and the one that counts the side; triggers run by name.
    await w.db.owner.query(
      `create function wait_at_gate() returns trigger language plpgsql as
         $f$ begin perform pg_advisory_xact_lock_shared(1); return new; end $f$;
       create trigger z_wait before insert on conversation_entries for each row execute function wait_at_gate()`,
    );
    const gate = await connection(w);
    await gate.query("select pg_advisory_lock(1)");
    const note = write(w, conversation, "note", "TL", { db: await connection(w) });
    note.catch(() => {});
    await blocked(w);
    // The lead asks for the row, as `messaging_assign` does, then writes a line of their own.
    const lead = await connection(w);
    const given = (async () => {
      await lead.query("begin");
      await lead.query("select 1 from conversations where id = $1 for update", [conversation]);
      await write(w, conversation, "note", "TL", { db: lead });
      await lead.query("commit");
    })();
    given.catch(() => {});
    await blocked(w, 2);
    await gate.query("select pg_advisory_unlock(1)");
    expect(await both(note, given), "a side was held before the conversation").toEqual([
      "ok",
      "ok",
    ]);
    expect(await sidesOf(w, conversation)).toEqual(["none", "none"]);
  });

  it("a conversation of 1,000 lines gets its side, and is cleared, within a second each", async () => {
    const w = kept(await inbox("khach_phia_nghin_dong"));
    const lines = async (contact: string | null) => {
      const conversation = await talkOf(w, contact);
      await w.db.owner.query(
        `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref, arrived_at)
         select company_id, id, 'in', '[lời]', n::text, now() - interval '31 days'
           from conversations, generate_series(1, 1000) n where id = $1`,
        [conversation],
      );
      return conversation;
    };
    const timed = async (act: () => Promise<unknown>) => {
      const at = performance.now();
      await act();
      return Math.round(performance.now() - at);
    };
    const buyer = await person(w, ["Buyer"]);
    const known = await lines(null);
    const placed = await timed(() =>
      w.db.owner.query("update conversations set contact_id = $2 where id = $1", [known, buyer]),
    );
    expect(new Set(await sidesOf(w, known))).toEqual(new Set(["buyer"]));
    const stranger = await lines(null);
    const cleared = await timed(() => poll(w));
    expect(await rows(w, "select 1 from conversations where id = $1", [stranger])).toEqual([]);
    if (process.env.THU_RA) appendFileSync(process.env.THU_RA, `${placed} ${cleared}\n`);
    const said = `1,000 lines, ms: ${JSON.stringify({ placed, cleared })}`;
    expect(placed, said).toBeLessThan(1000);
    expect(cleared, said).toBeLessThan(1000);
  });

  it("an import of 2,000 owned units keeps the service waiting for less than a second", async () => {
    const w = kept(await inbox("khach_phia_nhap"));
    const importer = await connection(w);
    /** 2,000 owners and their units in one transaction; how long it took, and the longest call of the service meanwhile. */
    const run = async (triggers: boolean) => {
      const at = performance.now();
      let done = false;
      const work = (async () => {
        await importer.query("begin");
        if (!triggers) await importer.query("set local session_replication_role = replica");
        await importer.query(
          `with c as (
             insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member, lead_source)
             select $1, '[Tên]', '{Seller}', p, p, $2, $2, 'Referral'
               from (select '0900' || lpad((n + $3)::text, 6, '0') as p from generate_series(1, 2000) n) x returning id),
           l as (
             insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
             select gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, '[Tên]' from generate_series(1, 2000) returning id)
           insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
           select $1, c.id, l.id, 'Seller', $2
             from (select id, row_number() over () as n from c) c join (select id, row_number() over () as n from l) l using (n)`,
          [w.A, w.id.LA, triggers ? 10_000 : 20_000],
        );
        await importer.query("commit");
      })().finally(() => {
        done = true;
      });
      let longest = 0;
      while (!done) {
        const from = performance.now();
        await poll(w);
        longest = Math.max(longest, performance.now() - from);
      }
      await work;
      return { took: Math.round(performance.now() - at), longest: Math.round(longest) };
    };
    const without = await run(false);
    const withTriggers = await run(true);
    console.log(`import of 2,000 units, ms: ${JSON.stringify({ without, withTriggers })}`);
    expect(await rows(w, "select 1 from listing_owners")).toHaveLength(4000);
    expect(withTriggers.longest, "the import kept the service waiting").toBeLessThan(1000);
  });
});

// The side is written inside the storing of a message (074). An error of the data there makes the report store the message once more as one
// nobody can read, and then call it received: the words of a buyer are gone. Any other error stops the whole report, again and again.
describe("chot phia hong", () => {
  const RULES = ["app.messaging_side_of", "app.messaging_keep_sides"] as const;
  /** The function of the database fails in its first line, as a fault nobody foresaw would. */
  const spoil = (w: World, rule: string, error: string) => {
    // The counting runs for the cleaning of every report too: here it is the counting of new lines that fails.
    const [only, end] =
      rule === "app.messaging_keep_sides" ? ["if tg_op = 'INSERT' then ", " end if;"] : ["", ""];
    return rewrite(w, rule, (body) =>
      body.replace("\nbegin\n", `\nbegin\n  ${only}raise ${error};${end}\n`),
    );
  };
  const stored = (w: World, conversation: string) =>
    rows<{ body: string; text: string | null; side: EntrySide }>(
      w,
      "select body, text, transaction_side as side from conversation_entries where conversation_id = $1 order by seq",
      [conversation],
    );
  const writerOf = async (w: World, conversation: string) =>
    (
      await one<{ zalo_user: string }>(w, "select zalo_user from conversations where id = $1", [
        conversation,
      ])
    ).zalo_user;

  it.each(
    RULES.flatMap((rule) =>
      ["division_by_zero", "insufficient_privilege"].map((e) => [rule, e] as const),
    ),
  )(
    "%s fails with %s: every message is kept word for word, and no buyer's agent is told whose it is",
    async (rule, error) => {
      const w = kept(await inbox(`khach_phia_hong_${RULES.indexOf(rule)}_${error.slice(0, 3)}`));
      const buyer = await talkOf(w, await person(w, ["Buyer"]));
      await spoil(w, rule, error);
      const sent = [
        await message(w, await writerOf(w, buyer), "[lời một]"),
        await message(w, await writerOf(w, buyer), "", { body: { kind: "photo" } }),
        await message(w, "zalo-nguoi-la", "[lời hai]"),
      ];
      expect(await bring(w, ...sent), "the report stopped").toMatchObject({
        received: sent.map((m) => m.messageRef),
      });
      const side = rule === "app.messaging_side_of" ? "unclear" : "buyer";
      expect(await stored(w, buyer), "a message is gone, or its words are").toEqual([
        { body: "text", text: "[lời một]", side },
        { body: "photo", text: null, side },
      ]);
      // A stranger's line waits for the person to be known; «unclear» would never be sorted again by itself.
      const { id: stranger } = await conversationOf(w, "zalo-nguoi-la");
      expect(await stored(w, stranger)).toEqual([
        { body: "text", text: "[lời hai]", side: "none" },
      ]);
    },
  );

  it.each([
    ["a buyer", "buyer"],
    ["a stranger", "none"],
  ] as const)(
    "the counting fails for the first message of %s: it stands in the list, open, and the next line counts as ever",
    async (who, side) => {
      const w = kept(await inbox(`khach_phia_dem_lai_${side}`));
      const known = who === "a buyer" ? await talkOf(w, await person(w, ["Buyer"])) : null;
      const from = known ? await writerOf(w, known) : "zalo-nguoi-la";
      const { d } = await one<{ d: string }>(
        w,
        "select pg_get_functiondef('app.messaging_keep_sides'::regproc) as d",
      );
      const newest = async (conversation: string) =>
        (
          await one<{ id: string }>(
            w,
            "select id from conversation_entries where conversation_id = $1 order by seq desc limit 1",
            [conversation],
          )
        ).id;
      await spoil(w, "app.messaging_keep_sides", "division_by_zero");
      await bring(w, await message(w, from, "[lời một]"));
      const conversation = known ?? (await conversationOf(w, "zalo-nguoi-la")).id;
      expect(
        await sideRow(w, conversation, side),
        "a message that nobody sees in the list",
      ).toMatchObject({ status: "open", lastIn: await newest(conversation) });
      const [row] = await rows<{ at: boolean }>(
        w,
        "select last_entry_at is not null as at from conversation_sides where conversation_id = $1",
        [conversation],
      );
      expect(row, "a conversation without its time is in no list").toEqual({ at: true });

      // Done yesterday, after an answer that went, and the counting still fails: what comes in opens it again, and is the newest.
      await w.db.owner.query(
        `update conversation_sides set status = 'done', last_delivered_seq = 7, last_entry_at = now() - interval '1 day'
          where conversation_id = $1`,
        [conversation],
      );
      await bring(w, await message(w, from, "[lời hai]"));
      expect(
        await sideRow(w, conversation, side),
        "a message under a side that is done",
      ).toMatchObject({ status: "open", lastIn: await newest(conversation) });
      const [after] = await rows<{ answered: string; fresh: boolean }>(
        w,
        `select last_delivered_seq::text as answered, last_entry_at > now() - interval '1 hour' as fresh
           from conversation_sides where conversation_id = $1`,
        [conversation],
      );
      expect(
        after,
        "the new message stands at the place of an old one, or an answer is forgotten",
      ).toEqual({
        answered: "7",
        fresh: true,
      });

      await w.db.owner.query(d);
      await bring(w, await message(w, from, "[lời ba]"));
      expect(await sideRow(w, conversation, side)).toMatchObject({
        status: "open",
        lastIn: await newest(conversation),
      });
    },
  );

  it.each(RULES)(
    "%s in a deadlock: the report fails whole, and the message comes again",
    async (rule) => {
      const w = kept(await inbox(`khach_phia_khoa_cheo_${RULES.indexOf(rule)}`));
      const conversation = await talkOf(w, await person(w, ["Buyer"]));
      const { d } = await one<{ d: string }>(w, "select pg_get_functiondef($1::regproc) as d", [
        rule,
      ]);
      await spoil(w, rule, "deadlock_detected");
      const again = await message(w, await writerOf(w, conversation), "[lời]");
      const end = await bring(w, again).then(() => "stored", code);
      expect(end, "a deadlock was swallowed").toBe("40P01");
      expect(await stored(w, conversation)).toEqual([]);
      await w.db.owner.query(d);
      expect(await bring(w, again)).toMatchObject({ received: [again.messageRef] });
      expect(await stored(w, conversation)).toEqual([
        { body: "text", text: "[lời]", side: "buyer" },
      ]);
    },
  );

  it.each(RULES)(
    "%s fails for what a person of the company writes: they are told, and nothing is kept",
    async (rule) => {
      const w = kept(await inbox(`khach_phia_nguoi_${RULES.indexOf(rule)}`));
      const conversation = await talkOf(w, await person(w, ["Buyer"]));
      await spoil(w, rule, "division_by_zero");
      await expect(write(w, conversation, "note", "TL")).rejects.toMatchObject({ code: "22012" });
      expect(await stored(w, conversation)).toEqual([]);
    },
  );
});

describe("dong co truoc", () => {
  it("lines from before the migration get their side from who the person is on that day", async () => {
    const w = kept(await world(`khach_phia_cu_${process.pid}`, undefined, BEFORE_SIDES));
    await connect(w);
    const owned = async (types: ContactType[], still: boolean) => {
      const id = await person(w, types);
      await unit(w, "LA", id);
      if (!still) await disown(w, id);
      return id;
    };
    const WHO: Record<(typeof OLD_LINES)[number]["person"], () => Promise<string | null>> = {
      ...{
        "only an owner": () => owned(["Seller"], true),
        "owned once": () => owned(["Seller"], false),
        "only a buyer": () => person(w, ["Buyer"]),
        "buys and owned once": () => owned(["Seller", "Buyer"], false),
        "buys and owns": () => owned(["Seller", "Buyer"], true),
        neither: () => person(w, ["Seller"]),
        "not tied": async () => null,
      },
    };
    const wanted: Record<string, EntrySide> = {};
    const told: Record<string, string> = {};
    const closed: string[] = [];
    for (const [i, old] of OLD_LINES.entries()) {
      const conversation = await talkOf(w, await WHO[old.person]());
      const add = async (kind: Kind, by: Person | undefined, side: EntrySide) => {
        const id = await write(w, conversation, kind, by);
        wanted[id] = side;
        told[id] = `${old.person}, ${kind} ${by ?? ""}`;
      };
      await add("in", undefined, old.in);
      for (const kind of ["out", "note"] as const) {
        await add(kind, "LA", old.listAgent);
        await add(kind, "TL", old.other);
        // X writes as a list agent and is a buyer's agent on the day of the migration: anybody else.
        await add(kind, "X", old.other);
      }
      for (const kind of ["assign", "confirm"] as const) await add(kind, "TL", old.given);
      if (i % 2) {
        await w.db.owner.query("update conversations set status = 'done' where id = $1", [
          conversation,
        ]);
        closed.push(conversation);
      }
    }
    await w.db.owner.query(
      "update company_members set roles = '{BuyerAgent}' where company_id = $1 and user_id = $2",
      [w.A, w.id.X],
    );

    migrate(w.db.name);
    const got = await rows<{ id: string; transaction_side: EntrySide }>(
      w,
      "select id, transaction_side from conversation_entries",
    );
    const wrong = got
      .filter((r) => r.transaction_side !== wanted[r.id])
      .map((r) => `${told[r.id]}: ${r.transaction_side}, not ${wanted[r.id]}`);
    expect(wrong).toEqual([]);
    expect(got).toHaveLength(OLD_LINES.length * 9);

    // Each side that has lines starts as its conversation stood, and no other row is made.
    const sides = await rows<{ conversation_id: string; status: string }>(
      w,
      "select conversation_id, status from conversation_sides",
    );
    for (const s of sides)
      expect(s.status).toBe(closed.includes(s.conversation_id) ? "done" : "open");
    expect(
      await one(
        w,
        "select count(*)::int as n from (select distinct conversation_id, transaction_side from conversation_entries) s",
      ),
    ).toEqual({ n: sides.length });
    expect(() => migrate(w.db.name), "the migration runs twice").not.toThrow();
  });
});
