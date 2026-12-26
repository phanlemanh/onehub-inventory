// What a file is about (row NT-D, nap-tep-boi-canh-va-bo-sung; decision 0092): the project, the phân khu, the kind of unit
// and the price unit of a whole file, of one sheet, of the rows a column names, or of the rows under a group row. Pure and
// safe in the browser. guessContexts is the machine's guess with its evidence; settledOf is what may be written of it;
// contextAt is what holds for one row. A guess the machine is not sure of is asked, and never written unanswered.
import type { ListingPropertySubType } from "@/generated/ontology";
import {
  complexNameOf,
  fold,
  label,
  projectNameKey,
  type ContextNames,
  type ProjectChoice,
  type ProjectOption,
  type WorkArea,
} from "@/modules/company-config";

import {
  bareInFull,
  isFormulaError,
  longNumber,
  readNumber,
  countsInBillions,
} from "./cell-readers";
import { readPriceHeader } from "./column-facts";
import type { ColumnMatch, Mark } from "./mark";
import { FULL_PRICE, isRememberedUnder } from "./price-past";
import { VALUE_CONCEPTS, VALUE_DICTIONARY } from "./targets";

export type { ContextNames };
export type PriceUnit = "Billion" | "Million" | "Dong" | "MillionPerSqm";
export type ContextSource =
  | "unit-codes"
  | "file-name"
  | "sheet-name"
  | "title-row"
  | "column"
  | "group-row"
  | "values"
  | "work-area"
  | "person";

export interface ContextProject {
  choice: ProjectChoice;
  name: string;
  /**
   * The catalog projects the company's own leads to, by its link or by one name, and led to when the import opened (row
   * DT-11). Said by the server when rows are marked, never by the browser.
   */
  leadsTo?: readonly string[];
  /** The company's own, its link taken back: it is no project of the catalog, not even one of its name. Server only too. */
  apart?: true;
}

/** One context and how far it reaches. Rows are counted in the table that was read: from ≤ row < to. */
export interface ImportContext {
  scope: "file" | "sheet" | "column" | "group";
  /** Sheet and group. */
  from?: number;
  to?: number;
  /** Column: its place, and the key of the cell's words this context answers. */
  column?: number;
  text?: string;
  /** Null: the cell names a project nobody knows, so its rows take no wider project either. */
  project?: ContextProject | null;
  complexName?: string;
  propertySubType?: ListingPropertySubType;
  priceUnit?: PriceUnit;
  /**
   * The unit of the last import, which the numbers of this file speak against: it still puts small ones in doubt. With
   * the source «person», the person took the unit back: it may ask about a price, and no price is read in it.
   */
  priceBefore?: PriceUnit;
  source: ContextSource;
}

/** The evidence outside the table, sent by the browser with the preview; never kept. */
export interface FileOrigin {
  fileName: string;
  /** The sheets of the table in their order; titleRows are the words above the header. */
  sheets: { name: string | null; from: number; to: number; titleRows: string[] }[];
}

export type AboutField = "project" | "complex" | "kind" | "priceUnit";
export type AboutWhy =
  | "sure"
  | "none"
  | "initials"
  | "two-places"
  | "few-codes"
  | "one-area"
  | "two-areas"
  | "unknown-name"
  /** A person said so, or left it empty. */
  | "answered"
  /** A person turned the guess down and has not said what it is instead. */
  | "other";

/** One line of the block «what is this file about»: a guess, where it comes from, and whether a person has to say. */
export interface AboutLine {
  id: string;
  field: AboutField;
  /** The sheet or the column it is about; absent when it is about the whole file. */
  at?: string;
  /** The guess as contexts; empty when there is none. */
  contexts: ImportContext[];
  /** The words of the file that say so. */
  example: string;
  mark: Mark;
  source?: ContextSource;
  /** The other place, when two of one reach say different things. */
  also?: { source: ContextSource; name: string };
  why: AboutWhy;
  /** On the last line of too many unknown names: how many names it stands for. */
  count?: number;
  /** The phân khu of the file's project, to choose one from. */
  options?: string[];
}

/** What a person says about one line: the guess is right, it is not, or the value itself (null: leave it empty). */
export type AboutAnswer =
  | "yes"
  | "other"
  | { project: ContextProject | null }
  | { complexName: string | null }
  | { propertySubType: ListingPropertySubType | null }
  | { priceUnit: PriceUnit | null };
/** The answers by the line's id. */
export type AboutAnswers = Readonly<Record<string, AboutAnswer>>;

/** At most this many unknown names are asked one by one. */
const ASKED_NAMES = 10;
/** An example shows at most this many values. */
const SHOWN = 3;
const JOIN = " · ";

/** What one cell says about the file: a formula's error says nothing (row NT-A, AC-7). */
export function wordsAt(cells: readonly string[], at: number): string {
  const text = (cells[at] ?? "").trim();
  return isFormulaError(text) ? "" : text;
}

// ---- names in a text --------------------------------------------------------------------------------------------------

