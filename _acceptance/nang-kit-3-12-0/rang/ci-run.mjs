// AC-9, on GitHub: the gate job of the CI run on the head of this branch ran with the new KIT_TAG and ran rules. Its
// conclusion does not matter: before the signature a red gate job is right. No finished run on HEAD is exit 2.
import { execFileSync } from "node:child_process";

import { Blocked, cli, git, isMain, repoRoot, saveRun, short } from "./kit.mjs";
import { NEW_KIT } from "./matrix.mjs";

const FIELDS = "databaseId,workflowName,headSha,status,conclusion,event,createdAt";

export function gh(args, cwd = repoRoot()) {
  try {
    return execFileSync("gh", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 });
  } catch (e) {
    throw new Blocked(`ci-run: gh ${args.slice(0, 2).join(" ")}: ${(e.stderr || e.message).trim().split("\n")[0]}`);
  }
}
export const listRuns = (sha) => JSON.parse(gh(["run", "list", "--commit", sha, "--json", FIELDS]));
export const readLog = (id) => gh(["run", "view", String(id), "--log"]);

// The newest finished CI run on `sha`, one of the pull request before one of a push; {run} or the line that says why not.
export function pickRun(runs, sha) {
  const ours = runs
    .filter((r) => r.workflowName === "CI" && r.headSha === sha)
    .sort((a, b) => (b.event === "pull_request") - (a.event === "pull_request") || b.createdAt.localeCompare(a.createdAt));
  const run = ours.find((r) => r.status === "completed");
  if (run) return { run };
  const open = ours[0];
  return {
    ok: false,
    code: 2,
    line: open ? `ci-run: CI run ${open.databaseId} on ${short(sha)} not finished (${open.status})` : `ci-run: no CI run on ${short(sha)}`,
  };
}

// The text of the gate job: `gh run view --log` prints job, step and a time before each line.
export const gateLines = (log) =>
  log
    .split("\n")
    .filter((l) => l.startsWith("gate\t"))
    .map((l) =>
      l
        .split("\t")
        .slice(2)
        .join("\t")
        .replace(/^\uFEFF?\S+Z /, ""),
    );

export function judge(log, { id = "?", sha = "" } = {}) {
  const red = (what) => ({ ok: false, line: `ci-run: ${what}` });
  const text = gateLines(log);
  const tags = [...new Set(text.map((l) => l.match(/^\s+KIT_TAG:\s*(\S+)\s*$/)?.[1]).filter(Boolean))];
  if (tags.length === 0) return red("gate job printed no KIT_TAG");
  const other = tags.find((t) => t !== NEW_KIT.tag);
  if (other) return red(`gate job ran with KIT_TAG ${other}, want ${NEW_KIT.tag}`);
  const ran = text.map((l) => l.match(/^pre-merge-check: rules ran=(\d+)/)?.[1]).find((n) => n !== undefined);
  if (ran === undefined) return red("gate job printed no rules ran line");
  if (Number(ran) === 0) return red("gate job ran 0 rules");
  return { ok: true, line: `ci-run: gate job of run ${id} on ${short(sha)} ran with KIT_TAG ${NEW_KIT.tag}; pre-merge-check rules ran=${ran}` };
}

export async function measure({ root = repoRoot() } = {}) {
  const sha = git(root, "rev-parse", "HEAD");
  const found = pickRun(listRuns(sha), sha);
  if (!found.run) return found;
  const id = found.run.databaseId;
  const log = readLog(id);
  saveRun(`ci-run-${id}-gate.txt`, gateLines(log).join("\n"));
  return judge(log, { id, sha });
}

if (isMain(import.meta.url)) await cli(measure);
