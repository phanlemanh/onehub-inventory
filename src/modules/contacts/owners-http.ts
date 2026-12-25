// The owners of a listing over HTTP (row 13 `so-chu-nha`, design §3): plain Request in, Response out, so the route files
// stay one line and tests call these directly. Every handler names its action of the permission table and opens the
// identity module's shared door first; the database's row rules (migration of row 13) are the real limit, this door is
// the layer in front. The full number leaves the server only in the answer of `reveal`, which writes the reveal mark in
// the same transaction. Logs carry the action, the person, the listing and the outcome, never a name or a number.
import { randomUUID } from "node:crypto";

import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import {
  OWNER_CONTACT_TYPES,
  ownerInputProblems,
  type OwnerInputProblem,
  type OwnerRow,
  type OwnersRead,
} from "./owners";
import { readPhone } from "./phone";

const UNIQUE_VIOLATION = "23505";
const INSUFFICIENT_PRIVILEGE = "42501";
/** The unique key of one number, one contact per company (migration of row 13). */
const ONE_NUMBER_ONE_CONTACT = "contacts_one_number_one_contact";

export type OwnersErrorCode = DoorError | "not-found" | "bad-request" | "invalid" | "already-owner";

const STATUS: Record<OwnersErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "not-found": 404,
  "bad-request": 400,
  invalid: 400,
  "already-owner": 409,
  "server-error": 500,
};

function error(code: OwnersErrorCode, extra: Record<string, unknown> = {}): Response {
  return Response.json({ error: code, ...extra }, { status: STATUS[code] });
}

const AddBody = z
  .object({
    fullName: z.string(),
    phone: z.string(),
    contactType: z.enum(OWNER_CONTACT_TYPES as [string, ...string[]]),
  })
  .strict();

/** What the handlers need from the identity module: its shared door and its query door. */
export interface OwnersDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

export interface OwnersHandlers {
  list(req: Request, listingId: string): Promise<Response>;
  add(req: Request, listingId: string): Promise<Response>;
  reveal(req: Request, listingId: string, ownerId: string): Promise<Response>;
  remove(req: Request, listingId: string, ownerId: string): Promise<Response>;
}

/** One usage line: who did what on which listing, and how it ended. Never a name, never a number. */
function usage(
  action: ActionName,
  ctx: OpenedDoor["ctx"] | null,
  listingId: string,
  outcome: string,
): void {
  console.info(
    `[chu-nha] ${action} user=${ctx?.userId ?? "-"} listing=${listingId} result=${outcome}`,
  );
}

/** The rows of one query, typed by the caller (DbClient answers unknown rows). */
async function rowsOf<T>(client: DbClient, text: string, params: unknown[]): Promise<T[]> {
  return (await client.query(text, params)).rows as T[];
}

class Refused extends Error {
  constructor(readonly code: OwnersErrorCode) {
    super(code);
  }
}

/** The listing as the person may touch it: 404 when the company has no such listing, 403 when the scope is `own` and the person does not keep it. */
async function keptListing(
  client: DbClient,
  door: OpenedDoor,
  listingId: string,
): Promise<boolean> {
  const r = await rowsOf<{ mine: boolean }>(
    client,
    "select app.listing_kept_by_me(id) as mine from listings where id = $1",
    [listingId],
  );
  const row = r[0];
  if (!row) throw new Refused("not-found");
  if (door.scope !== "company" && !row.mine) throw new Refused("forbidden");
  return row.mine;
}

const fieldsOf = (problems: readonly OwnerInputProblem[]) => problems.map((p) => p.field);

