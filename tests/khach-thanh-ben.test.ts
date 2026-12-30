// The sidebar of a buyer's agent (row ZL-8a, AC-10, eval E10): the inbox is there, right after the inventory; nobody else's order moves.
import { describe, expect, it } from "vitest";

import { NAV, navFor } from "@/app/(app)/nav";
import { visibleNav } from "@/components/templates/nav-items";
import { allowedScope } from "@/modules/identity";
import type { Role } from "@/generated/ontology";

const seen = (...roles: Role[]) =>
  visibleNav(navFor({ roles }), roles, (action) => allowedScope(roles, action) !== null).map(
    (item) => item.href,
  );
const declared = NAV.map((item) => item.href);

describe("the inbox in the sidebar", () => {
  it("stands right after the inventory for whoever holds it as a buyer's agent alone", () => {
    const hrefs = seen("BuyerAgent");
    expect(
      hrefs[hrefs.indexOf("/inventory") + 1],
      "the inbox does not stand right after the inventory",
    ).toBe("/inbox");
    expect(hrefs.filter((href) => href === "/inbox")).toHaveLength(1);
  });

  it.each([[["ListAgent"]], [["TeamLead"]], [["CompanyAdmin"]], [["ListAgent", "BuyerAgent"]]] as [
    Role[],
  ][])("keeps its place for %j", (roles) => {
    expect(navFor({ roles }).map((item) => item.href)).toEqual(declared);
    expect(seen(...roles)).toContain("/inbox");
  });

  it("nobody's roles, nobody's change: the entries are the same ones", () => {
    expect(navFor().map((item) => item.href)).toEqual(declared);
    expect(navFor({ roles: ["BuyerAgent"] }).toSorted(byHref)).toEqual(navFor().toSorted(byHref));
  });
});

const byHref = (a: { href: string }, b: { href: string }) => a.href.localeCompare(b.href);
