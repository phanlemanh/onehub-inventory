// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-5, AC-7, AC-8, AC-9), migration 085 on this lane's Postgres: what the five tables
// hold and refuse by themselves, whoever writes; who reads what was recorded; the narrow question; and what erasing leaves.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { ownerHasUnitElsewhere, readReplyUnits } from "@/modules/listings/server";
import { takeReading } from "@/modules/messaging/reply/switch";

import { dropWorld, PEOPLE, type Person, type World } from "./bang-quyen-world";
import { coded, give, neighbour, owner, replyWorld, turn } from "./goi-y-tra-loi-world";
import {
  as,
  code,
  contact,
  disown,
  eraseContact,
  handOver,
  mergeContacts,
  one,
  outcome,
  own,
  rows,
} from "./hop-thu-world";

const worlds: World[] = [];
const make = async (suffix: string) => {
  const w = await replyWorld(`bang_${suffix}`);
  worlds.push(w);
  return w;
};
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const TABLES = [
  "owner_reply_suggestions",
  "owner_reply_records",
  "owner_reply_dismissals",
  "owner_reply_call_days",
  "owner_reply_switches",
];

/** Claims a reading of company A, asked from `company`. */
const claim = (w: World, who: Person, talk: string, seq = 1, company: "A" | "B" = "A") =>
  outcome(
    as(
      w,
      who,
      (c) =>
        c.query(
          `insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq) values ($1, $2, $3, $3)
         on conflict (conversation_id, to_seq) do nothing`,
          [w.A, talk, seq],
        ),
      company,
    ) as Promise<{ rowCount: number | null }>,
  );
const read = async (w: World, talk: string, seq = 1) =>
  (
    await one<{ id: string }>(
      w,
      `insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq, state, outcome)
       values ($1, $2, $3, $3, 'suggested', 'PriceKept') returning id`,
      [w.A, talk, seq],
    )
  ).id;
/** Records in company `of`, asked from `company`. */
const record = (
  w: World,
  who: Person,
  what: { talk: string; suggestion: string; unit: string },
  by = who,
  company: "A" | "B" = "A",
  of: "A" | "B" = "A",
) =>
  outcome(
    as(
      w,
      who,
      (c) =>
        c.query(
          `insert into owner_reply_records (company_id, conversation_id, suggestion_id, listing_id, to_seq, request_id, outcome,
                                          edited, recorded_by, recorded_name)
         values ($1, $2, $3, $4, 1, gen_random_uuid(), 'PriceKept', false, $5, '[Tên]')`,
          [w[of], what.talk, what.suggestion, what.unit, w.id[by]],
        ),
      company,
    ) as Promise<{ rowCount: number | null }>,
  );

