// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E4 and E7), migration 082 on this lane's Postgres: who looks after a buyer,
// the buyers' share of a day, and the mark on a task whose buyer changed hands.
//   «ai phu trach» — one rule, asked with and without a session.
//   «luot cua khach» — 40 lookups and 8 invitations, counted from the tasks of buyers and nobody else's.
//   «dau doi tay» — no task of a buyer who changed hands waits unmarked, and a mark is never taken back.
// Placing the last turn from two sides at once goes through `messaging_place_task`: khach-luot.db.test.ts.
import { afterEach, describe, expect, it } from "vitest";

import { SET_CONTEXT_SQL } from "@/modules/identity/with-company";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { as, disown, mergeContacts, one, outcome, own, rows, unit } from "./hop-thu-world";
import { DAY, type Reader, type Somebody } from "./khach-bang";
import { buyerWorld, person, PERSON, removeUnit, retype, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(suffix);
  worlds.push(w);
  return w;
}

/** One value a function of the database gives, asked by the owner of the tables, who may call all of them. */
const ask = async (w: World, call: string, values: unknown[]) =>
  (await one<{ r: unknown }>(w, `select ${call} as r`, values)).r;
/** The same in the session of a person, as the functions of the service are asked at a press. */
async function askAs(w: World, who: Person, call: string, values: unknown[], company = w.A) {
  await w.db.owner.query("begin");
  try {
    await w.db.owner.query(SET_CONTEXT_SQL, [w.id[who], company]);
    return await ask(w, call, values);
  } finally {
    await w.db.owner.query("rollback");
  }
}
const inCharge = (w: World, who: Reader | "KB", contact: string, company = w.A) =>
  ask(w, "app.messaging_buyer_in_charge($1, $2, $3)", [company, w.id[PERSON[who]], contact]);
/** The contacts of a person's own session, by the names of the contract. */
async function mine(w: BuyerWorld, who: Reader): Promise<string[]> {
  const { rows: got } = await as(w, PERSON[who], (c) =>
    c.query("select id from app.my_buyer_contacts() as t(id)"),
  );
  const names = Object.fromEntries(Object.entries(w.contacts).map(([name, id]) => [id, name]));
  return (got as { id: string }[]).map((r) => names[r.id] ?? r.id).sort();
}