/** The folded words of a text between spaces: every mark that is not a letter or a digit is a space. */
const padded = (text: string) =>
  ` ${fold(text)
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()} `;
/** The words before a name that only say what it is, a project or a phân khu, the longest first. */
const GENERIC = /^ (?:khu do thi|kdt|du an|phan khu|khu) (?=\S)/;
/** A name without those words: a sheet writes «Sông Mẫu» for «Khu đô thị Sông Mẫu». */
const core = (name: string) => padded(name).replace(GENERIC, " ");

/** The named things whose name a text holds as whole words, the longest first; one inside a longer one is not another. */
function named<T extends { name: string }>(text: string, all: readonly T[]): T[] {
  let rest = padded(text);
  const found: { it: T; at: number }[] = [];
  // Two things of one name are both named: which of them is meant is a question, not the first of the list.
  const byWords = new Map<string, T[]>();
  for (const it of all) {
    const words = core(it.name);
    if (words.trim().length > 1) byWords.set(words, [...(byWords.get(words) ?? []), it]);
  }
  for (const [words, its] of [...byWords].toSorted(([a], [b]) => b.length - a.length)) {
    const at = rest.indexOf(words);
    if (at < 0) continue;
    found.push(...its.map((it) => ({ it, at })));
    rest = `${rest.slice(0, at + 1)}${"_".repeat(words.length - 2)}${rest.slice(at + words.length - 1)}`;
  }
  return found.toSorted((a, b) => a.at - b.at).map((x) => x.it);
}

const initialsOf = (words: string) =>
  words
    .trim()
    .split(" ")
    .map((w) => w[0])
    .join("");

/** The one project whose initials a text writes in capitals («SM»); none when two projects share them. */
function byInitials(text: string, projects: readonly ProjectOption[]): ProjectOption | null {
  const capitals = new Set(
    (text.normalize("NFC").match(/(?<![\p{L}\p{N}])\p{Lu}{2,}(?![\p{L}\p{N}])/gu) ?? []).map(fold),
  );
  const hits = projects.filter((p) =>
    [core(p.name), padded(p.name)].some((w) => {
      const short = initialsOf(w);
      return short.length > 1 && capitals.has(short);
    }),
  );
  return hits.length === 1 ? hits[0]! : null;
}

const choiceOf = (p: ProjectOption): ContextProject => ({
  choice:
    p.source === "catalog"
      ? { subdivisionKey: p.subdivisionKey }
      : { pendingSubdivisionId: p.pendingSubdivisionId },
  // A company project linked to the catalog goes by the catalog's name; the file may write either.
  name: p.source === "company" && p.linkedTo ? p.linkedTo.name : p.name,
});
const sameProject = (a: ProjectChoice, b: ProjectChoice) => JSON.stringify(a) === JSON.stringify(b);
/** The catalog project a choice leads to, by itself or through the company's link (row DT-11). */
function catalogKeyOf(choice: ProjectChoice, names: ContextNames): string | null {
  if ("subdivisionKey" in choice) return choice.subdivisionKey;
  if (!("pendingSubdivisionId" in choice)) return null;
  const { pendingSubdivisionId } = choice;
  const link = names.links?.find((l) => l.pendingSubdivisionId === pendingSubdivisionId);
  return link?.subdivisionKey ?? null;
}
/** This project, leading to one more of the catalog; to none more when there is none. */
export const leadingTo = (p: ContextProject, key: string | undefined): ContextProject =>
  key === undefined || p.leadsTo?.includes(key)
    ? p
    : { ...p, leadsTo: [...(p.leadsTo ?? []), key] };
/** This project, marked as no project of the catalog when its link was taken back, and only then. */
export const standingApart = (p: ContextProject, apart: boolean): ContextProject => {
  const { apart: _before, ...rest } = p;
  return apart ? { ...rest, apart: true } : rest;
};
/** The contexts as rows are marked by them: each project of the company with where it leads, or that it stands apart. */
export const withLeads = (
  contexts: readonly ImportContext[],
  names: ContextNames,
): ImportContext[] =>
  contexts.map((x) => {
    if (!x.project || !("pendingSubdivisionId" in x.project.choice)) return x;
    const { choice } = x.project;
    const led = leadingTo(x.project, catalogKeyOf(choice, names) ?? undefined);
    return {
      ...x,
      project: standingApart(led, !!names.apart?.includes(choice.pendingSubdivisionId)),
    };
  });
/** Whether two choices are one place once links are followed. */
function samePlace(a: ProjectChoice, b: ProjectChoice, names: ContextNames): boolean {
  const key = catalogKeyOf(a, names);
  return key === null ? sameProject(a, b) : key === catalogKeyOf(b, names);
}
/** One of each place, the first said. */
const placesIn = (found: readonly ProjectOption[], names: ContextNames): ContextProject[] =>
  found
    .map(choiceOf)
    .filter((p, i, all) => all.findIndex((q) => samePlace(q.choice, p.choice, names)) === i);

