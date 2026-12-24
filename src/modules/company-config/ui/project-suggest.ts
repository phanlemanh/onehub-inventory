// What the project field's list shows and what a draft of it sends (row DT-5): the projects found, the catalog's first;
// the near ones under their question; the way to a new project, always last. Pure, so the add-unit draft, the record and the assign
// dialog read one rule. Choosing writes nothing: projectToSend gives the choice to the save that carries it.
import {
  label,
  projectName,
  PROJECT_NAME_LIMIT,
  type ProjectChoice,
  type ProjectOption,
  type ProjectSearch,
} from "../index";

import { PROJECT_COPY } from "./copy";

/** What a person chose in the list; a new name stays only a name until the save. */
export type ProjectPick =
  | { kind: "catalog"; subdivisionKey: string; name: string; hint?: string }
  | { kind: "company"; pendingSubdivisionId: string; name: string }
  | { kind: "new"; name: string };

/** The field as the form keeps it: the text, the row chosen, and the projects whose name is the text. */
export interface ProjectDraft {
  typed: string;
  pick: ProjectPick | null;
  exact: ProjectOption[];
}

export const NO_PROJECT: ProjectDraft = { typed: "", pick: null, exact: [] };

/** Where a search stands, as the unit-code search says it. */
export type ProjectView =
  | { status: "idle" }
  | { status: "waiting" }
  | { status: "slow" }
  | { status: "failed" }
  | { status: "done"; result: ProjectSearch };

export type ProjectRow =
  { key: string; kind: "pick"; pick: ProjectPick; text: string } | { key: string; kind: "retry" };

export interface ProjectRowGroup {
  key: string;
  label: string | null;
  items: readonly ProjectRow[];
}

const SOURCE = { catalog: "InCatalog", company: "CompanyMadeProject" } as const;

export const pickOf = (p: ProjectOption): ProjectPick =>
  p.source === "catalog"
    ? {
        kind: "catalog",
        subdivisionKey: p.subdivisionKey,
        name: p.name,
        ...(p.hint ? { hint: p.hint } : {}),
      }
    : { kind: "company", pendingSubdivisionId: p.pendingSubdivisionId, name: p.name };

/** Which projects a field offers: all of them, or the shared catalog's alone (row DT-11), where nothing can be made. */
export type ProjectScope = "all" | "catalog";
const inScope = (list: readonly ProjectOption[], scope: ProjectScope): ProjectOption[] =>
  list.filter((p) => scope === "all" || p.source === "catalog");
/** The projects whose name is the typed text, of those the field offers. */
export const exactIn = (result: ProjectSearch, scope: ProjectScope): ProjectOption[] =>
  inScope(result.exact, scope);

/**
 * «Tên · its source», and what tells it from another of the same name. A project the company made and linked is in the
 * catalog under another name, so its row says both; what is sent stays the company's, and the unit remembers it.
 */
function optionRow(p: ProjectOption, scope: ProjectScope = "all"): ProjectRow {
  const id = p.source === "catalog" ? p.subdivisionKey : p.pendingSubdivisionId;
  const hint = p.source === "catalog" ? p.hint : undefined;
  const source =
    p.source === "company" && p.linkedTo
      ? PROJECT_COPY.inCatalogAs(p.linkedTo.name)
      : label(SOURCE[p.source]);
  return {
    key: `${p.source}:${id}`,
    kind: "pick",
    pick: pickOf(p),
    text: [p.name, scope === "all" && source, hint].filter(Boolean).join(" · "),
  };
}

/** The groups of the list for one typed text. */
export function projectRows(
  view: ProjectView,
  typed: string,
  scope: ProjectScope = "all",
): readonly ProjectRowGroup[] {
  if (view.status === "failed")
    return [{ key: "retry", label: null, items: [{ key: "retry", kind: "retry" }] }];
  if (view.status !== "done") return [];
  const { found, near, canCreate } = view.result;
  if (scope === "catalog") {
    // One source, so the group says it once and each row is the name and what tells it apart.
    const items = inScope([...found, ...near], scope).map((p) => optionRow(p, scope));
    return items.length ? [{ key: "catalog", label: label("InCatalog"), items }] : [];
  }
  const name = canCreate ? projectName(typed) : null;
  const create: ProjectRow[] = name
    ? [
        {
          key: "new",
          kind: "pick",
          pick: { kind: "new", name },
          text: near.length ? PROJECT_COPY.notThisOne(name) : PROJECT_COPY.create(name),
        },
      ]
    : [];
  return [
    { key: "found", label: null, items: found.map((p) => optionRow(p)) },
    {
      key: "near",
      label: near.length ? PROJECT_COPY.isItThis : null,
      items: [...near.map((p) => optionRow(p)), ...create],
    },
  ].filter((g) => g.items.length > 0);
}

/** The line at the top of the list, or null. */
export function projectStatus(
  view: ProjectView,
  typed: string,
  scope: ProjectScope = "all",
): string | null {
  if (typed.trim().length > PROJECT_NAME_LIMIT) return PROJECT_COPY.tooLong(PROJECT_NAME_LIMIT);
  if (view.status === "slow") return PROJECT_COPY.searching;
  if (view.status === "failed") return PROJECT_COPY.searchFailed;
  if (view.status !== "done") return null;
  const { found, near, more } = view.result;
  if (more) return PROJECT_COPY.more;
  if (inScope([...found, ...near], scope).length) return null;
  if (scope === "catalog" && !typed.trim()) return PROJECT_COPY.typeToFind;
  return typed.trim() ? PROJECT_COPY.none(typed.trim()) : PROJECT_COPY.noneYet;
}

/**
 * What the save sends: nothing for a blank field, the row chosen, or the one project whose name is the text. Any other
 * text is not a project: the person chooses a row or leaves the field blank, so a typing slip never makes a project.
 */
export function projectToSend(
  d: ProjectDraft,
): { ok: true; choice?: ProjectChoice } | { ok: false; message: string } {
  if (!d.typed.trim()) return { ok: true };
  const pick = d.pick ?? (d.exact.length === 1 ? pickOf(d.exact[0]!) : null);
  if (!pick) return { ok: false, message: PROJECT_COPY.chooseOrBlank };
  switch (pick.kind) {
    case "catalog":
      return { ok: true, choice: { subdivisionKey: pick.subdivisionKey } };
    case "company":
      return { ok: true, choice: { pendingSubdivisionId: pick.pendingSubdivisionId } };
    case "new":
      return { ok: true, choice: { newSubdivisionName: pick.name } };
  }
}

/** Whether two drafts of the field stand for the same thing: an answer of the search alone is no change by the person. */
export const sameProjectDraft = (a: ProjectDraft, b: ProjectDraft): boolean =>
  a.typed === b.typed && a.pick === b.pick;

/** Why the server would not take the project sent, in the person's words; null for any other reason. */
export function projectRefusal(why: unknown): string | null {
  return typeof why === "string" && Object.hasOwn(PROJECT_COPY.refused, why)
    ? PROJECT_COPY.refused[why as keyof typeof PROJECT_COPY.refused]
    : null;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** Whether an answer of the search has its shape; anything else reads as a failed search. */
export function isProjectSearch(body: unknown): body is ProjectSearch {
  return (
    isObject(body) &&
    [body.found, body.near, body.exact].every(
      (list) =>
        Array.isArray(list) &&
        list.every(
          (p) =>
            isObject(p) &&
            typeof p.name === "string" &&
            (p.source === "catalog" || p.source === "company"),
        ),
    ) &&
    typeof body.canCreate === "boolean"
  );
}
