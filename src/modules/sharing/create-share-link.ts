// The write door of share links (roadmap row 16, _acceptance/gui-link): POST /api/v1/share-links. Plain Request in,
// Response out, so the route file stays one line and tests call it directly. It opens the identity module's shared door
// for createShareLink first; the database's row rules (migration 029) are the real limit, this door is the layer in
// front. The sender is the person of the session, never a field of the body (AC-5). The message that goes with the
// link in the share sheet is not part of the body and is never stored (Hỏi-5). Logs carry the person, the count and
// the outcome, never a name.
import { z } from "zod";

import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";
import type { SendCheck } from "@/modules/listings/server";

import { RECIPIENT_NAME_MAX, SEND_MAX_LISTINGS } from "./send";

/** Why a pick of listings is refused, whole: nothing is written (E3). */
export type ShareRefusal =
  | "no_listings"
  | "too_many_listings"
  | "duplicate_listing"
  | "listing_not_found"
  | "listing_not_active"
  | "listing_not_ready";

export type ShareLinksErrorCode = DoorError | "bad-request" | "invalid" | ShareRefusal;

const STATUS: Record<ShareLinksErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "bad-request": 400,
  invalid: 400,
  "server-error": 500,
  no_listings: 422,
  too_many_listings: 422,
  duplicate_listing: 422,
  listing_not_found: 422,
  listing_not_active: 422,
  listing_not_ready: 422,
};

function error(code: ShareLinksErrorCode, extra: Record<string, unknown> = {}): Response {
  return Response.json({ error: code, ...extra }, { status: STATUS[code] });
}

/** Only these two keys are read; any other key (a message, a sender) is dropped, never stored. */
const Body = z.object({
  listingIds: z.array(z.string()),
  recipientName: z.string().optional(),
});

/** What the door needs from other modules: the identity door, its query door, and the listings' send rule. */
export interface ShareLinksDeps {
  door(req: Request, action: "createShareLink" | "listShareLinks"): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
  checkSendable(client: DbClient, ids: readonly string[]): Promise<SendCheck[]>;
  newCode(): string;
}

/** One refused listing and why; the answer lists every one, the error names the first reason in this order. */
export interface RefusedListing {
  id: string;
  why: "listing_not_found" | "listing_not_active" | "listing_not_ready";
}
const REASON_ORDER: readonly RefusedListing["why"][] = [
  "listing_not_found",
  "listing_not_active",
  "listing_not_ready",
];

/** The refusal of a pick before any listing is read: empty, over the limit, or a listing twice. */
export function pickRefusal(
  ids: readonly string[],
): { error: ShareRefusal; listingIds: string[] } | null {
  if (ids.length === 0) return { error: "no_listings", listingIds: [] };
  if (ids.length > SEND_MAX_LISTINGS) return { error: "too_many_listings", listingIds: [] };
  const seen = new Set<string>();
  const twice = ids.filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
  if (twice.length > 0) return { error: "duplicate_listing", listingIds: [...new Set(twice)] };
  return null;
}

/** Every listing that may not go into the link, from the listings module's answer. */
export function refusedListings(checks: readonly SendCheck[]): RefusedListing[] {
  return checks.flatMap((c): RefusedListing[] => {
    if (!c.found) return [{ id: c.id, why: "listing_not_found" }];
    if (c.status !== "Active") return [{ id: c.id, why: "listing_not_active" }];
    if (c.missing.length > 0) return [{ id: c.id, why: "listing_not_ready" }];
    return [];
  });
}

const isUuid = (id: string) => z.uuid().safeParse(id).success;

class Refused extends Error {
  constructor(
    readonly body: { error: ShareRefusal; listingIds: string[]; refused?: RefusedListing[] },
  ) {
    super(body.error);
  }
}

/**
 * Row 18b (security review of migration 040, LOW-4; migration 041): the database refuses a listing removed while the
 * link was written (23503, the listing's id in the detail). Answered as not found, naming it, as the read before the
 * write answers a listing already removed; anything else is not this refusal.
 */
function removedMeanwhile(err: unknown, ids: readonly string[]): Refused["body"] | null {
  const { code, detail } = (err ?? {}) as { code?: unknown; detail?: unknown };
  if (code !== "23503" || typeof detail !== "string" || !ids.includes(detail)) return null;
  return {
    error: "listing_not_found",
    listingIds: [detail],
    refused: [{ id: detail, why: "listing_not_found" }],
  };
}

export interface ShareLinksHandlers {
  create(req: Request): Promise<Response>;
}

export function createShareLinksHandlers(deps: ShareLinksDeps): ShareLinksHandlers {
  return {
    async create(req) {
      let userId = "-";
      try {
        const door = await deps.door(req, "createShareLink");
        if (typeof door === "string") {
          console.info(`[gui-link] createShareLink user=- result=${door}`);
          return error(door);
        }
        userId = door.ctx.userId;
        let input: z.infer<typeof Body>;
        try {
          const parsed = Body.safeParse(await req.json());
          if (!parsed.success) return error("bad-request");
          input = parsed.data;
        } catch {
          return error("bad-request");
        }
        const name = (input.recipientName ?? "").trim();
        if ([...name].length > RECIPIENT_NAME_MAX)
          return error("invalid", { fields: ["recipientName"] });
        const ids = input.listingIds;
        const early = pickRefusal(ids);
        if (early) throw new Refused(early);
        const bad = ids.filter((id) => !isUuid(id));
        if (bad.length > 0)
          throw new Refused({
            error: "listing_not_found",
            listingIds: bad,
            refused: bad.map((id) => ({ id, why: "listing_not_found" })),
          });
        const made = await deps.withCompany(door.pool, door.ctx, async (c) => {
          const refused = refusedListings(await deps.checkSendable(c, ids));
          if (refused.length > 0) {
            const first = REASON_ORDER.find((why) => refused.some((r) => r.why === why))!;
            throw new Refused({
              error: first,
              listingIds: refused.filter((r) => r.why === first).map((r) => r.id),
              refused,
            });
          }
          const code = deps.newCode();
          const { rows } = await c.query(
            `insert into share_link (company_id, sender_id, recipient_name, code)
             values ($1, $2, $3, $4) returning id`,
            [door.ctx.companyId, door.ctx.userId, name === "" ? null : name, code],
          );
          const id = (rows as { id: string }[])[0]!.id;
          try {
            await c.query(
              `insert into share_link_listing (share_link_id, listing_id, company_id, position)
               select $1, l.id, $2, l.ord - 1 from unnest($3::uuid[]) with ordinality as l(id, ord)`,
              [id, door.ctx.companyId, ids],
            );
          } catch (err) {
            // Row 18b (migration 041): a listing removed while the link was written; the database names it.
            const removed = removedMeanwhile(err, ids);
            if (removed) throw new Refused(removed);
            throw err;
          }
          return { id, code };
        });
        console.info(`[gui-link] createShareLink user=${userId} count=${ids.length} result=201`);
        const url = `${new URL(req.url).origin}/s/${made.code}`;
        return Response.json({ id: made.id, code: made.code, url }, { status: 201 });
      } catch (err) {
        if (err instanceof Refused) {
          console.info(`[gui-link] createShareLink user=${userId} result=${err.body.error}`);
          return error(err.body.error, {
            listingIds: err.body.listingIds,
            refused: err.body.refused ?? [],
          });
        }
        const pg = (err as { code?: string }).code;
        console.error("[gui-link] lỗi máy chủ:", pg ?? "không rõ");
        return error(pg === "42501" ? "forbidden" : "server-error");
      }
    },
  };
}
