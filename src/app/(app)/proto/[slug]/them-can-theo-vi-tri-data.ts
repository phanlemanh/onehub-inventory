// Sample places of the prototype /proto/them-can-theo-vi-tri (row DT-6, scope gate): made-up units of three projects,
// one of them made by the company, so each way to point at a place can be clicked through without a server.
import { SAMPLE_SUBDIVISIONS } from "@/modules/catalog";
import { label } from "@/modules/company-config";

export interface Place {
  code: string;
  project: string;
  building: string;
  unit: string;
  kind: string;
  inCatalog: boolean;
  /** Who keeps the open listing of the unit; absent, the unit has none. */
  keeper?: string;
}

/** The three layouts the owner chooses from: a, inside the list; b, three fields only; c, one search and three fields. */
export type Way = "a" | "b" | "c";
export const wayOf = (value: unknown): Way => (value === "a" || value === "b" ? value : "c");

const FLOORS = ["05", "12", "16"];
const STACKS = ["01", "06", "10"];
const LOW_RISE = ["01", "03", "05"];
const COMPANY_PROJECT = "[MAU] Khu đô thị Bến Sông";
const TAKEN: Readonly<Record<string, string>> = { "S1.05-1206": "[Tên] 02" };

const highRise = (project: string, building: string): Place[] =>
  FLOORS.flatMap((floor) =>
    STACKS.map((stack) => {
      const unit = `${floor}${stack}`;
      const code = `${building}-${unit}`;
      return {
        code,
        project,
        building,
        unit,
        kind: label("SubTypeCondominium"),
        inCatalog: true,
        ...(TAKEN[code] ? { keeper: TAKEN[code] } : {}),
      };
    }),
  );

const lowRise = (project: string, inCatalog: boolean): Place[] =>
  LOW_RISE.map((unit) => ({
    code: `LK01-${unit}`,
    project,
    building: "LK01",
    unit,
    kind: label("SubTypeTownhouse"),
    inCatalog,
  }));

export const PLACES: readonly Place[] = [
  ...SAMPLE_SUBDIVISIONS.flatMap((p) => p.buildings.flatMap((b) => highRise(p.name, b.code))),
  ...SAMPLE_SUBDIVISIONS.slice(0, 2).flatMap((p) => lowRise(p.name, true)),
  ...lowRise(COMPANY_PROJECT, false),
];

const DIACRITICS = /[\u0300-\u036f]/g;
const fold = (text: string): string =>
  text.normalize("NFD").replace(DIACRITICS, "").replace(/đ/gi, "d").toLowerCase().trim();

/** Every word of the text is in the haystack, in any order, with or without marks. */
const hasWords = (haystack: string, text: string): boolean => {
  const held = fold(haystack);
  return fold(text)
    .split(/\s+/)
    .every((word) => held.includes(word));
};

const unique = (values: readonly string[]): string[] => [...new Set(values)];

export const unitsLike = (text: string): Place[] =>
  text.trim()
    ? PLACES.filter((p) => hasWords(`${p.code} ${p.project} ${p.building} ${p.unit}`, text))
    : [];

export const projectsLike = (text: string): string[] =>
  unique(PLACES.map((p) => p.project)).filter((name) => hasWords(name, text));

export const buildingsOf = (project: string, text = ""): string[] =>
  unique(PLACES.filter((p) => p.project === project).map((p) => p.building)).filter((b) =>
    hasWords(b, text),
  );

export const unitsOf = (project: string, building: string, text = ""): Place[] =>
  PLACES.filter((p) => p.project === project && p.building === building && hasWords(p.unit, text));

/** Buildings the text names, each with its project. */
export const buildingsLike = (text: string): { project: string; building: string }[] =>
  text.trim()
    ? projectsLike("").flatMap((project) =>
        buildingsOf(project)
          .filter((building) => hasWords(`${building} ${project}`, text))
          .map((building) => ({ project, building })),
      )
    : [];