export function createOwnersHandlers(deps: OwnersDeps): OwnersHandlers {
  async function guarded(
    req: Request,
    action: ActionName,
    listingId: string,
    fn: (
      door: OpenedDoor,
      run: <T>(f: (c: DbClient) => Promise<T>) => Promise<T>,
    ) => Promise<Response>,
  ): Promise<Response> {
    let ctx: OpenedDoor["ctx"] | null = null;
    try {
      const door = await deps.door(req, action);
      if (typeof door === "string") {
        usage(action, null, listingId, door);
        return error(door);
      }
      ctx = door.ctx;
      if (!validId(listingId)) throw new Refused("not-found");
      const res = await fn(door, (f) => deps.withCompany(door.pool, door.ctx, f));
      usage(action, ctx, listingId, String(res.status));
      return res;
    } catch (err) {
      const code: OwnersErrorCode =
        err instanceof Refused
          ? err.code
          : (err as { code?: string }).code === UNIQUE_VIOLATION
            ? "already-owner"
            : (err as { code?: string }).code === INSUFFICIENT_PRIVILEGE
              ? "forbidden"
              : "server-error";
      usage(action, ctx, listingId, code);
      if (code === "server-error")
        console.error("[chu-nha] lỗi máy chủ:", (err as { code?: string }).code ?? "không rõ");
      return error(code);
    }
  }
  const validId = (id: string) => z.uuid().safeParse(id).success;

  return {
    list: (req, listingId) =>
      guarded(req, "viewOwnerPhone", listingId, async (door, run) => {
        const read = await run(async (client): Promise<OwnersRead> => {
          const mine = await keptListing(client, door, listingId);
          const r = await rowsOf<{
            id: string;
            contact_id: string;
            full_name: string | null;
            contact_type: OwnerRow["contactType"];
            phone_tail: string | null;
            version: number;
            owner_member: string;
          }>(
            client,
            `select lo.id, lo.contact_id, c.full_name, lo.contact_type, c.phone_tail, c.version, c.owner_member
               from listing_owners lo join contacts c on c.id = lo.contact_id
              where lo.listing_id = $1 and lo.removed_at is null
              order by lo.created_at, lo.id`,
            [listingId],
          );
          return {
            mine,
            // Row 18b: an erased contact has no name (contacts_erased_empty, migration 044); its line stays, empty.
            owners: r.map((o) => ({
              id: o.id,
              contactId: o.contact_id,
              fullName: o.full_name ?? "",
              contactType: o.contact_type,
              phoneTail: o.full_name === null ? null : o.phone_tail,
              ...(o.full_name === null ? { erased: true as const } : {}),
              // Row 18b (AC-6): what an edit of the owner needs — the version it starts from, and whether the person
              // reading is in charge of the contact (the own scope of updateContact, Hỏi-6). An erased owner has none.
              ...(o.full_name === null
                ? {}
                : { contactVersion: o.version, inCharge: o.owner_member === door.ctx.userId }),
            })),
          };
        });
        return Response.json(read);
      }),

    add: (req, listingId) =>
      guarded(req, "addListingOwner", listingId, async (door, run) => {
        let input: z.infer<typeof AddBody>;
        try {
          const parsed = AddBody.safeParse(await req.json());
          if (!parsed.success) return error("bad-request");
          input = parsed.data;
        } catch {
          return error("bad-request");
        }
        const problems = ownerInputProblems(input);
        const phone = readPhone(input.phone);
        if (problems.length > 0 || !phone.ok)
          return error("invalid", { fields: fieldsOf(problems) });
        const fullName = input.fullName.trim();
        const contactType = input.contactType as OwnerRow["contactType"];
        const saved = await run(async (client) => {
          await keptListing(client, door, listingId);
          // One number, one contact of the company: the existing contact by its number, else a new one. The id is made
          // here, since the new contact is not readable until it is linked (its read rule goes through an owner link).
          const found = async () =>
            (
              await rowsOf<{ id: string | null }>(
                client,
                "select app.contact_for_phone($1) as id",
                [phone.digits],
              )
            )[0]?.id ?? null;
          let contactId = await found();
          let linkedExisting = contactId !== null;
          if (!contactId) {
            const made = randomUUID();
            // Not `on conflict do nothing`: Postgres checks an ON CONFLICT insert against the read rule too, and a new
            // contact is not readable before its link exists. Another agent recording the same number at the same
            // moment wins on the unique key: the savepoint keeps this transaction, and the second lookup finds theirs.
            await client.query("savepoint new_contact", []);
            try {
              await client.query(
                `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by)
                 values ($1, $2, $3, $4, $5, $5, $6)`,
                [made, door.ctx.companyId, fullName, [contactType], phone.digits, door.ctx.userId],
              );
            } catch (err) {
              if ((err as { constraint?: string }).constraint !== ONE_NUMBER_ONE_CONTACT) throw err;
              await client.query("rollback to savepoint new_contact", []);
            }
            contactId = await found();
            if (!contactId) throw new Error("contact not found after insert");
            linkedExisting = contactId !== made;
          }
          const id = randomUUID();
          await client.query(
            // The side says whose unit it is should this contact be merged later (row ZL-3); the number typed here tells it.
            `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by, side)
             values ($1, $2, $3, $4, $5, $6, app.contact_number_side($3, $7))`,
            [
              id,
              door.ctx.companyId,
              contactId,
              listingId,
              contactType,
              door.ctx.userId,
              phone.digits,
            ],
          );
          const c = await rowsOf<{ full_name: string; phone_tail: string }>(
            client,
            "select full_name, phone_tail from contacts where id = $1",
            [contactId],
          );
          const contact = c[0];
          if (!contact) throw new Error("linked contact not readable");
          const owner: OwnerRow = {
            id,
            contactId,
            fullName: contact.full_name,
            contactType,
            phoneTail: contact.phone_tail,
          };
          return { owner, linkedExisting };
        });
        return Response.json(saved, { status: 201 });
      }),

    reveal: (req, listingId, ownerId) =>
      guarded(req, "viewOwnerPhone", listingId, async (door, run) => {
        if (!validId(ownerId)) return error("not-found");
        const phones = await run(async (client) => {
          await keptListing(client, door, listingId);
          const r = await rowsOf<{ contact_id: string }>(
            client,
            `select lo.contact_id from listing_owners lo
              where lo.id = $1 and lo.listing_id = $2 and lo.removed_at is null`,
            [ownerId, listingId],
          );
          const row = r[0];
          if (!row) throw new Refused("not-found");
          // The numbers only through the privileged function of row 13a (Hỏi-1 lối D): the API role reads no number.
          const numbers =
            (
              await rowsOf<{ phones: string[] | null }>(
                client,
                "select app.contact_phones($1) as phones",
                [row.contact_id],
              )
            )[0]?.phones ?? [];
          if (numbers.length === 0) throw new Refused("forbidden");
          // The mark in the same transaction: if it cannot be written, the number is not given.
          await client.query(
            `insert into owner_phone_reveals (id, company_id, listing_id, contact_id, user_id)
             values ($1, $2, $3, $4, $5)`,
            [randomUUID(), door.ctx.companyId, listingId, row.contact_id, door.ctx.userId],
          );
          return numbers;
        });
        return Response.json({ phones });
      }),

    remove: (req, listingId, ownerId) =>
      guarded(req, "removeListingOwner", listingId, async (door, run) => {
        if (!validId(ownerId)) return error("not-found");
        await run(async (client) => {
          await keptListing(client, door, listingId);
          const r = await client.query(
            `update listing_owners set removed_at = now(), removed_by = $3
              where id = $1 and listing_id = $2 and removed_at is null`,
            [ownerId, listingId, door.ctx.userId],
          );
          if (r.rowCount === 0) throw new Refused("not-found");
        });
        return new Response(null, { status: 204 });
      }),
  };
}
