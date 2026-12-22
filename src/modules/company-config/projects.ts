// The projects a pending unit can belong to, on the server (row DT-5, du-an-cho-khop; decision 0091): the search behind
// the project field, and the one step that turns a person's choice into a link. Both read the shared catalog first and the
// company's own projects after it, and both follow project-names.ts, so a name is never read two ways. The catalog is
// only read: projects of another source are loaded into it and show up here by themselves.
import type { DbClient } from "@/modules/identity/server";

import {
  projectHints,
  projectName,
  projectNameKey,
  searchProjectNames,
  type CatalogProject,
  type ProjectChoice,
  type ProjectOption,
  type ProjectSearch,
} from "./project-names";
import type { RunAs } from "./store";

export type { ProjectChoice, ProjectOption, ProjectSearch };

export type ResolvedProject = { subdivisionKey: string } | { pendingSubdivisionId: string };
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
async function catalogOptions(
  c: DbClient,
): Promise<Extract<ProjectOption, { source: "catalog" }>[]> {
  const all = await catalogProjects(c);
  const hints = projectHints(all);
  return all.map(({ subdivisionKey, name }) => {
    const hint = hints.get(subdivisionKey);
    return { source: "catalog", subdivisionKey, name, ...(hint ? { hint } : {}) };
  });
}

/** The projects the company made that a live pending unit still carries. */
async function companyProjects(c: DbClient): Promise<ProjectOption[]> {
  const { rows } = await c.query(
    `select s.id::text, s.name from company_pending_subdivisions s
      where s.retired_at is null
        and exists (select 1 from company_pending_units u
                     where u.pending_subdivision_id = s.id and u.retired_at is null)
      order by s.name, s.id`,
  );
  return (rows as { id: string; name: string }[]).map((p) => ({
    source: "company",
    pendingSubdivisionId: p.id,
    name: p.name,
  }));
}

/** The projects a typed text finds in this company. One the catalog has by now is offered as the catalog's only. */
export async function searchProjects(run: RunAs, typed: string): Promise<ProjectSearch> {
  return run(async (c) => {
    const catalog = await catalogOptions(c);
    const known = new Set(catalog.map((p) => projectNameKey(p.name)));
    const own = (await companyProjects(c)).filter((p) => !known.has(projectNameKey(p.name)));
    return searchProjectNames(typed, [...catalog, ...own]);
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

/**
 * Turns a choice into the project a unit will point to, inside the caller's transaction; a new name is written here, so it
 * is kept only when the whole save is. A name the catalog has is the catalog's project, also when the person chose the
 * company's own a moment before the catalog got it. A name the company has already, unused or made this instant by
 * somebody else, gives back the same project: the unique index decides, not a read before the write.
 */
export async function resolveProject(
  c: DbClient,
  choice: ProjectChoice,
): Promise<ResolvedProject | ProjectRefused> {
  if ("subdivisionKey" in choice) {
    const { rowCount } = await c.query(
      `select 1 from catalog_nodes n where n.slug = $1 and ${OFFERED}`,
      [choice.subdivisionKey],
    );
    return rowCount ? { subdivisionKey: choice.subdivisionKey } : { problem: "project-unknown" };
  }
  if ("pendingSubdivisionId" in choice) {
    const { rows } = await c.query(
      "select id::text, name_key from company_pending_subdivisions where id = $1 and retired_at is null",
      [choice.pendingSubdivisionId],
    );
    const own = rows[0] as { id: string; name_key: string } | undefined;
    if (!own) return { problem: "project-unknown" };
    return (await inCatalog(c, own.name_key)) ?? { pendingSubdivisionId: own.id };
  }
  const name = projectName(choice.newSubdivisionName);
  if (name === null) return { problem: "project-name" };
  const key = projectNameKey(name);
  const known = await inCatalog(c, key);
  if (known) return known;
  await c.query(
    `insert into company_pending_subdivisions (company_id, name, name_key)
     values (app.current_company_id(), $1, $2)
     on conflict (company_id, name_key) where retired_at is null do nothing`,
    [name, key],
  );
  const { rows } = await c.query(
    "select id::text from company_pending_subdivisions where name_key = $1 and retired_at is null",
    [key],
  );
  return { pendingSubdivisionId: (rows[0] as { id: string }).id };
}
