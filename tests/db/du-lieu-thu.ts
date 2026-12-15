// The trial data of staging (du-lieu-thu): one sample company, «[MAU] Sàn trải nghiệm», filled so the owner can sign in
// and try every feature already on main. Built from the same samples the tests use (listings and catalog of row 10,
// contacts of row 13a, sent links of row 16), so no business rule is written twice.
//
// One company only. The table owner writes what the identity module and the shared catalog hold — the company, its
// people, the catalog rows the listings point at — and nothing of another company. Every company row is written through
// the one door, withCompany, as the member it belongs to, so row level security checks each one (SP-1): listings and
// owner links as the team lead, a seller as the list agent, a buyer and the sent links as the buyer agent, calls as the
// list agent who keeps the listing, the company's own layer as the company admin.
//
// Ids are worked out from the company and the sample id, so a second run finds every row and adds nothing. Test data
// only: names «[Tên] …», numbers 0900 000 0xx, people @example.test. The owner's own address comes from the run, never
// from this file, and is never printed whole.
import { sampleInventoryData } from "@/app/(app)/inventory-sample-data";
import type { OwnerCallOutcome } from "@/generated/ontology";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { label } from "@/modules/company-config";
import { addLabel, addPendingUnit, type RunAs } from "@/modules/company-config/store";
import { buildSampleContacts, contactTypesOf, phoneList } from "@/modules/contacts";
import { withCompany, type DbPool } from "@/modules/identity/with-company";
import { listingLoadStatements, type Statement } from "@/modules/listings/load-sql";
import { recordOwnerCall } from "@/modules/listings/owner-calls";
import { pickRefusal, refusedListings } from "@/modules/sharing/create-share-link";
import { buildSampleShareLinks } from "@/modules/sharing/sample";

import { newShareCode } from "@/modules/sharing/code";

import { companyListingId, sampleKeepers } from "./can-mau";

export const TRIAL_COMPANY = "[MAU] Sàn trải nghiệm";

type Role = "ListAgent" | "BuyerAgent" | "TeamLead" | "CompanyAdmin";

/** The company's own people, one per role. They cannot sign in on staging (example.test gets no mail). */
export const TRIAL_PEOPLE = {
  listAgent: { email: "thu-dau-chu@example.test", name: "[Tên] Đầu chủ thử", roles: ["ListAgent"] },
  buyerAgent: {
    email: "thu-dau-khach@example.test",
    name: "[Tên] Đầu khách thử",
    roles: ["BuyerAgent"],
  },
  teamLead: {
    email: "thu-truong-nhom@example.test",
    name: "[Tên] Trưởng nhóm thử",
    roles: ["TeamLead"],
  },
  companyAdmin: {
    email: "thu-quan-tri@example.test",
    name: "[Tên] Quản trị thử",
    roles: ["CompanyAdmin"],
  },
} as const satisfies Record<string, { email: string; name: string; roles: readonly Role[] }>;

type PersonKey = keyof typeof TRIAL_PEOPLE;

/** The role the owner's own address gets: he invites his other addresses from Thành viên (his choice, 14/12). */
export const OWNER_ROLES: readonly Role[] = ["CompanyAdmin"];

/** A few words of the company's own layer, and units waiting for the catalog. */
const LAYER_LABELS = [
  { concept: "LivingArea", label: "Diện tích thông thuỷ" },
  { concept: "BedroomsTotal", label: "Số phòng ngủ" },
  { concept: "LastConfirmedAt", label: "Lần gọi chủ gần nhất" },
] as const;
const PENDING_CODES = ["A-101", "A-102", "Căn góc toà mới tầng hai mươi — B-2025"] as const;

/** Calls on the list agent's open listings: one of each outcome, so the call history shows every kind. */
const CALL_OUTCOMES: readonly OwnerCallOutcome[] = [
  "PriceLowered",
  "PriceKept",
  "Deposited",
  "NoAnswer",
  "SoldHere",
  "SoldElsewhere",
];

/** A uuid worked out from the company, a kind and a sample id (version 5 shape, like companyListingId). */
export function trialId(companyId: string, kind: string, sampleId: string): string {
  return companyListingId(companyId, `${kind}:${sampleId}`);
}

