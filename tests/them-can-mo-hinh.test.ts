// Roadmap row 12 (them-can), AC-10 / E16: the business model says what adding a unit means. The shared catalog is never
// added to by a company (owner's answer at the scope gate, them-can#d-20261129T140306Z-45); a unit added by hand is the
// company's pending unit, added through the company-layer action; the catalog has its glossary entry; adding a listing has
// its API door on createListing (plan step A3). Each case reads the files the model is written in, so a changed file
// turns it red.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { ACTIONS } from "@/generated/ontology";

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

  it("adding a listing has its API door on createListing: list agents their own, team leads the company", () => {
    const create = ACTIONS.find((a) => a.name === "createListing")!;
    expect(create.doors.api).toEqual(["POST /api/v1/listings"]);
    expect(create.scope).toEqual({ ListAgent: "own", TeamLead: "company" });
    expect(read("ontology/actions.yaml")).toMatch(/api: \["POST \/api\/v1\/listings"\]/);
  });

  it("choosing another keeper reads app.import_list_agents(), whose importListings scope equals createListing's", () => {
    const scope = (name: string) => ACTIONS.find((a) => a.name === name)!.scope;
    expect(scope("importListings")).toEqual(scope("createListing"));
  });
});
