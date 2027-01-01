// Permission table in the database (row 9a, _acceptance/bang-quyen-theo-vai/evals.yaml E4, E6, E7, E10, E11, E13). Every
// call goes through the door under the API role. Each check returns its failures as pinned lines, so the same check
// runs on a clean scratch database (no failure) and on a broken one (the pinned line).
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { ACTIONS, PERMISSION_EXEMPT, type ActionSpec, type Role } from "@/generated/ontology";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import type { DbClient } from "@/modules/identity/with-company";

import {
  asPerson,
  doorScope,
  dropWorld,
  liveRows,
  ROLE_OF,
  world,
  type Person,
  type World,
} from "./bang-quyen-world";

const worlds: World[] = [];
async function make(suffix: string, breakFile?: string, upTo?: number): Promise<World> {
  const w = await world(suffix, breakFile, upTo);
  worlds.push(w);
  return w;
}
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const FOUR = ["LA", "BA", "TL", "CA"] as const;
type Seen = "company" | "own" | null;
// Written before the code (evals.yaml): 10 database doors × 4 roles, plus row 7d's 8 doors × 4 roles (five catalog
// tables read; company codes read, add, change) — 40 + 32; plus row 2c's 4 saved-view doors × 4 roles — 16; plus row
// 7e's company layer: five tables read and added (10 doors), changed by edit and retire on four tables and by retire
// and match on pending units (10 action doors) — 20 × 4 roles — 80; plus row 19's fee items: read by readFeeSchedule,
// added and changed by setFeeSchedule (3 action doors) × 4 roles — 12; plus row 10's listings: two tables read by
// viewListings and listings changed by updateListing (3 doors) × 4 roles — 12; plus row 11: the pending-unit links read
// by viewListings, three tables added to by createListing, the import table added to and the list agents of
// importListings, the import table read by viewImports and written by continueImport, and the import table and the
// listings of undoImport (10 doors) × 4 roles — 40; plus row 13's owners of a listing: listing_owners and contacts read
// and the reveal mark added by viewOwnerPhone, listing_owners and contacts added and the number looked up by
// addListingOwner, listing_owners changed by removeListingOwner (7 doors) × 4 roles — 28.
// Row 13a: «table contacts select» leaves viewOwnerPhone (−4); viewContacts reads eighteen columns, looks a number up and
// names the company's members (20 doors), createContact adds, updateContact changes, reveals and marks (3), removeContact
// and mergeContacts change (1 each) — 26 doors × 4 roles — +104.
// Row 19b: the fee schedule versions read by readFeeSchedule and added by setFeeSchedule (2 doors) × 4 roles — 8.
// Row 3c: the history read by viewListings and added to by updateListing and createListing (3 doors) × 4 roles — 12.
// row 16: + 4 share link doors (two tables read by listShareLinks, added to by createShareLink) × 4 roles — 16.
// Merge of 08/12 (supervisor's rule, ticket #233): the value on main (324, with row 19b) plus row 13a's +100 (−4 + 104)
// plus row 3c's +12, then row 16's +16.
// Row 14 (migration 031): one's own reveal marks of today, read by viewListings (1 door) × 4 roles — 4.
// Merge of 09/12 (main c0c2f394, row 19a): main's 460 plus row 14's +4.
// Row 14a (migration 034/035): owner_calls select under viewListings and insert under recordOwnerCall, 2 doors × 4 roles — 8.
// Row 14b (migration 037): owner_floor_prices select under viewOwnerPhone and insert under recordOwnerCall, 2 doors × 4
// roles — 8.
// Row 18a (migration 038): lock and unlock (lockMember, unlockMember) and the four handover functions (handOverMember,
// undoHandover), 6 doors × 4 roles — 24.
// Row 18b (migration 044): app.erase_contact under eraseContactPersonalData and app.remove_listing under removeListing,
// 2 doors × 4 roles — 8; (migration 045) app.removed_contact_for_phone × 4 roles — 4. Counted on the tree with #306
// and #315 merged: 504 + 12.
// Row 18e (migration 049): app.removed_contact_for_phone is gone (− 4); app.removed_contacts_for_phone and
// app.mark_same_number_for_erase under eraseContactPersonalData, 2 doors × 4 roles — 8; the erase mark column read by
// viewContacts, 1 door × 4 roles — 4: 516 − 4 + 8 + 4.
// Row 18c (migration 050): app.member_remove under removeMember, 1 door × 4 roles — 4.
// Row NT-K (migration 052): the company's count of AI calls, read, opened and raised under importListings, 3 doors × 4
// roles — 12.
// Row DT-5 (migration 061): the projects a company made, read under readCompanyLayer and added under
// assignPendingUnitProject, 2 doors × 4 roles — 8; (migration 063) the adding is three column doors instead of one
// table door, − 4 + 12.
// Row 18d (migration 054): app.claim_listing under claimListing and app.change_list_agent under changeListAgent, 2 doors
// × 4 roles — 8.
// Row DT-11: the source of each catalog project (migration 069), read under readCatalog, 1 door × 4 roles — 4; (migration
// 070) a company project joined and taken back under linkPendingSubdivision and unlinkPendingSubdivision, the three
// link columns and the units, 8 doors × 4 roles — 32.
// Row ZL-1 (migration 064): the messaging channel, 3 doors of viewMessagingChannel, 6 of connectMessagingChannel and 8 of
// disconnectMessagingChannel × 4 roles — 68.
// Row ZL-2 (migration 072): the inbox, 3 doors of viewConversations, 1 of sendMessage, 7 columns of addInternalNote, 1 of
// changeConversationStatus, 3 of findOwnerOnZalo and 1 more of viewOwnerPhone (how a lookup ended) × 4 roles — 64.
// Row ZL-3 (migration 074): the side a unit takes from the number of its owner (app.contact_number_side) under addListingOwner,
// 1 door × 4 roles — 4. The inbox gains cells, not doors.
// Migration 075: whom a conversation is given to, by whom, who has it open, and the names and units beside it,
// 5 doors × 4 roles — 20.
// Row ZL-5 (migration 078): what a press of send would be refused for right now, 1 door × 4 roles — 4.
// Row ZL-5 (migration 079): what became of a press of one's own whose answer was lost, function app.messaging_stored(uuid[]) of
// viewConversations × ListAgent (own), BuyerAgent (none), TeamLead (company), CompanyAdmin (company) — 4.
// Row ZL-3 (a file 077 of its own): whose a number is that a stranger gave, app.messaging_claimed_is, 1 door × 4 roles — 4.
const DB_CELLS = 1364; // row ZL-8: + 88 (sendListings 8 doors, listSentListings 14, × 4 roles); row ZL-8a over ZL-6: + 16 (from_seq and read_lines of a suggestion, and app.reply_all_owners for two actions, × 4 roles); row ZL-6: + 136 (the five owner_reply tables and the narrow question, 34 door declarations × 4 roles), + 4 (app.reply_names_to_hide: the ListAgent of a unit of that owner, for that one conversation; BuyerAgent, TeamLead and CompanyAdmin get no name); row ZL-8a: + 232 (its functions, its columns read one by one instead of whole tables, one action more, × 4 roles); row ZL-7: + 4 (app.photos_by_source × 4 roles), + 4 (app.photo_keys_of_removed_contact × 4 roles), + 52 (migration 081: 3 doors of viewConversations, 6 columns of attachUnitCard, 4 of addPhotoFromConversation × 4 roles); row ZL-3: + 4 + 20, + 16 (the four functions of migration 076 × 4 roles); row ZL-4: + 12 (messaging_relations, the names, and one more action at the door that places a task, × 4 roles), − 4 (seeing an owner's number no longer reads how a task ended); row ZL-2: + 64; row ZL-1: + 68; row DT-11: + 4, + 32; row NT-D: + 20 (company_work_areas, 5 action doors × 4 roles); row DT-5: + 8, − 4 + 12; row 18d: + 8 (2 functions × 4 roles); row 20a: + 4 (web_vital_samples insert); row 18c: + 4 (app.member_remove); row NT-K: + 12 (the AI call count, 3 doors × 4 roles); row NT-G: + 4 (assignPendingUnitProject updates company_pending_units), + 8 (an import and its batches do too); row 18e: − 4 (045) + 8 (2 functions × 4 roles) + 4 (erase_due_on column); row 18b: + 12; row 18a: + 24; row 9f: + 3 column doors of updateListing × 4 roles; row 12: + 1 (moved_at) × 4 roles; row 15: + 10 photo doors × 4 roles; row 19b: + 8; row 13a: + 100; row 3c: + 12; row 16: + 16; row 19a: + 8 (the admin log read and its names, 2 doors × 4 roles); row 14: + 4
// Row 15: for each person of A a listing they keep with one Public photo and its full bytes, and the same in B — loaded
// once per world by the owner. Only Public photos, so the read doors measure what viewListings reads.
interface PhotoRows {
  listing: Record<string, string>;
  photo: Record<string, string>;
}
const photosOf = new WeakMap<World, Promise<PhotoRows>>();
const PHOTO_COLUMNS =
  "company_id, listing_id, permission, mime_type, width, height, thumb_width, thumb_height, full_bytes, thumb_bytes, added_by";
function photoFixture(w: World): Promise<PhotoRows> {
  let p = photosOf.get(w);
  if (!p) {
    p = (async () => {
      const q = (sql: string, v: unknown[]) => w.db.owner.query(sql, v);
      const add = async (company: string, keeper: string) => {
        const listing = crypto.randomUUID();
        const photo = crypto.randomUUID();
        await q(
          `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
           values ($1, $2, 'Incomplete', $3, '[Tên]')`,
          [listing, company, keeper],
        );
        await q(
          `insert into listing_photos (id, ${PHOTO_COLUMNS})
           values ($1, $2, $3, 'Public', 'image/webp', 4, 3, 4, 3, 3, 3, $4)`,
          [photo, company, listing, keeper],
        );
        await q(
          "insert into photo_bytes (company_id, photo_id, variant, bytes) values ($1, $2, 'full', '\\x010203')",
          [company, photo],
        );
        return { listing, photo };
      };
      const listing: Record<string, string> = {};
      const photo: Record<string, string> = {};
      for (const who of ["LA", "BA", "TL", "CA", "X"] as const) {
        const r = await add(w.A, w.id[who]);
        listing[who] = r.listing;
        photo[who] = r.photo;
      }
      await add(w.B, w.id.Y);
      return { listing, photo };
    })();
    photosOf.set(w, p);
  }
  return p;
}
// Written before the code (evals.yaml): the exempt database doors.
const EXEMPT_DB = [
  "function app.current_company_id()",
  "function app.allowed(text)",
  "function app.login_request_code(text, text, integer, integer, integer)",
  "function app.login_verify_code(text, text, text, integer, integer)",
  "function app.session_read(text, integer, integer)",
  "function app.session_companies(text)",
  "function app.session_set_company(text, uuid)",
  "function app.session_end(text)",
  // Row 13: the «own» rule of the owner tables, run by their row rules as the caller (reads listings).
  "function app.listing_kept_by_me(uuid)",
  // Row ZL-8 (migration 086): whether they may read a listing, for the row rule of the units a buyer is sent.
  "function app.listing_read_by_me(uuid)",
  // Row ZL-2 (migration 072): the «own» rule of the conversations, run by their row rules as the caller.
  "function app.my_owner_contacts()",
  // Row ZL-3 (migration 074): the conversations the person of the session is in charge of, for the same row rules.
  "function app.my_conversations()",
  // And those of removed contacts, which the same row rules close to every role.
  "function app.conversations_of_removed_contacts()",
  // Row ZL-8a (migrations 082 and 083): the buyers the person of the session looks after, and which side of which conversation,
  // for the same row rules.
  "function app.my_buyer_contacts()",
  "function app.my_conversation_sides()",
  // Row ZL-1 (migration 064, decision 0093): the two functions of the messaging service, which is no person and no company.
  "function app.messaging_service_report(text, jsonb)",
  "function app.messaging_service_work(text, jsonb)",
  // Row ZL-4 (migration 073): the calendar days of Viet Nam since a moment, of no table and no session.
  "function app.messaging_days_since(timestamp with time zone)",
  // Row NT-D (migration 067): which units are on offer, asked before a match, as the caller (reads the listing links).
  "function app.catalog_units_on_offer(text[])",
  "function app.pending_units_on_offer(uuid[])",
  // Row DT-11 (migration 070): which units a link taken back leaves, as the caller (reads the listing links).
  "function app.pending_units_moved(uuid[])",
  // Row ZL-7 (migration 081): what a unit was at the press and why its card cannot go, as the caller.
  "function app.unit_card_listing_mark(text, bigint, text, text, text, numeric, text, integer, text, text, text)",
  "function app.unit_card_mark(uuid, uuid)",
  "function app.unit_card_listing_refusal(uuid, uuid, uuid, uuid, text)",
  "function app.unit_card_refusal(uuid, uuid, uuid, uuid, text)",
];

const code = (err: unknown) => (err as { code?: string }).code;

// Row 7d: the shared catalog and one company code in A and one in B, loaded once per world by the owner.
const catalogs = new WeakMap<World, Promise<{ unit: string; codeA: string }>>();
function catalogFixture(w: World): Promise<{ unit: string; codeA: string }> {
  let p = catalogs.get(w);
  if (!p) {
    p = (async () => {
      const c = sampleCatalog();
      for (const s of catalogLoadStatements(c)) await w.db.owner.query(s.text, s.values);
      // Row DT-11: where one of its projects comes from.
      await w.db.owner.query(
        `insert into catalog_project_sources (source, source_id, subdivision_key, name)
         select 'vnre', 'mau-1', slug, name from catalog_nodes where node_type = 'project' order by slug limit 1`,
      );
      const unit = c.units[0]!.unitKey;
      const add = (company: string) =>
        w.db.owner.query(
          "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', 'SA5-12.08') returning id",
          [company, unit],
        );
      const codeA = ((await add(w.A)).rows[0] as { id: string }).id;
      await add(w.B);
      return { unit, codeA };
    })();
    catalogs.set(w, p);
  }
  return p;
}

// Row 10: one listing of A and one of B, each on its own unit, loaded once per world by the owner.
const listingsOf = new WeakMap<World, Promise<string>>();
function listingFixture(w: World): Promise<string> {
  let p = listingsOf.get(w);
  if (!p) {
    p = (async () => {
      await catalogFixture(w);
      const units = sampleCatalog().units;
      const add = async (company: string, upi: string) => {
        const id = crypto.randomUUID();
        await w.db.owner.query(
          "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Incomplete', 3000000000)",
          [id, company],
        );
        await w.db.owner.query(
          "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
          [id, company, upi],
        );
        return id;
      };
      const idOfA = await add(w.A, units[0]!.upi);
      await add(w.B, units[1]!.upi);
      return idOfA;
    })();
    listingsOf.set(w, p);
  }
  return p;
}

// Row 3c: one event on A's listing and one on B's, loaded once per world by the owner.
const eventsOf = new WeakMap<World, Promise<string>>();
function eventFixture(w: World): Promise<string> {
  let p = eventsOf.get(w);
  if (!p) {
    p = (async () => {
      const idOfA = await listingFixture(w);
      await w.db.owner.query(
        `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles)
         select company_id, id, 'Created', $1::uuid, '{ListAgent}'::text[] from listings where id = $2
         union all
         (select company_id, id, 'Created', $1::uuid, '{ListAgent}'::text[] from listings where company_id = $3 limit 1)`,
        [w.id.LA, idOfA, w.B],
      );
      return idOfA;
    })();
    eventsOf.set(w, p);
  }
  return p;
}

// Row 14a: one owner call on the listing of A and one on a listing of B, loaded once per world by the owner.
const callsOf = new WeakMap<World, Promise<string>>();
function callFixture(w: World): Promise<string> {
  let p = callsOf.get(w);
  if (!p) {
    p = (async () => {
      const idOfA = await listingFixture(w);
      await w.db.owner.query(
        `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
         select company_id, id, 'NoAnswer', $1::uuid, '{ListAgent}'::text[] from listings where id = $2
         union all
         (select company_id, id, 'NoAnswer', $1::uuid, '{ListAgent}'::text[] from listings where company_id = $3 limit 1)`,
        [w.id.LA, idOfA, w.B],
      );
      return idOfA;
    })();
    callsOf.set(w, p);
  }
  return p;
}

// Row 11: for each person of A, an import they made for themselves and the listing it created (version 1, on no unit
// yet), one pending unit of A, and one listing on a pending unit in A and in B — loaded once per world by the owner.
interface ImportRows {
  run: Record<string, string>;
  listing: Record<string, string>;
  pendingA: string;
}
const importsOf = new WeakMap<World, Promise<ImportRows>>();
function importFixture(w: World): Promise<ImportRows> {
  let p = importsOf.get(w);
  if (!p) {
    p = (async () => {
      const q = (sql: string, v: unknown[]) => w.db.owner.query(sql, v);
      const newRun = async (company: string, by: string) => {
        const id = crypto.randomUUID();
        await q(
          `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count)
           values ($1, $2, $3, $3, 'bang.xlsx', '{ma can}', 1)`,
          [id, company, by],
        );
        return id;
      };
      const newListing = async (company: string, keeper: string, run: string | null) => {
        const id = crypto.randomUUID();
        await q(
          `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name,
                                 import_run_id)
           values ($1, $2, 'Incomplete', 3000000000, $3, '[Tên]', $4)`,
          [id, company, keeper, run],
        );
        return id;
      };
      const newPending = async (company: string) =>
        (
          (
            await q(
              "insert into company_pending_units (company_id, raw_code) values ($1, 'ZZ-' || floor(random() * 1e6)::int) returning id::text",
              [company],
            )
          ).rows[0] as { id: string }
        ).id;
      const run: Record<string, string> = {};
      const listing: Record<string, string> = {};
      for (const who of ["LA", "BA", "TL", "CA", "X"] as const) {
        run[who] = await newRun(w.A, w.id[who]);
        listing[who] = await newListing(w.A, w.id[who], run[who]!);
      }
      await newRun(w.B, w.id.Y);
      const pendingA = await newPending(w.A);
      for (const company of [w.A, w.B]) {
        const on = await newListing(company, company === w.A ? w.id.LA : w.id.Y, null);
        await q(
          "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, false)",
          [on, company, await newPending(company)],
        );
      }
      return { run, listing, pendingA };
    })();
    importsOf.set(w, p);
  }
  return p;
}

// Row 13: for each person of A a listing they keep, each with one owner (its own contact, 0900 000 05x), and one
// contact of A linked to no listing — loaded once per world by the owner.
interface OwnerRows {
  listing: Record<string, string>;
  owner: Record<string, string>;
  contact: Record<string, string>;
  loose: string;
  /** Row 13a: one contact each person is in charge of, linked to no listing (0900 000 07x). */
  mine: Record<string, string>;
}
const ownersOf = new WeakMap<World, Promise<OwnerRows>>();
function ownerFixture(w: World): Promise<OwnerRows> {
  let p = ownersOf.get(w);
  if (!p) {
    p = (async () => {
      const q = (sql: string, v: unknown[]) => w.db.owner.query(sql, v);
      const rows: OwnerRows = {
        listing: {},
        owner: {},
        contact: {},
        loose: crypto.randomUUID(),
        mine: {},
      };
      const contact = async (id: string, phone: string) =>
        q(
          `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by)
           values ($1, $2, '[Tên] Chủ', '{Seller}', $3, $3, $4)`,
          [id, w.A, phone, w.id.LA],
        );
      let i = 0;
      for (const who of ["LA", "BA", "TL", "CA", "X"] as const) {
        i += 1;
        const listing = crypto.randomUUID();
        await q(
          `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
           values ($1, $2, 'Incomplete', 3000000000, $3, '[Tên]')`,
          [listing, w.A, w.id[who]],
        );
        const c = crypto.randomUUID();
        await contact(c, `090000005${i}`);
        const o = crypto.randomUUID();
        await q(
          `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
           values ($1, $2, $3, $4, 'Seller', $5)`,
          [o, w.A, c, listing, w.id[who]],
        );
        rows.listing[who] = listing;
        rows.owner[who] = o;
        rows.contact[who] = c;
      }
      await contact(rows.loose, "0900000059");
      let k = 0;
      for (const who of ["LA", "BA", "TL", "CA", "X"] as const) {
        k += 1;
        const id = crypto.randomUUID();
        await q(
          `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by)
           values ($1, $2, '[Tên] Khách', '{Buyer}', $3, $3, $4)`,
          [id, w.A, `090000007${k}`, w.id[who]],
        );
        rows.mine[who] = id;
      }
      return rows;
    })();
    ownersOf.set(w, p);
  }
  return p;
}