export interface TrialPlan {
  listings: Statement[];
  /** Listing ids, current first in sample order: the owner links and sent links are built on them. */
  listingIds: string[];
  /** One call of each outcome, on the listings the list agent keeps that are on sale («Đang bán»), in turn. */
  calls: { listingId: string; outcome: OwnerCallOutcome }[];
  sellers: TrialContact[];
  buyers: TrialContact[];
  owners: { id: string; contactId: string; listingId: string; contactType: string }[];
  links: TrialLink[];
}

export interface TrialContact {
  id: string;
  fullName: string;
  contactTypes: string[];
  phones: string;
  phoneKey: string;
}

export interface TrialLink {
  id: string;
  code: string;
  recipientName: string | null;
  sentAt: string;
  openCount: number;
  interestCount: number;
  lastOpenedAt: string | null;
  listingIds: string[];
}

/**
 * Every row the run would write in `companyId`, without touching a database. `keeperOf` gives the member who keeps a
 * current listing: the sample's «person viewing» is the list agent, the other keepers are the sample's own people.
 */
export function buildTrialPlan(
  companyId: string,
  people: { listAgent: string; keeperId: (name: string) => string },
): TrialPlan {
  const data = sampleInventoryData();
  const idOf = (s: string) => companyListingId(companyId, s);
  const listings = listingLoadStatements(data, companyId, idOf, (l) => {
    const k = data.keepers[l.id];
    if (!k) return null;
    if (k.kind === "viewer") return { userId: people.listAgent, name: TRIAL_PEOPLE.listAgent.name };
    return { userId: people.keeperId(k.name), name: k.name };
  });
  const listingIds = data.current.map((l) => idOf(l.id));
  const onSale = data.current
    .filter((l) => l.standardStatus === "Active" && data.keepers[l.id]?.kind === "viewer")
    .map((l) => idOf(l.id));
  const calls = onSale.length
    ? CALL_OUTCOMES.map((outcome, i) => ({ listingId: onSale[i % onSale.length]!, outcome }))
    : [];

  const sample = buildSampleContacts({ companyId, listingIds });
  const contactId = new Map(sample.contacts.map((c) => [c.id, trialId(companyId, "lh", c.id)]));
  const contacts = sample.contacts.map((c): TrialContact => {
    const phones = phoneList(c).map((n) => n.replace(/\D/g, ""));
    return {
      id: contactId.get(c.id)!,
      fullName: c.fullName ?? "[Tên]",
      contactTypes: contactTypesOf(c),
      phones: phones.join(", "),
      phoneKey: phones[0]!,
    };
  });
  const isSeller = (c: TrialContact) => c.contactTypes.includes("Seller");
  const owners = sample.owners.map((o) => ({
    id: trialId(companyId, "chu", o.id),
    contactId: contactId.get(o.contactId)!,
    listingId: o.listingId,
    contactType: o.contactType,
  }));

  const links = trialLinks(companyId, listingIds);

  return {
    listings,
    listingIds,
    calls,
    sellers: contacts.filter(isSeller),
    buyers: contacts.filter((c) => !isSeller(c)),
    owners,
    links,
  };
}

/**
 * The sample sent links of the trial company, carrying `listingIds` in turn. The plan builds them on every current
 * listing so a dry run can count them; the load builds them again on the listings the send door accepts.
 */
export function trialLinks(companyId: string, listingIds: readonly string[]): TrialLink[] {
  const sent = buildSampleShareLinks({ companyId, listingIds });
  return sent.links.map((l): TrialLink => ({
    id: trialId(companyId, "link", l.id),
    // Rule code-is-random (ontology/entities/ShareLink.yaml): the same writer as the app's send door. A second load
    // finds the link by its id and keeps the code it already has.
    code: newShareCode(),
    recipientName: l.recipientName ?? null,
    sentAt: l.sentAt,
    openCount: l.openCount,
    interestCount: l.interestCount,
    lastOpenedAt: l.lastOpenedAt ?? null,
    listingIds: [...(sent.includes.get(l.id) ?? [])],
  }));
}

