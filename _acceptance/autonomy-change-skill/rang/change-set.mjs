// AC-5 (E5): the pull request changes only what this round declares.
//   - The skill file is deleted, the guard test is added, and besides them only this dossier, its design doc and new
//     wiki log entries change.
//   - Nothing under the untouched paths (governance/, .github/, settings, hooks, rules, tools/, mk/, AGENTS.md,
//     CLAUDE.md, the manifest, Makefile, package.json, the acceptance config) changes.
//   - HEAD merges into origin/main without a conflict, and every non-merge commit passes tools/commit_msg.py of the base.
// The base is fixed (--base, default BASE), not computed: after the merge a computed base would see nothing.
// --status <file> and --messages <file> stand in for the diff and the messages (two-way.mjs).
// Usage: node change-set.mjs [--root <dir>] [--base <sha>] [--status <file>] [--messages <file>]

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { BASE, DESIGN_DOC, DOSSIER, GUARD, SKILL, UNTOUCHED, WIKI_LOG_DIR } from "./matrix.mjs";
import { flag, git, root, run, show, verdict } from "./lib.mjs";

const dir = root();
const fixed = flag("--base", BASE);
/**
 * The pull request's own changes start where it last met main. When main moved on and was merged into the branch,
 * that meeting point is newer than the fixed base, and main's own files must not count as the pull request's. The
 * fixed base stays the floor: before the merge, or once the branch is in main, the meeting point is not newer.
 */
function prBase() {
  const mb = run("git", ["-C", dir, "merge-base", "HEAD", "origin/main"]).out.trim();
  if (!mb || mb === fixed) return fixed;
  const newer = run("git", ["-C", dir, "merge-base", "--is-ancestor", fixed, mb]).code === 0;
  const inMain = run("git", ["-C", dir, "merge-base", "--is-ancestor", "HEAD", "origin/main"]).code === 0;
  return newer && !inMain ? mb : fixed;
}
const base = flag("--status", null) ? fixed : prBase();
const problems = [];
const lines = (s) => s.split("\n").filter(Boolean);

try {
  const statusFile = flag("--status", null);
  const status = statusFile
    ? lines(readFileSync(statusFile, "utf8"))
    : lines(git(dir, "diff", "--name-status", "--no-renames", `${base}..HEAD`));
  const seen = new Map(status.map((l) => [l.split("\t")[1], l.split("\t")[0]]));

  if (seen.get(SKILL) !== "D") problems.push(`${SKILL} is not deleted (status ${seen.get(SKILL) ?? "unchanged"})`);
  if (seen.get(GUARD) !== "A") problems.push(`${GUARD} is not added (status ${seen.get(GUARD) ?? "absent"})`);
  for (const [f, kind] of seen) {
    if (f === SKILL || f === GUARD) continue;
    if (UNTOUCHED.some((p) => (p.endsWith("/") ? f.startsWith(p) : f === p))) {
      problems.push(`the pull request changes ${f}, which this round leaves as the base has it`);
      continue;
    }
    const ok = f.startsWith(DOSSIER) || f === DESIGN_DOC || (f.startsWith(WIKI_LOG_DIR) && kind === "A");
    if (!ok) problems.push(`the pull request changes ${f} (${kind}), outside the round`);
  }

  if (!statusFile) {
    const mt = run("git", ["-C", dir, "merge-tree", "--write-tree", "--quiet", "origin/main", "HEAD"]);
    if (mt.code !== 0) problems.push("HEAD does not merge into origin/main without a conflict");
  }

  const messagesFile = flag("--messages", null);
  const messages = messagesFile
    ? JSON.parse(readFileSync(messagesFile, "utf8"))
    : lines(git(dir, "rev-list", "--no-merges", `${base}..HEAD`)).map((sha) => git(dir, "log", "-1", "--format=%B", sha));
  if (messages.length === 0) problems.push(`no commit between ${base.slice(0, 8)} and HEAD`);
  const rule = show(dir, base, "tools/commit_msg.py");
  if (rule === null) throw new Error("the base has no tools/commit_msg.py");
  const tmp = mkdtempSync(join(tmpdir(), "acs-cs-"));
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
  "change-set",
  problems,
  `from ${fixed.slice(0, 8)} the pull request deletes ${SKILL}, adds ${GUARD}, and otherwise changes only this dossier, its design doc and new wiki log entries; nothing of governance/, .github/, the settings, hooks, rules, tools/, mk/, AGENTS.md, CLAUDE.md, the manifest, Makefile, package.json or the acceptance config; it merges into origin/main without a conflict; every commit passes the base's rule${base === fixed ? "" : ` (main merged in: the pull request's own changes counted from ${base.slice(0, 8)})`}`,
);