// Row 14: a reveal mark of today in A for every person, on LA's listing of the owner fixture — loaded once per world.
const marksOf = new WeakMap<World, Promise<string>>();
function revealMarks(w: World): Promise<string> {
  let p = marksOf.get(w);
  if (!p) {
    p = (async () => {
      const f = await ownerFixture(w);
      const listing = f.listing["LA"]!;
      for (const who of ["LA", "BA", "TL", "CA", "X", "Y"] as const)
        await w.db.owner.query(
          `insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values ($1, $2, $3, $4)`,
          [w.A, listing, f.contact["LA"], w.id[who]],
        );
      return listing;
    })();
    marksOf.set(w, p);
  }
  return p;
}

// Row 14b: on the listing each person of A keeps, one owner call and one floor named in it, loaded once per world by the
// owner. Read like the owners of the listing (viewOwnerPhone), added like the call (recordOwnerCall).
interface FloorRows {
  call: Record<string, string>;
  floor: Record<string, string>;
}
const floorsOf = new WeakMap<World, Promise<FloorRows>>();
function floorFixture(w: World): Promise<FloorRows> {
  let p = floorsOf.get(w);
  if (!p) {
    p = (async () => {
      const { listing } = await ownerFixture(w);
      const rows: FloorRows = { call: {}, floor: {} };
      for (const [who, id] of Object.entries(listing)) {
        const call = (
          await w.db.owner.query<{ id: string }>(
            `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
             values ($1, $2, 'PriceKept', $3, '{ListAgent}') returning id`,
            [w.A, id, w.id[who as Person]],
          )
        ).rows[0]!.id;
        rows.call[who] = call;
        rows.floor[who] = (
          await w.db.owner.query<{ id: string }>(
            `insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by)
             values ($1, $2, $3, 2600000000, '2026-12-12', $4) returning id`,
            [w.A, id, call, w.id[who as Person]],
          )
        ).rows[0]!.id;
      }
      return rows;
    })();
    floorsOf.set(w, p);
  }
  return p;
}

/** Reads the floors as `who`: own when only the floor of one's own listing shows, company when everyone's do. */
async function floorRead(w: World, who: Person): Promise<Seen> {
  const { floor } = await floorFixture(w);
  return asPerson(w, who, w.A, async (c) => {
    const { rows } = await c.query("select id from owner_floor_prices");
    const ids = new Set((rows as { id: string }[]).map((r) => r.id));
    const all = Object.values(floor);
    if (ids.size === 0) return null;
    if (all.every((id) => ids.has(id)) && ids.size === all.length) return "company" as Seen;
    if (ids.size === 1 && ids.has(floor[who]!)) return "own" as Seen;
    return `?${ids.size}` as Seen;
  });
}

/** Reads one owner table as `who`: own when only the rows of one's own listing show, company when everyone's do. */
async function ownerRead(
  w: World,
  who: Person,
  table: "listing_owners" | "contacts",
): Promise<Seen> {
  const f = await ownerFixture(w);
  const key = table === "contacts" ? f.contact : f.owner;
  return asPerson(w, who, w.A, async (c) => {
    const { rows } = await c.query(`select id from ${table}`);
    const ids = new Set((rows as { id: string }[]).map((r) => r.id));
    const all = Object.values(key);
    if (ids.size === 0) return null;
    if (all.every((id) => ids.has(id)) && ids.size === all.length) return "company" as Seen;
    if (ids.size === 1 && ids.has(key[who]!)) return "own" as Seen;
    return `?${ids.size}` as Seen;
  });
}

/** Row 13a: one readable column of contacts as `who`: company when every contact of A shows, null when none does. */
async function contactColumnRead(w: World, who: Person, column: string): Promise<Seen> {
  const f = await ownerFixture(w);
  const all = Object.keys(f.contact).length + 1 + Object.keys(f.mine).length;
  return asPerson(w, who, w.A, async (c) => {
    try {
      const { rows } = await c.query(`select ${column} from contacts`);
      return (
        rows.length === all ? "company" : rows.length === 0 ? null : `?${rows.length}`
      ) as Seen;
    } catch (err) {
      if (code(err) === "42501") return null;
      throw err;
    }
  });
}

/**
 * A door that names no listing (a contact added, a number looked up): the same for own and company scope by design
 * (Hỏi-3 of row 13), so measured as allowed or refused; allowed reads as the cell the role holds, and an allowed role
 * without a cell shows as «?allowed».
 */
async function ownerFree(
  w: World,
  who: Person,
  door: string,
  run: (c: DbClient) => Promise<unknown>,
): Promise<Seen> {
  await ownerFixture(w);
  const role: Role = who === "X" ? "ListAgent" : ROLE_OF[who as keyof typeof ROLE_OF];
  return asPerson(w, who, w.A, async (c) => {
    try {
      await run(c);
      return (doorScope(ACTIONS, door, role, "db") ?? "?allowed") as Seen;
    } catch (err) {
      if (code(err) === "42501") return null;
      throw err;
    }
  });
}

/** One write through a column door: one row changed is company, none (or a refused check) is null. */
async function columnWrite(c: DbClient, sql: string, values: unknown[]): Promise<Seen> {
  try {
    const r = await c.query(sql, values);
    return (r.rowCount === 1 ? "company" : r.rowCount === 0 ? null : `?${r.rowCount}`) as Seen;
  } catch (err) {
    if (code(err) === "42501") return null;
    throw err;
  }
}

/** A write tried for oneself and for someone else of A: own when only one's own goes through, company when both do. */
async function ownOrCompany(
  w: World,
  who: Person,
  write: (c: DbClient, target: Person) => Promise<number>,
): Promise<Seen> {
  const tryOne = (target: Person) =>
    asPerson(w, who, w.A, async (c) => {
      try {
        return await write(c, target);
      } catch (err) {
        if (code(err) === "42501") return 0;
        throw err;
      }
    });
  const own = await tryOne(who);
  const other = await tryOne(otherOf(who));
  return (own === 1 ? (other === 1 ? "company" : "own") : other === 1 ? "?" : null) as Seen;
}

// Row 7e: one row of A and one of B in each table of the company layer, loaded once per world by the owner.
const LAYER_ROWS: Record<string, { insert: string; update: string }> = {
  company_labels: {
    insert:
      "insert into company_labels (company_id, concept, label) values ($1, 'Unit' || floor(random() * 1e6)::int, 'Căn hộ') returning id::text",
    update: "update company_labels set label = 'Lô' where id::text = $1",
  },
  company_fields: {
    insert:
      "insert into company_fields (company_id, code, name, kind, position) values ($1, 'ghi_chu_' || floor(random() * 1e6)::int, 'Ghi chú ' || floor(random() * 1e6)::int, 'text', 9) returning code",
    update: "update company_fields set name = 'Đổi tên' where code = $1",
  },
  company_value_aliases: {
    insert:
      "insert into company_value_aliases (company_id, field, raw, raw_fold, value) values ($1, 'standardStatus', 'còn ' || floor(random() * 1e6)::int, 'con ' || floor(random() * 1e6)::int, 'Active') returning id::text",
    update: "update company_value_aliases set value = 'Hold' where id::text = $1",
  },
  company_pending_units: {
    insert:
      "insert into company_pending_units (company_id, raw_code) values ($1, 'SA5-' || floor(random() * 1e6)::int) returning id::text",
    update: "update company_pending_units set retired_at = now() where id::text = $1",
  },
  // Row DT-5; row DT-11: the API role changes the three link columns, one update for the three.
  company_pending_subdivisions: {
    insert:
      "with t as (select floor(random() * 1e6)::int::text as n) insert into company_pending_subdivisions (company_id, name, name_key) select $1::uuid, '[Khu ' || n || ']', '[khu ' || n || ']' from t returning id::text",
    update:
      "update company_pending_subdivisions set subdivision_key = null, matched_at = null, unlinked_at = now() where id::text = $1",
  },
  company_import_templates: {
    insert:
      "insert into company_import_templates (company_id, name, signature, columns) values ($1, 'Mẫu', array['ma can ' || floor(random() * 1e6)::int], '[{\"target\":\"Listing.unitNumber\"}]') returning id::text",
    update: "update company_import_templates set name = 'Mẫu mới' where id::text = $1",
  },
  // Row 19: one added fee item of A and one of B.
  company_fee_items: {
    insert:
      "insert into company_fee_items (company_id, code, kind, name, rate_bp, included, position, changed_by, changed_by_name) values ($1, 'k' || floor(random() * 1e6)::int, 'Own', 'Phí ' || floor(random() * 1e6)::int, 10, true, 1, '00000000-0000-4000-8000-0000000000ff', '[Tên]') returning id::text",
    update: "update company_fee_items set rate_bp = 20 where id::text = $1",
  },
  // Row 19b: one fee schedule version of A and one of B (the trigger stamps valid_from). The table has no update
  // door: the app role may only read and add, so the update below is never measured.
  company_fee_schedule_versions: {
    insert:
      'insert into company_fee_schedule_versions (company_id, items, changed_by, changed_by_name) values ($1, \'[{"code":"brokerage","rateBp":100,"included":true}]\'::jsonb, \'00000000-0000-4000-8000-0000000000ff\', \'[Tên]\') returning id::text',
    update: "update company_fee_schedule_versions set items = items where id::text = $1",
  },
};
// Row ZL-1: a connected channel of A and one of B, each with a scan nobody has watched for 20 seconds, loaded once per
// world by the owner. The value is A's channel.
const channelsOf = new WeakMap<World, Promise<string>>();
function channelFixture(w: World): Promise<string> {
  let p = channelsOf.get(w);
  if (!p) {
    p = (async () => {
      const add = async (company: string, admin: string) => {
        const { rows } = await w.db.owner.query<{ id: string }>(
          `insert into messaging_channels (company_id, state, account_name, connected_by, connected_at)
           values ($1, 'connected', '[Tên]', $2, now()) returning id`,
          [company, admin],
        );
        await w.db.owner.query(
          `insert into messaging_channel_codes (company_id, channel_id, requested_by, watched_at)
           values ($1, $2, $3, now() - interval '20 seconds')`,
          [company, rows[0]!.id, admin],
        );
        return rows[0]!.id;
      };
      const ofA = await add(w.A, w.id.CA);
      await add(w.B, w.id.Y);
      return ofA;
    })();
    channelsOf.set(w, p);
  }
  return p;
}

/** One statement on the messaging channel as one person of A; its columns go together, so one door stands for them all. */
async function channelDoor(w: World, who: Person, door: string): Promise<Seen> {
  const channel = await channelFixture(w);
  const [, table, cmd] = door.split(" ");
  const statement = door.startsWith("function")
    ? "clean"
    : `${table === "messaging_channels" ? "channel" : "code"} ${cmd!}`;
  const me = w.id[who];
  const run: Record<string, [string, unknown[]]> = {
    "channel select": ["select company_id from messaging_channels", []],
    "code select": ["select company_id from messaging_channel_codes", []],
    "channel insert": [
      "insert into messaging_channels (company_id) values ($1) on conflict (company_id) do nothing",
      [w.A],
    ],
    "channel update": [
      `update messaging_channels set state = 'disconnected', state_at = now(), expired_reason = null,
              account_name = null, disconnected_by = $1, disconnected_at = now()`,
      [me],
    ],
    "code insert": [
      `insert into messaging_channel_codes (company_id, channel_id, requested_by) values ($1, $2, $3)
       on conflict (channel_id) do update set step = 'asking', requested_by = excluded.requested_by`,
      [w.A, channel, me],
    ],
    "code update": ["update messaging_channel_codes set watched_at = now()", []],
    clean: ["select app.messaging_clean_codes() as n", []],
  };
  const [sql, values] = run[statement]!;
  return asPerson(w, who, w.A, async (c) => {
    try {
      const r = await c.query(sql, values);
      // A second company's row in the count, or in the rows, is a leak.
      const n =
        statement === "clean"
          ? (r.rows[0] as { n: number }).n
          : statement === "channel insert"
            ? 1
            : (r.rowCount ?? 0);
      return (n === 1 ? "company" : n === 0 ? null : `?${n}`) as Seen;
    } catch (err) {
      if (code(err) === "42501") return null;
      throw err;
    }
  });
}

// Row ZL-2: the owner each person of A keeps a unit of has written once, and one lookup of their number has ended: placed by
// that list agent, or, for the owners of people who place none, by Y, who is nobody in A. Loaded once per world by the owner of the tables.
interface InboxRows {
  contact: Record<string, string>;
  conversation: Record<string, string>;
  phone: Record<string, string>;
  /** The line they wrote. */
  entry: Record<string, string>;
  lookup: Record<string, string>;
  /** «who target»: a lookup that person asked for that owner, whatever their role, so that only the right decides. */
  asked: Record<string, string>;
  /** Row ZL-7: the key of a photo of that owner nobody added to a unit yet, and its line. */
  fresh: Record<string, { id: string; key: string }>;
  /** How many lines each conversation was given, counted as they were written here. */
  lines: Record<string, number>;
}
const inboxOf = new WeakMap<World, Promise<InboxRows>>();
function inboxFixture(w: World): Promise<InboxRows> {
  let p = inboxOf.get(w);
  if (!p) {
    p = (async () => {
      const channel = await channelFixture(w);
      const { listing, ...owners } = await ownerFixture(w);
      // Row ZL-8a: a buyer's agent reads the conversation of a buyer they look after, and never one of an owner.
      const contact: Record<string, string> = { ...owners.contact, BA: owners.mine.BA! };
      const q = async (sql: string, v: unknown[]) =>
        (await w.db.owner.query<{ id: string }>(sql, v)).rows[0]!.id;
      await w.db.owner.query(
        `update messaging_channels set account = 'x', account_generation = generation, account_since = now(),
                can = '{send-text,find-user,read-profile,ask-friend}', service_seen_at = now() where id = $1`,
        [channel],
      );
      const rows: InboxRows = {
        contact,
        conversation: {},
        entry: {},
        phone: {},
        lookup: {},
        asked: {},
        fresh: {},
        lines: {},
      };
      for (const [who, id] of Object.entries(contact)) {
        let lines = 0;
        const conversation = await q(
          `insert into conversations (company_id, channel_id, account, zalo_user, contact_id, last_in_seq, started_at, claimed_phone)
           select $1, $2, 'x', $3, c.id, 1, now() - interval '1 day', c.phones from contacts c where c.id = $4 returning id`,
          [w.A, channel, `u-${who}`, id],
        );
        rows.entry[who] = await q(
          `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
           values ($1, $2, 'in', 'Chào', $3) returning id`,
          [w.A, conversation, `m-${who}`],
        );
        lines += 1;
        rows.conversation[who] = conversation;
        rows.phone[who] = (
          await w.db.owner.query<{ phones: string }>("select phones from contacts where id = $1", [
            id,
          ])
        ).rows[0]!.phones;
        // Row ZL-7: two photos of theirs, one of them in the unit already, and a message that carried the unit.
        const photo = async (name: string) => {
          const key = crypto.randomUUID();
          const line = await q(
            `insert into conversation_entries (company_id, conversation_id, kind, body, message_ref, picture_small, picture_large, photo_key)
             values ($1, $2, 'in', 'photo', $3, 'https://example.zdn.vn/s', 'https://example.zdn.vn/l', $4) returning id`,
            [w.A, conversation, `${name}-${who}`, key],
          );
          lines += 1;
          return { id: line, key };
        };
        const added = await photo("p1");
        rows.fresh[who] = await photo("p2");
        const inUnit = await q(
          `insert into listing_photos (${PHOTO_COLUMNS}, source_key)
           values ($1, $2, 'Private', 'image/webp', 4, 3, 4, 3, 3, 3, $3, $4) returning id`,
          [w.A, listing[who], w.id[who as Person], added.key],
        );
        await w.db.owner.query(
          "insert into conversation_photos (company_id, entry_id, photo_id, added_by) values ($1, $2, $3, $4)",
          [w.A, added.id, inUnit, w.id[who as Person]],
        );
        const out = await q(
          `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, delivery,
                                             request_id, wrote_at, arrived_at)
           values ($1, $2, 'out', $3, '[Tên]', 'Chào', 'delivered', gen_random_uuid(), now() - interval '1 day',
                   now() - interval '1 day') returning id`,
          [w.A, conversation, w.id.LA],
        );
        lines += 1;
        rows.lines[conversation] = lines;
        await w.db.owner.query(
          `insert into conversation_cards (company_id, entry_id, listing_id, text, mark, for_buyer)
           values ($1, $2, $3, 'Căn hộ', repeat('0', 64), $4)`,
          [w.A, out, listing[who], who === "BA"],
        );
        // Row ZL-3: their number came to them, which opens the conversation; it is younger than their words, so a reminder stands.
        await w.db.owner.query(
          `insert into number_lookups (company_id, number_id, account, conversation_id)
           select company_id, id, 'x', $1 from contact_numbers where contact_id = $2`,
          [conversation, id],
        );
        // Row ZL-4: what a lookup said of them.
        await w.db.owner.query(
          `insert into messaging_relations (company_id, conversation_id, relation, found_at, looked_at, looked_by)
           values ($1, $2, 'none', now(), now(), $3)`,
          [w.A, conversation, w.id.LA],
        );
        const askedBy = (user: string) =>
          q(
            `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id,
                                          phone, zalo_user, state, ended_at, found, relation, run, granted_at)
             select $1, $2, 'x', 'find-user', $3, gen_random_uuid(), c.id, c.phones, $4, 'done', now(), true, 'none',
                    gen_random_uuid(), now() from contacts c where c.id = $5 returning id`,
            [w.A, channel, user, `u-${who}`, id],
          );
        rows.lookup[who] = await askedBy(
          ["LA", "X", "BA"].includes(who) ? w.id[who as Person] : w.id.Y,
        );
        for (const asker of ["LA", "BA", "TL", "CA", "X"] as const)
          rows.asked[`${asker} ${who}`] = await askedBy(w.id[asker]);
      }
      return rows;
    })();
    inboxOf.set(w, p);
  }
  return p;
}

/**
 * Rows ZL-2, ZL-3, ZL-4 and ZL-8a (migrations 072 to 084): every door of the actions of the inbox. `inboxDoor` measures them; the
 * list of who may be given a conversation is of no conversation and stays with the doors of no owner.
 */
