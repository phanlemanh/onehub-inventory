import "server-only";

// Which promised rows of a batch got no listing, and why (record man-ket-neu-dong-bi-bo). The preview promised them; the
// company's data changed before their batch was written. Read after the write, in its transaction and as the person who
// imports, and put back whole: this file changes nothing. No answer says whose a listing is, nor its file or its price.
import type { Queryable } from "@/modules/listings/server";

import type { FileAbout } from "./group-rows";
import { cellsAt, type Choices, type ColumnMatch } from "./mark";
import {
  listingIdOf,
  previewImport,
  type BatchResult,
  type ImportTable,
  type StoredLearned,
} from "./store";
import { factsAt, type RowOutcome } from "./table";

/** Why a promised row has no listing. `takenBy` and `row` count rows over the whole file, from 0. */
export type LeftOutWhy =
  | { why: "same-file"; takenBy: number }
  | { why: "listed" | "many-units" | "other-project" | "unknown" };
export type LeftOutRow = { row: number } & LeftOutWhy;
/** What a batch answers when the screen sent its promised rows; null when the reading failed and the batch stood. */
export type LeftOut = LeftOutRow[] | null;
export type BatchAnswer = Extract<BatchResult, { ok: true }> & { leftOut?: LeftOut };

type Batch = ImportTable & {
  rowOffset: number;
  choices: Choices;
  about?: FileAbout | undefined;
  promised: readonly number[];
};

/** Why the unit code cell of a row was kept, as the write put it on the import's record; no other cell has these. */
const UNIT_WHY = ["duplicate-unit", "many-units", "other-project"] as const;

interface RunRead {
  columns: ColumnMatch[];
  awaited: StoredLearned["awaited"] | null;
  row_count: number;
  kept: { row: number; why: (typeof UNIT_WHY)[number] }[];
}

/** Whether the promised rows sent with a batch are rows of it, each said once. */
export const arePromisedOf = (
  promised: readonly number[],
  { rowOffset, rows }: { rowOffset: number; rows: readonly unknown[] },
): boolean =>
  new Set(promised).size === promised.length &&
  promised.every((r) => r >= rowOffset && r < rowOffset + rows.length);

/**
 * The promised rows of a written batch that have no listing, in file order. A reading that fails is undone and answers
 * null, so the batch stands: `withCompany` commits without looking, and Postgres would drop a broken transaction whole.
 */
export async function leftOutOf(c: Queryable, runId: string, batch: Batch): Promise<LeftOut> {
  // The name is what the tests know these readings by: the first statement of the list, and none of it before.
  await c.query("savepoint left_out");
  let out: LeftOut = null;
  try {
    out = await read(c, runId, batch);
  } catch (err) {
    console.error("[nhap-excel] chưa đọc được dòng bị bỏ:", err instanceof Error ? err.name : "?");
  }
  // Always: marking the rows again may match a waiting unit. If this fails the caller fails, and so does the batch.
  await c.query("rollback to savepoint left_out");
  return out;
}

async function read(c: Queryable, runId: string, batch: Batch): Promise<LeftOutRow[]> {
  const missing = await withoutListing(c, runId, batch.promised);
  if (missing.length === 0) return [];
  const { rows } = await c.query(
    `select columns, learned -> 'awaited' as awaited, row_count,
            (select coalesce(jsonb_agg(jsonb_build_object('row', k -> 'row', 'why', k -> 'why')), '[]'::jsonb)
               from jsonb_array_elements(kept) k
              where (k ->> 'row')::int = any($2::int[]) and k ->> 'why' = any($3::text[])) as kept
       from import_runs where id::text = $1`,
    [runId, missing, UNIT_WHY],
  );
  const run = rows[0] as RunRead;
  // The write itself said these two, and no listing explains them.
  const said = new Map(
    run.kept.flatMap((k) => (k.why === "duplicate-unit" ? [] : [[k.row, k.why] as const])),
  );
  const asked = missing.filter((r) => !said.has(r));
  const on = asked.length > 0 ? await listingsOn(c, runId, run, batch, asked) : undefined;
  const duplicates = new Set(run.kept.filter((k) => k.why === "duplicate-unit").map((k) => k.row));
  return missing.map((row): LeftOutRow => {
    const why = said.get(row);
    return { row, ...(why ? { why } : reasonOf(on?.get(row) ?? [], duplicates.has(row))) };
  });
}

