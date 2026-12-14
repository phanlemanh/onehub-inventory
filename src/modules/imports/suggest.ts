import "server-only";

// The column guess on the server (row NT-E): the one file of the imports module that reaches src/ai (AC-8). It picks
// the columns the three tiers leave open, builds the masked request, calls Claude once, keeps only the suggestions
// inside the closed list and the custom field rules, and writes one log line without any content of the file.
import { isFormulaError, type ColumnMatch, type ColumnWhy } from "./mark";
import { isPersonHeader, redactCell } from "./redact";
import { ASK_WHYS } from "./suggestion";
import type { StandardTarget } from "./targets";

/** At most this many distinct values of a column leave the machine (AC-2). */
export const EXAMPLE_LIMIT = 8;
/** Each value is cut to this many characters (AC-2). */
export const EXAMPLE_LENGTH = 60;

export interface AskColumn {
  index: number;
  header: string;
  why: ColumnWhy;
  candidates?: StandardTarget[];
  values: string[];
}

export interface AskRequest {
  columns: AskColumn[];
}

function examplesOf(index: number, rows: readonly (readonly string[])[]): string[] {
  const out = new Set<string>();
  for (const row of rows) {
    if (out.size >= EXAMPLE_LIMIT) break;
    const raw = (row[index] ?? "").trim();
    if (!raw || isFormulaError(raw)) continue;
    out.add(redactCell(raw).slice(0, EXAMPLE_LENGTH));
  }
  return [...out];
}

/** The columns the three tiers leave open, each with its masked examples; a column about a person sends no value. */
export function columnsToAsk(
  columns: readonly ColumnMatch[],
  rows: readonly (readonly string[])[],
): AskColumn[] {
  return columns
    .filter((c) => ASK_WHYS.has(c.why))
    .map((c) => ({
      index: c.index,
      header: c.header,
      why: c.why,
      ...(c.candidates?.length ? { candidates: [...c.candidates] } : {}),
      values: isPersonHeader(c.header) ? [] : examplesOf(c.index, rows),
    }));
}
