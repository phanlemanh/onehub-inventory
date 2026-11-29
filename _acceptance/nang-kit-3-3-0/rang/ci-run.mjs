// AC-8 (cross-layer): the real CI run on the head of this branch, read from GitHub. Its gate job must have run with
// KIT_TAG v3.3.0 everywhere the log prints it, and pre-merge-check must have printed `rules ran=<r>` with r > 0.
// No CI run on HEAD yet, or one still running, is exit 2: not green, not a failure of the measure.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { git, repoRoot, saveRun, short } from "./kit.mjs";
import { NEW_KIT } from "./matrix.mjs";

const WORKFLOW = "CI";
const JOB = "gate";

function gh(args, cwd = repoRoot()) {
  return execFileSync("gh", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 256 * 1024 * 1024 });
}

// The CI run on `sha`: the newest pull_request run, else the newest push run; null when there is none.
export function findRun(sha) {
  const runs = JSON.parse(gh(["run", "list", "--commit", sha, "--json", "databaseId,workflowName,headSha,status,event,createdAt"]))
    .filter((r) => r.workflowName === WORKFLOW && r.headSha === sha)
    .sort((a, b) => (a.event === b.event ? b.createdAt.localeCompare(a.createdAt) : a.event === "pull_request" ? -1 : 1));
  return runs[0] ?? null;
}

// Text of the gate job's log lines, timestamps dropped: `gh run view --log` prints `job<TAB>step<TAB><ts> <text>`.
export function gateLines(logText) {
  return logText
    .split("\n")
    .filter((l) => l.startsWith(`${JOB}\t`))
    .map((l) => l.split("\t").slice(2).join("\t").replace(/^\S+Z /, ""));
}

export function judge(logText, { runId = "?", sha = "?" } = {}) {
  const lines = gateLines(logText);
  if (!lines.length) return { ok: false, line: `ci-run: run ${runId} has no ${JOB} job log` };
  const tags = [...new Set(lines.map((l) => l.match(/^\s+KIT_TAG:\s*(\S+)\s*$/)?.[1]).filter(Boolean))];
  if (!tags.length) return { ok: false, line: `ci-run: ${JOB} job printed no KIT_TAG` };
  const other = tags.find((t) => t !== NEW_KIT.tag);
  if (other) return { ok: false, line: `ci-run: ${JOB} job ran with KIT_TAG ${other}, want ${NEW_KIT.tag}` };
  const ran = lines.map((l) => l.match(/^pre-merge-check: rules ran=(\d+)/)?.[1]).find(Boolean);
  if (ran === undefined) return { ok: false, line: `ci-run: ${JOB} job printed no rules ran line` };
  if (Number(ran) === 0) return { ok: false, line: `ci-run: ${JOB} job ran 0 rules` };
  return {
    ok: true,
    line: `ci-run: ${JOB} job of run ${runId} on ${short(sha)} ran with KIT_TAG ${NEW_KIT.tag}; pre-merge-check rules ran=${ran}`,
  };
}

// The real log of the gate job on HEAD, or {code: 2} when there is none to read yet.
export function readLog(root = repoRoot()) {
  const sha = git(root, "rev-parse", "HEAD");
  const run = findRun(sha);
  if (!run) return { code: 2, line: `ci-run: no CI run on ${short(sha)}` };
  if (run.status !== "completed") return { code: 2, line: `ci-run: CI run ${run.databaseId} on ${short(sha)} not finished (${run.status})` };
  const log = gh(["run", "view", String(run.databaseId), "--log"], root);
  return { sha, runId: run.databaseId, log };
}

export async function measure({ root = repoRoot() } = {}) {
  const r = readLog(root);
  if (r.code) return { ok: false, code: r.code, line: r.line };
  saveRun(`ci-run-${r.runId}-gate.txt`, gateLines(r.log).join("\n"));
  return judge(r.log, r);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const r = await measure();
    process.stdout.write(`${r.line}\n`);
    process.exit(r.ok ? 0 : (r.code ?? 1));
  } catch (e) {
    process.stdout.write(`${e.message}\n`);
    process.exit(1);
  }
}
