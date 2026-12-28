// The company layer on the server (row 7e, lop-rieng-cua-san; decision 0029): read, add, change and retire a company's
// labels, custom fields, value spellings, pending units and import templates; look a unit code up through four
// sources; match pending units with the catalog. Every statement runs through the identity module's door, withCompany,
// under the API role: migration 010's row rules keep each company to its own rows and the permission table to its
// actions. Nothing is deleted — retiring sets retired_at. The shared catalog is only read.
import { FIELD_DISPLAY } from "@/generated/display";
import { foldCode, NEAR_LIMIT, nearCodes, resolveUnitCode, tidyCode } from "@/modules/catalog";
import type { DbClient } from "@/modules/identity/server";

import {
  LABELABLE_CONCEPTS,
  type CompanyLayer,
  type LayerAlias,
  type LayerField,
  type LayerLabel,
  type LayerPart,
  type LayerProblem,
  type LayerTemplate,
  type TemplateTarget,
} from "./layer-types";
import {
  type FoundUnit,
  heldBack,
  holdMatches,
  pressAgain,
  tryHoldMatches,
  type Hold,
  type Waits,
} from "./match-hold";
import {
  readPendingProjects,
  resolveProject,
  type ProjectChoice,
  type ProjectRefused,
  type ResolvedProject,
} from "./projects";
import {
  NAME_LIMIT,
  PENDING_CODE_LIMIT,
  checkFieldDraft,
  fold,
  templateSignature,
  valueSetOf,
  type FieldDraft,
  type FieldKind,
} from "./rules";
import { complexNameOf } from "./work-area";

/** Runs `fn` in one transaction as the person of the opened door. */
export type RunAs = <T>(fn: (client: DbClient) => Promise<T>) => Promise<T>;

export { LABELABLE_CONCEPTS, LAYER_PARTS } from "./layer-types";
export type {
  CompanyLayer,
  LabelableConcept,
  LayerAlias,
  LayerField,
  LayerLabel,
  LayerPart,
  LayerPendingUnit,
  LayerProblem,
  LayerPendingProject,
  LayerTemplate,
  TemplateTarget,
} from "./layer-types";

export type Write = { ok: true; id: string } | { ok: false; problem: LayerProblem };

const fail = (problem: LayerProblem): Write => ({ ok: false, problem });
const pgCode = (err: unknown) => (err as { code?: string }).code;
const pgMessage = (err: unknown) => String((err as { message?: string }).message ?? "");

/** Turns a database refusal into the layer's own problem; anything else is thrown again. */
function refusal(err: unknown): Write {
  if (pgCode(err) === "23505") return fail("taken");
  if (pgCode(err) === "23503") return fail("target-unknown");
  if (pgMessage(err).includes("company_fields_limit")) return fail("field-limit");
  if (pgMessage(err).includes("company_fields_kind")) return fail("kind-fixed");
  if (pgMessage(err).includes("company_fields_options")) return fail("options-count");
  throw err;
}

// ---- read ----------------------------------------------------------------------------------------------------------

/** Everything the company keeps in use, fields by position. */
export async function readLayer(run: RunAs): Promise<CompanyLayer> {
  return run(async (c) => {
    const live = "retired_at is null";
    const labels = await c.query(
      `select id::text, concept, label from company_labels where ${live} order by concept`,
    );
    const fields = await c.query(
      `select code, name, kind, options, position from company_fields where ${live} order by position, code`,
    );
    const aliases = await c.query(
      `select id::text, field, raw, value from company_value_aliases where ${live} order by field, raw_fold`,
    );
    const pending = await c.query(
      `select p.id::text, p.raw_code, p.unit_key, p.matched_at::text, p.subdivision_key,
              p.pending_subdivision_id::text, coalesce(n.name, s.name) as subdivision_name
         from company_pending_units p
         left join catalog_nodes n on n.slug = p.subdivision_key and n.node_type = 'project'
         left join company_pending_subdivisions s on s.id = p.pending_subdivision_id
        where p.${live}
        order by p.created_at, p.id`,
    );
    const templates = await c.query(
      `select id::text, name, signature, columns from company_import_templates where ${live} order by name, id`,
    );
    return {
      labels: labels.rows as LayerLabel[],
      fields: (fields.rows as LayerField[]).map((f) => ({ ...f, options: f.options ?? [] })),
      aliases: aliases.rows as LayerAlias[],
      pendingUnits: (
        pending.rows as {
          id: string;
          raw_code: string;
          unit_key: string | null;
          matched_at: string | null;
          subdivision_key: string | null;
          pending_subdivision_id: string | null;
          subdivision_name: string | null;
        }[]
      ).map((r) => ({
        id: r.id,
        rawCode: r.raw_code,
        unitKey: r.unit_key,
        matchedAt: r.matched_at,
        subdivisionKey: r.subdivision_key,
        pendingSubdivisionId: r.pending_subdivision_id,
        subdivisionName: r.subdivision_name,
      })),
      templates: templates.rows as LayerTemplate[],
      pendingProjects: await readPendingProjects(c),
    };
  });
}

// ---- retire (every part) -------------------------------------------------------------------------------------------

const RETIRE: Record<LayerPart, string> = {
  labels: "update company_labels set retired_at = now() where id::text = $1 and retired_at is null",
  fields: "update company_fields set retired_at = now() where code = $1 and retired_at is null",
  aliases:
    "update company_value_aliases set retired_at = now() where id::text = $1 and retired_at is null",
  "pending-units":
    "update company_pending_units set retired_at = now() where id::text = $1 and retired_at is null",
  templates:
    "update company_import_templates set retired_at = now() where id::text = $1 and retired_at is null",
};

/** Stops using one row; nothing is deleted. A row of another company, or already retired, is not found. */
export async function retireItem(run: RunAs, part: LayerPart, id: string): Promise<Write> {
  return run(async (c) => {
    const r = await c.query(RETIRE[part], [id]);
    return r.rowCount === 1 ? { ok: true, id } : fail("not-found");
  });
}

