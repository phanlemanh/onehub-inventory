// Fees and taxes on the server (row 19, thue-phi): read a company's fee schedule and save it in one go. Every statement
// runs through the identity module's door, withCompany, under the API role: migration 012's row rules keep each company
// to its own rows and the permission table to readFeeSchedule and setFeeSchedule. The table keeps only what a company
// changed or added; nothing is deleted — resetting an item or removing one records who and when. Row 19b: a save that
// changes the schedule also adds one row to company_fee_schedule_versions (migration 024), the whole schedule with the
// moment it started; the read returns those versions, newest first.
import { sessionMemberName, type DbClient } from "@/modules/identity/server";

import { label } from "./index";
import {
  DEFAULT_OWN_ITEM,
  LAW_FEE_ITEMS,
  checkFeeDraft,
  defaultFeeSchedule,
  type FeeItemDraft,
  type FeeItemKind,
  type FeeItemValue,
  type FeeProblem,
  type FeeScheduleVersion,
} from "./fee-schedule";
import { feeVersionSeen, type FeeItemView, type FeeScheduleView } from "./fee-types";
import type { RunAs } from "./store";

export type { FeeItemSource, FeeItemView, FeeScheduleView } from "./fee-types";

interface Row {
  id: string;
  code: string;
  kind: FeeItemKind;
  name: string | null;
  rate_bp: number;
  included: boolean;
  removed: boolean;
  position: number;
  changed_by_name: string;
  changed_at: Date;
}

/** The rows of one statement, typed as the statement selects them. */
async function rowsOf<T>(
  client: DbClient,
  text: string,
  params?: unknown[],
): Promise<{ rows: T[] }> {
  const r = await client.query(text, params);
  return { rows: r.rows as T[] };
}

const DEFAULT_CODES = [...LAW_FEE_ITEMS.map((l) => l.code), DEFAULT_OWN_ITEM.code] as string[];

function defaultName(code: string): string {
  const law = LAW_FEE_ITEMS.find((l) => l.code === code);
  if (law) return label(law.concept);
  if (code === DEFAULT_OWN_ITEM.code) return label(DEFAULT_OWN_ITEM.concept);
  return "";
}

const LIVE_ROWS = `select id::text, code, kind, name, rate_bp, included, removed, position, changed_by_name, changed_at
       from company_fee_items where retired_at is null order by position, id`;

async function liveRows(client: DbClient): Promise<Row[]> {
  return (await rowsOf<Row>(client, LIVE_ROWS)).rows;
}

/** The schedule from the live rows: law items first, then own items in their order; removed items are left out. */
function viewOf(rows: readonly Row[]): FeeItemView[] {
  const byCode = new Map(rows.map((r) => [r.code, r]));
  const defaults = new Map(defaultFeeSchedule().map((d) => [d.code, d]));
  const toView = (code: string, r: Row | undefined): FeeItemView => {
    const d = defaults.get(code);
    const dflt = d
      ? { rateBasisPoints: d.rateBasisPoints, included: d.included, name: defaultName(code) }
      : null;
    if (!r) {
      return {
        code,
        kind: d!.kind,
        name: dflt!.name,
        rateBasisPoints: dflt!.rateBasisPoints,
        included: dflt!.included,
        defaults: dflt,
        source: { kind: "default" },
      };
    }
    const at = r.changed_at.toISOString();
    return {
      code,
      kind: r.kind,
      name: r.name ?? defaultName(code),
      rateBasisPoints: r.rate_bp,
      included: r.included,
      defaults: dflt,
      source: dflt
        ? { kind: "changed", by: r.changed_by_name, at }
        : { kind: "added", by: r.changed_by_name, at },
    };
  };
  const law = LAW_FEE_ITEMS.map((l) => toView(l.code, byCode.get(l.code)));
  const own: { pos: number; id: number; view: FeeItemView }[] = [];
  const brokerage = byCode.get(DEFAULT_OWN_ITEM.code);
  if (!brokerage) own.push({ pos: 0, id: 0, view: toView(DEFAULT_OWN_ITEM.code, undefined) });
  for (const r of rows) {
    if (r.kind !== "Own" || r.removed) continue;
    own.push({ pos: r.position, id: Number(r.id), view: toView(r.code, r) });
  }
  own.sort((a, b) => a.pos - b.pos || a.id - b.id);
  return [...law, ...own.map((o) => o.view)];
}