describe("one row for one reply", () => {
  it("two keepers who claim it at the same moment get one row between them", async () => {
    const w = await make("mot_dong");
    const a = await owner(w);
    await coded(w, "X", a.id);
    const got = await Promise.all(
      (["LA", "X", "LA", "X"] as const).map((p) => claim(w, p, a.talk)),
    );
    expect(got.sort(), "read twice").toEqual([0, 0, 0, 1]);
  });

  it("twenty who ask with one reading left take one", async () => {
    const w = await make("hai_muoi");
    const now = new Date();
    const take = () => as(w, "LA", (c) => takeReading(c, 3, now));
    expect([await take(), await take()]).toEqual([true, true]);
    const got = await Promise.all(Array.from({ length: 20 }, take));
    expect(got.filter(Boolean), "over the daily cap").toHaveLength(1);
    expect(await rows(w, "select calls from owner_reply_call_days")).toEqual([{ calls: 3 }]);
  });

  it("the day is Vietnam's: seven in the evening of UTC is tomorrow", async () => {
    const w = await make("ngay_viet_nam");
    await as(w, "LA", (c) => takeReading(c, 3, new Date("2026-12-25T16:59:00Z")));
    await as(w, "LA", (c) => takeReading(c, 3, new Date("2026-12-25T17:01:00Z")));
    expect(
      await rows(w, "select day::text as day, calls from owner_reply_call_days order by day"),
    ).toEqual([
      { day: "2026-12-25", calls: 1 },
      { day: "2026-12-26", calls: 1 },
    ]);
  });

  it("one unit is recorded once from one suggestion, for whoever keeps it, in the own name", async () => {
    const w = await make("ghi_mot_lan");
    const a = await owner(w);
    const other = await coded(w, "X", a.id);
    const of = { talk: a.talk, suggestion: await read(w, a.talk), unit: a.unit.id };
    expect(await record(w, "X", of), "recorded on another listing").toBe("42501");
    expect(await record(w, "LA", of, "X")).toBe("42501");
    // Who leads a team too reads the owner of every unit, so only keeping the unit is left to refuse them.
    await w.db.owner.query(
      "update company_members set roles = '{TeamLead,ListAgent}' where company_id = $1 and user_id = $2",
      [w.A, w.id.X],
    );
    expect(await record(w, "X", of), "recorded on another listing").toBe("42501");
    expect(await record(w, "LA", of)).toBe(1);
    expect(await record(w, "LA", of), "recorded twice").toBe("23505");
    expect(await record(w, "X", { ...of, unit: other.id })).toBe(1);
    // Filled in once, by who recorded it, and never again.
    const fill = (who: Person) =>
      outcome(
        as(w, who, (c) =>
          c.query(
            "update owner_reply_records set call_id = gen_random_uuid() where listing_id = $1",
            [of.unit],
          ),
        ) as Promise<{ rowCount: number | null }>,
      );
    expect([await fill("X"), await fill("LA"), await fill("LA")]).toEqual([0, 1, 0]);
  });

  it("the unit goes to somebody else: the new keeper reads the reply and records it, the old one neither", async () => {
    const w = await make("doi_nguoi_giu");
    const a = await owner(w);
    const of = { talk: a.talk, suggestion: await read(w, a.talk), unit: a.unit.id };
    const seen = async (who: Person) =>
      (
        await as(w, who, (c) =>
          c.query("select id from owner_reply_suggestions where conversation_id = $1", [a.talk]),
        )
      ).rows.length;
    expect(await seen("LA"), "the keeper does not read the reply").toBe(1);
    expect(await seen("X"), "read by who keeps none").toBe(0);
    expect(await record(w, "X", of), "recorded by who keeps none").toBe("42501");
    await handOver(w, a.unit.id, "X");
    // Each is said, whatever the others came to.
    expect.soft(await record(w, "LA", of), "recorded by who keeps it no more").toBe("42501");
    expect.soft(await seen("LA"), "read by who keeps it no more").toBe(0);
    expect.soft(await claim(w, "LA", a.talk, 2), "claimed by who keeps it no more").toBe("42501");
    expect(await seen("X"), "the new keeper does not read the reply").toBe(1);
    expect(await claim(w, "X", a.talk, 2)).toBe(1);
    expect(await record(w, "X", of)).toBe(1);
  });

  // The door asks the same first; this is the database alone, as anything else in the API could write to it.
  it("only of a unit of the owner who wrote: keeping one of another owner writes nothing on this conversation", async () => {
    const w = await make("chu_khac");
    const a = await owner(w);
    const suggestion = await read(w, a.talk);
    const other = await contact(w, ["0900000099"]);
    const theirs = await coded(w, "X", other);
    const mine = await coded(w, "LA", other);
    const of = { talk: a.talk, suggestion };
    const wrong = "recorded on a unit of another owner";
    expect(await record(w, "X", { ...of, unit: theirs.id }), wrong).toBe("42501");
    // LA reads this conversation, and keeps the other unit too.
    expect(await record(w, "LA", { ...of, unit: mine.id }), wrong).toBe("42501");
    const dismissed = await as(w, "X", (c) =>
      c.query(
        `insert into owner_reply_dismissals (company_id, conversation_id, suggestion_id, user_id)
         values ($1, $2, $3, $4)`,
        [w.A, a.talk, suggestion, w.id.X],
      ),
    ).then(() => "written", code);
    expect(dismissed, "set aside by who cannot read it").toBe("42501");
    expect(await claim(w, "X", a.talk, 9), "claimed by who cannot read it").toBe("42501");
    // An owner no more, and the unit with them.
    await disown(w, a.id);
    expect(await record(w, "LA", { ...of, unit: a.unit.id }), wrong).toBe("42501");
    await own(w, a.id, a.unit.id);
    expect(await record(w, "LA", { ...of, unit: a.unit.id }), "the right unit is refused").toBe(1);
  });

  it("a record and a mark of dismissal name a suggestion of the very conversation they stand on", async () => {
    const w = await make("dung_cuoc");
    const a = await owner(w);
    const b = await owner(w);
    const other = await read(w, b.talk);
    const of = { talk: a.talk, unit: a.unit.id };
    expect(
      await record(w, "LA", { ...of, suggestion: other }),
      "recorded from the suggestion of another conversation",
    ).toBe("23503");
    const dismiss = (suggestion: string) =>
      as(w, "LA", (c) =>
        c.query(
          `insert into owner_reply_dismissals (company_id, conversation_id, suggestion_id, user_id)
           values ($1, $2, $3, $4)`,
          [w.A, a.talk, suggestion, w.id.LA],
        ),
      ).then(() => "written", code);
    expect(await dismiss(other), "set aside on another conversation").toBe("23503");
    const own = await read(w, a.talk);
    expect([await record(w, "LA", { ...of, suggestion: own }), await dismiss(own)]).toEqual([
      1,
      "written",
    ]);
  });

  it("two contacts of one owner merged: who keeps the unit still records it, on the conversation of either", async () => {
    const w = await make("gop_lien_he");
    const a = await owner(w);
    const suggestion = await read(w, a.talk);
    const kept = await contact(w, ["0900000099"]);
    const second = await coded(w, "X", kept);
    // The one who wrote is merged into the other: the conversation goes with them, and the door moves the unit.
    await mergeContacts(w, a.id, kept);
    await disown(w, a.id);
    await own(w, kept, a.unit.id);
    expect(
      await rows(w, "select contact_id::text as id from conversations where id = $1", [a.talk]),
      "the scene moved nothing",
    ).toEqual([{ id: kept }]);
    const of = { talk: a.talk, suggestion };
    expect(await record(w, "LA", { ...of, unit: a.unit.id }), "refused after a merge").toBe(1);
    expect(await record(w, "X", { ...of, unit: second.id }), "refused after a merge").toBe(1);
  });

  it("a reading that says something must say what, with one price where the result has one", async () => {
    const w = await make("dung_dang");
    const { talk } = await owner(w);
    let seq = 1;
    const put = (columns: string, values: string) =>
      outcome(
        w.db.owner.query(
          `insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq, ${columns})
           values ($1, $2, $3, $3, ${values})`,
          [w.A, talk, (seq += 1)],
        ),
      );
    expect(await put("state, outcome", "'suggested', 'PriceKept'")).toBe(1);
    expect(await put("state, outcome, price", "'suggested', 'PriceLowered', 4000000000")).toBe(1);
    expect(await put("state, outcome, price_bare", "'suggested', 'PriceNew', 4.1")).toBe(1);
    for (const [columns, values] of [
      ["state", "'suggested'"],
      ["state, outcome", "'none', 'PriceKept'"],
      ["state, outcome", "'suggested', 'PriceLowered'"],
      ["state, outcome, price, price_bare", "'suggested', 'PriceLowered', 4000000000, 4"],
      ["state, outcome, price", "'suggested', 'PriceKept', 4000000000"],
      ["state, outcome", "'suggested', 'NoAnswer'"],
      ["reads", "3"],
      ["recorded_to_seq", "1"],
    ] as const)
      expect(await put(columns, values), `${columns} = ${values}`).toBe("23514");
  });

  it("a raised price is known from a message only", async () => {
    const w = await make("tang_gia");
    const { unit } = await owner(w);
    const put = (source: string) =>
      outcome(
        w.db.owner.query(
          `insert into owner_calls (company_id, listing_id, outcome, source, caller_user_id, caller_roles)
           values ($1, $2, 'PriceRaised', $3, $4, '{ListAgent}')`,
          [w.A, unit.id, source, w.id.LA],
        ),
      );
    expect([await put("Call"), await put("ZaloMessage"), await put("Fax")]).toEqual([
      "23514",
      1,
      "23514",
    ]);
  });
});

