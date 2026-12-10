#!/usr/bin/env node
// E4 of sua-sau-gop-19a (AC-4): the database cells of CI passed for this branch's head, by CI's own rule.
//
// Row 19a merged while the Postgres cells were skipped on a draft PR; this is the measure that would have caught it.
// It reads CI's rule, not cell names (S4 round 2, supervisor ruling G-1012-20):
//   (a) the branch contains origin/main and the PR head is HEAD;
//   (b) every check of that head is SUCCESS, except two read apart by name: `gate` (the pre-merge acceptance check, green
//       only once this round's report exists — `gop` holds it at merge) and `e2e` (ci.yml runs it on pushes to main
//       only, so SKIPPED is its normal state on a PR; the same suite runs in the grading round as E8);
//   (c) the summary cell `e2e-db` is SUCCESS, and the parts ran green — either the parts of this very run, every
//       `e2e-db-phan (…)` SUCCESS with `cach-ly-bai-db` among them; or, when the parts were skipped, the log of
//       `e2e-db-khoa` says «e2e-db not run again: same inputs as run <url> at commit <sha>», and that run's parts are
//       all SUCCESS, `cach-ly-bai-db` among them, on a commit of this branch (an ancestor of HEAD, not on main).
//       «no input changed from main» does not pass: this row edits those very tests, so one real run is required.
//
//   node _acceptance/sua-sau-gop-19a/rang/ci-o-db.mjs                     → reads the PR of this branch
//   node _acceptance/sua-sau-gop-19a/rang/ci-o-db.mjs --luot-dung-lai <run id>
//       counter-proof: checks only rule (c)'s reused run, as if the reuse line named <run id>.
import { execFileSync } from "node:child_process";

const REPO = "phanlemanh/onehub-inventory";
const sh = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 26 }).trim();
const gh = (...a) => sh("gh", a);
const isAncestor = (a, b) => {
  try {
    execFileSync("git", ["merge-base", "--is-ancestor", a, b]);
    return true;
  } catch {
    return false;
  }
};
const problems = [];
const bad = (m) => {
  console.log(`ci-o-db: ${m}`);
  problems.push(m);
};

/** Rule (c), reused path: the parts of run <id> all green, cach-ly-bai-db among them, on a commit of this branch. */
function reusedRunGreen(runId) {
  const head = gh("api", `repos/${REPO}/actions/runs/${runId}`, "--jq", ".head_sha");
  const jobs = gh("api", "--paginate", `repos/${REPO}/actions/runs/${runId}/jobs?per_page=100`, "--jq", '.jobs[] | [.name, .conclusion] | @tsv')
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      const [name, conclusion] = l.split("\t");
      return { name, conclusion };
    });
  const parts = jobs.filter((j) => /^e2e-db-phan \(/.test(j.name));
  console.log(`ci-o-db: reused run ${runId} at ${head}: ${parts.length} parts`);
  for (const p of parts) console.log(`  ${p.name} ${p.conclusion}`);
  if (!parts.length) bad(`reused run ${runId} has no e2e-db-phan part`);
  if (parts.some((p) => p.conclusion !== "success")) bad(`reused run ${runId} has a part not success`);
  if (!parts.some((p) => p.name === "e2e-db-phan (cach-ly-bai-db)")) bad(`reused run ${runId} has no cach-ly-bai-db part`);
  sh("git", ["fetch", "-q", "origin", "main"]);
  if (!isAncestor(head, "HEAD")) bad(`reused run ${runId} is at ${head}, not a commit of this branch`);
  else if (isAncestor(head, "origin/main")) bad(`reused run ${runId} is at ${head}, a commit of main, not of this branch`);
}

const at = process.argv.indexOf("--luot-dung-lai");
if (at !== -1) {
  reusedRunGreen(process.argv[at + 1]);
  console.log(problems.length ? `ci-o-db: ${problems.length} problem(s)` : "ci-o-db: reused run passes");
  process.exit(problems.length ? 1 : 0);
}

// (a)
const branch = sh("git", ["rev-parse", "--abbrev-ref", "HEAD"]);
const HEAD = sh("git", ["rev-parse", "HEAD"]);
sh("git", ["fetch", "-q", "origin", "main"]);
if (!isAncestor("origin/main", "HEAD")) {
  console.log(`ci-o-db: branch ${branch} does not contain origin/main`);
  process.exit(1);
}
const pr = JSON.parse(gh("pr", "view", branch, "--repo", REPO, "--json", "headRefOid,statusCheckRollup"));
if (pr.headRefOid !== HEAD) {
  console.log(`ci-o-db: PR head ${pr.headRefOid} is not HEAD ${HEAD}`);
  process.exit(1);
}
const checks = (pr.statusCheckRollup || []).map((c) => ({
  name: c.name || c.context,
  ok: c.conclusion || c.state,
  url: c.detailsUrl || c.targetUrl || "",
}));

// (b)
const apart = { gate: () => true, e2e: (ok) => ok === "SKIPPED" || ok === "SUCCESS" };
const isPart = (n) => /^e2e-db-phan \(/.test(n);
for (const c of checks) {
  const read = apart[c.name];
  console.log(`${c.name} ${c.ok}${read ? " (read apart)" : ""}`);
  if (isPart(c.name)) continue; // rule (c)
  if (read ? !read(c.ok) : c.ok !== "SUCCESS") bad(`${c.name} is ${c.ok}`);
}

// (c)
const summary = checks.find((c) => c.name === "e2e-db");
if (!summary || summary.ok !== "SUCCESS") bad("summary cell e2e-db is not SUCCESS");
const parts = checks.filter((c) => isPart(c.name));
const ran = parts.filter((p) => p.ok !== "SKIPPED");
if (ran.length) {
  if (parts.some((p) => p.ok !== "SUCCESS")) bad("a part of this run is not SUCCESS");
  if (!parts.some((p) => p.name === "e2e-db-phan (cach-ly-bai-db)")) bad("this run has no cach-ly-bai-db part");
  console.log(`ci-o-db: ${parts.length} parts ran on this head`);
} else {
  const khoa = checks.find((c) => c.name === "e2e-db-khoa");
  const job = khoa?.url.match(/\/job\/(\d+)/)?.[1];
  if (!job) bad("parts skipped and no e2e-db-khoa job to read");
  else {
    const log = gh("api", `repos/${REPO}/actions/jobs/${job}/logs`);
    const reuse = log.match(/^\S+ e2e-db not run again: same inputs as run \S*\/runs\/(\d+) at commit ([0-9a-f]{40})\./m);
    if (/^\S+ e2e-db not run: no input changed from main/m.test(log))
      bad("parts not run because inputs match main — this row needs a real run");
    else if (!reuse) bad("parts skipped and e2e-db-khoa names no reused green run");
    else {
      console.log(`ci-o-db: parts skipped, reusing run ${reuse[1]} at commit ${reuse[2]}`);
      reusedRunGreen(reuse[1]);
    }
  }
}

if (problems.length) {
  console.log(`ci-o-db: ${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`ci-o-db: CI passes on ${HEAD}`);
