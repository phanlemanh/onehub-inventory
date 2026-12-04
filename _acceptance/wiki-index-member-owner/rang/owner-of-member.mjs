// E3 (AC-3): every entity of ontology/entities has exactly one owning module in architecture/modules.yaml, and Member's
// owner is identity, the module whose server code reads the members table company_members (src/modules/identity/members.ts).
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { fail, printRoot, rootFromArgs } from "./lib.mjs";

const NAME = "owner-of-member";
const root = rootFromArgs(process.argv);
printRoot(NAME, root);
const py = `
import json, pathlib, sys, yaml
root = pathlib.Path(sys.argv[1])
mods = yaml.safe_load((root / "architecture/modules.yaml").read_text())["modules"]
owners = {}
for m in mods:
    for e in m.get("owns") or []:
        owners.setdefault(e, []).append(m["name"])
# same rule as tools/repo_ontology.py load_entities: file stem, files starting with _ skipped
ents = sorted(p.stem for p in (root / "ontology/entities").glob("*.y*ml") if not p.name.startswith("_"))
print(json.dumps({"owners": owners, "entities": ents}))
`;
const r = spawnSync("python3", ["-c", py, root], { encoding: "utf8" });
if (r.status !== 0) fail(NAME, `could not read the model: ${r.stderr.slice(0, 300)}`);
const { owners, entities } = JSON.parse(r.stdout);
const none = entities.filter((e) => !owners[e]);
const many = entities.filter((e) => (owners[e] ?? []).length > 1);
if (none.length > 0) fail(NAME, `entities with no owner: ${none.join(", ")}`);
if (many.length > 0) fail(NAME, `entities with several owners: ${many.join(", ")}`);
if (!entities.includes("Member")) fail(NAME, "ontology/entities has no Member");
if (owners.Member[0] !== "identity") fail(NAME, `Member owned by ${owners.Member[0]}, expected identity`);
const members = join(root, "src/modules/identity/members.ts");
if (!existsSync(members) || !readFileSync(members, "utf8").includes("company_members")) {
  fail(NAME, "src/modules/identity/members.ts does not read company_members");
}
console.log(`${NAME}: ${entities.length} entities, each with one owner; Member owned by identity`);