const INBOX_ACTIONS = [
  ...[
    "viewConversations",
    "sendMessage",
    "addInternalNote",
    "changeConversationStatus",
    "setEntrySide",
  ],
  ...[
    "findOwnerOnZalo",
    "sendFriendInvitation",
    "assignConversation",
    "saveSenderAsContact",
    "unlockConversation",
  ],
  // Rows ZL-7 and ZL-8 (migrations 081, 086).
  ...["attachUnitCard", "addPhotoFromConversation", "sendListings", "listSentListings"],
];
const INBOX_DOORS = new Set(
  ACTIONS.filter((a) => INBOX_ACTIONS.includes(a.name))
    .flatMap((a) => a.doors.db)
    .filter((door) => door !== "function app.conversation_assignees()")
    // What was read from an owner's reply has rows of its own to be measured by (row ZL-6, replyDoor).
    .filter((door) => !door.startsWith("table owner_reply_")),
);

/**
 * Row ZL-8: the units a buyer is sent, by the one buyer of the five, who is BA's. A unit is attached in the transaction that writes its
 * message, so the message is pressed first; whoever may not send it attaches nothing. Whose buyer they are, among several, is measured in
 * gui-can-zalo-luu.db.test.ts and gui-can-zalo-da-gui.db.test.ts.
 */
async function buyerCardDoor(w: World, who: Person, door: string, f: InboxRows): Promise<Seen> {
  const role: Role = who === "X" ? "ListAgent" : ROLE_OF[who as keyof typeof ROLE_OF];
  const { listing } = await photoFixture(w);
  const card = (entry: string, client: Pick<DbClient, "query">) =>
    client.query(
      `insert into conversation_cards (company_id, entry_id, position, listing_id, text, mark, for_buyer)
       values ($1, $2, 1, $3, 'x', repeat('0', 64), true)`,
      [w.A, entry, listing.LA],
    );
  const holders = (told: number, wanted: readonly Role[]) =>
    (told === (wanted.includes(role) ? 1 : 0)
      ? doorScope(ACTIONS, door, role, "db")
      : `?${told}`) as Seen;
  const written = await asPerson(w, who, w.A, async (c) => {
    const { rows } = await c.query("select app.messaging_place_task($1::jsonb) as r", [
      JSON.stringify({
        ...{ requestId: crypto.randomUUID(), author: "[Tên]", kind: "send-text" },
        ...{ conversationId: f.conversation.BA, text: "x" },
      }),
    ]);
    const { entryId } = (rows[0] as { r: { entryId?: string } }).r;
    if (!entryId) return 0;
    try {
      return (await card(entryId, c)).rowCount!;
    } catch (err) {
      if (code(err) === "42501") return 0;
      throw err;
    }
  });
  return holders(written, ["BuyerAgent", "TeamLead"]);
}

/** One door of the inbox as one person of A: rows are counted, a write is tried on the own owner and on another's. */
async function inboxDoor(w: World, who: Person, door: string): Promise<Seen> {
  const f = await inboxFixture(w);
  const role: Role = who === "X" ? "ListAgent" : ROLE_OF[who as keyof typeof ROLE_OF];
  if (door.startsWith("table conversation_cards insert (")) {
    // The same columns are written for two people: the card of a unit to its owner (row ZL-7) and the units a buyer is sent (row
    // ZL-8). Each kind is tried by everybody, and whoever may write one of them writes nothing of the other.
    const attached = await ownOrCompany(w, who, async (c, target) => {
      const { rows } = await c.query("select app.messaging_place_task($1::jsonb) as r", [
        JSON.stringify({
          ...{ requestId: crypto.randomUUID(), author: "[Tên]", kind: "send-text" },
          ...{ conversationId: f.conversation[target]!, text: "Chào" },
        }),
      ]);
      const { entryId } = (rows[0] as { r: { entryId?: string } }).r;
      if (!entryId) return 0;
      return (
        await c.query(
          `insert into conversation_cards (company_id, entry_id, position, listing_id, text, mark)
           values ($1, $2, 1, $3, 'Căn hộ', repeat('0', 64))`,
          [w.A, entryId, (await ownerFixture(w)).listing[target]],
        )
      ).rowCount!;
    });
    const may = ACTIONS.find((a) => a.name === "attachUnitCard")!.scope[role] ?? null;
    if (attached !== may) return `?${attached} of an owner` as Seen;
    return buyerCardDoor(w, who, door, f);
  }
  const read = /^table (\w+) select(?: \((\w+)\))?$/.exec(door);
  const reads = async (c: DbClient, table: string, column = "*") => {
    const count = async () => {
      if (table !== "conversation_entries")
        return (await c.query(`select ${column} from ${table}`)).rowCount!;
      // Row ZL-7: a conversation has more than one line now, one of them with a card, one with a photo that is in a unit.
      // Whoever reads one of its lines reads them all: a scope of conversations says nothing of a line that is missing.
      const { rows } = await c.query(
        `select conversation_id as id, count(*)::int as n, count(${column}) from conversation_entries group by 1`,
      );
      const part = (rows as { id: string; n: number }[]).find(({ id, n }) => n !== f.lines[id]);
      return part ? `${part.n} of ${f.lines[part.id]} lines` : rows.length;
    };
    const n = await count();
    if (n === 0) return null;
    return (n === 1 ? "own" : n === Object.keys(f.contact).length ? "company" : `?${n}`) as Seen;
  };
  if (read) return asPerson(w, who, w.A, (c) => reads(c, read[1]!, read[2]));
  const answer = async (c: DbClient, sql: string, values: unknown[]) =>
    ((await c.query(`select ${sql} as r`, values)).rows[0] as { r: unknown }).r;
  if (door === "function app.messaging_state()")
    // One answer for the whole channel: whoever is told has as wide a scope as the conversations they read.
    return asPerson(w, who, w.A, async (c) =>
      (await answer(c, "app.messaging_state()", [])) === null
        ? null
        : reads(c, "conversations", "id"),
    );
  if (door === "function app.messaging_member_names(uuid[])")
    return asPerson(w, who, w.A, async (c) => {
      const asked = [w.id.LA, w.id.X, w.id.Y];
      const { rowCount } = await c.query("select name from app.messaging_member_names($1)", [
        asked,
      ]);
      // Y is nobody in A. The names are the company's for whoever may look an owner up, so the door cannot tell the two scopes
      // apart: it answers with the scope of the table.
      const role: Role = who === "X" ? "ListAgent" : ROLE_OF[who as keyof typeof ROLE_OF];
      const scope = doorScope(ACTIONS, door, role, "db") ?? "?allowed";
      return (rowCount === 0 ? null : rowCount === 2 ? scope : `?${rowCount}`) as Seen;
    });
  const place = async (c: DbClient, task: object) =>
    "taskId" in
    ((await answer(c, "app.messaging_place_task($1::jsonb)", [
      JSON.stringify({ requestId: crypto.randomUUID(), author: "[Tên]", ...task }),
    ])) as object)
      ? 1
      : 0;
  if (door === "function app.conversation_people()")
    return asPerson(w, who, w.A, (c) =>
      reads(c, "(select distinct conversation_id as id from app.conversation_people()) seen"),
    );
  // Row ZL-8a: doors that say something about some conversations only, so nothing is the right answer for most people. Each case
  // says how many of the five one is told of; which rows, and to whom: the khach-*.db.test.ts files.
  const told: Record<string, Record<Role, number>> = {
    // A buyer has no unit: four conversations of owners, and the one of BA is told of none.
    "conversation_units()": { ListAgent: 1, BuyerAgent: 0, TeamLead: 4, CompanyAdmin: 4 },
    // Nobody was given one; whoever reads the whole company is told which one is a buyer.
    "conversation_given()": { ListAgent: 0, BuyerAgent: 0, TeamLead: 1, CompanyAdmin: 1 },
    // Every line here has a side.
    "messaging_unclear()": { ListAgent: 0, BuyerAgent: 0, TeamLead: 0, CompanyAdmin: 0 },
    // Nobody was given a buyer, and nobody was merged.
    "conversation_set_aside(uuid)": { ListAgent: 0, BuyerAgent: 0, TeamLead: 0, CompanyAdmin: 0 },
    "messaging_merge_notice(uuid)": { ListAgent: 0, BuyerAgent: 0, TeamLead: 0, CompanyAdmin: 0 },
  };
  const name = door.replace("function app.", "");
  if (told[name])
    return asPerson(w, who, w.A, async (c) => {
      const asked = name.endsWith("(uuid)")
        ? `select v.id from unnest($1::uuid[]) v (id) where coalesce(app.${name.replace("(uuid)", "(v.id)")}::text, 'false') <> 'false'`
        : name === "messaging_unclear()"
          ? "select app.messaging_unclear()"
          : `select distinct conversation_id from app.${name}`;
      const values = name.endsWith("(uuid)") ? [Object.values(f.conversation)] : [];
      const n = (await c.query(asked, values)).rowCount!;
      return (n === told[name]![role] ? doorScope(ACTIONS, door, role, "db") : `?${n}`) as Seen;
    });
  if (door === "function app.messaging_inviters(uuid[])") {
    // Each was invited by whoever they belong to.
    const talks = Object.values(f.conversation);
    for (const [of, talk] of Object.entries(f.conversation))
      await w.db.owner.query(
        "update messaging_relations set invited_by = $2, invited_at = now() where conversation_id = $1",
        [talk, w.id[of as Person]],
      );
    try {
      return await asPerson(w, who, w.A, (c) =>
        reads(c, `app.messaging_inviters('{${talks.join(",")}}'::uuid[])`),
      );
    } finally {
      await w.db.owner.query(
        "update messaging_relations set invited_by = null, invited_at = null where conversation_id = any ($1)",
        [talks],
      );
    }
  }
  if (door === "function app.conversation_lock(uuid)") {
    // An open conversation tells a buyer's agent nothing, so here the number of each changed and every reader is told why it is shut.
    const changed = (at: string) =>
      w.db.owner.query(`update conversations set phone_changed_at = ${at} where id = any ($1)`, [
        Object.values(f.conversation),
      ]);
    await changed("now()");
    try {
      return await ownOrCompany(w, who, async (c, target) =>
        (await answer(c, "app.conversation_lock($1)", [f.conversation[target]])) === null ? 0 : 1,
      );
    } finally {
      await changed("null");
    }
  }
  return ownOrCompany(w, who, async (c, target) => {
    const conversationId = f.conversation[target]!;
    switch (door) {
      case "table conversations update (status)":
        return (
          await c.query("update conversations set status = 'done' where id = $1", [conversationId])
        ).rowCount!;
      case "table conversation_sides update (status)":
        return (
          await c.query(
            "update conversation_sides set status = 'done' where conversation_id = $1",
            [conversationId],
          )
        ).rowCount!;
      // The machine placed the line, so whoever may put a side right is told that this one needs nothing.
      case "function app.messaging_set_entry_side(uuid, text)":
        return (await answer(c, "app.messaging_set_entry_side($1, 'list')", [f.entry[target]])) ===
          "not-unclear"
          ? 1
          : 0;
      case "function app.messaging_wrote(uuid)":
        return (await answer(c, "app.messaging_wrote($1)", [conversationId])) === true ? 1 : 0;
      // Row ZL-7: a photo Zalo no longer has is written down by whoever reads its line.
      case "table conversation_entries update (picture_gone_at)":
        return (
          await c.query("update conversation_entries set picture_gone_at = now() where id = $1", [
            f.fresh[target]!.id,
          ])
        ).rowCount!;
      case "table conversation_photos insert (company_id)":
      case "table conversation_photos insert (entry_id)":
      case "table conversation_photos insert (photo_id)":
      case "table conversation_photos insert (added_by)": {
        const { id, key } = f.fresh[target]!;
        // A team lead may add a photo to any unit, and still writes no record of a conversation.
        const photo = await c.query(
          `insert into listing_photos (${PHOTO_COLUMNS}, source_key)
           values ($1, $2, 'Private', 'image/webp', 4, 3, 4, 3, 3, 3, $3, $4) returning id`,
          [w.A, (await ownerFixture(w)).listing[target], w.id[who], key],
        );
        return (
          await c.query(
            "insert into conversation_photos (company_id, entry_id, photo_id, added_by) values ($1, $2, $3, $4)",
            [w.A, id, (photo.rows[0] as { id: string }).id, w.id[who]],
          )
        ).rowCount!;
      }
      case "function app.messaging_place_task(jsonb)": {
        const sent = await place(c, { kind: "send-text", conversationId, text: "Chào" });
        const contactId = f.contact[target]!;
        const phone = f.phone[target]!;
        const found = await place(c, { kind: "find-user", contactId, phone });
        const invited = await place(c, { kind: "ask-friend", conversationId, greeting: "Chào" });
        // One door for three actions: the company admin sends and looks nobody up; the other three invite (rows ZL-3, ZL-4, ZL-8a).
        const holds = (action: string) =>
          ACTIONS.find((a) => a.name === action)!.scope[role] ? sent : 0;
        if (found !== holds("findOwnerOnZalo"))
          throw new Error(`${who}: gửi ${sent} mà tìm ${found}`);
        if (invited !== holds("sendFriendInvitation"))
          throw new Error(`${who}: gửi ${sent} mà mời ${invited}`);
        return sent;
      }
      case "function app.messaging_here(uuid, boolean)":
        return (await answer(c, "app.messaging_here($1)", [conversationId])) === null ? 0 : 1;
      // Row ZL-5: they wrote, so whoever may send is told nothing stands in the way.
      case "function app.messaging_may_send(uuid, uuid)":
        return (await answer(c, "app.messaging_may_send($1)", [conversationId])) === null ? 1 : 0;
      // Row ZL-5: a press of one's own is found again. The function asks who pressed; it is the press that a role is refused.
      case "function app.messaging_stored(uuid[])": {
        const requestId = crypto.randomUUID();
        await place(c, { kind: "send-text", conversationId, text: "Chào", requestId });
        return (await c.query("select * from app.messaging_stored($1)", [[requestId]])).rowCount!;
      }
      // They stand at an owner already, so whoever may save a sender is told that there is nothing to save here.
      case "function app.messaging_claim(uuid, text, uuid)":
        return (await answer(c, "app.messaging_claim($1, '0900000099')", [conversationId])) ===
          "not-allowed"
          ? 0
          : 1;
      // The number written there is that of the owner they stand at (inboxFixture).
      case "function app.messaging_claimed_is(uuid)":
        return (await answer(c, "app.messaging_claimed_is($1)", [conversationId])) === "owner"
          ? 1
          : 0;
      case "function app.messaging_call_card(uuid)":
      case "function app.messaging_confirm(uuid, uuid, uuid)": {
        // Whoever may is told what else is missing; the press that is taken: giao-xac-nhan.db.test.ts.
        const said = /card/.test(door)
          ? await answer(c, "app.messaging_call_card($1)", [conversationId])
          : await answer(c, "app.messaging_confirm($1, gen_random_uuid(), gen_random_uuid())", [
              conversationId,
            ]);
        return (said as { why?: string }).why === "not-allowed" ? 0 : 1;
      }
      case "function app.messaging_assign(uuid, uuid, uuid, uuid)":
        return "assignment" in
          ((await answer(c, "app.messaging_assign($1, $2, null, gen_random_uuid())", [
            conversationId,
            w.id.LA,
          ])) as object)
          ? 1
          : 0;
      case "function app.messaging_read_task(uuid)":
        return (await answer(c, "app.messaging_read_task($1)", [f.lookup[target]])) === null
          ? 0
          : 1;
      case "function app.messaging_link_found(uuid, uuid)":
        return (await answer(c, "app.messaging_link_found($1, $2)", [
          f.asked[`${who} ${target}`],
          f.contact[target],
        ])) === "linked"
          ? 1
          : 0;
      default:
        if (!door.startsWith("table conversation_entries insert ("))
          throw new Error(`csdl-theo-bang: không biết đo cửa ${door}`);
        return (
          await c.query(
            `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
             values ($1, $2, 'note', $3, '[Tên]', 'ghi chú', gen_random_uuid())`,
            [w.A, conversationId, w.id[who]],
          )
        ).rowCount!;
    }
  });
}

// Row ZL-6 (migration 085): each owner's reply was read twice over. From the first reading the unit is recorded already, by
// its own list agent where there is one, else by Y; the second still waits. One reading of the day is counted, and the switch
// is on. Loaded once per world by the owner of the tables.
interface ReplyRows {
  waiting: Record<string, string>;
}
const repliesOf = new WeakMap<World, Promise<ReplyRows>>();
function replyFixture(w: World): Promise<ReplyRows> {
  let p = repliesOf.get(w);
  if (!p) {
    p = (async () => {
      const { conversation } = await inboxFixture(w);
      const { listing } = await ownerFixture(w);
      const o = w.db.owner;
      const read: ReplyRows = { waiting: {} };
      for (const [who, id] of Object.entries(conversation)) {
        const suggestion = async (seq: number) =>
          (
            await o.query<{ id: string }>(
              `insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq, state, outcome)
               values ($1, $2, $3, $3, 'suggested', 'PriceKept') returning id`,
              [w.A, id, seq],
            )
          ).rows[0]!.id;
        const agent = who === "LA" || who === "X";
        const first = await suggestion(1);
        await o.query(
          `insert into owner_reply_records (company_id, conversation_id, suggestion_id, listing_id, to_seq, request_id,
                                            outcome, edited, recorded_by, recorded_name)
           values ($1, $2, $3, $4, 1, gen_random_uuid(), 'PriceKept', false, $5, '[Tên]')`,
          [w.A, id, first, listing[who], agent ? w.id[who as "LA" | "X"] : w.id.Y],
        );
        if (agent)
          await o.query(
            `insert into owner_reply_dismissals (company_id, conversation_id, suggestion_id, user_id)
             values ($1, $2, $3, $4)`,
            [w.A, id, first, w.id[who as "LA" | "X"]],
          );
        read.waiting[who] = await suggestion(2);
      }
      for (const company of [w.A, w.B]) {
        await o.query(
          "insert into owner_reply_call_days (company_id, day, calls) values ($1, '2026-12-01', 1)",
          [company],
        );
        await o.query(
          `insert into owner_reply_switches (company_id, reading, changed_by, changed_name)
           values ($1, true, $2, '[Tên]')`,
          [company, w.id.X],
        );
      }
      return read;
    })();
    repliesOf.set(w, p);
  }
  return p;
}

// The count of a day and the switch belong to the brokerage, to no one person: the door is measured (A's row and no other),
// and the scope is the one the database answers for this person.
const REPLY_OF_COMPANY: Record<
  string,
  { sql: string; values?: (w: World, me: string) => unknown[] }
> = {
  "table owner_reply_call_days select": { sql: "select company_id from owner_reply_call_days" },
  "table owner_reply_call_days insert": {
    sql: "insert into owner_reply_call_days (company_id, day, calls) values ($1, '2026-12-02', 1)",
    values: (w) => [w.A],
  },
  "table owner_reply_call_days update (calls)": {
    sql: "update owner_reply_call_days set calls = calls + 1",
  },
  "table owner_reply_switches select": { sql: "select company_id from owner_reply_switches" },
  "table owner_reply_switches insert": {
    sql: `insert into owner_reply_switches as s (company_id, reading, changed_by, changed_name) values ($1, false, $2, '[Tên]')
          on conflict (company_id) do update set reading = excluded.reading, changed_by = excluded.changed_by`,
    values: (w, me) => [w.A, me],
  },
  "table owner_reply_switches update": {
    sql: `update owner_reply_switches set reading = false, changed_by = $1, changed_name = '[Tên]', changed_at = now()`,
    values: (_w, me) => [me],
  },
};

