// AC-5: on GitHub (read only), the branch rule «repo-setup: protect default branch» is active on
// the default branch and requires every check of the matrix, `gate` among them; the repository
// merges by merge commit only (no rebase); the `production` environment still has its required
// reviewer and its branch rule.
// --github <json file> stands in for GitHub: {"ruleset": …, "repo": …, "production": …}.
// Usage: node ruleset.mjs [--github <file>]

import { readFileSync } from "node:fs";

import { REPO, broken, opt, run, verdict } from "./lib.mjs";
import { OWNER, REQUIRED, RULESET } from "./matrix.mjs";

const NAME = "ruleset";
const problems = [];

function api(path) {
  const r = run("gh", ["api", path]);
  if (r.code !== 0) throw new Error(`gh api ${path}: ${r.err.trim()}`);
  return JSON.parse(r.out);
}

try {
  let ruleset;
  let repo;
  let production;
  if (opt("github")) ({ ruleset, repo, production } = JSON.parse(readFileSync(opt("github"), "utf8")));
  else {
    const found = api(`repos/${REPO}/rulesets`).find((r) => r.name === RULESET);
    if (!found) throw new Error(`no ruleset named "${RULESET}"`);
    ruleset = api(`repos/${REPO}/rulesets/${found.id}`);
    repo = api(`repos/${REPO}`);
    production = api(`repos/${REPO}/environments/production`);
  }

  if (ruleset.enforcement !== "active") problems.push(`the rule is ${ruleset.enforcement}, not active`);
  if (!(ruleset.conditions?.ref_name?.include ?? []).includes("~DEFAULT_BRANCH")) problems.push("the rule does not cover the default branch");
  const checks = (ruleset.rules ?? []).find((r) => r.type === "required_status_checks")?.parameters?.required_status_checks ?? [];
  const names = checks.map((c) => c.context);
  const missing = REQUIRED.filter((c) => !names.includes(c));
  if (missing.length > 0) problems.push(`the rule does not require ${missing.join(", ")}`);

  // Reported, not required: a one-owner repository cannot ask its owner to approve their own
  // pull request, so the human tiers are kept by word (AGENTS.md), as they were before this PR.
  const review = (ruleset.rules ?? []).find((r) => r.type === "pull_request")?.parameters ?? {};
  const approvals = review.required_approving_review_count ?? 0;
  const codeOwner = review.require_code_owner_review === true;

  if (repo.allow_rebase_merge !== false) problems.push("the repository still allows rebase merges");
  if (repo.allow_merge_commit !== true) problems.push("the repository does not allow merge commits");

  const reviewers = (production.protection_rules ?? [])
    .filter((p) => p.type === "required_reviewers")
    .flatMap((p) => (p.reviewers ?? []).map((r) => `@${r.reviewer?.login}`));
  if (!reviewers.includes(OWNER)) problems.push(`production no longer requires ${OWNER} to approve`);
  const branchRule = (production.protection_rules ?? []).some((p) => p.type === "branch_policy");
  if (!production.deployment_branch_policy || !branchRule) problems.push("production lost its branch rule");
  var line = `"${RULESET}" is active on the default branch and requires ${names.join(", ")}; rebase merges are off; production still requires ${OWNER} and keeps its branch rule; the rule asks ${approvals} approvals and ${codeOwner ? "a" : "no"} code owner review, so medium and high are kept by word`;
} catch (err) {
  broken(NAME, err);
}

verdict(NAME, problems, line);