describe("ai phu trach", () => {
  it("each person of the contract, and nobody by another right", async () => {
    const w = await make("phu_trach");
    const want: Record<Reader, Somebody[]> = {
      // P and V stand on a unit K does not keep; H keeps the unit of R and not only looks after the buyer.
      ...{ K: ["M", "N", "U"], K2: ["Q"], H: ["R"] },
      ...{ D: [], F: [], T: [], CA: [] },
    };
    for (const who of Object.keys(want) as Reader[]) {
      const got: string[] = [];
      for (const [name, contact] of Object.entries(w.contacts))
        if (await inCharge(w, who, contact)) got.push(name);
      expect(got.sort(), `who ${who} looks after`).toEqual([...want[who]].sort());
      expect(await mine(w, who), `the session of ${who}`).toEqual([...want[who]].sort());
    }
  });

  const member = (w: World, who: Reader, set: string) =>
    w.db.owner.query(
      `update company_members set ${set} where company_id = $1 and user_id = $2 and $3::uuid is not null`,
      [w.A, w.id[PERSON[who]], w.id.TL],
    );
  const LOCKED = "locked_at = now(), locked_by = $3";
  const AS_BEFORE =
    "roles = '{BuyerAgent}', locked_at = null, locked_by = null, removed_at = null, removed_by = null";

  it("a member who is locked, removed or without the role looks after nobody", async () => {
    const w = await make("phu_trach_vai");
    for (const [name, set, want] of [
      ["K is locked", LOCKED, false],
      ["K is removed", `${LOCKED}, removed_at = now(), removed_by = $3`, false],
      ["K is a list agent only", "roles = '{ListAgent}'", false],
      ["K is a team lead only", "roles = '{TeamLead}'", false],
      ["K has both roles", "roles = '{ListAgent,BuyerAgent}'", true],
      ["K as before", "roles = '{BuyerAgent}'", true],
    ] as const) {
      await member(w, "K", set);
      expect(await inCharge(w, "K", w.contacts.M), name).toBe(want);
      await member(w, "K", AS_BEFORE);
    }
  });

  // The rules of the tables already show a buyer agent no owner. This asks the list itself, as whoever they do not hold.
  it("a unit in the name of somebody who is a buyer agent only gives them no owner", async () => {
    const w = await make("dung_ten");
    await unit(w, PERSON.K, w.contacts.G);
    const owners = () => askAs(w, PERSON.K, "array(select app.my_owner_contacts())", []);
    const { free } = await one<{ free: boolean }>(
      w,
      "select rolsuper or rolbypassrls as free from pg_roles where rolname = current_user",
    );
    expect(free, "the rules of the tables would answer in place of the list").toBe(true);
    expect(await owners(), "a buyer agent is given the owner of a unit").toEqual([]);
    await member(w, "K", "roles = '{ListAgent,BuyerAgent}'");
    expect(await owners(), "a list agent keeps the owner").toEqual([w.contacts.G]);
    await member(w, "K", AS_BEFORE);
    expect(await owners(), "and has none once that role is gone").toEqual([]);
  });

  type Change = (w: BuyerWorld, contact: string) => Promise<unknown>;
  const listing =
    (what: string): Change =>
    async (w, contact) =>
      w.db.owner.query(`update listings set ${what} where id = $1 and $2::uuid is not null`, [
        await unit(w, PERSON.D, contact),
        w.id.TL,
      ]);
  const CHANGES: [string, Change, boolean][] = [
    ["nothing", async () => {}, true],
    [
      "gets K2 as the one responsible",
      (w, contact) =>
        as(w, "TL", (c) =>
          c.query(
            "update contacts set owner_member = $2, updated_by = $3, version = version + 1 where id = $1",
            [contact, w.id[PERSON.K2], w.id.TL],
          ),
        ),
      false,
    ],
    ["rents", (w, contact) => retype(w, contact, ["Tenant"]), true],
    ["buys and sells", (w, contact) => retype(w, contact, ["Seller", "Buyer"]), true],
    ["only sells", (w, contact) => retype(w, contact, ["Seller"]), false],
    ["owns a unit of D", (w, contact) => unit(w, PERSON.D, contact), false],
    [
      "owns a sold unit",
      listing("standard_status = 'Closed', close_price = 3000000000, close_date = current_date"),
      false,
    ],
    [
      "owns a removed unit",
      async (w, contact) => removeUnit(w, await unit(w, PERSON.D, contact)),
      true,
    ],
    [
      "owned a unit once",
      async (w, contact) => {
        await unit(w, PERSON.D, contact);
        await disown(w, contact);
      },
      true,
    ],
    [
      "is taken out of the book",
      (w, contact) =>
        as(w, "TL", (c) =>
          c.query(
            "update contacts set removed_at = now(), removed_by = $2, updated_by = $2, version = version + 1 where id = $1",
            [contact, w.id.TL],
          ),
        ),
      false,
    ],
    ["is merged into Q", (w, contact) => mergeContacts(w, contact, w.contacts.Q), false],
    [
      "has the personal data erased",
      async (w, contact) => {
        const { version } = await one<{ version: number }>(
          w,
          "select version from contacts where id = $1",
          [contact],
        );
        await as(w, "TL", (c) =>
          c.query("select * from app.erase_contact($1, $2, current_date - 1)", [contact, version]),
        );
      },
      false,
    ],
  ];
  it("a buyer of K after one change, for the rule and for the session alike", async () => {
    const w = await make("phu_trach_doi");
    const wrong: string[] = [];
    for (const [name, change, want] of CHANGES) {
      const contact = await person(w, ["Buyer"]);
      expect(await inCharge(w, "K", contact), `before «${name}»`).toBe(true);
      await change(w, contact);
      const got = [await inCharge(w, "K", contact), (await mine(w, "K")).includes(contact)];
      if (got.some((g) => g !== want))
        wrong.push(`${name}: rule and session say ${got.join(", ")}`);
    }
    expect(wrong).toEqual([]);
  });

  it("with both roles: only while this same person keeps a unit of the buyer", async () => {
    const w = await make("phu_trach_hai_vai");
    expect(await inCharge(w, "H", w.contacts.R)).toBe(true);
    // The unit goes to D: H still looks after the buyer and keeps nothing.
    await w.db.owner.query("update listings set list_agent_user_id = $2 where id = $1", [
      w.units.R,
      w.id[PERSON.D],
    ]);
    expect(await inCharge(w, "H", w.contacts.R)).toBe(false);
    await member(w, "H", "roles = '{ListAgent}'");
    await w.db.owner.query("update listings set list_agent_user_id = $2 where id = $1", [
      w.units.R,
      w.id[PERSON.H],
    ]);
    expect(await inCharge(w, "H", w.contacts.R), "keeps the unit, no buyer's agent").toBe(false);
  });

  it("never across brokerages", async () => {
    const w = await make("phu_trach_san_khac");
    const { id: theirs } = await one<{ id: string }>(
      w,
      "select id from contacts where company_id = $1",
      [w.B],
    );
    expect(await inCharge(w, "KB", theirs, w.B)).toBe(true);
    expect(await inCharge(w, "KB", theirs), "their contact asked under our company").toBe(false);
    expect(await inCharge(w, "KB", w.contacts.M)).toBe(false);
    expect(await inCharge(w, "K", theirs, w.B)).toBe(false);
  });

  it("who may write first: the keeper of the unit, who looks after the buyer, and a team lead for a buyer", async () => {
    const w = await make("phu_trach_nhan_truoc");
    const want: [Reader, Somebody[]][] = [
      ["K", ["M", "N", "U"]],
      ["K2", ["Q"]],
      ["D", ["A", "P"]],
      ["F", []],
      ["H", ["R", "V"]],
      // Not A, P, R or V: whoever owns now is written to first by the keeper of the unit only.
      ["T", ["M", "N", "Q", "U"]],
    ];
    const reach = "app.messaging_may_reach($1, $2, $3)";
    for (const [who, whom] of want) {
      const got: string[] = [];
      for (const [name, contact] of Object.entries(w.contacts))
        if (await askAs(w, PERSON[who], reach, [w.A, w.id[PERSON[who]], contact])) got.push(name);
      expect(got.sort(), `whom ${who} may write to first`).toEqual(whom);
    }
    const values = [w.A, w.id[PERSON.K], w.contacts.M];
    expect(await ask(w, reach, values), "asked without a session").toBeNull();
    expect(await askAs(w, PERSON.D, reach, values), "asked about somebody else").toBeNull();
  });

  it("the API role asks for its own contacts and nothing else", async () => {
    const w = await make("phu_trach_quyen");
    const values = { company: w.A, user: w.id[PERSON.K], contact: w.contacts.M };
    const CALLS: [string, unknown[]][] = [
      ["app.messaging_person_now($1, $2)", [values.company, values.contact]],
      ["app.messaging_buyer_in_charge($1, $2, $3)", Object.values(values)],
      ["app.messaging_may_reach($1, $2, $3)", Object.values(values)],
      ["app.messaging_buyer_limit($1)", ["find-user"]],
      ["app.messaging_buyer_has_room($1, $2)", [values.company, "find-user"]],
      ["app.messaging_buyer_full($1, $2, $3)", [values.company, values.contact, "find-user"]],
    ];
    for (const [call, args] of CALLS)
      expect(
        await outcome(
          as(w, PERSON.K, (c) => c.query(`select ${call}`, args)) as Promise<{ rowCount: number }>,
        ),
        call,
      ).toBe("42501");
    // Which side one reads is khach-doc.db.test.ts; which task counts as a buyer's is told to nobody, a company admin included.
    const read = as(w, "CA", (c) => c.query("select 1 from messaging_buyer_tasks"));
    expect(await outcome(read as Promise<{ rowCount: number }>)).toBe("42501");
  });
});

