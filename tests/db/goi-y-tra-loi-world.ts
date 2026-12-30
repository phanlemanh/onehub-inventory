// The shared scene of row ZL-6 (migration 085): the inbox world with reading on in company A, units that have a code and a
// price, and the doors of the row in front of a stand-in for Claude. A door asks the permission table as the real one does.
// The clock of the doors runs a minute ahead, so an owner who has just written has already stopped writing.
import { randomUUID } from "node:crypto";

import Anthropic from "@anthropic-ai/sdk";

import type { ListingStandardStatus } from "@/generated/ontology";
import type { ActionName } from "@/modules/identity/permissions";
import { withCompany } from "@/modules/identity/with-company";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";
import { createReplyHandlers, type ReplyDeps } from "@/modules/messaging/reply-http";
import type { Press } from "@/modules/messaging/reply/record";
import type { ReadingLimits } from "@/modules/messaging/reply/switch";
import type { Pressed, ReplyAnswer, SuggestionView } from "@/modules/messaging/reply/view";

import type { FakeClaude } from "../support/fake-claude-server";
import type { Person, World } from "./bang-quyen-world";
import {
  as,
  bring,
  connect,
  contact,
  HASH_2,
  inbox,
  message,
  one,
  own,
  recognise,
  rows,
  type Company,
} from "./hop-thu-world";

export const OPEN: ReadingLimits = { shut: null, perDay: 200 };
export const LATER_MS = 60_000;

export async function replyWorld(suffix: string): Promise<World> {
  const w = await inbox(`goi_y_${suffix}`);
  await turn(w, true);
  return w;
}
export const turn = (w: World, on: boolean, company: Company = "A") => {
  const admin = company === "A" ? "CA" : "Y";
  return as(
    w,
    admin,
    (c) =>
      c.query(
        `insert into owner_reply_switches (company_id, reading, changed_by, changed_name) values ($1, $2, $3, '[Tên]')
         on conflict (company_id) do update set reading = excluded.reading, changed_by = excluded.changed_by`,
        [w[company], on, w.id[admin]],
      ),
    company,
  );
};

let codes = 1000;
interface Unit {
  status?: ListingStandardStatus;
  price?: number;
  code?: string;
  /** Lacks the legal status, so it is not ready to be listed. */
  bare?: boolean;
  company?: Company;
}
/** A unit `keeper` keeps, or nobody, owned by `owner`, complete and with a code. */
export async function coded(
  w: World,
  keeper: Person | null,
  owner: string,
  { status = "Active", price = 4_200_000_000, code, bare = false, company = "A" }: Unit = {},
): Promise<{ id: string; code: string }> {
  const { id } = await one<{ id: string }>(
    w,
    // A closed unit carries what it was sold for and when, as its own rule asks (migration 013).
    `insert into listings (id, company_id, standard_status, list_price, legal_status, fee_inclusion, furnished, occupant_type,
                           list_agent_user_id, list_agent_full_name, close_price, close_date)
     values (gen_random_uuid(), $1, $2, $3, $4, 'Excluded', 'Furnished', 'Owner', $5, $6, $7, $8) returning id`,
    [
      ...[
        w[company],
        status,
        price,
        bare ? null : "Sổ hồng",
        keeper && w.id[keeper],
        keeper && "[Tên]",
      ],
      ...(status === "Closed" ? [price, "2026-12-01"] : [null, null]),
    ],
  );
  const raw = code ?? `S1.01-${(codes += 1)}`;
  const { id: pending } = await one<{ id: string }>(
    w,
    "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id",
    [w[company], raw],
  );
  await w.db.owner.query(
    "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
    [id, w[company], pending],
  );
  await own(w, owner, id, company);
  return { id, code: raw };
}

let numbers = 0;
/** An owner LA has found on Zalo. `keeps` is LA's first unit of theirs. */
export async function owner(w: World, keeps: Unit = {}) {
  numbers += 1;
  const phone = `09000${String(numbers).padStart(5, "0")}`;
  const user = `chu-${numbers}`;
  const id = await contact(w, [phone]);
  const unit = await coded(w, "LA", id, keeps);
  const talk = await recognise(w, "LA", id, phone, user);
  return {
    id,
    phone,
    user,
    talk,
    unit,
    says: async (text: string, more: Parameters<typeof message>[3] = {}) =>
      bring(w, await message(w, user, text, more)),
  };
}

/**
 * The brokerage beside has all that this one has: its own Zalo account, reading on, and Y, who keeps a unit of an owner who
 * wrote `text` and leads a team, so that Y reads every conversation there is. Whatever Y does not find in A is kept from them by the
 * company alone, not by a role, a unit or a switch.
 */
export async function neighbour(w: World, text: string) {
  await connect(w, HASH_2, "B");
  await turn(w, true, "B");
  await w.db.owner.query(
    "update company_members set roles = '{ListAgent,TeamLead}' where company_id = $1 and user_id = $2",
    [w.B, w.id.Y],
  );
  numbers += 1;
  const phone = `09000${String(numbers).padStart(5, "0")}`;
  const user = `chu-${numbers}`;
  const id = await contact(w, [phone], "B");
  const unit = await coded(w, "Y", id, { company: "B" });
  const talk = await recognise(w, "Y", id, phone, user, "B");
  await bring(w, await message(w, user, text, { account: HASH_2 }, "B"));
  return { id, unit, talk };
}

