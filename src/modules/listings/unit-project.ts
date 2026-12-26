// Changing the project of a pending unit in its record (row DT-5, AC-5): the one step PATCH /api/v1/listings/[id] adds to a
// record change that names a project. It runs inside the save's transaction, after the listing's own rules passed; whatever
// it refuses, or anything refused after it, rolls the whole save back, so a new name is kept only when the save is.
import type { DbClient } from "@/modules/identity/server";
import {
  resolveProject,
  setUnitProject,
  standingProject,
  type ProjectChoice,
  type ResolvedProject,
} from "@/modules/company-config/server";

import type { Invalid, PlaceSaid } from "./save-door";
import { openListingBeside } from "./unit-search-place";

const LOCKED = { refused: { rule: "project-locked" } } as const;

/** The unit of a listing as the change reads it: a pending unit's id and code, and the catalog unit it was matched to. */
export interface ProjectUnit {
  pendingUnitId: string | null;
  code: string;
  unitKey: string | null;
}

/**
 * Gives the unit the project chosen, or takes it off for `null`. Only a pending unit the catalog has not matched takes
 * one. A catalog project with exactly this code matches the unit, as assigning it in Settings does: its listings stay on it
 * and show the catalog unit; refused when that catalog unit already has an open listing. `changed` is false when the unit
 * had that project already. `read` is the project the person saw it had: another one now is a conflict, unless it is the
 * one chosen (row NQ-B). `said` is an undo's: who had said the project, and the phân khu it had (row NT-D). The project is settled before the unit's row is locked, the order the assign door writes in.
 */
export async function changeUnitProject(
  c: DbClient,
  unit: ProjectUnit,
  choice: ProjectChoice | null,
  said?: PlaceSaid,
  read?: ProjectChoice | null,
): Promise<{ changed: boolean; matched: boolean } | { refused: Invalid } | { conflict: true }> {
  const id = unit.pendingUnitId;
  if (!id || unit.unitKey) return LOCKED;
  const project = choice && (await resolveProject(c, choice));
  if (project && "problem" in project)
    return {
      refused: {
        rule: "project",
        problem: project.problem,
        ...(project.options ? { options: project.options } : {}),
      },
    };
  // The project seen, by its id and by what it leads to now: a made one may have been linked to the catalog's since.
  // Only read: one that is gone is another project now, and is not made again.
  const led = read ? await standingProject(c, read) : null;
  const { rows } = await c.query(
    `select subdivision_key, pending_subdivision_id::text, via_pending_subdivision_id::text
       from company_pending_units where id = $1::uuid for update`,
    [id],
  );
  const had = rows[0] as Had | undefined;
  const { key, own } = linksOf(project);
  const chosen = had?.subdivision_key === key && had.pending_subdivision_id === own;
  if (had && read !== undefined && !chosen && !stillHas(had, read, led)) return { conflict: true };
  // Read after the lock: somebody may have matched or retired the unit since the listing was read.
  const { changed, matched } = await setUnitProject(c, [id], project, said ?? {});
  if (!had || changed === 0) return LOCKED;
  if (matched > 0 && (await openListingBeside(c, id)))
    return { refused: { rule: "unit-open", unitNumber: unit.code } };
  return { changed: !chosen, matched: matched > 0 };
}

interface Had {
  subdivision_key: string | null;
  pending_subdivision_id: string | null;
  via_pending_subdivision_id: string | null;
}

/** Whether the unit still has the project `read`: that very one, the one it leads to, or none as then. */
function stillHas(
  had: Had,
  read: ProjectChoice | null,
  led: Awaited<ReturnType<typeof standingProject>>,
): boolean {
  if (!read) return had.subdivision_key === null && had.pending_subdivision_id === null;
  if ("subdivisionKey" in read && had.subdivision_key === read.subdivisionKey) return true;
  if ("pendingSubdivisionId" in read) {
    const id = read.pendingSubdivisionId.toLowerCase();
    if (had.pending_subdivision_id === id || had.via_pending_subdivision_id === id) return true;
  }
  if (!led || "problem" in led) return false;
  const { key, own } = linksOf(led);
  return had.subdivision_key === key && had.pending_subdivision_id === own;
}

const linksOf = (project: ResolvedProject | null) => ({
  key: project && "subdivisionKey" in project ? project.subdivisionKey : null,
  own: project && "pendingSubdivisionId" in project ? project.pendingSubdivisionId : null,
});
