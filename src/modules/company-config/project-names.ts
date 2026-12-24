// The one rule for project names (row DT-5, du-an-cho-khop): which projects a typed text finds, which are only close to
// it, and whether it may become a new project of the company. Pure and browser-safe, so the field, the search door and the
// save read the same rule. Two names are one name when fold() gives them one key. Near names follow the catalog's
// one-keystroke rule (nearCodes), so there is no second rule for «close».
import { foldCode, NEAR_LIMIT, nearCodes } from "@/modules/catalog";

import { LABELS } from "../../generated/labels";

import { fold } from "./rules";

/** The longest name a company may give a project. */
export const PROJECT_NAME_LIMIT = 120;
/** At most this many rows are shown for one typed text. */
const SHOWN = 20;
/** A typed text shorter than this is close to too many names to ask about any. */
const NEAR_FROM = 4;

/** A project a pending unit can belong to: one of the shared catalog, or one the company made. */
export type ProjectOption =
  | {
      source: "catalog";
      subdivisionKey: string;
      name: string;
      /** Its ward, and what else tells it from another catalog project of the same name ({@link projectHints}). */
      hint?: string;
    }
  | {
      source: "company";
      pendingSubdivisionId: string;
      name: string;
      /** The catalog project it is linked to (row DT-11): the unit goes there, and `name` is the company's name of it. */
      linkedTo?: { subdivisionKey: string; name: string };
    };

/** A project of the shared catalog with what its source says of it (row DT-11). For the company's own screens only. */
export interface CatalogProject {
  subdivisionKey: string;
  name: string;
  ward?: string;
  builderName?: string;
  buildingCount?: number;
  /** VNRE's id of it. */
  sourceId?: string;
}

/** What a person chose: a project of the catalog, one the company made, or a name that becomes one at the save. */
export type ProjectChoice =
  { subdivisionKey: string } | { pendingSubdivisionId: string } | { newSubdivisionName: string };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
/** The choice's one key and what its value may be; the name's own rule is projectName. */
const CHOICE: Readonly<Record<string, (v: string) => boolean>> = {
  subdivisionKey: (v) => v.length > 0 && v.length <= 200,
  pendingSubdivisionId: (v) => UUID.test(v),
  newSubdivisionName: (v) => v.length <= 500,
};

/** True for exactly one project in one of the three forms: a body that names two, or anything else, is not a choice. */
export function isProjectChoice(sent: unknown): sent is ProjectChoice {
  if (typeof sent !== "object" || sent === null) return false;
  const [entry, ...others] = Object.entries(sent);
  if (!entry || others.length) return false;
  const [key, value] = entry;
  return Object.hasOwn(CHOICE, key) && typeof value === "string" && CHOICE[key]!(value);
}

export interface ProjectSearch {
  /** Projects whose name holds the typed text, the catalog's first. */
  found: ProjectOption[];
  /** Projects one keystroke away, never one of `found`. */
  near: ProjectOption[];
  /** Projects whose name is the typed text. */
  exact: ProjectOption[];
  /** The typed text may become a new project of the company. */
  canCreate: boolean;
  /** Some projects that hold the typed text were left out. */
  more: boolean;
}

/** The key of a project name: one key, one project of a company. */
export const projectNameKey = (name: string): string => fold(name);