/** The label of each kind of unit, by its value. */
export const KIND_CONCEPTS = VALUE_CONCEPTS["Unit.propertySubType"]!;
/** The words of the four kinds of unit, longest first. The word for land alone is left out: folded it is «đặt», and it opens names. */
const KIND_WORDS: readonly { name: string; kind: ListingPropertySubType }[] = [
  ...Object.entries(KIND_CONCEPTS).map(([kind, concept]) => ({
    name: label(concept),
    kind: kind as ListingPropertySubType,
  })),
  ...Object.entries(VALUE_DICTIONARY["Unit.propertySubType"]!).map(([name, kind]) => ({
    name,
    kind: kind as ListingPropertySubType,
  })),
];
const KIND_IN_TEXT = KIND_WORDS.filter((w) => fold(w.name) !== "dat");

/** The kind a text names, when it names one only. */
export function kindIn(text: string): ListingPropertySubType | null {
  const kinds = new Set(named(text, KIND_IN_TEXT).map((w) => w.kind));
  return kinds.size === 1 ? [...kinds][0]! : null;
}
/** The project a text names, when it names one only. */
export function projectIn(text: string, names: ContextNames): ContextProject | null {
  const found = placesIn(named(text, names.projects), names);
  return found.length === 1 ? found[0]! : null;
}
/** The phân khu of a project a text names, in the catalog's words, when it names one only. */
export function complexIn(
  text: string,
  names: ContextNames,
  project: ContextProject | null | undefined,
): string | null {
  const key = project ? catalogKeyOf(project.choice, names) : null;
  if (key === null) return null;
  const found = named(
    text,
    names.complexes.filter((x) => x.subdivisionKey === key),
  );
  return found.length === 1 ? found[0]!.name : null;
}

// ---- the guess --------------------------------------------------------------------------------------------------------

export interface GuessInput {
  origin: FileOrigin;
  columns: readonly ColumnMatch[];
  rows: readonly (readonly string[])[];
  /** The projects of the units the catalog found by code, and how many rows found each. */
  unitProjects: readonly { subdivisionKey: string; count: number }[];
  /** Rows that hold a unit code. */
  codeRows: number;
  names: ContextNames;
  /** The file's project as a person said it, null for none: what follows from the project is guessed under it. */
  project?: ContextProject | null;
}

/** One place that says something, and whether it says it outright. */
interface Clue {
  project: ContextProject;
  source: ContextSource;
  example: string;
  sure: boolean;
  why: AboutWhy;
}

function cluesIn(text: string, source: ContextSource, names: ContextNames): Clue[] {
  const full = placesIn(named(text, names.projects), names);
  if (full.length > 0)
    return full.map((project) => ({
      project,
      source,
      example: text,
      sure: true,
      why: "sure",
    }));
  const short = byInitials(text, names.projects);
  return short
    ? [{ project: choiceOf(short), source, example: text, sure: false, why: "initials" }]
    : [];
}

function codeClues(i: GuessInput): Clue[] {
  const most = i.unitProjects.toSorted((a, b) => b.count - a.count)[0];
  const known = i.names.projects.find(
    (p) => p.source === "catalog" && p.subdivisionKey === most?.subdivisionKey,
  );
  if (!most || !known) return [];
  // Codes like «A1-01» repeat from project to project: a few hits say nothing about the file.
  const sure = i.unitProjects.length === 1 && most.count * 2 >= i.codeRows;
  return [
    {
      project: choiceOf(known),
      source: "unit-codes",
      example: `${most.count}/${i.codeRows}`,
      sure,
      why: sure ? "sure" : "few-codes",
    },
  ];
}

type Verdict = Pick<AboutLine, "example" | "mark" | "source" | "also" | "why"> & {
  project: ContextProject;
};

/** The clues of one reach, in their order, as one answer: the first outright one, asked when another says otherwise. */
function verdict(clues: readonly Clue[], names: ContextNames): Verdict | null {
  const outright = clues.filter((c) => c.sure);
  // A few codes against a full name are two places too: both could be right about their own rows.
  const heard = outright.length > 0 ? clues.filter((c) => c.sure || c.why === "few-codes") : clues;
  const first =
    heard.find(
      (c) =>
        c.sure ||
        outright.length === 0 ||
        outright.every((o) => !samePlace(o.project.choice, c.project.choice, names)),
    ) ?? null;
  if (!first) return null;
  const other = heard.find((c) => !samePlace(c.project.choice, first.project.choice, names));
  const base = { project: first.project, example: first.example, source: first.source };
  if (other)
    return {
      ...base,
      mark: "ask",
      why: "two-places",
      also: { source: other.source, name: other.project.name },
    };
  return { ...base, mark: first.sure ? "fixed" : "ask", why: first.why };
}

const examples = (values: readonly string[]) => values.slice(0, SHOWN).join(JOIN);

/** The different words of a column, by their key, as first written. */
function wordsOf(rows: GuessInput["rows"], column: number): Map<string, string> {
  const out = new Map<string, string>();
  for (const r of rows) {
    const text = wordsAt(r, column);
    const key = projectNameKey(text);
    if (key !== "" && !out.has(key)) out.set(key, text);
  }
  return out;
}

