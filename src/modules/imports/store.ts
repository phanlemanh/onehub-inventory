import "server-only";

// The import on the server (row 11, nhap-excel): preview, open, write a batch, undo, recent imports. Every function runs
// inside one withCompany transaction of the caller; the marks are the same pure functions the screen uses, computed
// again here so the numbers written are the numbers shown. A batch carries 200 rows at most and is written once.
import { createHash } from "node:crypto";

import { LOW_RISE_SUB_TYPES } from "@/modules/catalog";
import {
  addCompanyUnitCode,
  readCatalogUnitsByKey,
  retireCompanyUnitCode,
} from "@/modules/catalog/server";
import {
  NAME_LIMIT,
  fold,
  groupKey,
  label,
  projectNameKey,
  templateSignature,
  type FieldDraft,
  type WorkArea,
} from "@/modules/company-config";
import {
  followLinks,
  forgetWorkAreas,
  holdMatches,
  learnFromImport,
  lookupManyInCompany,
  matchPendingIn,
  pendingByCodes,
  readContextNames,
  readLayer,
  rememberWorkAreas,
  resolveProject,
  retireLearned,
  setUnitProject,
  settleUnitPlaces,
  type LearnedIds,
  type LeftFree,
  type RunAs,
  type SettledPlace,
  type StillToCome,
  type TemplateTarget,
  type UnitPlace,
} from "@/modules/company-config/server";
import {
  createListings,
  removeImportListings,
  type NewListing,
  type Queryable,
} from "@/modules/listings/server";

import { markCatalogDiffers } from "./catalog-differs";
import { cellOut } from "./cell-out";
import { composedRows } from "./compose";
import { saysDealt } from "./deal-words";
import {
  contextsAt,
  leadingTo,
  standingApart,
  withLeads,
  wordsAt,
  type ContextProject,
  type ImportContext,
} from "./file-context";
import { aboutOf, type FileAbout, type TableAbout } from "./group-rows";
import { isOpenedUnasked } from "./held-columns";
import type { LearnedConcept, LearnedItem } from "./learned";
import type { Supplied } from "./supplement";
import {
  cutTo,
  isUnanswered,
  isFormulaError,
  importableStatus,
  cellsAt,
  markValue,
  markWhole,
  spellingsFor,
  valueKey,
  type CellMark,
  type Choices,
  type ColumnMatch,
  type LayerView,
  type UnitFound,
} from "./mark";
import { redactCell } from "./redact";
import {
  fileNoteRulesOf,
  fileNotesOf,
  noteHomeOf,
  readKeyOf,
  withFileNote,
  type NoteHome,
} from "./split-write";
import { saysOnlyStatus } from "./status-written";
import {
  factsAt,
  keptCellsOf,
  markTable,
  statusColumnOf,
  withoutDealtOnSale,
  writtenValueOf,
  type MarkedTable,
  type RowOutcome,
} from "./table";
import {
  FILE_VALUE_OF,
  DESTINATION,
  STANDARD_HEADER_CONCEPTS,
  TEMPLATE_FIELD,
  VALUE_CONCEPTS,
  type ListingColumn,
  type StandardTarget,
  type Target,
} from "./targets";
import { PASTE_ADD_COPY } from "./ui/copy";

export const BATCH_ROWS = 200;
/** The most columns a template may have (migration 010): a wider file is written like any other, and leaves none. */
const TEMPLATE_COLUMNS = 200;
/**
 * The header row is the key of a template, and Postgres refuses a key past its size (54000, program_limit_exceeded): the
 * file is written like any other, and leaves no template. Any other error is thrown again.
 */
const unlessTooLong = (err: unknown): null => {
  if ((err as { code?: string }).code === "54000") return null;
  throw err;
};

export interface ImportTable {
  headers: string[];
  rows: string[][];
}

/**
 * A cell kept as written on the import: its place in the file, its text as written and why it was kept. `value` is
 * what the preview showed for it when it showed one (read by the machine, or the person's answer), so nothing the
 * preview promised is lost even where the cell has no place on the listing (ruling G-2811-78, after VP11 S4-r8 t7).
 * An asked cell has none. Added beside `raw`, never instead of it.
 */
export interface Kept {
  row: number;
  header: string;
  raw: string;
  why: string;
  value?: string | number | boolean;
}

/** A kept cell, with the preview's value when the cell has one; none when nothing of it may be written (cell-out.ts). */
function keptCell(row: number, header: string, raw: string, why: string, cell: CellMark): Kept[] {
  const out = cellOut({ place: "kept", row, header, raw, value: cell.value });
  if (!out) return [];
  const base = { row, header, raw: out.raw, why };
  return [out.value === null ? base : { ...base, value: out.value }];
}

/** The value a cell gives a custom field, as it is written; undefined writes nothing. */
const fieldOut = (
  row: number,
  header: string,
  raw: string,
  value: NonNullable<CellMark["value"]>,
): NonNullable<CellMark["value"]> | undefined =>
  cellOut({ place: "field", row, header, raw, value })?.value ?? undefined;

/** The note of a row, as it is written after the company's own note; undefined writes nothing. */
const noteOut = (row: number, note: string): string | undefined =>
  cellOut({ place: "note", row, raw: note, value: null })?.raw;

interface AwaitedUnits {
  catalog: string[];
  waiting: string[];
  /** The codes the company had no unit for: another import may make the unit before the row does. */
  codes: string[];
}

export interface StoredLearned extends LearnedIds {
  unitCodeIds: string[];
  /** What the last batch said was learned, kept so a retry of that batch answers the same (S4-r3 t8). */
  items?: LearnedItem[];
  /** Row NT-D: what the import was about, remembered once its last batch is written; only then with a time. */
  workAreas?: (Omit<WorkArea, "lastUsedAt"> & { lastUsedAt?: string })[];
  /** Row NT-D: what this import said of the waiting units, for an undo of it or of another (placesAfter). */
  places?: SaidPlace[];
  /**
   * What the rows of the batches still to come make a listing on, by batch: catalog units, waiting units, and codes the
   * company had no unit for yet. Until its batch is written no other unit an import of the company writes is matched to
   * one of the first, nor to the match of one of the others, or that row would find it on offer and be left out.
   */
  awaited?: Record<string, AwaitedUnits>;
  /** The units it wrote that wait because another import had rows to come on their catalog unit, by that import. */
  left?: Record<string, string[]>;
}

/**
 * A RunAs on the caller's transaction where every store call sits in its own savepoint: the company-layer store turns a
 * refused write (an item the company already has) into a result instead of an error, which would otherwise leave the
 * whole import's transaction aborted.
 */
export function savepointRun(c: Queryable): RunAs {
  let n = 0;
  return async (fn) => {
    const name = `nhap_${(n += 1)}`;
    await c.query(`savepoint ${name}`);
    const result = await fn(c as never).catch(async (err: unknown) => {
      // Thrown, not answered: taken back to the savepoint too, or the caller could not go on without this write.
      await c.query(`rollback to savepoint ${name}`);
      throw err;
    });
    try {
      await c.query(`release savepoint ${name}`);
    } catch {
      await c.query(`rollback to savepoint ${name}`);
    }
    return result;
  };
}

const today = () => new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);