// ---- labels --------------------------------------------------------------------------------------------------------

function labelProblem(label: string): LayerProblem | null {
  const t = label.trim();
  if (!t) return "label-empty";
  return t.length > NAME_LIMIT ? "label-too-long" : null;
}

export async function addLabel(
  run: RunAs,
  input: { concept: string; label: string },
): Promise<Write> {
  if (!(LABELABLE_CONCEPTS as readonly string[]).includes(input.concept))
    return fail("concept-unknown");
  const problem = labelProblem(input.label);
  if (problem) return fail(problem);
  return run(async (c) => {
    try {
      const { rows } = await c.query(
        `insert into company_labels (company_id, concept, label) values (app.current_company_id(), $1, $2)
         returning id::text`,
        [input.concept, input.label.trim()],
      );
      return { ok: true, id: (rows[0] as { id: string }).id };
    } catch (err) {
      return refusal(err);
    }
  });
}

export async function editLabel(run: RunAs, id: string, input: { label: string }): Promise<Write> {
  const problem = labelProblem(input.label);
  if (problem) return fail(problem);
  return run(async (c) => {
    const r = await c.query(
      "update company_labels set label = $2 where id::text = $1 and retired_at is null",
      [id, input.label.trim()],
    );
    return r.rowCount === 1 ? { ok: true, id } : fail("not-found");
  });
}

// ---- custom fields -------------------------------------------------------------------------------------------------

/** The names a field must not take: the company's labels in use and the inventory's standard headers. */
async function nameContext(c: DbClient, standardHeaders: readonly string[]) {
  const fields = await c.query(
    "select code, name from company_fields where retired_at is null order by position",
  );
  const labels = await c.query("select label from company_labels where retired_at is null");
  return {
    liveFields: fields.rows as { code: string; name: string }[],
    labels: (labels.rows as { label: string }[]).map((r) => r.label),
    standardHeaders,
  };
}

/** A code made from the name, never one the company used before (retired codes are not reused). */
async function freshCode(c: DbClient, name: string): Promise<string> {
  let base = fold(name)
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!/^[a-z]/.test(base)) base = `f_${base}`;
  base = base.slice(0, 28);
  const { rows } = await c.query("select code from company_fields where code like $1", [
    `${base}%`,
  ]);
  const used = new Set((rows as { code: string }[]).map((r) => r.code));
  if (!used.has(base)) return base;
  for (let i = 2; ; i += 1) if (!used.has(`${base}_${i}`)) return `${base}_${i}`;
}

export async function addField(
  run: RunAs,
  draft: FieldDraft,
  standardHeaders: readonly string[],
): Promise<Write> {
  return run(async (c) => {
    const problems = checkFieldDraft(draft, await nameContext(c, standardHeaders));
    if (problems.length) return fail(problems[0]!);
    const code = await freshCode(c, draft.name);
    try {
      await c.query(
        `insert into company_fields (company_id, code, name, kind, options, position)
         values (app.current_company_id(), $1, $2, $3, $4::jsonb,
                 (select coalesce(max(position), 0) + 1 from company_fields))`,
        [
          code,
          draft.name.trim(),
          draft.kind,
          JSON.stringify(draft.kind === "single_select" ? draft.options : []),
        ],
      );
      return { ok: true, id: code };
    } catch (err) {
      return refusal(err);
    }
  });
}

/** A new list of options made from one that is no longer the field's: the field as it is now, for the screen to show. */
export type OptionsChanged = {
  ok: false;
  problem: "options-changed";
  field: { name: string; options: string[] };
};

const sameList = (a: readonly string[], b: readonly string[] | undefined): boolean =>
  b !== undefined && a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * Changes a field's name or options; its kind never changes. What is left out stays as it is. New options say which list
 * they were made from (`seenOptions`): when the field has another one by now, nothing is written, the name neither. The
 * row is locked as it is read, so of two saves at once the second reads what the first one wrote.
 */
export async function editField(
  run: RunAs,
  code: string,
  input: {
    name?: string;
    options?: readonly string[];
    seenOptions?: readonly string[];
    kind?: FieldKind;
  },
  standardHeaders: readonly string[],
): Promise<Write | OptionsChanged> {
  return run(async (c) => {
    const { rows } = await c.query(
      "select name, kind, options from company_fields where code = $1 and retired_at is null for update",
      [code],
    );
    const current = rows[0] as { name: string; kind: FieldKind; options: string[] } | undefined;
    if (!current) return fail("not-found");
    if (input.kind !== undefined && input.kind !== current.kind) return fail("kind-fixed");
    const now = current.options ?? [];
    if (input.options && !sameList(now, input.options) && !sameList(now, input.seenOptions)) {
      return { ok: false, problem: "options-changed", field: { name: current.name, options: now } };
    }
    const draft: FieldDraft = {
      name: input.name ?? current.name,
      kind: current.kind,
      options: input.options ?? current.options,
    };
    const problems = checkFieldDraft(draft, await nameContext(c, standardHeaders), code);
    if (problems.length) return fail(problems[0]!);
    try {
      await c.query("update company_fields set name = $2, options = $3::jsonb where code = $1", [
        code,
        draft.name.trim(),
        JSON.stringify(draft.kind === "single_select" ? draft.options : []),
      ]);
      return { ok: true, id: code };
    } catch (err) {
      return refusal(err);
    }
  });
}

// ---- value spellings -----------------------------------------------------------------------------------------------

async function liveFieldSets(c: DbClient) {
  const { rows } = await c.query(
    "select code, kind, options from company_fields where retired_at is null",
  );
  return rows as { code: string; kind: FieldKind; options: string[] }[];
}

