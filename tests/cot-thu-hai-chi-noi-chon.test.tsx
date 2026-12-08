// Row IA-3 — the inventory's second column lists places only: «Tất cả hàng», then one group per project with its
// buildings (_acceptance/cot-thu-hai-chi-noi-chon/evals.yaml E1). Each check has a twin that feeds it a wrong column and
// must fail with the pinned message, so a check that never runs cannot pass silently.
import { describe, expect, it } from "vitest";

import { NAV, navFor } from "../src/app/(app)/nav";
import type { NavSection } from "../src/components/templates/app-shell";
import { flattenLinks } from "../src/components/templates/nav-items";

/** A place entry opens the inventory with no parameter, or with the place it names (row 2d's `place=`). */
const PLACE_PARAMS = new Set(["place"]);

/** Throws on the first entry of the column that is not a place: a status shortcut, a saved view, a count. */
function assertPlacesOnly(sections: readonly NavSection[]): void {
  for (const link of sections.flatMap((s) => flattenLinks(s.items))) {
    const url = new URL(link.href, "http://x");
    const params = [...url.searchParams.keys()];
    if (
      url.pathname !== "/inventory" ||
      params.some((p) => !PLACE_PARAMS.has(p)) ||
      /\d/.test(link.title)
    )
      throw new Error(`a non-place entry in the second column: ${link.title} (${link.href})`);
  }
}

function inventorySections(items = NAV): readonly NavSection[] {
  const inventory = items.find((item) => item.href === "/inventory");
  if (!inventory?.sections) throw new Error("no inventory entry with a second column");
  return inventory.sections;
}

const PROJECT: NavSection = {
  title: "[Dự án A]",
  items: [
    {
      href: "/inventory?place=p1",
      title: "[Dự án A]",
      children: [{ href: "/inventory?place=b1", title: "[Toà A]" }],
    },
  ],
};

describe("places only", () => {
  it("the inventory's second column holds «Tất cả hàng» and nothing else before the places", () => {
    const sections = inventorySections();
    expect(sections).toHaveLength(1);
    expect(flattenLinks(sections[0]!.items).map((l) => l.href)).toEqual(["/inventory"]);
    assertPlacesOnly(sections);
  });

  it("the projects follow «Tất cả hàng», and no saved views or status shortcuts join them", () => {
    const sections = inventorySections(navFor({ geography: [PROJECT] }));
    expect(sections).toHaveLength(2);
    expect(sections[1]).toBe(PROJECT);
    assertPlacesOnly(sections);
  });

  it("the check fails on a status shortcut, a saved view and a count", () => {
    const status: NavSection = {
      items: [{ href: "/inventory?status=Active", title: "[Đang bán]" }],
    };
    const view: NavSection = { items: [{ href: "/inventory?view=v1", title: "[Góc nhìn]" }] };
    const count: NavSection = { items: [{ href: "/inventory", title: "Tất cả hàng 12" }] };
    for (const wrong of [status, view, count])
      expect(() => assertPlacesOnly([wrong])).toThrow("a non-place entry in the second column");
    expect(() => assertPlacesOnly([PROJECT])).not.toThrow();
  });
});
