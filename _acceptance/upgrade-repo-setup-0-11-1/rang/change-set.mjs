// AC-7: what the pull request changes, and how it got there.
//   - The upgrade commit is unchanged: its parent is BASE, it changes exactly UPGRADE_FILES, and it is
//     in HEAD.
//   - Against the base, the pull request changes only UPGRADE_FILES, this dossier, its design doc and
//     one new entry of wiki/log/ that names the pull request; nothing under UNTOUCHED.
//   - Beyond the upgrade commit, AGENTS.md changes by exactly the restored heading (a blank line and
//     HEADING added, nothing taken away), or not at all when HEADING_RESTORED is false. "Beyond" is
//     measured against the base's AGENTS.md with the upgrade commit's change applied, so main's own
//     later edits of the file are not counted as the pull request's.
//   - By the base's risk_tiers.t3_paths the dossier is T3, and the base's tools/autonomy.py (the copy
//     CI runs) ranks it high.
//   - It merges into origin/main without a conflict.
//   - Every non-merge commit of the pull request passes tools/commit_msg.py of the base.
// --files a,b,c and --messages <json file> stand in for the diff and the messages (two-way.mjs).
// Usage: node change-set.mjs [--root <dir>] [--files ...] [--messages <file>]

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { git, prBase, root, run, show, verdict, yaml } from "./lib.mjs";
import { BASE, DESIGN_DOC, DOSSIER, FIX_FILE, HEADING, HEADING_RESTORED, UNTOUCHED, UPGRADE, UPGRADE_FILES, WIKI_LOG_DIR, WIKI_LOG_MENTION } from "./matrix.mjs";

const NAME = "change-set";
const dir = root();
const argv = process.argv.slice(2);
const opt = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : null);
const problems = [];
const lines = (s) => s.split("\n").filter(Boolean).sort();

/** A glob of the config (`**`, `*`) as a regular expression on a path. */
function glob(g) {
  const re = g
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .split("**")
    .map((part) => part.replace(/\*/g, "[^/]*"))
    .join(".*");
  return new RegExp(`^${re}$`);
}