export async function addAlias(
  run: RunAs,
  input: { field: string; raw: string; value: string },
): Promise<Write> {
  const raw = input.raw.trim();
  if (!raw) return fail("raw-empty");
  if (raw.length > NAME_LIMIT) return fail("raw-too-long");
  return run(async (c) => {
    const set = valueSetOf(input.field, await liveFieldSets(c));
    if (!set) return fail("field-no-set");
    if (!set.includes(input.value)) return fail("value-not-in-set");
    try {
      const { rows } = await c.query(
        `insert into company_value_aliases (company_id, field, raw, raw_fold, value)
         values (app.current_company_id(), $1, $2, $3, $4) returning id::text`,
        [input.field, raw, fold(raw), input.value],
      );
      return { ok: true, id: (rows[0] as { id: string }).id };
    } catch (err) {
      return refusal(err);
    }
  });
}

export async function editAlias(run: RunAs, id: string, input: { value: string }): Promise<Write> {
  return run(async (c) => {
    const { rows } = await c.query(
      "select field from company_value_aliases where id::text = $1 and retired_at is null",
      [id],
    );
    const field = (rows[0] as { field: string } | undefined)?.field;
    if (!field) return fail("not-found");
    const set = valueSetOf(field, await liveFieldSets(c));
    if (!set || !set.includes(input.value)) return fail("value-not-in-set");
    await c.query("update company_value_aliases set value = $2 where id::text = $1", [
      id,
      input.value,
    ]);
    return { ok: true, id };
  });
}

/**
 * The standard value a company's spelling stands for in one field, or null. A spelling whose field was retired, or
 * whose option is gone from the field, no longer resolves.
 */
export async function resolveSpelling(
  run: RunAs,
  field: string,
  raw: string,
): Promise<string | null> {
  return run(async (c) => {
    const set = valueSetOf(field, await liveFieldSets(c));
    if (!set) return null;
    const { rows } = await c.query(
      "select value from company_value_aliases where field = $1 and raw_fold = $2 and retired_at is null",
      [field, fold(raw)],
    );
    const value = (rows[0] as { value: string } | undefined)?.value;
    return value !== undefined && set.includes(value) ? value : null;
  });
}

// ---- pending units -------------------------------------------------------------------------------------------------

/** Where a waiting unit is, and who said each part (row NT-D): a phân khu says nothing without its project. */
export interface UnitPlace {
  project: ResolvedProject;
  projectSource: PlaceSource;
  complex?: { name: string; source: PlaceSource };
}
export type PlaceSource = "Typed" | "File" | "Supplemented";
const PLACE_COLUMNS =
  ", subdivision_key, pending_subdivision_id, project_source, complex_name, complex_source, via_pending_subdivision_id";

/** The project's two keys, one of them null. */
export const projectKeys = (project: ResolvedProject | null): [string | null, string | null] => [
  project && "subdivisionKey" in project ? project.subdivisionKey : null,
  project && "pendingSubdivisionId" in project ? project.pendingSubdivisionId : null,
];

/** The company's project whose link led there, for a unit to remember. */
const viaOf = (project: ResolvedProject | null): string | null =>
  project && "via" in project ? (project.via ?? null) : null;

function placeParams(place: UnitPlace): unknown[] {
  const complex = complexNameOf(place.complex?.name);
  return [
    ...projectKeys(place.project),
    place.projectSource,
    complex,
    complex === null ? null : place.complex!.source,
    viaOf(place.project),
  ];
}

export async function addPendingUnit(
  run: RunAs,
  input: { rawCode: string; buildingText?: string; unitText?: string; place?: UnitPlace },
): Promise<Write> {
  const code = input.rawCode.trim();
  if (!code) return fail("code-empty");
  if (code.length > PENDING_CODE_LIMIT) return fail("code-too-long");
  const place = input.place ? placeParams(input.place) : null;
  return run(async (c) => {
    try {
      const { rows } = await c.query(
        `insert into company_pending_units (company_id, raw_code, building_text, unit_text${place ? PLACE_COLUMNS : ""})
         values (app.current_company_id(), $1, $2, $3${place ? ", $4, $5::uuid, $6, $7, $8, $9::uuid" : ""}) returning id::text`,
        [
          code,
          input.buildingText?.trim() || null,
          input.unitText?.trim() || null,
          ...(place ?? []),
        ],
      );
      return { ok: true, id: (rows[0] as { id: string }).id };
    } catch (err) {
      return refusal(err);
    }
  });
}

export type CodeLookupResult =
  | { source: "company" | "catalog" | "reader"; unitKeys: string[] }
  | { source: "pending"; pendingId: string; unitKey: string | null }
  | null;

/**
 * Looks a typed code up in the company, in order: its own codes → the catalog's original codes → the shared reader →
 * its pending units. A pending unit already matched answers with its catalog unit.
 */
export async function lookupInCompany(run: RunAs, code: string): Promise<CodeLookupResult> {
  return run(async (c) => {
    const found = await resolveUnitCode(c, code);
    if (found.source) return found;
    const { rows } = await c.query(
      `select id::text, unit_key from company_pending_units where ${PENDING_BY_CODE("$1")}`,
      [code],
    );
    return pendingFound(rows[0]);
  });
}

/** What the imports of the company still have rows for (row can-moi-nap-tu-khop). */
export interface StillToCome {
  /** The waiting units those rows make their listing on. */
  waiting: ReadonlySet<string>;
  /** The catalog units they make it on, with those such a waiting unit was matched to since. */
  units: ReadonlySet<string>;
}

/**
 * The company's live pending unit whose code is the typed code, upper case and trimmed: the one rule that finds it. For a
 * long list `pendingByCodes` says the same in its own words, so a change of one is a change of both.
 */
const PENDING_BY_CODE = (code: string, of = "") =>
  `${of}retired_at is null and upper(${of}raw_code) = upper(btrim(${code}))`;

