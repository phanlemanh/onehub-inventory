// The company's contacts over HTTP (row 13a `lien-he-tren-luoi`, design §3): plain Request in, Response out, so the route
// files stay one line and tests call these directly. Every handler names its action of the permission table and opens
// the identity module's shared door first; migration 028's row rules and its change guard are the real limit, this door
// is the layer in front. No number leaves the server but in the answer of `reveal`, which writes its mark in the same
// transaction; the lookup answers an id only. Logs carry the action, the person, the contact and the outcome, never a
// name or a number.
import { randomUUID } from "node:crypto";

import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DoorError, OpenedDoor } from "@/modules/identity/server";

import {
  CONTACT_TYPES,
  contactInputProblems,
  phoneDigits,
  type ContactInput,
  type ContactInputProblem,
  type ContactDue,
  type ContactList,
  type ContactListItem,
  type ContactMember,
  type ContactType,
  type LeadSource,
} from "./contacts";
import { EraseBody, eraseContact, vnToday } from "./erase";
import { createLookupLimit } from "./lookup-limit";
import type { OwnersDeps } from "./owners-http";
import { readPhone } from "./phone";

const UNIQUE_VIOLATION = "23505";
const INSUFFICIENT_PRIVILEGE = "42501";
const FOREIGN_KEY_VIOLATION = "23503";
const CHECK_VIOLATION = "23514";
const SERIALIZATION_FAILURE = "40001";
/** Row ZL-4: how many times one press of the erase is tried when the database sends it back whole. */
const ERASE_TRIES = 3;
/** The unique key of one number, one active contact per company (migration 028). */
const ONE_NUMBER_ONE_CONTACT = "contacts_one_number_one_contact";
/** How numbers are kept in one text column (migration 022). */
const PHONE_SEPARATOR = ", ";

export type ContactsErrorCode =
  | DoorError
  | "not-found"
  | "bad-request"
  | "invalid"
  | "number-taken"
  | "conflict"
  | "still-owner"
  | "erased"
  | "not-erased"
  | "rate-limited";

const STATUS: Record<ContactsErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "not-found": 404,
  "bad-request": 400,
  invalid: 400,
  "number-taken": 409,
  conflict: 409,
  "still-owner": 409,
  // Row 18b: the contact's name and number were erased at that person's request; nothing more is done on it.
  erased: 409,
  // Row ZL-4 (migration 073): the erase went back whole each time it was tried, and nobody had saved the contact.
  "not-erased": 409,
  "rate-limited": 429,
  "server-error": 500,
};

function error(code: ContactsErrorCode, extra: Record<string, unknown> = {}): Response {
  return Response.json({ error: code, ...extra }, { status: STATUS[code] });
}

const Fields = {
  fullName: z.string(),
  contactTypes: z.array(z.string()).max(CONTACT_TYPES.length),
  phones: z.array(z.string()).max(20),
  email: z.string().optional(),
  leadSource: z.string().nullable().optional(),
  notes: z.string().optional(),
};
const CreateBody = z.object(Fields).strict();
const UpdateBody = z
  .object({
    version: z.number().int().min(1),
    fullName: Fields.fullName.optional(),
    contactTypes: Fields.contactTypes.optional(),
    phones: Fields.phones.optional(),
    email: Fields.email,
    leadSource: Fields.leadSource,
    notes: Fields.notes,
    ownerMember: z.uuid().optional(),
  })
  .strict();
const LookupBody = z.object({ phone: z.string() }).strict();
const MergeBody = z.object({ from: z.uuid(), version: z.number().int().min(1) }).strict();

/** What the handlers need from the identity module: its shared door and its query door; `now` drives the lookup limit. */
export type ContactsDeps = OwnersDeps & { now?: () => number };

export interface ContactsHandlers {
  /** `beside`: what the page reads with its list, in the same transaction; it travels as `beside` in the answer. */
  list(req: Request, beside?: Beside<unknown>): Promise<Response>;
  lookup(req: Request): Promise<Response>;
  create(req: Request): Promise<Response>;
  update(req: Request, id: string): Promise<Response>;
  reveal(req: Request, id: string): Promise<Response>;
  remove(req: Request, id: string): Promise<Response>;
  merge(req: Request, id: string): Promise<Response>;
  /** Row 18b: erase the contact's name and number at that person's request (POST /api/v1/contacts/[id]/erase). */
  erase(req: Request, id: string): Promise<Response>;
  /**
   * Row 18f: whether the contact was erased (GET /api/v1/contacts/[id]/erase), read-only, behind the erase's own door and
   * company cell: exactly {erased}, so a screen whose erase answer was lost says the true outcome instead of guessing.
   */
  erased(req: Request, id: string): Promise<Response>;
}

