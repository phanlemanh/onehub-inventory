// Group rows of a table (row NT-D, BC3): a row below the header that holds words in one cell and no unit code says what the
// rows under it are about. It never becomes a unit. Words that name nothing known are notes: they end no group, and one
// question answers all of them. Pure and safe in the browser.
import { readPrice } from "@/modules/listings";
import { readLowRiseCode, readUnitCode } from "@/modules/catalog";
import { fold, type ContextNames } from "@/modules/company-config";
import type { ListingPropertySubType } from "@/generated/ontology";

import { isExcelDate, isFormulaError, readNumberText } from "./cell-readers";
import {
  complexIn,
  contextAt,
  guessContexts,
  pricedByColumn,
  kindIn,
  projectIn,
  sameContextProject,
  settledOf,
  wordsAt,
  type AboutLine,
  type ContextProject,
  type FileOrigin,
  type ImportContext,
} from "./file-context";
import type { ColumnMatch, UnitFound } from "./mark";
import type { SupplementAnswers } from "./supplement";

export interface TextRows {
  /** The rows (0-based) that say what the rows under them are about. */
  textRows: number[];
  groups: ImportContext[];
  /** The rows of words that name nothing known. */
  notes: number[];
}
export type NotesAnswer = "not-units" | "rows";
/** How many rows of one kind the table holds, and the words of the first one. */
export interface TextRowsRead {
  count: number;
  example: string;
}

/** What the browser sends of what a file is about: where the table comes from, and what a person has said so far. */
export interface FileAbout {
  origin: FileOrigin;
  /** What is settled; absent, the machine guesses. A group row is read from the table, never sent. */
  contexts?: ImportContext[];
  /** The file's project a person has just said: what follows from it is guessed under it. */
  project?: ContextProject | null;
  /** The one answer for every row of words that name nothing known. */
  notes?: NotesAnswer;
  supplement?: SupplementAnswers;
}

/** What a whole table is about, as its rows are marked by. A batch has only the contexts, pinned when it was opened. */
export interface TableAbout {
  contexts: readonly ImportContext[];
  supplement?: SupplementAnswers;
  /** The guess, one line for each question of the block; empty when the contexts were sent. */
  lines?: AboutLine[];
  textRows?: readonly number[];
  groupRows?: TextRowsRead;
  noteRows?: TextRowsRead;
}

/** The rows that make no unit: every group row, and the notes unless somebody said they are rows of goods. */
export function rowsLeftOut(read: Pick<TextRows, "textRows" | "notes">, notes?: NotesAnswer) {
  return notes === "rows"
    ? read.textRows
    : [...read.textRows, ...read.notes].toSorted((a, b) => a - b);
}

const isCode = (text: string) => "form" in readUnitCode(text) || readLowRiseCode(text) !== null;
/** Words, and not a number, a price, a day or a formula's error. */
const isWords = (text: string) =>
  /\p{L}/u.test(text) &&
  !isFormulaError(text) &&
  !isExcelDate(text) &&
  readNumberText(text) === null &&
  !readPrice(text).ok;
/** One word with a digit where the unit codes stand: a code the catalog has no form for («M12», «TK1/7/B»). */
const looksLikeCode = (text: string) => /^\S*\d\S*$/.test(text);

/** The words of a row that holds them in one cell and nothing else, and where. A merged cell holds its text once. */
function onlyWords(cells: readonly string[]): { text: string; at: number } | null {
  const filled = cells.flatMap((c, at) => (c.trim() === "" ? [] : [{ text: c.trim(), at }]));
  const one = filled.length === 1 ? filled[0]! : null;
  return one && isWords(one.text) && !isCode(one.text) ? one : null;
}

interface Said {
  project?: ContextProject;
  complexName?: string;
  propertySubType?: ListingPropertySubType;
}

/** The phân khu a text names inside a project; with no project known, the one the whole catalog has under that name. */
function complexUnder(text: string, names: ContextNames, project?: ContextProject | null) {
  if (project) return complexIn(text, names, project);
  const keys = new Set(names.complexes.map((c) => c.subdivisionKey));
  const found = [...keys].flatMap(
    (subdivisionKey) => complexIn(text, names, { choice: { subdivisionKey }, name: "" }) ?? [],
  );
  return found.length === 1 ? found[0]! : null;
}