/** One door of what is read from an owner's reply, as one person of A. */
async function replyDoor(w: World, who: Person, door: string): Promise<Seen> {
  const { waiting } = await replyFixture(w);
  const { contact, conversation } = await inboxFixture(w);
  const { listing } = await ownerFixture(w);
  // A buyer's agent reads conversations, and is told nothing of what an owner replied: neither what was recorded of it nor whether
  // the brokerage has replies read (migration 086). None at all is the right answer, and one row would be too many.
  const untold = /^table (owner_reply_(?:records|switches)) select$/.exec(door)?.[1];
  if (untold && ROLE_OF[who as keyof typeof ROLE_OF] === "BuyerAgent")
    return asPerson(w, who, w.A, async (c) => {
      const { rowCount } = await c.query(`select 1 from ${untold}`);
      return (
        rowCount === 0 ? doorScope(ACTIONS, door, "BuyerAgent", "db") : `?${rowCount}`
      ) as Seen;
    });
  const me = w.id[who];
  const shared = REPLY_OF_COMPANY[door.replace(/(switches update) \(\w+\)$/, "$1")];
  if (shared)
    return asPerson(w, who, w.A, async (c) => {
      try {
        const { rowCount } = await c.query(shared.sql, shared.values?.(w, me) ?? []);
        if (rowCount === 0) return null;
        if (rowCount !== 1) return `?${rowCount}` as Seen;
        // Who reads every conversation reads the switch too, and never the count of the day.
        const more = door === "table owner_reply_switches select" ? ["viewConversations"] : [];
        const { rows } = await c.query(
          "select app.allowed(a) as scope from unnest($1::text[]) with ordinality as t (a, n) order by n",
          [["setReplyReading", "viewMessagingChannel", "readOwnerReply", ...more]],
        );
        // The door let them in and no action does: that is never the same as a door that is shut.
        return (
          (rows as { scope: Seen }[]).find(({ scope }) => scope)?.scope ??
          ("? let in by no action" as Seen)
        );
      } catch (err) {
        if (code(err) === "42501") return null;
        throw err;
      }
    });
  const read = /^table (\w+) select$/.exec(door)?.[1];
  if (read)
    return asPerson(w, who, w.A, async (c) => {
      const { rows } = await c.query(
        `select count(distinct conversation_id)::int as n from ${read}`,
      );
      const { n } = rows[0] as { n: number };
      if (n === 0) return null;
      return (n === 1 ? "own" : n === Object.keys(contact).length ? "company" : `?${n}`) as Seen;
    });
  return ownOrCompany(w, who, async (c, target) => {
    const talk = conversation[target]!;
    if (door === "function app.owner_has_unit_elsewhere(uuid)") {
      await c.query("select app.owner_has_unit_elsewhere($1)", [contact[target]]);
      return 1;
    }
    if (door === "function app.reply_names_to_hide(uuid)")
      return (await c.query("select name from app.reply_names_to_hide($1)", [talk])).rows.length;
    if (door === "function app.reply_all_owners(uuid, bigint, bigint, bigint)")
      return (
        await c.query("select 1 where app.reply_all_owners($1, 1, 9223372036854775807)", [talk])
      ).rowCount!;
    const [, table, write] = /^table (\w+) (insert|update)/.exec(door)!;
    if (table === "owner_reply_suggestions")
      return (
        await c.query(
          write === "insert"
            ? `insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq)
               select company_id, id, 3, 3 from conversations where id = $1`
            : `update owner_reply_suggestions
                  set from_seq = 1, read_lines = '{1,2}', state = 'suggested', reads = 2, started_at = now(), outcome = 'PriceNew', price = 1, price_bare = null,
                      recorded_to_seq = 9 where conversation_id = $1 and to_seq = 2`,
          [talk],
        )
      ).rowCount!;
    if (table === "owner_reply_dismissals")
      return (
        await c.query(
          `insert into owner_reply_dismissals (company_id, conversation_id, suggestion_id, user_id)
           values ($1, $2, $3, $4)`,
          [w.A, talk, waiting[target], me],
        )
      ).rowCount!;
    if (write === "insert")
      return (
        await c.query(
          `insert into owner_reply_records (company_id, conversation_id, suggestion_id, listing_id, to_seq, request_id,
                                            outcome, edited, recorded_by, recorded_name)
           values ($1, $2, $3, $4, 2, gen_random_uuid(), 'PriceKept', false, $5, '[Tên]')`,
          [w.A, talk, waiting[target], listing[target], me],
        )
      ).rowCount!;
    return (
      await c.query(
        `update owner_reply_records set call_id = gen_random_uuid(), price = 1, edited = true
          where conversation_id = $1`,
        [talk],
      )
    ).rowCount!;
  });
}

const layers = new WeakMap<World, Promise<Record<string, string>>>();
function layerFixture(w: World): Promise<Record<string, string>> {
  let p = layers.get(w);
  if (!p) {
    p = (async () => {
      const idsOfA: Record<string, string> = {};
      for (const [table, sql] of Object.entries(LAYER_ROWS)) {
        const a = await w.db.owner.query(sql.insert, [w.A]);
        idsOfA[table] = Object.values(a.rows[0] as Record<string, string>)[0]!;
        await w.db.owner.query(sql.insert, [w.B]);
      }
      return idsOfA;
    })();
    layers.set(w, p);
  }
  return p;
}

/** Reads, adds or changes one row of a company-layer table as one person of A; refused or nothing seen is no cell. */
async function layerDoor(w: World, who: Person, table: string, cmd: string): Promise<Seen> {
  const idsOfA = await layerFixture(w);
  return asPerson(w, who, w.A, async (c) => {
    try {
      if (cmd === "select") {
        const { rows } = await c.query(`select company_id from ${table}`);
        const r = rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== w.A)) return "?" as Seen;
        return (r.length >= 1 ? "company" : null) as Seen;
      }
      if (cmd === "insert") {
        await c.query(LAYER_ROWS[table]!.insert, [w.A]);
        return "company" as Seen;
      }
      const r = await c.query(LAYER_ROWS[table]!.update, [idsOfA[table]]);
      return (r.rowCount === 1 ? "company" : r.rowCount === 0 ? null : "?") as Seen;
    } catch (err) {
      if (code(err) === "42501") return null;
      throw err;
    }
  });
}

// Row NT-K: one day of AI calls of A and one of B, loaded once per world by the owner.
const CALL_DAYS_SQL = {
  select: "select company_id from import_ai_call_days",
  insert:
    "insert into import_ai_call_days (company_id, day, calls) values ($1, date '2026-12-18', 1)",
  update: "update import_ai_call_days set calls = calls + 1",
};
const callDays = new WeakMap<World, Promise<unknown>>();
function callDaysFixture(w: World): Promise<unknown> {
  const p =
    callDays.get(w) ??
    w.db.owner.query(
      "insert into import_ai_call_days (company_id, day, calls) values ($1, date '2026-12-17', 1), ($2, date '2026-12-17', 1)",
      [w.A, w.B],
    );
  callDays.set(w, p);
  return p;
}

// Row NT-D: one work area of A and one of B, each on a project its company made, loaded once per world by the owner.
const WORK_AREA_SQL = {
  select: "select company_id from company_work_areas",
  insert:
    "insert into company_work_areas (company_id, pending_subdivision_id, subdivision_name, complex_name, complex_key) values ($1, $2, '[Khu A]', 'Khu 9', 'khu 9')",
  update: "update company_work_areas set last_used_at = now()",
  delete: "delete from company_work_areas",
};
/** The action whose scope the database answers for each command (migration 066). */
const WORK_AREA_ACTION = {
  select: "importListings",
  insert: "continueImport",
  update: "continueImport",
  delete: "undoImport",
};
const workAreas = new WeakMap<World, Promise<string>>();
function workAreaFixture(w: World): Promise<string> {
  const p =
    workAreas.get(w) ??
    (async () => {
      const project = async (company: string, name: string) =>
        (
          await w.db.owner.query<{ id: string }>(
            "insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, lower($2)) returning id::text",
            [company, name],
          )
        ).rows[0]!.id;
      const [a, b] = [await project(w.A, "[Khu vùng A]"), await project(w.B, "[Khu vùng B]")];
      await w.db.owner.query(
        `insert into company_work_areas (company_id, pending_subdivision_id, subdivision_name)
         values ($1, $2, '[Khu vùng A]'), ($3, $4, '[Khu vùng B]')`,
        [w.A, a, w.B, b],
      );
      return a;
    })();
  workAreas.set(w, p);
  return p;
}

/** Reads one shared catalog table: every role reads it, a role without the cell gets permission denied. */
const readShared = (w: World, who: Person, table: string) =>
  catalogFixture(w).then(() =>
    asPerson(w, who, w.A, async (c) => {
      try {
        const { rows } = await c.query(`select count(*)::int as n from ${table}`);
        return ((rows[0] as { n: number }).n > 0 ? "company" : "?0") as Seen;
      } catch (err) {
        if (code(err) === "42501") return null;
        throw err;
      }
    }),
  );

// Row 2c: one saved view per person of A (X too) and one of Y in B, loaded once per world by the owner.
const views = new WeakMap<World, Promise<Record<string, string>>>();
function viewFixture(w: World): Promise<Record<string, string>> {
  let p = views.get(w);
  if (!p) {
    p = (async () => {
      const ids: Record<string, string> = {};
      for (const [who, company] of [
        ["LA", w.A],
        ["BA", w.A],
        ["TL", w.A],
        ["CA", w.A],
        ["X", w.A],
        ["Y", w.B],
      ] as const) {
        const { rows } = await w.db.owner.query<{ id: string }>(
          `insert into saved_view (company_id, user_id, screen, name, view)
           values ($1, $2, 'inventory', 'Của ' || $3, '{"filters":{},"sort":[],"grouped":false,"hidden":[]}')
           returning id`,
          [company, w.id[who], who],
        );
        ids[who] = rows[0]!.id;
      }
      return ids;
    })();
    views.set(w, p);
  }
  return p;
}

// Row 16: one share link per person of A (X too) and one of Y in B, each with one listing at position 0, plus one more
// listing of A to add to a link — loaded once per world by the owner.
interface ShareRows {
  link: Record<string, string>;
  extra: string;
}
const shares = new WeakMap<World, Promise<ShareRows>>();
function shareFixture(w: World): Promise<ShareRows> {
  let p = shares.get(w);
  if (!p) {
    p = (async () => {
      const q = (sql: string, v: unknown[]) => w.db.owner.query<{ id: string }>(sql, v);
      const listingOf = async (company: string, keeper: string) =>
        (
          await q(
            `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
             values ($1, $2, 'Active', $3, '[Tên]') returning id`,
            [crypto.randomUUID(), company, keeper],
          )
        ).rows[0]!.id;
      const link: Record<string, string> = {};
      let n = 0;
      for (const [who, company] of [
        ["LA", w.A],
        ["BA", w.A],
        ["TL", w.A],
        ["CA", w.A],
        ["X", w.A],
        ["Y", w.B],
      ] as const) {
        const listing = await listingOf(company, w.id[who]);
        const code = `MAU${who}${String(n++)}`.padEnd(22, "x");
        const id = (
          await q(
            `insert into share_link (company_id, sender_id, code) values ($1, $2, $3) returning id`,
            [company, w.id[who], code],
          )
        ).rows[0]!.id;
        await q(
          `insert into share_link_listing (share_link_id, listing_id, company_id, position) values ($1, $2, $3, 0)`,
          [id, listing, company],
        );
        link[who] = id;
      }
      return { link, extra: await listingOf(w.A, w.id.X) };
    })();
    shares.set(w, p);
  }
  return p;
}

/** Someone else of A than `who`, whose saved view `who` must not touch. */
const otherOf = (who: Person): Person => (who === "LA" ? "BA" : "LA");

/** A saved-view write: own when one's own row goes through and another's does not, company when both do. */
async function viewWrite(
  w: World,
  who: Person,
  write: (c: DbClient, ownerId: string, viewId: string) => Promise<number>,
): Promise<Seen> {
  const ids = await viewFixture(w);
  const tryOne = (target: Person) =>
    asPerson(w, who, w.A, async (c) => {
      try {
        return await write(c, w.id[target], ids[target]!);
      } catch (err) {
        if (code(err) === "42501") return 0;
        throw err;
      }
    });
  const own = await tryOne(who);
  const other = await tryOne(otherOf(who));
  return (own === 1 ? (other === 1 ? "company" : "own") : other === 1 ? "?" : null) as Seen;
}

// Row 18a: a person of A who left — locked, with one handover not undone and no listing or contact, so no other read
// measure counts more rows — loaded once per world by the owner, so the handover list has someone to show. Not one of
// PEOPLE: no measure runs as them.
const leftOf = new WeakMap<World, Promise<string>>();
function leftFixture(w: World): Promise<string> {
  let p = leftOf.get(w);
  if (!p) {
    p = (async () => {
      const id = (
        await w.db.owner.query<{ id: string }>(
          "insert into identity.users (email, name) values ('da-nghi@example.test', '[Tên]') returning id",
        )
      ).rows[0]!.id;
      await w.db.owner.query(
        `insert into company_members (company_id, user_id, name, roles, locked_at, locked_by)
         values ($1, $2, '[Tên]', '{ListAgent}', now(), $3)`,
        [w.A, id, w.id.CA],
      );
      await w.db.owner.query(
        `insert into member_handovers (company_id, from_user, listings_to, contacts_to, listings_count, contacts_count,
                                       by_user)
         values ($1, $2, $3, $3, 0, 0, $4)`,
        [w.A, id, w.id.LA, w.id.TL],
      );
      return id;
    })();
    leftOf.set(w, p);
  }
  return p;
}

/** A narrow function of row 18a that answers with a status: refused is null, any answer past the door is company. */
function statusDoor(w: World, who: Person, sql: string, params: unknown[]): Promise<Seen> {
  return asPerson(w, who, w.A, async (c) => {
    const { rows } = await c.query(sql, params);
    const s = (rows[0] as { s: string }).s;
    return (s === "forbidden" ? null : "company") as Seen;
  });
}

