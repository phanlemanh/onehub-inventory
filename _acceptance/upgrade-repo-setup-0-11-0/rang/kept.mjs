// AC-3: the files the pull request keeps as the repository has them, and why.
//   - The eight files of KEPT are the base's byte for byte, and governance/outside.toml is not in
//     HEAD; .repo-setup.json records no hash for it.
//   - Taking .claude/settings.json would loosen the session's permissions: on a copy of the base the
//     tag's side of the marked block has neither deny line, and HEAD has both.
//   - tools/ontology_checks.py is in HEAD and is called by nothing: no import, and no command in code,
//     configuration or an instruction for agents (skills, README, the PR template: *.md too).
//   - The lines decision 0046 says an upgrade keeps: .gitattributes and .github/workflows/security.yml
//     are the base's.
// Usage: node kept.mjs [--root <dir>]

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { appliedCopy, git, markedBlocks, prBase, root, run, show, verdict } from "./lib.mjs";
import { DENY_LINES, KEPT, MANIFEST, NOT_LAID, UNCALLED } from "./matrix.mjs";

const NAME = "kept";
const dir = root();
const problems = [];
const SETTINGS = ".claude/settings.json";

try {
  const base = prBase(dir);
  for (const f of Object.keys(KEPT)) {
    const was = show(dir, base, f);
    if (was === null) problems.push(`the base has no ${f}`);
    else if (show(dir, "HEAD", f) !== was) problems.push(`${f} is not the base's (${KEPT[f]})`);
  }
  for (const f of [".gitattributes", ".github/workflows/security.yml"]) {
    if (show(dir, "HEAD", f) !== show(dir, base, f)) problems.push(`${f} is not the base's (decision 0046 keeps its lines)`);
  }
  if (show(dir, "HEAD", NOT_LAID) !== null) problems.push(`HEAD has ${NOT_LAID}: governance/ is the owner's`);
  const manifest = JSON.parse(show(dir, "HEAD", MANIFEST) ?? "{}");
  if (NOT_LAID in (manifest.files ?? {})) problems.push(`${MANIFEST} records a hash for ${NOT_LAID}: the next upgrade would not lay it`);

  const head = show(dir, "HEAD", SETTINGS) ?? "";
  for (const l of DENY_LINES) if (!head.includes(l)) problems.push(`${SETTINGS} of HEAD lacks ${l}`);
  appliedCopy(dir, base, (w) => {
    const blocks = markedBlocks(readFileSync(join(w, SETTINGS), "utf8"));
    if (blocks.length !== 1) problems.push(`the tag marks ${blocks.length} blocks in ${SETTINGS}, not 1`);
    else {
      for (const l of DENY_LINES) {
        if (blocks[0].theirs.includes(l)) problems.push(`the 0.11.0 side of ${SETTINGS} keeps ${l}: keeping the file would not be needed`);
        if (!blocks[0].ours.includes(l)) problems.push(`this repository's side of ${SETTINGS} lacks ${l}`);
      }
    }
  });

  if (!existsSync(join(dir, UNCALLED))) problems.push(`${UNCALLED} is not in the tree`);
  const files = git(dir, "ls-files").split("\n").filter((f) => f && f !== UNCALLED && !f.startsWith("_acceptance/") && !f.startsWith("node_modules/"));
  const callers = [];
  const CALL = /\bimport\s+ontology_checks\b|\bfrom\s+ontology_checks\b|\bontology_checks\.[A-Za-z_]+\s*\(|python3?\s+(?:-\S+\s+)*tools\/ontology_checks\.py/;
  for (const f of files.filter((x) => /\.(py|mk|sh|mjs|js|ts|json|ya?ml|toml|md)$|(^|\/)Makefile$/.test(x))) {
    const text = readFileSync(join(dir, f), "utf8");
    if (CALL.test(text)) callers.push(f);
  }
  if (callers.length) problems.push(`${UNCALLED} is called by ${callers.join(", ")}`);
  const probe = run("python3", ["-I", "-c", "import sys; sys.path.insert(0,'tools'); import ontology_actions, sys; print('ontology_checks' in sys.modules)"], { cwd: dir });
  if (probe.out.trim() !== "False") problems.push(`loading tools/ontology_actions.py loads ${UNCALLED} (${(probe.out + probe.err).trim().split("\n").pop()})`);
} catch (err) {
  problems.push(err.message);
}

verdict(
  NAME,
  problems,
  `the ${Object.keys(KEPT).length} kept files are the base's byte for byte and ${NOT_LAID} is neither in HEAD nor hashed in ${MANIFEST}; the 0.11.0 side of ${SETTINGS} drops both Edit deny lines, which HEAD keeps; ${UNCALLED} is in the tree and nothing calls it; .gitattributes and security.yml are the base's`,
);