describe("who reads what", () => {
  it("every person × five tables, beside what they may see", async () => {
    const w = await make("ai_doc");
    const a = await owner(w);
    await coded(w, "X", a.id);
    const suggestion = await read(w, a.talk);
    await record(w, "LA", { talk: a.talk, suggestion, unit: a.unit.id });
    await w.db.owner.query(
      `insert into owner_reply_dismissals (company_id, conversation_id, suggestion_id, user_id) values ($1, $2, $3, $4)`,
      [w.A, a.talk, suggestion, w.id.LA],
    );
    await as(w, "LA", (c) => takeReading(c, 9, new Date()));
    const seen: Partial<Record<Person, number[]>> = {};
    for (const who of PEOPLE.filter((p) => p !== "Y"))
      seen[who] = await as(w, who, async (c) => {
        const counts: number[] = [];
        for (const table of TABLES)
          counts.push((await c.query(`select * from ${table}`)).rows.length);
        return counts;
      });
    // In the order of TABLES. X keeps another unit of the same owner: the reading, and nothing recorded on LA's unit. A team
    // lead and a company admin read every conversation, and so what was recorded from it.
    expect(seen, "row level security missing").toEqual({
      LA: [1, 1, 1, 1, 1],
      X: [1, 0, 0, 1, 1],
      BA: [0, 0, 0, 0, 0],
      TL: [0, 1, 0, 0, 1],
      CA: [0, 1, 0, 1, 1],
    });
    // Given to X, the unit shows its record to X; who recorded it still finds it, for the same press sent again.
    await handOver(w, a.unit.id, "X");
    for (const who of ["X", "LA"] as const)
      expect(
        await as(
          w,
          who,
          async (c) => (await c.query("select * from owner_reply_records")).rows.length,
        ),
        who,
      ).toBe(1);
  });

  // Asked of the database itself, as the API asks it: what a door answers says that something is refused, not that nothing was read.
  // Y has all it takes beside (`neighbour`), so that nothing but the company keeps Y from a conversation, or from what was recorded.
  it("somebody of the brokerage beside reads no row of this one and writes none", async () => {
    const w = await make("san_ben");
    const a = await owner(w);
    await a.says("Vẫn vậy em");
    const b = await neighbour(w, "Vẫn vậy em");
    await turn(w, true);
    const suggestion = await read(w, a.talk);
    const next = await read(w, a.talk, 2);
    const dismiss = (who: Person, company: "A" | "B") =>
      outcome(
        as(
          w,
          who,
          (c) =>
            c.query(
              `insert into owner_reply_dismissals (company_id, conversation_id, suggestion_id, user_id)
               values ($1, $2, $3, $4)`,
              [w.A, a.talk, suggestion, w.id[who]],
            ),
          company,
        ) as Promise<{ rowCount: number | null }>,
      );
    expect(await record(w, "LA", { talk: a.talk, suggestion, unit: a.unit.id })).toBe(1);
    expect(await dismiss("LA", "A")).toBe(1);
    await as(w, "LA", (c) => takeReading(c, 9, new Date()));

    const seen = (who: Person, company: "A" | "B", table: string, of: "A" | "B") =>
      as(
        w,
        who,
        async (c) =>
          (await c.query(`select 1 from ${table} where company_id = $1`, [w[of]])).rows.length,
        company,
      );
    const leaked: string[] = [];
    for (const table of ["conversations", "conversation_entries", ...TABLES]) {
      if ((await seen("Y", "B", table, "A")) > 0) leaked.push(table);
      expect(await seen("LA", "A", table, "A"), `${table}: nothing to be seen`).toBeGreaterThan(0);
    }
    expect(leaked, `read across companies: ${leaked.join(": ")}`).toEqual([]);
    for (const table of ["conversations", "conversation_entries", "owner_reply_switches"])
      expect(await seen("Y", "B", table, "B"), `${table}: not their own`).toBeGreaterThan(0);

    const calls = () => rows(w, "select company_id, calls from owner_reply_call_days");
    const before = await calls();
    const written = {
      record: await record(w, "Y", { talk: a.talk, suggestion: next, unit: a.unit.id }, "Y", "B"),
      reading: await claim(w, "Y", a.talk, 3, "B"),
      dismissal: await dismiss("Y", "B"),
      count: await outcome(
        as(w, "Y", (c) => c.query("update owner_reply_call_days set calls = 99"), "B") as Promise<{
          rowCount: number | null;
        }>,
      ),
    };
    expect(written, "written across companies").toEqual({
      record: "42501",
      reading: "42501",
      dismissal: "42501",
      count: 0,
    });
    expect(await calls(), "counted across companies").toEqual(before);
    // The same press by the same person beside, on what is theirs.
    const own = (
      await one<{ id: string }>(
        w,
        `insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq, state, outcome)
         values ($1, $2, 1, 1, 'suggested', 'PriceKept') returning id`,
        [w.B, b.talk],
      )
    ).id;
    expect(
      await record(w, "Y", { talk: b.talk, suggestion: own, unit: b.unit.id }, "Y", "B", "B"),
      "nothing for them at home either",
    ).toBe(1);
  });

  const roles = (w: World, who: Person, to: string[]) =>
    w.db.owner.query(
      "update company_members set roles = $3 where company_id = $1 and user_id = $2",
      [w.A, w.id[who], to],
    );
  const recordsSeen = (w: World, who: Person) =>
    as(w, who, async (c) => (await c.query("select * from owner_reply_records")).rows.length);

  it("a team lead reads the record of every unit, a list agent too or not", async () => {
    const w = await make("kiem_dau_chu");
    const a = await owner(w);
    await record(w, "LA", { talk: a.talk, suggestion: await read(w, a.talk), unit: a.unit.id });
    expect(await recordsSeen(w, "TL")).toBe(1);
    await roles(w, "TL", ["TeamLead", "ListAgent"]);
    expect(await recordsSeen(w, "TL")).toBe(1);
    // As a list agent alone, only what they keep.
    await roles(w, "TL", ["ListAgent"]);
    expect(await recordsSeen(w, "TL"), "read without the unit").toBe(0);
    await handOver(w, a.unit.id, "TL");
    expect(await recordsSeen(w, "TL")).toBe(1);
  });

  it("a list agent no more reads no record, though a unit names them or they recorded it", async () => {
    const w = await make("thoi_dau_chu");
    const a = await owner(w);
    await record(w, "LA", { talk: a.talk, suggestion: await read(w, a.talk), unit: a.unit.id });
    await handOver(w, a.unit.id, "X");
    expect([await recordsSeen(w, "X"), await recordsSeen(w, "LA")]).toEqual([1, 1]);
    await roles(w, "X", ["BuyerAgent"]);
    await roles(w, "LA", ["BuyerAgent"]);
    expect(await recordsSeen(w, "X"), "read by who keeps it without the role").toBe(0);
    expect(await recordsSeen(w, "LA"), "read by who recorded it without the role").toBe(0);
  });

  it("a list agent no more fills in no call, even one who reads every conversation", async () => {
    const w = await make("thoi_dien_cuoc_goi");
    const a = await owner(w);
    await record(w, "LA", { talk: a.talk, suggestion: await read(w, a.talk), unit: a.unit.id });
    const fill = () =>
      outcome(
        as(w, "LA", (c) =>
          c.query("update owner_reply_records set call_id = gen_random_uuid()"),
        ) as Promise<{ rowCount: number | null }>,
      );
    await roles(w, "LA", ["TeamLead"]);
    expect(await recordsSeen(w, "LA")).toBe(1);
    expect(await fill(), "a call filled in without the role").toBe(0);
    await roles(w, "LA", ["TeamLead", "ListAgent"]);
    expect(await fill()).toBe(1);
  });

  it("whom the conversation is given to reads what was recorded and writes nothing; no more given, reads no more", async () => {
    const w = await make("nguoi_duoc_giao");
    const a = await owner(w);
    const of = { talk: a.talk, suggestion: await read(w, a.talk), unit: a.unit.id };
    await record(w, "LA", of);
    expect(await recordsSeen(w, "X"), "read by who neither keeps nor was given").toBe(0);
    await give(w, a.talk, "X");
    expect(await recordsSeen(w, "X"), "assignee cannot see the record").toBe(1);
    expect(
      await outcome(
        as(w, "X", (c) =>
          c.query("update owner_reply_records set call_id = gen_random_uuid()"),
        ) as Promise<{ rowCount: number | null }>,
      ),
      "a call filled in by who it was given to",
    ).toBe(0);
    const other = { ...of, suggestion: await read(w, a.talk, 2) };
    expect(await record(w, "X", other), "recorded by who it was given to").toBe("42501");
    // Only of the unit that stands beside the conversation: one that is another owner's now is not there.
    await disown(w, a.id);
    expect(await recordsSeen(w, "X"), "read of a unit no longer the owner's").toBe(0);
    await own(w, a.id, a.unit.id);
    expect(await recordsSeen(w, "X"), "the unit is the owner's again and is not seen").toBe(1);
    await give(w, a.talk, null);
    expect(await recordsSeen(w, "X"), "read by who it is given to no more").toBe(0);
  });

  it("the messaging service has no right at all on the five", async () => {
    const w = await make("dich_vu");
    for (const table of TABLES)
      for (const right of ["select", "insert", "update", "delete"])
        expect(
          await one(w, "select has_table_privilege('quy_hang_messaging', $1, $2) as may", [
            table,
            right,
          ]),
          `${right} ${table}`,
        ).toEqual({ may: false });
  });
});