/** How many rows of each kind the plan holds: what a dry run prints. */
export function planCounts(plan: TrialPlan): Record<TrialKind, number> {
  return {
    people: Object.keys(TRIAL_PEOPLE).length + sampleKeepers("").length,
    listings: plan.listings.filter((s) => /insert into listings/.test(s.text)).length,
    contacts: plan.sellers.length + plan.buyers.length,
    owners: plan.owners.length,
    calls: plan.calls.length,
    links: plan.links.length,
    labels: LAYER_LABELS.length,
    pendingUnits: PENDING_CODES.length,
  };
}

export const TRIAL_KINDS = [
  "people",
  "listings",
  "contacts",
  "owners",
  "calls",
  "links",
  "labels",
  "pendingUnits",
] as const;
export type TrialKind = (typeof TRIAL_KINDS)[number];

/** Vietnamese names of the kinds, for the printed counts. */
export const KIND_NAMES: Record<TrialKind, string> = {
  people: "thành viên",
  listings: "hàng",
  contacts: "liên hệ",
  owners: "chủ nhà của căn",
  calls: "cuộc gọi chủ nhà",
  links: "link đã gửi",
  labels: "nhãn riêng",
  pendingUnits: "căn chờ khớp",
};

export interface Queryable {
  query<R = Record<string, unknown>>(text: string, values?: unknown[]): Promise<{ rows: R[] }>;
}

export interface LoadResult {
  companyId: string;
  added: Record<TrialKind, number>;
  existed: Record<TrialKind, number>;
  /** The roles the owner's address holds in the trial company after the run, read back; null without an address. */
  ownerRoles: string[] | null;
}

/** «a***@domain»: enough for the owner to know which address, never the whole of it. */
export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  return `${(local ?? "").slice(0, 1)}***@${domain ?? ""}`;
}

/** The address the owner typed, or a message saying why it is refused. */
export function readOwnerEmail(raw: string | undefined): string | null {
  if (raw === undefined || raw.trim() === "") return null;
  const email = raw.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error("DU_LIEU_THU_EMAIL không phải một địa chỉ e-mail");
  return email;
}

/** Refusal when the run on a hosted database is not on the declared staging project. */
export const NOT_STAGING =
  "từ chối: chuỗi nối không thuộc dự án bản thử DU_LIEU_THU_DU_AN — lệnh chỉ nạp bản thử";

/**
 * The Supabase project a connection string points at: the `<ref>` of a pooler user `<role>.<ref>`, or of a direct host
 * `db.<ref>.supabase.co`. Null when it names neither.
 */
export function projectOf(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = /^db\.([a-z0-9]+)\.supabase\.co$/.exec(u.hostname);
  if (host) return host[1]!;
  const user = /^[a-z_]+\.([a-z0-9]+)$/.exec(decodeURIComponent(u.username));
  return user && u.hostname.endsWith(".supabase.com") ? user[1]! : null;
}

/**
 * Guard of a hosted run: both connection strings must point at the staging project the person declared
 * (DU_LIEU_THU_DU_AN, the project id of staging's SUPABASE_URL). Throws NOT_STAGING otherwise, before any connection.
 */
export function assertStaging(
  project: string | undefined,
  ownerUrl: string,
  loginUrl: string,
): void {
  const ref = project?.trim() ?? "";
  if (!/^[a-z0-9]{20}$/.test(ref) || projectOf(ownerUrl) !== ref || projectOf(loginUrl) !== ref)
    throw new Error(NOT_STAGING);
}

const zero = (): Record<TrialKind, number> =>
  Object.fromEntries(TRIAL_KINDS.map((k) => [k, 0])) as Record<TrialKind, number>;

/** The company by name, made when missing; refuses when two companies share the name. */
async function trialCompany(owner: Queryable): Promise<string> {
  const found = await owner.query<{ id: string }>("select id from companies where name = $1", [
    TRIAL_COMPANY,
  ]);
  if (found.rows.length > 1)
    throw new Error(
      `có ${found.rows.length} sàn tên ${TRIAL_COMPANY} — không biết nạp vào sàn nào`,
    );
  if (found.rows[0]) return found.rows[0].id;
  return (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      TRIAL_COMPANY,
    ])
  ).rows[0]!.id;
}

/**
 * Refuses, before any write, when a person the load writes as is no longer as the load made them: locked in the trial
 * company (row 18a: a locked member's session sees no company), or without a role the load writes with (the guide's
 * section 11 changes a role). Row level security would otherwise stop the load halfway with a raw error. The load never
 * undoes what the owner did while trying: it names the person and the screen that gives it back.
 */
