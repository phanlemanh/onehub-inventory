// Row BH-3 (cot-trai-mot-kieu), E4: what each role sees in the left columns, as plain data. The pinned table
// tests/cot-trai-mot-kieu-vai.json was written once by this very function on main before the row (the merge base,
// 9b0ef1a9), so the row may change how the column looks and never who sees which entry or in which order.
// Row ZL-2 adds one entry by hand: the inbox under today's screen, for the list agent alone (AC-10).
// Row ZL-8a: the entries come in the order of the role, and the buyer's agent has the inbox, right after the inventory (AC-1).
// Row ZL-8 (AC-7): one entry by hand, what went to buyers, for the buyer's agent and the team lead.
import { navFor } from "../src/app/(app)/nav";
import { flattenLinks, visibleNav, visibleSections } from "../src/components/templates/nav-items";
import type { Role } from "../src/generated/ontology";
import { actionVisibility } from "../src/modules/identity";

/** The four roles of a company, then a session holding none. */
export const ROLE_SETS: readonly { name: string; roles: readonly Role[] }[] = [
  { name: "ListAgent", roles: ["ListAgent"] },
  { name: "BuyerAgent", roles: ["BuyerAgent"] },
  { name: "TeamLead", roles: ["TeamLead"] },
  { name: "CompanyAdmin", roles: ["CompanyAdmin"] },
  { name: "none", roles: [] },
];

/** One rail entry a role sees and, per group of its left column, the addresses of the entries in their order. */
export interface Seen {
  rail: string;
  groups: string[][];
}

export function whatRolesSee(): Record<string, Seen[]> {
  return Object.fromEntries(
    ROLE_SETS.map(({ name, roles }) => {
      const permitted = (action: Parameters<typeof actionVisibility>[1], mine: boolean) =>
        actionVisibility(roles, action, mine) === "show";
      const seen = visibleNav(navFor({ roles }), roles, permitted).map((item) => ({
        rail: item.href,
        groups: visibleSections(item.sections ?? [], permitted).map((s) =>
          flattenLinks(s.items).map((l) => l.href),
        ),
      }));
      return [name, seen];
    }),
  );
}

/**
 * The differences between a role's entries now and the pinned ones, in words: an entry gained, an entry lost, or the
 * same entries in another order. Empty when they are the same.
 */
export function rolesDiffer(pinned: Record<string, Seen[]>, now: Record<string, Seen[]>): string[] {
  const flat = (seen: readonly Seen[]) =>
    seen.flatMap((s) => [
      s.rail,
      ...s.groups.flatMap((g, i) => g.map((h) => `${s.rail}#${i}:${h}`)),
    ]);
  const errors: string[] = [];
  for (const { name } of ROLE_SETS) {
    const was = flat(pinned[name] ?? []);
    const is = flat(now[name] ?? []);
    const before = errors.length;
    for (const h of is)
      if (!was.includes(h)) errors.push(`role ${name} sees ${h} it did not see before`);
    for (const h of was) if (!is.includes(h)) errors.push(`role ${name} no longer sees ${h}`);
    if (errors.length === before) {
      const at = is.findIndex((h, i) => h !== was[i]);
      if (at >= 0) errors.push(`role ${name} order changed at ${is[at]}`);
    }
  }
  return errors;
}