const PROJECT_HEADERS = new Set(["du an", "ten du an"]);
const COMPLEX_HEADERS = new Set(["khu", "phan khu"]);
const columnNamed = (columns: readonly ColumnMatch[], headers: ReadonlySet<string>) =>
  columns.find((c) => headers.has(fold(c.header)));

function projectLines(i: GuessInput): AboutLine[] {
  const { origin, names } = i;
  const several = origin.sheets.length > 1;
  const titled = (s: FileOrigin["sheets"][number]) =>
    s.titleRows.flatMap((t) => cluesIn(t, "title-row", names));
  const wide = verdict(
    [
      ...codeClues(i),
      ...cluesIn(origin.fileName.replace(/\.[^.]*$/, ""), "file-name", names).map((c) => ({
        ...c,
        example: origin.fileName,
      })),
      // With several sheets a title row speaks for its own sheet.
      ...(several ? [] : origin.sheets.flatMap(titled)),
    ],
    names,
  );
  const settledWide = wide?.mark === "fixed";
  const sheets = origin.sheets.map((s) => {
    const own = verdict(
      [...(s.name ? cluesIn(s.name, "sheet-name", names) : []), ...(several ? titled(s) : [])],
      names,
    );
    // Initials on a sheet do not speak against a project the file names in full.
    return own && !(own.why === "initials" && settledWide) ? { s, own } : null;
  });

  const column = columnNamed(i.columns, PROJECT_HEADERS);
  const byColumn = column ? columnProjects(i, column) : [];

  const out: AboutLine[] = [];
  const everySheet = sheets.length > 0 && sheets.every((x) => x !== null);
  if (wide && !everySheet) out.push(projectLine("project", { scope: "file" }, wide));
  sheets.forEach((x, n) => {
    if (!x) return;
    const reach: Reach = several
      ? { scope: "sheet", from: x.s.from, to: x.s.to }
      : { scope: "file" };
    const line = projectLine(several ? `project:sheet:${n}` : "project", reach, x.own);
    out.push(several && x.s.name ? { ...line, at: x.s.name } : line);
  });
  if (out.length === 0 && byColumn.length === 0) out.push(fromAreas(names));
  return [...out, ...byColumn];
}

type Reach = Pick<ImportContext, "scope" | "from" | "to">;
const projectLine = (id: string, reach: Reach, v: Verdict): AboutLine => ({
  id,
  field: "project",
  contexts: [{ ...reach, project: v.project, source: v.source! }],
  example: v.example,
  mark: v.mark,
  ...(v.source ? { source: v.source } : {}),
  ...(v.also ? { also: v.also } : {}),
  why: v.why,
});

const projectOfArea = (a: WorkArea): ContextProject => ({
  choice: a.project,
  name: a.subdivisionName,
});
const newestFirst = (areas: readonly WorkArea[]) =>
  areas.toSorted((a, b) => b.lastUsedAt.localeCompare(a.lastUsedAt));

/** The project the company's last imports were about: filled in, and always asked, for this file names none. */
function fromAreas(names: ContextNames): AboutLine {
  const { areas } = names;
  const last = newestFirst(areas)[0];
  if (!last) return blank("project", "ask");
  const one = areas.every((a) => samePlace(a.project, last.project, names));
  return {
    id: "project",
    field: "project",
    contexts: [{ scope: "file", project: projectOfArea(last), source: "work-area" }],
    example: "",
    mark: "ask",
    source: "work-area",
    why: one ? "one-area" : "two-areas",
  };
}

const blank = (field: AboutField, mark: Mark = "keep"): AboutLine => ({
  id: field,
  field,
  contexts: [],
  example: "",
  mark,
  why: "none",
});

/** A column that names the project of each row: one line for the names somebody knows, one question for each other name. */
function columnProjects(i: GuessInput, column: ColumnMatch): AboutLine[] {
  const known: { context: ImportContext; text: string }[] = [];
  const unknown: { context: ImportContext; text: string }[] = [];
  for (const [key, text] of wordsOf(i.rows, column.index)) {
    const exact = i.names.projects.filter((p) => projectNameKey(p.name) === key);
    const same =
      exact.length > 0 ? exact : i.names.projects.filter((p) => core(p.name) === core(text));
    const places = placesIn(same, i.names);
    const project = places.length === 1 ? places[0]! : null;
    const context: ImportContext = {
      scope: "column",
      column: column.index,
      text: key,
      project,
      source: "column",
    };
    (project ? known : unknown).push({ context, text });
  }
  const line = (id: string, these: typeof known, mark: Mark, why: AboutWhy): AboutLine => ({
    id: `project:column:${id}`,
    field: "project",
    at: column.header,
    contexts: these.map((x) => x.context),
    example: examples(these.map((x) => x.text)),
    mark,
    source: "column",
    why,
  });
  const rest = unknown.slice(ASKED_NAMES);
  return [
    ...(known.length > 0 ? [line("known", known, "fixed", "sure")] : []),
    ...unknown.slice(0, ASKED_NAMES).map((x) => line(x.context.text!, [x], "ask", "unknown-name")),
    ...(rest.length > 0
      ? [{ ...line("rest", rest, "ask", "unknown-name"), count: rest.length }]
      : []),
  ];
}