const tmp = mkdtempSync(join(tmpdir(), "rs0111-cs-"));
try {
  const base = prBase(dir);
  const up = lines(git(dir, "diff-tree", "--no-commit-id", "--name-only", "-r", UPGRADE));
  if (JSON.stringify(up) !== JSON.stringify([...UPGRADE_FILES].sort())) problems.push(`${UPGRADE.slice(0, 8)} changes ${JSON.stringify(up)}, not the ${UPGRADE_FILES.length} files of the upgrade`);
  if (git(dir, "rev-parse", `${UPGRADE}^`).trim() !== BASE) problems.push(`the parent of ${UPGRADE.slice(0, 8)} is not ${BASE.slice(0, 8)}`);
  if (run("git", ["-C", dir, "merge-base", "--is-ancestor", UPGRADE, "HEAD"]).code !== 0) problems.push(`${UPGRADE.slice(0, 8)} is not in HEAD`);

  const status = opt("--files")
    ? opt("--files").split(",").map((f) => `${f.startsWith(WIKI_LOG_DIR) ? "A" : "M"}\t${f}`)
    : git(dir, "diff", "--name-status", `${base}...HEAD`).split("\n").filter(Boolean);
  const changed = status.map((l) => l.split("\t").pop()).sort();
  for (const f of changed) {
    const kind = status.find((l) => l.endsWith(`\t${f}`))?.[0];
    const ok = UPGRADE_FILES.includes(f) || f.startsWith(DOSSIER) || f === DESIGN_DOC || (f.startsWith(WIKI_LOG_DIR) && kind === "A");
    if (!ok) problems.push(`the pull request changes ${f}, outside the upgrade and its round`);
    if (UNTOUCHED.some((u) => f === u || (u.endsWith("/") && f.startsWith(u)))) problems.push(`the pull request changes ${f}, which it must not touch`);
  }
  for (const f of UPGRADE_FILES) if (!changed.includes(f)) problems.push(`the pull request no longer changes ${f}`);
  const logs = changed.filter((f) => f.startsWith(WIKI_LOG_DIR));
  const naming = logs.filter((f) => (show(dir, "HEAD", f) ?? "").includes(WIKI_LOG_MENTION));
  if (logs.length !== 1 || naming.length !== 1) problems.push(`the pull request adds ${logs.length} wiki log entries, ${naming.length} naming ${WIKI_LOG_MENTION}, not exactly one that does`);

  // The pull request's own change to FIX_FILE beyond the upgrade commit: the base's file with the upgrade
  // commit's change to it applied (a three-way merge of the file), against HEAD's. What main changed in the
  // file after the branch left it stays main's.
  const want3 = { base: show(dir, base, FIX_FILE), before: show(dir, `${UPGRADE}^`, FIX_FILE), after: show(dir, UPGRADE, FIX_FILE) };
  for (const [k, v] of Object.entries(want3)) if (v === null) throw new Error(`no ${FIX_FILE} at the ${k} of the upgrade`);
  for (const [k, v] of Object.entries(want3)) writeFileSync(join(tmp, `fix-${k}`), v);
  const mf = run("git", ["merge-file", "-p", join(tmp, "fix-base"), join(tmp, "fix-before"), join(tmp, "fix-after")]);
  if (mf.code !== 0) throw new Error(`the upgrade commit's change to ${FIX_FILE} does not apply to the base's ${FIX_FILE}`);
  writeFileSync(join(tmp, "fix-expected"), mf.out);
  const head = show(dir, "HEAD", FIX_FILE);
  writeFileSync(join(tmp, "fix-head"), head ?? "");
  const fix = run("git", ["diff", "--no-index", "--unified=0", join(tmp, "fix-expected"), join(tmp, "fix-head")]).out.split("\n");
  const added = fix.filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1));
  const removed = fix.filter((l) => l.startsWith("-") && !l.startsWith("---"));
  const want = HEADING_RESTORED ? ["", HEADING] : [];
  if (removed.length > 0 || JSON.stringify(added.sort()) !== JSON.stringify(want.sort())) {
    problems.push(`beyond ${UPGRADE.slice(0, 8)}, ${FIX_FILE} adds ${JSON.stringify(added)} and takes away ${removed.length} lines, not ${HEADING_RESTORED ? `just "${HEADING}" and a blank line` : "nothing"}`);
  }

  const CONFIG = "_acceptance/config.yaml";
  const baseConfig = show(dir, base, CONFIG);
  if (baseConfig === null) throw new Error(`the base has no ${CONFIG}`);
  const t3 = (yaml(baseConfig).risk_tiers?.t3_paths ?? []).map(glob);
  const t3hits = UPGRADE_FILES.filter((f) => t3.some((re) => re.test(f)));
  if (!t3hits.includes("tools/autonomy.py") || !t3hits.includes("governance/autonomy.yaml")) problems.push(`the T3 paths among the upgrade are ${JSON.stringify(t3hits)}: the tier of the dossier is wrong`);

  const mt = run("git", ["-C", dir, "merge-tree", "--write-tree", "--quiet", "origin/main", "HEAD"]);
  if (mt.code !== 0) problems.push("HEAD does not merge into origin/main without a conflict");
  const tools = join(tmp, "tools");
  run("mkdir", ["-p", tools]);
  for (const f of ["autonomy.py", "repo_ontology.py"]) writeFileSync(join(tools, f), show(dir, base, `tools/${f}`) ?? "");
  const cls = run("python3", ["-I", join(tools, "autonomy.py"), "--root", dir, "--base", base, "--head", "HEAD"], { cwd: dir });
  let tier = `exit ${cls.code}`;
  try {
    tier = JSON.parse(cls.out).tier;
  } catch {
    /* tier stays the exit code */
  }
  if (tier !== "high") problems.push(`the base's tools/autonomy.py ranks the pull request ${tier}, not high`);

  const messages = opt("--messages")
    ? JSON.parse(readFileSync(opt("--messages"), "utf8"))
    : lines(git(dir, "rev-list", "--no-merges", `${base}..HEAD`)).map((sha) => git(dir, "log", "-1", "--format=%B", sha));
  const rule = show(dir, base, "tools/commit_msg.py");
  if (rule === null) throw new Error("the base has no tools/commit_msg.py");
  writeFileSync(join(tmp, "commit_msg.py"), rule);
  messages.forEach((m, i) => {
    writeFileSync(join(tmp, `MSG-${i}`), m);
    const r = run("python3", ["-I", join(tmp, "commit_msg.py"), join(tmp, `MSG-${i}`)]);
    if (r.code !== 0) problems.push(`the commit "${m.split("\n")[0]}" does not pass the base's rule`);
  });
} catch (err) {
  problems.push(err.message);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

verdict(
  NAME,
  problems,
  `${UPGRADE.slice(0, 8)} is unchanged on the base and changes the ${UPGRADE_FILES.length} files of the upgrade; beyond it ${FIX_FILE} ${HEADING_RESTORED ? `only gets "${HEADING}" back` : "is unchanged"}; besides them the pull request changes only this dossier, its design doc and one new wiki log entry naming ${WIKI_LOG_MENTION}, nothing of the gate's CI, the settings, the hook, the product rules or the config; tools/** and governance/** make it T3 by the base's tiers and the base's autonomy.py ranks it high; it merges into origin/main without a conflict; every commit passes the base's rule`,
);