/** The listing id of one row of one import: the same row sent again gets the same id, so a resend never doubles it. */
export function listingIdOf(runId: string, row: number): string {
  const h = createHash("sha256").update(`${runId}:${row}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

const unitAt = (t: MarkedTable) =>
  t.columns.find((c) => c.target && "standard" in c.target && c.target.standard === "unitCode")
    ?.index ?? -1;

/**
 * The company's layer as every step of an import reads it (row NT-S): the save must cut a cell by the same spellings as
 * the preview, or a note the preview promised is lost. The only reading of the layer in this file.
 */
async function importLayer(run: RunAs) {
  return withoutDealtOnSale(await readLayer(run));
}

/** What the server knows for the marks: the layer, every unit code looked up, the units already listed. */
async function context(
  c: Queryable,
  table: ImportTable,
  choices: Choices,
  { columns, about, pinned, batchOf }: MarkedBy = {},
) {
  const run: RunAs = (fn) => fn(c as never);
  const layer = await importLayer(run);
  const probe = markTable(
    table,
    { layer, today: today(), units: new Map(), listed: new Set(), columns },
    choices,
  );
  const at = unitAt(probe);
  const units = new Map<string, UnitFound>();
  const codeRows = composedRows(probe.columns, table.rows);
  // The first spelling of each code, looked up together: one read of the pending units for the whole table.
  const firstRaw = new Map<string, string>();
  if (at >= 0)
    for (const raw of new Set(codeRows.map((r) => wordsAt(r, at)).filter(Boolean)))
      if (!firstRaw.has(fold(raw))) firstRaw.set(fold(raw), raw);
  const looked = await lookupManyInCompany(run, [...firstRaw.values()], () =>
    stillToCome(c, batchOf),
  );
  for (const [f, raw] of firstRaw) {
    const found = looked.get(raw) ?? null;
    units.set(
      f,
      !found
        ? { kind: "none" }
        : found.source === "pending"
          ? found.unitKey
            ? { kind: "catalog", via: "company", unitKeys: [found.unitKey] }
            : { kind: "pending", pendingUnitId: found.pendingId }
          : found.unitKeys.length === 0
            ? { kind: "none" }
            : { kind: "catalog", via: found.source, unitKeys: found.unitKeys },
    );
  }
  const listed = new Set<string>();
  const { rows } = await c.query(
    // A pending unit matched to the catalog since keeps its open listings on the pending link: they count for its
    // catalog unit too, so the unit never gets a second open listing (Listing rule one-open-listing; S4-r2 t4).
    `select u.unit_key as id from listing_units l join catalog_units u on u.upi = l.upi where l.open
     union all select p.pending_unit_id::text from listing_pending_units p where p.open
     union all select cpu.unit_key from listing_pending_units p
       join company_pending_units cpu on cpu.id = p.pending_unit_id
      where p.open and cpu.unit_key is not null`,
  );
  for (const r of rows as { id: string }[]) listed.add(r.id);
  const known = { layer, units, listed, columns };
  if (!about && !pinned) return known;
  const placed = await withProjects(c, units);
  if (pinned) return { ...known, units: placed, about: pinned };
  const names = await readContextNames(run);
  const read = aboutOf(about!, {
    columns: probe.columns,
    rows: table.rows,
    units: placed,
    names,
  });
  return {
    ...known,
    units: placed,
    about: { ...read, contexts: withLeads(read.contexts, names) },
  };
}

/** How the rows are marked beside their own cells: a whole file by what was said of it, a batch by what was pinned. */
interface MarkedBy {
  columns?: readonly ColumnMatch[] | undefined;
  about?: FileAbout | undefined;
  pinned?: TableAbout | undefined;
  /** The import a batch is read for, with what its rows not written yet were promised. */
  batchOf?: { id: string; awaited?: Record<string, AwaitedUnits> | undefined };
}

/** Row NT-D: the project each unit found stands in: the catalog's for its units, the one said for a waiting unit. */
async function withProjects(
  c: Queryable,
  units: ReadonlyMap<string, UnitFound>,
): Promise<Map<string, UnitFound>> {
  const all = [...units.values()];
  const keys = all.flatMap((u) =>
    u.kind === "catalog" && u.unitKeys.length === 1 ? u.unitKeys : [],
  );
  const waiting = all.flatMap((u) => (u.kind === "pending" ? [u.pendingUnitId] : []));
  const { rows } = await c.query(
    `select u.unit_key as id, u.subdivision_key as slug, null as own, n.name, false as apart
       from catalog_units u join catalog_nodes n on n.slug = u.subdivision_key and n.node_type = 'project'
      where u.unit_key = any($1::text[])
     union all
     select p.id::text, p.subdivision_key, p.pending_subdivision_id::text, coalesce(n.name, s.name),
            s.unlinked_at is not null
       from company_pending_units p
       left join catalog_nodes n on n.slug = p.subdivision_key and n.node_type = 'project'
       left join company_pending_subdivisions s on s.id = p.pending_subdivision_id
      where p.id = any($2::uuid[]) and coalesce(n.name, s.name) is not null`,
    [keys, waiting],
  );
  const projects = new Map(
    (
      rows as {
        id: string;
        slug: string | null;
        own: string | null;
        name: string;
        apart: boolean;
      }[]
    ).map((r): [string, ContextProject] => [
      r.id,
      r.slug
        ? { choice: { subdivisionKey: r.slug }, name: r.name }
        : standingApart({ choice: { pendingSubdivisionId: r.own! }, name: r.name }, r.apart),
    ]),
  );
  return new Map(
    [...units].map(([code, u]): [string, UnitFound] => {
      const id =
        u.kind === "pending" ? u.pendingUnitId : u.kind === "catalog" ? u.unitKeys[0] : undefined;
      const project = projects.get(id ?? "");
      return [code, project && u.kind !== "none" ? { ...u, project } : u];
    }),
  );
}

/**
 * The name of the list agent who keeps the imported units: a list agent of the company through
 * app.import_list_agents() — the owner's choice of 2026-11-17 for team leads (migration 016): names only, list agents
 * only, the current company only — or one's own name (one's own member row is readable). Null otherwise.
 */
export async function agentName(
  c: Queryable,
  self: string | null,
  agent: string,
): Promise<string | null> {
  const listed = (
    await c.query(`select name from app.import_list_agents() where user_id = $1`, [agent])
  ).rows[0] as { name: string } | undefined;
  if (listed) return listed.name;
  const own = (
    await c.query(
      `select name from company_members where user_id = $1 and 'ListAgent' = any (roles)
         and ($2::uuid is null or user_id = $2::uuid)`,
      [agent, self],
    )
  ).rows[0] as { name: string } | undefined;
  return own?.name ?? null;
}

export async function previewImport(
  c: Queryable,
  table: ImportTable,
  choices: Choices,
  by: MarkedBy = {},
): Promise<MarkedTable> {
  const ctx = await context(c, table, choices, by);
  const marked = markTable(table, { ...ctx, today: today() }, choices);
  return withCatalogDiffers(c, marked);
}

/**
 * Row NT-E: the columns as the preview marks them and the company layer they were marked against, read once in the
 * caller's transaction. The column guess asks about these columns and checks its answer against this layer; it needs no
 * unit lookup, so the units map stays empty.
 */
export async function columnsForSuggest(
  c: Queryable,
  table: ImportTable,
  choices: Choices,
): Promise<{ columns: ColumnMatch[]; layer: LayerView }> {
  const run: RunAs = (fn) => fn(c as never);
  const layer = await importLayer(run);
  const marked = markTable(
    table,
    { layer, today: today(), units: new Map(), listed: new Set() },
    choices,
  );
  return { columns: marked.columns, layer };
}

/** Row 3h (AC-8): the catalog units the preview's rows matched, read once, then the pure marking of table.ts. */
async function withCatalogDiffers(c: Queryable, marked: MarkedTable): Promise<MarkedTable> {
  const keys = marked.rows.flatMap((r) => (r.unit && "unitKey" in r.unit ? [r.unit.unitKey] : []));
  const units = await readCatalogUnitsByKey(c, keys);
  return markCatalogDiffers(marked, new Map(units.map((u) => [u.unitKey, u])));
}

/**
 * Fingerprints that tie every batch to the table opened (migration 017): headers and choices, with what was said of the
 * file when something was (row NT-D), and each 200-row slice.
 */
export function tableHash(
  headers: readonly string[],
  choices: Choices,
  about?: FileAbout | undefined,
): string {
  return createHash("sha256")
    .update(JSON.stringify([headers, choices, ...(about ? [about] : [])]))
    .digest("hex");
}
export function batchHash(rows: readonly (readonly string[])[]): string {
  return createHash("sha256").update(JSON.stringify(rows)).digest("hex");
}
const slices = <T>(rows: readonly T[]) =>
  Array.from({ length: Math.ceil(rows.length / BATCH_ROWS) }, (_, b) =>
    rows.slice(b * BATCH_ROWS, (b + 1) * BATCH_ROWS),
  );

export type Counts = Record<"keep" | "fixed" | "ask" | "block" | "createCount", number>;

export type OpenResult =
  | { ok: true; id: string }
  | {
      ok: false;
      problem: "blocked-cells" | "counts-changed" | "bad-agent" | "project-refused";
    };

/** The project a row writes on its waiting unit; a unit of the catalog has its own. */
const projectWritten = (row: RowOutcome): ContextProject | null =>
  row.fate === "create" && row.unit && !("unitKey" in row.unit)
    ? (row.settled?.project ?? null)
    : null;

const choiceKey = (p: ContextProject) => JSON.stringify(p.choice);

/**
 * The contexts an import is opened with, every project in them that a row writes settled once: a new name becomes the one
 * project it names here, so no batch makes a second. A project the company made that is linked to the catalog is pinned as
 * the company's own with where it leads now, so each batch asks where it leads by then and still knows the units of the
 * catalog the file was opened with (row DT-11). Null when a project is refused: gone since, or two of one name.
 */
async function settledContexts(c: Queryable, marked: MarkedTable): Promise<ImportContext[] | null> {
  const settled = new Map<string, ContextProject>();
  for (const row of marked.rows) {
    const project = projectWritten(row);
    if (!project || settled.has(choiceKey(project))) continue;
    const found = await resolveProject(c as never, project.choice);
    if ("problem" in found) return null;
    const own = "via" in found && found.via ? { pendingSubdivisionId: found.via } : null;
    const said = { choice: own ?? found, name: project.name.trim() };
    settled.set(
      choiceKey(project),
      own && "subdivisionKey" in found ? leadingTo(said, found.subdivisionKey) : said,
    );
  }
  return (marked.about?.contexts ?? []).map((x) =>
    x.project ? { ...x, project: settled.get(choiceKey(x.project)) ?? x.project } : x,
  );
}

/** Where the company's own projects of these contexts lead now, and the contexts under the names they go by there. */
async function followed(
  c: Queryable,
  contexts: readonly ImportContext[],
): Promise<{ contexts: ImportContext[]; led: Led }> {
  const ownOf = (x: ImportContext) =>
    x.project && "pendingSubdivisionId" in x.project.choice
      ? x.project.choice.pendingSubdivisionId
      : null;
  const led = await followLinks(
    c as never,
    contexts.flatMap((x) => ownOf(x) ?? []),
  );
  return {
    led,
    contexts: contexts.map((x) => {
      const now = led.get(ownOf(x) ?? "");
      if (!now || !x.project) return x;
      const key = "subdivisionKey" in now.project ? now.project.subdivisionKey : undefined;
      const project = leadingTo({ ...x.project, name: now.name }, key);
      return { ...x, project: standingApart(project, now.apart === true) };
    }),
  };
}
type Led = Awaited<ReturnType<typeof followLinks>>;

/** What the rows an import creates are about: one area for each project and phân khu, with what all its rows agree on. */
function workAreasOf(
  marked: MarkedTable,
  contexts: readonly ImportContext[],
): NonNullable<StoredLearned["workAreas"]> {
  const settledName = new Map(
    (marked.about?.contexts ?? []).flatMap((x, i) =>
      x.project && contexts[i]?.project
        ? [[choiceKey(x.project), contexts[i].project] as const]
        : [],
    ),
  );
  const areas = new Map<
    string,
    { area: Omit<WorkArea, "lastUsedAt">; kinds: Set<string | undefined> }
  >();
  for (const row of marked.rows) {
    const said = row.settled?.project;
    if (row.fate !== "create" || !said) continue;
    const project = settledName.get(choiceKey(said)) ?? said;
    // A new name no row wrote is no project of the company.
    if ("newSubdivisionName" in project.choice) continue;
    const { complex } = row.settled!;
    const { priceUnit, propertySubType } = row.context!;
    const key = JSON.stringify([project.choice, complex ? fold(complex) : null]);
    const met = areas.get(key);
    if (met) met.kinds.add(propertySubType);
    else
      areas.set(key, {
        area: {
          project: project.choice,
          subdivisionName: project.name,
          ...(complex ? { complexName: complex } : {}),
          ...(propertySubType ? { propertySubType } : {}),
          ...(priceUnit ? { priceUnit } : {}),
        },
        kinds: new Set([propertySubType]),
      });
  }
  return [...areas.values()].map(({ area, kinds }) => {
    if (kinds.size === 1) return area;
    const { propertySubType: _mixed, ...rest } = area;
    return rest;
  });
}

/** `left` with the units that waited now, each under every other import that has rows to come on its catalog unit. */
function withLeft(
  left: Record<string, string[]> = {},
  now: LeftFree,
  by: ReadonlyMap<string, readonly string[]>,
): Record<string, string[]> {
  const all = new Map(Object.entries(left));
  for (const { id, unitKey } of now)
    for (const run of by.get(unitKey) ?? []) all.set(run, [...(all.get(run) ?? []), id]);
  return Object.fromEntries(all);
}

/** What the rows of each batch make a listing on (StoredLearned.awaited). */
function awaitedOf(rows: readonly RowOutcome[]): Record<string, AwaitedUnits> {
  return Object.fromEntries(
    slices(rows).flatMap((batch, b) => {
      const units = batch.flatMap(({ fate, unit }) => (fate === "create" && unit ? [unit] : []));
      const catalog = units.flatMap((u) => ("unitKey" in u ? [u.unitKey] : []));
      const waiting = units.flatMap((u) => ("pendingUnitId" in u ? [u.pendingUnitId] : []));
      const codes = units.flatMap((u) => ("newPending" in u ? [u.newPending] : []));
      return units.length > 0 ? [[String(b), { catalog, waiting, codes }] as const] : [];
    }),
  );
}

/**
 * What the imports of the company still have rows for: `run` with the batches of its own not written yet, and every other
 * one that is open. One left half way keeps it until it is written to its end or undone: a unit waits meanwhile, and the
 * button matches it.
 */
export async function stillToCome(
  c: Queryable,
  run?: { id: string; awaited?: Record<string, AwaitedUnits> | undefined },
): Promise<StillToCome & { by: ReadonlyMap<string, readonly string[]> }> {
  const { rows } = await c.query(
    `select r.id::text as run, b.value as units
       from import_runs r cross join lateral jsonb_each(r.learned -> 'awaited') b
      where r.status = 'open' and r.id::text is distinct from $1`,
    [run?.id ?? null],
  );
  const others = rows as { run: string; units: AwaitedUnits }[];
  const all = [...Object.values(run?.awaited ?? {}), ...others.map((r) => r.units)];
  const waiting = new Set(all.flatMap((a) => a.waiting));
  const units = new Set(all.flatMap((a) => a.catalog));
  const codes = [...new Set(all.flatMap((a) => a.codes))];
  /** The catalog unit a waiting unit, or a code, is matched to now. */
  const keyOf = new Map<string, string>();
  if (waiting.size + codes.length > 0) {
    // A row finds its unit by the code, so the code tells which one it makes its listing on now: another import may have
    // made the unit since the file was opened, or made it again after an undo retired the one that waited then.
    for (const u of await pendingByCodes(c, [...waiting], codes)) {
      waiting.add(u.id);
      if (u.unit_key === null) continue;
      units.add(u.unit_key);
      keyOf.set(u.asked, u.unit_key);
    }
  }
  const by = new Map<string, string[]>();
  for (const { run: other, units: of } of others)
    for (const key of [
      ...of.catalog,
      ...[...of.waiting, ...of.codes].flatMap((x) => keyOf.get(x) ?? []),
    ])
      by.set(key, [...new Set([...(by.get(key) ?? []), other])]);
  return { waiting, units, by };
}

/**
 * Matches the waiting units some rows just made their listing on, with the project they had. Only now: a match before the
 * row is written shows nobody that the row takes the catalog unit. A unit another row still to come makes its listing on
 * waits for that row while its catalog unit is on offer, also where the row just written took it off the market: matched,
 * the later row would find it on offer and be dropped (S4 round 4, t3).
 */
async function matchWritten(
  c: Queryable,
  ids: readonly string[],
  awaited: StillToCome,
): Promise<LeftFree> {
  if (ids.length === 0) return [];
  // As a lookup does: one with no project stays as it is.
  const { rows } = await c.query(
    `select id::text from company_pending_units
      where id = any($1::uuid[]) and subdivision_key is not null and unit_key is null and retired_at is null`,
    [ids],
  );
  if (rows.length === 0) return [];
  const units = (rows as { id: string }[]).map((r) => r.id);
  const left: LeftFree[number][] = [];
  for (const promised of [false, true]) {
    const some = units.filter((id) => awaited.waiting.has(id) === promised);
    if (some.length === 0) continue;
    const hold = promised ? "taken" : "second-offer";
    const now = await matchPendingIn(c as never, { ids: some }, hold, undefined, awaited.units);
    left.push(...now.left);
  }
  return left;
}

/**
 * Matches the units of other imports that waited because of this one, being undone: they stand as if it had never run, and
 * nobody has to press for them. One whose catalog unit is on offer, or that another import still has rows for, waits on;
 * so does one that waited for another reason, or because of another import.
 */
async function matchLeft(c: Queryable, undone: string): Promise<void> {
  const { rows } = await c.query(
    `select distinct u.id from import_runs r
       cross join lateral jsonb_array_elements_text(r.learned -> 'left' -> $1) u(id)
      where r.status <> 'undone' and r.learned -> 'left' ? $1`,
    [undone],
  );
  if (rows.length > 0)
    await matchWritten(
      c,
      (rows as { id: string }[]).map((r) => r.id),
      await stillToCome(c, { id: undone }),
    );
}

/** Open an import after checking the whole file once more: no blocked cell, the counts the person saw. */
export async function openImport(
  c: Queryable,
  input: ImportTable & {
    fileName: string;
    sheetName: string | null;
    choices: Choices;
    expected: Counts;
    about?: FileAbout | undefined;
  },
  people: { importedBy: string; listAgentUserId: string },
): Promise<OpenResult> {
  // Before the units the preview matches and the projects made after it (company-config match-hold.ts).
  await holdMatches(c as never, "import");
  // Row nap-tep-gia-kbp-giu-nghia-phi (AC-5): a board opened before that row pastes without saying so; the name it sends, which
  // no file can have (read-file.ts takes .xlsx and .csv only), says it. The choices stay as sent: the batches are held to them.
  const choices: Choices =
    input.fileName === PASTE_ADD_COPY.fileName ? { ...input.choices, pasted: true } : input.choices;
  const marked = await previewImport(c, input, choices, { about: input.about });
  if (!marked.canApply) return { ok: false, problem: "blocked-cells" };
  const got: Counts = { ...marked.counts, createCount: marked.createCount };
  if ((Object.keys(got) as (keyof Counts)[]).some((k) => got[k] !== input.expected[k]))
    return { ok: false, problem: "counts-changed" };
  if (!(await agentName(c, people.importedBy, people.listAgentUserId)))
    return { ok: false, problem: "bad-agent" };
  const contexts = await settledContexts(c, marked);
  if (!contexts) return { ok: false, problem: "project-refused" };
  const workAreas = workAreasOf(marked, contexts);
  const awaited = awaitedOf(marked.rows);
  const id = createHash("sha256").update(`${Date.now()}:${Math.random()}`).digest("hex");
  const runId = `${id.slice(0, 8)}-${id.slice(8, 12)}-4${id.slice(13, 16)}-8${id.slice(17, 20)}-${id.slice(20, 32)}`;
  await c.query(
    `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, sheet_name, signature,
       row_count, learned, table_hash, batch_hashes, columns, contexts)
     values ($1, app.current_company_id(), $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11::jsonb, $12::jsonb)`,
    [
      runId,
      people.importedBy,
      people.listAgentUserId,
      input.fileName.slice(0, 200),
      input.sheetName,
      templateSignature(input.headers),
      input.rows.length,
      JSON.stringify({
        templateId: null,
        labelIds: [],
        fieldCodes: [],
        aliasIds: [],
        pendingUnits: [],
        unitCodeIds: [],
        ...(workAreas.length > 0 ? { workAreas } : {}),
        ...(Object.keys(awaited).length > 0 ? { awaited } : {}),
      }),
      tableHash(input.headers, input.choices, input.about),
      slices(input.rows).map(batchHash),
      // The columns as the whole file was marked: every batch writes by them (row NT-B, S4-r1 t1/t3).
      JSON.stringify(marked.columns),
      // Row NT-D: likewise what the file is about, its group rows among it.
      JSON.stringify(contexts),
    ],
  );
  return { ok: true, id: runId };
}

interface RunRow {
  id: string;
  table_hash: string | null;
  batch_hashes: string[] | null;
  /** Null on an import opened before migration 036: its batches are refused (table-changed). */
  columns: ColumnMatch[] | null;
  contexts: ImportContext[];
  status: string;
  list_agent_user_id: string;
  file_name: string;
  batches_done: number[];
  learned: StoredLearned;
  kept: Kept[];
  created_count: number;
}
async function lockRun(c: Queryable, id: string): Promise<RunRow | null> {
  const { rows } = await c.query(
    `select id, status, list_agent_user_id, file_name, batches_done, learned, kept, created_count, table_hash,
            batch_hashes, columns, contexts
       from import_runs where id::text = $1 for update`,
    [id],
  );
  return (rows[0] as RunRow | undefined) ?? null;
}

export { DESTINATION, type Destination } from "./targets";

// Every listing column a destination names is a column of the listing the listings module creates.
type ListingColumnsExist = ListingColumn extends keyof NewListing ? true : never;
const listingColumnsExist: ListingColumnsExist = true;
void listingColumnsExist;

export type BatchResult =
  | { ok: true; created: number; done: boolean; learned?: LearnedItem[] }
  | {
      ok: false;
      problem: "not-found" | "closed" | "blocked-cells" | "table-changed" | "batches-missing";
    };

/**
 * Write one batch of an open import: the rows that become listings (new pending units first), the cells kept as
 * written. The last batch also writes what the import teaches and the values of the custom fields it created.
 */
export async function writeBatch(
  c: Queryable,
  runId: string,
  input: ImportTable & {
    batchNo: number;
    rowOffset: number;
    choices: Choices;
    about?: FileAbout | undefined;
    last: boolean;
    allNewFieldCells?: Record<string, string>;
  },
): Promise<BatchResult> {
  const run = await lockRun(c, runId);
  if (!run) return { ok: false, problem: "not-found" };
  if (run.status === "undone") return { ok: false, problem: "closed" };
  // The batch is the slice of the table the person opened, at its own place, with the same headers and choices.
  const hashes = run.batch_hashes ?? [];
  if (
    // An import opened before migration 036 has no columns pinned: its batches would mark their own rows, so a custom
    // field made at the end would hold only the last batch's options. It is refused like a changed table, and the
    // person opens the file again (row NT-B, S4-r1 t1/t3).
    !run.columns ||
    run.table_hash !== tableHash(input.headers, input.choices, input.about) ||
    input.batchNo >= hashes.length ||
    input.rowOffset !== input.batchNo * BATCH_ROWS ||
    hashes[input.batchNo] !== batchHash(input.rows) ||
    input.last !== (input.batchNo === hashes.length - 1)
  )
    return { ok: false, problem: "table-changed" };
  // A batch already written (its answer lost on the way back) answers again what it wrote, never writes twice: the
  // screen's «Thử lại» then reaches Xong with the right count, even on the last batch (AC-7; S4-r3 t8).
  if (run.batches_done.includes(input.batchNo)) {
    const ids = input.rows.map((_, r) => listingIdOf(runId, input.rowOffset + r));
    const { rows } = await c.query(
      `select count(*)::int as n from listings where import_run_id::text = $1 and id::text = any($2)`,
      [runId, ids],
    );
    const created = (rows[0] as { n: number }).n;
    return {
      ok: true,
      created,
      done: input.last,
      ...(input.last ? { learned: run.learned.items ?? [] } : {}),
    };
  }
  if (run.status !== "open") return { ok: false, problem: "closed" };
  // An import opened by the rules before «cột chờ» made new fields nobody pressed for (row nap-tep-cot-la-cho-bam-giu,
  // AC-1): it writes no more. A batch it wrote already still answers above, so a finished file is not sent twice.
  if (isOpenedUnasked(run.columns)) return { ok: false, problem: "table-changed" };
  // The last batch closes the import and runs what it teaches, so it waits for every earlier batch (AC-8, S4-r11 t5):
  // sent before them, it is refused and writes nothing; the import stays open and has learned nothing.
  if (
    input.last &&
    Array.from({ length: input.batchNo }, (_, b) => b).some((b) => !run.batches_done.includes(b))
  )
    return { ok: false, problem: "batches-missing" };
  // Two imports at once never make two open listings of one unit: the second reads what the first one wrote.
  await holdMatches(c as never, "import");
  const runAs = savepointRun(c);
  // Rows the person left out are counted in the whole file; this batch reads them at its own place (S4-r1 t8).
  const skipRows = (input.choices.skipRows ?? [])
    .filter((r) => r >= input.rowOffset && r < input.rowOffset + input.rows.length)
    .map((r) => r - input.rowOffset);
  // What the whole file said of its columns was pinned when the import opened, the rows left out among it (row NT-C).
  const columns = factsAt(run.columns, input.rowOffset, input.rows.length);
  // Asked before any unit is touched, and held to the end of the batch: a link pressed now moves these units after it.
  const { contexts, led } = await followed(c, run.contexts);
  const pinned: TableAbout | undefined = input.about && {
    contexts: contextsAt(contexts, input.rowOffset, input.rows.length),
    ...(input.about.supplement ? { supplement: input.about.supplement } : {}),
  };
  // A row's own answers likewise (Q11): this batch reads the answers of its rows only.
  const cells = cellsAt(input.choices.cells, input.rowOffset, input.rows.length);
  const marked = await previewImport(
    c,
    input,
    { ...input.choices, skipRows, cells },
    { columns, pinned, batchOf: { id: runId, awaited: run.learned.awaited } },
  );
  if (marked.counts.block > 0) return { ok: false, problem: "blocked-cells" };
  const agentFullName = await agentName(c, null, run.list_agent_user_id);
  if (!agentFullName) return { ok: false, problem: "not-found" };
  // Row NT-C3: where the rows' notes go, by the layer the batch was marked with, before the last batch learns anything.
  const batchLayer = await importLayer(runAs);
  const home = noteHomeOf(batchLayer, marked.columns);
  const learned = run.learned;
  const kept: Kept[] = [];
  const items: NewListing[] = [];
  /** The units that were waiting before this row, by the listing that stands on them, with the place the row says. */
  const placed: (PlacedUnit & { listing: string })[] = [];
  /** The units that waited before this batch, that its rows make their listing on. */
  const waited: { listing: string; unit: string }[] = [];
  /** The units of the catalog the rows land on: a waiting unit matched to one is said to be in that place as well. */
  const onCatalog: { listing: string; unitKey: string; place: UnitPlace }[] = [];
  const buildingAt = marked.columns.find(
    (x) => x.target && "standard" in x.target && x.target.standard === "Unit.buildingName",
  )?.index;
  const statusAt = statusColumnOf(marked);
  // What the record keeps as written: the same rule the preview counted (table.ts keptCellsOf, G-2811-84).
  const keptHere = keptCellsOf(marked, input.rows);
  for (const k of keptHere)
    kept.push(
      ...keptCell(
        input.rowOffset + k.row,
        marked.columns[k.col]!.header,
        input.rows[k.row]![k.col] ?? "",
        k.why,
        marked.cells[k.row]![k.col]!,
      ),
    );
  for (let r = 0; r < marked.rows.length; r += 1) {
    const outcome = marked.rows[r]!;
    const cells = marked.cells[r]!;
    const buildingRaw = buildingAt === undefined ? "" : (input.rows[r]![buildingAt] ?? "");
    /** A tower text the rule counted as going onto a new pending unit, kept after all when that unit already exists. */
    const keepBuilding = () => {
      if (
        buildingAt !== undefined &&
        buildingRaw.trim() !== "" &&
        !keptHere.some((k) => k.row === r && k.col === buildingAt)
      )
        kept.push(
          ...keptCell(
            input.rowOffset + r,
            marked.columns[buildingAt]!.header,
            buildingRaw,
            "unit-attribute",
            cells[buildingAt]!,
          ),
        );
    };
    if (outcome.fate !== "create" || !outcome.unit) continue;
    let unit: NewListing["unit"];
    const place = placeOf(outcome, led);
    if ("unitKey" in outcome.unit) {
      const u = (
        await c.query(`select upi from catalog_units where unit_key = $1`, [outcome.unit.unitKey])
      ).rows[0] as { upi: string };
      unit = { upi: u.upi };
      if (place)
        onCatalog.push({
          listing: listingIdOf(runId, input.rowOffset + r),
          unitKey: outcome.unit.unitKey,
          place,
        });
    } else if ("pendingUnitId" in outcome.unit) {
      unit = { pendingUnitId: outcome.unit.pendingUnitId };
      waited.push({
        listing: listingIdOf(runId, input.rowOffset + r),
        unit: outcome.unit.pendingUnitId,
      });
      if (place)
        placed.push({
          listing: listingIdOf(runId, input.rowOffset + r),
          unit: outcome.unit.pendingUnitId,
          place,
        });
    } else {
      const code = outcome.unit.newPending;
      const known = learned.pendingUnits.find((p) => fold(p.rawCode) === fold(code));
      if (known) {
        // Not reachable for a file the preview passed (one row is taken for each unit); kept for safety, as written.
        keepBuilding();
        unit = { pendingUnitId: known.id };
      } else {
        // A tower text longer than the pending unit holds is kept whole by the rule as well.
        // A formula's error names no tower (row NT-H, AC-1): the import's record keeps it, the unit does not.
        const building =
          buildingAt === undefined ? "" : wordsAt(input.rows[r]!, buildingAt).slice(0, 80);
        const w = await learnFromImport(
          runAs,
          {
            template: null,
            labels: [],
            fields: [],
            aliases: [],
            pendingUnits: [
              {
                rawCode: code,
                ...(building ? { buildingText: building } : {}),
                ...(place ? { place } : {}),
              },
            ],
          },
          [],
        );
        const made = w.pendingUnits[0];
        // The preview promised this listing: a pending unit the company layer refuses fails the batch, never drops the
        // row in silence (S4-r1 t10); the batch writes nothing and the screen offers to send it again.
        if (!made) throw new Error("import: pending unit refused");
        learned.pendingUnits.push(made);
        if (place)
          placed.push({
            listing: listingIdOf(runId, input.rowOffset + r),
            unit: made.id,
            place,
            made: true,
          });
        unit = { pendingUnitId: made.id };
      }
    }
    const l: NewListing = {
      id: listingIdOf(runId, input.rowOffset + r),
      unit,
      listAgentUserId: run.list_agent_user_id,
      listAgentFullName: agentFullName,
      standardStatus: "Incomplete",
      listPrice: null,
      feeInclusion: null,
      furnished: null,
      occupantType: null,
      withdrawnReason: null,
      legalStatus: null,
      financing: null,
      customFields: {},
      lastConfirmedAt: null,
      ...(outcome.settled ? { settled: settledValues(outcome.settled) } : {}),
    };
    marked.columns.forEach((col, j) => {
      const cell = cells[j]!;
      // A cell that asked writes nothing; a contested status cell writes the status the file wrote (Q11).
      const value = writtenValueOf(cell);
      if (!col.target || value === null) return;
      if ("custom" in col.target) {
        const out = fieldOut(input.rowOffset + r, col.header, input.rows[r]![j] ?? "", value);
        if (out !== undefined) l.customFields[col.target.custom] = out;
      } else if ("standard" in col.target) {
        // Row 3h (AC-7): a unit attribute read from the file is the listing's own value from a file; the cell is also
        // kept as written above, as before. A cell that asked (an unread «2PN») is not a value.
        const own = FILE_VALUE_OF[col.target.standard];
        if (own) l.fileValues = { ...l.fileValues, [own]: value };
        const place = DESTINATION[col.target.standard];
        if ("listing" in place) (l as unknown as Record<string, unknown>)[place.listing] = value;
        if (col.implies && l.feeInclusion === null) l.feeInclusion = col.implies.feeInclusion;
      }
    });
    // Row NT-C3: the note goes to the company's own field after what the file wrote in it; a status only when a person
    // said yes to the row's proposal (AC-3).
    const note =
      home.kind === "field" && outcome.note
        ? noteOut(input.rowOffset + r, outcome.note)
        : undefined;
    if (home.kind === "field" && note !== undefined) {
      const written = l.customFields[home.code];
      l.customFields[home.code] = withFileNote(typeof written === "string" ? written : "", note);
    }
    if (outcome.statusTaken) {
      l.standardStatus = outcome.statusTaken.standardStatus;
      l.withdrawnReason = outcome.statusTaken.withdrawnReason;
    }
    if (statusAt >= 0)
      l.statusWritten = statusForHistory(input.rows[r]![statusAt] ?? "", l.standardStatus);
    items.push(l);
  }
  const company = (
    (await c.query(`select app.current_company_id()::text as id`)).rows[0] as { id: string }
  ).id;
  const done = await createListings(c, company, runId, items);
  const made = new Set(done.created);
  if (learned.awaited) {
    delete learned.awaited[input.batchNo];
    // Nothing still to come leaves nothing behind: a finished import remembers what it always did.
    if (Object.keys(learned.awaited).length === 0) delete learned.awaited;
  }
  const toPlace = [...placed, ...(await matchedTo(c, onCatalog))].filter((p) =>
    made.has(p.listing),
  );
  let placedNow: SaidPlace[] = [];
  if (toPlace.length + waited.length > 0) {
    const awaited = await stillToCome(c, { id: runId, awaited: learned.awaited });
    // Those that had a project go first: the company had them before the units this batch places or makes.
    const written = waited.filter((w) => made.has(w.listing)).map((w) => w.unit);
    const left = [...(await matchWritten(c, written, awaited))];
    if (toPlace.length > 0) {
      const now = await placeUnits(c, toPlace, awaited);
      placedNow = now.said;
      left.push(...now.left);
    }
    if (left.length > 0) learned.left = withLeft(learned.left, left, awaited.by);
  }
  if (placedNow.length > 0) learned.places = [...(learned.places ?? []), ...placedNow];
  let learnedWords: LearnedItem[] | undefined;
  if (input.last) {
    // Row NT-D: what the file was about is remembered with the last batch only, so an import left half way teaches nothing.
    if (learned.workAreas) {
      const lastUsedAt = new Date().toISOString();
      const areas = learned.workAreas.map((a) => ({ ...a, lastUsedAt }));
      learned.workAreas = areas;
      await rememberWorkAreas(runAs, areas);
    }
    learnedWords = await learnAtEnd(c, runAs, runId, input, marked, learned, {
      columns: run.columns,
      home,
      layer: batchLayer,
    });
    learned.items = learnedWords;
  }
  await c.query(
    `update import_runs set batches_done = array_append(batches_done, $2), created_count = created_count + $3,
       kept = kept || $4::jsonb, learned = $5::jsonb, status = case when $6 then 'done' else status end
     where id::text = $1`,
    [
      runId,
      input.batchNo,
      done.created.length,
      JSON.stringify(kept),
      JSON.stringify(learned),
      input.last,
    ],
  );
  return {
    ok: true,
    created: done.created.length,
    done: input.last,
    ...(learnedWords ? { learned: learnedWords } : {}),
  };
}

/**
 * Row NT-S (AC-3): the status as the file wrote it, for the listing's history; null when the cell says the status the
 * listing took, or says anything the closed list of status phrases does not hold (status-written.ts).
 */
function statusForHistory(raw: string, status: NewListing["standardStatus"]): string | null {
  const text = raw.trim();
  const concept = VALUE_CONCEPTS["Listing.standardStatus"]?.[status];
  if (concept && groupKey(text) === groupKey(label(concept))) return null;
  return saysOnlyStatus(text) ? text : null;
}

/** The place a row says its waiting unit is in (row NT-D): a name in the row's own cell is the file's word. */
function placeOf({ settled, context }: RowOutcome, led: Led): UnitPlace | null {
  const project = settled?.project;
  if (!project || "newSubdivisionName" in project.choice) return null;
  const from = (source: string | undefined) => (source === "column" ? "File" : "Supplemented");
  return {
    project:
      ("pendingSubdivisionId" in project.choice &&
        led.get(project.choice.pendingSubdivisionId)?.project) ||
      project.choice,
    projectSource: from(context?.projectSource),
    ...(settled.complex
      ? { complex: { name: settled.complex, source: from(context?.complexSource) } }
      : {}),
  };
}

/** The values a listing takes beside its row's cells, by the listing's own names. */
const settledValues = ({ kind, stories }: Supplied): NonNullable<NewListing["settled"]> => ({
  ...(kind ? { propertySubType: kind } : {}),
  ...(stories ? { stories } : {}),
});

/** The key of a project, the catalog's or the company's own. */
const projectKeyOf = (project: UnitPlace["project"]): string =>
  "subdivisionKey" in project ? project.subdivisionKey : project.pendingSubdivisionId;

/** The company's own project a place names or came through (row DT-11). */
const ownProjectOf = (project: UnitPlace["project"]): string | null =>
  "subdivisionKey" in project ? (project.via ?? null) : project.pendingSubdivisionId;

/** One place an import said of some waiting units that stand in its project, by an import's word and not a person's. */
interface SaidPlace {
  place: UnitPlace;
  /** The key of the project the units had then: the place's own, or one of the same name. */
  key: string;
  /** Whether the import put them there: they had no project before, so nothing said earlier holds any more. */
  gave: boolean;
  /** When, in seconds of the database's clock. The imports write one after another (match-hold.ts). */
  at: number;
  units: string[];
}

/** A unit a row names, with the place the row says; `made` when the import made the unit in that place. */
interface PlacedUnit {
  unit: string;
  place: UnitPlace;
  made?: true;
}

/** The waiting units matched to the catalog units some rows land on, each with the place its row says. */
async function matchedTo(
  c: Queryable,
  rows: readonly { listing: string; unitKey: string; place: UnitPlace }[],
): Promise<{ listing: string; unit: string; place: UnitPlace }[]> {
  if (rows.length === 0) return [];
  const found = await c.query(
    `select id::text, unit_key from company_pending_units
      where unit_key = any($1::text[]) and retired_at is null`,
    [rows.map((r) => r.unitKey)],
  );
  const byKey = new Map(rows.map((r) => [r.unitKey, r]));
  return (found.rows as { id: string; unit_key: string }[]).map((p) => {
    const { listing, place } = byKey.get(p.unit_key)!;
    return { listing, unit: p.id, place };
  });
}

/** Whether the catalog has a low-rise unit of this project: where it has none, no code of a file is worth looking up. */
async function hasLowRise(c: Queryable, project: string): Promise<boolean> {
  const { rows } = await c.query(
    `select exists (select from catalog_units
                     where subdivision_key = $1 and property_sub_type = any($2::text[])) as has`,
    [project, LOW_RISE_SUB_TYPES],
  );
  return (rows[0] as { has: boolean }).has;
}

/**
 * Give the units that still have no project the place their rows say; what the import has said of all of them by then. The
 * units the import made have their place already: they are matched in it here, as the button would (row
 * can-moi-nap-tu-khop), so nobody has to press after an import. A catalog unit of `awaited` is matched to none of them: a
 * row of a batch still to come makes its listing on it.
 */
async function placeUnits(
  c: Queryable,
  placed: readonly PlacedUnit[],
  awaited: StillToCome,
): Promise<{ said: SaidPlace[]; left: LeftFree }> {
  const groups = new Map<string, { place: UnitPlace; ids: string[]; made: string[] }>();
  for (const { unit, place, made } of placed) {
    const key = JSON.stringify(place);
    const group = groups.get(key) ?? { place, ids: [], made: [] };
    (made ? group.made : group.ids).push(unit);
    groups.set(key, group);
  }
  const said: SaidPlace[] = [];
  const left: LeftFree[number][] = [];
  const lowRise = new Map<string, boolean>();
  for (const { place, ids, made } of groups.values()) {
    const by = {
      source: place.projectSource,
      hold: "second-offer" as const,
      leaveFree: awaited.units,
      promised: awaited.waiting,
      ...(place.complex ? { complex: place.complex } : {}),
    };
    const { rows } = await c.query(
      `select id::text from company_pending_units
        where id = any($1::uuid[]) and unit_key is null and retired_at is null
          and subdivision_key is null and pending_subdivision_id is null
        order by id for update`,
      [ids],
    );
    // Taken in the order of their ids, so two imports never wait for each other; handed on in the order of the rows. Of
    // one place the units that waited go before those this batch made: the company had them first.
    const free = new Set((rows as { id: string }[]).map((r) => r.id));
    const without = ids.filter((id) => free.has(id));
    if (without.length > 0) {
      const now = await setUnitProject(c as never, without, place.project, {
        onlyWithout: true,
        ...by,
      });
      left.push(...(now.left ?? []));
    }
    if (made.length > 0 && "subdivisionKey" in place.project) {
      const key = place.project.subdivisionKey;
      if (!lowRise.has(key)) lowRise.set(key, await hasLowRise(c, key));
      if (lowRise.get(key))
        left.push(...((await setUnitProject(c as never, made, place.project, by)).left ?? []));
    }
    const given = new Set([...without, ...made]);
    const standing = await standingIn(c, [...ids, ...made], place.project);
    for (const { key, at } of standing)
      for (const gave of [true, false]) {
        const units = standing.filter((s) => s.key === key && given.has(s.id) === gave);
        if (
          units.length > 0 &&
          !said.some((s) => s.place === place && s.key === key && s.gave === gave)
        )
          said.push({ place, key, gave, at, units: units.map((s) => s.id) });
      }
  }
  return { said, left };
}

/**
 * Which of the units stand in a project by an import's word, each with the key it has there. A project the company made
 * counts as the catalog's of the same name, as the preview and an add by hand take it (row DT-5, AC-7), until somebody
 * takes its link back: then the two are two projects (row DT-11).
 */
async function standingIn(
  c: Queryable,
  ids: readonly string[],
  project: UnitPlace["project"],
): Promise<{ id: string; key: string; at: number }[]> {
  const wanted = projectKeyOf(project);
  const { rows } = await c.query(
    `select p.id::text, coalesce(p.subdivision_key, s.id::text) as key, coalesce(n.name, s.name) as name,
            coalesce((select name from catalog_nodes where slug = $2),
                     (select name from company_pending_subdivisions where id::text = $2)) as said,
            s.unlinked_at is not null
              or exists (select 1 from company_pending_subdivisions
                          where id::text = $2 and unlinked_at is not null) as apart,
            extract(epoch from now_.at)::float8 as at
       from (select clock_timestamp() as at) now_, company_pending_units p
       left join catalog_nodes n on n.slug = p.subdivision_key
       left join company_pending_subdivisions s on s.id = p.pending_subdivision_id
      where p.id = any($1::uuid[]) and p.retired_at is null and p.project_source in ('File', 'Supplemented')
        and (p.subdivision_key is not null or s.id is not null)`,
    [ids, wanted],
  );
  type Row = {
    id: string;
    key: string;
    name: string | null;
    said: string | null;
    apart: boolean;
    at: number;
  };
  return (rows as Row[]).filter(
    (r) =>
      r.key === wanted ||
      (!r.apart && r.name && r.said && projectNameKey(r.name) === projectNameKey(r.said)),
  );
}

/** The unit attributes whose spellings the company's dictionary keeps; other unit attributes are kept as written. */
const REMEMBERED_UNIT_FIELDS = new Set(["Unit.directionFaces", "Unit.propertySubType"]);

/**
 * A spelling the company's dictionary may keep (row NT-C2): one the dictionary holds whole — never cut to fit — and one
 * with no personal data in it, a phone number or a name, by the same rule that redacts a cell.
 */
function rememberable(raw: string): boolean {
  const spelling = raw.trim().normalize("NFC");
  return spelling.length > 0 && spelling.length <= NAME_LIMIT && redactCell(spelling) === spelling;
}

/** Whether the dictionary holds a value: a choice may be as long as a cell, a remembered one no longer than a name. */
const isLearnable = (a: { value: string }): boolean => a.value.length <= NAME_LIMIT;

/**
 * The spelling of a folded key the dictionary may keep, as the file wrote it: the first candidate that folds to it, and
 * only when every candidate that does is rememberable; null when none does or one does not (S4-r1 t4).
 */
function writtenSpelling(folded: string, candidates: Iterable<string | undefined>): string | null {
  const all = spellingsFor(folded, candidates);
  return all.length > 0 && all.every(rememberable) ? all[0]! : null;
}

/** The last batch: custom fields, labels, spellings, unit codes and the template the person chose to keep. */
async function learnAtEnd(
  c: Queryable,
  run: RunAs,
  runId: string,
  input: ImportTable & { choices: Choices; allNewFieldCells?: Record<string, string> },
  marked: MarkedTable,
  learned: StoredLearned,
  file: { columns: readonly ColumnMatch[]; home: NoteHome; layer: LayerView },
): Promise<LearnedItem[]> {
  const items: Record<LearnedConcept, string[]> = {
    ImportTemplate: [],
    CompanyLabel: [],
    CustomField: [],
    CompanyValueAlias: [],
    CompanyCatalogAlias: [],
    PendingUnit: [],
  };
  const fields: FieldDraft[] = [];
  for (const col of marked.columns)
    if (col.target && "newField" in col.target) fields.push({ ...col.target.newField });
  const newCodes = new Map<string, string>();
  const standardHeaders = STANDARD_HEADER_CONCEPTS.map((x) => label(x));
  const labels = marked.columns
    .filter((col) => col.learnLabel && col.target && "standard" in col.target)
    .map((col) => ({
      concept: conceptOf((col.target as { standard: StandardTarget }).standard),
      label: cutTo(col.header.trim(), NAME_LIMIT),
    }));
  const aliases: { field: string; raw: string; value: string; insteadOf?: string }[] = [];
  // The cells of each new field's column by folded spelling, built once for the two loops that read them (S4-r2 t3).
  const newFieldCells = new Map<string, string[]>();
  for (const [cellKey, raw] of Object.entries(input.allNewFieldCells ?? {})) {
    const k = valueKey(Number(cellKey.split(":")[1]), raw);
    const met = newFieldCells.get(k);
    if (met) met.push(raw);
    else newFieldCells.set(k, [raw]);
  }
  for (const [key, v] of Object.entries(input.choices.values)) {
    if (!v.remember || v.value === null) continue;
    const [col, ...rest] = key.split("|");
    const t = marked.columns[Number(col)]?.target;
    if (!t) continue;
    const field = "standard" in t ? t.standard : "custom" in t ? t.custom : null;
    // Row NT-C: an answer on the unit code column picks a row of this file, it is no spelling of a value.
    if (field === "unitCode") continue;
    // A status the import cannot set reads no cell, so no spelling of it is kept (S4-r2 t4).
    if (field === "Listing.standardStatus" && !importableStatus(v.value)) continue;
    // The spelling as written, never the folded key (S4-r1 t4): this batch's cells first, then the one the screen sent.
    // Every one of them that folds to the key must pass the rule, so a spelling sent in lower case cannot slip a name
    // of the file past it.
    const raw = writtenSpelling(rest.join("|"), [...input.rows.map((r) => r[Number(col)]), v.raw]);
    // Row NT-S (AC-5): a word that says the unit is dealt with is never learned as on sale; the next file asks again.
    const dealt = field === "Listing.standardStatus" && raw !== null && saysDealt(raw);
    if (dealt && v.value === "Active") continue;
    // The company may hold «on sale» for the word from before; no import reads it (withoutDealtOnSale), so the answer
    // takes its place, or it would be refused as taken and every file would ask again.
    if (field && raw !== null)
      aliases.push({
        field,
        raw: raw.trim(),
        value: v.value,
        ...(dealt ? { insteadOf: "Active" } : {}),
      });
  }
  // One item a call, in the order fields, labels, spellings: an item the company already has is not learned, and the
  // name of each one learned is the one the person gave it.
  const none = { template: null, labels: [], fields: [], aliases: [], pendingUnits: [] };
  const fieldOf = (draft: FieldDraft, code: string) => newCodes.set(fold(draft.name), code);
  for (const f of fields) {
    const ids = await learnFromImport(run, { ...none, fields: [f] }, standardHeaders, fieldOf);
    learned.fieldCodes.push(...ids.fieldCodes);
    if (ids.fieldCodes.length) items.CustomField.push(f.name);
  }
  for (const l of labels) {
    const ids = await learnFromImport(run, { ...none, labels: [l] }, standardHeaders);
    learned.labelIds.push(...ids.labelIds);
    if (ids.labelIds.length) items.CompanyLabel.push(`«${l.label}»`);
  }
  for (const a of aliases.filter(
    (a) => isLearnable(a) && (!a.field.startsWith("Unit.") || REMEMBERED_UNIT_FIELDS.has(a.field)),
  )) {
    const ids = await learnFromImport(run, { ...none, aliases: [a] }, standardHeaders);
    learned.aliasIds.push(...ids.aliasIds);
    if (ids.replacedAliasIds)
      learned.replacedAliasIds = [...(learned.replacedAliasIds ?? []), ...ids.replacedAliasIds];
    if (ids.aliasIds.length) items.CompanyValueAlias.push(`«${a.raw}»`);
  }
  // Aliases of single choice fields this import created, now that their codes exist.
  for (const [key, v] of Object.entries(input.choices.values)) {
    const t = marked.columns[Number(key.split("|")[0])]?.target;
    if (!v.remember || v.value === null || !isLearnable({ value: v.value })) continue;
    if (!t || !("newField" in t)) continue;
    const code = newCodes.get(fold(t.newField.name));
    if (!code) continue;
    // The column's cells of the whole file come with the last batch: the spelling is read from them, never folded.
    const raw = writtenSpelling(key.split("|").slice(1).join("|"), [
      ...(newFieldCells.get(key) ?? []),
      v.raw,
    ]);
    if (raw === null) continue;
    const more = await learnFromImport(
      run,
      { ...none, aliases: [{ field: code, raw: raw.trim(), value: v.value }] },
      [],
    );
    learned.aliasIds.push(...more.aliasIds);
    if (more.aliasIds.length) items.CompanyValueAlias.push(`«${raw.trim()}»`);
  }
  // Row NT-C2: the other spellings of each option of a choice field created here, so the next file of the same sheet
  // reads them without asking. One per folded spelling; a spelling that folds to its option needs none.
  const spellingsDone = new Set<string>();
  for (const [cellKey, raw] of Object.entries(input.allNewFieldCells ?? {})) {
    const col = Number(cellKey.split(":")[1]);
    const t = marked.columns[col]?.target;
    if (!t || !("newField" in t) || t.newField.kind !== "single_select") continue;
    const code = newCodes.get(fold(t.newField.name));
    const option = t.newField.options.find((o) => groupKey(o) === groupKey(raw));
    const once = `${col}|${fold(raw)}`;
    if (!code || !option || fold(option) === fold(raw) || spellingsDone.has(once)) continue;
    if (!isLearnable({ value: option })) continue;
    spellingsDone.add(once);
    // Every cell of the column with this spelling must pass the rule, not the first one met (S4-r2 t3, as S4-r1 t4).
    const written = writtenSpelling(fold(raw), newFieldCells.get(once) ?? [raw]);
    if (written === null) continue;
    const more = await learnFromImport(
      run,
      { ...none, aliases: [{ field: code, raw: written.trim(), value: option }] },
      [],
    );
    learned.aliasIds.push(...more.aliasIds);
    if (more.aliasIds.length) items.CompanyValueAlias.push(`«${written.trim()}»`);
  }
  // Values of the custom fields created here, written onto this import's listings without a new version. The layer is
  // read once: the loop writes listings only, and one read per cell made a file of a few thousand cells take minutes
  // (row NT-B, E7 on the real-shaped file).
  // The values are written in one statement, each listing's new fields merged at once: one update a cell made the last
  // batch of a 1,515-row file with five new fields thousands of round trips long.
  const cellLayer = await importLayer(run);
  const newValues = new Map<string, Record<string, unknown>>();
  // A cell the preview read whole because its row's note has no home is read whole here too, by the same key (S4-r2 t1).
  // The rule reads the layer the preview read (`file.layer`, as writeFileNotes does): the layer read after this import
  // made its fields already holds the file's note column as a field, so the note would lose its column and the file's
  // own note, and a cell the preview kept whole would split here (nap-tep-co-khong-giu-chu, E3 on a new yes-or-no field).
  const { whole } = fileNoteRulesOf(file.columns, input.allNewFieldCells ?? {}, {
    layer: file.layer,
    today: today(),
  });
  for (const [cellKey, raw] of Object.entries(input.allNewFieldCells ?? {})) {
    const [row, col] = cellKey.split(":").map(Number);
    const t = marked.columns[col!]?.target;
    if (!t || !("newField" in t)) continue;
    const code = newCodes.get(fold(t.newField.name));
    // The preview checked the field with the company layer's rule; a refusal here fails the batch, never drops the
    // column's values in silence (S4-r1 t11).
    if (!code) throw new Error("import: custom field refused");
    // The person's choice for this spelling counts as it did in the preview, remembered or not (VP11 S4-r1). The cell
    // is read with the whole file's facts at its own row, and a split cell by the text its column read (row NT-C3).
    const column = file.columns.find((x) => x.index === col) ?? marked.columns[col!]!;
    const read = { layer: cellLayer, today: today(), facts: column.facts, row: row! };
    const kept = whole.has(cellKey);
    const key = kept ? valueKey(column.index, raw) : readKeyOf(column, raw, row!, read);
    // Two plain calls, not one picked call: the guard of G-2811-65 (tests/nhap-excel-noi-ghi.test.ts) counts each
    // markValue call and reads its choice.
    const m: CellMark = !kept
      ? markValue(t as Target, raw, {
          ...read,
          choice: input.choices.values[key],
        })
      : markWhole(t as Target, raw, { ...read, choice: input.choices.values[key] });
    // A formula's error is no value: the preview left the cell empty, and the import's record keeps the words.
    if (m.value === null || isFormulaError(raw)) continue;
    const out = fieldOut(row!, column.header, raw, m.value);
    if (out === undefined) continue;
    const id = listingIdOf(runId, row!);
    newValues.set(id, { ...newValues.get(id), [code]: out });
  }
  writeFileNotes(runId, input, file, { newCodes, newValues });
  if (newValues.size)
    await c.query(
      `update listings l set custom_fields = l.custom_fields || v.fields
         from unnest($1::uuid[], $2::jsonb[]) as v (id, fields)
        where l.id = v.id and l.import_run_id::text = $3`,
      [[...newValues.keys()], [...newValues.values()].map((x) => JSON.stringify(x)), runId],
    );
  for (const [code, choice] of Object.entries(input.choices.units))
    if ("unitKey" in choice && choice.remember) {
      const raw =
        composedRows(marked.columns, input.rows)
          .map((r) => r[unitAt(marked)] ?? "")
          .find((x) => fold(x) === code) ?? code;
      const id = await addCompanyUnitCode(c, raw, choice.unitKey);
      if (id) {
        learned.unitCodeIds.push(id);
        items.CompanyCatalogAlias.push(raw);
      }
    }
  // A question left open («có phải Giá không?») takes no answer with it: the kept and the dropped are remembered.
  const columns: TemplateTarget[] = marked.columns.map((col) => {
    const t = col.target;
    if (!t || isUnanswered(col)) return { skip: true, auto: true };
    if ("skip" in t) return { skip: true };
    if ("custom" in t) return { custom: t.custom };
    if ("newField" in t) return { custom: newCodes.get(fold(t.newField.name)) ?? "" };
    return { standard: TEMPLATE_FIELD[t.standard] };
  });
  const isKeepable = columns.length <= TEMPLATE_COLUMNS;
  if (isKeepable && columns.every((x) => !("custom" in x) || x.custom !== "")) {
    const run0 = (await c.query(`select file_name from import_runs where id::text = $1`, [runId]))
      .rows[0] as { file_name: string };
    const t = await learnFromImport(
      run,
      {
        template: { name: run0.file_name.slice(0, 60), headers: input.headers, columns },
        labels: [],
        fields: [],
        aliases: [],
        pendingUnits: [],
      },
      [],
    ).catch(unlessTooLong);
    if (t?.templateId) {
      learned.templateId = t.templateId;
      if (t.replacedTemplateId) learned.replacedTemplateId = t.replacedTemplateId;
      items.ImportTemplate.push(run0.file_name);
    }
  }
  // A unit matched as the import wrote it waits no more, so it is not named; `learned` keeps it, for an undo.
  const waiting = await c.query(
    `select id::text from company_pending_units
      where id = any($1::uuid[]) and unit_key is null and retired_at is null`,
    [learned.pendingUnits.map((p) => p.id)],
  );
  const waits = new Set((waiting.rows as { id: string }[]).map((r) => r.id));
  items.PendingUnit.push(
    ...learned.pendingUnits.filter((p) => waits.has(p.id)).map((p) => p.rawCode),
  );
  return (Object.keys(items) as LearnedConcept[]).flatMap((concept) =>
    items[concept].map((name) => ({ concept, name })),
  );
}

/**
 * Row NT-C3, Task 5: the notes of the whole file at the last batch, when they go to the file's own note column, which
 * the import makes into a field now. Read again from the cells the last batch carries by the rule each batch read, and
 * put after the column's own text among the new fields' values, which one statement writes.
 */
function writeFileNotes(
  runId: string,
  input: { allNewFieldCells?: Record<string, string> },
  file: { columns: readonly ColumnMatch[]; home: NoteHome; layer: LayerView },
  out: { newCodes: Map<string, string>; newValues: Map<string, Record<string, unknown>> },
): void {
  if (file.home.kind !== "column") return;
  const at = file.home.column;
  const notes = fileNotesOf(file.columns, input.allNewFieldCells ?? {}, {
    layer: file.layer,
    today: today(),
  });
  const ids = new Map(
    [...notes].flatMap(([row, note]) => {
      const out = noteOut(row, note);
      return out === undefined ? [] : [[listingIdOf(runId, row), out] as const];
    }),
  );
  if (ids.size === 0) return;
  const t = file.columns.find((x) => x.index === at)?.target;
  const code = t && "newField" in t ? out.newCodes.get(fold(t.newField.name)) : undefined;
  // The preview promised the notes: a field the company layer refused fails the batch, never drops them in silence.
  if (!code) throw new Error("import: note field refused");
  // A row the import did not create has no listing: the one update below matches only the listings of this import.
  for (const [id, note] of ids) {
    const values = out.newValues.get(id) ?? {};
    const written = values[code];
    out.newValues.set(id, {
      ...values,
      [code]: withFileNote(typeof written === "string" ? written : "", note),
    });
  }
}

function conceptOf(target: StandardTarget): string {
  const map: Partial<Record<StandardTarget, string>> = {
    unitCode: "Unit",
    "Unit.buildingName": "Building",
    "Listing.standardStatus": "StandardStatus",
    "Listing.listPrice": "ListPrice",
    "Unit.livingArea": "LivingArea",
    "Unit.bedroomsTotal": "BedroomsTotal",
    "Listing.lastConfirmedAt": "LastConfirmedAt",
  };
  return map[target] ?? "";
}

export type UndoResult =
  | { ok: true; removed: string[]; kept: string[]; keptCodes: string[]; retired: number }
  | { ok: false; problem: "not-found" | "already-undone" };

/**
 * The company's list agents a team lead may import for (Hỏi-7; owner's choice of 2026-11-17, migration 016): ids and
 * names only, through app.import_list_agents(), which answers nothing to a role without company-wide importListings.
 */
export async function listAgents(c: Queryable): Promise<{ userId: string; name: string }[]> {
  const { rows } = await c.query(
    `select user_id::text as "userId", name from app.import_list_agents() order by name, user_id`,
  );
  return rows as { userId: string; name: string }[];
}

/**
 * The template that stands once an import that replaced `id` is undone: `id` itself, or, where the import that taught it
 * was undone as well, the one before it, and so on; null when no import still standing taught one.
 */
async function templateBefore(c: Queryable, id: string): Promise<string | null> {
  const { rows } = await c.query(
    `with recursive back as (
       select $1::text as id
       union
       select r.learned ->> 'replacedTemplateId' from back b
         join import_runs r on r.learned ->> 'templateId' = b.id and r.status = 'undone')
     select b.id from back b
      where b.id is not null and not exists (
        select from import_runs r where r.learned ->> 'templateId' = b.id and r.status = 'undone')`,
    [id],
  );
  return (rows[0] as { id: string } | undefined)?.id ?? null;
}

/** Undo a whole import: its untouched listings, what it taught, the pending units no listing sits on any more. */
export async function undoImport(c: Queryable, runId: string, by: string): Promise<UndoResult> {
  const run = await lockRun(c, runId);
  if (!run) return { ok: false, problem: "not-found" };
  if (run.status === "undone") return { ok: false, problem: "already-undone" };
  // Before the listings and the units it takes back, the order an import writes them in (match-hold.ts).
  await holdMatches(c as never, "import");
  const runAs = savepointRun(c);
  const { removed, kept, keptCodes } = await removeImportListings(c, runId);
  const l = run.learned;
  const { replacedTemplateId, ...taught } = l;
  const before = replacedTemplateId && (await templateBefore(c, replacedTemplateId));
  await retireLearned(runAs, before ? { ...taught, replacedTemplateId: before } : taught);
  for (const id of l.unitCodeIds ?? []) await retireCompanyUnitCode(c, id);
  let retired =
    l.labelIds.length +
    l.fieldCodes.length +
    l.aliasIds.length +
    (l.templateId ? 1 : 0) +
    (l.unitCodeIds?.length ?? 0);
  // One statement for every pending unit the import learned (row NT-K2, AC-7): one query per unit made an undo of 1,600
  // units take minutes. Only an id spelled as Postgres writes a uuid (`id::text`) ever matched by text; any other is left
  // out, so it still matches nothing and never fails the cast.
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  const pendingIds = [...new Set(l.pendingUnits.map((p) => p.id))].filter((id) => uuid.test(id));
  // With them, the units an import undone before had made and left because listings of this one stood on them.
  const r = await c.query(
    `update company_pending_units p set retired_at = now()
      where (p.id = any($1::uuid[])
             or p.id::text in (select u ->> 'id' from import_runs r
                                cross join lateral jsonb_array_elements(r.learned -> 'pendingUnits') u
                                where r.status = 'undone'))
        and p.retired_at is null
        and (p.unit_key is null or p.project_source in ('File', 'Supplemented'))
        and not exists (select from listing_pending_units x where x.pending_unit_id = p.id)`,
    [pendingIds],
  );
  retired += r.rowCount ?? 0;
  await forgetPlaces(c, runAs, run);
  await matchLeft(c, runId);
  await c.query(
    `update import_runs set status = 'undone', undone_at = now(), undone_by = $2 where id::text = $1`,
    [runId, by],
  );
  return { ok: true, removed, kept, keptCodes, retired };
}

interface SaidOfUnits {
  run: string;
  undone: boolean;
  said: Omit<SaidPlace, "units">;
  units: string[];
}

/**
 * Where the units of an undone import stand without it: in the place the first of the other imports, not undone, says;
 * nowhere when none does. What was said before a unit last lost its project counts no more, the undone import's included.
 * `keys` are the projects the unit may be in for this to hold: a person may have moved it since.
 */
export function placesAfter(undone: string, all: readonly SaidOfUnits[]): SettledPlace[] {
  const byUnit = new Map<string, SaidOfUnits[]>();
  for (const s of all)
    for (const unit of s.units) {
      const met = byUnit.get(unit);
      if (met) met.push(s);
      else byUnit.set(unit, [s]);
    }
  return [...byUnit].flatMap(([unit, said]) => {
    const inOrder = said.toSorted((a, b) => a.said.at - b.said.at);
    const holding = inOrder.slice(
      Math.max(
        0,
        inOrder.findLastIndex((s) => s.said.gave),
      ),
    );
    // An import of a version that kept no word of its own gave the project: nobody can tell what stands without this one.
    if (!holding[0]!.said.gave || !holding.some((s) => s.run === undone)) return [];
    const next = holding.find((s) => s.run !== undone && !s.undone);
    const keys = holding
      .flatMap((s) => [
        s.said.key,
        projectKeyOf(s.said.place.project),
        ownProjectOf(s.said.place.project),
      ])
      .filter((key) => key !== null);
    const had = holding.find((s) => !s.undone)?.said.place.complex?.name;
    return [{ unit, keys: [...new Set(keys)], had, place: next?.said.place ?? null }];
  });
}

/**
 * Row NT-D: after an undo every unit stands as if the import had never run, with the other imports and what people did
 * kept, whatever listings still stand on it (owner, 2026-12-22). A work area stays only as the imports not undone say it.
 */
async function forgetPlaces(c: Queryable, runAs: RunAs, run: RunRow): Promise<void> {
  const { places = [], workAreas } = run.learned;
  const units = places.flatMap((p) => p.units);
  if (units.length > 0) {
    // What every import said of these units, the undone ones too, read once for all of them.
    const { rows } = await c.query(
      `select r.id::text as run, r.status = 'undone' as undone, s.value - 'units' as said,
              array(select u from jsonb_array_elements_text(s.value -> 'units') u where u = any($1::text[])) as units
         from import_runs r cross join lateral jsonb_array_elements(r.learned -> 'places') s
        where r.learned ? 'places'`,
      [units],
    );
    const settled = placesAfter(run.id, rows as SaidOfUnits[]);
    // What another import said of a project of the company leads where that project leads now (row DT-11).
    const led = await followLinks(
      c as never,
      settled.flatMap((s) => (s.place && ownProjectOf(s.place.project)) ?? []),
    );
    await settleUnitPlaces(
      c as never,
      settled.map((s) => {
        const now = s.place && led.get(ownProjectOf(s.place.project) ?? "");
        return s.place && now ? { ...s, place: { ...s.place, project: now.project } } : s;
      }),
      () => stillToCome(c, { id: run.id }),
    );
  }
  // An import left half way never remembered anything, so there is nothing of it to forget.
  const areas = run.status === "done" ? (workAreas as WorkArea[] | undefined) : undefined;
  if (!areas?.length) return;
  await forgetWorkAreas(runAs, areas, async () => {
    const { rows } = await c.query(
      `select a as area from import_runs r, jsonb_array_elements(r.learned -> 'workAreas') a
        where r.status = 'done' and r.id::text <> $1 and r.learned ? 'workAreas'`,
      [run.id],
    );
    return (rows as { area: WorkArea }[]).map((r) => r.area);
  });
}

export interface RecentImport {
  id: string;
  fileName: string;
  status: string;
  createdCount: number;
  keptCount: number;
  createdAt: string;
}

/** The last ten imports; the moment goes out in ISO form, which every browser reads, never as Postgres writes it. */
export async function recentImports(c: Queryable): Promise<RecentImport[]> {
  const { rows } = await c.query(
    `select id::text, file_name, status, created_count, jsonb_array_length(kept) as kept_count,
            to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') as created_at
       from import_runs order by created_at desc limit 10`,
  );
  return (
    rows as {
      id: string;
      file_name: string;
      status: string;
      created_count: number;
      kept_count: number;
      created_at: string;
    }[]
  ).map((r) => ({
    id: r.id,
    fileName: r.file_name,
    status: r.status,
    createdCount: r.created_count,
    keptCount: r.kept_count,
    createdAt: r.created_at,
  }));
}
