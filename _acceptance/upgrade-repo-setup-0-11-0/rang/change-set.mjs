// AC-5: what the pull request changes, and how it got there.
//   - The upgrade commit is unchanged: its parent is BASE, it changes exactly UPGRADE_FILES, and it is
//     in HEAD; the wiki log commit follows it and adds one file under wiki/log/.
//   - Against the base, the pull request changes only UPGRADE_FILES, this dossier, its design doc and
//     new entries of wiki/log/; nothing under UNTOUCHED (CI, governance/, the session's settings, the
//     rules, the hook and its wiring, _acceptance/config.yaml, the lines decision 0046 keeps).
//   - By the base's risk_tiers.t3_paths the dossier is T3, and tools/autonomy.py ranks it high.
//   - It merges into origin/main without a conflict.
//   - Every non-merge commit of the pull request passes tools/commit_msg.py of the base.
// --files a,b,c and --messages <json file> stand in for the diff and the messages (two-way.mjs).
// Usage: node change-set.mjs [--root <dir>] [--files ...] [--messages <file>]

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { git, prBase, root, run, show, verdict, yaml } from "./lib.mjs";
import { BASE, DESIGN_DOC, DOSSIER, UNTOUCHED, UPGRADE, UPGRADE_FILES, WIKI_LOG, WIKI_LOG_DIR } from "./matrix.mjs";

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

try {
  const base = prBase(dir);
  const up = lines(git(dir, "diff-tree", "--no-commit-id", "--name-only", "-r", UPGRADE));
  if (JSON.stringify(up) !== JSON.stringify([...UPGRADE_FILES].sort())) problems.push(`${UPGRADE.slice(0, 8)} changes ${JSON.stringify(up)}, not the ${UPGRADE_FILES.length} files of the upgrade`);
  if (git(dir, "rev-parse", `${UPGRADE}^`).trim() !== BASE) problems.push(`the parent of ${UPGRADE.slice(0, 8)} is not ${BASE.slice(0, 8)}`);
  if (git(dir, "rev-parse", `${WIKI_LOG}^`).trim() !== UPGRADE) problems.push(`the parent of ${WIKI_LOG.slice(0, 8)} is not ${UPGRADE.slice(0, 8)}`);
  const log = git(dir, "diff-tree", "--no-commit-id", "--name-status", "-r", WIKI_LOG).split("\n").filter(Boolean);
  if (log.length !== 1 || !log[0].startsWith(`A\t${WIKI_LOG_DIR}`)) problems.push(`${WIKI_LOG.slice(0, 8)} does not add exactly one file under ${WIKI_LOG_DIR}`);
  for (const c of [UPGRADE, WIKI_LOG]) {
    if (run("git", ["-C", dir, "merge-base", "--is-ancestor", c, "HEAD"]).code !== 0) problems.push(`${c.slice(0, 8)} is not in HEAD`);
  }

  const status = opt("--files")
    ? opt("--files").split(",").map((f) => `M\t${f}`)
    : git(dir, "diff", "--name-status", `${base}...HEAD`).split("\n").filter(Boolean);
  const changed = status.map((l) => l.split("\t").pop()).sort();
  for (const f of changed) {
    const kind = status.find((l) => l.endsWith(`\t${f}`))?.[0];
    const ok = UPGRADE_FILES.includes(f) || f.startsWith(DOSSIER) || f === DESIGN_DOC || (f.startsWith(WIKI_LOG_DIR) && (kind === "A" || opt("--files")));
    if (!ok) problems.push(`the pull request changes ${f}, outside the upgrade and its round`);
    if (UNTOUCHED.some((u) => f === u || (u.endsWith("/") && f.startsWith(u)))) problems.push(`the pull request changes ${f}, which it must not touch`);
  }
  for (const f of UPGRADE_FILES) if (!changed.includes(f)) problems.push(`the pull request no longer changes ${f}`);

  const CONFIG = "_acceptance/config.yaml";
  const baseConfig = show(dir, base, CONFIG);
  if (baseConfig === null) throw new Error(`the base has no ${CONFIG}`);
  const t3 = (yaml(baseConfig).risk_tiers?.t3_paths ?? []).map(glob);
  const t3hits = UPGRADE_FILES.filter((f) => t3.some((re) => re.test(f)));
  if (!t3hits.includes("tools/autonomy.py") || !t3hits.includes("mk/derived.mk")) problems.push(`the T3 paths among the upgrade are ${JSON.stringify(t3hits)}: the tier of the dossier is wrong`);

  const mt = run("git", ["-C", dir, "merge-tree", "--write-tree", "--quiet", "origin/main", "HEAD"]);
  if (mt.code !== 0) problems.push("HEAD does not merge into origin/main without a conflict");
  const cls = run("python3", ["-I", "tools/autonomy.py", "--base", base, "--head", "HEAD"], { cwd: dir });
  let tier = `exit ${cls.code}`;
  try {
    tier = JSON.parse(cls.out).tier;
  } catch {
    /* tier stays the exit code */
  }
  if (tier !== "high") problems.push(`tools/autonomy.py ranks the pull request ${tier}, not high`);

  const messages = opt("--messages")
    ? JSON.parse(readFileSync(opt("--messages"), "utf8"))
    : lines(git(dir, "rev-list", "--no-merges", `${base}..HEAD`)).map((sha) => git(dir, "log", "-1", "--format=%B", sha));
  const rule = show(dir, base, "tools/commit_msg.py");
  if (rule === null) throw new Error("the base has no tools/commit_msg.py");
  const tmp = mkdtempSync(join(tmpdir(), "rs0110-cs-"));
  try {
    writeFileSync(join(tmp, "commit_msg.py"), rule);
    messages.forEach((m, i) => {
      writeFileSync(join(tmp, `MSG-${i}`), m);
      const r = run("python3", ["-I", join(tmp, "commit_msg.py"), join(tmp, `MSG-${i}`)]);
      if (r.code !== 0) problems.push(`the commit "${m.split("\n")[0]}" does not pass the base's rule`);
    });
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
} catch (err) {
  problems.push(err.message);
}

verdict(
  NAME,
  problems,
  `${UPGRADE.slice(0, 8)} is unchanged on the base and changes the ${UPGRADE_FILES.length} files of the upgrade, then ${WIKI_LOG.slice(0, 8)} adds one wiki log entry; besides them the pull request changes only this dossier, its design doc and new wiki log entries, nothing of CI, governance/, the settings, the rules, the hook or the config; tools/** and mk/** make it T3 by the base's tiers and autonomy.py ranks it high; it merges into origin/main without a conflict; every commit passes the base's rule`,
);
