// AC-2: apply.py of the tag repo-setup-v0.11.1, no option.
//   - On HEAD, --dry-run --json: exit 0; every action list empty, nothing marked; `removed` is the 9
//     files of REMOVED (not made again); `edited` is the base's plus the two of EDITED_GAIN.
//   - On the base (merge-base with origin/main; today 4aadcd3c), --dry-run --json: created,
//     updated, merged and marked are the lists of the matrix, nothing dropped or in conflict.
//   - On a throwaway worktree of the base, a real run: it marks the three files of MARKED; it writes
//     TAKEN byte for byte as HEAD has them; it writes .repo-setup.json as HEAD has it, byte for
//     byte; `git status` of the copy names exactly the 16 files of its lists and the manifest.
// apply.py is the owner's tool; it writes only into the temp worktree.
// Usage: node apply-again.mjs [--root <dir>]

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { appliedCopy, git, markedBlocks, prBase, root, verdict } from "./lib.mjs";
import { CREATED, EDITED_GAIN, MANIFEST, MARKED, MERGED, PLUGIN_TAG, REMOVED, TAKEN, UPDATED } from "./matrix.mjs";

const NAME = "apply-again";
const dir = root();
const problems = [];
const ACTIONS = ["created", "updated", "merged", "marked", "base_unread", "dropped", "conflict"];
const sorted = (l) => JSON.stringify([...(l ?? [])].sort());

function lists(report, want, where) {
  for (const key of ACTIONS) {
    const got = sorted(report[key]);
    const exp = sorted(want[key]);
    if (got !== exp) problems.push(`${where} apply.py would ${key} ${got}, not ${exp}`);
  }
}

try {
  const head = appliedCopy(dir, "HEAD", (_, r) => r, "--dry-run");
  if (head.code !== 0) problems.push(`on HEAD apply.py --dry-run exited ${head.code}, not 0`);
  lists(head.report, {}, "on HEAD");

  const base = prBase(dir);
  const at = base.slice(0, 8);
  const dry = appliedCopy(dir, base, (_, r) => r, "--dry-run");
  const want = { created: CREATED, updated: UPDATED, merged: MERGED, marked: MARKED };
  lists(dry.report, want, `on ${at}`);
  for (const [where, r] of [["HEAD", head.report], [at, dry.report]]) {
    if (sorted(r.removed) !== sorted(REMOVED)) problems.push(`on ${where} removed is ${sorted(r.removed)}, not the ${REMOVED.length} files the repository removed`);
  }
  if (sorted(head.report.edited) !== sorted([...(dry.report.edited ?? []), ...EDITED_GAIN])) {
    problems.push(`edited on HEAD is not edited on the base plus ${EDITED_GAIN.join(", ")}: ${sorted(head.report.edited)}`);
  }

  appliedCopy(dir, base, (w, real) => {
    lists(real.report, want, `applied to ${at},`);
    for (const f of TAKEN) {
      if (!readFileSync(join(w, f)).equals(readFileSync(join(dir, f)))) problems.push(`the tag applied to ${at} writes a ${f} that is not HEAD's`);
    }
    if (!readFileSync(join(w, MANIFEST)).equals(readFileSync(join(dir, MANIFEST)))) problems.push(`${MANIFEST} of HEAD is not the one the tag writes`);
    for (const f of MARKED) {
      if (markedBlocks(readFileSync(join(w, f), "utf8")).length === 0) problems.push(`the tag applied to ${at} leaves no marker in ${f}`);
    }
    const touched = git(w, "status", "--porcelain", "--untracked-files=all").split("\n").filter(Boolean).map((l) => l.slice(3)).sort();
    const all = [...CREATED, ...UPDATED, ...MERGED, ...MARKED, MANIFEST].sort();
    if (JSON.stringify(touched) !== JSON.stringify(all)) problems.push(`the tag applied to ${at} touches ${JSON.stringify(touched)}, not the ${all.length} files of its lists`);
  });
} catch (err) {
  problems.push(err.message);
}

verdict(
  NAME,
  problems,
  `apply.py of ${PLUGIN_TAG} on HEAD has nothing left to do (nothing marked, the ${REMOVED.length} removed files not made again); on the base it creates ${CREATED.length}, updates ${UPDATED.length}, merges ${MERGED.length} and marks ${MARKED.length} files, nothing else; applied to a copy of the base it writes HEAD's ${TAKEN.length} taken files and HEAD's manifest byte for byte`,
);
