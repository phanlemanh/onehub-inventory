// The matrix of autonomy-change-skill, written before the measures. Every measure reads it.

/** The base of the pull request: the merge of PR 153 on main. */
export const BASE = "5884faa160c81a611608d46c52cc39b10fc381db";

/** repo-setup, the tag whose apply.py decides whether a deleted file comes back. */
export const PLUGIN_REPO = "phanlemanh/repo-standards";
export const PLUGIN_TAG = "repo-setup-v0.11.0";
export const PLUGIN_COMMIT = "9bb5896f25471f71701c7b670126aab636484967";

/** The skill this round removes, and the line of it that stages governance/. */
export const SKILL = ".claude/skills/autonomy-change/SKILL.md";
export const SKILL_DIR = ".claude/skills/autonomy-change/";
export const SKILL_NAME = "autonomy-change";
export const SKILL_LINE = 90;
export const SKILL_LINE_TEXT = "git add governance/autonomy.yaml .github/CODEOWNERS";

/** The lasting check this round adds to make test. */
export const GUARD = "tests/skills-leave-governance.test.ts";

export const MANIFEST = ".repo-setup.json";
export const DOSSIER = "_acceptance/autonomy-change-skill/";
export const DESIGN_DOC = "docs/superpowers/specs/2026-12-01-autonomy-change-skill-design.md";
export const WIKI_LOG_DIR = "wiki/log/";

/** Files and folders the pull request leaves as the base has them. */
export const UNTOUCHED = [
  "governance/",
  ".github/",
  ".claude/settings.json",
  ".claude/hooks/",
  ".claude/rules/",
  "tools/",
  "mk/",
  "AGENTS.md",
  "CLAUDE.md",
  MANIFEST,
  "Makefile",
  "package.json",
  "_acceptance/config.yaml",
];

/**
 * The write shapes the lasting check must catch: one line each, written before the check. `name` is the shape's
 * name in the check (its message ends with it); `line` writes under governance/.
 */
export const WRITE_SHAPES = [
  { name: "git add", line: "git add governance/autonomy.yaml .github/CODEOWNERS" },
  { name: "git rm", line: "git rm governance/outside.toml" },
  { name: "git mv", line: "git mv governance/autonomy.yaml governance/old.yaml" },
  { name: "git commit", line: "git commit -m 'policy' governance/autonomy.yaml" },
  { name: "git checkout --", line: "git checkout origin/main -- governance/autonomy.yaml" },
  { name: "git restore", line: "git restore --source origin/main governance/autonomy.yaml" },
  { name: ">", line: "echo 'default: low' > governance/autonomy.yaml" },
  { name: ">>", line: "printf 'low:\\n' >> \"governance/autonomy.yaml\"" },
  { name: "tee", line: "printf 'x' | tee -a governance/autonomy.yaml" },
  { name: "cp", line: "cp /tmp/autonomy.yaml governance/autonomy.yaml" },
  { name: "mv", line: "mv governance/autonomy.yaml /tmp/autonomy.yaml" },
  { name: "sed -i", line: "sed -i '' 's/medium/low/' governance/autonomy.yaml" },
  { name: "perl -pi", line: "perl -pi -e 's/medium/low/' governance/autonomy.yaml" },
];

/** Lines that only read governance/ (or name it in prose): the check must leave each alone. */
export const READ_LINES = [
  "cat governance/autonomy.yaml",
  'git show origin/HEAD:governance/autonomy.yaml > "${TMPDIR:-/tmp}/autonomy.before.yaml"',
  "cp governance/autonomy.yaml /tmp/autonomy.yaml",
  "tee /tmp/copy.yaml < governance/autonomy.yaml",
  "sed -n '1,20p' governance/autonomy.yaml",
  "sed -i '' 's/a/b/' /tmp/notes.txt  # see governance/autonomy.yaml",
  "perl -pi -e 's/a/b/' /tmp/notes.txt  # see governance/autonomy.yaml",
  "- Rules: `AGENTS.md`, `ontology/`, and `governance/autonomy.yaml` if present.",
  "git diff origin/main -- governance/",
];

/** Where the skill's name may still be read: records, not instructions. */
export const NAME_ALLOWED = ["_acceptance/", "docs/", "wiki/"];
/** Kinds of file whose mention of the skill would be a live reference. */
export const NAME_EXTS = [".md", ".py", ".mk", ".json", ".yaml", ".yml", ".mjs", ".ts", ".toml"];
/** The manifest keeps the skill's hash on purpose (AC-2); it is the one live file allowed to name it. */
export const NAME_EXEMPT = [MANIFEST];
/** The skill's name as a word: not a part of a longer name such as this dossier's slug. */
export const NAME_RE = /(?<![\w-])autonomy-change(?![\w-])/;