/** One usage line: who did what on which contact, and how it ended. Never a name, never a number. */
function usage(
  action: ActionName,
  ctx: OpenedDoor["ctx"] | null,
  contactId: string,
  outcome: string,
): void {
  console.info(
    `[lien-he] ${action} user=${ctx?.userId ?? "-"} contact=${contactId} result=${outcome}`,
  );
}

async function rowsOf<T>(client: DbClient, text: string, params: unknown[] = []): Promise<T[]> {
  return (await client.query(text, params)).rows as T[];
}

class Refused extends Error {
  constructor(
    readonly code: ContactsErrorCode,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(code);
  }
}

type Scope = "own" | "company" | null;
interface Rights {
  upd: Scope;
  rem: Scope;
  mrg: Scope;
}

interface Row {
  id: string;
  full_name: string;
  contact_types: string[];
  phone_tail: string;
  phone_count: number;
  created_by: string;
  created_at: Date | string;
  owner_member: string;
  email: string | null;
  lead_source: string | null;
  notes: string | null;
  version: number;
  updated_by: string | null;
  can_reveal: boolean;
  owner_listings: string[];
  /** Row 18e: the day of the request this removed contact is due to be erased for, YYYY-MM-DD, or null. */
  erase_due_on?: string | null;
  in_use?: boolean;
}

/**
 * The columns the API role may read (migration 028 §9), the reveal right, and the listings the contact owns now. The
 * join on listings lets the read rule of migration 044 (listings_read_not_removed) drop a removed listing: its owner
 * links stay (Hỏi-9) but it is no listing in use, so it neither shows on the row nor blocks removing the contact.
 */
const ROW_SELECT = `select c.id, c.full_name, c.contact_types, c.phone_tail, c.phone_count, c.created_by, c.created_at,
       c.owner_member, c.email, c.lead_source, c.notes, c.version, c.updated_by,
       to_char(c.erase_due_on, 'YYYY-MM-DD') as erase_due_on,
       c.removed_at is null as in_use,
       cardinality(app.contact_phones(c.id)) > 0 as can_reveal,
       coalesce((select array_agg(lo.listing_id::text order by lo.created_at, lo.id)
                   from listing_owners lo join listings l on l.id = lo.listing_id
                  where lo.contact_id = c.id and lo.removed_at is null), '{}') as owner_listings
  from contacts c`;
const ROW_SQL = `${ROW_SELECT}
 where c.removed_at is null`;

const RIGHTS_SQL = `select app.allowed('updateContact') as upd, app.allowed('removeContact') as rem,
       app.allowed('mergeContacts') as mrg`;

async function rightsOf(client: DbClient): Promise<Rights> {
  const r = (await rowsOf<Rights>(client, RIGHTS_SQL))[0];
  return { upd: r?.upd ?? null, rem: r?.rem ?? null, mrg: r?.mrg ?? null };
}

/** Ids and names of the company's members (app.contact_members, the 14th privileged function). */
async function membersOf(client: DbClient): Promise<ContactMember[]> {
  return (
    await rowsOf<{ user_id: string; name: string }>(
      client,
      "select user_id, name from app.contact_members()",
    )
  ).map((m) => ({ id: m.user_id, name: m.name }));
}

const isType = (t: string): t is ContactType => (CONTACT_TYPES as readonly string[]).includes(t);

function itemOf(r: Row, me: string, rights: Rights, names: Map<string, string>): ContactListItem {
  const mine = r.owner_member === me;
  return {
    id: r.id,
    fullName: r.full_name,
    contactTypes: r.contact_types.filter(isType),
    phoneTail: r.phone_tail,
    phoneCount: r.phone_count,
    ownerListings: r.owner_listings,
    createdBy: names.get(r.created_by) ?? "",
    createdAt: new Date(r.created_at).toISOString(),
    ownerMember: names.get(r.owner_member) ?? "",
    ownerMemberId: r.owner_member,
    email: r.email ?? "",
    leadSource: (r.lead_source as LeadSource | null) ?? null,
    notes: r.notes ?? "",
    mine,
    canReveal: r.can_reveal,
    canEdit: rights.upd === "company" || (rights.upd === "own" && mine),
    version: r.version,
    // Row ZL-4: a contact in use may be due too, and the agent in charge of it is not told: only dueOf says so.
    ...(r.erase_due_on && !r.in_use ? { eraseDueOn: r.erase_due_on } : {}),
  };
}

