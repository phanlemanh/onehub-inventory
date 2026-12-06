// Row 13 (so-chu-nha, E10): the business model of the owner of a unit. The three owner actions are live with their api and
// db doors and the cells approved at the scope gate (Hỏi-1, 2026-12-05); the life cycle of ListingOwner points at them;
// OwnerPhoneReveal is a concept of the model; the module map carries the two approved edges (decision 0063).
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
// The repo's own YAML reader (tools/repo_ontology.py), as tests/link-types.test.ts does: no new dependency.
const parse = (rel: string, root = ROOT): unknown =>
  JSON.parse(
    execFileSync(
      "python3",
      [
        "-c",
        "import json,sys;from pathlib import Path;sys.path.insert(0,sys.argv[2]+'/tools');from repo_ontology import load_yaml_file;print(json.dumps(load_yaml_file(Path(sys.argv[1]))))",
        join(root, rel),
        ROOT,
      ],
      { encoding: "utf8" },
    ),
  );

type Action = {
  name: string;
  status: string;
  scope?: Record<string, string>;
  doors?: { api?: string[]; db?: string[] };
};
type Model = {
  actions: Action[];
  life: Record<string, { co?: string; hang?: string }>;
  modules: { name: string; depends_on?: string[] }[];
  revealFile: boolean;
};

// Written before the code: the three rows of Hỏi-1, each live with both doors.
const OWNER_ACTIONS: Record<string, Record<string, string>> = {
  viewOwnerPhone: { ListAgent: "own", TeamLead: "company" },
  addListingOwner: { ListAgent: "own", TeamLead: "company" },
  removeListingOwner: { ListAgent: "own", TeamLead: "company" },
};
const LIFE: Record<string, string> = {
  them: "addListingOwner",
  xem: "viewOwnerPhone",
  go: "removeListingOwner",
};
const EDGES: [string, string][] = [
  ["listings", "contacts"],
  ["contacts", "identity"],
];

function load(root = ROOT): Model {
  const actions = (parse("ontology/actions.yaml", root) as { actions: Action[] }).actions;
  const owner = parse("ontology/entities/ListingOwner.yaml", root) as {
    vong_doi: Record<string, { co?: string; hang?: string }>;
  };
  const map = parse("architecture/modules.yaml", root) as Model["modules"] extends infer M
    ? { modules: M }
    : never;
  return {
    actions,
    life: owner.vong_doi,
    modules: map.modules,
    revealFile: existsSync(join(root, "ontology/entities/OwnerPhoneReveal.yaml")),
  };
}

function checkModel(m: Model): string[] {
  const errors: string[] = [];
  for (const [name, cells] of Object.entries(OWNER_ACTIONS)) {
    const a = m.actions.find((x) => x.name === name);
    if (!a) {
      errors.push(`${name} missing`);
      continue;
    }
    if (a.status !== "live") errors.push(`${name} not live`);
    if (!a.doors?.api?.length) errors.push(`${name} has no api door`);
    if (!a.doors?.db?.length) errors.push(`${name} has no db door`);
    if (JSON.stringify(a.scope ?? {}) !== JSON.stringify(cells))
      errors.push(`${name} cells ${JSON.stringify(a.scope ?? {})}`);
  }
  for (const [cell, action] of Object.entries(LIFE)) {
    const got = m.life[cell];
    if (got?.co !== action) errors.push(`ListingOwner.${cell} does not point at ${action}`);
    if (got?.hang !== undefined) errors.push(`ListingOwner.${cell} still waits on row ${got.hang}`);
  }
  if (!m.revealFile) errors.push("OwnerPhoneReveal missing");
  for (const [from, to] of EDGES)
    if (!m.modules.find((x) => x.name === from)?.depends_on?.includes(to))
      errors.push(`${from} does not depend on ${to}`);
  if (m.modules.find((x) => x.name === "contacts")?.depends_on?.includes("listings"))
    errors.push("contacts depends on listings (cycle)");
  return errors;
}

describe("so-chu-nha-mo-hinh (E10)", () => {
  it("the three owner actions are live with both doors and the Hỏi-1 cells; life cycle, concept and edges in place", () => {
    expect(checkModel(load())).toEqual([]);
  });

  it("red: viewOwnerPhone left planned is named", () => {
    const m = load();
    m.actions = m.actions.map((a) =>
      a.name === "viewOwnerPhone" ? { ...a, status: "planned" } : a,
    );
    expect(checkModel(m)).toEqual(["viewOwnerPhone not live"]);
  });

  it("red: a wrong cell, a life cell still waiting on a row and a missing edge are named", () => {
    const m = load();
    m.actions = m.actions.map((a) =>
      a.name === "addListingOwner"
        ? { ...a, scope: { ListAgent: "company", TeamLead: "company" } }
        : a,
    );
    m.life = { ...m.life, go: { co: "removeListingOwner", hang: "13" } };
    m.modules = m.modules.map((x) => (x.name === "listings" ? { ...x, depends_on: [] } : x));
    expect(checkModel(m)).toEqual([
      'addListingOwner cells {"ListAgent":"company","TeamLead":"company"}',
      "ListingOwner.go still waits on row 13",
      "listings does not depend on contacts",
    ]);
  });

  it("red: without the listings → contacts edge the boundary check names the import of the owner part", () => {
    const dir = tempDir("so-chu-nha-bien-");
    for (const part of ["architecture", "ontology", "src", "tools"])
      cpSync(join(ROOT, part), join(dir, part), { recursive: true });
    const run = () =>
      spawnSync("python3", ["tools/boundaries.py", "--root", dir], { cwd: dir, encoding: "utf8" });
    expect(run().status, "đối chứng: bản chép nguyên vẹn xanh").toBe(0);
    const file = join(dir, "architecture/modules.yaml");
    const text = readFileSync(file, "utf8");
    const broken = text.replace(
      /(- name: listings[\s\S]*?depends_on: \[)([^\]]*)\]/,
      (_, head: string, deps: string) =>
        `${head}${deps
          .split(",")
          .map((d) => d.trim())
          .filter((d) => d !== "contacts")
          .join(", ")}]`,
    );
    expect(broken, "bản phá không đổi được modules.yaml").not.toBe(text);
    writeFileSync(file, broken);
    const r = run();
    expect(r.status).not.toBe(0);
    expect(r.stdout).toMatch(/module 'listings' may not use 'contacts'/);
  });
});
