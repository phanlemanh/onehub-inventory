// AC-4: tools/wiki_lint.py holds both sides of its one marked block.
//   - It is the file the tag marks on a copy of the base, with the block replaced by the repository's
//     side followed by the 0.11.0 side, and nothing else changed.
//   - On a copy of HEAD the model check exits 0 with no error; a second decision page numbered 0046
//     is an error naming both pages (the repository's check); a link to a missing file git ignores is a
//     warning "is not drawn yet", while a link to a missing file git does not ignore is still an error
//     "broken link" (0.11.0's check).
// Usage: node wiki-lint.mjs [--root <dir>]

import { appendFileSync, copyFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { appliedCopy, markedBlocks, prBase, root, run, verdict, worktree } from "./lib.mjs";
import { HAND_FUNCS, HAND_MERGED } from "./matrix.mjs";

const NAME = "wiki-lint";
const dir = root();
const problems = [];
const PAGE = "wiki/decisions/0046-repo-setup-upgrades-per-milestone.md";

function lint(at) {
  const r = run("python3", ["-I", "tools/wiki_lint.py"], { cwd: at });
  return { code: r.code, out: r.out + r.err, errors: (r.out + r.err).split("\n").filter((l) => l.startsWith("ERROR")) };
}

try {
  const base = prBase(dir);
  const head = readFileSync(join(dir, HAND_MERGED), "utf8");
  appliedCopy(dir, base, (w) => {
    const marked = readFileSync(join(w, HAND_MERGED), "utf8");
    const blocks = markedBlocks(marked);
    if (blocks.length !== 1) problems.push(`the tag marks ${blocks.length} blocks in ${HAND_MERGED}, not 1`);
    else {
      const b = blocks[0];
      const both = marked.slice(0, b.start) + b.ours + b.theirs + marked.slice(b.end);
      if (both !== head) problems.push(`${HAND_MERGED} is not the marked file with both sides of its block, the repository's first`);
      for (const fn of HAND_FUNCS) if (!(b.ours + b.theirs).includes(`def ${fn}(`)) problems.push(`the marked block holds no ${fn}`);
    }
  });
  for (const fn of HAND_FUNCS) {
    if (!new RegExp(`\\b${fn}\\(root`).test(head.replace(new RegExp(`def ${fn}\\(`), ""))) problems.push(`${HAND_MERGED} never calls ${fn}`);
  }

  const wt = worktree(dir, "HEAD");
  try {
    const clean = lint(wt.dir);
    if (clean.code !== 0 || clean.errors.length) problems.push(`on HEAD the model check exits ${clean.code} with ${clean.errors.length} errors`);
    copyFileSync(join(wt.dir, PAGE), join(wt.dir, "wiki/decisions/0046-twice.md"));
    const dup = lint(wt.dir);
    if (dup.code === 0 || !dup.errors.some((l) => /decision number 0046 used by 0046-repo-setup-upgrades-per-milestone\.md, 0046-twice\.md|decision number 0046 used by 0046-twice\.md, 0046-repo-setup-upgrades-per-milestone\.md/.test(l))) {
      problems.push("a second decision page numbered 0046 is not an error naming both pages");
    }
  } finally {
    wt.remove();
  }
  const wt2 = worktree(dir, "HEAD");
  try {
    appendFileSync(join(wt2.dir, PAGE), "\n[map](../../PRODUCT-MAP.md) [gone](../../NOT-THERE-0110.md)\n");
    const links = lint(wt2.dir);
    if (!/link '\.\.\/\.\.\/PRODUCT-MAP\.md' is not drawn yet/.test(links.out)) problems.push("a link to a missing file git ignores is not reported as not drawn yet");
    if (links.errors.some((l) => l.includes("PRODUCT-MAP.md"))) problems.push("a link to a missing file git ignores is an error");
    if (!links.errors.some((l) => l.includes("broken link '../../NOT-THERE-0110.md'"))) problems.push("a link to a missing file git does not ignore is not a broken link");
  } finally {
    wt2.remove();
  }
} catch (err) {
  problems.push(err.message);
}

verdict(
  NAME,
  problems,
  `${HAND_MERGED} is the tag's marked file with both sides of its block (check_decision_numbers, then not_drawn); on HEAD the model check is clean, a second decision 0046 is an error, a link to an ignored missing file is "not drawn yet" and one to a missing file git tracks nothing of is a broken link`,
);
