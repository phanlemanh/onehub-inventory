// Row 18f (dong-hop-xoa-ca-lop, E9): the red directions of _acceptance/dong-hop-xoa-ca-lop/rang/khong-noi.mjs, the check
// that the tests of rows 18b and 18e are not loosened. Each break is made on a copy of a real test file's source.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import { compare, countOf } from "../_acceptance/dong-hop-xoa-ca-lop/rang/khong-noi.mjs";

const FILE = "src/modules/contacts/ui/erase-paths.test.tsx";
const source = readFileSync(FILE, "utf8");

describe("không nới bài cũ — phép đo của phép đo", () => {
  it("the same source is not loosened", () => {
    expect(compare(FILE, source, source)).toEqual([]);
    expect(countOf(source).cases).toBeGreaterThan(0);
  });

  it("a case removed from erase-paths.test.tsx → 'fewer cases: erase-paths.test.tsx'", () => {
    const at = source.indexOf('\n  it("');
    expect(at, "erase-paths.test.tsx has a case to remove").toBeGreaterThan(0);
    const broken = source.slice(0, at) + source.slice(at).replace('\n  it("', '\n  void ("');
    expect(compare(FILE, source, broken).join("\n")).toContain("fewer cases: erase-paths.test.tsx");
  });

  it("an expect removed, a case skipped, a changed file without a fix line", () => {
    const fewer = source.replace(/expect\(/, "void (");
    expect(compare(FILE, source, fewer).join("\n")).toContain("fewer expect: erase-paths.test.tsx");
    const skipped = source.replace('\n  it("', '\n  it.skip("');
    expect(compare(FILE, source, skipped)).toContain(
      "new skip/todo/only/fails: erase-paths.test.tsx",
    );
    expect(compare(FILE, source, source, { changed: true, named: false })).toEqual([
      "changed without a fix line: erase-paths.test.tsx",
    ]);
  });
});
