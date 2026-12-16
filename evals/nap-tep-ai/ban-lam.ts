// The column step of a file of the dirty set as a person meets it (row NT-E, E2 and E6): the three tiers' marks, and,
// when they find no unit code column, the one question the person answers first — which column is the unit code. The
// guess is asked only after that answer, as the import screen does (AC-4 leaves the unit code to the person).
import {
  matchColumns,
  NO_CHOICES,
  type Choices,
  type ColumnMatch,
  type LayerView,
} from "@/modules/imports";

export const EMPTY_LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };

export type KeyEntry = string | string[];
export type FileKey = Record<string, KeyEntry>;

const hasUnitCode = (columns: readonly ColumnMatch[]) =>
  columns.some((c) => c.target && "standard" in c.target && c.target.standard === "unitCode");

/** The columns once the unit code question is answered from the key, and how many questions that took (0 or 1). */
export function asPersonMeetsIt(
  headers: string[],
  rows: string[][],
  key: FileKey | undefined,
): { columns: ColumnMatch[]; choices: Choices; answered: number } {
  const first = matchColumns(headers, EMPTY_LAYER, NO_CHOICES, rows);
  const unitAt = key ? Object.entries(key).find(([, v]) => v === "unitCode")?.[0] : undefined;
  if (hasUnitCode(first) || unitAt === undefined)
    return { columns: first, choices: NO_CHOICES, answered: 0 };
  const choices: Choices = {
    ...NO_CHOICES,
    columns: { [Number(unitAt)]: { target: { standard: "unitCode" } } },
  };
  return { columns: matchColumns(headers, EMPTY_LAYER, choices, rows), choices, answered: 1 };
}
