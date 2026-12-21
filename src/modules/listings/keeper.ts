// Row 18d (nhan-can-va-doi-nguoi-giu): claiming a unit nobody keeps and changing who keeps a unit. The database does the
// writing in two privileged functions (migration 054): app.claim_listing for a list agent taking a unit for themself,
// app.change_list_agent for the team lead, with the keeper the person saw so a stale box never overwrites a newer
// keeper. This file calls them, writes one KeeperChanged event in the same transaction when the keeper really changed
// (decision 0057: ids, never names), and maps the code to an answer of /api/v1.
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import type { Queryable } from "./create";
import type { ListingEventDraft } from "./events";
import { recordListingEvents } from "./record-events";

export type KeeperCode =
  | "ok"
  | "taken"
  | "changed"
  | "closed"
  | "not-found"
  | "forbidden"
  | "recipient-locked"
  | "recipient-not-list-agent"
  | "not-member";

export interface KeeperResult {
  code: KeeperCode;
  /** The keeper's name in the company: the new one on `ok`, the current one on `taken` and `changed`. */
  keeperName: string | null;
}

/** The history writer: the real one, or a stand-in in a test (row 18d, E10: a writer that throws). */
export type HistoryWriter = (
  c: Queryable,
  listingId: string,
  drafts: readonly ListingEventDraft[],
) => Promise<void>;

const CODES: readonly string[] = [
  "ok",
  "taken",
  "changed",
  "closed",
  "not-found",
  "forbidden",
  "recipient-locked",
  "recipient-not-list-agent",
  "not-member",
];

/** The one event of a keeper change: who kept it, who keeps it now, and how. */
export function keeperEvent(
  from: string | null,
  to: string | null,
  via: "claim" | "change",
): ListingEventDraft {
  return { kind: "KeeperChanged", change: { from, to, via } };
}

function resultOf(fn: string, row: { code: string; keeper_name: string | null } | undefined) {
  if (!row || !CODES.includes(row.code))
    throw new Error(`${fn} answered an unknown code: ${row?.code ?? "none"}`);
  return { code: row.code as KeeperCode, keeperName: row.keeper_name };
}

/** The person of the session the door set (app.user_id). */
async function sessionUser(c: Queryable): Promise<string> {
  const { rows } = await c.query("select current_setting('app.user_id', true) as id");
  return String((rows[0] as { id: string }).id);
}

/** Claims `id` for the person of the session; on `ok`, one KeeperChanged event in the same transaction. */
export async function claimListing(
  c: Queryable,
  id: string,
  record: HistoryWriter = recordListingEvents,
): Promise<KeeperResult> {
  const { rows } = await c.query("select code, keeper_name from app.claim_listing($1)", [id]);
  const result = resultOf("app.claim_listing", rows[0] as never);
  if (result.code === "ok") await record(c, id, [keeperEvent(null, await sessionUser(c), "claim")]);
  return result;
}

/**
 * Changes who keeps `id` from `from` (the keeper the person saw) to `to` (null: nobody). Choosing the current keeper is
 * `ok` with nothing written; any real change writes one KeeperChanged event in the same transaction.
 */
export async function changeListAgent(
  c: Queryable,
  input: { id: string; from: string | null; to: string | null },
  record: HistoryWriter = recordListingEvents,
): Promise<KeeperResult> {
  const { rows } = await c.query(
    "select code, keeper_name from app.change_list_agent($1, $2, $3)",
    [input.id, input.from, input.to],
  );
  const result = resultOf("app.change_list_agent", rows[0] as never);
  if (result.code === "ok" && input.from !== input.to)
    await record(c, input.id, [keeperEvent(input.from, input.to, "change")]);
  return result;
}

/** The keeper of an open or closed listing of the session's company, or "not-found" (removed, or another company's). */
export async function readKeeper(
  c: Queryable,
  id: string,
): Promise<{ userId: string; name: string } | null | "not-found"> {
  const { rows } = await c.query(
    "select list_agent_user_id, list_agent_full_name from listings where id = $1 and removed_at is null",
    [id],
  );
  const row = rows[0] as
    { list_agent_user_id: string | null; list_agent_full_name: string | null } | undefined;
  if (!row) return "not-found";
  return row.list_agent_user_id === null
    ? null
    : { userId: row.list_agent_user_id, name: row.list_agent_full_name ?? "" };
}

/** What the handlers need from the identity module: its shared door and its query door. */
export interface KeeperDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

type KeeperErrorCode = DoorError | Exclude<KeeperCode, "ok"> | "bad-request";
const STATUS: Record<KeeperErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "not-found": 404,
  "bad-request": 400,
  taken: 409,
  changed: 409,
  closed: 409,
  "recipient-locked": 409,
  "recipient-not-list-agent": 409,
  "not-member": 409,
  "server-error": 500,
};

