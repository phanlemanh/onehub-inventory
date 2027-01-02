// Record ap-quyet-dinh-thiet-ke-0312, AC-7 (E9), ledger row decision:navigation-in-frame: the phone's bottom bar of each role,
// computed from the App Shell's real entry list and the permission table's real rule. The wanted names are written by
// hand from Gate 1 Hỏi-1 (Hôm nay, Bảng hàng, Đã gửi when the role opens them; the company's admin screens and the
// import screen stay in the sheet), never derived from the same function they check. Row 16a (chep-cho-khach Hỏi-3) took
// «Đã gửi» out of the menu until row ZL-8, so no role has it in the bar any more. Row ZL-2 adds «Hộp thư» for the list agent, row ZL-3
// for the team lead and the company admin.
import { describe, expect, it } from "vitest";

import { NAV } from "../../src/app/(app)/nav";
import { bottomBarItems, type NavItem } from "../../src/components/templates/nav-items";
import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { actionVisibility } from "../../src/modules/identity";
import { barProblems } from "../e2e/thanh-duoi-rule";

const permittedFor = (roles: readonly Role[]) => (action: string, mine: boolean) =>
  actionVisibility(roles, action as never, mine) === "show";

const barNames = (items: readonly NavItem[], roles: readonly Role[]) =>
  bottomBarItems(items, roles, permittedFor(roles)).map((i) => i.title);

/** The entry list as it is, and one where Hôm nay, Hộp thư and Đã gửi need the import right, for a role opening Bảng hàng alone. */
const ONLY_INVENTORY: NavItem[] = NAV.map((i) =>
  ["/", "/inbox", "/sent"].includes(i.href) ? { ...i, action: "importListings" } : i,
);

const MATRIX: { roles: Role[]; wanted: string[]; items?: NavItem[]; name?: string }[] = [
  // Row ZL-2 (AC-10): the inbox is third in the bar, for the list agent; row ZL-3 (AC-1): for the team lead and the company admin too.
  { roles: ["ListAgent"], wanted: ["Hôm nay", "Bảng hàng", "Hộp thư"] },
  // Row ZL-8a (AC-1): and for the buyer's agent.
  { roles: ["BuyerAgent"], wanted: ["Hôm nay", "Bảng hàng", "Hộp thư", "Đã gửi"] },
  // Row ZL-8 (AC-7): and what they sent to buyers.
  { roles: ["TeamLead"], wanted: ["Hôm nay", "Bảng hàng", "Hộp thư", "Đã gửi"] },
  // Row 16 d-74: Đã gửi needs listShareLinks; the company admin, and a person with no role, hold none.
  { roles: ["CompanyAdmin"], wanted: ["Hôm nay", "Bảng hàng", "Hộp thư"] },
  { roles: [], wanted: ["Hôm nay", "Bảng hàng"] },
  { roles: ["BuyerAgent"], wanted: ["Bảng hàng"], items: ONLY_INVENTORY, name: "Bảng hàng only" },
];

describe("the bottom bar of each role (AC-7)", () => {
  for (const { roles, wanted, items, name } of MATRIX)
    it(`${name ?? (roles.join("+") || "no role")}: ${wanted.join(", ")}`, () => {
      const names = barNames(items ?? NAV, roles);
      expect(names).toEqual(wanted);
      expect(barProblems(names, wanted)).toEqual([]);
    });

  it("never lists the import screen or a company admin screen, whatever the roles", () => {
    const all: Role[] = ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"];
    const hrefs = bottomBarItems(NAV, all, permittedFor(all)).map((i) => i.href);
    expect(hrefs).toEqual(["/", "/inventory", "/inbox", "/sent"]);
  });

  describe("red direction, same rule", () => {
    it("the import screen in the bar is named", () => {
      const names = ["Hôm nay", "Bảng hàng", "Đã gửi", label("ImportScreen")];
      expect(barProblems(names, ["Hôm nay", "Bảng hàng", "Đã gửi"])).toContain(
        `bottom bar lists ${label("ImportScreen")}`,
      );
    });
    it("six entries are named", () => {
      const six = ["a", "b", "c", "d", "e", "f"];
      expect(barProblems(six, six)).toContain("bottom bar has 6 entries, at most 5");
    });
  });

  it("red direction: a role that the permission table keeps out of a screen loses its entry", () => {
    const gated: NavItem[] = [
      { href: "/", title: "Hôm nay" },
      { href: "/inventory", title: "Bảng hàng", action: "importListings" },
      { href: "/sent", title: "Đã gửi" },
    ];
    expect(barNames(gated, [])).toEqual(["Hôm nay", "Đã gửi"]);
  });
});
