// The projects a pending unit can belong to, on the server (row DT-5, du-an-cho-khop; decision 0091): the search behind
// the project field, and the one step that turns a person's choice into a link. Both read the shared catalog first and the
// company's own projects after it, and both follow project-names.ts, so a name is never read two ways. The catalog is
// only read: projects of another source are loaded into it and show up here by themselves.
import { readCatalogProjectNames } from "@/modules/catalog";
import type { DbClient } from "@/modules/identity/server";

import type { LayerPendingProject } from "./layer-types";
import {
  projectHints,
  projectName,
  projectNameKey,
  projectTells,
  searchProjectNames,
  type CatalogProject,
  type ProjectChoice,
  type ProjectOption,
  type ProjectSearch,
} from "./project-names";
import type { RunAs } from "./store";

export type { ProjectChoice, ProjectOption, ProjectSearch };

/** The project a unit will point to; `via` is the company's own project whose link led to the catalog's (row DT-11). */
export type ResolvedProject =
  { subdivisionKey: string; via?: string } | { pendingSubdivisionId: string };
export type ProjectProblem = "project-unknown" | "project-ambiguous" | "project-name";
export interface ProjectRefused {
  problem: ProjectProblem;
  /** The catalog projects that share the name, when there are several. */
  options?: ProjectOption[];
}

/**
 * Which catalog projects `n` this company may choose (row DT-11). A project that came from VNRE's list and left it is
 * hidden, unless a file of our own has it, or this company has a live unit in it or joined a name of its own to it. The
 * search and the save read this one condition, so a project offered is never refused; the company's tables answer through
 * row level security, so each company gets its own answer.
 */
const OFFERED = `n.node_type = 'project' and (
  n.slug not like 'vnre-%'
  or n.slug in (select s.subdivision_key from catalog_project_sources s where s.source = 'kho' or s.missing_at is null)
  or n.slug in (select u.subdivision_key from company_pending_units u
                 where u.retired_at is null and u.subdivision_key is not null)
  or n.slug in (select o.subdivision_key from company_pending_subdivisions o
                 where o.retired_at is null and o.subdivision_key is not null))`;

interface CatalogRow {
  slug: string;
  name: string;
  ward: string | null;
  builder_name: string | null;
  building_count: number | null;
  source_id: string | null;
}

/** The projects of the shared catalog this company may choose, each with what VNRE says of it. */
async function catalogProjects(c: DbClient): Promise<CatalogProject[]> {
  const { rows } = await c.query(
    `select n.slug, n.name, v.ward, v.builder_name, v.building_count, v.source_id
       from catalog_nodes n
       left join (select distinct on (subdivision_key) *
                    from catalog_project_sources where source = 'vnre'
                   order by subdivision_key, missing_at desc nulls first, source_id) v on v.subdivision_key = n.slug
      where ${OFFERED}
      order by n.slug`,
  );
  return (rows as CatalogRow[]).map((r) => ({
    subdivisionKey: r.slug,
    name: r.name,
    ...(r.ward ? { ward: r.ward } : {}),
    ...(r.builder_name ? { builderName: r.builder_name } : {}),
    ...(r.building_count ? { buildingCount: r.building_count } : {}),
    ...(r.source_id ? { sourceId: r.source_id } : {}),
  }));
}

/** The catalog's projects as rows to choose from; two of one name each say which is which. */
export async function catalogOptions(
  c: DbClient,
): Promise<Extract<ProjectOption, { source: "catalog" }>[]> {
  const all = await catalogProjects(c);
  const hints = projectHints(all);
  return all.map(({ subdivisionKey, name }) => {
    const hint = hints.get(subdivisionKey);
    return { source: "catalog", subdivisionKey, name, ...(hint ? { hint } : {}) };
  });
}

/** True when this company may choose the catalog project under this key. */
export async function isOffered(c: DbClient, subdivisionKey: string): Promise<boolean> {
  const { rowCount } = await c.query(
    `select 1 from catalog_nodes n where n.slug = $1 and ${OFFERED}`,
    [subdivisionKey],
  );
  return Boolean(rowCount);
}

