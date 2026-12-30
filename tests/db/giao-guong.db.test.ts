// Row ZL-3 (hop-thu-giao-va-quyen, E3): no brokerage condition of migrations 074 to 079 is there for nothing. Company B is a mirror of
// company A (giao-guong-world.ts); A is asked everything before the mirror is there and after, and then once more without each of the
// conditions, one at a time.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { dropWorld, type World } from "./bang-quyen-world";
import {
  conditions,
  fillMirror,
  listener,
  probesOf,
  twin,
  undone,
  undoneInside,
  without,
  writtenAgain,
  type Probe,
} from "./giao-guong-world";
import {
  age,
  ask,
  assign,
  changeContact,
  invite,
  lock,
  removeContact,
  saveAs,
  stranger,
} from "./giao-world";
import {
  ABLE,
  carryOut,
  contact,
  inbox,
  invite as askFriend,
  lookUp,
  mergeContacts,
  nobody,
  one,
  poll,
  rows,
  saw,
  send,
  talk,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const [N1, N2, N3, N4, N5, N6, N7, N8] = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `090000000${n}`) as [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];
let w: World;
let probes: Probe[];
let moved: string;
let owned: string;

/** Everything this row knows of, once: whatever is not in the scene cannot turn a measure red. */
async function scene() {
  const K = await invite(w, "K", "ListAgent");
  const { owner, listing, conversation } = await talk(w, "u1", N1);
  await w.db.owner.query("alter table listing_owners disable trigger user");
  await w.db.owner.query("update listing_owners set side = contact_id");
  await w.db.owner.query("alter table listing_owners enable trigger user");
  await assign(w, conversation, "X");
  // A second owner with a conversation that was given to somebody else; merging the first into this one brings the two together.
  const second = await talk(w, "u2", N2);
  await assign(w, second.conversation, K);
  // Merged once already, and found by the number that came with it.
  const from = await contact(w, [N3]);
  await mergeContacts(w, from, second.owner);
  // One who only buys, and one nobody found.
  const buyer = await contact(w, [N4]);
  await changeContact(w, buyer, "contact_types = array[$2]", "Buyer");
  const seller = await contact(w, [N5]);
  const free = await unit(w, "LA", seller);
  await poll(w, ABLE);
  const missed = await lookUp(w, "TL", N5, { contactId: seller });
  await carryOut(w, missed.taskId, nobody);
  // Strangers: one says the number of an owner, one was saved, one wrote long ago, one is found by a loose lookup.
  await poll(w, ABLE);
  const claims = await stranger(w, "u-claims");
  await ask(w, "TL", "select app.messaging_claim($1, $2)", [claims, N5]);
  const saved = await stranger(w, "u-saved");
  const savedAs = await contact(w, [N6]);
  await saveAs(w, saved, savedAs, N6);
  const old = await stranger(w, "u-old");
  const fresh = await stranger(w, "u-new");
  await poll(w, ABLE);
  const loose = await lookUp(w, "TL", N5);
  await carryOut(w, loose.taskId, saw("u-new", "none"));
  await poll(w, ABLE);
  const none = await lookUp(w, "TL", "0900000009");
  await carryOut(w, none.taskId, nobody);
  // Called and confirmed once.
  const third = await contact(w, [N7]);
  await unit(w, "X", third);
  await poll(w, ABLE);
  const found = await lookUp(w, "TL", N7, { contactId: third });
  await carryOut(w, found.taskId, nobody);
  const called = await stranger(w, "u-called");
  await ask(w, "TL", "select app.messaging_claim($1, $2)", [called, N7]);
  const { number } = (
    await ask<{ r: { number: string } }>(w, "TL", "select app.messaging_call_card($1) as r", [
      called,
    ])
  ).r;
  const told = await ask<{ r: unknown }>(
    w,
    "TL",
    "select app.messaging_confirm($1, $2, gen_random_uuid()) as r",
    [called, number],
  );
  expect(told.r).toEqual({ confirmed: true });
  // Somebody removed, with a conversation, and a unit without an owner.
  const gone = await talk(w, "u-gone", N8);
  await removeContact(w, gone.owner);
  // The number they say is somebody's here, and nobody's there.
  const moved = await contact(w, ["0900000010"]);
  const says = await stranger(w, "u-says");
  await ask(w, "TL", "select app.messaging_claim($1, $2)", [says, "0900000010"]);
  const L = await invite(w, "L", "ListAgent");
  await unit(w, L, owner);
  await assign(w, claims, L);
  await age(w, 60);
  await poll(w, ABLE);
  const asked = await askFriend(w, "TL", conversation);
  expect(asked).toEqual({ taskId: expect.any(String) });
  const waits = await lookUp(w, "TL", N1);
  // LA asked about the unit (row ZL-5).
  const about = await send(w, "LA", conversation, "x", { listingId: listing });
  expect(about.entryId).toBeDefined();
  // Locked here, with a unit and a conversation that were theirs, and with a message that still waits to be taken: only the service
  // asks about them now, and a member of B by the same name must not answer for them.
  expect((await send(w, L, conversation, "x")).entryId).toBeDefined();
  expect(await lock(w, L)).toBe("ok");
  // Two look at it now, one looked long ago; the old stranger's line is past its days.
  for (const who of ["TL", "LA", "X"] as const)
    await ask(w, who, "select app.messaging_here($1)", [conversation]);
  await w.db.owner.query(
    "update conversation_viewers set seen_at = now() - interval '5 minutes' where user_id = $1",
    [w.id.X],
  );
  await w.db.owner.query(
    "update conversation_entries set arrived_at = now() - interval '31 days' where conversation_id = $1",
    [old],
  );
  // A number of the second owner showed somebody of another contact: what the app said of them is kept at the owner.
  await w.db.owner.query(
    `insert into messaging_relations (company_id, contact_id, account, result, relation, found_at, looked_at, looked_by)
     values ($1, $2, 'tai-khoan-1', 'attached', 'none', now(), now(), $3)`,
    [w.A, second.owner, w.id.TL],
  );
  // An answer about a number nobody has any more, and a name Zalo gave: both are tidied away in time.
  await w.db.owner.query(
    "insert into number_lookups (company_id, number_id, account, first_at, last_at) values ($1, gen_random_uuid(), 'tai-khoan-1', now(), now())",
    [w.A],
  );
  await w.db.owner.query("update messaging_tasks set found_name = '[Tên]' where id = $1", [
    loose.taskId,
  ]);
  // K left and came back since: what was given to them before counts no more, the one unit they keep does.
  await unit(w, K, second.owner);
  await w.db.owner.query("update company_members set invited_at = now() where user_id = $1", [
    w.id[K],
  ]);
  await w.db.owner.query("update messaging_channels set asked_at = now() - interval '1 minute'");
  const numbers = await rows<{ id: string; phone: string; contact_id: string }>(
    w,
    "select id, phone, contact_id from contact_numbers where phone is not null order by phone, contact_id",
  );
  // The lookup LA pressed, by which the first owner was found.
  const own = await one<{ id: string }>(
    w,
    "select id from messaging_tasks where requested_by = $1 and state = 'done' and found",
    [w.id.LA],
  );
  const requests = await rows<{ kind: string; id: string }>(
    w,
    "select distinct on (kind) kind, request_id as id from conversation_entries where kind in ('assign', 'confirm') order by kind, seq",
  );
  const { request } = await one<{ request: string }>(
    w,
    "select request_id as request from messaging_tasks where id = $1",
    [waits.taskId],
  );
  const { press } = await one<{ press: string }>(
    w,
    "select request_id as press from messaging_tasks where id = $1",
    [about.taskId],
  );
  return {
    requests: { ...Object.fromEntries(requests.map((r) => [r.kind, r.id])), task: request },
    talks: {
      owned: conversation,
      second: second.conversation,
      claims,
      saved,
      old,
      fresh,
      called,
      says,
      gone: gone.conversation,
    },
    contacts: { owner, kept: second.owner, buyer, seller, savedAs, third, moved, gone: gone.owner },
    numbers: Object.fromEntries(
      numbers.filter((n) => [N5, N7].includes(n.phone)).map((n, i) => [`${n.phone}/${i}`, n.id]),
    ),
    tasks: {
      missed: missed.taskId,
      loose: loose.taskId,
      none: none.taskId,
      waits: waits.taskId,
      own: own.id,
    },
    listings: { listing, free },
    questions: { about: about.entryId! },
    presses: { about: press },
  };
}

