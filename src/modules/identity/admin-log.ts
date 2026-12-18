// The admin log as people read it (row 19a, decision 0075): the four filters, the cursor of «Xem thêm», and one plain
// sentence per line. Pure: no database, safe in the browser. The lines hold codes only (roles, setting codes, ids);
// the sentence turns them into words from ontology/labels.yaml and names from the company's members list.
import { LABELS, type ConceptCode } from "../../generated/labels";

import { ADMIN_LOG_COPY } from "./admin-log-copy";

export const LOG_FILTERS = ["all", "roles", "config", "phone-reveal"] as const;
export type LogFilter = (typeof LOG_FILTERS)[number];

/**
 * The words of the log's address and of GET /api/v1/admin-log, in English like every query word of the repo (owner,
 * 2026-12-09: «Từ khoá nhật ký: đổi ngay»): `?kind=` filters, «all» being no word at all; `?after=` is the next page.
 */
export const LOG_QUERY = { kind: "kind", after: "after" } as const;
/** The Vietnamese words the log first shipped with on its branch: the API refuses them rather than ignore them. */
export const OLD_LOG_QUERY = ["loai", "sau"] as const;

/** Lines per page of the log, and per «Xem thêm». */
export const LOG_PAGE = 50;

export type AdminEventKind =
  | "member-invited"
  | "member-roles"
  | "member-locked"
  | "member-unlocked"
  | "member-removed"
  | "handover"
  | "handover-undone"
  | "config"
  | "phone-reveal";
/** Rows 18a, 18c: who leaves, is removed or comes back, and whose units and contacts move, are people work — the «Vai» filter keeps them. */
const PEOPLE_KINDS = [
  "member-invited",
  "member-roles",
  "member-locked",
  "member-unlocked",
  "member-removed",
  "handover",
  "handover-undone",
] as const;
export type LogPart = "fees" | "labels" | "fields" | "aliases" | "templates";
export type LogChange = "add" | "edit" | "retire" | "set";

/** The kinds of line each filter keeps. */
export const FILTER_KINDS: Record<LogFilter, readonly AdminEventKind[]> = {
  all: [...PEOPLE_KINDS, "config", "phone-reveal"],
  roles: PEOPLE_KINDS,
  config: ["config"],
  "phone-reveal": ["phone-reveal"],
};

/** `?kind=`: absent is «Tất cả»; anything else not in the list is refused (null). */
export function parseLogFilter(raw: unknown): LogFilter | null {
  if (raw === undefined || raw === null || raw === "") return "all";
  return typeof raw === "string" && (LOG_FILTERS as readonly string[]).includes(raw)
    ? (raw as LogFilter)
    : null;
}

/** Where the next page starts: the last line's exact moment (microseconds, as the database keeps it) and id. */
export interface Cursor {
  at: string;
  id: number;
}

const EXACT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/;