/** Control, format and unpaired characters and line separators: nobody sees them, so two such names look like one. */
const UNSEEN = /[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u;

/** The name as it is kept, or null when it cannot be one: no letter or digit, too long, or a character nobody sees. */
export function projectName(typed: string): string | null {
  const name = typed.normalize("NFC").trim();
  const key = projectNameKey(name);
  if (
    !/[\p{L}\p{N}]/u.test(key) ||
    name.length > PROJECT_NAME_LIMIT ||
    key.length > PROJECT_NAME_LIMIT
  )
    return null;
  return UNSEEN.test(name) ? null : name;
}

/** Every run of whole words of a key, the whole key included. */
function runs(key: string): { code: string }[] {
  const words = key.split(" ");
  return words.flatMap((_, from) =>
    words.slice(from).map((_, n) => ({ code: words.slice(from, from + n + 1).join(" ") })),
  );
}

/**
 * True when the typed key is one keystroke from the name or from some of its words, differs only in separators, or holds
 * the whole name among its words («du an dong xanh 9»).
 */
function isNear(typedKey: string, nameKey: string): boolean {
  if (nameKey.length >= NEAR_FROM && ` ${typedKey} `.includes(` ${nameKey} `)) return true;
  const parts = runs(nameKey);
  const typed = foldCode(typedKey);
  return nearCodes(typedKey, parts).length > 0 || parts.some((p) => foldCode(p.code) === typed);
}

/** The projects one typed text finds among those the company may choose. */
export function searchProjectNames(typed: string, all: readonly ProjectOption[]): ProjectSearch {
  const want = projectNameKey(typed);
  const rank = (key: string) => (key === want ? 0 : key.startsWith(want) ? 1 : 2);
  const sorted = all
    .map((option) => ({ option, key: projectNameKey(option.name) }))
    .sort(
      (a, b) =>
        Number(a.option.source === "company") - Number(b.option.source === "company") ||
        rank(a.key) - rank(b.key) ||
        a.key.localeCompare(b.key, "vi", { numeric: true }),
    );
  const holds = sorted.filter((p) => p.key.includes(want));
  const same = want ? holds.filter((p) => p.key === want) : [];
  // A project of exactly this name is always shown, however many others hold the text.
  const shown = new Set([...same, ...holds.filter((p) => !same.includes(p))].slice(0, SHOWN));
  const near =
    want.length < NEAR_FROM
      ? []
      : sorted.filter((p) => !p.key.includes(want) && isNear(want, p.key)).slice(0, NEAR_LIMIT);
  return {
    found: holds.filter((p) => shown.has(p)).map((p) => p.option),
    near: near.map((p) => p.option),
    exact: same.map((p) => p.option),
    canCreate: same.length === 0 && projectName(typed) !== null,
    more: holds.length > shown.size,
  };
}

/** What may tell two projects of one name apart, the most telling first; the key only when nothing else is known. */
const TELLS: readonly ((p: CatalogProject) => string | undefined)[] = [
  (p) => p.builderName,
  (p) =>
    p.buildingCount
      ? `${p.buildingCount} ${LABELS.Building.pref.toLocaleLowerCase("vi")}`
      : undefined,
  (p) => (p.sourceId ? `mã VNRE ${p.sourceId}` : undefined),
  (p) => p.subdivisionKey,
];

/** What is said after the name of each catalog project, word by word ({@link projectHints}). */
interface ToldProject {
  project: CatalogProject;
  /** Its name as names are compared. */
  name: string;
  words: string[];
}

function toldApart(all: readonly CatalogProject[]): ToldProject[] {
  const rows = all.map((project) => ({
    project,
    name: projectNameKey(project.name),
    words: project.ward ? [project.ward] : [],
  }));
  const reads = (r: ToldProject) => `${r.name}\n${projectNameKey(r.words.join(" · "))}`;
  return TELLS.reduce<ToldProject[]>((now, tell) => {
    const times = new Map<string, number>();
    for (const r of now) times.set(reads(r), (times.get(reads(r)) ?? 0) + 1);
    return now.map((r) => {
      const more = times.get(reads(r))! > 1 ? tell(r.project) : undefined;
      return more ? { ...r, words: [...r.words, more] } : r;
    });
  }, rows);
}
const said = (told: readonly ToldProject[]): Map<string, string> =>
  new Map(
    told
      .filter((r) => r.words.length > 0)
      .map((r) => [r.project.subdivisionKey, r.words.join(" · ")]),
  );

/**
 * The words after a catalog project's name, by its key: its ward whenever it is known, then only as much more as two
 * projects of one name still need to read differently. A project with nothing to say is absent.
 */
export const projectHints = (all: readonly CatalogProject[]): Map<string, string> =>
  said(toldApart(all));

/**
 * The same words for a place with little room, as the list of linked projects: what every project of one name shares is
 * left out, since it tells none of them from another. A name with one project keeps its words, and so do all of a name
 * when one of them would be left with none.
 */
export function projectTells(all: readonly CatalogProject[]): Map<string, string> {
  const told = toldApart(all);
  const byName = new Map<string, ToldProject[]>();
  for (const r of told) byName.set(r.name, [...(byName.get(r.name) ?? []), r]);
  return said(
    told.map((r) => {
      const same = byName.get(r.name)!;
      const own = (x: ToldProject) =>
        x.words.filter((w) => !same.every((other) => other.words.includes(w)));
      return same.length === 1 || same.some((x) => own(x).length === 0)
        ? r
        : { ...r, words: own(r) };
    }),
  );
}
