// AC-7: the new tools/autonomy.py reads the policy the repository kept (governance/autonomy.yaml, the
// base's) as the base's tool does. Both tools, each loaded on its own, read HEAD's policy and answer
// for: the tier and reason of every tracked file; six sets of paths and their overall tier (CI,
// governance, migrations, product code, docs, the wiki log); a deleted test; a dependency update by a
// bot; the policy's problems; the CODEOWNERS block. Every answer is the same.
// --tool <file> stands in for HEAD's tools/autonomy.py (two-way.mjs).
// Usage: node tier-same.mjs [--root <dir>] [--tool <file>]

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { git, prBase, root, run, show, verdict } from "./lib.mjs";

const NAME = "tier-same";
const dir = root();
const argv = process.argv.slice(2);
const tool = argv.includes("--tool") ? argv[argv.indexOf("--tool") + 1] : null;
const problems = [];

export const SETS = {
  ci: [".github/workflows/ci.yml"],
  governance: ["governance/autonomy.yaml"],
  migrations: ["db/migrations/0999_example.sql"],
  product: ["src/modules/listing/index.ts"],
  docs: ["docs/van-hanh/README.md"],
  "wiki log": ["wiki/log/2026-12-01-01-example.md"],
};

const VIEW = `
import json, sys
from pathlib import Path
sys.path.insert(0, sys.argv[1])
sys.path.insert(1, "tools")
import autonomy as a
root = Path(".")
policy = a.load_policy(root, None)
own = a.own_checks(root)
f = lambda p, s="M", d=0: {"path": p, "status": s, "added": 1, "deleted": d}
files = json.loads(sys.argv[2])
sets = json.loads(sys.argv[3])
one = a.classify(policy, [f(p) for p in files], "", "", own)
print(json.dumps({
  "files": {x["path"]: [x["tier"], x["reason"]] for x in one["files"]},
  "sets": {k: a.classify(policy, [f(p) for p in v], "", "", own)["tier"] for k, v in sets.items()},
  "deleted test": a.classify(policy, [f("tests/x.test.ts", "D", 40)], "", "", own)["tier"],
  "bot update": a.classify(policy, [f("package.json")], "dependabot[bot]", "version-update:semver-major", own)["tier"],
  "problems": a.policy_problems(policy, own),
  "codeowners": a.render_codeowners(policy, own),
}, sort_keys=True))
`;

function view(toolDir, files) {
  const r = run("python3", ["-I", "-c", VIEW, toolDir, JSON.stringify(files), JSON.stringify(SETS)], { cwd: dir });
  if (r.code !== 0) throw new Error(`the policy cannot be read with ${toolDir}: ${r.err.trim().split("\n").pop()}`);
  return JSON.parse(r.out);
}

const tmp = mkdtempSync(join(tmpdir(), "rs0110-tier-"));
try {
  const base = prBase(dir);
  const files = git(dir, "ls-files").split("\n").filter(Boolean);
  const old = join(tmp, "base");
  const cur = join(tmp, "head");
  for (const [d, text] of [[old, show(dir, base, "tools/autonomy.py")], [cur, tool ? readFileSync(tool, "utf8") : readFileSync(join(dir, "tools/autonomy.py"), "utf8")]]) {
    run("mkdir", ["-p", d]);
    writeFileSync(join(d, "autonomy.py"), text);
  }
  const a = view(old, files);
  const b = view(cur, files);
  for (const [p, t] of Object.entries(a.files)) {
    if (JSON.stringify(b.files[p]) !== JSON.stringify(t)) problems.push(`${p}: the base's tool says ${t.join(" ")}, HEAD's says ${(b.files[p] ?? []).join(" ")}`);
  }
  for (const [k, t] of Object.entries(a.sets)) if (b.sets[k] !== t) problems.push(`the ${k} set: the base's tool says ${t}, HEAD's says ${b.sets[k]}`);
  for (const k of ["deleted test", "bot update"]) if (a[k] !== b[k]) problems.push(`a ${k}: the base's tool says ${a[k]}, HEAD's says ${b[k]}`);
  if (JSON.stringify(a.problems) !== JSON.stringify(b.problems)) problems.push(`the policy's problems differ: ${JSON.stringify(a.problems)} / ${JSON.stringify(b.problems)}`);
  if (a.codeowners !== b.codeowners) problems.push("the CODEOWNERS block differs");
  if (a.sets.ci !== "high" || a.sets.governance !== "high" || a.sets.migrations !== "high") problems.push(`CI, governance and migrations are ${a.sets.ci}, ${a.sets.governance}, ${a.sets.migrations}, not high`);
  if (problems.length === 0) {
    globalThis.okLine = `on the policy the repository kept, the base's and HEAD's tools/autonomy.py give the same tier and reason for all ${files.length} tracked files, the same tier for the six sets (${Object.entries(a.sets).map(([k, t]) => `${k} ${t}`).join(", ")}), a deleted test and a bot update, the same policy problems (${a.problems.length}) and the same CODEOWNERS block`;
  }
} catch (err) {
  problems.push(err.message);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

verdict(NAME, problems, globalThis.okLine);