export function encodeCursor(c: Cursor): string {
  return btoa(`${c.at}|${c.id}`).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeCursor(s: string): Cursor | null {
  try {
    const text = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
    const [at, id, ...rest] = text.split("|");
    if (rest.length > 0 || !at || !EXACT.test(at) || !id || !/^\d{1,18}$/.test(id)) return null;
    return { at, id: Number(id) };
  } catch {
    return null;
  }
}

/** One line of the log as the database keeps it, plus the unit code of a reveal's listing. */
export interface AdminLogEntry {
  id: number;
  at: string;
  actor: string | null;
  actorRoles: readonly string[] | null;
  kind: AdminEventKind;
  subjectUser: string | null;
  rolesBefore: readonly string[] | null;
  rolesAfter: readonly string[] | null;
  part: LogPart | null;
  change: LogChange | null;
  item: string | null;
  revealFrom: "unit-record" | "contacts" | null;
  /** The code of the unit a reveal was made on, from the listings module; null when unknown. */
  unitCode: string | null;
  /** Row 18a: a handover's two receivers, and how many units and contacts it moved (or its undo gave back). */
  listingsTo?: string | null;
  contactsTo?: string | null;
  listingsCount?: number | null;
  contactsCount?: number | null;
}

/** One line of the log as the page shows it: no number, no customer name, no e-mail. */
export interface AdminLogView {
  id: number;
  at: string;
  actorName: string;
  /** The actor's roles at the time, in words; null for a person-less line. */
  actorRoles: string | null;
  sentence: string;
}

const word = (code: string): string => LABELS[code as ConceptCode]?.pref ?? code;
const roleWords = (roles: readonly string[] | null) => (roles ?? []).map(word).join(", ");

const PART: Record<LogPart, ConceptCode> = {
  labels: "CompanyLabel",
  fields: "CustomField",
  aliases: "CompanyValueAlias",
  templates: "ImportTemplate",
  fees: "FeeSchedule",
};
/** The add verb a setting already has a button for; the others say the AddCompanyLayer label, then the setting. */
const ADD: Partial<Record<LogPart, ConceptCode>> = {
  labels: "AddCompanyLabel",
  fields: "AddCustomField",
  aliases: "AddValueAlias",
};

function personName(id: string | null, names: ReadonlyMap<string, string>): string {
  if (id === null) return ADMIN_LOG_COPY.system;
  return names.get(id) ?? ADMIN_LOG_COPY.unknown;
}

/** «dd/mm/yyyy» of an ISO day. */
const day = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

function configSentence(e: AdminLogEntry): string {
  const part = e.part!;
  if (part === "fees") return `${word("SetFeeSchedule")} · ${day(e.item ?? "")}`;
  // A label is named by its concept's word; the other settings by their code — never by what a person typed.
  const item = part === "labels" ? word(e.item ?? "") : (e.item ?? "");
  switch (e.change) {
    case "add":
      return ADD[part]
        ? `${word(ADD[part])} · ${item}`
        : `${word("AddCompanyLayer")} · ${word(PART[part])} · ${item}`;
    case "retire":
      return `${word("RetireItem")} · ${word(PART[part])} · ${item}`;
    default:
      return `${word("Edit")} · ${word(PART[part])} · ${item}`;
  }
}

/** HandOverMember, then ListingsReceiver and ContactsReceiver with their counts; a kind it moved none of is left out. */
function handoverSentence(e: AdminLogEntry, names: ReadonlyMap<string, string>): string {
  const parts = [`${word("HandOverMember")} ${personName(e.subjectUser, names)}`];
  if (e.listingsCount)
    parts.push(
      `${word("ListingsReceiver")} ${personName(e.listingsTo ?? null, names)} (${e.listingsCount})`,
    );
  if (e.contactsCount)
    parts.push(
      `${word("ContactsReceiver")} ${personName(e.contactsTo ?? null, names)} (${e.contactsCount})`,
    );
  return parts.join(" · ");
}

/** The plain sentence of one line. */
export function logSentence(e: AdminLogEntry, names: ReadonlyMap<string, string>): string {
  switch (e.kind) {
    case "member-invited":
      return `${word("Invite")} ${personName(e.subjectUser, names)} · ${roleWords(e.rolesAfter)}`;
    case "member-roles":
      return `${word("ChangeRoles")} ${personName(e.subjectUser, names)}: ${roleWords(e.rolesBefore)} → ${roleWords(e.rolesAfter)}`;
    case "member-locked":
      return `${word("LockMember")} ${personName(e.subjectUser, names)}`;
    case "member-unlocked":
      return `${word("UnlockMember")} ${personName(e.subjectUser, names)}`;
    case "member-removed":
      return `${word("RemoveMember")} ${personName(e.subjectUser, names)}`;
    case "handover":
      return handoverSentence(e, names);
    case "handover-undone":
      return `${word("UndoHandover")} ${personName(e.subjectUser, names)} · ${word("Unit")} ${e.listingsCount ?? 0} · ${word("Contact")} ${e.contactsCount ?? 0}`;
    case "config":
      return configSentence(e);
    case "phone-reveal":
      return e.revealFrom === "contacts"
        ? `${word("ViewContacts")} · ${word("RevealOwnerPhone")}`
        : e.unitCode
          ? `${word("ViewOwnerPhone")} · ${word("Unit")} ${e.unitCode}`
          : word("ViewOwnerPhone");
  }
}

/** The line as the page shows it. */
export function logView(e: AdminLogEntry, names: ReadonlyMap<string, string>): AdminLogView {
  return {
    id: e.id,
    at: e.at,
    actorName: personName(e.actor, names),
    actorRoles: e.actor === null ? null : roleWords(e.actorRoles),
    sentence: logSentence(e, names),
  };
}
