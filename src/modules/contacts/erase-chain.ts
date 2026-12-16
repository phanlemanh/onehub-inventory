// Row 18b, S4-r9 t7 (0056 L2): an erase empties the contacts merged into the one erased too, and a merged row may keep a
// number the contact itself lost since. No one may read that number there (decision of row 13a: numbers come from
// app.contact_phones alone, which a merged contact never answers), so it cannot be looked up; what this file does is
// count such numbers before they are emptied, so the screen never says the request is done while they were passed over.
import type { DbClient } from "@/modules/identity/server";

/** A contact merged into the one being erased, as the API role may read it: how many numbers, and how the first ends. */
export interface MergedRow {
  phoneTail: string | null;
  phoneCount: number;
  /** The contact it went into was not edited since, so it still has every number the merge copied to it. */
  covered: boolean;
}

/** The contacts merged into `id`, directly or through another, that were not erased yet. */
export async function mergedInto(client: DbClient, id: string): Promise<MergedRow[]> {
  const { rows } = await client.query(
    `with recursive chain (id, updated_at, phone_tail, phone_count, covered) as (
       select c.id, c.updated_at, c.phone_tail, c.phone_count, true from contacts c where c.id = $1
       union
       select m.id, m.updated_at, m.phone_tail, m.phone_count,
              p.updated_at is null or p.updated_at <= m.removed_at
         from contacts m join chain p on m.merged_into = p.id
     )
     select phone_tail as "phoneTail", phone_count as "phoneCount", covered
       from chain where id <> $1 and phone_count is not null`,
    [id],
  );
  return rows as unknown as MergedRow[];
}

/**
 * How many numbers of the merged contacts may be in none of the numbers looked up. `tails` are the last three digits of
 * those that are: a merged row with one number ending the same holds that one. It counts too many rather than too few:
 * any later write to the keeper (an edit, a handover, another merge, its own removal) ends `covered`, so the numbers of
 * a merged contact may count though they were looked up, or count beside the same ones of a removed keeper. It counts
 * one too few only for two numbers with the same last three digits.
 */
export function uncheckedOf(merged: readonly MergedRow[], tails: ReadonlySet<string>): number {
  const open = merged.filter((m) => !m.covered);
  const first = new Set(open.map((m) => m.phoneTail ?? "").filter((t) => !tails.has(t)));
  return first.size + open.reduce((sum, m) => sum + m.phoneCount - 1, 0);
}