/**
 * The schedule as a version holds it: each item's code, kind, rate and switch, and the name only when the company gave
 * one — the same shape migration 024 writes with app.fee_schedule_of.
 */
function scheduleOf(rows: readonly Row[]): FeeItemValue[] {
  const named = new Map(rows.filter((r) => r.name !== null).map((r) => [r.code, r.name!]));
  return viewOf(rows).map((i) => ({
    code: i.code,
    kind: i.kind,
    ...(i.kind === "Own" && named.has(i.code) ? { name: named.get(i.code)! } : {}),
    rateBasisPoints: i.rateBasisPoints,
    included: i.included,
  }));
}

/** One canonical text per schedule, so two saves are compared item by item, field by field. */
const sameSchedule = (a: readonly FeeItemValue[], b: readonly FeeItemValue[]): boolean => {
  const key = (items: readonly FeeItemValue[]) =>
    JSON.stringify(
      items.map((i) => [i.code, i.kind, i.name ?? null, i.rateBasisPoints, i.included]),
    );
  return key(a) === key(b);
};

interface VersionRow {
  id: string;
  valid_from: Date | null;
  items: FeeItemValue[];
  changed_by_name: string | null;
}

const VERSIONS = `select id::text, valid_from, items, changed_by_name from company_fee_schedule_versions
      order by valid_from desc nulls last, id desc`;

const versionView = (v: VersionRow): FeeScheduleVersion => ({
  id: Number(v.id),
  validFrom: v.valid_from ? v.valid_from.toISOString() : null,
  items: v.items,
  changedByName: v.changed_by_name,
});

/** The company's versions, newest first: dated ones by start, then the «from before» one. */
async function versionsOf(client: DbClient): Promise<FeeScheduleVersion[]> {
  return (await rowsOf<VersionRow>(client, VERSIONS)).rows.map(versionView);
}

/** A row that came inside a JSON answer: its moments are text there. */
type InJson<T> = {
  [K in keyof T]: T[K] extends Date ? string : T[K] extends Date | null ? string | null : T[K];
};

/**
 * The items in force and the versions, read by ONE statement. Two statements would each see what is saved at their own
 * moment: a save between them would hand out the old items with the new version, and the next save from that screen
 * would pass the check and drop what the save in between added.
 */
async function scheduleNow(client: DbClient): Promise<FeeScheduleView> {
  const { rows } = await rowsOf<{ live: InJson<Row>[]; versions: InJson<VersionRow>[] }>(
    client,
    `select coalesce((select json_agg(l) from (${LIVE_ROWS}) l), '[]'::json) as live,
            coalesce((select json_agg(v) from (${VERSIONS}) v), '[]'::json) as versions`,
  );
  const now = rows[0]!;
  return {
    items: viewOf(now.live.map((r) => ({ ...r, changed_at: new Date(r.changed_at) }))),
    versions: now.versions.map((v) =>
      versionView({ ...v, valid_from: v.valid_from === null ? null : new Date(v.valid_from) }),
    ),
  };
}

async function addVersion(
  client: DbClient,
  items: readonly FeeItemValue[],
  name: string,
): Promise<void> {
  // valid_from is the database clock at the insert (trigger of migration 024), taken after the company's lock.
  await client.query(
    `insert into company_fee_schedule_versions (company_id, items, changed_by, changed_by_name)
     values (current_setting('app.company_id', true)::uuid, $1::jsonb, current_setting('app.user_id', true)::uuid, $2)`,
    [JSON.stringify(items), name],
  );
}

/** The items in force only, as row 19 read them — what the net to seller of a new price is worked out with. */
export async function readFeeItems(run: RunAs): Promise<FeeItemView[]> {
  return run(async (client) => viewOf(await liveRows(client)));
}

/** The fee schedule of the company of the session: defaults for every item it has not changed, and its versions. */
export async function readFeeSchedule(run: RunAs): Promise<FeeScheduleView> {
  return run(scheduleNow);
}