/** What a page reads beside its contacts, on the same connection. */
export type Beside<T> = (client: DbClient) => Promise<T>;

export async function contactListWith<T>(
  client: DbClient,
  me: string,
  beside: Beside<T> | undefined,
): Promise<ContactList & { beside?: T }> {
  const list = await contactListOf(client, me);
  return beside ? { ...list, beside: await beside(client) } : list;
}

/** The company's active contacts as `me` reads them, with what they may do: the list of GET /api/v1/contacts and the page. */
export async function contactListOf(client: DbClient, me: string): Promise<ContactList> {
  const rights = await rightsOf(client);
  const members = await membersOf(client);
  const names = new Map(members.map((m) => [m.id, m.name]));
  const rows = await rowsOf<Row>(client, `${ROW_SQL} order by c.created_at desc, c.id`);
  const create = (
    await rowsOf<{ add: string | null }>(client, "select app.allowed('createContact') as add")
  )[0];
  const due = await dueOf(client, me);
  return {
    contacts: rows.map((r) => itemOf(r, me, rights, names)),
    ...(rights.upd === "company" ? { team: members } : {}),
    ...(due ? { due } : {}),
    may: {
      add: (create?.add ?? null) !== null,
      edit: rights.upd,
      remove: rights.rem,
      merge: rights.mrg === "company",
    },
  };
}

/** Whether the viewer holds the company erase cell: the team lead (row 18b). No one else is shown a removed contact. */
async function erasesForCompany(client: DbClient): Promise<boolean> {
  const cell = (
    await rowsOf<{ erase: string | null }>(
      client,
      "select app.allowed('eraseContactPersonalData') as erase",
    )
  )[0];
  return cell?.erase === "company";
}

/** One answer names at most this many, and says when others stay (`more`): the screen then never says it is done. */
const SAME_NUMBER_MAX = 50;

/**
 * Everyone due to be erased, by the contact that holds them now: a row merged while it waited stands for the contact it was
 * merged into, which carries its day (row ZL-4). Erasing that contact erases the merged row and its mark.
 */
const DUE_SQL = `with recursive up (id, into_id, due) as (
         select c.id, c.merged_into, c.erase_due_on from contacts c
          where c.full_name is not null and c.erase_due_on is not null
         union
         select k.id, k.merged_into, up.due from up join contacts k on k.id = up.into_id
          where k.full_name is not null)
       select up.id, to_char(min(up.due), 'YYYY-MM-DD') as due
         from up join contacts c on c.id = up.id
        where up.into_id is null
        group by up.id, c.removed_at order by min(up.due), c.removed_at desc, up.id`;

/**
 * Row 18e: every contact of the company due to be erased (marked by app.mark_same_number_for_erase, migration 049, not
 * erased yet), removed or, since row ZL-4 (migration 073), in use, earliest day first, at most 50, as the grid draws
 * them; null without the company erase cell or when nobody is due. The erase answer and GET /api/v1/contacts both read it,
 * so the reminder is the same everywhere. `first`: those the erase being answered marked come before everyone else, so the
 * limit never leaves them out.
 */
export async function dueOf(
  client: DbClient,
  me: string,
  first: readonly string[] = [],
): Promise<ContactDue | null> {
  if (!(await erasesForCompany(client))) return null;
  const due = await rowsOf<{ id: string; due: string }>(client, DUE_SQL);
  if (due.length === 0) return null;
  const mine = new Set(first);
  const shown = [...due.filter((d) => mine.has(d.id)), ...due.filter((d) => !mine.has(d.id))].slice(
    0,
    SAME_NUMBER_MAX,
  );
  const read = new Map(
    (
      await rowsOf<Row>(client, `${ROW_SELECT}\n where c.id = any ($1::uuid[])`, [
        shown.map((d) => d.id),
      ])
    ).map((r) => [r.id, r]),
  );
  const names = new Map((await membersOf(client)).map((m) => [m.id, m.name]));
  const rights = await rightsOf(client);
  return {
    rows: shown.flatMap((d) => {
      const r = read.get(d.id);
      if (!r) return [];
      return [
        {
          ...itemOf(r, me, rights, names),
          eraseDueOn: d.due,
          ...(r.in_use ? { inUse: true as const } : {}),
        },
      ];
    }),
    more: due.length > shown.length,
    since: due[0]!.due,
  };
}

