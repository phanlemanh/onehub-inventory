// AC-5: the known limit, said out loud at every grading round.
//   - On GitHub (read only) the branch rule «repo-setup: protect default branch» is active on the
//     default branch and requires the proof `gate`.
//   - The line reports, over every rule in force on the default branch (all rulesets, read through
//     the effective rules, plus classic branch protection if any), the most approvals asked and
//     whether any asks a code owner review (today 0 and no).
//   - With no code owner review the high tier is kept only by AGENTS.md «Do not merge a pull
//     request yourself…», which must be there; and the line says the tiers of AGENTS.md itself
//     (today low and T1: a pull request that drops the sentence merges with no person).
// --github <json file> stands in for GitHub: {"ruleset": …, "effective": […], "classic": … | null},
// as github() of lib.mjs reads it.
// Usage: node limits.mjs [--root <dir>] [--github <file>]

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { autonomy, broken, gateTiers, github, opt, root, verdict } from "./lib.mjs";
import { KEPT_BY_WORD, PROOF, RULESET } from "./matrix.mjs";

const NAME = "limits";
const dir = root();
const problems = [];

const flat = (t) => t.replace(/\s+/g, " ");

try {
  const g = opt("github") ? JSON.parse(readFileSync(opt("github"), "utf8")) : github();
  const { ruleset, effective, classic } = g;

  if (ruleset.enforcement !== "active") problems.push(`the rule is ${ruleset.enforcement}, not active`);
  if (!(ruleset.conditions?.ref_name?.include ?? []).includes("~DEFAULT_BRANCH")) problems.push("the rule does not cover the default branch");
  const checks = (ruleset.rules ?? []).find((r) => r.type === "required_status_checks")?.parameters?.required_status_checks ?? [];
  if (!checks.some((c) => c.context === PROOF)) problems.push(`the rule does not require ${PROOF}`);

  // Reported, not required: a one-owner repository cannot ask its owner to approve their own pull
  // request, so the person's tiers are kept by word.
  const reviews = (effective ?? []).filter((r) => r.type === "pull_request").map((r) => r.parameters ?? {});
  const classicReview = classic?.required_pull_request_reviews;
  if (classicReview) reviews.push(classicReview);
  const approvals = Math.max(0, ...reviews.map((p) => p.required_approving_review_count ?? 0));
  const codeOwner = reviews.some((p) => p.require_code_owner_review === true);
  const sources = new Set((effective ?? []).map((r) => r.ruleset_id)).size + (classic ? 1 : 0);

  const agents = readFileSync(join(dir, "AGENTS.md"), "utf8");
  if (!flat(agents).includes(flat(KEPT_BY_WORD))) problems.push("AGENTS.md no longer says agents do not merge what is not low");
  const own = autonomy(dir, "--files", "AGENTS.md").json?.tier ?? "unknown";
  const gate = gateTiers(dir, ["AGENTS.md"])["AGENTS.md"];
  const keeper =
    own === "low" && gate === "T1"
      ? "AGENTS.md itself is low and T1: a pull request that drops the sentence merges with no person"
      : `AGENTS.md itself is ${own} and ${gate}`;

  var line = `"${RULESET}" is active on the default branch and requires ${PROOF}; the ${sources} rules in force ask at most ${approvals} approvals and ${codeOwner ? "a" : "no"} code owner review, so ${codeOwner ? "GitHub keeps the high tier" : `the high tier is kept only by AGENTS.md: agents do not merge what is not low; ${keeper}`}`;
} catch (err) {
  broken(NAME, err);
}

verdict(NAME, problems, line);