/** Saved, refused for what is wrong in it, or refused because the schedule changed since the person read it. */
export type FeeSaveResult =
  | { ok: true; schedule: FeeScheduleView }
  | { ok: false; problems: FeeProblem[] }
  | { ok: false; changed: FeeScheduleView };

/**
 * Whether a draft asks for exactly the items in force: the same request sent again after its answer was lost. An item
 * without a code is matched by its name, rate and switch, each item in force at most once.
 */
function draftIsCurrent(draft: readonly FeeItemDraft[], current: readonly FeeItemView[]): boolean {
  if (draft.length !== current.length) return false;
  const left = new Set(current);
  return draft.every((d) => {
    const same = [...left].find(
      (i) =>
        (d.code === undefined ? i.kind === "Own" : d.code === i.code) &&
        (d.name === undefined
          ? d.code !== undefined
          : i.kind === "Own" && d.name.trim() === i.name) &&
        d.rateBasisPoints === i.rateBasisPoints &&
        d.included === i.included,
    );
    return same !== undefined && left.delete(same);
  });
}

interface Desired {
  code: string;
  kind: FeeItemKind;
  name: string | null;
  rateBasisPoints: number;
  included: boolean;
  removed: boolean;
  position: number;
}

/**
 * Saves a whole schedule in one transaction as `userId`: only items whose value differs from what is in use get a new
 * row (with who and when); an item back at its default retires its row; an own item left out of the draft is removed.
 * The draft is checked with the same rules as the screen; nothing is written when one item is wrong.
 * `seenVersion` is the version the draft was made from (feeVersionSeen). When another one is in force the save is refused
 * with the schedule in force, before the items are checked: an item the other person took out is their change, not a
 * mistake of this one. A draft that asks for what is already in force is done, whatever version it was made from.
 */
