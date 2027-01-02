// The original text an import keeps of its file (decision 0116). A cell with no place on its listing is kept as written in
// the import, and may hold an owner's name or number. The database drops that text by itself (migration 093): at an undo, at
// an erasure of personal data, and when the company opens an import and an older one is past its days. A company that stopped
// importing never opens one: `make don-chu-goc` counts what is left there, and drops it for one company the owner names.
import "server-only";

import type { RunAsImporter } from "./reread";

type Lister = { query(text: string, values?: unknown[]): Promise<{ rows: unknown[] }> };

export interface OriginalTextDue {
  companyId: string;
  name: string;
  /** Imports past their days whose text has not been dropped, whether or not the file left any. */
  due: string[];
  /** Imports past their days that `make tin-rao-doc-lai` has not read yet: their text stays until it has. */
  unread: number;
  /** A person of the company, not locked out of it, who may undo every import of it; null when nobody may. */
  person: string | null;
}

/** Every company, with what it still holds past its days: a name that is not there, or is there twice, must show. Read by the database owner, who only counts (SP-1). */
export async function originalTextDue(list: Lister): Promise<OriginalTextDue[]> {
  const { rows } = await list.query(
    `select c.id::text as "companyId", c.name,
              array(select d::text from app.import_text_due(c.id, now() - app.import_text_keep()) d) as due,
              (select count(*)::int from import_runs r
                where r.company_id = c.id and r.created_at < now() - app.import_text_keep()
                  and r.status <> 'undone' and r.file_values_read_at is null
                  and r.kept @> '[{"why": "unit-attribute"}]'::jsonb) as unread,
              (select m.user_id::text from company_members m
                where m.company_id = c.id and m.locked_at is null
                  and exists (select from app.permissions a
                               where a.action = 'undoImport' and a.scope = 'company' and a.role = any (m.roles))
                order by m.user_id limit 1) as person
       from companies c
      order by c.name, c.id`,
  );
  return rows as OriginalTextDue[];
}

/**
 * Drops the text of those imports of one company, through the door, as that person. Answers how many lost theirs: one that
 * somebody holds just then is left for the next run.
 */
export const dropOriginalText = (
  runAs: RunAsImporter,
  companyId: string,
  person: string,
  imports: readonly string[],
): Promise<number> =>
  runAs(companyId, person, async (c) => {
    // The mark is all it writes. The database cuts the words, and refuses an import that is not past its days and a person who
    // may not undo every import of the company (migration 093, part 2); the row rules leave other companies out of reach.
    const { rows } = await c.query(
      `update import_runs r set text_dropped_at = now()
         from (select id from import_runs where id = any ($1::uuid[]) and text_dropped_at is null
                order by id for update skip locked) d
        where r.id = d.id returning r.id`,
      [imports],
    );
    return rows.length;
  });
