// Sample data of /proto/bang-quyen-va-nhat-ky (row 19a's scope gate): the permission table is the real generated one,
// the admin log is made up here — no database, no real person (rule personal-data: «[Tên]» only).
import type { ConceptCode } from "@/generated/labels";
import { ACTIONS } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { allowedScope, type ActionName } from "@/modules/identity";
import { ROLES } from "@/modules/identity";

/** The four roles in the order of the permission table's columns. */
export const ROLE_ORDER = ROLES;

/** An action whose button already has a label keeps it (ruling of G at I-0912-2, condition b). */
const ACTION_LABEL_KEY: Partial<Record<ActionName, ConceptCode>> = {
  inviteMember: "Invite",
  changeMemberRoles: "ChangeRoles",
  addListingPhoto: "AddPhotos",
  removeListingPhoto: "RemovePhoto",
};

export function actionLabel(name: ActionName): string {
  const key =
    ACTION_LABEL_KEY[name] ?? ((name.charAt(0).toUpperCase() + name.slice(1)) as ConceptCode);
  return label(key);
}

export type PermissionCell = "company" | "own" | null;
export type PermissionRow = { action: ActionName; title: string; cells: PermissionCell[] };
export type PermissionGroup = { entity: string; title: string; rows: PermissionRow[] };

/** Every live action once, grouped by its entity in the order the table first names it. */
export function permissionGroups(): PermissionGroup[] {
  const groups = new Map<string, PermissionGroup>();
  for (const spec of ACTIONS) {
    if (spec.status !== "live") continue;
    const entity = spec.entity;
    if (!entity) continue;
    const group = groups.get(entity) ?? { entity, title: label(entity as ConceptCode), rows: [] };
    groups.set(entity, group);
    group.rows.push({
      action: spec.name,
      title: actionLabel(spec.name),
      cells: ROLE_ORDER.map((role) => allowedScope([role], spec.name)),
    });
  }
  return [...groups.values()];
}

export function scopeWord(cell: PermissionCell | undefined): string {
  if (cell === "company") return label("ScopeCompany");
  if (cell === "own") return label("ScopeOwn");
  return "";
}

/** The sentences of the prototype that are not a concept's name. */
export const PROTO_COPY = {
  none: "Không",
  kinds: { all: "Tất cả", roles: "Vai", config: "Cấu hình", reveal: "Mở số" },
  more: "Xem thêm",
  empty: "Chưa có việc nào được ghi.",
  emptyKind: "Chưa có việc nào thuộc loại này.",
  error: "Chưa tải được nhật ký — máy chủ báo lỗi. Bạn thử lại sau ít phút.",
  loadingMore: "Đang tải thêm…",
  system: "Hệ thống",
  options: "Lối",
  when: "Lúc",
  who: "Người làm",
  what: "Việc",
  kind: "Loại",
} as const;

export type LogKind = keyof typeof PROTO_COPY.kinds;
export type LogEntry = {
  id: string;
  day: string;
  time: string;
  kind: Exclude<LogKind, "all">;
  who: string | null;
  role: string | null;
  what: string;
};

/** Twelve made-up events over three days, newest first. */
export function sampleLog(): LogEntry[] {
  const admin = label("CompanyAdmin");
  const lead = label("TeamLead");
  const list = label("ListAgent");
  const roles = (r: ConceptCode[]) => r.map((x) => label(x)).join(", ");
  const unit = label("Unit");
  const rows: Omit<LogEntry, "id">[] = [
    {
      day: "09/12/2026",
      time: "10:42",
      kind: "reveal",
      who: "[Tên] 01",
      role: list,
      what: `${label("ViewOwnerPhone")} · ${unit} A-12-03`,
    },
    {
      day: "09/12/2026",
      time: "10:15",
      kind: "roles",
      who: "[Tên] 04",
      role: admin,
      what: `${label("ChangeRoles")} [Tên] Mới 01: ${roles(["BuyerAgent"])} → ${roles(["BuyerAgent", "TeamLead"])}`,
    },
    {
      day: "09/12/2026",
      time: "09:58",
      kind: "roles",
      who: "[Tên] 04",
      role: admin,
      what: `${label("Invite")} [Tên] Mới 01 · ${roles(["BuyerAgent"])}`,
    },
    {
      day: "09/12/2026",
      time: "09:30",
      kind: "config",
      who: "[Tên] 04",
      role: admin,
      what: `${label("SetFeeSchedule")} · 15/12/2026`,
    },
    {
      day: "08/12/2026",
      time: "17:20",
      kind: "reveal",
      who: "[Tên] 03",
      role: lead,
      what: `${label("ViewContacts")} · ${label("RevealOwnerPhone")}`,
    },
    {
      day: "08/12/2026",
      time: "16:05",
      kind: "config",
      who: "[Tên] 03",
      role: lead,
      what: `${label("AddCompanyLabel")} · view-huong-song`,
    },
    {
      day: "08/12/2026",
      time: "15:44",
      kind: "config",
      who: "[Tên] 04",
      role: admin,
      what: `${label("RetireItem")} · ${label("CompanyLabel")} · goc-cu`,
    },
    {
      day: "08/12/2026",
      time: "11:02",
      kind: "reveal",
      who: "[Tên] 02",
      role: list,
      what: `${label("ViewOwnerPhone")} · ${unit} B-05-11`,
    },
    {
      day: "07/12/2026",
      time: "14:30",
      kind: "config",
      who: "[Tên] 04",
      role: admin,
      what: `${label("SaveCustomField")} · so-tang`,
    },
    {
      day: "07/12/2026",
      time: "09:12",
      kind: "roles",
      who: null,
      role: null,
      what: `${label("Invite")} [Tên] 04 · ${roles(["CompanyAdmin"])}`,
    },
  ];
  return rows.map((r, i) => ({ ...r, id: `e${i + 1}` }));
}
