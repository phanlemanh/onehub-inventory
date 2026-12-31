// Fixtures of row mot-lan-luu-mot-dong: one press of «Lưu» on the calls of a unit, sent through the real write door on
// this lane's Postgres. Data only: [Tên], no real person.
import { randomUUID } from "node:crypto";

import type { ListingStandardStatus, OwnerCallOutcome } from "@/generated/ontology";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { withCompany } from "@/modules/identity/with-company";
import { OUTCOMES_BY_STATUS } from "@/modules/listings";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import type { CallChange } from "@/modules/listings/save-door";

import { world, type Person, type World } from "./bang-quyen-world";
import { cookie, doorOf, offer, send } from "./can-cu-tra-gia-world";

const units = sampleCatalog().units;
let nextUnit = 0;

export async function callWorld(name: string): Promise<World> {
  const w = await world(`${name}_${process.pid}`);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  return w;
}

/** A listing in `status`, version 1, kept by LA in A unless said, with all it needs to go on sale. */
export async function listing(
  w: World,
  status: ListingStandardStatus,
  kept: { keeper?: Person; company?: string } = {},
): Promise<string> {
  const id = await offer(w, units[nextUnit++ % units.length]!.upi, { status, ...kept });
  await w.db.owner.query(
    `update listings set legal_status = 'Sổ hồng', furnished = 'Furnished', occupant_type = 'Owner' where id = $1`,
    [id],
  );
  return id;
}

export interface Sent {
  as?: Person;
  company?: string;
  version?: number;
  press?: string;
  ask?: "yes" | "own" | "another";
  /** Calls of the person the page never heard the answer of. */
  unheard?: number;
  /** Another door to the database, to hold a transaction or break it. */
  via?: typeof withCompany;
}
export interface Answer {
  status: number;
  body: {
    listing?: { version: number };
    repeated?: true;
    error?: string;
    calledAt?: string;
    once?: true;
    current?: { version: number };
  };
}

/** One press sent to the server, as the page sends it. */
export async function press(
  w: World,
  id: string,
  change: CallChange,
  sent: Sent = {},
): Promise<Answer> {
  const h = createListingsHandlers({ door: doorOf(w), withCompany: sent.via ?? withCompany });
  const req = send(
    `http://127.0.0.1:3489/api/v1/listings/${id}`,
    "PATCH",
    { version: sent.version ?? 1, change },
    await cookie(w, sent.as ?? "LA", sent.company ?? w.A),
  );
  if (sent.press) req.headers.set("Idempotency-Key", sent.press);
  if (sent.unheard) req.headers.set("X-Unheard-Calls", String(sent.unheard));
  if (sent.ask) req.headers.set("X-Ask-If-Recorded", sent.ask);
  const res = await h.change(req, id);
  return { status: res.status, body: (await res.json()) as Answer["body"] };
}
export const newPress = () => randomUUID();

export interface CallRow {
  id: string;
  outcome: string;
  note: string | null;
  called_at: string;
  request_key: string | null;
  left_version: number | null;
}
/** Everything one save of a call can write about a listing, whole. */
export async function kept(w: World, id: string) {
  const read = async <T>(sql: string) =>
    ((await w.db.owner.query(sql, [id])).rows as { r: T }[]).map((x) => x.r);
  return {
    row: (
      await read<{ version: number; standard_status: string }>(
        "select row_to_json(l) as r from listings l where id = $1",
      )
    )[0]!,
    events: await read<{ kind: string }>(
      "select row_to_json(e) as r from listing_events e where listing_id = $1 order by seq",
    ),
    calls: await read<CallRow>(
      "select row_to_json(c) as r from owner_calls c where listing_id = $1 order by called_at, id",
    ),
    floors: await read<{ net_amount: number }>(
      "select row_to_json(f) as r from owner_floor_prices f where listing_id = $1 order by f.id",
    ),
  };
}

/** What an outcome carries besides itself. */
const PART: Partial<Record<OwnerCallOutcome, Partial<CallChange>>> = {
  PriceLowered: { listPrice: 3_900_000_000 },
  SoldHere: { closePrice: 3_850_000_000, closeDate: "2026-12-18" },
};
export const call = (outcome: OwnerCallOutcome, more: Partial<CallChange> = {}): CallChange => ({
  field: "call",
  outcome,
  ...PART[outcome],
  ...more,
});
/** Every outcome of every status, from the rule itself. */
export const CALLS = (Object.keys(OUTCOMES_BY_STATUS) as ListingStandardStatus[]).flatMap(
  (status) => OUTCOMES_BY_STATUS[status].map((outcome) => ({ status, outcome })),
);
