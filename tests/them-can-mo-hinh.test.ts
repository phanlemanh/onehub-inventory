// Roadmap row 12 (them-can), AC-10 / E16: the business model says what adding a unit means. The shared catalog is never
// added to by a company (owner's answer at the scope gate, them-can#d-20261129T140306Z-45); a unit added by hand is the
// company's pending unit, added through the company-layer action; the catalog has its glossary entry. The API door of adding a listing
// joins this file with the door itself (plan step A3). Each case reads the files the model is written in, so a changed file turns it red.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const root = join(__dirname, "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");
/** The `them:` entry of an entity's lifecycle block, as written. */
const addEntry = (entity: string) => {
  const text = read(`ontology/entities/${entity}.yaml`);
  const block = text.slice(text.indexOf("vong_doi:"));
  const start = block.indexOf("  them:");
  const next = block.slice(start + 1).search(/\n {2}[a-z_]+:/);
  return block.slice(start, next < 0 ? undefined : start + 1 + next);
};

describe("them-can · mô hình nghiệp vụ (AC-10)", () => {
  it("the catalog unit is never added by a company, with the scope gate's approval line", () => {
    const entry = addEntry("Unit");
    expect(entry).toMatch(/khong:/);
    expect(entry).toMatch(/duyet: "them-can#d-20261129T141448Z-51"/);
  });

  it("a pending unit is added through the company-layer action", () => {
    expect(addEntry("PendingUnit")).toMatch(/them: \{ co: addCompanyLayer \}/);
  });

  it("the glossary has Catalog, shown as Danh mục", () => {
    expect(read("ontology/glossary.md")).toMatch(/^\| `Catalog` \|.*\| Danh mục \|$/m);
  });
});
