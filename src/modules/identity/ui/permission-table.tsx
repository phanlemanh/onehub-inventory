import { SettingsGroup, SettingsRow, SettingsValue } from "@/components/candidate/settings-row";
import type { Role } from "@/generated/ontology";

import type { PermissionGroup } from "../permission-page";
import type { Scope } from "../permissions";

export interface PermissionTableWords {
  /** Each role's name, in the order of the table's columns. */
  roles: readonly { role: Role; name: string }[];
  scopes: Record<Scope, string>;
  /** What a row reads when no role may do the action. */
  none: string;
}

/** The words of one row: each role that may do the action, in column order, with its scope; the others not named. */
export function permissionWords(
  cells: Record<Role, Scope | null>,
  words: PermissionTableWords,
): string {
  const said = words.roles.flatMap(({ role, name }) => {
    const scope = cells[role];
    return scope ? [`${name}: ${words.scopes[scope]}`] : [];
  });
  return said.length > 0 ? said.join(" · ") : words.none;
}

/**
 * The permission table, read only (row 19a, the owner's option A at Hỏi-4): one titled group per entity, one settings
 * row per live action, its value the roles that may do it and at which scope. No button, no field: a cell is changed in
 * ontology/actions.yaml, never here.
 */
export function PermissionTable({
  groups,
  words,
}: {
  groups: PermissionGroup[];
  words: PermissionTableWords;
}) {
  return (
    <div className="flex flex-col gap-6" data-slot="permission-table">
      {groups.map((g) => (
        <section key={g.entity} className="flex flex-col gap-2" data-group={g.entity}>
          <h2 className="text-sm font-medium">{g.title}</h2>
          <SettingsGroup label={g.title}>
            {g.rows.map((r) => (
              <SettingsRow key={r.action} title={r.title} row={r.action}>
                <SettingsValue>{permissionWords(r.cells, words)}</SettingsValue>
              </SettingsRow>
            ))}
          </SettingsGroup>
        </section>
      ))}
    </div>
  );
}
