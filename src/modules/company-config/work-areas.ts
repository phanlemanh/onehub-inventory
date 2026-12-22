// The projects a company usually works in (row NT-D, nap-tep-boi-canh-va-bo-sung; decision 0092): what past imports were
// about, so the next one asks less.
import type {
  CompanyWorkAreaPriceUnit,
  CompanyWorkAreaPropertySubType,
} from "@/generated/ontology";

import { projectNameKey, type ProjectOption } from "./project-names";
import type { ResolvedProject } from "./projects";
import { fold } from "./rules";
import { complexNameOf, projectKeys, type RunAs } from "./store";

/** What finished imports of this company were about: one project, and one phân khu of it when they said one. */
export interface WorkArea {
  project: ResolvedProject;
  subdivisionName: string;
  complexName?: string;
  propertySubType?: CompanyWorkAreaPropertySubType;
  priceUnit?: CompanyWorkAreaPriceUnit;
  /** ISO time of the last import that used it. */
  lastUsedAt: string;
}

/** Every name the guess of a file's context may recognise. */
export interface ContextNames {
  projects: readonly ProjectOption[];
  /** The phân khu of the catalog's projects. */
  complexes: readonly { subdivisionKey: string; name: string }[];
  areas: readonly WorkArea[];
}

/** The items of each key, in their order. */
function grouped<T>(items: readonly T[], key: (item: T) => string): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const item of items) {
    const same = out.get(key(item));
    if (same) same.push(item);
    else out.set(key(item), [item]);
  }
  return out;
}

interface AreaRow {
  subdivision_key: string | null;
  pending_subdivision_id: string | null;
  subdivision_name: string;
  complex_name: string | null;
  property_sub_type: CompanyWorkAreaPropertySubType | null;
  price_unit: CompanyWorkAreaPriceUnit | null;
  last_used_at: Date;
}

/**
 * The names a file's context is guessed with, for the company of the caller: the catalog's projects and their phân khu,
 * the projects the company made that a waiting unit still carries, and its work areas. A company project the catalog has
 * by now is the catalog's; a work area whose project nobody uses any more is left out.
 */
export async function readContextNames(run: RunAs): Promise<ContextNames> {
  return run(async (c) => {
    const nodes = (
      await c.query(
        "select slug, name, node_type, subdivision_slug from catalog_nodes order by node_type, slug",
      )
    ).rows as { slug: string; name: string; node_type: string; subdivision_slug: string | null }[];
    const own = (
      await c.query(
        `select s.id::text, s.name from company_pending_subdivisions s
          where s.retired_at is null
            and exists (select 1 from company_pending_units u
                         where u.pending_subdivision_id = s.id and u.retired_at is null)
          order by s.name, s.id`,
      )
    ).rows as { id: string; name: string }[];
    const rows = (
      await c.query(
        `select subdivision_key, pending_subdivision_id::text, subdivision_name, complex_name, property_sub_type,
                price_unit, last_used_at
           from company_work_areas order by last_used_at desc, id`,
      )
    ).rows as AreaRow[];
    const catalog = nodes.filter((n) => n.node_type === "project");
    // Two catalog projects of one name are no answer for the company's own of that name: it stays its own.
    const byName = grouped(catalog, (n) => projectNameKey(n.name));
    const catalogOf = (name: string) => {
      const same = byName.get(projectNameKey(name)) ?? [];
      return same.length === 1 ? same[0]! : null;
    };
    const live = new Map(own.map((p) => [p.id, p]));
    const slugs = new Map(catalog.map((n) => [n.slug, n]));
    const areas = rows.flatMap((r): WorkArea[] => {
      const mine = r.pending_subdivision_id ? live.get(r.pending_subdivision_id) : undefined;
      const node = mine ? catalogOf(mine.name) : slugs.get(r.subdivision_key ?? "");
      if (!node && !mine) return [];
      return [
        {
          project: node ? { subdivisionKey: node.slug } : { pendingSubdivisionId: mine!.id },
          subdivisionName: node?.name ?? mine!.name,
          ...(r.complex_name ? { complexName: r.complex_name } : {}),
          ...(r.property_sub_type ? { propertySubType: r.property_sub_type } : {}),
          ...(r.price_unit ? { priceUnit: r.price_unit } : {}),
          lastUsedAt: r.last_used_at.toISOString(),
        },
      ];
    });
    return {
      projects: [
        ...catalog.map((n) => ({
          source: "catalog" as const,
          subdivisionKey: n.slug,
          name: n.name,
        })),
        ...own
          .filter((p) => !catalogOf(p.name))
          .map((p) => ({ source: "company" as const, pendingSubdivisionId: p.id, name: p.name })),
      ],
      complexes: nodes.flatMap((n) =>
        n.node_type === "complex" && n.subdivision_slug
          ? [{ subdivisionKey: n.subdivision_slug, name: n.name }]
          : [],
      ),
      areas,
    };
  });
}