type Counted = keyof typeof DAY.buyers;
type State = "waiting" | "done" | "not-done";
/** `n` tasks of a day, for a contact or for a number nobody saved yet, as if somebody had pressed them. */
const press = async (
  w: World,
  contact: string | null,
  {
    kind = "find-user" as Counted,
    n = 1,
    state = "done" as State,
    why = null as string | null,
    ago = "0 days",
  } = {},
): Promise<string[]> =>
  (
    await rows<{ id: string }>(
      w,
      `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, state, why,
                                    placed_at, ended_at)
       select $1, c.id, c.account, $2, $3, gen_random_uuid(), $4, $5, $6, now() - $7::interval,
              case when $5 <> 'waiting' then now() end
         from messaging_channels c, generate_series(1, $8) where c.company_id = $1 returning id`,
      [w.A, kind, w.id.TL, contact, state, why, ago, n],
    )
  ).map((r) => r.id);

describe("luot cua khach", () => {
  const room = (w: World, kind: Counted) =>
    askAs(w, "TL", "app.messaging_buyer_has_room($1, $2)", [w.A, kind]);

  it.each(Object.entries(DAY.buyers) as [Counted, number][])(
    "%s: the turn %i is there, and the one after it is not",
    async (kind, limit) => {
      const w = await make(`luot_${kind.replace("-", "_")}`);
      expect(await ask(w, "app.messaging_buyer_limit($1)", [kind])).toBe(limit);
      await press(w, w.contacts.M, { kind, n: limit - 1 });
      expect(await room(w, kind), `turn ${limit}`).toBe(true);
      await press(w, w.contacts.Q, { kind });
      expect(await room(w, kind), `turn ${limit + 1}`).toBe(false);
      const full = (contact: string) =>
        askAs(w, "TL", "app.messaging_buyer_full($1, $2, $3)", [w.A, contact, kind]);
      expect(await full(w.contacts.M)).toBe(true);
      expect(await full(w.contacts.A), "an owner held up by the buyers' share").toBe(false);
      expect(await full(w.contacts.P), "who owns now counts as an owner").toBe(false);
      const other = (Object.keys(DAY.buyers) as Counted[]).find((k) => k !== kind)!;
      expect(await room(w, other), "the other kind has a share of its own").toBe(true);
    },
  );

  it("only turns of today, of buyers, that reached Zalo", async () => {
    const w = await make("luot_dem");
    const n = DAY.buyers["find-user"];
    await press(w, w.contacts.A, { n });
    await press(w, w.contacts.P, { n });
    await press(w, null, { n });
    await press(w, w.contacts.M, { n, ago: "1 day" });
    await press(w, w.contacts.M, { n, state: "not-done", why: "not-connected" });
    await press(w, w.contacts.M, { n: n - 1 });
    expect(await room(w, "find-user"), "a turn that is not a buyer's was counted").toBe(true);
    await press(w, w.contacts.M, { state: "not-done", why: "refused" });
    expect(await room(w, "find-user"), "Zalo refused: the turn is used").toBe(false);
  });

  it("a typed number looked up first and saved as a buyer afterwards counts", async () => {
    const w = await make("luot_luu_sau");
    await press(w, w.contacts.M, { n: DAY.buyers["find-user"] - 1 });
    const [typed] = await press(w, null);
    expect(await room(w, "find-user")).toBe(true);
    await w.db.owner.query("update messaging_tasks set contact_id = $2 where id = $1", [
      typed,
      w.contacts.N,
    ]);
    expect(await room(w, "find-user"), "a lookup saved as a buyer was not counted").toBe(false);
  });

  it("without the session of a person of that brokerage there is no answer", async () => {
    const w = await make("luot_khong_phien");
    const { M, A, P } = w.contacts;
    // One answer for whoever buys, owns, or does both: another word for one of them would name a buyer.
    const CALLS: [string, unknown[], string][] = [
      ["app.messaging_buyer_has_room($1, $2)", [w.A, "find-user"], ""],
      ...Object.entries({ M, A, P }).map(([name, id]): [string, unknown[], string] => [
        "app.messaging_buyer_full($1, $2, $3)",
        [w.A, id, "find-user"],
        name,
      ]),
    ];
    for (const [call, values, of] of CALLS) {
      expect(await ask(w, call, values), `${call} ${of}`).toBeNull();
      expect(
        await askAs(w, "Y", call, values, w.B),
        `${call} ${of}, from the other one`,
      ).toBeNull();
    }
  });
});