/** What is said after a group row: it changes what it names, and a new project drops the phân khu of the one above. */
function after(running: Said, text: string, names: ContextNames, wider?: ContextProject | null) {
  const project = projectIn(text, names);
  const complexName = complexUnder(text, names, project ?? running.project ?? wider);
  const propertySubType = kindIn(text);
  if (!project && !complexName && !propertySubType) return null;
  const { complexName: above, ...rest } = running;
  const stays = !project || sameContextProject(project, running.project);
  return {
    ...rest,
    ...(above && stays ? { complexName: above } : {}),
    ...(project ? { project } : {}),
    ...(complexName ? { complexName } : {}),
    ...(propertySubType ? { propertySubType } : {}),
  };
}

/**
 * Read the rows of words of a table. `wide` are the contexts of the file and its sheets, so that a phân khu is looked up
 * in the project of its row; `sheets` are the parts of the table, because a group ends with its sheet.
 */
export function readTextRows(
  rows: readonly (readonly string[])[],
  unitAt: number,
  names: ContextNames,
  about: {
    wide?: readonly ImportContext[];
    sheets?: readonly { from: number; to: number }[];
  } = {},
): TextRows {
  const ends = new Set((about.sheets ?? []).map((s) => s.to));
  const out: TextRows = { textRows: [], groups: [], notes: [] };
  let running: Said = {};
  let from = 0;
  const close = (to: number) => {
    if (Object.keys(running).length > 0 && to > from)
      out.groups.push({ scope: "group", from, to, ...running, source: "group-row" });
  };
  rows.forEach((cells, r) => {
    if (ends.has(r)) {
      close(r);
      running = {};
    }
    const words = onlyWords(cells);
    if (!words) return;
    const wider = about.wide ? contextAt(about.wide, r, cells).project : null;
    const next = after(running, words.text, names, wider);
    if (next) {
      close(r);
      running = next;
      from = r + 1;
      out.textRows.push(r);
    } else if (words.at !== unitAt || !looksLikeCode(words.text)) out.notes.push(r);
  });
  close(rows.length);
  return out;
}

const unitColumnOf = (columns: readonly ColumnMatch[]) =>
  columns.findIndex(
    (c) => !!c.target && "standard" in c.target && c.target.standard === "unitCode",
  );

/** How many rows found a unit of each catalog project, and how many hold a code at all. */
function unitProjectsOf(
  rows: readonly (readonly string[])[],
  unitAt: number,
  units: ReadonlyMap<string, UnitFound>,
) {
  const counts = new Map<string, number>();
  let codeRows = 0;
  for (const cells of rows) {
    const code = wordsAt(cells, unitAt);
    if (code === "" || onlyWords(cells)) continue;
    codeRows += 1;
    const found = units.get(fold(code));
    const choice = found?.kind === "catalog" ? found.project?.choice : undefined;
    if (choice && "subdivisionKey" in choice)
      counts.set(choice.subdivisionKey, (counts.get(choice.subdivisionKey) ?? 0) + 1);
  }
  return {
    codeRows,
    unitProjects: [...counts].map(([subdivisionKey, count]) => ({ subdivisionKey, count })),
  };
}

/** What a whole table is about: the contexts sent, or the machine's guess, then the rows of words read under them. */
export function aboutOf(
  about: FileAbout,
  table: {
    columns: readonly ColumnMatch[];
    rows: readonly (readonly string[])[];
    units: ReadonlyMap<string, UnitFound>;
    names: ContextNames;
  },
): Required<Omit<TableAbout, "supplement">> & Pick<TableAbout, "supplement"> {
  const { columns, rows, names } = table;
  const { origin } = about;
  const unitAt = unitColumnOf(columns);
  const lines = about.contexts
    ? []
    : guessContexts({
        origin,
        columns,
        rows,
        ...unitProjectsOf(rows, unitAt, table.units),
        names,
        ...(about.project === undefined ? {} : { project: about.project }),
      });
  const wide = about.contexts ? pricedByColumn(about.contexts, columns, rows) : settledOf(lines);
  const read = readTextRows(rows, unitAt, names, { wide, sheets: origin.sheets });
  const shown = (at: readonly number[]): TextRowsRead => ({
    count: at.length,
    example: at.length > 0 ? onlyWords(rows[at[0]!]!)!.text : "",
  });
  return {
    contexts: [...wide, ...read.groups],
    lines,
    textRows: rowsLeftOut(read, about.notes),
    groupRows: shown(read.textRows),
    noteRows: shown(read.notes),
    ...(about.supplement ? { supplement: about.supplement } : {}),
  };
}