/** What one person gets at one database door, read the way the door works. */
async function observe(w: World, who: Person, door: string): Promise<Seen> {
  const A = w.A;
  const column = /^table contacts select \((\w+)\)$/.exec(door)?.[1];
  if (column) return contactColumnRead(w, who, column);
  if (INBOX_DOORS.has(door)) return inboxDoor(w, who, door);
  switch (door) {
    case "function app.member_roles()":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select app.member_roles() as r");
        return ((rows[0] as { r: string[] }).r.length > 0 ? "own" : null) as Seen;
      });
    case "function app.member_list()":
      return asPerson(w, who, A, async (c) => {
        try {
          await c.query("select * from app.member_list()");
          return "company" as Seen;
        } catch (err) {
          if (code(err) === "42501") return null;
          throw err;
        }
      });
    case "function app.member_invite(text, text, text[])":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query(
          "select status from app.member_invite('moi@example.test', '[Tên] Mới', '{ListAgent}')",
        );
        const s = (rows[0] as { status: string }).status;
        return (s === "ok" ? "company" : s === "forbidden" ? null : `?${s}`) as Seen;
      });
    case "function app.member_set_roles(uuid, text[])":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select app.member_set_roles($1, '{ListAgent}') as s", [
          w.id.LA,
        ]);
        const s = (rows[0] as { s: string }).s;
        return (s === "ok" ? "company" : s === "forbidden" ? null : `?${s}`) as Seen;
      });
    // Row 18a: lock BA (neither the caller nor the last admin), unlock BA who is not locked, hand over BA who is not
    // locked, undo a handover that does not exist. Past the door each answers a status other than forbidden.
    case "function app.member_lock(uuid)":
      return statusDoor(w, who, "select app.member_lock($1) as s", [w.id.BA]);
    case "function app.member_unlock(uuid)":
      return statusDoor(w, who, "select app.member_unlock($1) as s", [w.id.BA]);
    // Row 18c: remove BA, who is not locked; past the door it answers not-locked, and nothing is written.
    case "function app.member_remove(uuid)":
      return statusDoor(w, who, "select app.member_remove($1) as s", [w.id.BA]);
    case "function app.member_hand_over(uuid, uuid, uuid)":
      return statusDoor(w, who, "select status as s from app.member_hand_over($1, $2, $2)", [
        w.id.BA,
        w.id.LA,
      ]);
    case "function app.member_hand_over_undo(uuid)":
      return statusDoor(w, who, "select status as s from app.member_hand_over_undo($1)", [
        "00000000-0000-4000-8000-0000000018a0",
      ]);
    case "function app.handover_recipients()":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select user_id from app.handover_recipients()");
        return (
          rows.length >= 4 ? "company" : rows.length === 0 ? null : `?${rows.length}`
        ) as Seen;
      });
    case "function app.handover_list()": {
      const left = await leftFixture(w);
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select user_id from app.handover_list()");
        const ids = (rows as { user_id: string }[]).map((r) => r.user_id);
        if (ids.length === 0) return null;
        return (ids.length === 1 && ids[0] === left ? "company" : `?${ids.length}`) as Seen;
      });
    }
    case "table companies select":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select id from companies");
        return (
          rows.length === 1 && (rows[0] as { id: string }).id === A
            ? "company"
            : rows.length === 0
              ? null
              : "?"
        ) as Seen;
      });
    case "table company_members select":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select user_id, company_id from company_members");
        const r = rows as { user_id: string; company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        if (r.length === 5) return "company" as Seen;
        if (r.length === 1 && r[0]!.user_id === w.id[who]) return "own" as Seen;
        return (r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    case "table agreements select":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select id from agreements where company_id = $1", [A]);
        return (rows.length === 1 ? "company" : rows.length === 0 ? null : "?") as Seen;
      });
    case "table agreements insert":
      return asPerson(w, who, A, async (c) => {
        try {
          await c.query(
            `insert into agreements (company_id, kind, direction, counterparty, data_classes, valid_from, approved_by)
             values ($1, 'spreadsheet', 'inbound', 'bảng mẫu', '{catalog}', now(), '[Tên]')`,
            [A],
          );
          return "company" as Seen;
        } catch (err) {
          if (code(err) === "42501") return null;
          throw err;
        }
      });
    case "table agreements update":
      return asPerson(w, who, A, async (c) => {
        const r = await c.query("update agreements set status = 'paused' where id = $1", [
          w.agreementA,
        ]);
        return (r.rowCount === 1 ? "company" : r.rowCount === 0 ? null : "?") as Seen;
      });
    case "table catalog_nodes select":
      return readShared(w, who, "catalog_nodes");
    case "table catalog_buildings select":
      return readShared(w, who, "catalog_buildings");
    case "table catalog_stacks select":
      return readShared(w, who, "catalog_stacks");
    case "table catalog_units select":
      return readShared(w, who, "catalog_units");
    case "table catalog_aliases select":
      return readShared(w, who, "catalog_aliases");
    case "table catalog_project_sources select": // row DT-11
      return readShared(w, who, "catalog_project_sources");
    case "table company_catalog_aliases select":
      await catalogFixture(w);
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select company_id from company_catalog_aliases");
        const r = rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        return (r.length === 1 ? "company" : r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    case "table company_catalog_aliases insert": {
      const { unit } = await catalogFixture(w);
      return asPerson(w, who, A, async (c) => {
        try {
          await c.query(
            "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', 'SA5-12.09')",
            [A, unit],
          );
          return "company" as Seen;
        } catch (err) {
          if (code(err) === "42501") return null;
          throw err;
        }
      });
    }
    case "table company_catalog_aliases update": {
      const { codeA } = await catalogFixture(w);
      return asPerson(w, who, A, async (c) => {
        const r = await c.query(
          "update company_catalog_aliases set value = 'SA5-12.10' where id = $1",
          [codeA],
        );
        return (r.rowCount === 1 ? "company" : r.rowCount === 0 ? null : "?") as Seen;
      });
    }
    // Row 7e: the five tables of the company layer.
    case "table company_labels select":
    case "table company_labels insert":
    case "table company_labels update":
    case "table company_fields select":
    case "table company_fields insert":
    case "table company_fields update":
    case "table company_value_aliases select":
    case "table company_value_aliases insert":
    case "table company_value_aliases update":
    case "table company_pending_units select":
    case "table company_pending_units insert":
    case "table company_pending_units update":
    case "table company_pending_subdivisions select": // row DT-5
    case "table company_pending_subdivisions insert (company_id)": // migration 063: three columns, one insert
    case "table company_pending_subdivisions insert (name)":
    case "table company_pending_subdivisions insert (name_key)":
    case "table company_pending_subdivisions update (subdivision_key)": // row DT-11: three columns, one update
    case "table company_pending_subdivisions update (matched_at)":
    case "table company_pending_subdivisions update (unlinked_at)":
    case "table company_import_templates select":
    case "table company_import_templates insert":
    case "table company_import_templates update":
    case "table company_fee_items select": // row 19: the fee items
    case "table company_fee_items insert":
    case "table company_fee_items update": {
      const [, table, cmd] = door.split(" ");
      return layerDoor(w, who, table!, cmd!);
    }
    // Row 19b: the versions of the fee schedule, read with readFeeSchedule and added by setFeeSchedule.
    case "table company_fee_schedule_versions select":
    case "table company_fee_schedule_versions insert": {
      const [, table, cmd] = door.split(" ");
      return layerDoor(w, who, table!, cmd!);
    }
    // Row 10: the listings of the company and their unit links, read with viewListings; listings changed with updateListing.
    case "table listings select":
    case "table listing_units select": {
      await listingFixture(w);
      const table = door.split(" ")[1]!;
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query(`select company_id from ${table}`);
        const r = rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        return (r.length === 1 ? "company" : r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    }
    // Row 14a: an owner call is read like the listing's history and saved by the listing's save door.
    case "table owner_calls select":
      await callFixture(w);
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select company_id from owner_calls");
        const r = rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        return (r.length === 1 ? "company" : r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    case "table owner_calls insert": {
      // Own when a call on the listing one keeps goes through and one on the listing another keeps does not.
      const kept = (await ownerFixture(w)).listing;
      const tryOne = (target: Person) =>
        asPerson(w, who, A, async (c) => {
          try {
            const r = await c.query(
              `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
               values ($1, $2, 'NoAnswer', $3, '{ListAgent}')`,
              [A, kept[target], w.id[who]],
            );
            return r.rowCount ?? 0;
          } catch (err) {
            if (code(err) === "42501") return 0;
            throw err;
          }
        });
      const own = await tryOne(who);
      const other = await tryOne(otherOf(who));
      return (own === 1 ? (other === 1 ? "company" : "own") : other === 1 ? "?" : null) as Seen;
    }
    // Row 3c: the history of a listing is read like the listing and written by whoever may change one.
    case "table listing_events select":
      await eventFixture(w);
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select company_id from listing_events");
        const r = rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        return (r.length === 1 ? "company" : r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    case "table listing_events insert": {
      const id = await listingFixture(w);
      return asPerson(w, who, A, async (c) => {
        try {
          const r = await c.query(
            `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles)
             values ($1, $2, 'OwnerConfirmed', $3, '{ListAgent}')`,
            [A, id, w.id[who]],
          );
          return (r.rowCount === 1 ? "company" : "?") as Seen;
        } catch (err) {
          if (code(err) === "42501") return null;
          throw err;
        }
      });
    }
    case "table listings update": {
      const id = await listingFixture(w);
      return asPerson(w, who, A, async (c) => {
        const r = await c.query("update listings set list_price = 2800000000 where id = $1", [id]);
        return (r.rowCount === 1 ? "company" : r.rowCount === 0 ? null : "?") as Seen;
      });
    }
    // Row 9f: the column doors of the unit links, under updateListing. upi moves A's listing to another unit of the
    // catalog («Gắn sang căn khác»); the two open columns are set to themselves (the trigger keeps them in step).
    case "table listing_units update (upi)": {
      const id = await listingFixture(w);
      const to = sampleCatalog().units[3]!.upi;
      return asPerson(w, who, A, async (c) =>
        columnWrite(c, "update listing_units set upi = $2 where listing_id = $1", [id, to]),
      );
    }
    case "table listing_units update (open)": {
      const id = await listingFixture(w);
      return asPerson(w, who, A, async (c) =>
        columnWrite(c, "update listing_units set open = open where listing_id = $1", [id]),
      );
    }
    case "table listing_pending_units update (open)": {
      await importFixture(w);
      return asPerson(w, who, A, async (c) =>
        columnWrite(c, "update listing_pending_units set open = open where company_id = $1", [A]),
      );
    }
    // Row 12: moved_at marks a pending link that «Gắn sang căn khác» closed (migration 025); set to itself here.
    case "table listing_pending_units update (moved_at)": {
      await importFixture(w);
      return asPerson(w, who, A, async (c) =>
        columnWrite(
          c,
          "update listing_pending_units set moved_at = moved_at where company_id = $1",
          [A],
        ),
      );
    }
    // Row 11: listings added (by an import or by hand) and linked to their unit; imports opened, read, written on and
    // undone; the listings of an undone import removed; the list agents a company-wide importer picks from.
    case "table listings insert":
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
               values ($1, $2, 'Incomplete', 3000000000, $3, '[Tên]')`,
              [crypto.randomUUID(), A, w.id[target]],
            )
          ).rowCount ?? 0,
      );
    case "table listing_units insert": {
      const f = await importFixture(w);
      const { units } = await catalogFixture(w).then(() => sampleCatalog());
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, false)",
              [f.listing[target], A, units[2]!.upi],
            )
          ).rowCount ?? 0,
      );
    }
    case "table listing_pending_units insert": {
      const f = await importFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, false)",
              [f.listing[target], A, f.pendingA],
            )
          ).rowCount ?? 0,
      );
    }
    case "table listing_pending_units select":
    case "table import_runs select": {
      await importFixture(w);
      const table = door.split(" ")[1]!;
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query(`select company_id from ${table}`);
        const r = rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        return (r.length >= 1 ? "company" : null) as Seen;
      });
    }
    case "table import_runs insert":
      // The importer is always the caller (the rule); the list agent is oneself, or someone else of A.
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count)
               values ($1, $2, $3, $4, 'bang.xlsx', '{ma can}', 1)`,
              [crypto.randomUUID(), A, w.id[who], w.id[target]],
            )
          ).rowCount ?? 0,
      );
    case "table import_runs update": {
      const f = await importFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query("update import_runs set batches_done = batches_done where id = $1", [
              f.run[target],
            ])
          ).rowCount ?? 0,
      );
    }
    case "table listings delete": {
      const f = await importFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (await c.query("delete from listings where id = $1", [f.listing[target]])).rowCount ?? 0,
      );
    }
    // Row NT-K: the count of AI calls belongs to the company, to no one person, so «own» has no row of its own here. The
    // door itself is measured (A's row and no other), and the scope is the one the database answers for this person.
    case "table import_ai_call_days select":
    case "table import_ai_call_days insert":
    case "table import_ai_call_days update (calls)": {
      await callDaysFixture(w);
      const cmd = door.split(" ")[2] as keyof typeof CALL_DAYS_SQL;
      return asPerson(w, who, A, async (c) => {
        try {
          const r = await c.query(CALL_DAYS_SQL[cmd], cmd === "insert" ? [A] : []);
          if (r.rowCount === 0) return null;
          if (r.rowCount !== 1) return `?${r.rowCount}` as Seen;
          const { rows } = await c.query("select app.allowed('importListings') as scope");
          return (rows[0] as { scope: Seen }).scope;
        } catch (err) {
          if (code(err) === "42501") return null;
          throw err;
        }
      });
    }
    // Row NT-D: a work area belongs to the company, to no one person, so «own» has no row of its own here, like the count
    // above. The door is measured (A's row and no other), and the scope is the one the database answers for this person.
    case "table company_work_areas select":
    case "table company_work_areas insert":
    case "table company_work_areas update":
    case "table company_work_areas delete": {
      const project = await workAreaFixture(w);
      const cmd = door.split(" ")[2] as keyof typeof WORK_AREA_SQL;
      return asPerson(w, who, A, async (c) => {
        try {
          const r = await c.query(WORK_AREA_SQL[cmd], cmd === "insert" ? [A, project] : []);
          if (r.rowCount === 0) return null;
          if (r.rowCount !== 1) return `?${r.rowCount}` as Seen;
          const { rows } = await c.query("select app.allowed($1) as scope", [
            WORK_AREA_ACTION[cmd],
          ]);
          return (rows[0] as { scope: Seen }).scope;
        } catch (err) {
          if (code(err) === "42501") return null;
          throw err;
        }
      });
    }
    // Row 20a: a speed sample belongs to the company, to no one person, so «own» has no row of its own here. The door
    // is measured (one row for A goes in), and the scope is the one the database answers for this person.
    case "table web_vital_samples insert":
      return asPerson(w, who, A, async (c) => {
        try {
          const r = await c.query(
            "insert into web_vital_samples (company_id, metric, value, screen, form_factor) values ($1, 'LCP', 1200, 'inventory', 'desktop')",
            [A],
          );
          if (r.rowCount !== 1) return `?${r.rowCount}` as Seen;
          const { rows } = await c.query("select app.allowed('recordWebVitals') as scope");
          return (rows[0] as { scope: Seen }).scope;
        } catch (err) {
          if (code(err) === "42501") return null;
          throw err;
        }
      });
    case "function app.import_list_agents()":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select user_id from app.import_list_agents()");
        const ids = (rows as { user_id: string }[]).map((r) => r.user_id);
        if (ids.length === 0) return null;
        if (ids.length === 1 && ids[0] === w.id[who]) return "own" as Seen;
        return (ids.length > 1 ? "company" : `?${ids.length}`) as Seen;
      });
    // Row 14b: the owner's floors, read through the owners' cell and added with the call.
    case "table owner_floor_prices select":
      return floorRead(w, who);
    case "table owner_floor_prices insert": {
      // Own when a floor on the listing one keeps goes through and one on the listing another keeps does not.
      const { listing } = await ownerFixture(w);
      const { call } = await floorFixture(w);
      const tryOne = (target: Person) =>
        asPerson(w, who, A, async (c) => {
          try {
            const r = await c.query(
              `insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by)
               values ($1, $2, $3, 2500000000, '2026-12-12', $4)`,
              [A, listing[target], call[target], w.id[who]],
            );
            return r.rowCount ?? 0;
          } catch (err) {
            if (code(err) === "42501") return 0;
            throw err;
          }
        });
      const own = await tryOne(who);
      const other = await tryOne(otherOf(who));
      return (own === 1 ? (other === 1 ? "company" : "own") : other === 1 ? "?" : null) as Seen;
    }
    // Row 13: the owners of a listing, their contacts and the reveal marks.
    case "table listing_owners select":
      return ownerRead(w, who, "listing_owners");
    case "table listing_owners insert": {
      const f = await ownerFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
               values ($1, $2, $3, 'Landlord', $4)`,
              [A, f.loose, f.listing[target], w.id[who]],
            )
          ).rowCount ?? 0,
      );
    }
    case "table listing_owners update": {
      const f = await ownerFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              "update listing_owners set removed_at = now(), removed_by = $2 where id = $1",
              [f.owner[target], w.id[who]],
            )
          ).rowCount ?? 0,
      );
    }
    case "table owner_phone_reveals insert": {
      const f = await ownerFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              "insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values ($1, $2, $3, $4)",
              [A, f.listing[target], f.contact[target], w.id[who]],
            )
          ).rowCount ?? 0,
      );
    }
    // Row 13a: the contacts of the company. Every column but the numbers is read with viewContacts (one column door
    // each); a contact is changed, removed or merged through one table door, own scope being the member in charge;
    // its numbers and the reveal mark of the contacts screen follow updateContact on a contact linked to no listing.
    case "table contacts update": {
      const f = await ownerFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              "update contacts set notes = 'Đã gọi', version = version + 1 where id = $1",
              [f.mine[target]],
            )
          ).rowCount ?? 0,
      );
    }
    case "function app.contact_phones(uuid)": {
      const f = await ownerFixture(w);
      return ownOrCompany(w, who, async (c, target) =>
        (
          (await c.query("select cardinality(app.contact_phones($1)) as n", [f.mine[target]]))
            .rows[0] as { n: number }
        ).n > 0
          ? 1
          : 0,
      );
    }
    case "table contact_phone_reveals insert": {
      const f = await ownerFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              "insert into contact_phone_reveals (company_id, contact_id, user_id) values ($1, $2, $3)",
              [A, f.mine[target], w.id[who]],
            )
          ).rowCount ?? 0,
      );
    }
    case "table contacts insert":
      return ownerFree(w, who, door, (c) =>
        c.query(
          `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by)
           values ($1, '[Tên] Chủ', '{Seller}', '0900000060', '0900000060', $2)`,
          [A, w.id[who]],
        ),
      );
    // Row 14 (migration 031): one's own reveal marks of today, for anyone who views listings (15th privileged function).
    // Every person, Y too, has a mark of their own in A; the door is open when one gets it back.
    case "function app.my_reveals_today(uuid[])": {
      const listing = await revealMarks(w);
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select listing_id from app.my_reveals_today($1::uuid[])", [
          [listing],
        ]);
        return (rows.length > 0 ? "company" : null) as Seen;
      });
    }
    // Row ZL-7: two photos asked for by their source, one of the person's own unit and one of a colleague's. The door is open
    // when it says both are in a unit. Which unit goes with that only for a list agent, and only for their own (migration 081).
    case "function app.photos_by_source(uuid[])": {
      const { photo, listing } = await photoFixture(w);
      const other = who === "BA" ? "TL" : "BA";
      const [mine, theirs] = [crypto.randomUUID(), crypto.randomUUID()];
      await w.db.owner.query(
        `update listing_photos p set source_key = x.key
           from (values ($1::uuid, $2::uuid), ($3::uuid, $4::uuid)) x (id, key) where p.id = x.id`,
        [photo[who], mine, photo[other], theirs],
      );
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select * from app.photos_by_source($1::uuid[])", [
          [mine, theirs],
        ]);
        if (rows.length === 0) return null;
        const told = Object.fromEntries(
          (rows as { source_key: string; listing_id: string | null }[]).map((r) => [
            r.source_key,
            r.listing_id,
          ]),
        );
        const unit = who === "LA" || who === "X" ? listing[who] : null;
        const right = rows.length === 2 && told[mine] === unit && told[theirs] === null;
        return (right ? "company" : `?${JSON.stringify(told)}`) as Seen;
      });
    }
    // Row 13a: the names of the company's members, for anyone who views contacts (14th privileged function).
    // Row 19a: the admin log, read with viewAdminLog; the setup of the world wrote A's invitations into it.
    case "table admin_events select":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select company_id from admin_events");
        const r = rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        return (r.length > 0 ? "company" : null) as Seen;
      });
    case "function app.admin_log_people(uuid[])":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select user_id from app.admin_log_people($1)", [[w.id.LA]]);
        return (
          rows.length === 1 ? "company" : rows.length === 0 ? null : `?${rows.length}`
        ) as Seen;
      });
    case "function app.contact_members()":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select user_id from app.contact_members()");
        const ids = (rows as { user_id: string }[]).map((r) => r.user_id);
        if (ids.length === 0) return null;
        return (ids.length > 1 ? "company" : `?${ids.length}`) as Seen;
      });
    case "function app.contact_for_phone(text)":
      return ownerFree(w, who, door, async (c) => {
        const { rows } = await c.query("select app.contact_for_phone('0900000059') as id");
        if ((rows[0] as { id: string | null }).id === null)
          throw new Error("contact_for_phone: không tìm ra liên hệ đã có");
      });
    // Row ZL-3 (migration 074): whose number it is, for the unit whose owner is recorded by it.
    case "function app.contact_number_side(uuid, text)":
      return ownerFree(w, who, door, async (c) => {
        await c.query(
          "select app.contact_number_side('00000000-0000-4000-8000-0000000c0059', '0900000059')",
        );
      });
    // Row 15: the photo rows and their bytes. Reads count A's Public photos; writes go to a listing one keeps and to one
    // someone else of A keeps.
    case "table listing_photos select":
    case "table photo_bytes select": {
      await photoFixture(w);
      const table = door.split(" ")[1]!;
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query(`select company_id from ${table}`);
        const r = rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        return (r.length === 5 ? "company" : r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    }
    case "table listing_photos insert": {
      const f = await photoFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              `insert into listing_photos (${PHOTO_COLUMNS})
               values ($1, $2, 'Public', 'image/webp', 4, 3, 4, 3, 3, 3, $3)`,
              [A, f.listing[target], w.id[who]],
            )
          ).rowCount ?? 0,
      );
    }
    case "table listing_photos update": {
      const f = await photoFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query("update listing_photos set is_cover = true where id = $1", [
              f.photo[target],
            ])
          ).rowCount ?? 0,
      );
    }
    case "table photo_bytes insert": {
      // As the photo server writes: the bytes first, then the photo row, then the deferred link is checked.
      const f = await photoFixture(w);
      return ownOrCompany(w, who, async (c, target) => {
        const id = crypto.randomUUID();
        await c.query(
          "insert into photo_bytes (company_id, photo_id, variant, bytes) values ($1, $2, 'full', '\\x01')",
          [A, id],
        );
        await c.query(
          `insert into listing_photos (id, ${PHOTO_COLUMNS})
           values ($1, $2, $3, 'Public', 'image/webp', 4, 3, 4, 3, 3, 3, $4)`,
          [id, A, f.listing[target], w.id[who]],
        );
        await c.query("set constraints all immediate");
        return 1;
      });
    }
    case "table photo_bytes delete": {
      const f = await photoFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (await c.query("delete from photo_bytes where photo_id = $1", [f.photo[target]]))
            .rowCount ?? 0,
      );
    }
    // Row 16: share links and their units. Reads count A's links (one per person of A); writes add a link in one's own
    // name and in another person's, and a unit to one's own link and to another person's.
    case "table share_link select": {
      await shareFixture(w);
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select sender_id, company_id from share_link");
        const r = rows as { sender_id: string; company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        if (r.length === 5) return "company" as Seen;
        if (r.length === 1 && r[0]!.sender_id === w.id[who]) return "own" as Seen;
        return (r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    }
    case "table share_link_listing select": {
      const f = await shareFixture(w);
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select share_link_id, company_id from share_link_listing");
        const r = rows as { share_link_id: string; company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        if (r.length === 5) return "company" as Seen;
        if (r.length === 1 && r[0]!.share_link_id === f.link[who]) return "own" as Seen;
        return (r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    }
    case "table share_link insert":
      await shareFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              "insert into share_link (company_id, sender_id, code) values ($1, $2, $3)",
              [A, w.id[target], crypto.randomUUID().replaceAll("-", "").slice(0, 22)],
            )
          ).rowCount ?? 0,
      );
    case "table share_link_listing insert": {
      const f = await shareFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              `insert into share_link_listing (share_link_id, listing_id, company_id, position)
               values ($1, $2, $3, 1)`,
              [f.link[target], f.extra, A],
            )
          ).rowCount ?? 0,
      );
    }
    // Row 2c: the saved view table; each person keeps to their own views.
    case "table saved_view select": {
      await viewFixture(w);
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select user_id, company_id from saved_view");
        const r = rows as { user_id: string; company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        if (r.length === 5) return "company" as Seen;
        if (r.length === 1 && r[0]!.user_id === w.id[who]) return "own" as Seen;
        return (r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    }
    case "table saved_view insert":
      return viewWrite(
        w,
        who,
        async (c, ownerId) =>
          (
            await c.query(
              `insert into saved_view (company_id, user_id, screen, name, view)
             values ($1, $2, 'inventory', 'Mới', '{"filters":{},"sort":[],"grouped":false,"hidden":[]}')`,
              [A, ownerId],
            )
          ).rowCount ?? 0,
      );
    case "table saved_view update":
      return viewWrite(
        w,
        who,
        async (c, _ownerId, viewId) =>
          (await c.query("update saved_view set name = 'Đổi' where id = $1", [viewId])).rowCount ??
          0,
      );
    case "table saved_view delete":
      return viewWrite(
        w,
        who,
        async (c, _ownerId, viewId) =>
          (await c.query("delete from saved_view where id = $1", [viewId])).rowCount ?? 0,
      );
    // Row 18b (migration 044): the two privileged functions, tried on what one is in charge of and on someone else's.
    // Each try is rolled back, so the fixture stays at version 1.
    case "function app.erase_contact(uuid, integer, date)": {
      const f = await ownerFixture(w);
      return ownOrCompany(w, who, async (c, target) => {
        const { rows } = await c.query(
          "select code from app.erase_contact($1, 1, current_date - 1)",
          [f.mine[target]],
        );
        return (rows[0] as { code: string }).code === "ok" ? 1 : 0;
      });
    }
    // Row 18e (migration 049, replacing 045's app.removed_contact_for_phone): every removed contact of A found by its
    // whole number; the team lead's cell only.
    case "function app.removed_contacts_for_phone(text)": {
      await w.db.owner.query(
        `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member,
                               removed_at, removed_by)
         values ('00000000-0000-4000-8000-0000000c0068', $1, '[Tên] Chủ 68', '{Seller}', '0900000068', '0900000068',
                 $2, $2, now(), $2)
         on conflict (id) do nothing`,
        [w.A, w.id.LA],
      );
      return ownerFree(w, who, door, async (c) => {
        const { rows } = await c.query("select app.removed_contacts_for_phone('0900000068') as id");
        if (!rows.some((r) => (r as { id: string }).id === "00000000-0000-4000-8000-0000000c0068"))
          throw new Error("removed_contacts_for_phone: không tìm ra liên hệ đã gỡ");
      });
    }
    // Row ZL-7 (migration 081): the photos of a contact of A who was removed; the team lead's cell only, and nobody else is told
    // that there are any.
    case "function app.photo_keys_of_removed_contact(uuid)": {
      const gone = "00000000-0000-4000-8000-0000000c0081";
      await inboxFixture(w);
      await w.db.owner.query(
        `with who as (
           insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member,
                                 removed_at, removed_by)
           values ($3, $1, '[Tên] Chủ 81', '{Seller}', '0900000081', '0900000081', $2, $2, now(), $2)
           on conflict (id) do nothing returning id, company_id
         ), talk as (
           insert into conversations (company_id, channel_id, account, zalo_user, contact_id, last_in_seq)
           select who.company_id, c.id, 'x', 'u-81', who.id, 1
             from who join messaging_channels c on c.company_id = who.company_id returning id, company_id
         )
         insert into conversation_entries (company_id, conversation_id, kind, body, message_ref, picture_small, picture_large, photo_key)
         select company_id, id, 'in', 'photo', 'p-81', 'https://example.zdn.vn/s', 'https://example.zdn.vn/l', gen_random_uuid()
           from talk`,
        [w.A, w.id.LA, gone],
      );
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select app.photo_keys_of_removed_contact($1)", [gone]);
        return (
          rows.length === 1 ? "company" : rows.length === 0 ? null : `?${rows.length}`
        ) as Seen;
      });
    }
    // Row 18e (migration 049): before an erase, the removed contacts keeping a number of the contact are marked; the
    // team lead's cell only. The mark is tried inside a savepoint that is rolled back, so the fixture stays unmarked.
    case "function app.mark_same_number_for_erase(uuid, text, date)": {
      await w.db.owner.query(
        `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member,
                               removed_at, removed_by)
         values ('00000000-0000-4000-8000-0000000c0069', $1, '[Tên] Chủ 69', '{Seller}', '0900000069', '0900000069',
                 $2, $2, null, null),
                ('00000000-0000-4000-8000-0000000c0070', $1, '[Tên] Chủ 70', '{Seller}', '0900000069', '0900000069',
                 $2, $2, now(), $2)
         on conflict (id) do nothing`,
        [w.A, w.id.LA],
      );
      return ownerFree(w, who, door, async (c) => {
        await c.query("savepoint mark_try");
        const { rows } = await c.query(
          "select app.mark_same_number_for_erase('00000000-0000-4000-8000-0000000c0069', null, current_date - 1) as id",
        );
        await c.query("rollback to savepoint mark_try");
        if (!rows.some((r) => (r as { id: string }).id === "00000000-0000-4000-8000-0000000c0070"))
          throw new Error("mark_same_number_for_erase: không đánh dấu liên hệ đã gỡ cùng số");
      });
    }
    case "function app.remove_listing(uuid, integer)": {
      const f = await ownerFixture(w);
      return ownOrCompany(w, who, async (c, target) => {
        const { rows } = await c.query("select code from app.remove_listing($1, 1)", [
          f.listing[target],
        ]);
        return (rows[0] as { code: string }).code === "ok" ? 1 : 0;
      });
    }
    // Row 18d (migration 054): take a unit of A nobody keeps; the claim is one's own, so a list agent's cell is own.
    case "function app.claim_listing(uuid)": {
      await w.db.owner.query(
        `insert into listings (id, company_id, standard_status, list_price)
         values ('00000000-0000-4000-8000-0000000d1801', $1, 'Active', 3000000000)
         on conflict (id) do nothing`,
        [w.A],
      );
      return asPerson(w, who, w.A, async (c) => {
        const { rows } = await c.query("select code from app.claim_listing($1)", [
          "00000000-0000-4000-8000-0000000d1801",
        ]);
        const k = (rows[0] as { code: string }).code;
        return (k === "ok" ? "own" : k === "forbidden" ? null : `?${k}`) as Seen;
      });
    }
    // Row 18d (migration 054): move the unit LA keeps to nobody; any unit of the company, so the cell is company.
    case "function app.change_list_agent(uuid, uuid, uuid)": {
      const f = await ownerFixture(w);
      return asPerson(w, who, w.A, async (c) => {
        const { rows } = await c.query("select code from app.change_list_agent($1, $2, null)", [
          f.listing["LA"],
          w.id.LA,
        ]);
        const k = (rows[0] as { code: string }).code;
        return (k === "ok" ? "company" : k === "forbidden" ? null : `?${k}`) as Seen;
      });
    }
    // Row ZL-1 (migration 064): the brokerage's messaging channel and its scan.
    case "table messaging_channels select":
    case "table messaging_channels insert (company_id)":
    case "table messaging_channels update (state)":
    case "table messaging_channels update (state_at)":
    case "table messaging_channels update (expired_reason)":
    case "table messaging_channels update (account_name)":
    case "table messaging_channels update (disconnected_by)":
    case "table messaging_channels update (disconnected_at)":
    case "table messaging_channel_codes select":
    case "table messaging_channel_codes insert (company_id)":
    case "table messaging_channel_codes insert (channel_id)":
    case "table messaging_channel_codes insert (requested_by)":
    case "table messaging_channel_codes update":
    case "function app.messaging_clean_codes()":
      return channelDoor(w, who, door);
    case "function app.conversation_assignees()":
      return ownerFree(w, who, door, async (c) => {
        await c.query("select * from app.conversation_assignees()");
      });
    default:
      // Row ZL-6 (migration 085): what is read from an owner's reply.
      if (
        /^table owner_reply_|^function app\.(owner_has_unit_elsewhere|reply_names_to_hide|reply_all_owners)\(/.test(
          door,
        )
      )
        return replyDoor(w, who, door);
      throw new Error(`csdl-theo-bang: không biết đo cửa ${door}`);
  }
}

/** Every live database door × every role of A, and X with a session in A like a ListAgent. */
async function checkDbCells(
  w: World,
  table: readonly ActionSpec[],
  only?: (door: string) => boolean,
): Promise<{ matched: number; total: number; failures: string[] }> {
  const failures: string[] = [];
  let matched = 0;
  let total = 0;
  const seen = new Map<string, Seen>();
  const look = async (who: Person, door: string) => {
    const key = `${who}|${door}`;
    if (!seen.has(key)) seen.set(key, await observe(w, who, door));
    return seen.get(key)!;
  };
  for (const a of liveRows(table)) {
    for (const door of a.doors.db) {
      if (only && !only(door)) continue;
      for (const who of FOUR) {
        total += 1;
        const want = doorScope(table, door, ROLE_OF[who], "db");
        const got = await look(who, door);
        if (got === want) matched += 1;
        else
          failures.push(
            `csdl-theo-bang: ${a.name} × ${ROLE_OF[who]} (cửa ${door}: muốn ${want}, thấy ${got})`,
          );
      }
      const x = await look("X", door);
      const la = doorScope(table, door, "ListAgent", "db");
      if (x !== la)
        failures.push(`csdl-theo-bang: X × ${a.name} (cửa ${door}: muốn ${la}, thấy ${x})`);
    }
  }
  return { matched, total, failures };
}

/** The table with one cell changed: inviteMember × TeamLead allowed company-wide. */
const changedCell: readonly ActionSpec[] = ACTIONS.map((a) =>
  a.name === "inviteMember" ? { ...a, scope: { ...a.scope, TeamLead: "company" as const } } : a,
);

describe("csdl-theo-bang", () => {
  it("every database door × every role matches its cell", async () => {
    const w = await make("csdl");
    const r = await checkDbCells(w, ACTIONS);
    console.log(`csdl-theo-bang: ${r.matched}/${r.total} ô khớp`);
    expect(r.failures).toEqual([]);
    expect(r.total).toBe(DB_CELLS);
    expect(r.matched).toBe(DB_CELLS);
  });

  it("break pha-thu-doi-o: one cell changed in a copy of the table names it", async () => {
    const w = await make("csdl_doi_o");
    const r = await checkDbCells(w, changedCell);
    expect(r.failures.map((f) => f.split(" (")[0])).toEqual([
      "csdl-theo-bang: inviteMember × TeamLead",
    ]);
  });

  it("break pha-thu-cot-luat-ho: without the updateListing rule of listing_units the company admin moves a unit", async () => {
    const w = await make("csdl_cot_ho");
    await w.db.owner.query("drop policy listing_units_update_by_permission on listing_units");
    const r = await checkDbCells(w, ACTIONS, (d) => d.startsWith("table listing_units update ("));
    expect(r.failures.map((f) => f.split(" (")[0])).toEqual([
      "csdl-theo-bang: updateListing × CompanyAdmin",
      "csdl-theo-bang: updateListing × CompanyAdmin",
    ]);
    expect(r.failures[0]).toContain("(cửa table listing_units update (upi)");
  });

  it("break: one line of one conversation hidden from everybody is seen at every role that reads lines", async () => {
    const w = await make("pha_mot_dong");
    // Read column by column since row ZL-8a: this column stands for the line.
    const door = "table conversation_entries select (kind)";
    expect(
      ACTIONS.flatMap((a) => a.doors.db),
      "no such door, so nothing below would be asked",
    ).toContain(door);
    const only = (d: string) => d === door;
    expect((await checkDbCells(w, ACTIONS, only)).failures).toEqual([]);
    const f = await inboxFixture(w);
    await w.db.owner.query(
      `create policy hidden on conversation_entries as restrictive for select to quy_hang_app
         using (not (conversation_id = '${f.conversation["LA"]}' and kind = 'out'))`,
    );
    const { failures } = await checkDbCells(w, ACTIONS, only);
    expect(failures.length).toBeGreaterThan(0);
    for (const failure of failures) expect(failure).toContain("3 of 4 lines");
  });

  it("break pha-thu-allowed-moi-san: roles of every company leak into A", async () => {
    const w = await make("csdl_moi_san", "allowed-moi-san");
    const r = await checkDbCells(w, ACTIONS);
    expect(r.failures.map((f) => f.split(" (")[0])).toContain("csdl-theo-bang: X × listMembers");
  });
});

// ---- ban-chep-khop-bang: app.permissions is the live cells of the generated table

async function checkCopy(w: World): Promise<string[]> {
  const { rows } = await w.db.owner.query<{ action: string; role: string; scope: string }>(
    "select action, role, scope from app.permissions",
  );
  const db = new Set(rows.map((r) => `${r.action} × ${r.role} = ${r.scope}`));
  const gen = new Set(
    liveRows().flatMap((a) =>
      Object.entries(a.scope).map(([role, scope]) => `${a.name} × ${role} = ${scope}`),
    ),
  );
  return [
    ...[...gen]
      .filter((x) => !db.has(x))
      .map((x) => `ban-chep-khop-bang: thiếu ${x.split(" = ")[0]}`),
    ...[...db]
      .filter((x) => !gen.has(x))
      .map((x) => `ban-chep-khop-bang: thừa ${x.split(" = ")[0]}`),
  ];
}

describe("ban-chep-khop-bang", () => {
  it("the database copy has exactly the live cells", async () => {
    const w = await make("ban_chep");
    expect(await checkCopy(w)).toEqual([]);
  });

  it("break pha-thu-ban-chep-lech: a missing row is named", async () => {
    const w = await make("ban_chep_lech");
    await w.db.owner.query(
      "delete from app.permissions where action = 'listMembers' and role = 'CompanyAdmin'",
    );
    expect(await checkCopy(w)).toEqual(["ban-chep-khop-bang: thiếu listMembers × CompanyAdmin"]);
  });
});

// ---- quyen-csdl-ngoai-bang: every privilege of the API role is a door of the table or exempt

async function apiRolePrivileges(w: World): Promise<string[]> {
  const fns = await w.db.owner.query<{ door: string }>(`
    select format('function %s.%s(%s)', n.nspname, p.proname, oidvectortypes(p.proargtypes)) as door
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'app', 'identity') and has_function_privilege('quy_hang_app', p.oid, 'EXECUTE')`);
  const tables = await w.db.owner.query<{ door: string }>(`
    select format('table %s %s', case when n.nspname = 'public' then c.relname::text else n.nspname || '.' || c.relname end,
                  lower(q)) as door
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    cross join unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE']) q
    where n.nspname in ('public', 'app', 'identity') and c.relkind in ('r', 'p', 'v', 'm', 'f')
      and c.relname <> 'schema_migrations' and has_table_privilege('quy_hang_app', c.oid, q)`);
  // Row 9f: a privilege granted on some columns only. A table-wide privilege already covers every column, so only the
  // columns of a table the role lacks that privilege on are column doors.
  const columns = await w.db.owner.query<{ door: string }>(`
    select format('table %s %s (%s)', case when n.nspname = 'public' then c.relname::text else n.nspname || '.' || c.relname end,
                  lower(q), a.attname) as door
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
    cross join unnest(array['SELECT', 'INSERT', 'UPDATE', 'REFERENCES']) q
    where n.nspname in ('public', 'app', 'identity') and c.relkind in ('r', 'p', 'v', 'm', 'f')
      and c.relname <> 'schema_migrations'
      and has_column_privilege('quy_hang_app', c.oid, a.attnum, q)
      and not has_table_privilege('quy_hang_app', c.oid, q)`);
  return [...fns.rows, ...tables.rows, ...columns.rows].map((r) => r.door).sort();
}

function checkPrivileges(
  found: string[],
  table: readonly ActionSpec[],
  exempt: readonly { door: string; reads: readonly string[] }[],
): string[] {
  const failures: string[] = [];
  const exemptDb = exempt.filter((e) => /^(function|table) /.test(e.door));
  const want = [...EXEMPT_DB].sort();
  const have = exemptDb.map((e) => e.door).sort();
  if (JSON.stringify(want) !== JSON.stringify(have)) {
    const diff = [
      ...have.filter((d) => !want.includes(d)),
      ...want.filter((d) => !have.includes(d)),
    ];
    failures.push(
      `quyen-csdl-ngoai-bang: tập miễn khác tập viết trước: ${diff.map((d) => d.replace(/^function /, "").replace(/\(.*$/, "")).join(", ")}`,
    );
  }
  const declared = new Set([
    ...liveRows(table).flatMap((a) => a.doors.db),
    ...exemptDb.flatMap((e) => [e.door, ...e.reads]),
  ]);
  for (const door of found)
    if (!declared.has(door)) failures.push(`quyen-csdl-ngoai-bang: ${door}`);
  const real = new Set(found);
  for (const door of declared)
    if (!real.has(door)) failures.push(`quyen-csdl-ngoai-bang: khai mà không có: ${door}`);
  return failures;
}

// Row ZL-6: the switch is one row for each brokerage. Counted here by itself, for in the table above a row read by somebody whom
// no action lets read it, and no row at all, could look alike.
describe("cong-tac-doc-tin", () => {
  it("whoever reads conversations or the channel reads the switch of their own brokerage and no other; the count of the day is not the lead's", async () => {
    const w = await make("cong_tac");
    await replyFixture(w);
    const seen = async (who: Person, table: string) =>
      asPerson(w, who, w.A, async (c) =>
        (await c.query(`select company_id from ${table}`)).rows.map(
          (row) => (row as { company_id: string }).company_id,
        ),
      );
    for (const who of ["LA", "TL", "CA"] as const)
      expect(await seen(who, "owner_reply_switches"), who).toEqual([w.A]);
    expect(await seen("BA", "owner_reply_switches"), "BA").toEqual([]);
    for (const who of ["LA", "CA"] as const)
      expect(await seen(who, "owner_reply_call_days"), who).toEqual([w.A]);
    for (const who of ["TL", "BA"] as const)
      expect(await seen(who, "owner_reply_call_days"), who).toEqual([]);
  });
});

describe("quyen-csdl-ngoai-bang", () => {
  it("every function and table privilege of the API role is in the table or exempt, and every declared door is real", async () => {
    const w = await make("quyen");
    const found = await apiRolePrivileges(w);
    console.log(`quyen-csdl-ngoai-bang: ${found.length} quyền của vai API`);
    expect(checkPrivileges(found, ACTIONS, PERMISSION_EXEMPT)).toEqual([]);
  });

  it("break pha-thu-mien-them: an extra exempt door is named", async () => {
    const w = await make("quyen_mien");
    const exempt = [
      ...PERMISSION_EXEMPT,
      { door: "function app.member_invite(text, text, text[])", reason: "x", reads: [] },
    ];
    expect(checkPrivileges(await apiRolePrivileges(w), ACTIONS, exempt)).toContain(
      "quyen-csdl-ngoai-bang: tập miễn khác tập viết trước: app.member_invite",
    );
  });

  it("break pha-thu-ham-moi: a new function the API role may run is named", async () => {
    const w = await make("quyen_ham");
    await w.db.owner.query(
      "create function app.thu_ghi() returns void language sql as $$ select $$",
    );
    await w.db.owner.query("grant execute on function app.thu_ghi() to quy_hang_app");
    expect(checkPrivileges(await apiRolePrivileges(w), ACTIONS, PERMISSION_EXEMPT)).toContain(
      "quyen-csdl-ngoai-bang: function app.thu_ghi()",
    );
  });

  it("the column privileges of the API role are exactly the four column doors of updateListing, the nineteen of viewContacts, the call count of importListings, the three a company project is added with, the three it is joined with, the ten of the messaging channel and the eight of the inbox, what row ZL-8a leaves readable of the conversations, their lines and the marks of Zalo, and the seven a unit sent to a buyer is written with", async () => {
    const w = await make("quyen_cot");
    expect(
      (await apiRolePrivileges(w)).filter((d) => d.endsWith(")") && d.startsWith("table ")),
    ).toEqual([
      "table company_pending_subdivisions insert (company_id)",
      "table company_pending_subdivisions insert (name)",
      "table company_pending_subdivisions insert (name_key)",
      "table company_pending_subdivisions update (matched_at)",
      "table company_pending_subdivisions update (subdivision_key)",
      "table company_pending_subdivisions update (unlinked_at)",
      "table contacts select (company_id)",
      "table contacts select (contact_types)",
      "table contacts select (created_at)",
      "table contacts select (created_by)",
      "table contacts select (email)",
      "table contacts select (erase_due_on)",
      "table contacts select (full_name)",
      "table contacts select (id)",
      "table contacts select (lead_source)",
      "table contacts select (merged_into)",
      "table contacts select (notes)",
      "table contacts select (owner_member)",
      "table contacts select (phone_count)",
      "table contacts select (phone_tail)",
      "table contacts select (removed_at)",
      "table contacts select (removed_by)",
      "table contacts select (updated_at)",
      "table contacts select (updated_by)",
      "table contacts select (version)",
      "table conversation_cards insert (company_id)",
      "table conversation_cards insert (entry_id)",
      "table conversation_cards insert (for_buyer)",
      "table conversation_cards insert (listing_id)",
      "table conversation_cards insert (mark)",
      "table conversation_cards insert (position)",
      "table conversation_cards insert (text)",
      "table conversation_entries insert (author_name)",
      "table conversation_entries insert (author_user_id)",
      "table conversation_entries insert (company_id)",
      "table conversation_entries insert (conversation_id)",
      "table conversation_entries insert (kind)",
      "table conversation_entries insert (request_id)",
      "table conversation_entries insert (text)",
      "table conversation_entries select (about_name)",
      "table conversation_entries select (about_user_id)",
      "table conversation_entries select (arrived_at)",
      "table conversation_entries select (author_name)",
      "table conversation_entries select (author_user_id)",
      "table conversation_entries select (body)",
      "table conversation_entries select (caption)",
      "table conversation_entries select (company_id)",
      "table conversation_entries select (conversation_id)",
      "table conversation_entries select (cut)",
      "table conversation_entries select (delivery)",
      "table conversation_entries select (id)",
      "table conversation_entries select (kind)",
      "table conversation_entries select (listing_id)",
      "table conversation_entries select (message_ref)",
      "table conversation_entries select (number_id)",
      "table conversation_entries select (owner_contact_id)",
      "table conversation_entries select (photo_index)",
      "table conversation_entries select (photo_key)",
      "table conversation_entries select (photo_set)",
      "table conversation_entries select (picture_gone_at)",
      "table conversation_entries select (picture_large)",
      "table conversation_entries select (picture_small)",
      "table conversation_entries select (request_id)",
      "table conversation_entries select (seq)",
      "table conversation_entries select (text)",
      "table conversation_entries select (told_apart)",
      "table conversation_entries select (transaction_side)",
      "table conversation_entries select (why)",
      "table conversation_entries select (wrote_at)",
      "table conversation_entries update (picture_gone_at)",
      "table conversation_photos insert (added_by)",
      "table conversation_photos insert (company_id)",
      "table conversation_photos insert (entry_id)",
      "table conversation_photos insert (photo_id)",
      "table conversation_sides update (status)",
      "table conversations select (account)",
      "table conversations select (channel_id)",
      "table conversations select (claimed_phone)",
      "table conversations select (claimed_result)",
      "table conversations select (company_id)",
      "table conversations select (contact_id)",
      "table conversations select (id)",
      "table conversations select (phone_changed_at)",
      "table conversations select (saved_contact)",
      "table conversations select (zalo_user)",
      "table conversations update (status)",
      "table import_ai_call_days update (calls)",
      "table listing_pending_units update (moved_at)",
      "table listing_pending_units update (open)",
      "table listing_units update (open)",
      "table listing_units update (upi)",
      "table messaging_channel_codes insert (channel_id)",
      "table messaging_channel_codes insert (company_id)",
      "table messaging_channel_codes insert (requested_by)",
      "table messaging_channels insert (company_id)",
      "table messaging_channels update (account_name)",
      "table messaging_channels update (disconnected_at)",
      "table messaging_channels update (disconnected_by)",
      "table messaging_channels update (expired_reason)",
      "table messaging_channels update (state)",
      "table messaging_channels update (state_at)",
      "table messaging_relations select (account)",
      "table messaging_relations select (company_id)",
      "table messaging_relations select (confirmed_at)",
      "table messaging_relations select (contact_id)",
      "table messaging_relations select (conversation_id)",
      "table messaging_relations select (found_at)",
      "table messaging_relations select (id)",
      "table messaging_relations select (invite_task)",
      "table messaging_relations select (invited_at)",
      "table messaging_relations select (looked_at)",
      "table messaging_relations select (relation)",
      "table messaging_relations select (result)",
      "table owner_reply_call_days update (calls)",
      "table owner_reply_records update (call_id)",
      "table owner_reply_records update (edited)",
      "table owner_reply_records update (price)",
      "table owner_reply_suggestions update (from_seq)",
      "table owner_reply_suggestions update (outcome)",
      "table owner_reply_suggestions update (price)",
      "table owner_reply_suggestions update (price_bare)",
      "table owner_reply_suggestions update (read_lines)",
      "table owner_reply_suggestions update (reads)",
      "table owner_reply_suggestions update (recorded_to_seq)",
      "table owner_reply_suggestions update (started_at)",
      "table owner_reply_suggestions update (state)",
      "table owner_reply_switches update (changed_at)",
      "table owner_reply_switches update (changed_by)",
      "table owner_reply_switches update (changed_name)",
      "table owner_reply_switches update (reading)",
    ]);
  });

  it("break pha-thu-cot-them: a column granted to the API role without a door is named", async () => {
    const w = await make("quyen_cot_them");
    await w.db.owner.query("grant update (company_id) on listing_units to quy_hang_app");
    expect(checkPrivileges(await apiRolePrivileges(w), ACTIONS, PERMISSION_EXEMPT)).toEqual([
      "quyen-csdl-ngoai-bang: table listing_units update (company_id)",
    ]);
  });

  it("break pha-thu-cot-khai-khong-co: a column door with no column grant is named", async () => {
    const w = await make("quyen_cot_khai");
    const table = ACTIONS.map((a) =>
      a.name === "updateListing"
        ? { ...a, doors: { ...a.doors, db: [...a.doors.db, "table listings update (list_price)"] } }
        : a,
    );
    expect(checkPrivileges(await apiRolePrivileges(w), table, PERMISSION_EXEMPT)).toEqual([
      "quyen-csdl-ngoai-bang: khai mà không có: table listings update (list_price)",
    ]);
  });

  it("break pha-thu-cap-insert: a new table privilege is named", async () => {
    const w = await make("quyen_insert");
    await w.db.owner.query("grant insert on companies to quy_hang_app");
    expect(checkPrivileges(await apiRolePrivileges(w), ACTIONS, PERMISSION_EXEMPT)).toEqual([
      "quyen-csdl-ngoai-bang: table companies insert",
    ]);
  });
});

// ---- quan-tri-nguoi-qua-bang: the people functions ask the table, and behave as before

async function checkPeopleFunctions(w: World): Promise<{ scanned: number; failures: string[] }> {
  const failures: string[] = [];
  const { rows } = await w.db.owner.query<{ name: string; def: string }>(`
    select p.proname as name, pg_get_functiondef(p.oid) as def
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('app', 'identity') and has_function_privilege('quy_hang_app', p.oid, 'EXECUTE')`);
  for (const f of rows)
    if (/is_admin/.test(f.def))
      failures.push(`quan-tri-nguoi-qua-bang: ${f.name} còn kiểm vai tự viết`);
  for (const name of ["member_list", "member_invite", "member_set_roles"]) {
    const f = rows.find((r) => r.name === name);
    if (!f || !/app\.allowed\('/.test(f.def))
      failures.push(`quan-tri-nguoi-qua-bang: ${name} không hỏi bảng quyền`);
  }
  for (const door of [
    "function app.member_list()",
    "function app.member_invite(text, text, text[])",
    "function app.member_set_roles(uuid, text[])",
  ]) {
    if ((await observe(w, "CA", door)) !== "company")
      failures.push(`quan-tri-nguoi-qua-bang: Quản trị sàn bị từ chối ở ${door}`);
    if ((await observe(w, "LA", door)) !== null)
      failures.push(`quan-tri-nguoi-qua-bang: Đầu chủ được ${door}`);
  }
  return { scanned: rows.length, failures };
}

describe("quan-tri-nguoi-qua-bang", () => {
  it("no function the API role may run checks the admin role by itself; the three ask app.allowed and behave as before", async () => {
    const w = await make("quan_tri");
    const r = await checkPeopleFunctions(w);
    console.log(`quan-tri-nguoi-qua-bang: đã quét ${r.scanned} hàm`);
    expect(r.failures).toEqual([]);
    // Twelve, plus row 11's app.import_list_agents (migration 016, REVIEWED_DEFINERS above): thirteen; plus row 13's
    // app.contact_for_phone (privileged, REVIEWED_DEFINERS) and app.listing_kept_by_me (the caller's rights): fifteen;
    // plus row 13a's app.contact_phones and app.contact_members (privileged, REVIEWED_DEFINERS): seventeen; plus row
    // 19a's app.admin_log_people (privileged, REVIEWED_DEFINERS; the trigger function is not the API role's): eighteen;
    // plus row 14's app.my_reveals_today (privileged, REVIEWED_DEFINERS; migration 031): nineteen; plus row 18a's lock,
    // unlock and four handover functions (privileged, REVIEWED_DEFINERS; migration 038): twenty-five; plus
    // row 18b's app.erase_contact and app.remove_listing (privileged, REVIEWED_DEFINERS; migration 044): twenty-seven;
    // plus row 18b's app.removed_contact_for_phone (privileged, REVIEWED_DEFINERS; migration 045): twenty-eight; row
    // 18e's migration 049 drops it and adds app.removed_contacts_for_phone and app.mark_same_number_for_erase
    // (privileged, REVIEWED_DEFINERS): twenty-nine; plus row 18c's app.member_remove (privileged, REVIEWED_DEFINERS;
    // migration 050; its guard trigger function is not the API role's): thirty; plus row 18d's app.claim_listing and
    // app.change_list_agent (privileged, REVIEWED_DEFINERS; migration 054; its keeper trigger function runs as the
    // caller): thirty-two; plus row ZL-1's app.messaging_service_report and app.messaging_service_work (privileged,
    // REVIEWED_DEFINERS; migration 064) and app.messaging_clean_codes (the caller's rights): thirty-five; plus row
    // NT-D's app.catalog_units_on_offer and app.pending_units_on_offer (the caller's rights; migration 067): thirty-seven;
    // plus row DT-11's app.pending_units_moved (the caller's rights; migration 070): thirty-eight;
    // plus row ZL-2's app.messaging_place_task, app.messaging_read_task, app.messaging_state and app.messaging_link_found
    // (privileged, REVIEWED_DEFINERS; migration 072) and app.my_owner_contacts (the caller's rights): forty-three;
    // plus row ZL-4's app.messaging_member_names (privileged, REVIEWED_DEFINERS; migration 073) and
    // app.messaging_days_since (the caller's rights): forty-five.
    // plus row ZL-3's app.contact_number_side and app.my_conversations (privileged, REVIEWED_DEFINERS; migration 074): forty-seven;
    // plus its five of migration 075 (messaging_assign, messaging_here, conversation_assignees, conversation_people,
    // conversation_units): fifty-two; plus app.conversations_of_removed_contacts (migration 074, the same row rules): fifty-three;
    // plus its four of migration 076 (messaging_claim, messaging_call_card, messaging_confirm, conversation_lock): fifty-seven;
    // plus row ZL-3's one of migration 077 (messaging_claimed_is), counted last: one more than the words below say;
    // plus row ZL-5's app.messaging_may_send (privileged, REVIEWED_DEFINERS; migration 078): fifty-eight;
    // plus row ZL-7's app.photos_by_source (privileged, REVIEWED_DEFINERS; migration 080; its erase function is no role's):
    // fifty-nine; its four functions of the card of a unit (the caller's rights; migration 081): sixty-three; its
    // app.photo_keys_of_removed_contact (privileged, REVIEWED_DEFINERS; migration 081): sixty-four;
    // plus row ZL-8a's app.my_buyer_contacts (082), my_conversation_sides, messaging_wrote, messaging_unclear,
    // messaging_set_entry_side, conversation_given, conversation_set_aside and messaging_inviters (083), and
    // messaging_merge_notice (084), each privileged and in REVIEWED_DEFINERS: seventy-three;
    // plus row ZL-5's app.messaging_stored (privileged, REVIEWED_DEFINERS; migration 079): seventy-four.
    // plus row ZL-6's app.owner_has_unit_elsewhere and app.reply_names_to_hide (privileged, REVIEWED_DEFINERS; two files 085), and
    // app.reply_all_owners between the two rows (privileged, REVIEWED_DEFINERS; migration 086): three more;
    // plus row ZL-8's app.listing_read_by_me (the caller's rights; migration 086): seventy-eight.
    expect(r.scanned).toBe(79);
  });

  it("the rule of Member points at the permission table", () => {
    const yaml = readFileSync(join(process.cwd(), "ontology/entities/Member.yaml"), "utf8");
    const rule = yaml.split("- id: company-admin-manages-people")[1]?.split("- id:")[0] ?? "";
    expect(rule).toContain("implemented_in: db/migrations/006_bang_quyen_theo_vai.sql");
    expect(rule).toContain("ontology/actions.yaml");
  });

  it("break: member_invite back to its own role check is named", async () => {
    const w = await make("quan_tri_pha", "moi-kiem-vai-tu-viet");
    expect((await checkPeopleFunctions(w)).failures).toContain(
      "quan-tri-nguoi-qua-bang: member_invite còn kiểm vai tự viết",
    );
  });
});

// ---- bang-thanh-vien-chi-dong-minh: the members table read straight under the API role

async function checkMemberRows(w: World): Promise<string[]> {
  const failures: string[] = [];
  const rowsOf = (who: Person, company: string) =>
    asPerson(
      w,
      who,
      company,
      async (c) =>
        (await c.query("select user_id, company_id from company_members")).rows as {
          user_id: string;
          company_id: string;
        }[],
    );
  const want: [Person, string, number, string][] = [
    ["LA", w.A, 1, "ListAgent"],
    ["BA", w.A, 1, "BuyerAgent"],
    ["TL", w.A, 1, "TeamLead"],
    ["X", w.A, 1, "X"],
    ["CA", w.A, 5, "CompanyAdmin"],
    ["Y", w.B, 2, "Y"],
  ];
  for (const [who, company, n, label] of want) {
    const rows = await rowsOf(who, company);
    if (rows.some((r) => r.company_id !== company))
      failures.push(`bang-thanh-vien-chi-dong-minh: ${label} thấy dòng sàn khác`);
    else if (rows.length !== n || (n === 1 && rows[0]!.user_id !== w.id[who]))
      failures.push(`bang-thanh-vien-chi-dong-minh: ${label} thấy ${rows.length} dòng`);
  }
  return failures;
}

describe("bang-thanh-vien-chi-dong-minh", () => {
  it("each person reads their own row; the company admin reads the whole company; nobody reads another company", async () => {
    expect(await checkMemberRows(await make("thanh_vien"))).toEqual([]);
  });

  it("break pha-thu-doc-moi-dong: without the role condition a ListAgent reads every row", async () => {
    const w = await make("thanh_vien_pha");
    await w.db.owner.query("drop policy company_members_by_permission on company_members");
    expect(await checkMemberRows(w)).toContain(
      "bang-thanh-vien-chi-dong-minh: ListAgent thấy 5 dòng",
    );
  });
});

// ---- thoa-thuan-chi-quan-tri: only manageAgreements adds or changes an agreement

async function checkAgreements(w: World): Promise<string[]> {
  const failures: string[] = [];
  const label: Record<Person, string> = {
    LA: "ListAgent",
    BA: "BuyerAgent",
    TL: "TeamLead",
    CA: "CompanyAdmin",
    X: "X",
    Y: "Y",
  };
  for (const who of ["LA", "BA", "TL", "CA", "X"] as const) {
    const may = who === "CA";
    const add = await observe(w, who, "table agreements insert");
    const change = await observe(w, who, "table agreements update");
    if (may && add !== "company")
      failures.push(`thoa-thuan-chi-quan-tri: ${label[who]} không thêm được thoả thuận`);
    if (!may && add !== null)
      failures.push(`thoa-thuan-chi-quan-tri: ${label[who]} thêm được thoả thuận`);
    if (may && change !== "company")
      failures.push(`thoa-thuan-chi-quan-tri: ${label[who]} không sửa được thoả thuận`);
    if (!may && change !== null)
      failures.push(`thoa-thuan-chi-quan-tri: ${label[who]} sửa được thoả thuận`);
    const read = await observe(w, who, "table agreements select");
    const role: Role = who === "X" ? "ListAgent" : ROLE_OF[who];
    if (read !== doorScope(ACTIONS, "table agreements select", role, "db"))
      failures.push(`thoa-thuan-chi-quan-tri: ${label[who]} đọc thoả thuận khác ô readAgreements`);
  }
  const fromB = await asPerson(
    w,
    "Y",
    w.B,
    async (c) =>
      (await c.query("update agreements set status = 'paused' where id = $1", [w.agreementA]))
        .rowCount,
  );
  if (fromB !== 0)
    failures.push("thoa-thuan-chi-quan-tri: Quản trị sàn B sửa được thoả thuận của A");
  const { rows } = await w.db.owner.query<{ n: string; s: string }>(
    "select count(*) as n, max(status) as s from agreements where company_id = $1",
    [w.A],
  );
  if (rows[0]!.n !== "1" || rows[0]!.s !== "active")
    failures.push("thoa-thuan-chi-quan-tri: thoả thuận của A đã đổi");
  return failures;
}

describe("thoa-thuan-chi-quan-tri", () => {
  it("only the company admin adds and changes; reads follow readAgreements; another company changes nothing", async () => {
    expect(await checkAgreements(await make("thoa_thuan"))).toEqual([]);
  });

  it("break pha-thu-thoa-thuan-mo: without the role condition a ListAgent adds one", async () => {
    const w = await make("thoa_thuan_pha");
    await w.db.owner.query("drop policy agreements_insert_by_permission on agreements");
    expect(await checkAgreements(w)).toContain(
      "thoa-thuan-chi-quan-tri: ListAgent thêm được thoả thuận",
    );
  });
});

// ---- bang-quyen-dung-chung: a shared catalog the API role only reads; no new privileged function

/**
 * Privileged functions added after migration 005 that a person reviewed, each with its decision. Row 11 (migration
 * 016): the list agents a company-wide importer picks from — ids and names only (owner's choice «Cho thấy (lối A)»,
 * _acceptance/nhap-excel/decisions.jsonl d-20261117T064233Z-63; isolation case 19 names it). Row 13 (migration 022): the
 * id of the company's contact for one number — Hỏi-3, approved at the scope gate (_acceptance/so-chu-nha/decisions.jsonl
 * d-20261204T233728Z-10); isolation case 19 names it. Row 13a (migration 028): the numbers of one contact for a person who
 * may see them — Hỏi-1 lối D, approved at the scope gate (_acceptance/lien-he-tren-luoi/decisions.jsonl
 * d-20261207T063929Z-32); isolation case 19 names it. Row 19a (migration 032): the triggers' one writer of the admin
 * log and the names of the people in it for a reader of the log — Hỏi-8, the owner's word at Gate 1.5
 * (_acceptance/bang-quyen-va-nhat-ky/decisions.jsonl d-20261209T081725Z-38); isolation case 19 names both. Row 14
 * (migration 031): the caller's own reveal marks of today, as listing and time — in the plan the owner approved at
 * Gate 1.5 (_acceptance/hom-nay/decisions.jsonl d-20261209T014624Z-45); isolation cases 19 and 38 name it. Row 18b
 * (migration 044): erasing a contact's name and number with its merge chain, and removing a listing created by mistake —
 * Hỏi-1, Hỏi-5, Hỏi-8, the owner's word at the scope gate and Gate 1.5 (_acceptance/sua-go-xoa-du-lieu/decisions.jsonl
 * d-20261213T205504Z-37, -42) and the supervisor's five rules (G 14/12); isolation cases 19, 43 and 44 name them.
 * Row 18b (migration 045): the id of a removed contact for a team lead's whole number — Hỏi-10 and Hỏi-12, the owner's
 * word of 2026-12-14 (d-20261214T012149Z-69); isolation cases 19 and 45 name it.
 */
const REVIEWED_DEFINERS = [
  "app.import_list_agents",
  "app.contact_for_phone",
  "app.contact_phones",
  "app.contact_members",
  "app.admin_event_record",
  "app.admin_log_people",
  "app.my_reveals_today",
  // Row 18a (migration 038): the company of the session, empty for a locked person; lock and unlock; the handover
  // list, its recipients, the handover and its undo — in the plan the owner approved at Gate 1.5
  // (_acceptance/khoa-nguoi-ban-giao/decisions.jsonl d-20261213T220250Z-25); isolation case 19 names them.
  "app.current_company_id",
  "app.member_lock",
  "app.member_unlock",
  "app.handover_list",
  "app.handover_recipients",
  "app.member_hand_over",
  "app.member_hand_over_undo",
  // Row 18b (migrations 044 and 045): erasing a contact's name and number, removing a listing, and finding a removed
  // contact by its whole number — in the plan the owner approved at Gate 1.5
  // (_acceptance/sua-go-xoa-du-lieu/decisions.jsonl d-20261213T220258Z-42, Hỏi-12 at d-20261214T012149Z-69).
  "app.erase_contact",
  "app.remove_listing",
  // Row 18e (migration 049): every removed contact of a number, replacing 045's app.removed_contact_for_phone, and the
  // same-number mark before an erase — approved by the owner at Gate 1
  // (_acceptance/xoa-du-lieu-khong-sot/decisions.jsonl xoa-du-lieu-khong-sot#d-20261217T020756Z-18).
  "app.removed_contacts_for_phone",
  "app.mark_same_number_for_erase",
  // Row 18c (migration 050): removing a locked member who holds nothing, and the guard trigger that refuses a removed
  // member as keeper of a listing or owner of a contact — approved by the owner at Gate 1
  // (_acceptance/go-thanh-vien/contract.md, approved 2026-12-17).
  "app.member_remove",
  "app.member_not_removed_guard",
  // Row 18d (migration 054): app.claim_listing(uuid), a list agent takes a unit nobody keeps, and
  // app.change_list_agent(uuid, uuid, uuid), a team lead changes who keeps a unit — in the plan the owner approved at
  // Gate 1.5 (_acceptance/nhan-can-va-doi-nguoi-giu/decisions.jsonl nhan-can-va-doi-nguoi-giu#d-20261218T133740Z-22).
  "app.claim_listing",
  "app.change_list_agent",
  // Row ZL-1 (migration 064): what the messaging service reports and what it is given to do, on the two messaging tables
  // only — in the plan the owner approved at Gate 1.5 (_acceptance/noi-zalo-cua-san/decisions.jsonl
  // noi-zalo-cua-san#d-20261222T034708Z-34).
  "app.messaging_service_report",
  "app.messaging_service_work",
  // Row ZL-2 (migration 072): a person places, reads and links a task and reads how the connection is; the conversations
  // follow a contact that is merged or erased; and three narrow questions the messaging role may ask — whose number, is this
  // person still allowed, who are the admins. In the plan the owner approved at Gate 1.5
  // (_acceptance/hop-thu-doc-va-tra-loi/decisions.jsonl hop-thu-doc-va-tra-loi#d-20261224T044759Z-29).
  "app.messaging_place_task",
  "app.messaging_read_task",
  "app.messaging_state",
  "app.messaging_link_found",
  "app.messaging_follow_contact",
  "app.messaging_contact_for_phone",
  "app.messaging_still_allowed",
  "app.company_admin_names",
  // The name a message or a note carries is the writer's: run by trigger only
  // (hop-thu-doc-va-tra-loi#d-20261225T084053Z-72).
  "app.messaging_author_name",
  // Row ZL-4 (migration 073): the names of who looked an owner up or invited them, and whether a contact was removed from
  // the brokerage — the owner said yes to the second on 25/12 (decision 0102).
  "app.messaging_member_names",
  "app.messaging_contact_removed",
  // And the last look of an erasure: a trigger that reads ids and the erase mark, changes nothing, and nobody may call.
  "app.messaging_nobody_left_behind",
  // Row ZL-3 (migration 074): who looks after a conversation, asked by the row rules and by the messaging role; the side of a
  // unit from the number its owner is recorded by; and the two triggers that keep where a number and a unit come from. In the
  // plan the owner approved at Gate 1.5 (_acceptance/hop-thu-giao-va-quyen/decisions.jsonl
  // hop-thu-giao-va-quyen#d-20261224T142617Z-108).
  "app.messaging_in_charge",
  "app.my_conversations",
  // The owner's word of 2026-12-25 (hop-thu-giao-va-quyen#d-20261225T090354Z-208): it closes conversations and opens none.
  "app.conversations_of_removed_contacts",
  "app.conversations_in_charge",
  "app.contact_number_side",
  "app.keep_contact_numbers",
  "app.keep_owner_side",
  // Added to 074 on 2026-12-25, after that approval: the rule under both questions and who is a mere buyer, which no role may call,
  // and whether a waiting task may still go. The owner allowed the last one (row 190), and named with their word of 20:47 the first
  // two, keep_owner_side above, and four below: readable_conversations, the two that end an assignment, messaging_number_withheld
  // (rows d-20261225T155646Z-209 to 215 of the same ledger).
  "app.messaging_right_holds",
  "app.messaging_task_still_stands",
  // The plan of Gate 1.5 again, migration 075: giving a conversation to somebody and who else has it open; two narrow helpers they ask, and
  // the names, people in charge and units of the conversations the person of the session reads.
  "app.messaging_assign",
  "app.messaging_here",
  "app.messaging_people",
  // Added on 2026-12-26 in a second file 077: whoever has just lost the right is not named as having it open.
  "app.messaging_who_may_read",
  "app.readable_conversations",
  "app.conversation_assignees",
  "app.conversation_people",
  "app.conversation_units",
  // Added on 2026-12-25: a conversation that moves to another contact ends its assignment.
  "app.end_assignment_on_move",
  "app.write_assignment_ended",
  // Row ZL-3 (migration 076), the plan of Gate 1.5: what a person says of themselves, the card for a call, the press after it, and
  // the lock as its reader sees it. Under them the identity role answers narrow questions in ids and hours; the plan names
  // three (contact_number_ids, messaging_sides, and messaging_pointed, there called messaging_phone_is), and writing the lock
  // asked for two more (messaging_kept, messaging_numbers).
  "app.messaging_claim",
  "app.messaging_call_card",
  "app.messaging_confirm",
  "app.conversation_lock",
  "app.contact_number_ids",
  "app.messaging_kept",
  "app.messaging_sides",
  "app.messaging_numbers",
  // Row ZL-5 (migration 079): who may write first to an owner who is a friend.
  "app.messaging_may_go_first",
  "app.messaging_pointed",
  "app.messaging_claimed_is",
  // Row ZL-5 (migration 078): whether a person still keeps a unit of this owner, asked by the messaging role alone; and what a
  // press of send would be refused for right now. Both by name in the plan the owner approved at Gate 1.5
  // (_acceptance/nhan-chu-nha-tu-hom-nay/decisions.jsonl nhan-chu-nha-tu-hom-nay#d-20261224T142617Z-49).
  "app.messaging_ask_refusal",
  "app.messaging_may_send",
  // Row ZL-5 (migration 079): who may write first to an owner who is a friend.
  // The owner's word of 2026-12-25, 20:47 (nhan-chu-nha-tu-hom-nay#d-20261225T160628Z-58).
  "app.messaging_may_go_first",
  // And whether one's own press of send was stored, asked by its id when the answer was lost: ids only, and it changes nothing.
  // The owner's word of 2026-12-26, 18:22 (nhan-chu-nha-tu-hom-nay#d-20261226T112257Z-150).
  "app.messaging_stored",
  // Row ZL-7 (migration 080): where the photos of a source are, and erasing them for good (no role may call that one) —
  // each named to the owner and approved at Gate 1.5 (_acceptance/the-can-va-anh-chu-gui/decisions.jsonl
  // the-can-va-anh-chu-gui#d-20261225T001345Z-54).
  "app.photos_by_source",
  "app.erase_photos_by_source",
  // Row ZL-7 (migration 081): the photos of an erased person, by trigger (the same approval, 1c), and the third narrow question
  // of the chat service, whether the unit of a message is still what it was at the press (d-20261225T140224Z-62).
  "app.contact_photos_erased",
  "app.unit_card_refusal_at_grant",
  // The photos a removed contact sent, asked before their data is erased (AC-8;
  // the owner's word of 2026-12-26, d-20261226T005548Z-77).
  "app.photo_keys_of_removed_contact",
  // Row ZL-8a drops two of ZL-3's: messaging_only_buys and messaging_number_withheld. A team lead may look a buyer up.
  // Row ZL-8a (migration 082): which side a line is on, kept as it comes in; and what waits for a buyer who changed hands. In the
  // plan the owner approved at Gate 1.5 (_acceptance/ket-ban-va-nhan-tin-khach/decisions.jsonl
  // ket-ban-va-nhan-tin-khach#d-20261224T231316Z-38), with the narrow questions they ask, which the API role may not call.
  "app.my_buyer_contacts",
  "app.messaging_person_now",
  "app.messaging_side_of",
  "app.messaging_first_side",
  "app.messaging_stamp_side",
  "app.messaging_keep_sides",
  "app.messaging_become_a_side",
  "app.messaging_hand_over",
  // Migration 083: who stands at which side of a conversation, and what a reader is told beside its lines.
  "app.messaging_stands",
  "app.messaging_buyer_in_charge",
  "app.messaging_keeps_a_unit",
  "app.messaging_may_reach",
  "app.messaging_told_why",
  "app.my_conversation_sides",
  "app.messaging_wrote",
  "app.messaging_unclear",
  "app.messaging_set_entry_side",
  "app.conversation_set_aside",
  // These two come with a right taken away (the owner's words of 2026-12-25, 15:38 and 20:47): the API role no longer reads whom a
  // conversation was given to, nor who invited somebody.
  "app.conversation_given",
  "app.messaging_inviters",
  // Migrations 083 and 084: the day's share of the buyers, and the last merge into a buyer.
  "app.messaging_mark_buyer_task",
  "app.messaging_buyer_full",
  "app.messaging_buyer_has_room",
  "app.messaging_merge_notice",
  // Row ZL-6 (migration 085): has this owner a unit the caller does not keep, yes or no — the owner said yes to it at
  // Gate 1.5 (_acceptance/tra-loi-thanh-ket-qua-goi/decisions.jsonl tra-loi-thanh-ket-qua-goi#d-20261224T230822Z-42).
  "app.owner_has_unit_elsewhere",
  // And the names of everybody who ever was of the brokerage, to hide them in what leaves; the owner said yes to it on
  // 2026-12-26 (tra-loi-thanh-ket-qua-goi#d-20261226T041414Z-110).
  "app.reply_names_to_hide",
  // Row ZL-8a over ZL-6 (migration 086): is all that was said between two lines the owner's, yes or no, to who keeps a unit of theirs.
  // WAITS FOR THE OWNER'S WORD: ket-ban-va-nhan-tin-khach#___
  "app.reply_all_owners",
  // Row ZL-8 (migration 086): which unit kept a message from going, by trigger; the owner's word of 2026-12-25, 21:32
  // (_acceptance/gui-can-qua-zalo-cua-san/decisions.jsonl gui-can-qua-zalo-cua-san#d-20261225T143204Z-30).
  "app.note_moved_units",
  // Row nap-tep-xoa-chu-goc (migration 093): the trigger that marks imports past their 30 days, whose original text then goes. It
  // reads no column that holds text.
  // The owner said yes to it by name on 2027-01-01 (nap-tep-xoa-chu-goc#d-20270101T100741Z-16).
  "app.import_text_expires",
];

async function secDefiners(w: World): Promise<string[]> {
  const { rows } = await w.db.owner.query<{ f: string }>(`
    select n.nspname || '.' || p.proname as f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where p.prosecdef and n.nspname not in ('pg_catalog', 'information_schema') order by 1`);
  return rows.map((r) => r.f);
}

async function checkCatalog(w: World, before: string[]): Promise<string[]> {
  const failures: string[] = [];
  const q = async (sql: string) => (await w.db.owner.query<{ v: boolean }>(sql)).rows[0]!.v;
  if (
    await q(
      "select exists (select from pg_attribute where attrelid = 'app.permissions'::regclass and attname = 'company_id' and not attisdropped) as v",
    )
  )
    failures.push("bang-quyen-dung-chung: bảng quyền có company_id");
  if (!(await q("select has_table_privilege('quy_hang_app', 'app.permissions', 'SELECT') as v")))
    failures.push("bang-quyen-dung-chung: quy_hang_app không đọc được bảng quyền");
  if (
    await q(
      "select has_table_privilege('quy_hang_app', 'app.permissions', 'INSERT') or has_table_privilege('quy_hang_app', 'app.permissions', 'UPDATE') or has_table_privilege('quy_hang_app', 'app.permissions', 'DELETE') as v",
    )
  )
    failures.push("bang-quyen-dung-chung: quy_hang_app ghi được bảng quyền");
  if (
    await q(
      "select pg_has_role('quy_hang_app', relowner, 'MEMBER') as v from pg_class where oid = 'app.permissions'::regclass",
    )
  )
    failures.push("bang-quyen-dung-chung: quy_hang_app sở hữu bảng quyền");
  if (await q("select prosecdef as v from pg_proc where oid = 'app.allowed(text)'::regprocedure"))
    failures.push("bang-quyen-dung-chung: app.allowed chạy bằng quyền chủ hàm");
  if (
    !(await q(
      "select exists (select from pg_proc, unnest(proconfig) c where oid = 'app.allowed(text)'::regprocedure and c like 'search_path=%') as v",
    ))
  )
    failures.push("bang-quyen-dung-chung: app.allowed không ghim search_path");
  const after = await secDefiners(w);
  const added = after.filter((f) => !before.includes(f) && !REVIEWED_DEFINERS.includes(f));
  if (added.length) failures.push(`bang-quyen-dung-chung: hàm vượt luật mới ${added.join(", ")}`);
  const gone = REVIEWED_DEFINERS.filter((f) => !after.includes(f));
  if (gone.length)
    failures.push(`bang-quyen-dung-chung: hàm đã duyệt không còn ${gone.join(", ")}`);
  return failures;
}

describe("bang-quyen-dung-chung", () => {
  it("the permission table has no company_id, the API role only reads it, app.allowed runs as the caller, no new privileged function", async () => {
    const before = await secDefiners(await make("dung_chung_005", undefined, 5));
    expect(before.length).toBeGreaterThan(0);
    expect(await checkCatalog(await make("dung_chung"), before)).toEqual([]);
  });

  it("break: insert granted to the API role is named", async () => {
    const before = await secDefiners(await make("dung_chung_005b", undefined, 5));
    const w = await make("dung_chung_pha");
    await w.db.owner.query("grant insert on app.permissions to quy_hang_app");
    expect(await checkCatalog(w, before)).toEqual([
      "bang-quyen-dung-chung: quy_hang_app ghi được bảng quyền",
    ]);
  });
});

// ---- cot-san-khac (row 9f, SP-1): a person of another company cannot move the unit of A's listing

/** Y, who also holds ListAgent in B for this case, moves the unit of a listing of `company` from a session in B. */
async function yMoves(w: World, company: string): Promise<number> {
  await listingFixture(w);
  const { rows } = await w.db.owner.query<{ listing_id: string }>(
    "select listing_id from listing_units where company_id = $1 limit 1",
    [company],
  );
  const to = sampleCatalog().units[4]!.upi;
  return asPerson(w, "Y", w.B, async (c) => {
    try {
      const r = await c.query("update listing_units set upi = $2 where listing_id = $1", [
        rows[0]!.listing_id,
        to,
      ]);
      return r.rowCount ?? 0;
    } catch (err) {
      if (code(err) === "42501") return 0;
      throw err;
    }
  });
}

async function checkOtherCompany(
  w: World,
): Promise<{ own: number; other: number; failures: string[] }> {
  await listingFixture(w);
  await w.db.owner.query(
    "update company_members set roles = '{CompanyAdmin,ListAgent}' where company_id = $1 and user_id = $2",
    [w.B, w.id.Y],
  );
  const before = await w.db.owner.query(
    "select listing_id, upi from listing_units where company_id = $1 order by 1",
    [w.A],
  );
  const own = await yMoves(w, w.B);
  const other = await yMoves(w, w.A);
  const after = await w.db.owner.query(
    "select listing_id, upi from listing_units where company_id = $1 order by 1",
    [w.A],
  );
  const failures: string[] = [];
  if (own !== 1) failures.push(`cot-san-khac: Y không đổi được căn của tin sàn B (${own} dòng)`);
  if (other !== 0) failures.push("cot-san-khac: Y đổi được căn của tin sàn A");
  if (JSON.stringify(before.rows) !== JSON.stringify(after.rows))
    failures.push("cot-san-khac: căn của tin sàn A đã đổi");
  return { own, other, failures };
}

describe("cot-san-khac", () => {
  it("Y, with updateListing in B, moves a unit of B but not of A", async () => {
    const r = await checkOtherCompany(await make("cot_san_khac"));
    console.log(`cot-san-khac: Y đổi ${r.own} dòng ở B, ${r.other} dòng ở A`);
    expect(r.failures).toEqual([]);
  });

  it("break pha-thu-cot-san-khac: without the company rules of listing_units Y moves A's unit", async () => {
    const w = await make("cot_san_khac_ho");
    for (const sql of [
      "drop policy listing_units_read on listing_units",
      "create policy listing_units_read on listing_units for select using (true)",
      "drop policy listing_units_update on listing_units",
      "create policy listing_units_update on listing_units for update using (true) with check (true)",
    ])
      await w.db.owner.query(sql);
    const r = await checkOtherCompany(w);
    console.log(`cot-san-khac (bản phá): Y đổi ${r.other} dòng ở A`);
    expect(r.other).toBe(1);
    expect(r.failures).toContain("cot-san-khac: Y đổi được căn của tin sàn A");
  });
});
