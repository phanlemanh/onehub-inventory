// The read door of share links (roadmap row 16, _acceptance/gui-link, AC-4): GET /api/v1/share-links and the Sent
// page's read. The database's row rules (migration 029) decide which links a person sees — a team lead every link of
// the company, the others the links they sent; this code adds no filter of its own, so the door and the page can never
// show more than the rules allow. listingCount counts the units the link carries; opens and interest stay 0 until row 18.
import type { ShareLink } from "@/generated/ontology";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

/** The links one can read, newest first, and the listings each carries in the order they were picked. */
export interface SentLinks {
  links: ShareLink[];
  includes: Record<string, string[]>;
}

interface Row {
  id: string;
  company_id: string;
  sender_id: string;
  code: string;
  recipient_name: string | null;
  sent_at: Date;
  open_count: number;
  interest_count: number;
  last_opened_at: Date | null;
  listing_ids: string[];
}

const READ_LINKS = `
  select l.id, l.company_id, l.sender_id, l.code, l.recipient_name, l.sent_at, l.open_count, l.interest_count,
         l.last_opened_at,
         coalesce(array_agg(sl.listing_id order by sl.position) filter (where sl.listing_id is not null), '{}')
           as listing_ids
    from share_link l
    left join share_link_listing sl on sl.share_link_id = l.id
   group by l.id
   order by l.sent_at desc, l.id`;

/** The links the session may read, on a client already inside withCompany. */
export async function readSentLinks(client: DbClient): Promise<SentLinks> {
  const { rows } = await client.query(READ_LINKS);
  const includes: Record<string, string[]> = {};
  const links = (rows as Row[]).map((r): ShareLink => {
    includes[r.id] = r.listing_ids;
    return {
      id: r.id,
      companyId: r.company_id,
      senderId: r.sender_id,
      code: r.code,
      ...(r.recipient_name === null ? {} : { recipientName: r.recipient_name }),
      listingCount: r.listing_ids.length,
      sentAt: r.sent_at.toISOString(),
      openCount: r.open_count,
      interestCount: r.interest_count,
      ...(r.last_opened_at === null ? {} : { lastOpenedAt: r.last_opened_at.toISOString() }),
    };
  });
  return { links, includes };
}

export interface ListShareLinksDeps {
  door(req: Request, action: "listShareLinks"): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

const STATUS: Record<DoorError, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "server-error": 500,
};

/** GET /api/v1/share-links: 200 `{ links, includes }`, or the door's refusal. */
export function createListShareLinksHandler(
  deps: ListShareLinksDeps,
): (req: Request) => Promise<Response> {
  return async (req) => {
    try {
      const door = await deps.door(req, "listShareLinks");
      if (typeof door === "string") return Response.json({ error: door }, { status: STATUS[door] });
      const read = await deps.withCompany(door.pool, door.ctx, readSentLinks);
      console.info(
        `[gui-link] listShareLinks user=${door.ctx.userId} count=${read.links.length} result=200`,
      );
      return Response.json(read);
    } catch (err) {
      console.error("[gui-link] lỗi máy chủ:", (err as { code?: string }).code ?? "không rõ");
      return Response.json({ error: "server-error" }, { status: 500 });
    }
  };
}