async function refuseChangedPeople(owner: Queryable, companyId: string): Promise<void> {
  const needs = new Map<string, readonly Role[]>([
    ...Object.values(TRIAL_PEOPLE).map((p) => [p.email, p.roles] as const),
    ...sampleKeepers(companyId).map((k) => [k.email, ["ListAgent"] as const] as const),
  ]);
  const { rows } = await owner.query<{
    email: string;
    name: string;
    roles: string[];
    locked: boolean;
  }>(
    `select u.email, m.name, m.roles, m.locked_at is not null as locked
       from company_members m join identity.users u on u.id = m.user_id
      where m.company_id = $1 and u.email = any($2::text[]) order by m.name`,
    [companyId, [...needs.keys()]],
  );
  const locked = rows.filter((r) => r.locked).map((r) => `«${r.name}»`);
  if (locked.length)
    throw new Error(
      `${locked.join(", ")} đang bị khoá ở ${TRIAL_COMPANY} — lệnh chưa ghi gì; ` +
        "mở khoá ở Cài đặt › Thành viên rồi chạy lại",
    );
  const lacking = rows.flatMap((r) => {
    const missing = (needs.get(r.email) ?? []).filter((role) => !r.roles.includes(role));
    return missing.length
      ? [`«${r.name}» không còn vai ${missing.map((m) => label(m)).join(", ")}`]
      : [];
  });
  if (lacking.length)
    throw new Error(
      `${lacking.join("; ")} ở ${TRIAL_COMPANY} — lệnh chưa ghi gì; ` +
        "trả lại vai ở Cài đặt › Thành viên rồi chạy lại",
    );
}

/** The path of the guide, from the repository root. */
export const GUIDE_PATH = "docs/van-hanh/du-lieu-thu.md";

/** The counts the guide's table «Số đếm của một lần nạp» states, by kind; a kind missing from the table is absent. */
export function guideCounts(guide: string): Partial<Record<TrialKind, number>> {
  const out: Partial<Record<TrialKind, number>> = {};
  for (const line of guide.split("\n")) {
    const cells = line.split("|").map((c) => c.trim());
    if (cells.length < 4) continue;
    const kind = TRIAL_KINDS.find((k) => KIND_NAMES[k] === cells[1]!.toLowerCase());
    if (kind && /^\d+$/.test(cells[2]!)) out[kind] = Number(cells[2]);
  }
  return out;
}

/** A person by address, made when missing, and their membership of the company, made when missing. */
async function member(
  owner: Queryable,
  companyId: string,
  p: { id?: string; email: string; name: string; roles: readonly Role[] },
): Promise<{ id: string; added: boolean }> {
  await owner.query(
    `insert into identity.users (id, email, name) values (coalesce($1::uuid, gen_random_uuid()), $2, $3)
     on conflict do nothing`,
    [p.id ?? null, p.email, p.name],
  );
  const user = (
    await owner.query<{ id: string; name: string }>(
      "select id, name from identity.users where email = $1",
      [p.email],
    )
  ).rows[0]!;
  const added = await owner.query<{ user_id: string }>(
    `insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)
     on conflict do nothing returning user_id`,
    [companyId, user.id, user.name, [...p.roles]],
  );
  return { id: user.id, added: added.rows.length > 0 };
}

/** The owner's address as a company admin only: made when missing, its roles set when it is already a member. */
async function ownerAdmin(owner: Queryable, companyId: string, email: string): Promise<string[]> {
  const { id } = await member(owner, companyId, {
    email,
    name: "[Tên] Chủ kho",
    roles: OWNER_ROLES,
  });
  await owner.query(
    "update company_members set roles = $3 where company_id = $1 and user_id = $2",
    [companyId, id, [...OWNER_ROLES]],
  );
  const held = await owner.query<{ roles: string[] }>(
    "select roles from company_members where company_id = $1 and user_id = $2",
    [companyId, id],
  );
  return held.rows[0]!.roles;
}

/**
 * Loads the trial data into the one trial company. `owner` is the table owner's connection (company, people, shared
 * catalog); `pool` is the app's login role, the only one that writes company rows. `ownerEmail`, when given, becomes a
 * company admin of the trial company. A second run adds nothing.
 */