describe("dau doi tay", () => {
  /** The tasks that still wait and carry no mark: those the service would do. */
  const free = async (w: World) =>
    (
      await rows<{ id: string }>(
        w,
        `select t.id from messaging_tasks t join messaging_buyer_tasks b on b.task_id = t.id
          where t.state = 'waiting' and not b.handed_over`,
      )
    ).map((r) => r.id);
  /** A lookup of M, of N and of Q waits. N has no conversation, and nothing happens to N. */
  const waiting = async (suffix: string) => {
    const w = await make(`dau_${suffix}`);
    const of = async (name: "M" | "N" | "Q") =>
      (await press(w, w.contacts[name], { state: "waiting" }))[0]!;
    const tasks = { M: await of("M"), N: await of("N"), Q: await of("Q") };
    expect((await free(w)).sort()).toEqual(Object.values(tasks).sort());
    return { w, tasks };
  };

  it("M merged into Q: no lookup of either goes any more", async () => {
    const { w, tasks } = await waiting("gop_vao_q");
    await mergeContacts(w, w.contacts.M, w.contacts.Q);
    expect(await free(w), "a task outlived the merge").toEqual([tasks.N]);
  });

  it("Q merged into M, whom K still looks after: the same", async () => {
    const { w, tasks } = await waiting("gop_vao_m");
    await mergeContacts(w, w.contacts.Q, w.contacts.M);
    expect(await inCharge(w, "K", w.contacts.M)).toBe(true);
    expect(await free(w), "a task outlived the merge").toEqual([tasks.N]);
  });

  it("somebody without a conversation merged into M: the same", async () => {
    const { w, tasks } = await waiting("gop_khong_cuoc");
    await mergeContacts(w, w.contacts.N, w.contacts.M);
    expect(await free(w), "a task outlived the merge").toEqual([tasks.Q]);
  });

  it("M recorded as an owner by mistake and taken back: the lookup does not come back", async () => {
    const { w, tasks } = await waiting("chu_nham");
    await unit(w, "LA", w.contacts.M);
    const left = [tasks.N, tasks.Q].sort();
    expect((await free(w)).sort()).toEqual(left);
    await disown(w, w.contacts.M);
    expect(await inCharge(w, "K", w.contacts.M)).toBe(true);
    expect((await free(w)).sort(), "taking the owner back freed the task").toEqual(left);
    // K presses again, and that one goes.
    const [again] = await press(w, w.contacts.M, { state: "waiting" });
    expect((await free(w)).sort()).toEqual([...left, again].sort());
  });

  it("a unit recorded and taken back in one transaction marks it as well", async () => {
    const { w, tasks } = await waiting("mot_giao_dich");
    const listing = await unit(w, "LA", w.contacts.A);
    await w.db.owner.query("begin");
    await own(w, w.contacts.M, listing);
    await disown(w, w.contacts.M);
    await w.db.owner.query("commit");
    expect((await free(w)).sort()).toEqual([tasks.N, tasks.Q].sort());
  });

  it("a marked task that gets another contact keeps its mark", async () => {
    const { w, tasks } = await waiting("giu_dau");
    await unit(w, "LA", w.contacts.M);
    await w.db.owner.query("update messaging_tasks set contact_id = $2 where id = $1", [
      tasks.M,
      w.contacts.N,
    ]);
    expect(
      await rows(w, "select handed_over from messaging_buyer_tasks where task_id = $1", [tasks.M]),
      "the mark was written back",
    ).toEqual([{ handed_over: true }]);
  });

  it("a change of name, type or number marks nothing", async () => {
    const { w, tasks } = await waiting("doi_ten");
    await as(w, "TL", (c) =>
      c.query(
        "update contacts set full_name = '[Tên] mới', updated_by = $2, version = version + 1 where id = $1",
        [w.contacts.M, w.id.TL],
      ),
    );
    await retype(w, w.contacts.M, ["Buyer", "Tenant"]);
    expect((await free(w)).sort()).toEqual(Object.values(tasks).sort());
  });
});
