// AC-4: who would be called, replayed on the merges of main in the window of the matrix.
// tests/replay_tiers.py of the pinned tag reads the history only; it is run three ways:
//   before             the base's policy, the base's tools/autonomy.py and repo_ontology.py
//   policy kept        the base's policy, HEAD's tools
//   this pull request  HEAD's policy, HEAD's tools
// Each way must give REPLAY.merges merges, none unreadable, and exactly the high and medium counts of
// the matrix (a person is called for high + medium).
// --policy-head <file> stands in for HEAD's policy (two-way.mjs).
// Usage: node replay.mjs [--root <dir>] [--policy-head <file>]

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { pluginTree, prBase, root, run, show, verdict } from "./lib.mjs";
import { REPLAY, REPLAY_WAYS } from "./matrix.mjs";

const NAME = "replay";
const dir = root();
const argv = process.argv.slice(2);
const policyHead = argv.includes("--policy-head") ? argv[argv.indexOf("--policy-head") + 1] : null;
const problems = [];
const seen = [];

const tmp = mkdtempSync(join(tmpdir(), "rs0111-replay-"));
try {
  const base = prBase(dir);
  const script = join(pluginTree(), "tests/replay_tiers.py");
  const place = {};
  for (const side of ["base", "head"]) {
    const d = join(tmp, side);
    mkdirSync(d);
    for (const f of ["autonomy.py", "repo_ontology.py"]) {
      const text = side === "base" ? show(dir, base, `tools/${f}`) : readFileSync(join(dir, "tools", f), "utf8");
      if (text === null) throw new Error(`the base has no tools/${f}`);
      writeFileSync(join(d, f), text);
    }
    const policy = join(tmp, `${side}.yaml`);
    const text = side === "base" ? show(dir, base, "governance/autonomy.yaml") : readFileSync(policyHead ?? join(dir, "governance/autonomy.yaml"), "utf8");
    writeFileSync(policy, text);
    place[side] = { tools: d, policy };
  }
  for (const [way, want] of Object.entries(REPLAY_WAYS)) {
    const r = run("python3", ["-I", script, "--repo", dir, "--branch", "origin/main", "--since", REPLAY.since, "--until", REPLAY.until, "--policy", place[want.policy].policy, "--tools", place[want.tools].tools]);
    let got;
    try {
      got = JSON.parse(r.out);
    } catch {
      problems.push(`${way}: replay_tiers.py printed no JSON (exit ${r.code}): ${r.err.trim().split("\n").pop()}`);
      continue;
    }
    const high = got.tiers?.high ?? 0;
    const medium = got.tiers?.medium ?? 0;
    if (got.merges !== REPLAY.merges) problems.push(`${way}: ${got.merges} merges, not ${REPLAY.merges}`);
    if (got.unreadable !== 0) problems.push(`${way}: ${got.unreadable} merges could not be judged`);
    if (high !== want.high || medium !== want.medium) {
      problems.push(`${way}: ${high} high and ${medium} medium (${high + medium} call a person), not ${want.high} and ${want.medium} (${want.high + want.medium})`);
    }
    seen.push(`${way} ${high + medium}`);
  }
} catch (err) {
  problems.push(err.message);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

verdict(NAME, problems, `on the ${REPLAY.merges} merges of main from ${REPLAY.since.slice(0, 10)} to ${REPLAY.until.slice(0, 10)}, a person is called for: ${seen.join(", ")}`);
