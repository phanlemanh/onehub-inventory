// Row DT-7 (rule unit-subtype-guess, Hỏi-4 a, AC-3): the subtype the machine fills for a pending unit of the company,
// read on the caller's client inside its withCompany. The rule itself is field-set.ts (guessAround); this file only
// reads what it needs, the pending unit's project and building and the catalog units around them.
import { readUnitsAround } from "@/modules/catalog/server";
import type { DbClient } from "@/modules/identity/server";

import { guessAround } from "./field-set";

/** A pending unit's project and the building typed for it. */
export interface PendingPlace {
  id: string;
  project: string | null;
  building: string | null;
}

/** The guessed subtype of each of these pending units that has one, by id: one catalog read for them all. */
export async function guessPendingSubTypes(
  c: DbClient,
  places: readonly PendingPlace[],
): Promise<Map<string, string>> {
  const projects = places.flatMap((p) => (p.project ? [p.project] : []));
  const around = await readUnitsAround(c, projects);
  const out = new Map<string, string>();
  for (const p of places) {
    const guess = guessAround(around, p.project, p.building);
    if (guess) out.set(p.id, guess.value);
  }
  return out;
}

/** The guessed subtype of one pending unit, or null. */
export async function guessPendingSubType(c: DbClient, pendingId: string): Promise<string | null> {
  const { rows } = await c.query(
    `select id::text, subdivision_key, building_text from company_pending_units where id = $1::uuid`,
    [pendingId],
  );
  const row = rows[0] as
    { id: string; subdivision_key: string | null; building_text: string | null } | undefined;
  if (!row) return null;
  const guesses = await guessPendingSubTypes(c, [
    { id: row.id, project: row.subdivision_key, building: row.building_text },
  ]);
  return guesses.get(row.id) ?? null;
}