export async function saveFeeSchedule(
  run: RunAs,
  userId: string,
  draft: readonly FeeItemDraft[],
  seenVersion: number | null,
): Promise<FeeSaveResult> {
  return run(async (client) => {
    await client.query(
      `select pg_advisory_xact_lock(hashtextextended('company_fee_items:' || current_setting('app.company_id', true), 0))`,
    );
    const rows = await liveRows(client);
    const current = viewOf(rows);
    const versions = await versionsOf(client);
    if (feeVersionSeen({ versions }) !== seenVersion) {
      const schedule = { items: current, versions };
      return draftIsCurrent(draft, current)
        ? { ok: true, schedule }
        : { ok: false, changed: schedule };
    }
    // The default own item keeps its code after it was taken out: it may come back as itself, and what works out a net
    // to seller knows it by that code alone.
    const known = new Set([
      DEFAULT_OWN_ITEM.code,
      ...current.filter((i) => i.kind === "Own").map((i) => i.code),
    ]);
    const names = new Map(current.map((i) => [i.code, i.name]));
    const problems = checkFeeDraft(draft, known, (code) => names.get(code) ?? defaultName(code));
    if (problems.length > 0) return { ok: false, problems };

    // Who changed it: the name comes through the identity module's door, never from its table.
    const myName = (await sessionMemberName(client)) ?? "—";

    // What every code should be after the save.
    const desired = new Map<string, Desired>();
    const allRows = await rowsOf<{ position: number }>(
      client,
      `select position from company_fee_items`,
    );
    let lastPosition = allRows.rows.reduce((m, r) => Math.max(m, r.position), 0);
    const positionOf = new Map(rows.map((r) => [r.code, r.position]));
    let next = 1;
    const taken = await rowsOf<{ code: string }>(client, `select code from company_fee_items`);
    const usedCodes = new Set(taken.rows.map((t) => t.code));
    for (const d of draft) {
      const law = LAW_FEE_ITEMS.find((l) => l.code === d.code);
      if (law) {
        desired.set(law.code, {
          code: law.code,
          kind: "Law",
          name: null,
          rateBasisPoints: law.rateBasisPoints,
          included: d.included,
          removed: false,
          position: 0,
        });
        continue;
      }
      let code = d.code;
      if (code === undefined) {
        while (usedCodes.has("k" + next)) next += 1;
        code = "k" + next;
        usedCodes.add(code);
      }
      const trimmed = d.name?.trim();
      const name = trimmed && trimmed !== defaultName(code) ? trimmed : null;
      desired.set(code, {
        code,
        kind: "Own",
        // A draft without a name keeps the name the item has now: the screen sends a name only when it changes.
        name:
          code === DEFAULT_OWN_ITEM.code
            ? trimmed === undefined
              ? (rows.find((r) => r.code === code)?.name ?? null)
              : name
            : (trimmed ?? names.get(code) ?? null),
        rateBasisPoints: d.rateBasisPoints,
        included: d.included,
        removed: false,
        // Order is the order of adding: an item keeps its place, a new one goes last.
        position: d.code === undefined ? ++lastPosition : (positionOf.get(code) ?? 0),
      });
    }
    for (const item of current) {
      if (item.kind === "Own" && !desired.has(item.code)) {
        desired.set(item.code, {
          ...toDesired(item),
          removed: true,
          position: positionOf.get(item.code) ?? 0,
        });
      }
    }

    const live = new Map(rows.map((r) => [r.code, r]));
    const dflt = new Map(defaultFeeSchedule().map((d) => [d.code, d]));
    // Items taken out are written first, then changes, then new rows: the limit of own items is counted as each row
    // is written, so a swap at the limit must free its place before the new item takes it.
    const order = (w: Desired) => (w.removed ? 0 : live.has(w.code) ? 1 : 2);
    for (const want of [...desired.values()].sort((a, b) => order(a) - order(b))) {
      const row = live.get(want.code);
      const d = dflt.get(want.code);
      const atDefault =
        d !== undefined &&
        !want.removed &&
        want.name === null &&
        want.rateBasisPoints === d.rateBasisPoints &&
        want.included === d.included;
      const same =
        row !== undefined &&
        row.name === want.name &&
        row.rate_bp === want.rateBasisPoints &&
        row.included === want.included &&
        row.removed === want.removed;
      if (same) continue;
      const added = !DEFAULT_CODES.includes(want.code);
      if (row && (atDefault || (want.removed && added))) {
        // Back to its default, or an added item taken out: the row stops being used, with who and when. An added
        // item's code is never used again.
        await client.query(
          `update company_fee_items set retired_at = now(), retired_by = current_setting('app.user_id', true)::uuid
            where id = $1`,
          [row.id],
        );
      } else if (row) {
        await client.query(
          `update company_fee_items
              set name = $2, rate_bp = $3, included = $4, removed = $5, changed_at = now(),
                  changed_by = current_setting('app.user_id', true)::uuid, changed_by_name = $6
            where id = $1`,
          [row.id, want.name, want.rateBasisPoints, want.included, want.removed, myName],
        );
      } else if (!atDefault && !(want.removed && added)) {
        await client.query(
          `insert into company_fee_items
             (company_id, code, kind, name, rate_bp, included, removed, position, changed_by, changed_by_name)
           values (current_setting('app.company_id', true)::uuid, $1, $2, $3, $4, $5, $6, $7,
                   current_setting('app.user_id', true)::uuid, $8)`,
          [
            want.code,
            want.kind,
            want.name,
            want.rateBasisPoints,
            want.included,
            want.removed,
            want.position,
            myName,
          ],
        );
      }
    }
    // A save that changes the schedule adds one version (renaming an own item counts); one that changes nothing adds
    // none. A company created after migration 024 has no version yet: its schedule before this save goes in first, so
    // prices set before it keep their net to seller (feeVersionAt reads a moment before every version as the oldest one).
    const after = await liveRows(client);
    const newItems = scheduleOf(after);
    const latest = versions[0];
    if (latest === undefined) {
      const priorItems = scheduleOf(rows);
      if (!sameSchedule(priorItems, newItems)) {
        await addVersion(client, priorItems, myName);
        await addVersion(client, newItems, myName);
      }
    } else if (!sameSchedule(latest.items, newItems)) {
      await addVersion(client, newItems, myName);
    }
    return { ok: true, schedule: { items: viewOf(after), versions: await versionsOf(client) } };
  });
}

function toDesired(item: FeeItemView): Desired {
  return {
    code: item.code,
    kind: item.kind,
    name: item.source.kind === "default" ? null : item.name,
    rateBasisPoints: item.rateBasisPoints,
    included: item.included,
    removed: false,
    position: 0,
  };
}