const error = (code: KeeperErrorCode, extra: Record<string, unknown> = {}) =>
  Response.json({ error: code, ...extra }, { status: STATUS[code] });

/** PATCH /api/v1/listings/[id]/list-agent: the keeper the person saw and the one chosen; null is nobody. */
const ChangeBody = z.object({ from: z.uuid().nullable(), to: z.uuid().nullable() }).strict();

/** The answer of a write: 200 with the keeper now, or the refusal; a taken or changed unit names its keeper. */
function answer(result: KeeperResult, keeperId: string | null): Response {
  if (result.code === "ok")
    return Response.json({
      keeper: keeperId === null ? null : { userId: keeperId, name: result.keeperName ?? "" },
    });
  if (result.code === "taken" || result.code === "changed")
    return error(result.code, { keeper: { name: result.keeperName ?? "" } });
  return error(result.code);
}

interface Ran {
  result: KeeperResult;
  keeperId: string | null;
}

/**
 * One handler of the two doors: the door opens first, as removeListing's does, so a caller without a session or a
 * right hears 401 or 403 whatever the id and the body; every way out leaves one usage line.
 */
function keeperHandler<T>(
  deps: KeeperDeps,
  action: "claimListing" | "changeListAgent",
  readBody: (req: Request) => Promise<T | "bad-request">,
  run: (c: DbClient, id: string, user: string, body: T) => Promise<Ran>,
): (req: Request, id: string) => Promise<Response> {
  return async (req, id) => {
    let user = "-";
    const out = (res: Response, result: string): Response => {
      console.info(`[bang-hang] ${action} user=${user} listing=${id} result=${result}`);
      return res;
    };
    try {
      const door = await deps.door(req, action);
      if (typeof door === "string") return out(error(door), door);
      user = door.ctx.userId;
      if (!z.uuid().safeParse(id).success) return out(error("not-found"), "not-found");
      const body = await readBody(req).catch(() => "bad-request" as const);
      if (body === "bad-request") return out(error("bad-request"), "bad-request");
      const ran = await deps.withCompany(door.pool, door.ctx, (c) => run(c, id, user, body));
      return out(answer(ran.result, ran.keeperId), ran.result.code);
    } catch (err) {
      console.error("[bang-hang] lỗi máy chủ:", err instanceof Error ? err.message : "không rõ");
      return out(error("server-error"), "server-error");
    }
  };
}

/** POST /api/v1/listings/[id]/claim: no body. 200 claimed · 409 taken (with `keeper`) or closed · 404 · 403. */
export function createClaimHandler(
  deps: KeeperDeps,
  record: HistoryWriter = recordListingEvents,
): (req: Request, id: string) => Promise<Response> {
  return keeperHandler(
    deps,
    "claimListing",
    async () => null,
    async (c, id, user) => {
      const result = await claimListing(c, id, record);
      return { result, keeperId: result.code === "ok" ? user : null };
    },
  );
}

/** PATCH /api/v1/listings/[id]/list-agent: `{ from, to }`. 200 · 409 changed (with `keeper`), closed, recipient-* · 404 · 403. */
export function createChangeListAgentHandler(
  deps: KeeperDeps,
  record: HistoryWriter = recordListingEvents,
): (req: Request, id: string) => Promise<Response> {
  return keeperHandler(
    deps,
    "changeListAgent",
    async (req) => {
      const parsed = ChangeBody.safeParse(await req.json());
      return parsed.success ? parsed.data : "bad-request";
    },
    async (c, id, _user, body) => {
      const result = await changeListAgent(c, { id, ...body }, record);
      return { result, keeperId: body.to };
    },
  );
}

/**
 * GET /api/v1/listings/[id]/list-agent: who keeps the unit now, read as the change box opens, so the box marks the
 * keeper and sends that keeper as `from`. Behind the same door as the change. 200 `{ keeper }` · 404 · 403.
 */
export function createReadKeeperHandler(
  deps: KeeperDeps,
): (req: Request, id: string) => Promise<Response> {
  return async (req, id) => {
    let user = "-";
    const out = (res: Response, result: string): Response => {
      console.info(`[bang-hang] readListAgent user=${user} listing=${id} result=${result}`);
      return res;
    };
    try {
      const door = await deps.door(req, "changeListAgent");
      if (typeof door === "string") return out(error(door), door);
      user = door.ctx.userId;
      if (!z.uuid().safeParse(id).success) return out(error("not-found"), "not-found");
      const keeper = await deps.withCompany(door.pool, door.ctx, (c) => readKeeper(c, id));
      if (keeper === "not-found") return out(error("not-found"), "not-found");
      return out(Response.json({ keeper }), "ok");
    } catch (err) {
      console.error("[bang-hang] lỗi máy chủ:", err instanceof Error ? err.message : "không rõ");
      return out(error("server-error"), "server-error");
    }
  };
}
