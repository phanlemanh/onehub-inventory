// Shared helpers of the measures of autonomy-defaults. The repository root is derived from this
// file's place (three levels up), or given with --root <dir> (a broken copy in two-way.mjs).

import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { RULESET } from "./matrix.mjs";

export const HERE = dirname(fileURLToPath(import.meta.url));

/** The value after `--name`, or null. */
export function opt(name, argv = process.argv.slice(2)) {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : null;
}

export function root(argv = process.argv.slice(2)) {
  const r = opt("root", argv);
  return r ? resolve(r) : resolve(HERE, "../../..");
}

/** Run a command without a shell (`shell` is forced off after the caller's options); never throws. */
export function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts, shell: false });
  return { code: r.status, out: r.stdout ?? "", err: r.stderr ?? "" };
}

export function git(dir, ...args) {
  const r = run("git", ["-C", dir, ...args]);
  if (r.code !== 0) throw new Error(`git ${args.join(" ")}: ${r.err.trim()}`);
  return r.out;
}

/** A file at a commit, or null when the commit does not have it. */
export function show(dir, ref, path) {
  const r = run("git", ["-C", dir, "show", `${ref}:${path}`]);
  return r.code === 0 ? r.out : null;
}

/** A measure's verdict: one line, `<name>: <text>`, exit 0 or 1. */
export function verdict(name, problems, okLine) {
  if (problems.length > 0) {
    for (const p of problems) console.log(`${name}: ${p}`);
    process.exit(1);
  }
  console.log(`${name}: ${okLine}`);
  process.exit(0);
}

/** A measure that could not run is red, with the reason. */
export function broken(name, err) {
  console.log(`${name}: cannot measure: ${err.message}`);
  process.exit(1);
}

/** The base of the pull request: where HEAD left origin/main. */
export function prBase(dir) {
  const r = run("git", ["-C", dir, "merge-base", "HEAD", "origin/main"]);
  if (r.code !== 0 || !r.out.trim()) throw new Error("cannot find where HEAD left origin/main");
  return r.out.trim();
}

/** YAML to an object, through PyYAML (the repository has no YAML parser for node). */
export function yaml(text) {
  const r = run("python3", ["-c", "import json,sys,yaml;print(json.dumps(yaml.safe_load(sys.stdin.read())))"], {
    input: text,
  });
  if (r.code !== 0) throw new Error(`cannot read YAML: ${r.err.trim()}`);
  return JSON.parse(r.out);
}

/** A detached worktree of `ref`, removed with .remove(). */
export function worktree(dir, ref) {
  const at = join(mkdtempSync(join(tmpdir(), "ad-wt-")), "w");
  git(dir, "worktree", "add", "-q", "--detach", at, ref);
  return {
    dir: at,
    remove() {
      run("git", ["-C", dir, "worktree", "remove", "--force", at]);
      rmSync(dirname(at), { recursive: true, force: true });
    },
  };
}

/** Commit everything in `dir` as a measure, hooks off. */
export function commitAll(dir, message) {
  git(dir, "add", "-A");
  git(dir, "-c", "user.name=measure", "-c", "user.email=measure@example.invalid", "commit", "-q", "--no-verify", "-m", message);
}

/** The acceptance-gate plugin the CI's gate runs (kit tag pinned in ci.yml), or --kit <dir>. */
export function kitRoot(dir, argv = process.argv.slice(2)) {
  const k = opt("kit", argv);
  if (k) return resolve(k);
  const r = run("node", ["tools/kit-root.mjs"], { cwd: dir });
  if (r.code !== 0 || !r.out.trim()) throw new Error(`tools/kit-root.mjs found no kit: ${r.err.trim()}`);
  return r.out.trim();
}

/** `tools/autonomy.py` of `dir` as JSON. */
export function autonomy(dir, ...args) {
  const r = run("python3", ["-I", "tools/autonomy.py", ...args], { cwd: dir });
  try {
    return { code: r.code, json: JSON.parse(r.out), raw: r.out + r.err };
  } catch {
    return { code: r.code, json: null, raw: r.out + r.err };
  }
}

/** The text of one job of a workflow file: from `  <job>:` to the next job at the same depth. */
export function jobBlock(text, job) {
  const lines = text.split("\n");
  const start = lines.findIndex((l) => l === `  ${job}:`);
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^ {2}[A-Za-z0-9_-]+:\s*$/.test(lines[i]) || /^\S/.test(lines[i])) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join("\n");
}

/** The acceptance gate's tier of each path: T3 if a t3_paths glob matches, else T1 if a skip glob does. */
export function gateTiers(dir, paths) {
  const py = [
    "import json,sys",
    "sys.path.insert(0,'tools')",
    "import autonomy as a",
    "from repo_ontology import load_yaml_file",
    "c=load_yaml_file(a.Path('_acceptance/config.yaml'))['risk_tiers']",
    "ps=json.loads(sys.stdin.read())",
    "print(json.dumps({p:('T3' if a.matches(p,c['t3_paths']) else 'T1' if a.matches(p,c['t1_skip_globs']) else 'T2') for p in ps}))",
  ].join("\n");
  const r = run("python3", ["-I", "-c", py], { cwd: dir, input: JSON.stringify(paths) });
  if (r.code !== 0) throw new Error(`cannot read the acceptance tiers: ${r.err.trim()}`);
  return JSON.parse(r.out);
}

export const REPO = "phanlemanh/onehub-inventory";

function ghApi(path, { missingOk = false } = {}) {
  const r = run("gh", ["api", path]);
  if (r.code !== 0) {
    if (missingOk && /\(HTTP 404\)/.test(r.err)) return null;
    throw new Error(`gh api ${path}: ${r.err.trim()}`);
  }
  return JSON.parse(r.out);
}

/** What the measure reads from GitHub, in the shape --github hands over. */
export function github() {
  const repo = ghApi(`repos/${REPO}`);
  const branch = repo.default_branch;
  const found = ghApi(`repos/${REPO}/rulesets`).find((r) => r.name === RULESET);
  if (!found) throw new Error(`no ruleset named "${RULESET}"`);
  return {
    ruleset: ghApi(`repos/${REPO}/rulesets/${found.id}`),
    effective: ghApi(`repos/${REPO}/rules/branches/${branch}`),
    classic: ghApi(`repos/${REPO}/branches/${branch}/protection`, { missingOk: true }),
  };
}