describe("has this owner a unit elsewhere", () => {
  const ask = (w: World, who: Person, id: string, company: "A" | "B" = "A") =>
    as(w, who, (c) => ownerHasUnitElsewhere(c, id), company).catch(code);

  it("yes or no for an owner of a unit one keeps, whatever the status of the other; nothing for anyone else", async () => {
    const w = await make("can_khac");
    const a = await owner(w);
    expect(await ask(w, "LA", a.id)).toBe(false);
    await coded(w, "LA", a.id);
    expect(await ask(w, "LA", a.id), "two of one's own").toBe(false);
    const nobodys = await coded(w, null, a.id, { status: "Hold" });
    expect(await ask(w, "LA", a.id), "one nobody keeps").toBe(true);
    await w.db.owner.query(
      "update listing_owners set removed_at = now(), removed_by = $2 where listing_id = $1",
      [nobodys.id, w.id.TL],
    );
    expect(await ask(w, "LA", a.id), "the owner taken off it").toBe(false);
    await coded(w, "X", a.id);
    expect([await ask(w, "LA", a.id), await ask(w, "X", a.id)]).toEqual([true, true]);
    for (const who of ["BA", "TL", "CA"] as const)
      expect(await ask(w, who, a.id), who).toBe("42501");
    // A list agent of the brokerage beside is answered about their own owner, and not about this one.
    const b = await neighbour(w, "Vẫn vậy em");
    expect(await ask(w, "Y", b.id, "B")).toBe(false);
    expect(await ask(w, "Y", a.id, "B"), "answered across companies").toBe("42501");
    const stranger = await contact(w, ["0900000099"]);
    await coded(w, "X", stranger);
    expect(await ask(w, "LA", stranger)).toBe("42501");
    await disown(w, a.id);
    expect(await ask(w, "LA", a.id)).toBe("42501");
  });
});