/** The texts of the file that may name something for all of it, in their order. */
function textsOf(origin: FileOrigin): { text: string; source: ContextSource }[] {
  const one = origin.sheets.length === 1 ? origin.sheets[0]! : null;
  return [
    { text: origin.fileName.replace(/\.[^.]*$/, ""), source: "file-name" as const },
    ...(one?.name ? [{ text: one.name, source: "sheet-name" as const }] : []),
    ...(one?.titleRows.map((text) => ({ text, source: "title-row" as const })) ?? []),
  ];
}

/** One value for the whole file. */
const fileLine = (
  field: AboutField,
  value: Pick<ImportContext, "complexName" | "propertySubType" | "priceUnit">,
  source: ContextSource,
  example: string,
  at?: string,
): AboutLine => ({
  id: field,
  field,
  ...(at ? { at } : {}),
  contexts: [{ scope: "file", ...value, source }],
  example,
  mark: "fixed",
  source,
  why: "sure",
});

/** What every work area of the file's project says, when they say one thing. */
function agreed<T>(areas: readonly WorkArea[], read: (a: WorkArea) => T | undefined): T | null {
  const values = new Set(areas.map(read));
  return values.size === 1 ? ([...values][0] ?? null) : null;
}

export function guessContexts(i: GuessInput): AboutLine[] {
  const guessed = projectLines(i);
  const { project } = i;
  const projects =
    project === undefined
      ? guessed
      : guessed.map((l) => (l.id === "project" ? answeredLine(l, { project }) : l));
  const wide = projects.find((l) => l.contexts[0]?.scope === "file")?.contexts[0]?.project;
  const areas = wide ? i.names.areas.filter((a) => samePlace(a.project, wide.choice, i.names)) : [];
  return [
    ...projects,
    withOptions(complexLine(i, projects, wide, areas), i.names, wide),
    kindLine(i, areas),
    priceLine(i, areas),
  ];
}

/** The phân khu a person may choose: those the catalog has in the file's project, and those past imports were about. */
function withOptions(
  line: AboutLine,
  names: ContextNames,
  wide: ContextProject | null | undefined,
): AboutLine {
  if (!wide) return line;
  const { choice } = wide;
  const all = [
    ...names.complexes.filter((c) =>
      samePlace({ subdivisionKey: c.subdivisionKey }, choice, names),
    ),
    ...names.areas.flatMap((a) =>
      samePlace(a.project, choice, names) && a.complexName ? [{ name: a.complexName }] : [],
    ),
  ];
  const byKey = new Map(all.toReversed().map((c) => [fold(c.name), c.name]));
  return byKey.size > 0 ? { ...line, options: [...byKey.values()].toReversed() } : line;
}

function complexLine(
  i: GuessInput,
  projects: readonly AboutLine[],
  wide: ContextProject | null | undefined,
  areas: readonly WorkArea[],
): AboutLine {
  const column = columnNamed(i.columns, COMPLEX_HEADERS);
  const words = column ? wordsOf(i.rows, column.index) : new Map<string, string>();
  if (column && words.size > 0) {
    const about = projects.flatMap((l) => l.contexts.flatMap((c) => c.project ?? []));
    return {
      id: "complex",
      field: "complex",
      at: column.header,
      contexts: [...words].map(([text, raw]) => ({
        scope: "column",
        column: column.index,
        text,
        // The catalog's words when it knows this phân khu, the company's own otherwise.
        complexName:
          about.map((p) => complexIn(raw, i.names, p)).find((n) => n !== null) ??
          complexNameOf(raw)!,
        source: "column",
      })),
      example: examples([...words.values()]),
      mark: "fixed",
      source: "column",
      why: "sure",
    };
  }
  for (const { text, source } of textsOf(i.origin)) {
    const complexName = complexIn(text, i.names, wide);
    if (complexName) return fileLine("complex", { complexName }, source, text);
  }
  const only = areas.length === 1 ? areas[0]!.complexName : undefined;
  return only ? fileLine("complex", { complexName: only }, "work-area", "") : blank("complex");
}

function kindLine(i: GuessInput, areas: readonly WorkArea[]): AboutLine {
  for (const { text, source } of textsOf(i.origin)) {
    const propertySubType = kindIn(text);
    if (propertySubType) return fileLine("kind", { propertySubType }, source, text);
  }
  const column = columnOf(i.columns, "Unit.propertySubType");
  const words = column ? [...wordsOf(i.rows, column.index)] : [];
  const read = words.map(([key]) => KIND_WORDS.find((w) => fold(w.name) === key)?.kind ?? null);
  const kinds = new Set(read);
  const [only] = kinds;
  if (kinds.size === 1 && only)
    return fileLine("kind", { propertySubType: only }, "values", examples(words.map(([, t]) => t)));
  // The file writes kinds of its own that do not agree: what past imports were about says nothing here.
  const past = words.length > 0 ? null : agreed(areas, (a) => a.propertySubType);
  return past ? fileLine("kind", { propertySubType: past }, "work-area", "") : blank("kind");
}

