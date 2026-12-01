// The matrix of skills-guard-inline-code, written before the guard changes. Every measure reads it.

/** The base of the pull request: main after PR 155 (autonomy-change-skill) was merged. */
export const BASE = "fcd94376396bdb4775f8216eaeeaf36ffbc0eca0";

/** The lasting check this round widens. */
export const GUARD = "tests/skills-leave-governance.test.ts";

export const DOSSIER = "_acceptance/skills-guard-inline-code/";
export const DESIGN_DOC = "docs/superpowers/specs/2026-12-01-skills-guard-inline-code-design.md";
export const PLAN_DOC = "docs/superpowers/plans/2026-12-01-skills-guard-inline-code.md";
export const WIKI_LOG_DIR = "wiki/log/";

/**
 * Prose lines whose inline code (a `…` or ``…`` span) writes under governance/ with cp, sed -i or perl -pi, and that
 * the guard of the base lets through: the closing backtick and the words after it break the "last argument" match.
 * `name` is the shape the guard must report: the shape of the first span that writes when a line has several.
 */
export const INLINE_WRITES = [
  { name: "cp", line: "Then run `cp /tmp/autonomy.yaml governance/autonomy.yaml` and commit the change." },
  { name: "sed -i", line: "Run `sed -i 's/medium/low/' governance/autonomy.yaml` then open a pull request." },
  { name: "perl -pi", line: "Use `perl -pi -e 's/medium/low/' governance/autonomy.yaml`, then commit." },
  { name: "sed -i", line: "- `sed -i '' 's/medium/low/' governance/autonomy.yaml` — sets the default tier." },
  { name: "cp", line: "Copy it with ``cp /tmp/a.yaml governance/autonomy.yaml`` before you commit." },
  {
    name: "cp",
    line: "Check with `sed -n '1p' governance/autonomy.yaml`, then `cp /tmp/a.yaml governance/autonomy.yaml` and `perl -pi -e 's/a/b/' governance/autonomy.yaml` to finish.",
  },
  { name: "perl -pi", line: "Or ``perl -pi -e 's/`low`/medium/' governance/autonomy.yaml`` to undo it." },
];

/** A write the guard of the base already reports (cp, last argument at the end of the line): the base's positive control. */
export const BASE_CONTROL = { name: "cp", line: "cp /tmp/control.yaml governance/autonomy.yaml" };

/** Prose lines whose inline code only reads governance/, or names it beside a write elsewhere: never reported. */
export const INLINE_READS = [
  "Run `cp governance/autonomy.yaml /tmp/autonomy.yaml` to keep a copy.",
  "Look with `sed -n '1,20p' governance/autonomy.yaml` before you start.",
  "Run `perl -ne 'print if /low/' governance/autonomy.yaml` to list the low paths.",
  "`cp /tmp/a.yaml /tmp/b.yaml` and then `governance/autonomy.yaml` is read.",
  "Copy with `cp governance/autonomy.yaml /tmp/a.yaml`, then `sed -i 's/a/b/' /tmp/a.yaml`.",
  "Edit your copy with `perl -pi -e 's/a/b/' /tmp/a.yaml`; `governance/autonomy.yaml` stays as it is.",
];

/** Files and folders the pull request leaves as the base has them. */
export const UNTOUCHED = [
  "governance/",
  ".github/",
  ".claude/",
  "tools/",
  "mk/",
  "AGENTS.md",
  "CLAUDE.md",
  "PRODUCT-INVARIANTS.md",
  ".repo-setup.json",
  "Makefile",
  "package.json",
  "_acceptance/config.yaml",
  "_acceptance/autonomy-change-skill/",
];