/**
 * Every project the company made and still keeps, by name, with its live units and what it is linked to (row DT-11). A
 * linked catalog project says what tells it from another of its name, without what the two share: the list has less room
 * than the field that chose it.
 */
export async function readPendingProjects(c: DbClient): Promise<LayerPendingProject[]> {
  const { rows } = await c.query(
    `select s.id::text, s.name, s.subdivision_key as key, n.name as linked, count(u.id)::int as units
       from company_pending_subdivisions s
       left join catalog_nodes n on n.slug = s.subdivision_key
       left join company_pending_units u on u.retired_at is null
        and (u.pending_subdivision_id = s.id
             or (u.via_pending_subdivision_id = s.id and u.subdivision_key = s.subdivision_key))
      where s.retired_at is null
      group by s.id, s.name, s.subdivision_key, n.name
      order by s.name, s.id`,
  );
  if (rows.length === 0) return [];
  const catalog = await catalogProjects(c);
  const known = new Set(catalog.map((p) => projectNameKey(p.name)));
  const hintOf = projectTells(catalog);
  return (
    rows as { id: string; name: string; key: string | null; linked: string | null; units: number }[]
  ).map(({ id, name, key, linked, units }) => {
    const hint = key === null ? undefined : hintOf.get(key);
    return {
      id,
      name,
      units,
      ...(key !== null && linked !== null
        ? { linkedTo: { subdivisionKey: key, name: linked, ...(hint ? { hint } : {}) } }
        : {}),
      sameNameInCatalog: known.has(projectNameKey(name)),
    };
  });
}

/** A project the company made that somebody may still mean: a live unit carries it, or its link says where it is. */
export interface CompanyProjectRow {
  id: string;
  name: string;
  subdivision_key: string | null;
  linked_name: string | null;
  unlinked: boolean;
}

export async function readCompanyProjects(c: DbClient): Promise<CompanyProjectRow[]> {
  const { rows } = await c.query(
    `select s.id::text, s.name, s.subdivision_key, n.name as linked_name, s.unlinked_at is not null as unlinked
       from company_pending_subdivisions s
       left join catalog_nodes n on n.slug = s.subdivision_key
      where s.retired_at is null
        and (s.subdivision_key is not null or s.unlinked_at is not null
             or exists (select 1 from company_pending_units u
                         where u.pending_subdivision_id = s.id and u.retired_at is null))
      order by s.name, s.id`,
  );
  return rows as CompanyProjectRow[];
}

/**
 * The projects the company made, as rows to choose from. One that is linked is another name of its catalog project, and
 * says which; it is left out when the two names are one, since the catalog's own row says the same. One whose link was
 * taken back is offered whatever the catalog has. Any other is offered while a live unit carries it and the catalog has
 * no project of its name.
 */
export function companyOptions(
  projects: readonly CompanyProjectRow[],
  inCatalogToo: ReadonlySet<string>,
): ProjectOption[] {
  return projects.flatMap((p): ProjectOption[] => {
    const own = { source: "company" as const, pendingSubdivisionId: p.id, name: p.name };
    const key = projectNameKey(p.name);
    if (p.subdivision_key !== null && p.linked_name !== null)
      return key === projectNameKey(p.linked_name)
        ? []
        : [{ ...own, linkedTo: { subdivisionKey: p.subdivision_key, name: p.linked_name } }];
    return p.unlinked || !inCatalogToo.has(key) ? [own] : [];
  });
}

type CatalogOption = Extract<ProjectOption, { source: "catalog" }>;

/**
 * Where a project the company made leads, for a read of many: the catalog project it is linked to, or the only one of its
 * name. Itself (undefined) once its link was taken back, or while the catalog has two of that name or none. It is the rule
 * of resolveProject, which asks for one project and holds its row.
 */
