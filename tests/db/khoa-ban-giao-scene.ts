// Shared scene of the row 18a database tests (tests/db/khoa-ban-giao.db.test.ts and khoa-ban-giao-pha.db.test.ts):
// company A where the list agent LA keeps three units and is in charge of four contacts, the narrow functions of
// migration 038 called through the door, and the door list of every live action the list agent has a cell for.
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { createHandoverHandlers } from "@/modules/identity/handover-http";
import { createAuthHandlers } from "@/modules/identity/http";
import { captureInviteSender } from "@/modules/identity/invite-mail";
import type { LoginDeps } from "@/modules/identity/login";
import type { MembersDeps } from "@/modules/identity/members";
import { createMembersHandlers } from "@/modules/identity/members-http";
import { captureSender } from "@/modules/identity/sender";
import { withCompany, type DbClient } from "@/modules/identity/with-company";

import { asPerson, dropWorld, liveRows, world, type Person, type World } from "./bang-quyen-world";

/** Worlds made by a test; each test file drops them after each case. */
export const worlds: World[] = [];
export async function dropWorlds(): Promise<void> {
  for (const w of worlds.splice(0)) await dropWorld(w);
}

/** Runs `sql` as `who` in `company` through the door and commits. */
export async function as(
  w: World,
  who: Person,
  company: string,
  sql: string,
  params: unknown[] = [],
) {
  return withCompany(w.pool, { userId: w.id[who], companyId: company }, (c) =>
    c.query(sql, params),
  );
}

/** One status a narrow function returns, called as `who` in `company`. */
export async function status(
  w: World,
  who: Person,
  company: string,
  sql: string,
  params: unknown[],
) {
  const r = await as(w, who, company, sql, params);
  return (r.rows[0] as { status?: string; s?: string }).status ?? (r.rows[0] as { s: string }).s;
}

export const lock = (w: World, who: Person, target: string) =>
  status(w, who, w.A, "select app.member_lock($1) as s", [target]);
export const unlock = (w: World, who: Person, target: string) =>
  status(w, who, w.A, "select app.member_unlock($1) as s", [target]);

export const VIEW = '{"filters":{},"sort":[],"grouped":false,"hidden":[]}';

export interface Scene {
  w: World;
  listings: string[];
  contacts: string[];
  unitKey: string;
  photo: string;
  run: string;
  /** The conversation with contacts[0], the owner of listings[0], who wrote in it. */
  talk: string;
  /** The conversation of somebody nobody knows, given to LA by the team lead (row ZL-3). */
  unknown: string;
  /** Row ZL-7: a message LA sent in that conversation some days ago, and the line `photo` came from. */
  sent: string;
  pictured: string;
  /** What was understood of the message in `talk` (row ZL-6), not recorded on any unit yet. */
  reply: string;
}

/**
 * A with the list agent LA keeping three units and in charge of four contacts. Receivers get names of their own in A,
 * so a moved unit shows whose name it now carries: X («[Tên A]», a list agent in A) and BA («[Tên B]»).
 */