/** What the machine will answer from now on. */
export const answers = (fake: FakeClaude, outcome: string, priceWords: string | null = null) =>
  fake.answer({ as: "json", value: { outcome, priceWords } });

export function doors(
  w: World,
  who: Person,
  fake: Pick<FakeClaude, "url">,
  more: Partial<ReplyDeps> & { company?: Company } = {},
) {
  const { company = "A", ...rest } = more;
  const deps: ReplyDeps = {
    door: async (_req: Request, action: ActionName) => {
      const { scope } = await as(
        w,
        who,
        async (c) =>
          (await c.query("select app.allowed($1) as scope", [action])).rows[0] as {
            scope: "own" | "company" | null;
          },
        company,
      );
      return scope
        ? { pool: w.pool, ctx: { userId: w.id[who], companyId: w[company] }, scope }
        : "forbidden";
    },
    withCompany,
    limits: () => OPEN,
    ask: {
      client: () => new Anthropic({ baseURL: fake.url, apiKey: "made-up" }),
      log: () => undefined,
      timeoutMs: 5000,
    },
    now: () => new Date(Date.now() + LATER_MS),
    ...rest,
  };
  const reply = createReplyHandlers(deps);
  const threads = createInboxHandlers({
    ...deps,
    replies: () => ({ limits: deps.limits(), now: deps.now }),
  });
  const request = (method: string, body?: unknown) =>
    new Request("http://127.0.0.1/x", {
      method,
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
  const said = async <T>(res: Promise<Response>) => {
    const { status } = await res;
    return { status, body: (await (await res).json()) as T };
  };
  return {
    /** All that the caller is told: the status, the headers and the body to the byte. */
    openRaw: async (talk: string, about: string | null = null) => {
      const res = await reply.open(request("POST", { about }), talk);
      return { status: res.status, headers: [...res.headers].sort(), text: await res.text() };
    },
    open: (talk: string, about: string | null = null) =>
      said<ReplyAnswer>(reply.open(request("POST", { about }), talk)),
    dismiss: (talk: string, suggestionId: string) =>
      said<unknown>(reply.dismiss(request("POST", { suggestionId }), talk)),
    record: (talk: string, press: object) =>
      said<Pressed & { error?: string }>(reply.record(request("POST", press), talk)),
    reading: () => said<Record<string, unknown>>(reply.reading(request("GET"))),
    turn: (on: boolean) => said<Record<string, unknown>>(reply.setReading(request("PUT", { on }))),
    thread: (contactId: string) =>
      said<{ recorded: { listingId: string }[]; unkept: object[]; entries: unknown[] }>(
        threads.open(request("GET"), contactId),
      ),
  };
}
export type Doors = ReturnType<typeof doors>;

export const offersIn = (view: SuggestionView | null) =>
  view === null ? [] : view.offers.kind === "one" ? [view.offers.offer] : view.offers.offers;

/** The press of a button as it was drawn, on the unit named or the only one. */
export function pressOf(view: SuggestionView | null, listingId?: string): Press {
  const offer = offersIn(view).find((o) => !listingId || o.listingId === listingId);
  if (!view || !offer) throw new Error("no such offer");
  return {
    requestId: randomUUID(),
    suggestionId: view.id,
    listingId: offer.listingId,
    version: offer.version,
    as: "offered",
    outcome: offer.outcome,
    price: offer.to,
  };
}

/** What the book holds of a unit: its row, its history with what each event says, and its calls. */
export async function book(w: World, listing: string) {
  const row = await one(
    w,
    `select list_price::text as price, standard_status as status, withdrawn_reason as withdrawn, version,
            last_confirmed_at is not null as confirmed from listings where id = $1`,
    [listing],
  );
  const events = await rows<{ kind: string; change: object; mine: boolean }>(
    w,
    `select kind, change, actor_user_id = $2 as mine from listing_events where listing_id = $1 order by seq`,
    [listing, w.id.LA],
  );
  const calls = await rows<{ outcome: string; source: string; note: string | null }>(
    w,
    "select outcome, source, note from owner_calls where listing_id = $1 order by called_at, id",
    [listing],
  );
  return { row, events, calls };
}
/** A team lead gives the conversation to somebody, or takes it back, by the door of row ZL-3. */
export async function give(w: World, talk: string, to: Person | null): Promise<void> {
  // Which assignment stands is asked as the owner of the table: migration 083 shut that column to the product's role.
  const { assignment } = await one<{ assignment: string | null }>(
    w,
    "select assignment from conversations where id = $1",
    [talk],
  );
  const { rows: said } = await as(w, "TL", (c) =>
    c.query("select app.messaging_assign($1, $2, $3, gen_random_uuid()) as said", [
      talk,
      to && w.id[to],
      assignment,
    ]),
  );
  const { why } = (said[0] as { said: { why?: string } }).said;
  if (why) throw new Error(`not given: ${why}`);
}
export const recordsOf = (w: World, talk: string) =>
  rows<{ listing_id: string; outcome: string; edited: boolean; call_id: string | null }>(
    w,
    "select * from owner_reply_records where conversation_id = $1 order by recorded_at",
    [talk],
  );
/** The tables that hold something of one reply (migration 085). */
export const OF_A_REPLY = [
  "owner_reply_suggestions",
  "owner_reply_records",
  "owner_reply_dismissals",
] as const;
export const callsToday = async (w: World) =>
  (await rows<{ calls: number }>(w, "select calls from owner_reply_call_days"))[0]?.calls ?? 0;