const columnOf = (columns: readonly ColumnMatch[], target: string) =>
  columns.find((c) => c.target && "standard" in c.target && c.target.standard === target);

/** No unit for the file, and the one of the last import still known: it holds a closing price against the asking prices. */
const onlyBefore = (
  priceBefore: PriceUnit,
  source: "work-area" | "person" = "work-area",
): ImportContext => ({ scope: "file", priceBefore, source });

/** The contexts of a line without what an earlier import left: its project is another one, or nobody confirmed it. */
const withoutPast = (contexts: readonly ImportContext[]): ImportContext[] =>
  contexts.flatMap(({ priceBefore, ...own }) =>
    own.source === "work-area" || (priceBefore && !own.priceUnit) ? [] : [own],
  );

/**
 * What the price column says of its own unit, by its header and then by its numbers; null when it says nothing. `past` is
 * the unit of an earlier import. Against another unit than đồng, a number is seen to be in full in every spelling, and the
 * line that speaks against it keeps it as `priceBefore`; without one the column is read as it always was.
 */
function priceOfColumn(
  column: ColumnMatch,
  rows: GuessInput["rows"],
  past: PriceUnit | undefined,
): AboutLine | null {
  const before = past === "Dong" ? undefined : past;
  // A number past the ceiling is no price, but a column of them is still written in full.
  const inFull = (t: string) => (before ? (bareInFull(t) ?? longNumber(t)) : null);
  const numberOf = (t: string) => inFull(t) ?? readNumber(t);
  const cells = rows.map((r) => wordsAt(r, column.index)).filter((t) => t !== "");
  const bare = cells.filter((t) => numberOf(t) !== null);
  // The rule the price column is read by (column-facts.ts): a header with a word it does not know leaves it to the person.
  const { sure, unit: said } = readPriceHeader(column.header);
  if (!sure) return { ...blank("priceUnit"), contexts: past ? [onlyBefore(past)] : [] };
  // So is this evidence. It stands over «đồng» in the header, which many files write above prices in billions.
  const isUnitOpen = before === undefined && isRememberedUnder(column.header);
  const inBillions = countsInBillions(cells, isUnitOpen);
  // «Đồng» is kept too, though it doubts nothing: a file that forgot it would pass for a first import.
  const kept = past ? { priceBefore: past } : {};
  if (inBillions && (said === null || said === "Dong"))
    return fileLine("priceUnit", { priceUnit: "Billion", ...kept }, "values", examples(bare));
  if (said)
    return fileLine(
      "priceUnit",
      { priceUnit: said, ...kept },
      "column",
      examples(bare),
      column.header,
    );
  if (bare.filter((t) => numberOf(t)! >= FULL_PRICE).length * 2 > cells.length)
    return fileLine("priceUnit", { priceUnit: "Dong", ...kept }, "values", examples(bare));
  return null;
}

function priceLine(i: GuessInput, areas: readonly WorkArea[]): AboutLine {
  const column = columnOf(i.columns, "Listing.listPrice");
  const past = pastPrice(areas);
  return (column && priceOfColumn(column, i.rows, past.contexts[0]?.priceUnit)) ?? past;
}

/**
 * The settled contexts for the columns as they stand now. The first step settles the price unit, and the price column may
 * be found only on the second: a unit nobody said then gives way to what that column says. What past imports said stands
 * when the column says nothing; a unit read from another column does not. A person who took the unit back is heard: only
 * the numbers under a header that names no unit are looked at again, for the remembered one to ask about them.
 */
export function pricedByColumn(
  settled: readonly ImportContext[],
  columns: readonly ColumnMatch[],
  rows: GuessInput["rows"],
): ImportContext[] {
  const column = columnOf(columns, "Listing.listPrice");
  if (!column) return [...settled];
  return settled.flatMap((c) => {
    if ((c.priceUnit ?? c.priceBefore) === undefined) return [c];
    if (c.source === "person") {
      if (!c.priceBefore) return [c];
      const left = onlyBefore(c.priceBefore, "person");
      const own = isRememberedUnder(column.header) && priceOfColumn(column, rows, c.priceBefore);
      return own ? own.contexts.map((x) => ({ ...x, source: "person" })) : [left];
    }
    // Read again, a context that already gave way still knows what it gave way from.
    const remembered = c.source === "work-area" ? c.priceUnit : undefined;
    const past = remembered ?? c.priceBefore;
    const own = priceOfColumn(column, rows, past);
    if (own) return own.contexts;
    return past ? [{ scope: "file", priceUnit: past, source: "work-area" as const }] : [];
  });
}