export function leadsAmong(
  catalog: readonly CatalogOption[],
): (
  own: Pick<CompanyProjectRow, "name" | "subdivision_key" | "unlinked">,
) => CatalogOption | undefined {
  const bySlug = new Map(catalog.map((p) => [p.subdivisionKey, p]));
  const byName = new Map<string, CatalogOption | undefined>();
  for (const p of catalog) {
    const key = projectNameKey(p.name);
    byName.set(key, byName.has(key) ? undefined : p);
  }
  return (own) => {
    if (own.subdivision_key !== null) return bySlug.get(own.subdivision_key);
    return own.unlinked ? undefined : byName.get(projectNameKey(own.name));
  };
}

/** A project the company made, by the name it typed, and the catalog's one it leads to, if any (leadsAmong). */
export interface OwnProjectRead {
  name: string;
  leadsTo?: CatalogOption;
}

/** Every project the company made, by id, for a read that says which project each of its units is in (row DT-6). */
export async function readOwnProjects(
  c: DbClient,
  catalog: readonly CatalogOption[],
): Promise<Map<string, OwnProjectRead>> {
  const { rows } = await c.query(
    `select id::text, name, subdivision_key, unlinked_at is not null as unlinked
       from company_pending_subdivisions`,
  );
  const leads = leadsAmong(catalog);
  return new Map(
    (rows as Pick<CompanyProjectRow, "id" | "name" | "subdivision_key" | "unlinked">[]).map((p) => {
      const leadsTo = leads(p);
      return [p.id, { name: p.name, ...(leadsTo ? { leadsTo } : {}) }];
    }),
  );
}

/** The key of the catalog project this project of the company is joined to, or null. */
export async function linkOf(c: DbClient, id: string): Promise<string | null> {
  const { rows } = await c.query(
    `select subdivision_key as key from company_pending_subdivisions
      where id = $1::uuid and retired_at is null`,
    [id],
  );
  return (rows as { key: string | null }[])[0]?.key ?? null;
}

/** The projects a typed text finds in this company, the catalog's before the company's own. */
export async function searchProjects(run: RunAs, typed: string): Promise<ProjectSearch> {
  return run(async (c) => {
    const catalog = await catalogOptions(c);
    const known = new Set(catalog.map((p) => projectNameKey(p.name)));
    return searchProjectNames(typed, [
      ...catalog,
      ...companyOptions(await readCompanyProjects(c), known),
    ]);
  });
}

/** The name of each of these projects the company made, by id, as the company typed it. */
export async function readCompanyProjectNames(
  c: DbClient,
  ids: readonly string[],
): Promise<Map<string, string>> {
  if (ids.length === 0) return new Map();
  const { rows } = await c.query(
    "select id::text, name from company_pending_subdivisions where id = any($1::uuid[])",
    [[...new Set(ids)]],
  );
  return new Map((rows as { id: string; name: string }[]).map((r) => [r.id, r.name]));
}

/** The catalog's answer for a name: its one project, a refusal with all of them, or null when it has none. */
async function inCatalog(
  c: DbClient,
  key: string,
): Promise<{ subdivisionKey: string } | ProjectRefused | null> {
  const same = (await catalogOptions(c)).filter((p) => projectNameKey(p.name) === key);
  if (same.length > 1) return { problem: "project-ambiguous", options: same };
  const only = same[0];
  return only ? { subdivisionKey: only.subdivisionKey } : null;
}

interface OwnProject {
  id: string;
  name_key: string;
  subdivision_key: string | null;
  unlinked: boolean;
}

/**
 * One live project of the company, by its id or by its name's key. The row is held until the caller's transaction ends:
 * somebody who links it or takes the link back waits, and then moves the unit this transaction writes too.
 */
async function ownProject(
  c: DbClient,
  by: "id" | "name_key",
  value: string,
): Promise<OwnProject | null> {
  const { rows } = await c.query(
    `select id::text, name_key, subdivision_key, unlinked_at is not null as unlinked
       from company_pending_subdivisions
      where ${by === "id" ? "id = $1::uuid" : "name_key = $1"} and retired_at is null for share`,
    [value],
  );
  return (rows[0] as OwnProject | undefined) ?? null;
}

/** Where a person's word about this project leads: through its link, or to itself after a link was taken back. */
function decided(own: OwnProject): ResolvedProject | null {
  if (own.subdivision_key !== null) return { subdivisionKey: own.subdivision_key, via: own.id };
  return own.unlinked ? { pendingSubdivisionId: own.id } : null;
}

