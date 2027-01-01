// Row 16a (chep-cho-khach) E8, Hỏi-3: «Đã gửi» left the menu until row ZL-8, which is here: it is back for whoever sends to a buyer
// through the brokerage's own account, and for nobody else (gui-can-qua-zalo-cua-san, AC-7). Read from the App
// Shell's real entry list through the permission table's real rule, for each role, in the sidebar
// (rail and second columns) and the phone's bottom bar. The screen keeps its page and its register row. A break case puts
// the entry of before back and the measure names it.
import { readFileSync } from "node:fs";

import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

// Round 3 t12: «its address still opens» is measured on the Sent page itself, not on a file existing. No database here:
// the page reads the sample company, as /sent does off production.
vi.mock("server-only", () => ({}));
vi.mock("../src/modules/identity/server", async (orig) => ({
  ...(await orig<object>()),
  databaseConfigured: () => false,
}));
vi.mock("../src/app/(app)/inventory-source", async (orig) => ({
  ...(await orig<object>()),
  inventorySource: async () => ({
    kind: "ready",
    data: { current: [], earlier: [], listingUnits: [], units: [], keepers: {} },
    live: false,
  }),
}));

import SentPage from "../src/app/(app)/sent/page";
import { PageState } from "../src/components/templates/page-state";
import { SentScreen } from "../src/modules/messaging/ui";

import { NAV, navEntries } from "../src/app/(app)/nav";
import { bottomBarItems, visibleNav, type NavItem } from "../src/components/templates/nav-items";
import type { Role } from "../src/generated/ontology";
import { actionVisibility } from "../src/modules/identity";

const permittedFor = (roles: readonly Role[]) => (action: string, mine: boolean) =>
  actionVisibility(roles, action as never, mine) === "show";

/** Where a role finds «Đã gửi»: the menu (the rail or a second column), and the phone's bar. */
function sentIn(nav: readonly NavItem[], roles: readonly Role[]): string[] {
  const shown = visibleNav(nav, roles, permittedFor(roles));
  const inMenu = navEntries(shown).some((e) => e.href === "/sent");
  const inBar = bottomBarItems(nav, roles, permittedFor(roles)).some((i) => i.href === "/sent");
  return [
    ...(inMenu ? ["Sent is in the menu"] : []),
    ...(inBar ? ["Sent is in the bottom bar"] : []),
  ];
}

const BOTH = ["Sent is in the menu", "Sent is in the bottom bar"];
const ROLES: [Role[], string[]][] = [
  [["BuyerAgent"], BOTH],
  [["TeamLead"], BOTH],
  [["ListAgent", "TeamLead"], BOTH],
  [["ListAgent", "BuyerAgent"], BOTH],
  [["ListAgent"], []],
  [["CompanyAdmin"], []],
  [[], []],
];

describe("«Đã gửi» trong trình đơn, theo vai (E8)", () => {
  it.each(ROLES.map(([roles, where]) => [roles.join("+") || "no role", roles, where] as const))(
    "%s",
    (who, roles, where) => {
      expect(sentIn(NAV, roles), `«Đã gửi» is not where ${who} should find it`).toEqual(where);
    },
  );

  it("the Sent screen keeps its page and its register row: its address still opens", async () => {
    const tree = (await SentPage({ searchParams: Promise.resolve({}) })) as ReactElement;
    const parts = [tree, ...[(tree.props as { children?: unknown }).children].flat()].filter(
      (x): x is ReactElement => typeof x === "object" && x !== null && "type" in x,
    );
    expect(
      parts.some((x) => x.type === PageState),
      "/sent answers a page state instead of its screen",
    ).toBe(false);
    expect(
      parts.some((x) => x.type === SentScreen),
      "/sent does not draw the Sent list",
    ).toBe(true);
    expect(readFileSync("design/screens.yaml", "utf8")).toMatch(
      /route: \/sent\n(?:.*\n){3}\s+status: built/,
    );
  });

  it("break: the entry of before, which a list agent saw, is named", () => {
    const back: NavItem[] = [
      ...NAV.filter((item) => item.href !== "/sent"),
      { href: "/sent", title: "Đã gửi", action: "listShareLinks", sections: [] },
    ];
    expect(sentIn(back, ["ListAgent"])).toContain("Sent is in the menu");
  });
});
