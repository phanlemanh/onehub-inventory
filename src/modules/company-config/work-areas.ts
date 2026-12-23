// The projects a company usually works in (row NT-D, nap-tep-boi-canh-va-bo-sung; decision 0092): what past imports were
// about, so the next one asks less.
import type {
  CompanyWorkAreaPriceUnit,
  CompanyWorkAreaPropertySubType,
} from "@/generated/ontology";

import { projectNameKey } from "./project-names";
import {
  catalogOptions,
  companyOptions,
  readCompanyProjects,
  type CompanyProjectRow,
} from "./projects";
import { fold } from "./rules";
import { projectKeys, type RunAs } from "./store";
import { complexNameOf } from "./work-area";
import type { ContextNames, WorkArea } from "./work-area";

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
 * The names a file's context is guessed with, for the company of the caller: the catalog's projects it may choose and
 * their phân khu, the projects the company made that a unit or a link still keeps, and its work areas. A company project
 * reads as the catalog's when it is linked to it, or when the catalog has the one project of its name and nobody took a
 * link back; its work area says so by name and keeps the company's own id when a link did it, so what is remembered
 * meanwhile goes back with the link. A work area whose project nobody uses any more is left out.
 */
export async function readContextNames(run: RunAs): Promise<ContextNames> {
  return run(async (c) => {
    const catalog = await catalogOptions(c);
    const complexes = (
      await c.query(
        `select subdivision_slug as "subdivisionKey", name from catalog_nodes
          where node_type = 'complex' and subdivision_slug is not null order by slug`,
      )
    ).rows as { subdivisionKey: string; name: string }[];
    const own = await readCompanyProjects(c);
    const rows = (
      await c.query(
        `select subdivision_key, pending_subdivision_id::text, subdivision_name, complex_name, property_sub_type,
                price_unit, last_used_at
           from company_work_areas order by last_used_at desc, id`,
      )
    ).rows as AreaRow[];
    // Two catalog projects of one name are no answer for the company's own of that name: it stays its own.
    const byName = grouped(catalog, (p) => projectNameKey(p.name));
    const bySlug = new Map(catalog.map((p) => [p.subdivisionKey, p]));
    const leadsTo = (p: CompanyProjectRow) => {
      if (p.subdivision_key !== null) return bySlug.get(p.subdivision_key);
      const same = p.unlinked ? [] : (byName.get(projectNameKey(p.name)) ?? []);
      return same.length === 1 ? same[0] : undefined;
    };
    const live = new Map(own.map((p) => [p.id, p]));
    const read = rows.flatMap((r): { place: string; area: WorkArea }[] => {
      const mine = live.get(r.pending_subdivision_id ?? "");
      const node = mine ? leadsTo(mine) : bySlug.get(r.subdivision_key ?? "");
      if (!node && !mine) return [];
      const byLink = !node || mine?.subdivision_key;
      return [
        {
          place: JSON.stringify([
            node?.subdivisionKey ?? mine!.id,
            r.complex_name ? fold(r.complex_name) : "",
          ]),
          area: {
            project:
              mine && byLink
                ? { pendingSubdivisionId: mine.id }
                : { subdivisionKey: node!.subdivisionKey },
            subdivisionName: node?.name ?? mine!.name,
            ...(r.complex_name ? { complexName: r.complex_name } : {}),
            ...(r.property_sub_type ? { propertySubType: r.property_sub_type } : {}),
            ...(r.price_unit ? { priceUnit: r.price_unit } : {}),
            lastUsedAt: r.last_used_at.toISOString(),
          },
        },
      ];
    });
    // Two areas that lead to one place read as one; both rows stay, for the day the link is taken back.
    const areas = [...grouped(read, (x) => x.place).values()].map((same) =>
      together(same.map((x) => x.area)),
    );
    const single = new Set([...byName].flatMap(([key, same]) => (same.length === 1 ? [key] : [])));
    return {
      projects: [...catalog, ...companyOptions(own, single)],
      links: own.flatMap((p) => {
        const node = leadsTo(p);
        return node ? [{ pendingSubdivisionId: p.id, subdivisionKey: node.subdivisionKey }] : [];
      }),
      complexes,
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