/**
 * Row 18e: every removed contact a team lead's whole number names (app.removed_contacts_for_phone, migration 049, newest
 * removed first), as the grid draws them, at most 50. The function answers ids only, for the company erase cell only;
 * the rows are read through the API role's own columns, never its numbers. Anyone else is never asked.
 */
async function removedAllFor(
  client: DbClient,
  me: string,
  digits: string,
): Promise<{ rows: ContactListItem[]; more: boolean } | null> {
  if (!(await erasesForCompany(client))) return null;
  const ids = (
    await rowsOf<{ id: string }>(
      client,
      "select id from app.removed_contacts_for_phone($1) as id",
      [digits],
    )
  ).map((r) => r.id);
  if (ids.length === 0) return null;
  const shown = ids.slice(0, SAME_NUMBER_MAX);
  const read = await rowsOf<Row>(
    client,
    `${ROW_SELECT}
 where c.id = any ($1::uuid[]) and c.removed_at is not null and c.full_name is not null`,
    [shown],
  );
  const byId = new Map(read.map((r) => [r.id, r]));
  const rows = shown.flatMap((id) => {
    const r = byId.get(id);
    return r ? [r] : [];
  });
  if (rows.length === 0) return null;
  const names = new Map((await membersOf(client)).map((m) => [m.id, m.name]));
  const rights = await rightsOf(client);
  return {
    rows: rows.map((r) => itemOf(r, me, rights, names)),
    more: ids.length > SAME_NUMBER_MAX,
  };
}

/** What an erase reads of a contact before and after it, in use or removed: never its name or numbers. */
interface Held {
  version: number;
  removed: boolean;
  merged: boolean;
  updated_by: string | null;
  created_by: string;
}

/** The contact `id` unless it was erased (an empty name), whether in use, removed or merged. */
async function heldRow(client: DbClient, id: string): Promise<Held | undefined> {
  return (
    await rowsOf<Held>(
      client,
      `select c.version, c.removed_at is not null as removed,
              c.merged_into is not null as merged, c.updated_by, c.created_by
         from contacts c where c.id = $1 and c.full_name is not null`,
      [id],
    )
  )[0];
}

/**
 * One erase at a time in a company. An erase marks the others with the number and empties its contact in one
 * transaction, so two at once, on two contacts of one number, would each wait for the other until the database stopped
 * one of them.
 */
async function eraseInTurn(client: DbClient): Promise<void> {
  await client.query(
    `select pg_advisory_xact_lock(hashtextextended('contacts_erase:' || current_setting('app.company_id', true), 0))`,
  );
}

/** One active contact as the viewer reads it, or none. */
async function oneRow(client: DbClient, id: string): Promise<Row | undefined> {
  return (await rowsOf<Row>(client, `${ROW_SQL} and c.id = $1`, [id]))[0];
}

/**
 * Why a contact is not among the active ones: erased (an empty name is the mark, held by contacts_erased_empty in
 * migration 044) answers 409 erased before any other check; anything else, gone or of another company, is not found.
 */
async function absent(client: DbClient, ids: readonly string[]): Promise<never> {
  const erased = await rowsOf<{ id: string }>(
    client,
    "select id from contacts where id = any ($1::uuid[]) and full_name is null",
    [ids],
  );
  throw new Refused(erased.length > 0 ? "erased" : "not-found");
}

async function itemById(client: DbClient, door: OpenedDoor, id: string): Promise<ContactListItem> {
  const row = await oneRow(client, id);
  if (!row) throw new Refused("not-found");
  const names = new Map((await membersOf(client)).map((m) => [m.id, m.name]));
  return itemOf(row, door.ctx.userId, await rightsOf(client), names);
}