/**
 * The live pending units a list of codes finds by that same rule, and those that take the code of a unit by its id, also
 * of a retired one; `asked` is the code or the id as given. The codes are read first and the units by the whole list,
 * which the database hashes: joined, it compared every pair, ten seconds for 5,000 codes among 10,000 units.
 */
export async function pendingByCodes(
  c: Pick<DbClient, "query">,
  ids: readonly string[],
  codes: readonly string[],
): Promise<{ asked: string; id: string; unit_key: string | null }[]> {
  const { rows: asked } = await c.query(
    `select id::text as asked, upper(btrim(raw_code)) as code from company_pending_units where id = any($1::uuid[])
     union all
     select code, upper(btrim(code)) from unnest($2::text[]) as code`,
    [ids, codes],
  );
  const by = new Map<string, string[]>();
  for (const a of asked as { asked: string; code: string }[])
    by.set(a.code, [...(by.get(a.code) ?? []), a.asked]);
  if (by.size === 0) return [];
  const { rows } = await c.query(
    `select id::text, unit_key, upper(raw_code) as code from company_pending_units
      where retired_at is null and upper(raw_code) = any($1::text[])`,
    [[...by.keys()]],
  );
  return (rows as { id: string; unit_key: string | null; code: string }[]).flatMap((u) =>
    (by.get(u.code) ?? []).map((a) => ({ asked: a, id: u.id, unit_key: u.unit_key })),
  );
}

const pendingFound = (row: unknown): CodeLookupResult => {
  const p = row as { id: string; unit_key: string | null } | undefined;
  return p ? { source: "pending", pendingId: p.id, unitKey: p.unit_key } : null;
};

/**
 * The same lookup for many codes at once, keyed by each code as given. The pending units are read in one query for all
 * the codes: the row level rules of the company layer run once for the codes, not once for each
 * code, and a file of a few thousand codes no longer reads every pending unit of the company a few thousand times.
 * The same read matches what can be matched by now (row NT-G, AC-7 b): a waiting unit that has a project is looked up
 * inside it and answers with its catalog unit. A code that already has an answer is asked for as well and keeps that
 * answer: a unit of a project may wait under the code of an apartment, or under one the company uses for another unit,
 * and a unit in no row has a code of any form (row DT-9). Without the permission the row rules change no row and
 * nothing is refused. A waiting unit with no project stays as it is: only matchPendingUnits matches an apartment.
 * While another pass has the units, a preview answers what would match and writes nothing; opening the import asks again.
 * `awaited` tells what the imports of the company still have rows for, asked only when a waiting unit is looked up. A
 * unit among it is not matched here: before its row is written nothing shows that it takes its catalog unit. No other
 * unit is matched to a catalog unit among it.
 */
export async function lookupManyInCompany(
  run: RunAs,
  codes: readonly string[],
  awaited?: () => Promise<StillToCome>,
): Promise<Map<string, CodeLookupResult>> {
  return run(async (c) => {
    const out = new Map<string, CodeLookupResult>();
    const asked = [...new Set(codes)];
    for (const code of asked) {
      const found = await resolveUnitCode(c, code);
      if (found.source) out.set(code, found);
    }
    if (asked.length) {
      const { rows } = await c.query(
        `select distinct on (w.code) w.code, p.id::text as id, p.raw_code, p.unit_key, p.subdivision_key
           from unnest($1::text[]) as w (code)
           left join company_pending_units p on ${PENDING_BY_CODE("w.code", "p.")}
          order by w.code`,
        [asked],
      );
      const read = rows as ({ code: string } & (WaitingUnit | { id: null }))[];
      const waiting = read.filter(
        (r): r is { code: string } & WaitingUnit =>
          r.id !== null && r.unit_key === null && r.subdivision_key !== null,
      );
      const held = waiting.length === 0 || (await tryHoldMatches(c));
      const toCome = waiting.length > 0 ? await awaited?.() : undefined;
      const { matched } = await matchInCatalog(
        c,
        waiting.filter((w) => !toCome?.waiting.has(w.id)),
        held ? "second-offer" : "peek",
        toCome?.units,
      );
      for (const r of read)
        if (!out.has(r.code))
          out.set(
            r.code,
            r.id === null
              ? null
              : pendingFound({ id: r.id, unit_key: r.unit_key ?? matched.get(r.id) ?? null }),
          );
    }
    return out;
  });
}

/** A code one keystroke from a typed code that found nothing (row 12, AC-11): a catalog unit or a pending unit. */
export type NearCode =
  | { kind: "unit"; unitKey: string; code: string }
  | { kind: "pending"; pendingId: string; code: string };

/** A candidate of the near rule: a code the company sees, the unit or pending unit it names, and where it comes from. */
interface NearCandidate {
  kind: "unit" | "pending";
  id: string;
  code: string;
  src: "own" | "catalog" | "pending";
}

/** The number of single-character edits between two codes as typed (upper case, trimmed), separators included. */
function editDistance(a: string, b: string): number {
  const x = a.trim().toUpperCase();
  const y = b.trim().toUpperCase();
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const row = [i];
    for (let j = 1; j <= y.length; j++)
      row.push(
        Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + (x[i - 1] === y[j - 1] ? 0 : 1)),
      );
    prev = row;
  }
  return prev[y.length]!;
}

/**
 * Row 12b (AC-2): one code per unit or pending unit. A unit the company reaches by its own code and by the catalog's
 * code comes once, under the code closest to what was typed; on a tie, the company's own code before the catalog's.
 */