describe("the names to hide", () => {
  const ask = (w: World, who: Person, id: string, company: "A" | "B" = "A") =>
    as(
      w,
      who,
      async (c) =>
        (await c.query("select * from app.reply_names_to_hide($1) order by name", [id])).rows,
      company,
    );
  /** BA has left the brokerage, and the names of B are other names. */
  const named = async (suffix: string) => {
    const w = await make(suffix);
    await w.db.owner.query(
      `update company_members set name = 'Nguyễn Thử Mẫu', locked_at = now(), locked_by = $2,
              removed_at = now(), removed_by = $2 where user_id = $1`,
      [w.id.BA, w.id.CA],
    );
    await w.db.owner.query("update company_members set name = 'Sàn Bên' where company_id = $1", [
      w.B,
    ]);
    return w;
  };
  const roles = (w: World, who: Person, held: string, company: "A" | "B" = "A") =>
    w.db.owner.query(
      "update company_members set roles = $3::text[] where company_id = $1 and user_id = $2",
      [w[company], w.id[who], held],
    );
  const ALL = [{ name: "Nguyễn Thử Mẫu" }, { name: "[Tên]" }];

  it("everybody who ever was of the brokerage, by name alone, for who keeps a unit of the owner who writes", async () => {
    const w = await named("ten_de_che");
    const a = await owner(w);
    expect(await ask(w, "LA", a.talk), "who was removed is among them").toEqual(ALL);
    for (const who of ["X", "TL", "CA"] as const)
      expect(await ask(w, who, a.talk), `${who} reads the names`).toEqual([]);
  });

  it("nothing by the owner, nor in the conversation of an owner of whom one keeps no unit", async () => {
    const w = await named("ten_cuoc_khac");
    const a = await owner(w);
    const other = await owner(w);
    await handOver(w, other.unit.id, "X");
    expect(await ask(w, "LA", a.id), "answered by the owner").toEqual([]);
    expect(await ask(w, "LA", other.talk), "answered for another owner").toEqual([]);
    expect(await ask(w, "X", other.talk)).toEqual(ALL);
  });

  it("nothing any more once the unit is handed over, taken from the owner or removed, or the role is gone", async () => {
    const w = await named("ten_thoi_giu");
    const handed = await owner(w);
    await handOver(w, handed.unit.id, "X");
    expect(await ask(w, "LA", handed.talk), "answered who no longer keeps the unit").toEqual([]);
    expect(await ask(w, "X", handed.talk)).toEqual(ALL);

    const sold = await owner(w);
    expect(await ask(w, "LA", sold.talk)).toEqual(ALL);
    await disown(w, sold.id);
    expect(await ask(w, "LA", sold.talk), "answered once the owner sold").toEqual([]);

    const gone = await owner(w);
    expect(await ask(w, "LA", gone.talk)).toEqual(ALL);
    const removed = await as(w, "TL", (c) =>
      c.query(
        "select code from app.remove_listing($1, (select version from listings where id = $1))",
        [gone.unit.id],
      ),
    );
    expect(removed.rows, "the unit was not removed").toEqual([{ code: "ok" }]);
    expect(await ask(w, "LA", gone.talk), "answered for a unit that was removed").toEqual([]);

    const kept = await owner(w);
    expect(await ask(w, "LA", kept.talk)).toEqual(ALL);
    await roles(w, "LA", "{BuyerAgent}");
    expect(await ask(w, "LA", kept.talk), "answered without the role").toEqual([]);
  });

  it("who works at two brokerages reads of each its own, and nothing of one from the other", async () => {
    const w = await named("ten_hai_san");
    await roles(w, "X", "{ListAgent}", "B");
    const a = await owner(w);
    await handOver(w, a.unit.id, "X");
    const b = await neighbour(w, "Vẫn vậy em");
    await handOver(w, b.unit.id, "X");
    expect(await ask(w, "X", a.talk), "names of the brokerage beside").toEqual(ALL);
    expect(await ask(w, "X", b.talk, "B"), "names of the brokerage beside").toEqual([
      { name: "Sàn Bên" },
    ]);
    expect(await ask(w, "X", a.talk, "B"), "answered across companies").toEqual([]);
    expect(await ask(w, "X", b.talk), "answered across companies").toEqual([]);
  });

  /** X keeps a unit at both brokerages, each of another owner. */
  const both = async (suffix: string) => {
    const w = await named(suffix);
    await roles(w, "X", "{ListAgent}", "B");
    const a = await owner(w);
    await handOver(w, a.unit.id, "X");
    const b = await neighbour(w, "Vẫn vậy em");
    await handOver(w, b.unit.id, "X");
    expect(await ask(w, "X", a.talk), "refused at the right brokerage").toEqual(ALL);
    return { w, a, b };
  };

  // No key holds the owner of a conversation to its brokerage (migration 072), so the function has to.
  it("nothing in a conversation that carries an owner of the brokerage beside, though one keeps their unit there", async () => {
    const { w, a, b } = await both("ten_chu_nha_san_ben");
    const carries = (contactId: string) =>
      w.db.owner.query("update conversations set contact_id = $2 where id = $1", [
        a.talk,
        contactId,
      ]);
    await carries(b.id);
    expect(await ask(w, "X", a.talk), "answered for an owner of the brokerage beside").toEqual([]);
    await carries(a.id);
    expect(await ask(w, "X", a.talk), "refused at the right brokerage").toEqual(ALL);
  });

  it("nothing for a unit of the brokerage beside, even were the key gone that keeps it from this owner", async () => {
    const { w, a, b } = await both("ten_can_san_ben");
    await handOver(w, a.unit.id, "LA");
    await w.db.owner.query("alter table listing_owners drop constraint listing_owners_listing");
    await own(w, a.id, b.unit.id);
    expect(await ask(w, "X", a.talk), "answered for a unit of the brokerage beside").toEqual([]);
    await handOver(w, a.unit.id, "X");
    expect(await ask(w, "X", a.talk), "refused at the right brokerage").toEqual(ALL);
  });
});