beforeAll(async () => {
  w = await inbox("guong");
  const has = await scene();
  moved = has.contacts.moved;
  owned = has.talks.owned;
  probes = probesOf(w, has);
}, 60_000);
afterAll(() => dropWorld(w));

/**
 * Conditions that change nothing when they alone are taken out: the id beside them, unique in every brokerage, comes from a row that
 * was already found to be of this one. The text is that id as it stands beside the condition; a condition that moves is not here any
 * more, and has to be seen gone like the rest.
 */
const BESIDE_AN_ID: Record<string, string> = {
  "conversation_people #2": "c.id = coalesce(v.contact_id, v.saved_contact)",
  "conversations_of_removed_contacts #1": "c.id = coalesce(v.contact_id, v.saved_contact)",
  "conversation_units #1": "o.contact_id = v.contact_id",
  "conversation_units #2": "l.id = o.listing_id",
  "end_assignment_on_move #1": "c.id = old.contact_id",
  "keep_owner_side #1": "o.listing_id = new.listing_id",
  "mark_same_number_for_erase #2": "m.merged_into = chain.id",
  "mark_same_number_for_erase #5": "m.merged_into = chain.id",
  "mark_same_number_for_erase #7": "c.id = coalesce(v.contact_id, v.saved_contact)",
  "mark_same_number_for_erase #8": "v.earlier_contact_ids && v_chain",
  "mark_same_number_for_erase #9": "x.id = any (v_marked)",
  "messaging_ask_refusal #1": "o.listing_id = l.id",
  "messaging_assign #3": "e.id = v_talk.assignment",
  "messaging_calls #1":
    "e.owner_contact_id in (select s.side from app.messaging_sides(p_company, p_contact) s)",
  "messaging_claimed_is #1": "v.id = p_conversation",
  "messaging_confirm #4": "j.contact_id = v_call.contact_id",
  "messaging_follow_contact #2": "m.contact_id = new.id",
  "messaging_follow_contact #4": "v.contact_id = new.id",
  "messaging_follow_contact #6": "v.contact_id = new.id",
  "messaging_follow_contact #8": "v.saved_contact = new.id",
  "messaging_follow_contact #9": "v.contact_id = new.id",
  "messaging_follow_contact #11": "v.saved_contact = new.id",
  "messaging_follow_contact #12": "v.saved_contact = new.id",
  "messaging_follow_contact #13": "v.saved_contact = new.id",
  "messaging_follow_contact #15": "v.contact_id = new.id",
  "messaging_follow_contact #16": "t.contact_id = new.id",
  "messaging_follow_contact #17": "v.saved_contact = new.id",
  "messaging_follow_contact #18": "v.contact_id = new.id",
  "messaging_follow_contact #19": "v.contact_id = new.id",
  "messaging_follow_contact #20": "t.contact_id = new.id",
  "messaging_judge #1": "j.contact_id = about",
  "messaging_number_withheld #1": "o.contact_id = n.contact_id",
  "messaging_may_go_first #1": "o.contact_id = v.contact_id",
  "messaging_may_go_first #2": "l.id = o.listing_id",
  // The message of the task; that it stands in this very conversation is asked a few words further on.
  "messaging_may_go_first #5": "e.id = t.entry_id",
  // The conversation only names the contact here, and messaging_ask_refusal and messaging_refusal both ask for the brokerage again.
  "messaging_may_send #2": "v.id = p_conversation",
  "messaging_one_assignment #1": "v.contact_id = p_contact",
  "messaging_one_assignment #2": "e.id = v_last.assignment",
  "messaging_one_assignment #3": "v.contact_id = p_contact",
  "messaging_pointed #3": "c.id = app.messaging_kept(t.company_id, t.saved_contact)",
  "messaging_place_task #5": "e.conversation_id = v_talk.id",
  "messaging_proven_sides #1": "j.contact_id = v_here",
  "messaging_refusal #1": "v.id = p_conversation",
  "messaging_right_holds #2": "v.id = p_conversation",
  "messaging_right_holds #3": "l.id = o.listing_id",
  "messaging_kept #2": "c.id = up.merged_into",
  "messaging_sides #2": "c.merged_into = tree.id",
  "messaging_sides #3": "o.contact_id = tree.id",
  "messaging_sides #4": "l.id = o.listing_id",
  "messaging_who_may_read #1": "v.id = p_conversation",
  "messaging_state #2": "v.channel_id = v_channel.id",
  "write_assignment_ended #1": "e.id = old.assignment",
};
/** Those that stand in for each other, taken out together. */
const TOGETHER = [
  // A unit, its owner and the conversation have to be of one brokerage.
  ["messaging_in_charge #2", "messaging_in_charge #3", "messaging_in_charge #4"],
  // The contact that is erased, and the numbers read from it.
  ["mark_same_number_for_erase #1", "mark_same_number_for_erase #3"],
  // Whoever was removed with one of these numbers, looked for and then read.
  ["mark_same_number_for_erase #4", "mark_same_number_for_erase #6"],
];
/**
 * Seen by the case about whoever pressed, below: in the copy everybody of A is a member there too, so the questions of this case cannot
 * tell whose member they were found to be.
 */
