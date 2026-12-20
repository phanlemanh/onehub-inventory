// Row DT-5 (du-an-cho-khop), eval E1 «project search»: one rule for project names, over a matrix of answers written before
// the code. Pure: the list a company sees goes in, the rows its field shows come out. Pinned messages name the red side.
import { describe, expect, it } from "vitest";

import {
  PROJECT_NAME_LIMIT,
  searchProjectNames,
  type ProjectOption,
} from "@/modules/company-config/project-names";

import matrix from "./fixtures/du-an-cho-khop/ma-tran.json";

const ALL = matrix.all as ProjectOption[];
const idOf = (o: ProjectOption) =>
  o.source === "catalog" ? o.subdivisionKey : o.pendingSubdivisionId;

/** Why an answer differs from the written one, in the words of the eval; null when it does not. */
function difference(c: (typeof matrix.cases)[number]): string | null {
  const got = searchProjectNames(c.typed, ALL);
  const found = got.found.map(idOf);
  const near = got.near.map(idOf);
  if (c.found.length && !found.length)
    return `«${c.typed}» found none, expected ${c.found.join(", ")}`;
  if (c.near.length && !near.length) return `near name «${c.typed}» not asked`;
  const firstCompany = got.found.findIndex((o) => o.source === "company");
  if (firstCompany >= 0 && got.found.slice(firstCompany).some((o) => o.source === "catalog"))
    return "company project listed before the catalog";
  const twins = got.exact.filter((o) => o.source === "catalog").length;
  if (c.exact.length > twins && twins === 1)
    return `1 row for ${c.exact.length} catalog projects named «${got.exact[0]!.name}»`;
  return null;
}

describe("project search", () => {
  it.each(matrix.cases)("$name: «$typed»", (c) => {
    expect(difference(c)).toBeNull();
    const got = searchProjectNames(c.typed, ALL);
    expect({
      found: got.found.map(idOf),
      near: got.near.map(idOf),
      exact: got.exact.map(idOf),
      canCreate: got.canCreate,
    }).toEqual({ found: c.found, near: c.near, exact: c.exact, canCreate: c.canCreate });
  });

  it("two catalog projects of one name say which is which", () => {
    const { exact } = searchProjectNames("Song Sinh Mẫu", ALL);
    expect(exact.map((o) => (o.source === "catalog" ? o.hint : undefined))).toEqual([
      "sinh-doi-a",
      "sinh-doi-b",
    ]);
  });

  it("shows at most 20 rows and says there are more; an exact name is always among them", () => {
    const many: ProjectOption[] = Array.from({ length: 25 }, (_, i) => ({
      source: "catalog",
      subdivisionKey: `khu-${i}`,
      name: `Khu Mẫu số ${i}`,
    }));
    const mine: ProjectOption = {
      source: "company",
      pendingSubdivisionId: "s-khu",
      name: "Khu Mẫu",
    };
    const got = searchProjectNames("khu mẫu", [...many, mine]);
    expect(got.found).toHaveLength(20);
    expect(got.more).toBe(true);
    expect(got.found.at(-1)).toEqual(mine);
    expect(searchProjectNames("khu mẫu số 24", many).more).toBe(false);
  });

  it("offers at most five near names, none of them twice", () => {
    const many: ProjectOption[] = Array.from({ length: 9 }, (_, i) => ({
      source: "catalog",
      subdivisionKey: `rach-${i}`,
      name: `Rạch Mẫu ${i}`,
    }));
    expect(searchProjectNames("rạnh mẫu", many).near).toHaveLength(5);
  });

  it("makes no project of a name too long or with a character nobody sees", () => {
    const longest = "x".repeat(PROJECT_NAME_LIMIT);
    expect(searchProjectNames(longest, ALL).canCreate).toBe(true);
    expect(searchProjectNames(`${longest}x`, ALL).canCreate).toBe(false);
    expect(searchProjectNames("Khu\u0007 Lạ", ALL).canCreate).toBe(false);
    expect(searchProjectNames("Khu\u200B Lạ", ALL).canCreate).toBe(false);
  });
});
