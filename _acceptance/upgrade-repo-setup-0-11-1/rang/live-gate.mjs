// AC-9: the new workflow does its work on this pull request itself, as GitHub ran it. On the
// head commit (HEAD, which must be pushed), the latest run of "Autonomy gate" for the pull request:
//   - ended in success, its jobs `tier` and `autonomy` too;
//   - put the pull request at tier WANT_TIER (the label risk:<tier>, or, while the repository has no
//     such label before tools/github_setup.py --apply, the warning that names it);
//   - ran the step that holds a change above low (not skipped);
// and the pull request has no auto-merge on.
// The autonomy check is green by design once auto-merge is off: it does not go red for `high`.
// --sha and --tier stand in for the head commit and the tier expected (two-way.mjs).
// Usage: node live-gate.mjs [--root <dir>] [--sha <commit>] [--tier <tier>]

import { git, root, run, verdict } from "./lib.mjs";
import { PR, WANT_TIER, WORKFLOW_NAME, HOLD_STEP } from "./matrix.mjs";

const NAME = "live-gate";
const dir = root();
const argv = process.argv.slice(2);
const opt = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : null);
const problems = [];
const sha = opt("--sha") ?? git(dir, "rev-parse", "HEAD").trim();
const want = opt("--tier") ?? WANT_TIER;

function gh(...args) {
  const r = run("gh", args, { cwd: dir });
  if (r.code !== 0) throw new Error(`gh ${args.slice(0, 3).join(" ")} failed: ${r.err.trim()}`);
  return r.out;
}

try {
  const runs = JSON.parse(gh("run", "list", "--commit", sha, "--event", "pull_request", "--workflow", WORKFLOW_NAME, "--limit", "20", "--json", "databaseId,status,conclusion,createdAt"));
  const latest = runs.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  if (!latest) throw new Error(`there is no run of "${WORKFLOW_NAME}" on ${sha.slice(0, 8)}: push it and let it run`);
  if (latest.status !== "completed") throw new Error(`the run ${latest.databaseId} of "${WORKFLOW_NAME}" on ${sha.slice(0, 8)} has not ended`);
  if (latest.conclusion !== "success") problems.push(`the run ${latest.databaseId} of "${WORKFLOW_NAME}" ended ${latest.conclusion}, not success`);

  const { jobs } = JSON.parse(gh("run", "view", String(latest.databaseId), "--json", "jobs"));
  for (const name of ["tier", "autonomy"]) {
    const job = jobs.find((j) => j.name === name);
    if (!job || job.conclusion !== "success") problems.push(`the job ${name} ended ${job?.conclusion ?? "missing"}, not success`);
  }
  const hold = jobs.find((j) => j.name === "autonomy")?.steps?.find((s) => s.name === HOLD_STEP);
  const held = hold?.conclusion === "success";
  if ((want !== "low") !== held) problems.push(`the step "${HOLD_STEP}" ${hold?.conclusion ?? "is missing"}: wrong for a ${want} change`);

  const { labels, autoMergeRequest } = JSON.parse(gh("pr", "view", String(PR), "--json", "labels,autoMergeRequest"));
  const label = labels.map((l) => l.name).find((n) => n.startsWith("risk:"));
  let tier = label?.slice("risk:".length) ?? null;
  if (!tier) {
    const log = gh("run", "view", String(latest.databaseId), "--log");
    tier = /No label risk:(low|medium|high) on this repository yet/.exec(log)?.[1] ?? null;
  }
  if (tier !== want) problems.push(`the workflow put the pull request at tier ${tier ?? "none"}, not ${want}`);
  if (autoMergeRequest) problems.push(`auto-merge is on for #${PR}`);
} catch (err) {
  problems.push(err.message);
}

verdict(
  NAME,
  problems,
  `on #${PR} at ${sha.slice(0, 8)}, "${WORKFLOW_NAME}" ran green, put the pull request at tier ${want}, held it above low, and auto-merge is off`,
);