const OF_WHO_PRESSED = ["messaging_may_go_first #3"];
/** The function that says who may write first, and those it asks since row ZL-8a. */
const ASKED_FOR_WHO_PRESSED = new Set([
  "messaging_may_go_first",
  "messaging_may_reach",
  "messaging_task_still_stands",
  "messaging_right_holds",
  "messaging_in_charge",
  "messaging_keeps_a_unit",
  "messaging_buyer_in_charge",
]);
/**
 * Conditions of a function that reads with the rights of whoever calls it: row security has left the other brokerage out of both
 * tables before they are asked. `heldBelow` holds that reason; what it comes to is measured in giao-doc-mot-lan.db.test.ts, by
 * somebody who keeps units in two brokerages.
 */
const HELD_BELOW: Record<string, string> = {
  "my_owner_contacts #1": "o.company_id = app.current_company_id()",
  "my_owner_contacts #2": "l.company_id = app.current_company_id()",
};
/** What is not as that reason says, in words. */
async function heldBelow(): Promise<string[]> {
  const [fn] = await rows<{ definer: boolean }>(
    w,
    "select prosecdef as definer from pg_proc where oid = 'app.my_owner_contacts'::regproc",
  );
  const tables = await rows<{ t: string; forced: boolean; own: boolean }>(
    w,
    `select c.relname as t, c.relrowsecurity and c.relforcerowsecurity as forced,
            exists (select from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname and p.cmd = 'SELECT'
                       and p.permissive = 'PERMISSIVE' and p.qual = '(company_id = app.current_company_id())') as own
       from pg_class c where c.oid in ('public.listing_owners'::regclass, 'public.listings'::regclass) order by 1`,
  );
  return [
    ...(fn!.definer ? ["my_owner_contacts reads with the rights of its owner"] : []),
    ...tables.filter((t) => !t.forced).map(({ t }) => `${t}: row security is not forced`),
    ...tables.filter((t) => !t.own).map(({ t }) => `${t}: no rule leaves the other brokerage out`),
  ];
}
/** The scene has nobody these decide about. Each is seen gone in a case of its own: "casts no doubt on whoever stands here". */
const SEEN_APART = ["messaging_unsure #1"];
/** Policies of tables the API role may not read at all: there is nobody to see them gone. */
const NOBODY_READS = ["contact_numbers", "conversation_viewers", "number_lookups"];

