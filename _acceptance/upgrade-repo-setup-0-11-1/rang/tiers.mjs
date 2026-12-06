// AC-5: what calls a person once the pull request is in. On a copy of HEAD, each case of TIER_CASES is
// one commit; HEAD's tools/autonomy.py judges that commit (`--base <start> --head HEAD`) under HEAD's
// policy and must give the case's tier. Then `--check-codeowners` must pass on HEAD: CODEOWNERS is
// what the policy renders.
// --tool <file> stands in for HEAD's tools/autonomy.py (two-way.mjs).
// Usage: node tiers.mjs [--root <dir>] [--tool <file>]

import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { git, root, run, verdict, worktree } from "./lib.mjs";
import { TIER_CASES } from "./matrix.mjs";

const NAME = "tiers";
const dir = root();
const argv = process.argv.slice(2);
const toolArg = argv.includes("--tool") ? argv[argv.indexOf("--tool") + 1] : null;
const problems = [];
const seen = [];

function edit(text, c) {
  if (c.make !== undefined) return c.make;
  if (c.bump) {
    const found = text.match(c.bump) ?? [];
    if (found.length !== 1) throw new Error(`${c.file}: ${c.bump.source} is not there exactly once`);
    return text.replace(c.bump, (_m, major, minor) => `KIT_TAG: v${major}.${Number(minor) + 1}.0`);
  }
  if (c.replace) {
    const [from, to] = c.replace;
    if (text.split(from).length !== 2) throw new Error(`${c.file}: "${from.trim()}" is not there exactly once`);
    return text.replace(from, to);
  }
  if (c.cut) {
    const [from, until] = c.cut;
    const a = text.indexOf(from);
    const b = text.indexOf(until, a);
    if (a < 0 || b < 0) throw new Error(`${c.file}: cannot find "${from.trim()}" then "${until.trim()}"`);
    return text.slice(0, a) + text.slice(b);
  }
  return c.json ? `${text}\n` : `${text}\n# one more line\n`;
}

const wt = worktree(dir, "HEAD");
const tools = mkdtempSync(join(tmpdir(), "rs0111-tool-"));
try {
  const start = git(wt.dir, "rev-parse", "HEAD").trim();
  copyFileSync(toolArg ?? join(dir, "tools/autonomy.py"), join(tools, "autonomy.py"));
  copyFileSync(join(dir, "tools/repo_ontology.py"), join(tools, "repo_ontology.py"));
  const tool = join(tools, "autonomy.py");
  for (const c of TIER_CASES) {
    git(wt.dir, "reset", "-q", "--hard", start);
    const p = join(wt.dir, c.file);
    const before = existsSync(p) ? readFileSync(p, "utf8") : "";
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, edit(before, c));
    git(wt.dir, "add", "--", c.file);
    git(wt.dir, "-c", "user.name=measure", "-c", "user.email=measure@example.invalid", "commit", "-q", "--no-verify", "-m", `test: ${c.name}`);
    const r = run("python3", ["-I", tool, "--root", wt.dir, "--base", start, "--head", "HEAD"], { cwd: wt.dir });
    let tier = `exit ${r.code}`;
    try {
      tier = JSON.parse(r.out).tier;
    } catch {
      tier = `no verdict (${r.err.trim().split("\n").pop()})`;
    }
    if (tier !== c.tier) problems.push(`${c.name} (${c.file}) is ${tier}, not ${c.tier}`);
    seen.push(`${c.name} ${tier}`);
  }
  const co = run("python3", ["-I", tool, "--root", dir, "--check-codeowners"], { cwd: dir });
  if (co.code !== 0) problems.push(`--check-codeowners fails on HEAD: ${(co.out + co.err).trim().split("\n").pop()}`);
} catch (err) {
  problems.push(err.message);
} finally {
  wt.remove();
  rmSync(tools, { recursive: true, force: true });
}

verdict(NAME, problems, `under HEAD's policy and tool: ${seen.join(", ")}; CODEOWNERS is what the policy renders`);