describe("the units a reply is judged against", () => {
  it("one's own of this owner, with a code, and when price, status or confirmation last moved", async () => {
    const w = await make("can_cua_minh");
    const a = await owner(w);
    await coded(w, "X", a.id);
    const units = () => as(w, "LA", (c) => readReplyUnits(c, a.id));
    expect(await units()).toEqual([
      {
        listingId: a.unit.id,
        unitCode: a.unit.code,
        version: 1,
        status: "Active",
        transaction: "sale",
        listPrice: 4_200_000_000,
        changedAt: null,
      },
    ]);
    // As the button «Xác nhận» of Today writes it.
    const at = new Date(Date.now() - 5000);
    await w.db.owner.query(
      `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles, occurred_at)
       values ($1, $2, 'OwnerConfirmed', $4, '{ListAgent}', $3)`,
      [w.A, a.unit.id, at, w.id.LA],
    );
    expect((await units())[0]!.changedAt).toEqual(at);
    await as(w, "LA", (c) =>
      c.query(
        `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
         values ($1, $2, 'NoAnswer', $3, app.member_roles())`,
        [w.A, a.unit.id, w.id.LA],
      ),
    );
    expect((await units())[0]!.changedAt!.getTime()).toBeGreaterThan(at.getTime());
  });
});