/**
 * Where these projects of the company lead at this moment, each with the name it goes by there: the catalog project it is
 * linked to, or itself, `apart` when somebody took its link back. An import asks it for every batch, so its units end in
 * one project whoever links it or takes the link back meanwhile (AC-10). A name the catalog got since decides nothing
 * here. The rows are held as in ownProject.
 */
export async function followLinks(
  c: DbClient,
  ids: readonly string[],
): Promise<Map<string, { project: ResolvedProject; name: string; apart?: true }>> {
  if (ids.length === 0) return new Map();
  const { rows } = await c.query(
    `select id::text, name, subdivision_key, unlinked_at is not null as unlinked from company_pending_subdivisions
      where id = any($1::uuid[]) order by id for share`,
    [[...new Set(ids)]],
  );
  const own = rows as Omit<CompanyProjectRow, "linked_name">[];
  // Read after the rows are held: a link that this waited for has its catalog project by now.
  const names = await readCatalogProjectNames(
    c,
    own.flatMap((p) => p.subdivision_key ?? []),
  );
  return new Map(
    own.map((p) => [
      p.id,
      p.subdivision_key === null
        ? {
            project: { pendingSubdivisionId: p.id },
            name: p.name,
            ...(p.unlinked ? { apart: true as const } : {}),
          }
        : {
            project: { subdivisionKey: p.subdivision_key, via: p.id },
            name: names.get(p.subdivision_key) ?? p.name,
          },
    ]),
  );
}

/**
 * Turns a choice into the project a unit will point to, inside the caller's transaction; a new name is written here, so it
 * is kept only when the whole save is. What the company said of its own project comes first: a link leads to the catalog
 * project, and a link taken back leads to the company's. Otherwise a name the catalog has is the catalog's project, also
 * when the person chose the company's own a moment before the catalog got it; two of that name there are no answer for
 * the company's own, which the field still offers: chosen by its id, it is itself. A name the company has already, unused or
 * made this instant by somebody else, gives back the same project: the unique index decides, not a read before the write.
 */
export async function resolveProject(
  c: DbClient,
  choice: ProjectChoice,
): Promise<ResolvedProject | ProjectRefused> {
  const stands = await standingProject(c, choice);
  if (stands) return stands;
  // Only a new name is left unanswered, and it reads as one.
  const name = projectName((choice as { newSubdivisionName: string }).newSubdivisionName)!;
  const key = projectNameKey(name);
  await c.query(
    `insert into company_pending_subdivisions (company_id, name, name_key)
     values (app.current_company_id(), $1, $2)
     on conflict (company_id, name_key) where retired_at is null do nothing`,
    [name, key],
  );
  const own = (await ownProject(c, "name_key", key))!;
  return decided(own) ?? { pendingSubdivisionId: own.id };
}

/**
 * The project a choice leads to as things stand, by the same rules and with nothing written: null for a name no project
 * has. What a person SAW is asked for this way (row NQ-B): a project that is gone is not made again by asking for it.
 */
export async function standingProject(
  c: DbClient,
  choice: ProjectChoice,
): Promise<ResolvedProject | ProjectRefused | null> {
  if ("subdivisionKey" in choice)
    return (await isOffered(c, choice.subdivisionKey))
      ? { subdivisionKey: choice.subdivisionKey }
      : { problem: "project-unknown" };
  if ("pendingSubdivisionId" in choice) {
    const own = await ownProject(c, "id", choice.pendingSubdivisionId);
    if (!own) return { problem: "project-unknown" };
    const led = decided(own) ?? (await inCatalog(c, own.name_key));
    return led && !("problem" in led) ? led : { pendingSubdivisionId: own.id };
  }
  const name = projectName(choice.newSubdivisionName);
  if (name === null) return { problem: "project-name" };
  const key = projectNameKey(name);
  const had = await ownProject(c, "name_key", key);
  const known = (had && decided(had)) ?? (await inCatalog(c, key));
  return known ?? (had ? { pendingSubdivisionId: had.id } : null);
}