/** The place of a work area, as the table's unique index counts it. */
const placeOf = (a: WorkArea) => {
  const [subdivisionKey, pendingSubdivisionId] = projectKeys(a.project);
  const complexName = complexNameOf(a.complexName);
  const complexKey = complexName === null ? "" : fold(complexName);
  return {
    project: (subdivisionKey ?? pendingSubdivisionId)!,
    subdivisionKey,
    pendingSubdivisionId,
    complexName,
    complexKey,
  };
};
const keyOf = (a: WorkArea) => JSON.stringify([placeOf(a).project, placeOf(a).complexKey]);

/** What several imports of one place say together: the newest word on each thing. */
function together(areas: readonly WorkArea[]): WorkArea {
  const [last, ...older] = areas.toSorted((a, b) => b.lastUsedAt.localeCompare(a.lastUsedAt));
  return older.reduce<WorkArea>((said, a) => ({ ...a, ...said }), last!);
}

/** One area for each place, in the order of their keys: two people who finish at once never wait for each other in a ring. */
const inOrder = (areas: readonly WorkArea[]): [string, WorkArea[]][] =>
  [...grouped(areas, keyOf)].toSorted(([a], [b]) => (a < b ? -1 : 1));

/** Remember what a finished import was about: a place met before keeps what this import does not say. */
export async function rememberWorkAreas(run: RunAs, used: readonly WorkArea[]): Promise<void> {
  await run(async (c) => {
    for (const [, same] of inOrder(used)) {
      const a = together(same);
      const at = placeOf(a);
      await c.query(
        `insert into company_work_areas as w (company_id, subdivision_key, pending_subdivision_id, subdivision_name,
           complex_name, complex_key, property_sub_type, price_unit, last_used_at)
         values (app.current_company_id(), $1, $2::uuid, $3, $4, $5, $6, $7, $8::timestamptz)
         on conflict (company_id, coalesce(subdivision_key, pending_subdivision_id::text), complex_key) do update
           set subdivision_name = excluded.subdivision_name,
               property_sub_type = coalesce(excluded.property_sub_type, w.property_sub_type),
               price_unit = coalesce(excluded.price_unit, w.price_unit),
               last_used_at = greatest(excluded.last_used_at, w.last_used_at)`,
        [
          at.subdivisionKey,
          at.pendingSubdivisionId,
          a.subdivisionName,
          at.complexName,
          at.complexKey,
          a.propertySubType ?? null,
          a.priceUnit ?? null,
          a.lastUsedAt,
        ],
      );
    }
  });
}

/**
 * Forget what an undone import was about. `stillUsed` gives what every import not undone said, and is asked only once
 * the rows are held: an import that finishes at the same moment is counted. A place some of them name goes back to their
 * word; a place none of them names is gone.
 */
export async function forgetWorkAreas(
  run: RunAs,
  places: readonly WorkArea[],
  stillUsed: () => Promise<readonly WorkArea[]>,
): Promise<void> {
  await run(async (c) => {
    const undone = inOrder(places);
    const one = `coalesce(subdivision_key, pending_subdivision_id::text) = $1 and complex_key = $2`;
    const params = (a: WorkArea) => [placeOf(a).project, placeOf(a).complexKey];
    for (const [, [a]] of undone)
      await c.query(`select 1 from company_work_areas where ${one} for update`, params(a!));
    const alive = grouped(await stillUsed(), keyOf);
    for (const [key, [a]] of undone) {
      const same = alive.get(key);
      if (!same) {
        await c.query(`delete from company_work_areas where ${one}`, params(a!));
        continue;
      }
      const said = together(same);
      await c.query(
        `update company_work_areas set property_sub_type = $3, price_unit = $4, last_used_at = $5::timestamptz
          where ${one}`,
        [...params(a!), said.propertySubType ?? null, said.priceUnit ?? null, said.lastUsedAt],
      );
    }
  });
}
