// AC-6: the person the acceptance gate calls is still called. With the pull request in, pre-merge-check
// of the kit CI pins (KIT_TAG of ci.yml, fetched by tag as the `gate` job does) runs on a copy of HEAD
// where one commit changes one path:
//   - each path of GATED (a migration, the identity module, the sharing module): red with GATE_MESSAGE
//     naming that path;
//   - NOT_GATED (the runbook): no GATE_MESSAGE.
// And the PR leaves the gate's wiring as it was: ci.yml and _acceptance/config.yaml are the base's,
// and governance/autonomy.yaml still names `gate` as its proof.
// Usage: node gate-still.mjs [--root <dir>]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { git, kitRoot, prBase, root, run, show, verdict, worktree, yaml } from "./lib.mjs";
import { GATED, GATE_MESSAGE, NOT_GATED } from "./matrix.mjs";

const NAME = "gate-still";
const dir = root();
const problems = [];

try {
  const base = prBase(dir);
  for (const f of [".github/workflows/ci.yml", "_acceptance/config.yaml"]) {
    if (show(dir, base, f) !== readFileSync(join(dir, f), "utf8")) problems.push(`${f} is not the base's: the gate's wiring changed`);
  }
  const proof = yaml(readFileSync(join(dir, "governance/autonomy.yaml"), "utf8")).proof?.check;
  if (proof !== "gate") problems.push(`governance/autonomy.yaml names ${proof} as its proof, not gate`);

  const { tag, plugin } = kitRoot(dir);
  const wt = worktree(dir, "HEAD");
  try {
    const start = git(wt.dir, "rev-parse", "HEAD").trim();
    for (const path of [...GATED, NOT_GATED]) {
      git(wt.dir, "reset", "-q", "--hard", start);
      const p = join(wt.dir, path);
      mkdirSync(dirname(p), { recursive: true });
      writeFileSync(p, `${existsSync(p) ? readFileSync(p, "utf8") : ""}\n// one more line\n`);
      git(wt.dir, "add", "--", path);
      git(wt.dir, "-c", "user.name=measure", "-c", "user.email=measure@example.invalid", "commit", "-q", "--no-verify", "-m", "test: one change");
      const r = run("bash", [join(plugin, "scripts/pre-merge-check.sh"), ".", "--base", start], { cwd: wt.dir, env: { ...process.env, CLAUDE_PLUGIN_ROOT: plugin } });
      const out = r.out + r.err;
      const named = out.includes(GATE_MESSAGE) && out.split(GATE_MESSAGE)[1].includes(path);
      if (GATED.includes(path)) {
        if (r.code === 0 || !named) problems.push(`a change to ${path} passes the gate of the kit ${tag} without a dossier`);
      } else if (out.includes(GATE_MESSAGE)) {
        problems.push(`a change to ${path} is held by the gate as a T3 path`);
      }
    }
  } finally {
    wt.remove();
  }
  globalThis.okLine = `ci.yml and _acceptance/config.yaml are the base's and the proof is still gate; on a copy of HEAD, pre-merge-check of the kit ${tag} holds a change to ${GATED.join(", ")} for want of a dossier, and lets ${NOT_GATED} by`;
} catch (err) {
  problems.push(err.message);
}

verdict(NAME, problems, globalThis.okLine);