function pastPrice(areas: readonly WorkArea[]): AboutLine {
  const priceUnit = newestFirst(areas).find((a) => a.priceUnit)?.priceUnit;
  return priceUnit ? fileLine("priceUnit", { priceUnit }, "work-area", "") : blank("priceUnit");
}

// ---- what a person says ---------------------------------------------------------------------------------------------------

/** One line after its answer. */
function answeredLine(l: AboutLine, a: AboutAnswer): AboutLine {
  const said = { source: "person", why: "answered" } as const;
  if (a === "yes")
    return {
      ...l,
      ...said,
      mark: "fixed",
      contexts: l.contexts.map(({ priceBefore: _past, ...c }) => ({ ...c, source: "person" })),
    };
  const [field, value] = a === "other" ? ["project", null] : Object.entries(a)[0]!;
  // Taking back the unit the numbers show says no other: the one of the last import still asks about them.
  const kept = field === "priceUnit" && value === null ? l.contexts[0]?.priceBefore : undefined;
  // A remembered «đồng» asks about nothing, so with the unit taken back it has nothing left to say.
  const before = kept === "Dong" ? undefined : kept;
  if (before) return { ...l, ...said, contexts: [onlyBefore(before, "person")], mark: "keep" };
  // The words of a column that names each phân khu are answered by one name for the whole file.
  const reach: ImportContext[] =
    l.contexts.length > 0 && field === "project"
      ? l.contexts
      : [{ scope: "file", source: "person" }];
  // A sheet or a column a person leaves empty still keeps its rows out of the file's project.
  const contexts = reach.flatMap((c): ImportContext[] =>
    value === null && c.scope === "file" ? [] : [{ ...c, [field]: value, source: "person" }],
  );
  return a === "other"
    ? { ...l, contexts, mark: "ask", why: "other" }
    : { ...l, ...said, contexts, mark: value === null ? "keep" : "fixed" };
}

const projectSaid = (l: AboutLine | undefined) => l?.contexts[0]?.project ?? null;

/**
 * The block after a person's answers. Another project for the file takes away what followed from the first one: what the
 * company's work areas said, and a phân khu read in the file's words. The next preview guesses them again.
 */
export function answered(lines: readonly AboutLine[], answers: AboutAnswers): AboutLine[] {
  const before = projectSaid(lines.find((l) => l.id === "project"));
  const out = lines.map((l) => {
    const a = Object.hasOwn(answers, l.id) ? answers[l.id] : undefined;
    return a === undefined ? l : answeredLine(l, a);
  });
  const after = projectSaid(out.find((l) => l.id === "project"));
  if (before === after || (before && after && sameProject(before.choice, after.choice))) return out;
  return out.map((l) => {
    if (l.field === "project" || l.contexts.length === 0) return l;
    const isRead = l.field === "complex" && l.source !== "column" && l.source !== "person";
    const contexts = isRead ? [] : withoutPast(l.contexts);
    return contexts.length > 0 ? { ...l, contexts } : blank(l.field);
  });
}

// ---- what is written of it --------------------------------------------------------------------------------------------

/**
 * The contexts an import may write: every line nobody has to answer. A line still asked writes nothing, and one about a
 * sheet or about a name in a column still keeps those rows out of the file's project: nobody has said it is theirs. What
 * only the work areas of an unanswered project say goes too.
 */
export function settledOf(lines: readonly AboutLine[]): ImportContext[] {
  const project = lines.find((l) => l.field === "project" && l.contexts[0]?.scope === "file");
  const open = project?.mark === "ask";
  return lines.flatMap((l) => {
    if (l.mark === "ask")
      return l.contexts.flatMap((c) =>
        c.scope === "file" || c.project === undefined ? [] : [{ ...c, project: null }],
      );
    return open && l.field !== "project" ? withoutPast(l.contexts) : l.contexts;
  });
}

/** What holds for one row: each of the four things from the narrowest place that says it. */
export interface RowContext {
  /** Null: the row names a project nobody knows. */
  project?: ContextProject | null;
  projectSource?: ContextSource;
  complexName?: string;
  complexSource?: ContextSource;
  propertySubType?: ListingPropertySubType;
  kindSource?: ContextSource;
  priceUnit?: PriceUnit;
}

/** The contexts a batch reads its rows by: a sheet and a group are counted from the first row of the batch. */
export const contextsAt = (
  all: readonly ImportContext[],
  rowOffset: number,
  count: number,
): ImportContext[] =>
  all.flatMap((c) => {
    if (c.from === undefined || c.to === undefined) return [c];
    const from = Math.max(c.from - rowOffset, 0);
    const to = Math.min(c.to - rowOffset, count);
    return from < to ? [{ ...c, from, to }] : [];
  });

/** The catalog projects a place stands for: itself, or where the company's own leads. */
const catalogKeysOf = (p: ContextProject): readonly string[] =>
  "subdivisionKey" in p.choice ? [p.choice.subdivisionKey] : (p.leadsTo ?? []);