export async function scene(suffix: string, breakFile?: string): Promise<Scene> {
  const w = await world(suffix, breakFile);
  worlds.push(w);
  const o = w.db.owner;
  const catalog = sampleCatalog();
  for (const s of catalogLoadStatements(catalog)) await o.query(s.text, s.values);
  const unitKey = catalog.units[0]!.unitKey;
  await o.query(
    "update company_members set name = '[Tên A]' where company_id = $1 and user_id = $2",
    [w.A, w.id.X],
  );
  await o.query(
    "update company_members set name = '[Tên B]' where company_id = $1 and user_id = $2",
    [w.A, w.id.BA],
  );
  await o.query(
    "update company_members set name = '[Tên] LA' where company_id = $1 and user_id = $2",
    [w.A, w.id.LA],
  );
  const listings: string[] = [];
  for (let i = 0; i < 3; i += 1) {
    const id = crypto.randomUUID();
    await as(
      w,
      "LA",
      w.A,
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values ($1, $2, 'Incomplete', 3000000000, $3, '[Tên] LA')`,
      [id, w.A, w.id.LA],
    );
    listings.push(id);
  }
  const contacts: string[] = [];
  for (let i = 1; i <= 4; i += 1) {
    const phone = `090000001${i}`;
    const r = await as(
      w,
      "LA",
      w.A,
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by)
       values ($1, $2, '{Buyer}', $3, $3, $4) returning id`,
      [w.A, `[Tên] Khách ${i}`, phone, w.id.LA],
    );
    contacts.push((r.rows[0] as { id: string }).id);
  }
  // Rows the door list below reads or changes; no door of the product writes them in one step.
  const L = listings[0]!;
  await o.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
    [L, w.A, catalog.units[0]!.upi],
  );
  await o.query(
    "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', 'SA5-12.08')",
    [w.A, unitKey],
  );
  await o.query(
    "insert into saved_view (company_id, user_id, screen, name, view) values ($1, $2, 'inventory', '[Góc]', $3)",
    [w.A, w.id.LA, VIEW],
  );
  await o.query(
    "insert into company_pending_units (company_id, raw_code) values ($1, 'ZZ-KHOA-1')",
    [w.A],
  );
  await o.query(
    "insert into company_pending_subdivisions (company_id, name, name_key) values ($1, '[MAU] Khu Khoá', 'mau khu khoa')",
    [w.A],
  );
  await o.query(
    `insert into company_import_templates (company_id, name, signature, columns) values ($1, '[Khuôn]', '{ma can}', '["ma can"]')`,
    [w.A],
  );
  const run = crypto.randomUUID();
  await o.query(
    `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count)
     values ($1, $2, $3, $3, 'bang.xlsx', '{ma can}', 1)`,
    [run, w.A, w.id.LA],
  );
  await o.query(
    "insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values ($1, $2, $3, 'Seller', $4)",
    [w.A, contacts[0], L, w.id.LA],
  );
  await o.query(
    "insert into share_link (company_id, sender_id, code) values ($1, $2, 'khoa-ban-giao-00000001')",
    [w.A, w.id.LA],
  );
  await o.query(
    `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
     values ($1, $2, 'NoAnswer', $3, '{ListAgent}')`,
    [w.A, L, w.id.LA],
  );
  const photoKey = crypto.randomUUID();
  const photo = (
    await o.query<{ id: string }>(
      `insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width,
                                   thumb_height, full_bytes, thumb_bytes, added_by, source_key)
       values ($1, $2, 'Private', 'image/webp', 10, 10, 5, 5, 100, 50, $3, $4) returning id`,
      [w.A, L, w.id.LA, photoKey],
    )
  ).rows[0]!.id;
  // Row ZL-2 (migration 072): the brokerage's Zalo is connected, and the owner of the first unit wrote to it.
  const channel = (
    await o.query<{ id: string }>(
      `insert into messaging_channels (company_id, state, connected_by, connected_at, service_seen_at, generation,
                                       account, account_generation, account_since, can)
       values ($1, 'connected', $2, now(), now(), 1, 'tk-a', 1, now(), '{send-text,find-user,ask-friend}') returning id`,
      [w.A, w.id.CA],
    )
  ).rows[0]!.id;
  const talk = (
    await o.query<{ id: string }>(
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
       values ($1, $2, 'tk-a', 'u-khoa', $3) returning id`,
      [w.A, channel, contacts[0]],
    )
  ).rows[0]!.id;
  // Row ZL-7: before those words, LA had sent a message and the owner a photo, the one that is in the unit now.
  const pictured = (
    await o.query<{ id: string }>(
      `insert into conversation_entries (company_id, conversation_id, kind, body, message_ref, picture_small, picture_large, photo_key)
       values ($1, $2, 'in', 'photo', 'm-anh', 'https://example.zdn.vn/s', 'https://example.zdn.vn/l', $3) returning id`,
      [w.A, talk, photoKey],
    )
  ).rows[0]!.id;
  // Row ZL-8a: this person buys as well as owns, so somebody has filed the photo as said about the unit.
  await o.query("update conversation_entries set transaction_side = 'list' where id = $1", [
    pictured,
  ]);
  const sent = (
    await o.query<{ id: string }>(
      `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, delivery,
                                         request_id, wrote_at, arrived_at)
       values ($1, $2, 'out', $3, '[Tên] LA', 'Chào', 'delivered', gen_random_uuid(), now() - interval '3 days',
               now() - interval '3 days') returning id`,
      [w.A, talk, w.id.LA],
    )
  ).rows[0]!.id;
  await o.query(
    `with written as (
       insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
       values ($1, $2, 'in', 'Căn còn không em', 'm-khoa') returning seq)
     update conversations set last_in_seq = (select seq from written), last_entry_at = now() where id = $2`,
    [w.A, talk],
  );
  // Row ZL-3 (migration 076): a lookup of the owner's number showed that very person, or nobody could answer them.
  await o.query(
    `insert into number_lookups (company_id, number_id, account, conversation_id)
     select v.company_id, n.id, v.account, v.id
       from conversations v join contact_numbers n on n.contact_id = v.contact_id and n.gone_at is null where v.id = $1`,
    [talk],
  );
  const unknown = (
    await o.query<{ id: string }>(
      `insert into conversations (company_id, channel_id, account, zalo_user, last_in_seq, last_entry_at,
                                  assigned_to, assigned_by, assigned_at, assignment)
       select company_id, channel_id, account, 'khoa-nguoi-la', 1, now(), $2, $3, now(), gen_random_uuid()
         from conversations where id = $1 returning id`,
      [talk, w.id.LA, w.id.TL],
    )
  ).rows[0]!.id;
  // Row ZL-6 (migration 085): the owner's message was read, and says one thing of their unit.
  const reply = (
    await o.query<{ id: string }>(
      `insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq, state, outcome)
       select company_id, id, last_in_seq, last_in_seq, 'suggested', 'PriceKept' from conversations where id = $1 returning id`,
      [talk],
    )
  ).rows[0]!.id;
  return { w, listings, contacts, unitKey, photo, run, talk, unknown, sent, pictured, reply };
}

/** Units kept by and contacts in charge of `user` in A, read as the owner. */
export async function held(w: World, user: string) {
  const r = await w.db.owner.query<{ l: number; c: number }>(
    `select (select count(*)::int from listings where company_id = $1 and list_agent_user_id = $2) as l,
            (select count(*)::int from contacts where company_id = $1 and owner_member = $2 and removed_at is null) as c`,
    [w.A, user],
  );
  return r.rows[0]!;
}

export async function snapshot(w: World) {
  const r = await w.db.owner.query<{ v: string }>(
    `select jsonb_build_object(
       'l', (select jsonb_agg(jsonb_build_array(id, list_agent_user_id, list_agent_full_name, version) order by id) from listings),
       'c', (select jsonb_agg(jsonb_build_array(id, owner_member, version) order by id) from contacts),
       'm', (select jsonb_agg(jsonb_build_array(company_id, user_id, roles, locked_at) order by company_id, user_id) from company_members),
       'h', (select count(*) from member_handovers),
       'i', (select count(*) from member_handover_items))::text as v`,
  );
  return r.rows[0]!.v;
}

export const handOver = (
  s: Scene,
  who: Person,
  company: string,
  from: string,
  lto: string | null,
  cto: string | null,
) =>
  as(
    s.w,
    who,
    company,
    "select status, handover_id, listings, contacts from app.member_hand_over($1, $2, $3)",
    [from, lto, cto],
  ).then(
    (r) =>
      r.rows[0] as {
        status: string;
        handover_id: string | null;
        listings: number;
        contacts: number;
      },
  );

export const undo = (s: Scene, who: Person, company: string, id: string) =>
  as(
    s.w,
    who,
    company,
    "select status, restored_listings, restored_contacts, kept from app.member_hand_over_undo($1)",
    [id],
  ).then(
    (r) =>
      r.rows[0] as {
        status: string;
        restored_listings: number;
        restored_contacts: number;
        kept: number;
      },
  );

// The door of every live action the list agent has a cell for, written before the code: one statement each, run as LA
// in A and rolled back. `seeded` says the scene holds a row the statement reads or changes, so it must reach one
// before the lock and after the unlock.
// `shared` marks the one door that is not the company's: the shared catalog is read by every session, even one with no
// company (its read rule is `true`), so the lock does not close it; the case proves it reads with no company at all.
// `first` is a statement of the same transaction that goes before; whoever is refused it still comes to the door itself.
export type Door = {
  sql: string;
  params: (s: Scene) => unknown[];
  seeded: boolean;
  shared?: true;
  first?: { sql: string; params: (s: Scene) => unknown[] };
};
export const DOORS: Record<string, Door> = {
  readOwnRoles: { sql: "select unnest(app.member_roles())", params: () => [], seeded: true },
  readCompany: { sql: "select id from companies", params: () => [], seeded: true },
  readAgreements: { sql: "select id from agreements", params: () => [], seeded: true },
  readCatalog: {
    sql: "select 1 from catalog_units limit 1",
    params: () => [],
    seeded: true,
    shared: true,
  },
  readCompanyCodes: {
    sql: "select id from company_catalog_aliases",
    params: () => [],
    seeded: true,
  },
  manageCompanyCodes: {
    sql: "update company_catalog_aliases set value = value",
    params: () => [],
    seeded: true,
  },
  listSavedViews: { sql: "select id from saved_view", params: () => [], seeded: true },
  saveView: {
    sql: "insert into saved_view (company_id, user_id, screen, name, view) values ($1, $2, 'inventory', '[Góc 2]', $3)",
    params: (s) => [s.w.A, s.w.id.LA, VIEW],
    seeded: true,
  },
  editView: { sql: "update saved_view set name = name", params: () => [], seeded: true },
  removeView: { sql: "delete from saved_view", params: () => [], seeded: true },
  readCompanyLayer: { sql: "select 1 from company_pending_units", params: () => [], seeded: true },
  addCompanyLayer: {
    sql: "insert into company_pending_units (company_id, raw_code) values ($1, 'ZZ-KHOA-2')",
    params: (s) => [s.w.A],
    seeded: true,
  },
  editCompanyLayer: {
    sql: "update company_import_templates set name = name",
    params: () => [],
    seeded: true,
  },
  retireCompanyLayer: {
    sql: "update company_pending_units set raw_code = raw_code",
    params: () => [],
    seeded: true,
  },
  readFeeSchedule: {
    sql: "select 1 from company_fee_schedule_versions",
    params: () => [],
    seeded: false,
  },
  matchPendingUnits: {
    sql: "update company_pending_units set raw_code = raw_code",
    params: () => [],
    seeded: true,
  },
  // Row NT-G (migration 046): the column that says which project a pending unit belongs to.
  assignPendingUnitProject: {
    sql: "update company_pending_units set subdivision_key = subdivision_key",
    params: () => [],
    seeded: true,
  },
  // Row DT-11 (migration 070): the columns that say which catalog project a project of the company is joined to.
  linkPendingSubdivision: {
    sql: "update company_pending_subdivisions set subdivision_key = subdivision_key",
    params: () => [],
    seeded: true,
  },
  unlinkPendingSubdivision: {
    sql: "update company_pending_subdivisions set unlinked_at = unlinked_at",
    params: () => [],
    seeded: true,
  },
  viewListings: { sql: "select id from listings", params: () => [], seeded: true },
  createListing: {
    sql: `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
          values (gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, '[Tên] LA')`,
    params: (s) => [s.w.A, s.w.id.LA],
    seeded: true,
  },
  updateListing: {
    sql: "update listings set version = version + 1 where id = $1",
    params: (s) => [s.listings[0]],
    seeded: true,
  },
  recordOwnerCall: {
    sql: `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
          values ($1, $2, 'NoAnswer', $3, '{ListAgent}')`,
    params: (s) => [s.w.A, s.listings[0], s.w.id.LA],
    seeded: true,
  },
  // Row 20a: a speed sample of the company, added only.
  recordWebVitals: {
    sql: `insert into web_vital_samples (company_id, metric, value, screen, form_factor)
          values ($1, 'LCP', 1200, 'inventory', 'desktop')`,
    params: (s) => [s.w.A],
    seeded: true,
  },
  // Row 18b: the one door is the narrow function, which answers a refusal as a code, so only «ok» is a row.
  removeListing: {
    sql: `select 1 from app.remove_listing($1, (select version from listings where id = $1)) where code = 'ok'`,
    params: (s) => [s.listings[1]],
    seeded: true,
  },
  // Row 18d (migration 054): every unit of the scene is kept by LA, so the open door answers taken and writes nothing;
  // a locked person gets forbidden before the unit is read.
  claimListing: {
    sql: "select 1 from app.claim_listing($1) where code <> 'forbidden'",
    params: (s) => [s.listings[2]],
    seeded: true,
  },
  // No database door of its own: the guard trigger of listings asks app.allowed('activateListing').
  activateListing: {
    sql: "select 1 where app.allowed('activateListing') is not null",
    params: () => [],
    seeded: true,
  },
  addListingPhoto: {
    sql: `insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width,
                                      thumb_height, full_bytes, thumb_bytes, added_by)
          values ($1, $2, 'Private', 'image/webp', 10, 10, 5, 5, 100, 50, $3)`,
    params: (s) => [s.w.A, s.listings[0], s.w.id.LA],
    seeded: true,
  },
  updateListingPhoto: {
    sql: "update listing_photos set width = width where id = $1",
    params: (s) => [s.photo],
    seeded: true,
  },
  removeListingPhoto: {
    sql: "update listing_photos set height = height where id = $1",
    params: (s) => [s.photo],
    seeded: true,
  },
  viewInternalPhotos: { sql: "select id from listing_photos", params: () => [], seeded: true },
  importListings: {
    sql: "select user_id from app.import_list_agents()",
    params: () => [],
    seeded: true,
  },
  viewImports: { sql: "select id from import_runs", params: () => [], seeded: true },
  continueImport: {
    sql: "update import_runs set row_count = row_count where id = $1",
    params: (s) => [s.run],
    seeded: true,
  },
  undoImport: {
    sql: "update import_runs set file_name = file_name where id = $1",
    params: (s) => [s.run],
    seeded: true,
  },
  viewOwnerPhone: { sql: "select id from listing_owners", params: () => [], seeded: true },
  addListingOwner: {
    sql: `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by)
          values ($1, '[Tên] Chủ', '{Seller}', '0900000077', '0900000077', $2)`,
    params: (s) => [s.w.A, s.w.id.LA],
    seeded: true,
  },
  removeListingOwner: {
    sql: "update listing_owners set removed_at = now(), removed_by = $1",
    params: (s) => [s.w.id.LA],
    seeded: true,
  },
  createShareLink: {
    sql: "insert into share_link (company_id, sender_id, code) values ($1, $2, 'khoa-ban-giao-00000002')",
    params: (s) => [s.w.A, s.w.id.LA],
    seeded: true,
  },
  listShareLinks: { sql: "select id from share_link", params: () => [], seeded: true },
  viewContacts: { sql: "select id from contacts", params: () => [], seeded: true },
  createContact: {
    sql: `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by)
          values ($1, '[Tên] Mới', '{Buyer}', '0900000078', '0900000078', $2)`,
    params: (s) => [s.w.A, s.w.id.LA],
    seeded: true,
  },
  updateContact: {
    sql: "update contacts set version = version + 1, notes = notes where id = $1",
    params: (s) => [s.contacts[0]],
    seeded: true,
  },
  removeContact: {
    sql: "update contacts set version = version + 1, removed_at = now(), removed_by = $2 where id = $1",
    params: (s) => [s.contacts[1], s.w.id.LA],
    seeded: true,
  },
  // Row ZL-2 (migration 072). A message and a lookup have one door, which answers a refusal as «why»: only a task is a row.
  viewConversations: { sql: "select id from conversations", params: () => [], seeded: true },
  changeConversationStatus: {
    sql: "update conversations set status = 'done' where id = $1",
    params: (s) => [s.talk],
    seeded: true,
  },
  addInternalNote: {
    sql: `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
          values ($1, $2, 'note', $3, '[Tên] LA', 'Gọi lại chiều mai', gen_random_uuid())`,
    params: (s) => [s.w.A, s.talk, s.w.id.LA],
    seeded: true,
  },
  sendMessage: {
    sql: `select 1 from app.messaging_place_task(jsonb_build_object('kind', 'send-text', 'conversationId', $1::uuid,
            'text', 'Dạ còn ạ', 'author', '[Tên] LA', 'requestId', gen_random_uuid())) a where a ? 'taskId'`,
    params: (s) => [s.talk],
    seeded: true,
  },
  findOwnerOnZalo: {
    sql: `select 1 from app.messaging_place_task(jsonb_build_object('kind', 'find-user', 'contactId', $1::uuid,
            'phone', '0900000011', 'requestId', gen_random_uuid())) a where a ? 'taskId'`,
    params: (s) => [s.contacts[0]],
    seeded: true,
  },
  // Row ZL-4 (migration 073): the same door, asking the owner of that conversation to be friends.
  sendFriendInvitation: {
    sql: `select 1 from app.messaging_place_task(jsonb_build_object('kind', 'ask-friend', 'conversationId', $1::uuid,
            'greeting', 'Chào anh/chị', 'requestId', gen_random_uuid())) a where a ? 'taskId'`,
    params: (s) => [s.talk],
    seeded: true,
  },
  // Row ZL-3 (migration 076): what somebody unknown says of themselves is written by whoever has the conversation.
  saveSenderAsContact: {
    sql: "select 1 where app.messaging_claim($1, '0900000019') = 'saved'",
    params: (s) => [s.unknown],
    seeded: true,
  },
  // Row ZL-7 (migration 081). A card stands beside a message of the same transaction. Whoever may not write one tries it beside
  // the message they sent before, so what refuses is the rule of the card and not a line that is missing.
  attachUnitCard: {
    first: {
      sql: `select app.messaging_place_task(jsonb_build_object('kind', 'send-text', 'conversationId', $1::uuid,
              'text', 'Dạ còn ạ', 'author', '[Tên] LA', 'requestId', gen_random_uuid()))`,
      params: (s) => [s.talk],
    },
    sql: `insert into conversation_cards (company_id, entry_id, position, listing_id, text, mark)
          values ($1, coalesce((select id from conversation_entries where kind = 'out' and wrote_at = now()), $2), 1, $3,
                  'Căn hộ', repeat('0', 64))`,
    params: (s) => [s.w.A, s.sent, s.listings[0]],
    seeded: true,
  },
  // The photo stands in a unit LA keeps, also while LA is locked: what refuses is the rule of the record.
  addPhotoFromConversation: {
    sql: "insert into conversation_photos (company_id, entry_id, photo_id, added_by) values ($1, $2, $3, $4)",
    params: (s) => [s.w.A, s.pictured, s.photo, s.w.id.LA],
    seeded: true,
  },
  // Row ZL-6 (migration 085): what an owner wrote, as a suggestion, and recorded on a unit the person keeps.
  readOwnerReply: { sql: "select id from owner_reply_suggestions", params: () => [], seeded: true },
  recordOwnerReply: {
    sql: `insert into owner_reply_records (company_id, conversation_id, suggestion_id, listing_id, to_seq, request_id, outcome,
                                           edited, recorded_by, recorded_name)
          values ($1, $2, $3, $4, 1, gen_random_uuid(), 'PriceKept', false, $5, '[Tên] LA')`,
    params: (s) => [s.w.A, s.talk, s.reply, s.listings[0], s.w.id.LA],
    seeded: true,
  },
};
export const TABLES = ["listings", "contacts", "company_members"] as const;

/** Rows a door reaches as LA in A (rolled back), or the error it raised. */
export async function knock(
  s: Scene,
  d: Door,
  company = s.w.A,
): Promise<{ n: number } | { error: string }> {
  try {
    return await asPerson(s.w, "LA", company, async (c: DbClient) => {
      if (d.first) {
        await c.query("savepoint first");
        // Refused, it may raise: only that is taken back, and the door is still tried.
        await c
          .query(d.first.sql, d.first.params(s))
          .catch(() => c.query("rollback to savepoint first"));
      }
      const r = await c.query(d.sql, d.params(s));
      return { n: r.rowCount ?? r.rows.length };
    });
  } catch (err) {
    return { error: (err as Error).message };
  }
}

export async function readAll(s: Scene, table: string): Promise<number> {
  return asPerson(s.w, "LA", s.w.A, async (c: DbClient) => {
    const r = await c.query(`select count(*)::int as n from ${table}`);
    return (r.rows[0] as { n: number }).n;
  });
}

/** The allowed matrix and the door list for LA, at one moment: «open» before the lock and after the unlock. */
export async function doorsOfLA(
  s: Scene,
  open: boolean,
): Promise<{ failures: string[]; asserts: number }> {
  const failures: string[] = [];
  let asserts = 0;
  for (const a of liveRows().filter((x) => x.scope.ListAgent)) {
    const allowed = await asPerson(s.w, "LA", s.w.A, async (c: DbClient) => {
      const r = await c.query("select app.allowed($1) is not null as ok", [a.name]);
      return (r.rows[0] as { ok: boolean }).ok;
    });
    asserts += 1;
    if (allowed !== open)
      failures.push(
        open
          ? `nguoi-khoa-bi-chan-moi-cua: Đầu chủ đang làm không được ${a.name}`
          : `nguoi-khoa-bi-chan-moi-cua: người bị khoá vẫn được ${a.name}`,
      );
    const door = DOORS[a.name]!;
    const got = await knock(s, door);
    asserts += 1;
    if (open && ("error" in got || (door.seeded && got.n === 0)))
      failures.push(
        `nguoi-khoa-bi-chan-moi-cua: cửa của ${a.name} đóng với người đang làm: ${JSON.stringify(got)}`,
      );
    if (door.shared) {
      const bare = await knock(s, door, "");
      if (!("n" in bare) || bare.n === 0)
        failures.push(
          `nguoi-khoa-bi-chan-moi-cua: cửa ${a.name} không đọc được khi không có sàn — không còn là cửa dùng chung`,
        );
    } else if (!open && "n" in got && got.n > 0)
      failures.push(`nguoi-khoa-bi-chan-moi-cua: người bị khoá vẫn qua cửa của ${a.name}`);
  }
  for (const t of TABLES) {
    const n = await readAll(s, t);
    asserts += 1;
    if (open && n === 0)
      failures.push(`nguoi-khoa-bi-chan-moi-cua: người đang làm không đọc được ${t}`);
    if (!open && n > 0)
      failures.push(`nguoi-khoa-bi-chan-moi-cua: người bị khoá vẫn đọc được ${t}`);
  }
  return { failures, asserts };
}

export const LOGIN = { ttl: 600, max: 5, window: 600, session: 3600 };
/** Asks for a code and trades it for a session, as the sign-in route does; returns the status and the count. */
export async function signIn(w: World, email: string, token: string) {
  const o = w.db.owner;
  const asked = (
    await o.query<{ s: string }>("select app.login_request_code($1, $2, $3, $4, $5) as s", [
      email,
      `kh-${token}`,
      LOGIN.ttl,
      LOGIN.max,
      LOGIN.window,
    ])
  ).rows[0]!.s;
  const r = await o.query<{ status: string; company_count: number }>(
    "select status, company_count from app.login_verify_code($1, $2, $3, $4, $5)",
    [email, `kh-${token}`, token, LOGIN.session, LOGIN.max],
  );
  return { asked, ...r.rows[0]! };
}
export const sessionOf = async (w: World, token: string) =>
  (
    await w.db.owner.query<{ company_id: string | null; company_count: number }>(
      "select company_id, company_count from app.session_read($1, 3600, 600)",
      [token],
    )
  ).rows[0]!;

const ORIGIN = "http://127.0.0.1:3486";

/** A request as the browser sends it: JSON body, the session cookie when given. */
export function apiReq(path: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(`${ORIGIN}${path}`, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

/**
 * The real handlers of /api/v1/members and /api/v1/handovers on this world, and a sign-in through /api/v1/auth that
 * returns the session cookie of a person in a company.
 */
export function api(w: World) {
  const code = captureSender();
  const deps: LoginDeps & MembersDeps = {
    pool: w.pool,
    secret: "test-secret-khoa-ban-giao",
    sender: code.sender,
    invite: captureInviteSender().sender,
  };
  const auth = createAuthHandlers(() => deps);
  const signInAs = async (who: Person, company: string): Promise<string> => {
    const email = w.email[who];
    await auth.requestCode(apiReq("/api/v1/auth/code", "POST", { email }));
    const otp = [...code.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(apiReq("/api/v1/auth/session", "POST", { email, code: otp }));
    if (!res.ok) throw new Error(`đăng nhập ${who} trả ${res.status}`);
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== company) {
      const chosen = await auth.chooseCompany(
        apiReq("/api/v1/auth/session/company", "PUT", { companyId: company }, cookie),
      );
      if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
    }
    return cookie;
  };
  return {
    signInAs,
    members: createMembersHandlers(() => deps),
    handovers: createHandoverHandlers(() => deps),
  };
}
