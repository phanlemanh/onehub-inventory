// AC-3: the three marked files, as resolved.
//   - On a copy of the base where the tag ran for real, .github/CODEOWNERS and governance/autonomy.yaml
//     with every marked block replaced by its 0.11.1 side are HEAD's, byte for byte.
//   - AGENTS.md is that 0.11.1 side with the edits of AGENTS_EDITS applied in order (each found
//     exactly once), byte for byte: the sentence on the removed skill out, and (Hỏi-1) the heading
//     of the repository's own section back.
//   - Every line of the repository's side of the AGENTS.md block is still in HEAD's AGENTS.md, but
//     the lines AGENTS_DROPPED names (the owner chose the 0.11.1 side).
//   - None of the three has a marker line left.
//   - The removed skill is not in the tree, and no file that instructs an agent or runs as a tool
//     (.claude/, AGENTS.md, CLAUDE.md, README.md, .github/, governance/, tools/, mk/, Makefile) names it.
// Usage: node resolved.mjs [--root <dir>]

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { appliedCopy, git, markedBlocks, prBase, root, theirsSide, verdict } from "./lib.mjs";
import { AGENTS_DROPPED, AGENTS_EDITS, GONE_SKILL, HEADING, HEADING_RESTORED, MARKED, NEVER_GOVERNANCE } from "./matrix.mjs";

const NAME = "resolved";
const dir = root();
const problems = [];
const SURFACE = /^(\.claude\/|\.github\/|governance\/|tools\/|mk\/|AGENTS\.md$|CLAUDE\.md$|README\.md$|Makefile$)/;
const MARKER = /^(<<<<<<< |\|\|\|\|\|\|\| |=======$|>>>>>>> )/m;

try {
  const base = prBase(dir);
  appliedCopy(dir, base, (w) => {
    for (const f of MARKED) {
      const applied = readFileSync(join(w, f), "utf8");
      const here = readFileSync(join(dir, f), "utf8");
      if (MARKER.test(here)) problems.push(`${f} of HEAD still has a marker line`);
      let want = theirsSide(applied);
      if (f === "AGENTS.md") {
        for (const [from, to] of AGENTS_EDITS) {
          const n = want.split(from).length - 1;
          if (n !== 1) {
            problems.push(`AGENTS.md: the 0.11.1 side has ${n} places for the edit of "${from.split("\n")[0].trim()}", not one`);
            continue;
          }
          want = want.replace(from, to);
        }
        const lines = new Set(here.split("\n"));
        const dropped = HEADING_RESTORED ? AGENTS_DROPPED : [...AGENTS_DROPPED, HEADING];
        for (const b of markedBlocks(applied)) {
          for (const line of b.ours.split("\n").filter((l) => l.trim())) {
            if (!dropped.includes(line) && !lines.has(line)) problems.push(`AGENTS.md of HEAD lost the repository's line "${line}"`);
          }
        }
      }
      if (want !== here) problems.push(`${f} of HEAD is not the 0.11.1 side of its marked blocks${f === "AGENTS.md" ? " with the edits of the matrix" : ""}`);
    }
  });
  const files = git(dir, "ls-files").split("\n").filter(Boolean);
  if (!readFileSync(join(dir, "AGENTS.md"), "utf8").includes(`${NEVER_GOVERNANCE}\n`)) problems.push(`AGENTS.md no longer says "${NEVER_GOVERNANCE}"`);
  if (files.some((f) => f.startsWith(GONE_SKILL))) problems.push(`the tree has ${GONE_SKILL} again`);
  for (const f of files.filter((x) => SURFACE.test(x))) {
    let text = "";
    try {
      text = readFileSync(join(dir, f), "utf8");
    } catch {
      continue;
    }
    if (text.includes(GONE_SKILL)) problems.push(`${f} names ${GONE_SKILL}, which the repository removed`);
  }
} catch (err) {
  problems.push(err.message);
}

verdict(
  NAME,
  problems,
  `CODEOWNERS and governance/autonomy.yaml are the 0.11.1 side of their marked blocks byte for byte; AGENTS.md is that side less the sentence on the removed skill${HEADING_RESTORED ? `, with "${HEADING}" back` : ""}, and keeps every line of the repository's side but the ${AGENTS_DROPPED.length} the owner let go; the standing permission still says "${NEVER_GOVERNANCE}"; no marker is left, and no instruction or tool names ${GONE_SKILL}`,
);