/** The migrations whose conditions are taken out here. */
const OF_THESE_ROWS = /^07[4-9]_/;

/** Later than A by half a minute; then earlier by a quarter of an hour, when what is tidied in time is due there and not here. */
const OFFSETS = [30, -900];

describe("san kia la mot ban y het", () => {
  it.each([
    [
      "alter function app.my_owner_contacts() security definer",
      "my_owner_contacts reads with the rights of its owner",
    ],
    ["alter table listings no force row level security", "listings: row security is not forced"],
    [
      "alter table listing_owners no force row level security",
      "listing_owners: row security is not forced",
    ],
    [
      "alter policy listings_read on listings using (true)",
      "listings: no rule leaves the other brokerage out",
    ],
    [
      "alter policy listing_owners_read on listing_owners using (true)",
      "listing_owners: no rule leaves the other brokerage out",
    ],
  ])("what stands under two conditions is seen gone: %s", async (sql, fault) => {
    await undone(w, async () => {
      await w.db.owner.query(sql);
      expect(await heldBelow()).toEqual([fault]);
    });
    expect(await heldBelow()).toEqual([]);
  });

  it("nothing of it is told to A or changed by A, and without any one condition something is", async () => {
    const all = await conditions(w, OF_THESE_ROWS);
    const names = all.map((c) => c.name);
    const again = writtenAgain(OF_THESE_ROWS);
    const here = (name: string) => !again.has(name.split(" ")[0]!);
    const together = TOGETHER.filter((some) => some.every(here));
    const known = [
      ...Object.keys(BESIDE_AN_ID).filter(here),
      ...together.flat(),
      ...OF_WHO_PRESSED.filter(here),
      ...Object.keys(HELD_BELOW).filter(here),
      ...SEEN_APART.filter(here),
      ...NOBODY_READS.map((t) => `${t}_read #1`),
    ];
    expect(
      known.filter((name) => !names.includes(name)),
      "no such condition",
    ).toEqual([]);
    expect(
      all
        .filter((c) => c.name in BESIDE_AN_ID && !c.near.includes(BESIDE_AN_ID[c.name]!))
        .map((c) => c.name),
      "not beside that id",
    ).toEqual([]);
    const readable = await rows<{ t: string }>(
      w,
      "select t from unnest($1::text[]) t where has_any_column_privilege('quy_hang_app', t, 'select, insert, update')",
      [NOBODY_READS],
    );
    expect(readable, "a policy nobody measures").toEqual([]);

    expect(
      all.filter((c) => c.name in HELD_BELOW).map((c) => [c.name, c.text]),
      "not the conditions row security stands under",
      // Written again by a later row: khach-hai-san.db.test.ts takes its conditions out one by one.
    ).toEqual(Object.entries(HELD_BELOW).filter(([name]) => here(name)));
    expect(await heldBelow(), "row security no longer answers before these").toEqual([]);

    const cuts = [
      ...all.filter((c) => !known.includes(c.name)).map((c) => ({ name: c.name, sql: without(c) })),
      ...together.map((some) => ({
        name: some.join(),
        sql: without(...all.filter((c) => some.includes(c.name))),
      })),
    ];
    await undone(w, async () => {
      const differ = await listener(w, probes);
      const seen = new Map<string, string>();
      for (const offset of OFFSETS)
        await undoneInside(w, async () => {
          await fillMirror(w, offset, moved);
          await differ.look();
          expect(
            await differ.all(),
            "one brokerage reads or changes something of the other",
          ).toEqual([]);
          for (const { name, sql } of cuts.filter((c) => !seen.has(c.name)))
            await undoneInside(w, async () => {
              await w.db.owner.query(sql);
              const probe = await differ.first();
              if (probe) seen.set(name, probe);
            });
        });
      expect(
        cuts.map((c) => c.name).filter((name) => !seen.has(name)),
        "brokerage condition nobody misses",
      ).toEqual([]);
    });
  }, 600_000);

  // No key ties the contact of a conversation to its brokerage: one of B that names a contact of A is what the condition is for.
  it("somebody at this very owner in the other brokerage casts no doubt on whoever stands here", async () => {
    await undone(w, async () => {
      await fillMirror(w, OFFSETS[0]!, moved);
      const { id: contact } = await one<{ id: string }>(
        w,
        "insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by) values ($1, '[Tên] Một mình', '{Seller}', '0900000098', '0900000098', $2) returning id",
        [w.A, w.id.LA],
      );
      /** In the channel of that conversation, on the account of A. */
      const stands = (beside: string, user: string) =>
        one<{ id: string }>(
          w,
          `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
           select b.company_id, b.channel_id, a.account, $3, $4 from conversations b, conversations a
            where b.id = $1 and a.id = $2 returning id`,
          [beside, owned, user, contact],
        );
      const { id } = await stands(owned, "mot-minh");
      const why = async () =>
        (await one<{ why: string }>(w, "select app.messaging_unsure($1) as why", [id])).why;
      expect(await why(), "nobody else stands at this owner").toBe("claimed-owner");
      await stands(twin(owned), "san-kia");
      expect(await why(), "somebody of B casts doubt here").toBe("claimed-owner");
      const all = await conditions(w, /^079_/);
      await w.db.owner.query(without(all.find((c) => c.name === SEEN_APART[0])!));
      expect(await why(), "nobody misses the brokerage").toBe("claimed-other-person");
    });
  });

  it("whoever pressed in the other brokerage is judged by what they are there, and by nothing they are here", async () => {
    await undone(w, async () => {
      await fillMirror(w, OFFSETS[0]!, moved);
      const { owner } = w.db;
      const ask = async (company: string | null) => {
        await owner.query(
          "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
          [company ? w.id.LA : "", company ?? ""],
        );
        // LA has a message waiting in this conversation of B, keeps the unit there, and has every role there.
        const { r } = await one<{ r: boolean }>(
          w,
          "select app.messaging_may_go_first($1, $2) as r",
          [twin(owned), w.id.LA],
        );
        return r;
      };
      const once = async (change: string) => {
        let told: boolean | undefined;
        await undoneInside(w, async () => {
          await owner.query("set local session_replication_role = replica");
          const { rowCount } = await owner.query(
            `${change} where company_id = $1 and user_id = $2`,
            [w.B, w.id.LA],
          );
          expect(rowCount, change).toBe(1);
          told = await ask(null);
        });
        return told;
      };
      // The other way round: L is locked at A and at work in B, and a message of theirs still waits here.
      const L = w.id["L" as "X"];
      const lockedHere = async () => {
        await owner.query(
          "select set_config('app.user_id', '', true), set_config('app.company_id', '', true)",
        );
        const { r } = await one<{ r: boolean }>(
          w,
          "select app.messaging_may_go_first($1, $2) as r",
          [owned, L],
        );
        return r;
      };
      const answers = async () => ({
        "in a session of A": await ask(w.A),
        "outside one": await ask(null),
        "outside one, a member of A alone": await once("delete from company_members"),
        "outside one, with no role there that writes to an owner": await once(
          "update company_members set roles = '{BuyerAgent}'",
        ),
        "in A, of somebody locked there": await lockedHere(),
      });
      const right = {
        "in a session of A": false,
        "outside one": true,
        "outside one, a member of A alone": false,
        "outside one, with no role there that writes to an owner": false,
        "in A, of somebody locked there": false,
      };
      // Without a message that waits the answer below would be no whatever the rule says.
      const waiting = await rows(
        w,
        "select 1 from messaging_tasks where requested_by = $1 and company_id = $2 and state = 'waiting'",
        [L, w.A],
      );
      expect(waiting, "no message of L waits in A").toHaveLength(1);
      expect(await answers(), "a right of one brokerage counts in the other").toEqual(right);
      // By what they compare and not by their number or their file: migration 084 writes the function anew, and asks part of it of the
      // functions named here, so the same comparison goes out of every one of them at once.
      const mine = (await conditions(w, /^\d{3}_/)).filter((c) =>
        ASKED_FOR_WHO_PRESSED.has(c.name.split(" ")[0]!),
      );
      for (const [what, compared] of [
        ["the membership of whoever presses", /^m\.company_id/],
        ["the brokerage of the session", /current_company_id\(\)$/],
      ] as const) {
        const those = mine.filter((c) => compared.test(c.text));
        expect(those, what).not.toEqual([]);
        await undoneInside(w, async () => {
          for (const body of new Set(those.map((c) => c.body)))
            await owner.query(without(...those.filter((c) => c.body === body)));
          // Migration 082 compares the brokerage of the session a second time, by the name of an argument.
          if (what === "the brokerage of the session") {
            const { body } = await one<{ body: string }>(
              w,
              "select pg_get_functiondef('app.messaging_may_reach(uuid, uuid, uuid)'::regprocedure) as body",
            );
            const second = "p_company = app.current_company_id()";
            expect(body).toContain(second);
            await owner.query(body.replace(second, "true"));
          }
          expect(await answers(), `nobody misses ${what}`).not.toEqual(right);
        });
      }
    });
  }, 60_000);
});