/** The first typed number another active contact already has: which contact, and which number of the input. */
async function takenNumber(
  client: DbClient,
  digits: readonly string[],
  except: string | null,
): Promise<{ id: string; fullName: string; index: number } | null> {
  for (const [index, d] of digits.entries()) {
    const found = (
      await rowsOf<{ id: string | null }>(client, "select app.contact_for_phone($1) as id", [d])
    )[0]?.id;
    if (found && found !== except) {
      const row = await oneRow(client, found);
      return { id: found, fullName: row?.full_name ?? "", index };
    }
  }
  return null;
}

const blankToNull = (s: string | undefined | null) => {
  const t = (s ?? "").trim();
  return t === "" ? null : t;
};

/**
 * Row ZL-4 (migration 073): the person's conversation moved to another contact while the erase was being saved, which only
 * the end of the transaction can tell. So the whole of it is tried again, marks and all, and nothing inside `once` can
 * stand in for that. Null when it went back every time: nothing is erased, and nobody is marked.
 */
async function triedAgain<T>(once: () => Promise<T>): Promise<T | null> {
  for (let n = 0; n < ERASE_TRIES; n += 1)
    try {
      return await once();
    } catch (err) {
      if ((err as { code?: string }).code !== SERIALIZATION_FAILURE) throw err;
    }
  return null;
}

