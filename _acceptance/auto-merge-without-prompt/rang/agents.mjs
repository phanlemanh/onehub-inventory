// AC-7 and AC-9 of auto-merge-without-prompt: the two sentences PR #195 rewrote in AGENTS.md say what
// the "Autonomy tiers" section says, the two old sentences are gone, and the auto-merge command that
// section asks for (with `merge_method` from governance/autonomy.yaml) is the `--auto --merge` form the
// permission test proves free of prompts.
// Usage: node agents.mjs [--agents <file>] [--autonomy <file>]   (two-way.mjs hands broken copies over)
// Prints one line per problem and exits 1, or prints one green line and exits 0.

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? resolve(process.argv[i + 1]) : resolve(ROOT, fallback);
}

/** Lines joined into one space-separated text, so a sentence wrapped over two lines still matches. */
const flat = (text) => text.replace(/\s+/g, " ");

const agents = flat(readFileSync(arg("--agents", "AGENTS.md"), "utf8"));
const autonomyYaml = readFileSync(arg("--autonomy", "governance/autonomy.yaml"), "utf8");

const start = agents.indexOf("## Autonomy tiers");
const end = start < 0 ? -1 : agents.indexOf(" ## ", start + 1);
const tiers = start < 0 ? "" : agents.slice(start, end < 0 ? undefined : end);

const WORKFLOW_NEW =
  "- open pull requests that change `.github/workflows/`; one that only adds a job, a step or a target is `low` and merges itself, any other waits for a code owner;";
const WORKFLOW_OLD = "a code owner merges them";
const CLOSING_NEW =
  "- Do not merge a pull request on your own. A `low` one merges itself when the checks pass; any other merge waits for a person's word, as \"Autonomy tiers\" above says.";
const CLOSING_OLD = ["Do not merge a pull request yourself", "any other merge is a person's decision"];

const problems = [];
if (!tiers) problems.push("autonomy: section \"## Autonomy tiers\" not found");
if (!agents.includes(WORKFLOW_NEW)) problems.push("workflow line missing");
if (agents.includes(WORKFLOW_OLD)) problems.push("old workflow line present");
if (!tiers.includes("adding a job, a step or a target is not"))
  problems.push("autonomy: workflow additions are not said to stay below high");
if (!agents.includes(CLOSING_NEW)) problems.push("closing line missing");
for (const old of CLOSING_OLD)
  if (agents.includes(old)) problems.push(`old closing line present: ${old}`);
if (!tiers.includes("on your own, do not merge it"))
  problems.push("autonomy: a held pull request is not said to wait");
if (!tiers.includes("merge it with the repository's `merge_method`"))
  problems.push("autonomy: merge on a person's word missing");
if (!tiers.includes("`gh pr merge <number> --auto --squash` or `--merge`"))
  problems.push("autonomy: auto-merge command missing");

const method = /^merge_method:\s*(\S+)/m.exec(autonomyYaml)?.[1];
if (method !== "merge")
  problems.push(`merge_method ${method ?? "(absent)"}: auto-merge by policy would ask`);

if (problems.length > 0) {
  for (const p of problems) console.log(`agents: ${p}`);
  process.exit(1);
}
console.log("agents: 0 problems — both sentences agree with Autonomy tiers, merge_method merge");
