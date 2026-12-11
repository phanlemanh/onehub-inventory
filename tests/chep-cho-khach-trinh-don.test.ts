// Row 16a (chep-cho-khach) E8, Hỏi-3: «Đã gửi» leaves the menu until row ZL-8; its address still opens. Read from the App
// Shell's real entry list through the permission table's real rule, for each role that used to see it, in the sidebar
// (rail and second columns) and the phone's bottom bar. The screen keeps its page and its register row. A break case puts
// the entry back and the measure names it.
import { existsSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { NAV, navEntries } from "../src/app/(app)/nav";
import { bottomBarItems, visibleNav, type NavItem } from "../src/components/templates/nav-items";
import type { Role } from "../src/generated/ontology";
import { actionVisibility } from "../src/modules/identity";

const permittedFor = (roles: readonly Role[]) => (action: string, mine: boolean) =>
  actionVisibility(roles, action as never, mine) === "show";

/** What of «Đã gửi» a role still finds in the menu: the rail, a second column, or the phone's bar. */
function menuProblems(nav: readonly NavItem[], roles: readonly Role[]): string[] {
  const shown = visibleNav(nav, roles, permittedFor(roles));
  const inMenu = navEntries(shown).some((e) => e.href === "/sent");
  const inBar = bottomBarItems(nav, roles, permittedFor(roles)).some((i) => i.href === "/sent");
  return [
    ...(inMenu ? ["Sent is in the menu"] : []),
    ...(inBar ? ["Sent is in the bottom bar"] : []),
  ];
}

const ROLES: Role[][] = [["BuyerAgent"], ["ListAgent"], ["TeamLead"], ["ListAgent", "TeamLead"]];

describe("trình đơn không còn «Đã gửi» (E8)", () => {
  it.each(ROLES.map((r) => [r.join("+"), r] as const))(
    "%s: no «Đã gửi» in the menu or the bar",
    (_, roles) => {
      expect(menuProblems(NAV, roles)).toEqual([]);
    },
  );

  it("the Sent screen keeps its page and its register row: its address still opens", () => {
    expect(existsSync("src/app/(app)/sent/page.tsx")).toBe(true);
    expect(readFileSync("design/screens.yaml", "utf8")).toMatch(
      /route: \/sent\n(?:.*\n){3}\s+status: built/,
    );
  });

  it("break: the entry put back is named", () => {
    const back: NavItem[] = [
      ...NAV,
      { href: "/sent", title: "Đã gửi", action: "listShareLinks", sections: [] },
    ];
    expect(menuProblems(back, ["BuyerAgent"])).toContain("Sent is in the menu");
  });
});