export function createContactsHandlers(deps: ContactsDeps): ContactsHandlers {
  const underLimit = createLookupLimit(30, deps.now ?? Date.now);
  const validId = (id: string) => z.uuid().safeParse(id).success;

  async function guarded(
    req: Request,
    action: ActionName,
    contactId: string,
    fn: (
      door: OpenedDoor,
      run: <T>(f: (c: DbClient) => Promise<T>) => Promise<T>,
    ) => Promise<Response>,
  ): Promise<Response> {
    let ctx: OpenedDoor["ctx"] | null = null;
    try {
      const door = await deps.door(req, action);
      if (typeof door === "string") {
        usage(action, null, contactId, door);
        return error(door);
      }
      ctx = door.ctx;
      if (contactId !== "-" && !validId(contactId)) throw new Refused("not-found");
      const res = await fn(door, (f) => deps.withCompany(door.pool, door.ctx, f));
      usage(action, ctx, contactId, String(res.status));
      return res;
    } catch (err) {
      const pg = err as { code?: string; constraint?: string };
      const code: ContactsErrorCode =
        err instanceof Refused
          ? err.code
          : pg.code === UNIQUE_VIOLATION && pg.constraint === ONE_NUMBER_ONE_CONTACT
            ? "number-taken"
            : pg.code === INSUFFICIENT_PRIVILEGE
              ? "forbidden"
              : pg.code === SERIALIZATION_FAILURE
                ? "conflict"
                : pg.code === FOREIGN_KEY_VIOLATION || pg.code === CHECK_VIOLATION
                  ? "invalid"
                  : "server-error";
      usage(action, ctx, contactId, code);
      if (code === "server-error") console.error("[lien-he] lỗi máy chủ:", pg.code ?? "không rõ");
      return error(code, err instanceof Refused ? err.extra : {});
    }
  }

  async function body<T>(req: Request, schema: z.ZodType<T>): Promise<T | null> {
    try {
      const parsed = schema.safeParse(await req.json());
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  }

  return {
    list: (req, beside) =>
      guarded(req, "viewContacts", "-", async (door, run) =>
        Response.json(await run((client) => contactListWith(client, door.ctx.userId, beside))),
      ),

    lookup: (req) =>
      guarded(req, "viewContacts", "-", async (door, run) => {
        const input = await body(req, LookupBody);
        if (!input) return error("bad-request");
        const phone = readPhone(input.phone);
        if (!phone.ok) return error("bad-request");
        if (!underLimit(door.ctx.userId)) return error("rate-limited");
        const found = await run(async (client) => {
          const id =
            (
              await rowsOf<{ id: string | null }>(
                client,
                "select app.contact_for_phone($1) as id",
                [phone.digits],
              )
            )[0]?.id ?? null;
          if (id) return { id };
          const removed = await removedAllFor(client, door.ctx.userId, phone.digits);
          return removed
            ? { id: null, removed: removed.rows, ...(removed.more ? { more: true } : {}) }
            : { id: null };
        });
        return Response.json(found);
      }),

    create: (req) =>
      guarded(req, "createContact", "-", async (door, run) => {
        const input = await body(req, CreateBody);
        if (!input) return error("bad-request");
        const problems = contactInputProblems(input);
        if (problems.length > 0) return error("invalid", { problems });
        const digits = phoneDigits(input.phones);
        const item = await run(async (client) => {
          const taken = await takenNumber(client, digits, null);
          if (taken) throw new Refused("number-taken", { taken });
          const id = randomUUID();
          await client.query(
            `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member,
                                   email, lead_source, notes)
             values ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9, $10)`,
            [
              id,
              door.ctx.companyId,
              input.fullName.trim(),
              [...new Set(input.contactTypes.filter(isType))],
              digits.join(PHONE_SEPARATOR),
              digits[0],
              door.ctx.userId,
              blankToNull(input.email),
              blankToNull(input.leadSource),
              blankToNull(input.notes),
            ],
          );
          return itemById(client, door, id);
        });
        return Response.json(item, { status: 201 });
      }),

    update: (req, id) =>
      guarded(req, "updateContact", id, async (door, run) => {
        const input = await body(req, UpdateBody);
        if (!input) return error("bad-request");
        if (input.ownerMember !== undefined && door.scope !== "company") return error("forbidden");
        const item = await run(async (client) => {
          const current = await oneRow(client, id);
          if (!current) return absent(client, [id]);
          if (door.scope !== "company" && current.owner_member !== door.ctx.userId)
            throw new Refused("forbidden");
          const names = new Map((await membersOf(client)).map((m) => [m.id, m.name]));
          if (current.version !== input.version) {
            const latest = itemOf(current, door.ctx.userId, await rightsOf(client), names);
            const by = names.get(current.updated_by ?? current.created_by) ?? "";
            throw new Refused("conflict", { latest, by });
          }
          // The check of the whole record as it will be; numbers not sent stay, so they are not checked here.
          const merged: ContactInput = {
            fullName: input.fullName ?? current.full_name,
            contactTypes: input.contactTypes ?? current.contact_types,
            phones: input.phones ?? ["0900000000"],
            email: input.email ?? current.email ?? "",
            leadSource: input.leadSource === undefined ? current.lead_source : input.leadSource,
            notes: input.notes ?? current.notes ?? "",
          };
          const problems: ContactInputProblem[] = contactInputProblems(merged).filter(
            (p) => input.phones !== undefined || p.field !== "phones",
          );
          if (problems.length > 0) throw new Refused("invalid", { problems });
          const sets: string[] = [];
          const params: unknown[] = [id];
          const set = (column: string, value: unknown) => {
            params.push(value);
            sets.push(`${column} = $${params.length}`);
          };
          if (input.fullName !== undefined) set("full_name", input.fullName.trim());
          if (input.contactTypes !== undefined)
            set("contact_types", [...new Set(input.contactTypes.filter(isType))]);
          if (input.phones !== undefined) {
            const digits = phoneDigits(input.phones);
            const taken = await takenNumber(client, digits, id);
            if (taken) throw new Refused("number-taken", { taken });
            set("phones", digits.join(PHONE_SEPARATOR));
            set("phone_key", digits[0]);
          }
          if (input.email !== undefined) set("email", blankToNull(input.email));
          if (input.leadSource !== undefined) set("lead_source", blankToNull(input.leadSource));
          if (input.notes !== undefined) set("notes", blankToNull(input.notes));
          if (input.ownerMember !== undefined) set("owner_member", input.ownerMember);
          set("version", input.version + 1);
          set("updated_by", door.ctx.userId);
          const r = await client.query(
            `update contacts set ${sets.join(", ")} where id = $1 and removed_at is null`,
            params,
          );
          if (r.rowCount === 0) throw new Refused("not-found");
          return itemById(client, door, id);
        });
        return Response.json(item);
      }),

    reveal: (req, id) =>
      guarded(req, "updateContact", id, async (door, run) => {
        const phones = await run(async (client) => {
          const current = await oneRow(client, id);
          if (!current) return absent(client, [id]);
          const numbers =
            (
              await rowsOf<{ phones: string[] | null }>(
                client,
                "select app.contact_phones($1) as phones",
                [id],
              )
            )[0]?.phones ?? [];
          if (numbers.length === 0) throw new Refused("forbidden");
          // The mark in the same transaction: if it cannot be written, the number is not given.
          await client.query(
            `insert into contact_phone_reveals (id, company_id, contact_id, user_id) values ($1, $2, $3, $4)`,
            [randomUUID(), door.ctx.companyId, id, door.ctx.userId],
          );
          return numbers;
        });
        return Response.json({ phones });
      }),

    remove: (req, id) =>
      guarded(req, "removeContact", id, async (door, run) => {
        await run(async (client) => {
          const current = await oneRow(client, id);
          if (!current) return absent(client, [id]);
          const mine = current.owner_member === door.ctx.userId;
          if (door.scope !== "company" && !mine) throw new Refused("forbidden");
          // Hỏi-4 lối C: a contact that is still the owner of a listing is not removed. The links the viewer cannot
          // read still count: a contact in the viewer's charge whose numbers the guard hides is the owner of a listing.
          const units = current.owner_listings.length;
          const hidden = units === 0 && door.scope !== "company" && !current.can_reveal;
          if (units > 0 || hidden) throw new Refused("still-owner", { units: Math.max(units, 1) });
          const r = await client.query(
            `update contacts set removed_at = now(), removed_by = $2, updated_by = $2, version = version + 1
              where id = $1 and removed_at is null`,
            [id, door.ctx.userId],
          );
          if (r.rowCount === 0) throw new Refused("not-found");
        });
        return new Response(null, { status: 204 });
      }),

    merge: (req, id) =>
      guarded(req, "mergeContacts", id, async (door, run) => {
        const input = await body(req, MergeBody);
        if (!input) return error("bad-request");
        if (input.from === id) return error("bad-request");
        const item = await run(async (client) => {
          // Both rows locked in id order, so two merges of the same pair wait for each other instead of deadlocking.
          const locked = await rowsOf<{ id: string }>(
            client,
            "select id from contacts where id = any ($1::uuid[]) and removed_at is null order by id for update",
            [[id, input.from]],
          );
          if (locked.length < 2) return absent(client, [id, input.from]);
          const keep = await oneRow(client, id);
          const gone = await oneRow(client, input.from);
          if (!keep || !gone) throw new Refused("not-found");
          if (keep.version !== input.version) {
            const names = new Map((await membersOf(client)).map((m) => [m.id, m.name]));
            const latest = itemOf(keep, door.ctx.userId, await rightsOf(client), names);
            throw new Refused("conflict", {
              latest,
              by: names.get(keep.updated_by ?? keep.created_by) ?? "",
            });
          }
          const numbersOf = async (contact: string) =>
            (
              await rowsOf<{ phones: string[] | null }>(
                client,
                "select app.contact_phones($1) as phones",
                [contact],
              )
            )[0]?.phones ?? [];
          const kept = await numbersOf(id);
          const moved = await numbersOf(input.from);
          if (kept.length === 0 || moved.length === 0) throw new Refused("forbidden");
          const numbers = [...kept, ...moved.filter((n) => !kept.includes(n))];
          // B leaves first, pointing at A: its numbers are free before A takes them.
          await client.query(
            `update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3,
                                 version = version + 1
              where id = $1 and removed_at is null`,
            [input.from, id, door.ctx.userId],
          );
          await client.query(
            `update contacts set phones = $2, phone_key = $3, contact_types = $4, email = $5, lead_source = $6,
                                 notes = $7, updated_by = $8, version = $9
              where id = $1 and removed_at is null`,
            [
              id,
              numbers.join(PHONE_SEPARATOR),
              numbers[0],
              [...new Set([...keep.contact_types, ...gone.contact_types])],
              keep.email ?? gone.email,
              keep.lead_source ?? gone.lead_source,
              [keep.notes, gone.notes].filter((n): n is string => !!n).join("\n") || null,
              door.ctx.userId,
              keep.version + 1,
            ],
          );
          // Every listing in use B owns moves to A, unless A owns it already: B's link closes (the merger, now), A's
          // opens. A removed listing is not read (the join, migration 044): its owner links stay as they were (Hỏi-9).
          const links = await rowsOf<{ listing_id: string; contact_type: string }>(
            client,
            `select lo.listing_id, lo.contact_type from listing_owners lo join listings l on l.id = lo.listing_id
              where lo.contact_id = $1 and lo.removed_at is null`,
            [input.from],
          );
          await client.query(
            `update listing_owners set removed_at = now(), removed_by = $2
              where contact_id = $1 and removed_at is null and listing_id = any ($3::uuid[])`,
            [input.from, door.ctx.userId, links.map((l) => l.listing_id)],
          );
          for (const link of links) {
            if (keep.owner_listings.includes(link.listing_id)) continue;
            await client.query(
              `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
               values ($1, $2, $3, $4, $5, $6)`,
              [
                randomUUID(),
                door.ctx.companyId,
                id,
                link.listing_id,
                link.contact_type,
                door.ctx.userId,
              ],
            );
          }
          return itemById(client, door, id);
        });
        return Response.json(item);
      }),

    // Row 18b (Hỏi-1, Hỏi-8): one call to app.erase_contact, which checks the cell, the company, the version and the
    // day again and empties the contact with its merge chain in one transaction. A day after today in Vietnam is
    // refused here, before the database.
    erase: (req, id) =>
      guarded(req, "eraseContactPersonalData", id, async (door, run) => {
        const input = await body(req, EraseBody);
        if (!input) return error("bad-request");
        const { version, requestedOn } = input;
        if (requestedOn > vnToday(new Date((deps.now ?? Date.now)()))) return error("invalid");
        const typed = input.phone === undefined ? null : readPhone(input.phone);
        if (typed && !typed.ok) return error("bad-request");
        const once = async (client: DbClient) => {
          await eraseInTurn(client);
          // Row 18e: in the same transaction, before the name and numbers are emptied, the database marks every removed
          // contact that keeps one of its full numbers, a merged row's or the typed one, with the request day (migration
          // 049). The server never holds them. A refused erase rolls the marks back: nobody is marked for nothing.
          await client.query("savepoint erase_marks");
          const marked = (
            await rowsOf<{ id: string }>(
              client,
              "select id from app.mark_same_number_for_erase($1, $2, $3) as id",
              [id, typed?.ok ? typed.digits : null, requestedOn],
            )
          ).map((r) => r.id);
          const done = await eraseContact(client, { id, version, requestedOn });
          if (done.ok) {
            const due = await dueOf(client, door.ctx.userId, marked);
            const left = due?.rows ?? [];
            // Row ZL-4: who waits from another request is not the person just erased: the dialog never goes on to them.
            const others = left.map((r) => r.id).filter((due) => !marked.includes(due));
            return { done, left, others, more: due?.more ?? false };
          }
          await client.query("rollback to savepoint erase_marks");
          if (done.code !== "conflict") return { done };
          // A save meanwhile: the dialog says who saved (ST-contacts-conflict), as the edit's conflict does. A contact
          // removed meanwhile is still erased with the version answered here; one merged meanwhile gave its numbers to
          // the contact kept, so no version is answered: that contact is the one to erase (S4-r7 t6).
          // Read again: the erase waited for the save it lost to.
          const now = await heldRow(client, id);
          const names = new Map((await membersOf(client)).map((m) => [m.id, m.name]));
          const by = now ? (names.get(now.updated_by ?? now.created_by) ?? "") : "";
          const gone = now?.merged ? "merged" : now?.removed ? "removed" : undefined;
          const latest = { version: gone === "merged" ? null : (now?.version ?? null) };
          return { done, extra: { by, latest, ...(gone ? { gone } : {}) } };
        };
        const result = await triedAgain(() => run(once));
        if (!result) return error("not-erased");
        if (!result.done.ok) return error(result.done.code, result.extra);
        const { left = [], others = [], more = false } = result;
        return Response.json({
          version: result.done.version,
          ...(left.length > 0 ? { left } : {}),
          ...(others.length > 0 ? { others } : {}),
          ...(more ? { more } : {}),
        });
      }),

    // Row 18f (G-1812-8): one read under the API role, the mark absent() reads, nothing written. A contact of another
    // company is not seen at all, so it is not found, as for every command.
    erased: (req, id) =>
      guarded(req, "eraseContactPersonalData", id, async (_door, run) => {
        const erased = await run(async (client) => {
          if (!(await erasesForCompany(client))) throw new Refused("forbidden");
          const [found] = await rowsOf<{ erased: boolean }>(
            client,
            "select (full_name is null) as erased from contacts where id = $1",
            [id],
          );
          if (!found) throw new Refused("not-found");
          return found.erased;
        });
        return Response.json({ erased });
      }),
  };
}