export async function loadTrialData(
  owner: Queryable,
  pool: DbPool,
  opts: { ownerEmail: string | null },
): Promise<LoadResult> {
  const added = zero();
  const existed = zero();
  const count = (kind: TrialKind, isNew: boolean) => {
    if (isNew) added[kind] += 1;
    else existed[kind] += 1;
  };

  await owner.query("begin");
  let companyId: string;
  let ownerRoles: string[] | null = null;
  const ids = {} as Record<PersonKey, string>;
  const keepers = new Map<string, string>();
  try {
    companyId = await trialCompany(owner);
    await refuseChangedPeople(owner, companyId);
    for (const [key, p] of Object.entries(TRIAL_PEOPLE) as [
      PersonKey,
      (typeof TRIAL_PEOPLE)[PersonKey],
    ][]) {
      const m = await member(owner, companyId, p);
      ids[key] = m.id;
      count("people", m.added);
    }
    for (const k of sampleKeepers(companyId)) {
      const m = await member(owner, companyId, { ...k, roles: ["ListAgent"] });
      keepers.set(k.name, m.id);
      count("people", m.added);
    }
    if (opts.ownerEmail) ownerRoles = await ownerAdmin(owner, companyId, opts.ownerEmail);
    for (const s of catalogLoadStatements(sampleCatalog())) await owner.query(s.text, s.values);
    await owner.query("commit");
  } catch (err) {
    await owner.query("rollback").catch(() => {});
    throw err;
  }

  const as =
    (key: PersonKey): RunAs =>
    (fn) =>
      withCompany(pool, { userId: ids[key], companyId }, fn);
  const plan = buildTrialPlan(companyId, {
    listAgent: ids.listAgent,
    keeperId: (name) => keepers.get(name)!,
  });

  // Listings and their unit links, as the team lead (createListing over the whole company).
  await as("teamLead")(async (c) => {
    const have = new Set(
      (
        await c.query("select id from listings where id = any($1::uuid[])", [
          plan.listings.filter((s) => /insert into listings/.test(s.text)).map((s) => s.values[0]),
        ])
      ).rows.map((r) => (r as { id: string }).id),
    );
    let skipping = false;
    for (const s of plan.listings) {
      if (/insert into listings/.test(s.text)) {
        skipping = have.has(s.values[0] as string);
        count("listings", !skipping);
      }
      if (!skipping) await c.query(s.text, s.values);
    }
  });

  // What is already there, read by the team lead, who reads the whole company: the load writes only what is missing, and
  // never leans on «on conflict» under row level security, which checks the new row before it looks for the old one
  // (round 4: after the owner changed a person, a row that was already there still failed the check).
  const have = await as("teamLead")(async (c) => {
    const ids = async (sql: string, values: unknown[]) =>
      new Set((await c.query(sql, [values])).rows.map((r) => String((r as { id: string }).id)));
    return {
      contacts: await ids(
        "select id from contacts where id = any($1::uuid[])",
        [...plan.sellers, ...plan.buyers].map((x) => x.id),
      ),
      owners: await ids(
        "select id from listing_owners where id = any($1::uuid[])",
        plan.owners.map((o) => o.id),
      ),
      called: await ids(
        "select distinct listing_id as id from owner_calls where listing_id = any($1::uuid[])",
        plan.calls.map((x) => x.listingId),
      ),
      links: await ids(
        "select id from share_link where id = any($1::uuid[])",
        plan.links.map((l) => l.id),
      ),
    };
  });

  // Contacts, each written by the person it belongs to: sellers by the list agent, buyers by the buyer agent.
  const writeContacts = (key: PersonKey, rows: TrialContact[]) =>
    as(key)(async (c) => {
      for (const r of rows) {
        if (have.contacts.has(r.id)) {
          count("contacts", false);
          continue;
        }
        const res = await c.query(
          `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member)
           values ($1, $2, $3, $4, $5, $6, $7, $7) on conflict (id) do nothing returning id`,
          [r.id, companyId, r.fullName, r.contactTypes, r.phones, r.phoneKey, ids[key]],
        );
        count("contacts", res.rows.length > 0);
      }
    });
  await writeContacts("listAgent", plan.sellers);
  await writeContacts("buyerAgent", plan.buyers);

  // Owner links, as the team lead (addListingOwner over the whole company).
  await as("teamLead")(async (c) => {
    for (const o of plan.owners) {
      if (have.owners.has(o.id)) {
        count("owners", false);
        continue;
      }
      const res = await c.query(
        `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
         values ($1, $2, $3, $4, $5, $6) on conflict (id) do nothing returning id`,
        [o.id, companyId, o.contactId, o.listingId, o.contactType, ids.teamLead],
      );
      count("owners", res.rows.length > 0);
    }
  });

  // Calls, by the list agent who keeps each listing, through the one writer of calls (row 14a).
  await as("listAgent")(async (c) => {
    for (const [i, call] of plan.calls.entries()) {
      if (have.called.has(call.listingId)) {
        count("calls", false);
        continue;
      }
      await recordOwnerCall(c, call.listingId, {
        outcome: call.outcome,
        note: i % 2 === 0 ? `[Tên] chủ nhà dặn gọi lại sau ${i + 1} ngày` : null,
      });
      count("calls", true);
    }
  });

  // Sent links, by the buyer agent who sent them. Which listings may go into a link is the answer of the sharing
  // module's send door, never a rule of this file: the same two checks it runs (pickRefusal, then refusedListings over
  // the listings module's checkSendable). The links are built on the listings it accepts, and each link is checked
  // again before it is written, so a link the app could not send is never loaded (rule up-to-30-ready-units).
  await as("buyerAgent")(async (c) => {
    // Server code of the listings module, loaded only on the writing path: a dry run and a refusal never reach it.
    const { checkSendable } = await import("@/modules/listings/server");
    const refusedIds = new Set(
      refusedListings(await checkSendable(c, plan.listingIds)).map((r) => r.id),
    );
    const links = trialLinks(
      companyId,
      plan.listingIds.filter((id) => !refusedIds.has(id)),
    );
    for (const l of links) {
      if (have.links.has(l.id)) {
        count("links", false);
        continue;
      }
      const why =
        pickRefusal(l.listingIds)?.error ??
        refusedListings(await checkSendable(c, l.listingIds))[0]?.why;
      if (why)
        throw new Error(
          `${l.recipientName ?? l.id}: cửa gửi link từ chối (${why}) — link này chưa ghi; báo người viết lệnh`,
        );
      const res = await c.query(
        `insert into share_link (id, company_id, sender_id, recipient_name, code, sent_at, open_count, interest_count,
                                 last_opened_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9) on conflict (id) do nothing returning id`,
        [
          l.id,
          companyId,
          ids.buyerAgent,
          l.recipientName,
          l.code,
          l.sentAt,
          l.openCount,
          l.interestCount,
          l.lastOpenedAt,
        ],
      );
      count("links", res.rows.length > 0);
      if (res.rows.length === 0) continue;
      for (const [position, listingId] of l.listingIds.entries())
        await c.query(
          `insert into share_link_listing (share_link_id, listing_id, company_id, position) values ($1, $2, $3, $4)`,
          [l.id, listingId, companyId, position],
        );
    }
  });

  // The company's own layer, by the company admin, through the layer's own writers (row 7e).
  const admin = as("companyAdmin");
  const layer = await admin(async (c) => ({
    labels: new Set(
      (await c.query("select concept from company_labels where retired_at is null")).rows.map(
        (r) => (r as { concept: string }).concept,
      ),
    ),
    pending: new Set(
      (await c.query("select raw_code from company_pending_units")).rows.map(
        (r) => (r as { raw_code: string }).raw_code,
      ),
    ),
  }));
  for (const l of LAYER_LABELS) {
    if (layer.labels.has(l.concept)) {
      count("labels", false);
      continue;
    }
    const w = await addLabel(admin, l);
    if (!w.ok) throw new Error(`không thêm được nhãn ${l.concept}: ${w.problem}`);
    count("labels", true);
  }
  for (const code of PENDING_CODES) {
    if (layer.pending.has(code)) {
      count("pendingUnits", false);
      continue;
    }
    const w = await addPendingUnit(admin, { rawCode: code });
    if (!w.ok) throw new Error(`không thêm được căn chờ ${code}: ${w.problem}`);
    count("pendingUnits", true);
  }

  return { companyId, added, existed, ownerRoles };
}