async function withoutListing(
  c: Queryable,
  runId: string,
  promised: readonly number[],
): Promise<number[]> {
  const { rows } = await c.query(
    `select id::text from listings where import_run_id = $1::uuid and id = any($2::uuid[])`,
    [runId, promised.map((r) => listingIdOf(runId, r))],
  );
  const has = new Set((rows as { id: string }[]).map((r) => r.id));
  return promised.filter((r) => !has.has(listingIdOf(runId, r))).toSorted((a, b) => a - b);
}

/** One listing standing on the unit of a row; `row` when a row of this very file made it. */
interface Standing {
  open: boolean;
  row: number | undefined;
}

/** An open listing keeps the unit; a closed one of the file does only for a row left out as naming the same unit. */
function reasonOf(on: readonly Standing[], isDuplicate: boolean): LeftOutWhy {
  const own = (open: boolean) =>
    on
      .filter((l) => l.open === open)
      .flatMap((l) => l.row ?? [])
      .toSorted((a, b) => a - b)[0];
  const first = own(true);
  if (first !== undefined) return { why: "same-file", takenBy: first };
  if (on.some((l) => l.open)) return { why: "listed" };
  const closed = isDuplicate ? own(false) : undefined;
  return closed === undefined ? { why: "unknown" } : { why: "same-file", takenBy: closed };
}

const idOf = (unit: RowOutcome["unit"]): string | null =>
  !unit || "newPending" in unit ? null : "unitKey" in unit ? unit.unitKey : unit.pendingUnitId;

/** The listings on the unit each of these rows names now, found as the write finds it. */
async function listingsOn(
  c: Queryable,
  runId: string,
  run: RunRead,
  { headers, rows, rowOffset, choices }: Batch,
  asked: readonly number[],
): Promise<Map<number, Standing[]>> {
  const here = new Set(asked.map((r) => r - rowOffset));
  // Each row stays at its place, as answers and pinned facts go by row; the others are blank, so no code of theirs is
  // looked up. What the file is about is left out on purpose: it only tells a row whose unit is in another project, and
  // the write has said that already.
  const marked = await previewImport(
    c,
    { headers, rows: rows.map((row, r) => (here.has(r) ? row : row.map(() => ""))) },
    {
      ...choices,
      skipRows: rows.flatMap((_, r) => (here.has(r) ? [] : [r])),
      cells: cellsAt(choices.cells, rowOffset, rows.length),
    },
    {
      columns: factsAt(run.columns, rowOffset, rows.length),
      batchOf: { id: runId, awaited: run.awaited ?? undefined },
    },
  );
  const unitOf = new Map(asked.map((r) => [r, idOf(marked.rows[r - rowOffset]!.unit)]));
  const ids = [...new Set([...unitOf.values()].filter((id) => id !== null))];
  // The three ways a unit has a listing, as store.ts reads the units on offer: on the catalog unit, on a waiting unit,
  // and on a waiting unit matched to the catalog since.
  const found = await c.query(
    `select u.unit_key as unit, l.listing_id::text as listing, l.open
       from listing_units l join catalog_units u on u.upi = l.upi where u.unit_key = any($1::text[])
     union all select p.pending_unit_id::text, p.listing_id::text, p.open
       from listing_pending_units p where p.pending_unit_id::text = any($1::text[])
     union all select w.unit_key, p.listing_id::text, p.open
       from listing_pending_units p join company_pending_units w on w.id = p.pending_unit_id
      where w.unit_key = any($1::text[])`,
    [ids],
  );
  const rowOf = new Map(
    Array.from({ length: run.row_count }, (_, r) => [listingIdOf(runId, r), r] as const),
  );
  const on = new Map<string, Standing[]>();
  for (const l of found.rows as { unit: string; listing: string; open: boolean }[])
    on.set(l.unit, [...(on.get(l.unit) ?? []), { open: l.open, row: rowOf.get(l.listing) }]);
  return new Map([...unitOf].map(([row, unit]) => [row, on.get(unit ?? "") ?? []]));
}
