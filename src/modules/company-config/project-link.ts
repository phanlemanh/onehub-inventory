// Joining a project the company made to one of the shared catalog, once, and taking that back (row DT-11,
// danh-muc-du-an-vnre; decision 0089). A person decides it; nothing here joins two projects because their names match.
// The company's matches are held first (match-hold.ts), then the project's row, then the units, the order of an
// assignment and of an import. So a unit added at the moment of the link ends in the catalog project, two people
// linking one project get one link, and nobody waits in a ring. The company's name stays as another name of the catalog
// project, and each unit remembers that it came through it (via_pending_subdivision_id).
import type { DbClient } from "@/modules/identity/server";

import { holdMatches, pressAgain } from "./match-hold";
import { isOffered } from "./projects";
import { lookUpForLink, matchPendingIn, type RunAs } from "./store";

export interface Linked {
  /** Units that carry the catalog project now. */
  moved: number;
  /** Of those, the ones that found their catalog unit. */
  matched: number;
  /** Of those, the ones left waiting because their catalog unit has another open listing. */
  heldBack: number;
}
export type LinkRefused =
  { problem: "linked"; to: string } | { problem: "not-found" | "project-unknown" };

export interface Unlinked {
  /** Units back in the company's project. */
  returned: number;
  /** Units that came through the link and stay, because their listing moved onto the catalog unit for good. */
  stayed: number;
}
export type UnlinkRefused = { problem: "not-linked" | "not-found" };

/** The live project under this id, locked until the transaction ends; null when the company has none. */
async function lockProject(
  c: DbClient,
  id: string,
): Promise<{ subdivisionKey: string | null } | null> {
  const { rows } = await c.query(
    `select subdivision_key from company_pending_subdivisions
      where id = $1::uuid and retired_at is null for update`,
    [id],
  );
  const row = rows[0] as { subdivision_key: string | null } | undefined;
  return row ? { subdivisionKey: row.subdivision_key } : null;
}

/**
 * Joins the company's project to a catalog project: every live unit of it moves, then the matching rule runs on them. The
 * codes are looked up before anything is held: a project of thousands of units would keep every other press waiting.
 */
export async function linkProject(
  run: RunAs,
  id: string,
  subdivisionKey: string,
): Promise<Linked | LinkRefused> {
  const before = await run((c) => lookUpForLink(c, id, subdivisionKey));
  const press = async (c: DbClient): Promise<Linked | LinkRefused> => {
    await holdMatches(c, "press");
    const project = await lockProject(c, id);
    if (!project) return { problem: "not-found" };
    if (project.subdivisionKey !== null) {
      const { rows } = await c.query("select name from catalog_nodes where slug = $1", [
        project.subdivisionKey,
      ]);
      return { problem: "linked", to: (rows[0] as { name: string }).name };
    }
    if (!(await isOffered(c, subdivisionKey))) return { problem: "project-unknown" };
    await c.query(
      `update company_pending_subdivisions
          set subdivision_key = $2, matched_at = now(), unlinked_at = null where id = $1::uuid`,
      [id, subdivisionKey],
    );
    const { rows } = await c.query(
      `update company_pending_units
          set subdivision_key = $2, via_pending_subdivision_id = $1::uuid, pending_subdivision_id = null
        where pending_subdivision_id = $1::uuid and retired_at is null
        returning id::text`,
      [id, subdivisionKey],
    );
    const ids = (rows as { id: string }[]).map((r) => r.id);
    if (ids.length === 0) return { moved: 0, matched: 0, heldBack: 0 };
    const { matched, heldBack } = await matchPendingIn(c, { ids }, "taken", before);
    return { moved: ids.length, matched, heldBack };
  };
  return pressAgain(() => run(press));
}

/**
 * Takes the link back: every live unit that came through it, matched or not, waits in the company's project again. A unit
 * a person gave another project no longer says it came through the link, so it is not looked at. The project is marked
 * as taken back, so its name leads to it again even when the catalog has a project of the same name.
 */
export async function unlinkProject(run: RunAs, id: string): Promise<Unlinked | UnlinkRefused> {
  const press = async (c: DbClient): Promise<Unlinked | UnlinkRefused> => {
    await holdMatches(c, "press");
    const project = await lockProject(c, id);
    if (!project) return { problem: "not-found" };
    if (project.subdivisionKey === null) return { problem: "not-linked" };
    const { rows } = await c.query(
      `select id::text from company_pending_units
        where via_pending_subdivision_id = $1::uuid and subdivision_key = $2 and retired_at is null for update`,
      [id, project.subdivisionKey],
    );
    const came = (rows as { id: string }[]).map((r) => r.id);
    const back = await c.query(
      `update company_pending_units
          set pending_subdivision_id = via_pending_subdivision_id, via_pending_subdivision_id = null,
              subdivision_key = null, unit_key = null, matched_at = null
        where id = any($1::uuid[]) and id not in (select app.pending_units_moved($1::uuid[]))`,
      [came],
    );
    await c.query(
      `update company_pending_subdivisions
          set subdivision_key = null, matched_at = null, unlinked_at = now() where id = $1::uuid`,
      [id],
    );
    const returned = back.rowCount ?? 0;
    return { returned, stayed: came.length - returned };
  };
  return pressAgain(() => run(press));
}
