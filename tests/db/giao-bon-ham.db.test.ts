// Row ZL-3 (hop-thu-giao-va-quyen, E3), migration 076: the four functions that read the contact book for the lock take the brokerage they
// are asked for, and answer nothing about a contact of another one. They ask nobody's session: the Zalo service has none.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { dropWorld, world, type World } from "./bang-quyen-world";
import { ownSide } from "./giao-goi-world";
import { asService, changeContact, without } from "./giao-world";
import {
  as,
  bring,
  carryOut,
  contact,
  inbox,
  lookUp,
  message,
  one,
  poll,
  rows,
  saw,
  talk,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const [HERS, FIRST] = ["0900000001", "0900000002"];
const EVERY = "{ListAgent,BuyerAgent,TeamLead,CompanyAdmin}";
let w: World;
/** Of brokerage B: an owner with a unit, and the contact that was merged into them. */
let owner: string;
let merged: string;

beforeAll(async () => {
  w = await inbox("bon_ham");
  owner = await contact(w, [HERS], "B");
  await unit(w, "Y", owner, "B");
  await ownSide(w);
  merged = await contact(w, [FIRST], "B");
  // One person works at both, and may do everything at both.
  await w.db.owner.query(
    `insert into company_members (company_id, user_id, name, roles) values ($1, $3, '[Tên]', $4), ($2, $3, '[Tên]', $4)
     on conflict (company_id, user_id) do update set roles = excluded.roles`,
    [w.A, w.B, w.id.X, EVERY],
  );
  await as(
    w,
    "X",
    (c) =>
      c.query(
        `update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3, version = version + 1
          where id = $1`,
        [merged, owner, w.id.X],
      ),
    "B",
  );
}, 60_000);
afterAll(() => dropWorld(w));

/** What each says of a contact, and the one condition that keeps it inside the brokerage it was asked for. */
const ASKED = [
  {
    signature: "app.messaging_kept(uuid, uuid, timestamptz)",
    sql: "select app.messaging_kept($1, $2) as said where app.messaging_kept($1, $2) is not null",
    of: () => merged,
    rule: "where c.id = p_contact and c.company_id = p_company",
    open: "where c.id = p_contact",
  },
  {
    signature: "app.messaging_sides(uuid, uuid, timestamptz)",
    sql: "select side as said from app.messaging_sides($1, $2)",
    of: () => owner,
    rule: "where c.id = p_contact and c.company_id = p_company",
    open: "where c.id = p_contact",
  },
  {
    signature: "app.messaging_numbers(uuid, uuid)",
    sql: "select id as said from app.messaging_numbers($1, $2)",
    of: () => owner,
    rule: "where n.contact_id = p_contact and n.company_id = p_company",
    open: "where n.contact_id = p_contact",
  },
  {
    signature: "app.contact_number_ids(uuid, uuid, text)",
    sql: `select x as said from app.contact_number_ids($1, $2, '${HERS}') x`,
    of: () => owner,
    rule: "where n.company_id = p_company and n.contact_id",
    open: "where n.contact_id",
  },
];

describe("a contact of brokerage B", () => {
  it.each(ASKED)(
    "$signature: nothing when asked for brokerage A, in nobody's session or in that of a person of both",
    async ({ sql, of }) => {
      for (const who of [null, "X"] as const) {
        const there = await asService(w, who, sql, [w.B, of()]);
        expect(there, "asked for its own brokerage it has to answer").not.toEqual([]);
        expect(
          await asService(w, who, sql, [w.A, of()]),
          "a contact of another brokerage was answered",
        ).toEqual([]);
      }
    },
  );

  it.each(ASKED)(
    "$signature: without its one condition it answers",
    async ({ signature, sql, of, rule, open }) => {
      const { d } = await one<{ d: string }>(
        w,
        "select pg_get_functiondef($1::regprocedure) as d",
        [signature],
      );
      try {
        await without(w, signature, rule, open);
        expect(await asService(w, null, sql, [w.A, of()])).not.toEqual([]);
      } finally {
        await w.db.owner.query(d);
      }
    },
  );
});

it("whose unit it surely is: said of the brokerage that was asked for only, to a person of both as to nobody", async () => {
  const sure =
    "select side, holds_own from app.messaging_sides($1, $2) order by joined_at nulls first";
  for (const who of [null, "X"] as const) {
    expect(await asService(w, who, sure, [w.B, owner])).toEqual([
      { side: owner, holds_own: true },
      { side: merged, holds_own: false },
    ]);
    expect(
      await asService(w, who, sure, [w.A, owner]),
      "a contact of another brokerage was answered",
    ).toEqual([]);
  }
});

it("messaging_sides was made again with one more column: whose it is and who may ask are those of 076", async () => {
  const before = await world("sides_076", undefined, 76);
  const facts = `select pg_get_userbyid(p.proowner) as owner, p.prosecdef as definer, p.provolatile as kind, p.proconfig as config,
                        p.proacl::text as acl, pg_get_function_identity_arguments(p.oid) as args,
                        (select array_agg(r.rolname::text order by r.rolname) from pg_roles r
                          where r.rolname = any (array['anon', 'authenticated', 'service_role', 'quy_hang_app', 'quy_hang_login', 'quy_hang_messaging'])
                            and has_function_privilege(r.oid, p.oid, 'execute')) as may_ask
                   from pg_proc p where p.oid = to_regprocedure('app.messaging_sides(uuid, uuid, timestamptz)')`;
  try {
    const was = await one<{ owner: string; may_ask: string[] }>(before, facts);
    expect(was).toMatchObject({
      owner: "quy_hang_identity",
      definer: true,
      may_ask: ["quy_hang_messaging"],
    });
    expect(await one(w, facts), "the function changed hands").toEqual(was);
  } finally {
    await dropWorld(before);
  }
});

it("whether somebody is not surely the owner: a question the doors ask among themselves, and no role may", async () => {
  expect(
    await one(
      w,
      `select pg_get_userbyid(p.proowner) as owner, p.prosecdef as definer, p.proacl is null as anybody,
              array(select r.rolname::text from pg_roles r
                     where not r.rolsuper and r.rolname <> 'quy_hang_messaging' and not pg_has_role(r.oid, 'quy_hang_messaging', 'member')
                       and has_function_privilege(r.oid, p.oid, 'execute')) as may_ask
         from pg_proc p where p.oid = 'app.messaging_not_surely_owner(public.conversations)'::regprocedure`,
    ),
  ).toEqual({ owner: "quy_hang_messaging", definer: false, anybody: false, may_ask: [] });
});

it("the service stores a message and is asked about the lock, in nobody's session: it knows whom it knows", async () => {
  const { conversation, owner: here } = await talk(w, "u1", "0900000005");
  const ground = () =>
    asService<{ g: string | null }>(w, null, "select app.messaging_ground($1) as g", [
      conversation,
    ]);
  expect(await ground(), "locked because nobody is signed in").toEqual([{ g: "lookup" }]);
  // Another one writes; then the number of the same owner is found to be theirs: the lock looks at both.
  await bring(w, await message(w, "u2", "Chào sàn"));
  await poll(w);
  await changeContact(w, here, "phones = $2", "0900000005, 0900000006");
  const { taskId } = await lookUp(w, "TL", "0900000006", { contactId: here });
  await carryOut(w, taskId, saw("u2", "none"));
  expect(
    await rows(
      w,
      "select count(*)::int as n from number_lookups where company_id = $1 and conversation_id is not null",
      [w.A],
    ),
    "the service lost what it found because nobody is signed in",
  ).toEqual([{ n: 2 }]);
});