describe("erasing the owner", () => {
  it("takes the readings, the records and who set them aside; the call stays on the unit and leads to nobody", async () => {
    const w = await make("xoa");
    const a = await owner(w);
    const suggestion = await read(w, a.talk);
    await record(w, "LA", { talk: a.talk, suggestion, unit: a.unit.id });
    await w.db.owner.query(
      `insert into owner_reply_dismissals (company_id, conversation_id, suggestion_id, user_id) values ($1, $2, $3, $4)`,
      [w.A, a.talk, suggestion, w.id.LA],
    );
    await as(w, "LA", (c) =>
      c.query(
        `insert into owner_calls (company_id, listing_id, outcome, source, caller_user_id, caller_roles)
         values ($1, $2, 'PriceKept', 'ZaloMessage', $3, app.member_roles())`,
        [w.A, a.unit.id, w.id.LA],
      ),
    );
    await eraseContact(w, a.id);
    for (const table of TABLES.slice(0, 3))
      expect(await rows(w, `select 1 from ${table}`), `still linked to a person: ${table}`).toEqual(
        [],
      );
    const calls = await rows(w, "select * from owner_calls");
    expect(calls).toHaveLength(1);
    const left = JSON.stringify(calls);
    for (const id of [a.id, a.talk, suggestion, a.user])
      expect(left, "still linked to a person").not.toContain(id);
  });
});
