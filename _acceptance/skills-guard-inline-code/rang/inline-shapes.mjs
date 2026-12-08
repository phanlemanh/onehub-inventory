// AC-2 (E2, --part writes) and AC-3 (E3, --part reads): the lasting check reads inline code in a prose line.
//   - writes: a throwaway git tree with one tracked skill per INLINE_WRITES line. The check of HEAD must fail and name
//     each line's file:1 with its shape and nothing else of it. The check of the base (BASE), run on the same tree from a
//     worktree of the base, must name none of them (the gap was real before this round) and must report BASE_CONTROL,
//     a write it already catches, by name: proof that the base's check read the tree.
//   - reads: a throwaway git tree with one tracked skill holding every INLINE_READS line. The check must pass and name
//     no file.
// Usage: node inline-shapes.mjs --part writes|reads [--root <repo>]

import { BASE, BASE_CONTROL, GUARD, INLINE_READS, INLINE_WRITES } from "./matrix.mjs";
import { flag, gitTree, guardOn, root, verdict, worktree } from "./lib.mjs";

const dir = root();
const part = flag("--part", null);
const problems = [];

const writeFile = (i) => `.claude/skills/inline-${String(i + 1).padStart(2, "0")}/SKILL.md`;
const READS = ".claude/skills/inline-reads/SKILL.md";
const CONTROL = ".claude/skills/base-control/SKILL.md";

if (part === "writes") {
  const tree = gitTree({
    ...Object.fromEntries(INLINE_WRITES.map((w, i) => [writeFile(i), `${w.line}\n`])),
    [CONTROL]: `${BASE_CONTROL.line}\n`,
  });
  try {
    const head = guardOn(dir, tree.at, GUARD);
    if (head.code === 0) problems.push("the check passes on a tree of inline-code writes");
    INLINE_WRITES.forEach((w, i) => {
      const want = `${writeFile(i)}:1: writes under governance/ (${w.name})`;
      if (!head.text.includes(want)) problems.push(`the check does not report "${want}"`);
      // Every mention of the file must be that report: another shape or another line of it is a wrong report.
      const mentions = head.text.split(`${writeFile(i)}:`).length - 1;
      if (mentions !== head.text.split(want).length - 1) problems.push(`the check reports ${writeFile(i)} with another shape or line`);
    });
    const base = worktree(dir, BASE);
    try {
      const old = guardOn(base.dir, tree.at, GUARD);
      const named = INLINE_WRITES.map((_, i) => writeFile(i)).filter((f) => old.text.includes(`${f}:`));
      for (const f of named) problems.push(`the check of ${BASE.slice(0, 8)} already reports ${f}: the line is not a gap of the base`);
      if (!old.text.includes(`${CONTROL}:1: writes under governance/ (${BASE_CONTROL.name})`)) {
        problems.push(`the check of ${BASE.slice(0, 8)} does not report its control ${CONTROL}: ${old.text.trim().split("\n").slice(-6).join(" | ")}`);
      }
    } finally {
      base.remove();
    }
  } finally {
    tree.done();
  }
  verdict(
    "inline-shapes",
    problems,
    `${GUARD} reports each of the ${INLINE_WRITES.length} inline-code writes at its file:1 by name and nothing else of it, and the guard of ${BASE.slice(0, 8)} reports the control line as ${BASE_CONTROL.name} and none of the ${INLINE_WRITES.length}`,
  );
} else if (part === "reads") {
  const tree = gitTree({ [READS]: INLINE_READS.join("\n") + "\n" });
  try {
    const r = guardOn(dir, tree.at, GUARD);
    if (r.code !== 0) problems.push(`the check fails on the inline read-only tree: ${r.text.trim().split("\n").slice(-6).join(" | ")}`);
    if (r.text.includes(READS)) problems.push(`the check names ${READS}`);
  } finally {
    tree.done();
  }
  verdict("inline-shapes", problems, `${GUARD} passes on a tree of the ${INLINE_READS.length} inline-code read-only lines and names none of them`);
} else {
  console.log("inline-shapes: give --part writes or --part reads");
  process.exit(2);
}
