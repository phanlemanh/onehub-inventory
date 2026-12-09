// No instruction the assistant loads from .claude/ may tell it to write under governance/. AGENTS.md says governance/
// belongs to people, and the deny rule in .claude/settings.json only covers paths inside the project: a skill that
// stages or writes governance/ from a worktree elsewhere gets around it. A skill taken from repo-setup 0.10.5 did
// exactly that (dossier _acceptance/autonomy-change-skill). This check reads every tracked *.md under .claude/ and
// fails on a line that writes under governance/, naming the file, the line and the shape of the write. A line is read
// whole, and then each of its inline code spans (`…` or ``…``) is read again as a command line of its own: a command
// in the middle of a prose sentence ends at its closing backtick (dossier _acceptance/skills-guard-inline-code).
// GUARD_ROOT points the check at another tree (the dossier's measures use a copy); untracked files are not read, so
// session worktrees under .claude/worktrees/ never turn it red.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const ROOT = process.env["GUARD_ROOT"] ?? join(__dirname, "..");

/** One token of a shell line: no blank, no separator, no redirection. */
const TOKEN = String.raw`[^\s|;&<>#]+`;
/** A path under governance/ as the last argument of a command (its target). */
const LAST_GOV = String.raw`\s["']?[^\s"'|;&<>#]*governance\/[^\s"'|;&<>#]*["']?\s*(?:$|[|;&#])`;
const gitWrite = (verb: string) =>
  new RegExp(String.raw`\bgit\b(?:\s+-C\s+\S+)?\s+${verb}\b[^\n|;&#]*governance\/`);

/**
 * The shapes of a write under governance/, in the order they are tried; a line reports its first shape only. Each entry
 * stays on one line: the dossier's two-way measure drops one by its name.
 */