/**
 * Whether two places are different projects. By their keys when both stand for one of the catalog: two there may have one
 * name, and a project of the company goes by its own name again once its link is taken back (row DT-11). One taken back
 * that led nowhere when the file was opened is none of the catalog's, whatever their names. Any other by name, because a
 * project the company made and a name typed for this file may be the same one.
 */
export function otherProject(a: ContextProject, b: ContextProject): boolean {
  if (sameProject(a.choice, b.choice)) return false;
  const [ofA, ofB] = [catalogKeysOf(a), catalogKeysOf(b)];
  if (ofA.length > 0 && ofB.length > 0) return !ofA.some((key) => ofB.includes(key));
  if ((a.apart && ofB.length > 0) || (b.apart && ofA.length > 0)) return true;
  return projectNameKey(a.name) !== projectNameKey(b.name);
}

const NARROWEST_FIRST = ["group", "column", "sheet", "file"] as const;
const rank = (c: ImportContext) => NARROWEST_FIRST.indexOf(c.scope);
/** Whether two places name one project. */
export const sameContextProject = (a?: ContextProject | null, b?: ContextProject | null) =>
  !!a && !!b && sameProject(a.choice, b.choice);

/** The contexts of one list, ready to be asked row by row: a file may have thousands of names in a column. */
interface ContextIndex {
  /** By column, then by the key of the cell; each with its place in the list, which settles equals. */
  columns: Map<number, Map<string, { at: number; context: ImportContext }[]>>;
  /** Group rows and sheets: they hold from one row to another. */
  spans: ImportContext[];
  file: ImportContext[];
  /** The columns that say this of other rows. */
  projectColumns: Set<number>;
  complexColumns: Set<number>;
}
const indexed = new WeakMap<readonly ImportContext[], ContextIndex>();

function indexOf(all: readonly ImportContext[]): ContextIndex {
  const known = indexed.get(all);
  if (known) return known;
  const index: ContextIndex = {
    columns: new Map(),
    spans: all.filter((c) => c.scope === "group" || c.scope === "sheet"),
    file: all.filter((c) => c.scope === "file"),
    projectColumns: new Set(),
    complexColumns: new Set(),
  };
  all.forEach((context, at) => {
    if (context.scope !== "column" || context.text === undefined) return;
    const column = context.column ?? -1;
    if (context.project !== undefined) index.projectColumns.add(column);
    if (context.complexName !== undefined) index.complexColumns.add(column);
    const byText = index.columns.get(column) ?? new Map<string, never[]>();
    index.columns.set(column, byText);
    byText.set(context.text, [...(byText.get(context.text) ?? []), { at, context }]);
  });
  indexed.set(all, index);
  return index;
}

/** The contexts that hold for a row, the narrowest first. */
function reaching(index: ContextIndex, row: number, cells: readonly string[]): ImportContext[] {
  const ofColumns = [...index.columns]
    .flatMap(([column, byText]) => byText.get(projectNameKey(wordsAt(cells, column))) ?? [])
    .toSorted((a, b) => a.at - b.at)
    .map((c) => c.context);
  const spans = index.spans.filter((c) => row >= (c.from ?? 0) && row < (c.to ?? 0));
  return [...spans, ...ofColumns, ...index.file].toSorted((a, b) => rank(a) - rank(b));
}

/**
 * Whether the row's cell in a column that says this of other rows is a formula's error. It is no empty cell: nothing of a
 * sheet or of the file is filled in there. A column of errors alone says nothing of any row, so it holds nothing back.
 */
const isBrokenHere = (columns: ReadonlySet<number>, cells: readonly string[]) =>
  [...columns].some((column) => isFormulaError(cells[column] ?? ""));

export function contextAt(
  all: readonly ImportContext[],
  row: number,
  cells: readonly string[],
): RowContext {
  const index = indexOf(all);
  const here = reaching(index, row, cells);
  const isWider = (c: ImportContext) => c.scope === "sheet" || c.scope === "file";
  const noProject = isBrokenHere(index.projectColumns, cells);
  const noComplex = isBrokenHere(index.complexColumns, cells);
  const project = here.find((c) => c.project !== undefined && !(noProject && isWider(c)));
  // The phân khu of a wider place belongs to the project of that place, and leaves with it.
  const complex = here.find((c) => {
    if (c.complexName === undefined || (noComplex && isWider(c))) return false;
    if (!project || c.scope === "group" || c.scope === "column") return true;
    const theirs = here.find((w) => w.project !== undefined && rank(w) >= rank(c));
    return project === theirs || sameContextProject(project.project, theirs?.project);
  });
  const kind = here.find((c) => c.propertySubType !== undefined);
  const price = here.find((c) => c.priceUnit !== undefined);
  return {
    ...(project ? { project: project.project!, projectSource: project.source } : {}),
    ...(complex ? { complexName: complex.complexName!, complexSource: complex.source } : {}),
    ...(kind ? { propertySubType: kind.propertySubType!, kindSource: kind.source } : {}),
    ...(price ? { priceUnit: price.priceUnit! } : {}),
  };
}
