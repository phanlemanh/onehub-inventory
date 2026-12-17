// The permission page of row 19a reads the generated permission table and nothing else (AC-1, AC-2). The six sample rows
// are written out by hand on purpose: they are the measure the builder is checked against, not a copy the page uses.
import { describe, expect, it } from "vitest";

import { LABELS } from "../../generated/labels";
import { ACTIONS, type ActionSpec, type Role } from "../../generated/ontology";
import { actionTitle, permissionGroups, ROLE_ORDER, type PermissionRow } from "./permission-page";
import { allowedScope, LIVE_ACTIONS } from "./permissions";

const rows = (table?: readonly ActionSpec[]): PermissionRow[] =>
  permissionGroups(table).flatMap((g) => g.rows);

describe("trang quyền", () => {
  it("has one row per live action, no more, no fewer", () => {
    const names = rows().map((r) => r.action);
    expect(new Set(names).size).toBe(names.length);
    expect(new Set(names)).toEqual(new Set(LIVE_ACTIONS.map((a) => a.name)));
  });

  it("orders the columns ListAgent, BuyerAgent, TeamLead, CompanyAdmin", () => {
    expect(ROLE_ORDER).toEqual(["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"]);
  });

  it("gives every cell the scope allowedScope gives that role alone", () => {
    for (const row of rows()) {
      for (const role of ROLE_ORDER) {
        expect(row.cells[role], `cell differs from allowedScope: ${row.action} × ${role}`).toBe(
          allowedScope([role], row.action),
        );
      }
    }
  });

  it("matches the written-out cells of six sample rows", () => {
    const want: Record<string, (string | null)[]> = {
      viewOwnerPhone: ["own", null, "company", null],
      listMembers: [null, null, null, "company"],
      updateListing: ["company", "company", "company", null],
      viewListings: ["company", "company", "company", "company"],
      readOwnRoles: ["own", "own", "own", "own"],
      setFeeSchedule: [null, null, null, "company"],
    };
    const byName = new Map(rows().map((r) => [r.action, r]));
    for (const [action, cells] of Object.entries(want)) {
      const row = byName.get(action as PermissionRow["action"]);
      expect(row, action).toBeDefined();
      expect(
        ROLE_ORDER.map((role: Role) => row!.cells[role]),
        `cell differs from allowedScope: ${action}`,
      ).toEqual(cells);
    }
  });

  it("titles each group with its entity's label and each row with its action's label", () => {
    for (const group of permissionGroups()) {
      expect(group.title).toBe(LABELS[group.entity as keyof typeof LABELS].pref);
      for (const row of group.rows) expect(row.title).toBe(actionTitle(row.action));
    }
    const viewOwnerPhone = rows().find((r) => r.action === "viewOwnerPhone");
    expect(viewOwnerPhone?.title).toBe(LABELS.ViewOwnerPhone.pref);
  });
});

describe("không lệch", () => {
  it("refuses a live action without a label, naming it", () => {
    const probe = { ...ACTIONS[0], name: "probeAction", status: "live" } as unknown as ActionSpec;
    expect(() => permissionGroups([...ACTIONS, probe])).toThrow(/probeAction/);
  });

  it("leaves planned actions out", () => {
    // Row 18b turned removeListing and eraseContactPersonalData live: the page now lists them.
    const names = rows().map((r) => r.action as string);
    expect(names).toContain("removeListing");
    expect(names).toContain("eraseContactPersonalData");
    const planned = ACTIONS.find((a) => a.name === "updateListing")!;
    const table = ACTIONS.map((a) => (a === planned ? { ...a, status: "planned" as const } : a));
    expect(rows(table).map((r) => r.action)).not.toContain("updateListing");
  });

  it("follows a changed cell without any other change", () => {
    const table = ACTIONS.map((a) =>
      a.name === "viewContacts" ? { ...a, scope: { ...a.scope, BuyerAgent: "own" as const } } : a,
    );
    const row = rows(table).find((r) => r.action === "viewContacts");
    expect(row?.cells.BuyerAgent).toBe("own");
  });
});