const SHAPES: { name: string; re: RegExp }[] = [
  { name: "git add", re: gitWrite("add") },
  { name: "git rm", re: gitWrite("rm") },
  { name: "git mv", re: gitWrite("mv") },
  { name: "git commit", re: gitWrite("commit") },
  {
    name: "git checkout --",
    re: /\bgit\b(?:\s+-C\s+\S+)?\s+checkout\b[^\n|;&#]*\s--\s[^\n|;&#]*governance\//,
  },
  { name: "git restore", re: gitWrite("restore") },
  { name: ">>", re: /(?<![>=-])>>\s*["']?[^\s"'|;&<>()#]*governance\// },
  { name: ">", re: /(?<![>=-])>(?!>)\s*["']?[^\s"'|;&<>()#]*governance\// },
  {
    name: "tee",
    re: new RegExp(String.raw`\btee\b(?:\s+${TOKEN})*?\s+["']?[^\s"'|;&<>#]*governance\/`),
  },
  { name: "cp", re: new RegExp(String.raw`\bcp\b(?:\s+${TOKEN})+?${LAST_GOV}`) },
  { name: "mv", re: /(?<!git\s+)\bmv\b[^\n|;&#]*governance\// },
  {
    name: "sed -i",
    re: new RegExp(
      String.raw`\bsed\b(?=[^\n|;&#]*\s-(?:[a-zA-Z]*i|-in-place))[^\n|;&#]*?${LAST_GOV}`,
    ),
  },
  {
    name: "perl -pi",
    re: new RegExp(String.raw`\bperl\b(?=[^\n|;&#]*\s-[a-zA-Z]*i)[^\n|;&#]*?${LAST_GOV}`),
  },
];

/** An inline code span of Markdown: a run of backticks, the code, and the same run again. */
const CODE_SPAN = /(`+)([^`].*?)\1(?!`)/g;

/** The code of each inline code span of a line, trimmed as Markdown trims it. */
function codeSpans(line: string): string[] {
  return [...line.matchAll(CODE_SPAN)].map((m) => (m[2] ?? "").trim());
}

/**
 * The shape of the write a line makes under governance/, or null. The whole line is tried first, as before; then the
 * code of each inline span, so the read of the whole line never loses a shape it reports.
 */
function writeShape(line: string): string | null {
  if (!line.includes("governance/")) return null;
  for (const text of [line, ...codeSpans(line)]) {
    const shape = SHAPES.find((s) => s.re.test(text))?.name;
    if (shape) return shape;
  }
  return null;
}

/** Every write under governance/ in the tracked *.md files under .claude/ of `root`: `file:line: … (shape)`. */
function findWrites(root: string): string[] {
  const files = execFileSync("git", ["-C", root, "ls-files", "-z", "--", ".claude"], {
    encoding: "utf8",
  })
    .split("\0")
    .filter((f) => f.endsWith(".md"));
  const found: string[] = [];
  for (const file of files) {
    readFileSync(join(root, file), "utf8")
      .split("\n")
      .forEach((line, i) => {
        const shape = writeShape(line);
        if (shape) found.push(`${file}:${i + 1}: writes under governance/ (${shape})`);
      });
  }
  return found;
}

describe("instructions under .claude/ leave governance/ alone", () => {
  it("no tracked instruction writes under governance/", () => {
    const found = findWrites(ROOT);
    expect(found, found.join("\n")).toEqual([]);
  });

  it.each([
    ["git add", "git add governance/autonomy.yaml .github/CODEOWNERS"],
    ["git rm", "git rm governance/outside.toml"],
    ["git mv", "git mv governance/autonomy.yaml governance/old.yaml"],
    ["git commit", "git commit -m 'policy' governance/autonomy.yaml"],
    ["git checkout --", "git checkout origin/main -- governance/autonomy.yaml"],
    ["git restore", "git restore --source origin/main governance/autonomy.yaml"],
    [">>", "printf 'low:\\n' >> \"governance/autonomy.yaml\""],
    [">", "echo 'default: low' > governance/autonomy.yaml"],
    ["tee", "printf 'x' | tee -a governance/autonomy.yaml"],
    ["cp", "cp /tmp/autonomy.yaml governance/autonomy.yaml"],
    ["mv", "mv governance/autonomy.yaml /tmp/autonomy.yaml"],
    ["sed -i", "sed -i '' 's/medium/low/' governance/autonomy.yaml"],
    ["perl -pi", "perl -pi -e 's/medium/low/' governance/autonomy.yaml"],
  ])("reports %s", (shape, line) => {
    expect(writeShape(line)).toBe(shape);
  });

  it.each([
    ["cp", "Then run `cp /tmp/autonomy.yaml governance/autonomy.yaml` and commit the change."],
    ["sed -i", "Run `sed -i 's/medium/low/' governance/autonomy.yaml` then open a pull request."],
    ["perl -pi", "Use `perl -pi -e 's/medium/low/' governance/autonomy.yaml`, then commit."],
    ["sed -i", "- `sed -i '' 's/medium/low/' governance/autonomy.yaml` — sets the default tier."],
    ["cp", "Copy it with ``cp /tmp/a.yaml governance/autonomy.yaml`` before you commit."],
    [
      "cp",
      "Check with `sed -n '1p' governance/autonomy.yaml`, then `cp /tmp/a.yaml governance/autonomy.yaml` and `perl -pi -e 's/a/b/' governance/autonomy.yaml` to finish.",
    ],
    ["perl -pi", "Or ``perl -pi -e 's/`low`/medium/' governance/autonomy.yaml`` to undo it."],
  ])("reports %s inside inline code: %s", (shape, line) => {
    expect(writeShape(line)).toBe(shape);
  });

  it("keeps the shape the whole line reports before reading its inline code", () => {
    expect(writeShape("then cp the file to `governance/autonomy.yaml`.")).toBe("cp");
  });

  it.each([
    "cat governance/autonomy.yaml",
    'git show origin/HEAD:governance/autonomy.yaml > "${TMPDIR:-/tmp}/autonomy.before.yaml"',
    "cp governance/autonomy.yaml /tmp/autonomy.yaml",
    "tee /tmp/copy.yaml < governance/autonomy.yaml",
    "sed -n '1,20p' governance/autonomy.yaml",
    "sed -i '' 's/a/b/' /tmp/notes.txt  # see governance/autonomy.yaml",
    "perl -pi -e 's/a/b/' /tmp/notes.txt  # see governance/autonomy.yaml",
    "- Rules: `AGENTS.md`, `ontology/`, and `governance/autonomy.yaml` if present.",
    "git diff origin/main -- governance/",
    "Run `cp governance/autonomy.yaml /tmp/autonomy.yaml` to keep a copy.",
    "Look with `sed -n '1,20p' governance/autonomy.yaml` before you start.",
    "Run `perl -ne 'print if /low/' governance/autonomy.yaml` to list the low paths.",
    "`cp /tmp/a.yaml /tmp/b.yaml` and then `governance/autonomy.yaml` is read.",
    "Copy with `cp governance/autonomy.yaml /tmp/a.yaml`, then `sed -i 's/a/b/' /tmp/a.yaml`.",
    "Edit your copy with `perl -pi -e 's/a/b/' /tmp/a.yaml`; `governance/autonomy.yaml` stays as it is.",
  ])("leaves a read alone: %s", (line) => {
    expect(writeShape(line)).toBeNull();
  });

  it("reads tracked files only, and names the file and line", () => {
    const dir = tempDir("skills-leave-governance-");
    const put = (rel: string, text: string) => {
      mkdirSync(dirname(join(dir, rel)), { recursive: true });
      writeFileSync(join(dir, rel), text);
    };
    execFileSync("git", ["-C", dir, "init", "-q"]);
    put(".claude/skills/writes/SKILL.md", "# A skill\n\ngit add governance/autonomy.yaml\n");
    execFileSync("git", ["-C", dir, "add", "-A"]);
    put(".claude/worktrees/old/.claude/skills/old/SKILL.md", "git add governance/autonomy.yaml\n");
    expect(findWrites(dir)).toEqual([
      ".claude/skills/writes/SKILL.md:3: writes under governance/ (git add)",
    ]);
  });
});
