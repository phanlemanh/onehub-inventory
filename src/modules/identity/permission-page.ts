// The permission page of row 19a (decision 0016): every live action of the generated permission table once, grouped by
// the entity it acts on, with each role's scope worked out by the same `allowedScope` the API decides with. Browser-safe
// and pure: the page holds no list of actions and no cell of its own, so the page follows the table by construction.
import { LABELS, type ConceptCode } from "../../generated/labels";
import { ACTIONS, type ActionSpec, type Role } from "../../generated/ontology";
import { allowedScope, type ActionName, type Scope } from "./permissions";
import { ROLES } from "./roles";

/** The permission table's columns: the four roles in the order of ontology/roles.yaml. */
export const ROLE_ORDER: readonly Role[] = ROLES;

/** An action whose button already has a label keeps it (ruling of G at I-0912-2, condition b). */
export const ACTION_LABEL_KEY: Partial<Record<ActionName, ConceptCode>> = {
  inviteMember: "Invite",
  changeMemberRoles: "ChangeRoles",
  addListingPhoto: "AddPhotos",
  removeListingPhoto: "RemovePhoto",
};

export interface PermissionRow {
  action: ActionName;
  title: string;
  cells: Record<Role, Scope | null>;
}

export interface PermissionGroup {
  entity: string;
  title: string;
  rows: PermissionRow[];
}

function labelOf(code: string): string | undefined {
  const entry = (LABELS as Record<string, { pref: string } | undefined>)[code];
  return entry?.pref;
}

/** The action's own label in ontology/labels.yaml; an action without one is a mistake the page refuses to hide. */
export function actionTitle(action: ActionName): string {
  const key = ACTION_LABEL_KEY[action] ?? action.charAt(0).toUpperCase() + action.slice(1);
  const title = labelOf(key);
  if (!title) throw new Error(`missing label for action ${action}`);
  return title;
}

/** Every live action once, grouped by its entity in the order the table first names that entity. */
export function permissionGroups(table: readonly ActionSpec[] = ACTIONS): PermissionGroup[] {
  const groups = new Map<string, PermissionGroup>();
  for (const spec of table) {
    if (spec.status !== "live" || !spec.entity) continue;
    let group = groups.get(spec.entity);
    if (!group) {
      group = { entity: spec.entity, title: labelOf(spec.entity) ?? spec.entity, rows: [] };
      groups.set(spec.entity, group);
    }
    const cells = {} as Record<Role, Scope | null>;
    for (const role of ROLE_ORDER) cells[role] = allowedScope([role], spec.name, table);
    group.rows.push({ action: spec.name, title: actionTitle(spec.name), cells });
  }
  return [...groups.values()];
}
