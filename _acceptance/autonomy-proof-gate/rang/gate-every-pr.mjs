// AC-3: the `gate` job reports on every pull request, dependabot's included.
//   - In .github/workflows/ci.yml at HEAD: the workflow runs on pull_request for opened,
//     synchronize and reopened, with no paths or branches filter; the `gate` job has no `if:` of
//     its own and needs no other job (a skipped job counts as passed on GitHub).
//   - On GitHub (read only): the head commit of each dependabot PR of the matrix and of this PR
//     carries a completed `gate` check run whose conclusion is success or failure, not skipped.
// --ci <file> stands in for ci.yml and --runs <json file> for GitHub ({"<pr>": [check runs]}).
// Usage: node gate-every-pr.mjs [--root <dir>] [--ci <file>] [--runs <file>]

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { REPO, broken, jobBlock, opt, root, run, verdict, yaml } from "./lib.mjs";
import { BOT_PRS, PR } from "./matrix.mjs";

const NAME = "gate-every-pr";
const dir = root();
const problems = [];
const seen = [];

function gh(...args) {
  const r = run("gh", args);
  if (r.code !== 0) throw new Error(`gh ${args.join(" ")}: ${r.err.trim()}`);
  return r.out;
}

try {
  const ciText = readFileSync(opt("ci") ?? join(dir, ".github/workflows/ci.yml"), "utf8");
  const ci = yaml(ciText);
  const on = ci.on ?? ci[true]; // PyYAML reads a bare `on:` key as true
  const pr = on?.pull_request;
  if (pr === undefined) problems.push("ci.yml does not run on pull_request");
  else {
    const types = pr?.types ?? ["opened", "synchronize", "reopened"];
    for (const t of ["opened", "synchronize", "reopened"]) if (!types.includes(t)) problems.push(`ci.yml does not run on pull_request ${t}`);
    for (const k of ["paths", "paths-ignore", "branches", "branches-ignore"]) if (pr?.[k]) problems.push(`ci.yml filters pull_request by ${k}`);
  }
  const gate = ci.jobs?.gate;
  if (!gate) problems.push("ci.yml has no gate job");
  else {
    if (gate.if !== undefined) problems.push(`the gate job has an if: ${gate.if}`);
    if (gate.needs !== undefined) problems.push(`the gate job needs ${[].concat(gate.needs).join(", ")}`);
    const block = jobBlock(ciText, "gate") ?? "";
    if (!/pre-merge-check\.sh/.test(block)) problems.push("the gate job does not run pre-merge-check.sh");
    const reads = block.split("\n").filter((l) => /autonomy|governance\//.test(l));
    if (reads.length > 0) problems.push(`the gate job reads the policy: ${reads[0].trim()}`);
  }

  const fake = opt("runs") ? JSON.parse(readFileSync(opt("runs"), "utf8")) : null;
  for (const n of [...BOT_PRS, PR]) {
    let runs;
    let who = "";
    if (fake) runs = fake[String(n)] ?? [];
    else {
      const [login, sha] = gh("pr", "view", String(n), "--repo", REPO, "--json", "author,headRefOid", "-q", '.author.login + " " + .headRefOid')
        .trim()
        .split(" ");
      who = login;
      if (BOT_PRS.includes(n) && !/dependabot/.test(login)) problems.push(`#${n} is not dependabot's (${login})`);
      runs = JSON.parse(gh("api", `repos/${REPO}/commits/${sha}/check-runs?per_page=100`, "--jq", "[.check_runs[] | {name, status, conclusion}]"));
    }
    const g = runs.filter((r) => r.name === "gate");
    const reported = g.filter((r) => r.status === "completed" && ["success", "failure"].includes(r.conclusion));
    if (reported.length === 0) {
      const what = g.map((r) => `${r.status}/${r.conclusion}`).join(", ") || "none";
      problems.push(`#${n} has no reported gate (gate runs: ${what})`);
    } else seen.push(`#${n}${who ? ` ${who.replace("app/", "")}` : ""} ${reported[0].conclusion}`);
  }
} catch (err) {
  broken(NAME, err);
}

verdict(
  NAME,
  problems,
  `ci.yml runs on every pull request and the gate job has no if:, no needs and reads no policy; gate reported on ${seen.join(", ")}`,
);