function onePerUnit(code: string, candidates: readonly NearCandidate[]): NearCandidate[] {
  const groups = new Map<string, NearCandidate[]>();
  for (const c of candidates) {
    const key = `${c.kind}:${c.id}`;
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  const rank = (c: NearCandidate) => [editDistance(c.code, code), c.src === "catalog" ? 1 : 0];
  const kept = [...groups.values()].flatMap((group) => {
    const reach = nearCodes(code, group);
    const best = [...reach].sort((a, b) => {
      const [da, sa] = rank(a);
      const [db, sb] = rank(b);
      return da! - db! || sa! - sb!;
    })[0];
    return best ? [best] : [];
  });
  return kept.sort((a, b) => candidates.indexOf(a) - candidates.indexOf(b)).slice(0, NEAR_LIMIT);
}

/**
 * The codes one keystroke from `code` that this company can see (row 12, IsThisTheUnit): the catalog's original unit
 * codes, the company's own unit codes and its pending units in use, by the catalog's near rule (`nearCodes`), each unit
 * once (onePerUnit), at most five. Only codes whose folded length is within one of the typed code's are read. Another
 * company's codes never come.
 */
export async function nearInCompany(run: RunAs, code: string): Promise<NearCode[]> {
  const want = foldCode(code.trim());
  if (!want) return [];
  return run(async (c) => {
    const { rows } = await c.query(
      `with codes as (
         select 'unit' as kind, object_key as id, split_part(value, '/', 2) as code, 'catalog' as src
           from catalog_aliases
          where kind = 'ma_goc' and retired_at is null and object_key like 'unt\\_%'
         union all
         select 'unit', unit_key, value, 'own' from company_catalog_aliases
          where kind = 'ma' and retired_at is null and unit_key is not null
         union all
         select 'pending', id::text, raw_code, 'pending' from company_pending_units where retired_at is null
       )
       select distinct kind, id, code, src from codes
        where length(regexp_replace(upper(code), '[[:space:]._/-]', '', 'g')) between $1 - 1 and $1 + 1
        order by code, kind, id, src`,
      [want.length],
    );
    return onePerUnit(code, rows as NearCandidate[]).map((r): NearCode =>
      r.kind === "unit"
        ? { kind: "unit", unitKey: r.id, code: r.code }
        : { kind: "pending", pendingId: r.id, code: r.code },
    );
  });
}

/** Which pending units one matching pass looks at: all the waiting ones, or only these ids. */
export interface MatchScope {
  ids?: readonly string[];
}

/** A live pending unit as the matching rule reads it. */
interface WaitingUnit {
  id: string;
  raw_code: string;
  unit_key: string | null;
  subdivision_key: string | null;
}

/**
 * Matches the waiting units whose code the catalog resolves to exactly one unit, inside its project when the unit has
 * one, and returns the catalog unit of each row it changed, by id: a unit with no match, with several, or on a row the
 * row rules do not let change is not there. One write for all of them, naming each row by its key: a write a unit, or
 * one that compares id::text, makes the first preview of a large file wait for minutes. A unit whose project somebody
 * changed since it was read is left out: its catalog unit was looked up in the project it had then. So is a unit held
 * back because its catalog unit is on offer (heldBack, row NT-D): it keeps its project and waits; `held` counts those.
 */
async function matchInCatalog(
  c: DbClient,
  units: readonly Pick<WaitingUnit, "id" | "raw_code" | "subdivision_key">[],
  hold: Hold,
  leaveFree: ReadonlySet<string> = new Set(),
): Promise<Matches> {
  const found = await findInCatalog(c, units);
  return writeMatches(
    c,
    found.filter((p) => !leaveFree.has(p.unitKey)),
    hold,
  );
}

/** The catalog unit of each unit that matched, by id, and how many wait because their catalog unit is on offer. */
interface Matches {
  matched: Map<string, string>;
  held: number;
}

/** A waiting unit, the one catalog unit its code finds and the project it was looked up in. */
interface UnitInCatalog extends FoundUnit {
  project: string | null;
  /** The ways the code is written when one of the company's own codes found the unit: as typed and tidied (row DT-9). */
  ownCodes?: string[];
}

async function findInCatalog(
  c: DbClient,
  units: readonly Pick<WaitingUnit, "id" | "raw_code" | "subdivision_key">[],
): Promise<UnitInCatalog[]> {
  const all: UnitInCatalog[] = [];
  for (const p of units) {
    const found = await resolveUnitCode(
      c,
      p.raw_code,
      p.subdivision_key ? { project: p.subdivision_key } : undefined,
    );
    if (!found.source || found.unitKeys.length !== 1) continue;
    all.push({
      id: p.id,
      unitKey: found.unitKeys[0]!,
      project: p.subdivision_key,
      ...(found.source === "company"
        ? { ownCodes: [p.raw_code.trim().toUpperCase(), tidyCode(p.raw_code)] }
        : {}),
    });
  }
  return all;
}

/**
 * Of units looked up before the company's units were taken, those whose code still finds them: an import undone since
 * then takes the company's codes it had taught with it, and a unit one of those had found goes on waiting.
 */
async function stillFound(
  c: DbClient,
  all: readonly UnitInCatalog[],
): Promise<readonly UnitInCatalog[]> {
  const own = all.flatMap((p) => (p.ownCodes ?? []).map((code) => ({ ...p, code })));
  if (!own.length) return all;
  const { rows } = await c.query(
    `select m.id from unnest($1::text[], $2::text[], $3::text[]) as m (id, code, unit_key)
      where exists (select from company_catalog_aliases a
                     where a.kind = 'ma' and a.retired_at is null and a.unit_key = m.unit_key
                       and upper(btrim(a.value)) = m.code)`,
    [own.map((p) => p.id), own.map((p) => p.code), own.map((p) => p.unitKey)],
  );
  const still = new Set((rows as { id: string }[]).map((r) => r.id));
  return all.filter((p) => !p.ownCodes || still.has(p.id));
}

async function writeMatches(
  c: DbClient,
  all: readonly UnitInCatalog[],
  hold: Hold,
): Promise<Matches> {
  const held = await heldBack(c, all, hold);
  const free = all.filter((p) => !held.has(p.id));
  if (!free.length) return { matched: new Map(), held: held.size };
  if (hold === "peek")
    return { matched: new Map(free.map((p) => [p.id, p.unitKey])), held: held.size };
  const { rows } = await c.query(
    `update company_pending_units p set unit_key = m.unit_key, matched_at = now()
       from unnest($1::uuid[], $2::text[], $3::text[]) as m (id, unit_key, subdivision_key)
      where p.id = m.id and p.unit_key is null and p.retired_at is null
        and p.subdivision_key is not distinct from m.subdivision_key and p.pending_subdivision_id is null
      returning p.id::text as id, p.unit_key`,
    [free.map((p) => p.id), free.map((p) => p.unitKey), free.map((p) => p.project)],
  );
  const matched = new Map(
    (rows as { id: string; unit_key: string }[]).map((r) => [r.id, r.unit_key] as const),
  );
  return { matched, held: held.size };
}

/**
 * Matches waiting pending units whose code the catalog now resolves to exactly one unit; the catalog never changes. A
 * unit with a project is looked up inside that project, so a low-rise code matches there; a unit without one is looked
 * up without a project, so a low-rise code never matches (rule pending-unit-matches-once, row NT-G). A unit of a
 * project the company made is not looked up at all and keeps waiting: the catalog does not have that project, so a
 * unit with its code is another one (row DT-5). A matched unit is never re-pointed. `matched` counts the rows the row rules let change.
 * The codes are looked up before the units are taken, two or three statements each, so nobody waits for that; what
 * changed meanwhile is left out by the write, and a press that has to come again looks nothing up again.
 */
export async function matchPendingUnits(
  run: RunAs,
  only?: MatchScope,
  waits: Waits = "command",
): Promise<{ matched: number; waiting: number }> {
  const { read, found } = await run(async (c) => {
    const read = await waitingUnits(c, only);
    return { read: read.length, found: await findInCatalog(c, lookedUp(read)) };
  });
  const pass = () =>
    run(async (c) => {
      await holdMatches(c, waits);
      const { matched } = await writeMatches(c, await stillFound(c, found), "second-offer");
      return { matched: matched.size, waiting: read - matched.size };
    });
  return waits === "press" ? pressAgain(pass) : pass();
}

type StillWaiting = Omit<WaitingUnit, "unit_key"> & { of_company?: boolean };

/**
 * The live units without a match, in the order they are matched: the one the company had first, then the order of `ids`,
 * then none that means anything. The units of one import batch are written at one moment, and an import gives their `ids`
 * in the order of the rows.
 */
async function waitingUnits(c: DbClient, only: MatchScope | undefined): Promise<StillWaiting[]> {
  const where = ["retired_at is null", "unit_key is null"];
  const args: unknown[] = [];
  let given = "";
  if (only?.ids) {
    args.push([...only.ids]);
    where.push(`id::text = any($${args.length}::text[])`);
    given = ` array_position($${args.length}::text[], id::text),`;
  }
  const { rows } = await c.query(
    `select id::text, raw_code, subdivision_key, pending_subdivision_id is not null as of_company
       from company_pending_units where ${where.join(" and ")} order by created_at,${given} id`,
    args,
  );
  return rows as StillWaiting[];
}

/** The catalog does not have a project the company made, so its units are not looked up. */
const lookedUp = (units: readonly StillWaiting[]) => units.filter((p) => !p.of_company);

/** Waiting units, each with the catalog unit it was kept from. */
export type LeftFree = readonly Pick<UnitInCatalog, "id" | "unitKey">[];

/** What was looked up before the company's units were taken: every unit asked about, and those the catalog has. */
export interface LookedUpBefore {
  asked: ReadonlySet<string>;
  found: readonly UnitInCatalog[];
}

/**
 * The catalog units the waiting units of a project the company made would find in a catalog project, for a link about to
 * move them there (row DT-11). Asked before the units are taken, two or three statements each, so nobody waits for that.
 */
export async function lookUpForLink(
  c: DbClient,
  own: string,
  subdivisionKey: string,
): Promise<LookedUpBefore> {
  const { rows } = await c.query(
    `select id::text, raw_code from company_pending_units
      where pending_subdivision_id = $1::uuid and unit_key is null and retired_at is null`,
    [own],
  );
  const units = (rows as Pick<WaitingUnit, "id" | "raw_code">[]).map(({ id, raw_code }) => ({
    id,
    raw_code,
    subdivision_key: subdivisionKey,
  }));
  return { asked: new Set(units.map((u) => u.id)), found: await findInCatalog(c, units) };
}

/**
 * One pass inside the caller's transaction; `heldBack` counts the units that wait because of an open listing. What was
 * looked up `before` is not looked up again; a unit that came since is. `left` are the units that wait because their
 * catalog unit is one to `leaveFree`, by its key.
 */
export async function matchPendingIn(
  c: DbClient,
  only: MatchScope | undefined,
  hold: Hold,
  before: LookedUpBefore = { asked: new Set(), found: [] },
  leaveFree: ReadonlySet<string> = new Set(),
): Promise<{ matched: number; waiting: number; heldBack: number; left: LeftFree }> {
  const waiting = await waitingUnits(c, only);
  const units = lookedUp(waiting);
  const known = await stillFound(c, before.found);
  const late = await findInCatalog(
    c,
    units.filter((u) => !before.asked.has(u.id)),
  );
  const byId = new Map([...known, ...late].map((u) => [u.id, u]));
  // Oldest first, as every pass writes them: of two spellings of one unit the older one takes it.
  const found = units.flatMap((u) => byId.get(u.id) ?? []);
  const left = found.filter((p) => leaveFree.has(p.unitKey));
  const { matched, held } = await writeMatches(
    c,
    found.filter((p) => !leaveFree.has(p.unitKey)),
    hold,
  );
  return {
    matched: matched.size,
    waiting: waiting.length - matched.size,
    heldBack: held,
    left: left.map(({ id, unitKey }) => ({ id, unitKey })),
  };
}

/**
 * Sets or clears the project of live, unmatched units of the company, then matches them when it is the catalog's. An id
 * already matched, retired or of another company changes nothing. `onlyWithout` leaves out a unit that has a project by
 * the time its row is written, so of two people giving one unit a project at once the second changes nothing. A unit
 * whose project is taken off keeps waiting: its code alone does not say which project it is in.
 * `source` is who says it, a person unless an import does (row NT-D), which an undo gives back. The phân khu stays only while the project does.
 * `hold` is for a pass over many units; one unit saved by hand is matched, and its save refuses a second open listing.
 * `leaveFree` names catalog units nothing is matched to here: an import has a row still to write on each of them.
 * A unit remembers the company's project whose link led it here, until somebody gives it a project again (row DT-11).
 */
export async function setUnitProject(
  c: DbClient,
  ids: readonly string[],
  project: ResolvedProject | null,
  only: {
    onlyWithout?: boolean;
    source?: PlaceSource;
    complex?: UnitPlace["complex"];
    hold?: Hold;
    leaveFree?: ReadonlySet<string>;
    /** Units a row of an open import makes a listing on: while their catalog unit is on offer they wait for that row. */
    promised?: ReadonlySet<string>;
  } = {},
): Promise<{ changed: number; matched: number; waiting: number; left?: LeftFree }> {
  const [catalog, own] = projectKeys(project);
  if ((only.hold ?? "none") !== "none") await holdMatches(c, "import");
  const complex = project ? complexNameOf(only.complex?.name) : null;
  const res = await c.query(
    `update company_pending_units
        set subdivision_key = $2, pending_subdivision_id = $3::uuid, project_source = $4,
            complex_name = case when $5::text is not null then $5::text
                                when subdivision_key is not distinct from $2
                                 and pending_subdivision_id is not distinct from $3::uuid then complex_name end,
            complex_source = case when $5::text is not null then $6::text
                                  when subdivision_key is not distinct from $2
                                   and pending_subdivision_id is not distinct from $3::uuid then complex_source end,
            via_pending_subdivision_id = $7::uuid
      where id::text = any($1::text[]) and unit_key is null and retired_at is null
        ${only.onlyWithout ? "and subdivision_key is null and pending_subdivision_id is null" : ""}`,
    [
      [...ids],
      catalog,
      own,
      project ? (only.source ?? "Typed") : null,
      complex,
      complex === null ? null : only.complex!.source,
      viaOf(project),
    ],
  );
  const changed = res.rowCount ?? 0;
  // `left` is for who asked to leave units free; to any other the answer is the three counts.
  const answer = (matched: number, waiting: number, left: LeftFree) => ({
    changed,
    matched,
    waiting,
    ...(only.leaveFree ? { left } : {}),
  });
  if (catalog) {
    const { promised } = only;
    const match = (some: readonly string[], hold: Hold) =>
      matchPendingIn(c, { ids: some }, hold, undefined, only.leaveFree);
    const rest = await match(
      promised ? ids.filter((id) => !promised.has(id)) : ids,
      only.hold ?? "none",
    );
    const kept = promised ? ids.filter((id) => promised.has(id)) : [];
    if (kept.length === 0) return answer(rest.matched, rest.waiting, rest.left);
    const theirs = await match(kept, "taken");
    return answer(rest.matched + theirs.matched, rest.waiting + theirs.waiting, [
      ...rest.left,
      ...theirs.left,
    ]);
  }
  const left = await c.query(
    "select 1 from company_pending_units where id::text = any($1::text[]) and unit_key is null and retired_at is null",
    [[...ids]],
  );
  return answer(0, left.rowCount ?? 0, []);
}

/**
 * A person says the project a unit has already, one an import had given: it is their word from now on, so undoing that
 * import leaves it (row NT-D). Neither the project, the phân khu nor the match changes, and a matched unit counts too.
 */
export async function keepUnitProject(c: DbClient, id: string): Promise<void> {
  await c.query(
    `update company_pending_units set project_source = 'Typed'
      where id = $1::uuid and retired_at is null and project_source in ('File', 'Supplemented')`,
    [id],
  );
}

/** Where a unit stands once an import is undone, when it is still in one of these projects by key. */
export interface SettledPlace {
  unit: string;
  keys: readonly string[];
  /** The phân khu the imports had said, the undone one among them; another one is a person's. */
  had?: string;
  /** The place another import says, or none. */
  place: UnitPlace | null;
}

/**
 * Puts units where they stand without an undone import (row NT-D). A project only imports say becomes the place given:
 * another import's, looked up in the catalog again, or none, and then the match goes with it. A project a person said
 * stays with its match, and beside it only a phân khu that is still the one the imports had said follows the place given.
 * A unit a link moved to the catalog's project is still in the company's one it came through (row DT-11). A unit the
 * `awaited` rows of other imports make their listing on waits for its row while its catalog unit is on offer.
 */
export async function settleUnitPlaces(
  c: DbClient,
  settled: readonly SettledPlace[],
  awaited?: () => Promise<StillToCome>,
): Promise<void> {
  if (settled.length === 0) return;
  await c.query(
    `update company_pending_units p
        set subdivision_key = case when p.project_source = 'Typed' then p.subdivision_key else s.catalog end,
            pending_subdivision_id = case when p.project_source = 'Typed' then p.pending_subdivision_id else s.own end,
            via_pending_subdivision_id = case when p.project_source = 'Typed' then p.via_pending_subdivision_id else s.via end,
            project_source = case when p.project_source = 'Typed' then 'Typed' else s.source end,
            unit_key = case when p.project_source = 'Typed' or p.subdivision_key = s.catalog then p.unit_key end,
            matched_at = case when p.project_source = 'Typed' or p.subdivision_key = s.catalog then p.matched_at end,
            complex_name = case when p.project_source <> 'Typed' or p.complex_name is not distinct from s.had
                                then s.complex else p.complex_name end,
            complex_source = case when p.project_source <> 'Typed' or p.complex_name is not distinct from s.had
                                  then s.complex_by else p.complex_source end
       from jsonb_to_recordset($1::jsonb)
            s(unit uuid, keys jsonb, had text, catalog text, own uuid, source text, complex text, complex_by text, via uuid)
      where p.id = s.unit and p.retired_at is null and p.project_source is not null
        and (s.keys ? coalesce(p.subdivision_key, p.pending_subdivision_id::text)
             or s.keys ? p.via_pending_subdivision_id::text)`,
    [
      JSON.stringify(
        settled.map(({ unit, keys, had, place }) => {
          const [catalog, own, source, complex, complex_by, via] = place ? placeParams(place) : [];
          const at = { catalog, own, source, complex, complex_by, via };
          return { unit, keys, had: complexNameOf(had), ...at };
        }),
      ),
    ],
  );
  // Looked up in the catalog again only where the project may be another one now; else the match stands as it did.
  const ids = settled.filter((s) => s.place && s.keys.length > 1).map((s) => s.unit);
  const promised = ids.length > 0 ? await awaited?.() : undefined;
  const kept = ids.filter((id) => promised?.waiting.has(id) === true);
  const rest = ids.filter((id) => !kept.includes(id));
  if (rest.length > 0) await matchPendingIn(c, { ids: rest }, "second-offer");
  if (kept.length > 0) await matchPendingIn(c, { ids: kept }, "taken");
}

/**
 * Says which project some pending units belong to, then matches them inside it (row NT-G, AC-6; row DT-5): a project of
 * the catalog, one the company made, or a new name that becomes one here. A refused choice changes no unit, and a new
 * name for units that are all gone by now makes no project. A unit the `awaited` rows of open imports make their listing
 * on gets the project, and while its catalog unit is on offer waits until its row is written (row can-moi-nap-tu-khop).
 */
export async function assignPendingUnitProject(
  run: RunAs,
  input: { ids: readonly string[] } & ProjectChoice,
  awaited?: (c: DbClient) => Promise<StillToCome>,
): Promise<{ assigned: number; matched: number; waiting: number } | ProjectRefused> {
  const press = async (c: DbClient) => {
    const { ids, ...choice } = input;
    // Before the project, which a new name writes: an import takes them in this order too (match-hold.ts).
    await holdMatches(c, "press");
    if ("newSubdivisionName" in choice) {
      const live = await c.query(
        "select 1 from company_pending_units where id::text = any($1::text[]) and unit_key is null and retired_at is null limit 1",
        [[...ids]],
      );
      if (!live.rowCount) return { assigned: 0, matched: 0, waiting: 0 };
    }
    const project = await resolveProject(c, choice);
    if ("problem" in project) return project;
    const { changed, matched, waiting } = await setUnitProject(c, ids, project, {
      hold: "second-offer",
      promised: (await awaited?.(c))?.waiting,
    });
    return { assigned: changed, matched, waiting };
  };
  return pressAgain(() => run(press));
}

// ---- import templates ----------------------------------------------------------------------------------------------

const STANDARD_TARGETS = new Set(
  Object.keys(FIELD_DISPLAY).filter((k) => /^(Listing|Unit)\./.test(k)),
);

export async function saveTemplate(
  run: RunAs,
  input: { name: string; headers: readonly string[]; columns: readonly TemplateTarget[] },
): Promise<Write> {
  const name = input.name.trim();
  if (!name) return fail("label-empty");
  if (name.length > 60) return fail("label-too-long");
  if (input.headers.length === 0 || input.headers.length !== input.columns.length)
    return fail("columns-mismatch");
  return run(async (c) => {
    const live = new Set((await liveFieldSets(c)).map((f) => f.code));
    for (const t of input.columns) {
      const ok =
        ("skip" in t && t.skip === true) ||
        ("standard" in t && STANDARD_TARGETS.has(t.standard)) ||
        ("custom" in t && live.has(t.custom));
      if (!ok) return fail("target-unknown");
    }
    try {
      const { rows } = await c.query(
        `insert into company_import_templates (company_id, name, signature, columns)
         values (app.current_company_id(), $1, $2, $3::jsonb) returning id::text`,
        [name, templateSignature(input.headers), JSON.stringify(input.columns)],
      );
      return { ok: true, id: (rows[0] as { id: string }).id };
    } catch (err) {
      return refusal(err);
    }
  });
}

export async function renameTemplate(
  run: RunAs,
  id: string,
  input: { name: string },
): Promise<Write> {
  const name = input.name.trim();
  if (!name) return fail("label-empty");
  if (name.length > 60) return fail("label-too-long");
  return run(async (c) => {
    const r = await c.query(
      "update company_import_templates set name = $2 where id::text = $1 and retired_at is null",
      [id, name],
    );
    return r.rowCount === 1 ? { ok: true, id } : fail("not-found");
  });
}

/**
 * The template of a sheet of the same shape (same folded names, same order), with the columns whose custom field was
 * retired since, for the import to ask again; null when the company has none.
 */
export async function findTemplate(
  run: RunAs,
  headers: readonly string[],
): Promise<{ template: LayerTemplate; retiredColumns: number[] } | null> {
  return run(async (c) => {
    const { rows } = await c.query(
      `select id::text, name, signature, columns from company_import_templates
        where retired_at is null and signature = $1::text[]`,
      [templateSignature(headers)],
    );
    const template = rows[0] as LayerTemplate | undefined;
    if (!template) return null;
    const live = new Set((await liveFieldSets(c)).map((f) => f.code));
    const retiredColumns = template.columns.flatMap((t, i) =>
      "custom" in t && !live.has(t.custom) ? [i] : [],
    );
    return { template, retiredColumns };
  });
}
