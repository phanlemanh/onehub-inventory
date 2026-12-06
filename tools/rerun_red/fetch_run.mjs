#!/usr/bin/env node
// Download the artifacts of one GitHub Actions run whose name matches a pattern, with gh (read only).
//
//   node tools/rerun_red/fetch_run.mjs <run id> <name pattern> <folder>
//
// gh puts each artifact in its own sub-folder of <folder>. RERUN_RED_GH replaces the path of gh (tests use a fake).
// Exit 0 when at least one artifact was downloaded · 2 when none matches (`fetch_run: no artifact matches …`), when gh
// is missing, or on a usage error.
// Plain Node, imports from node: only, and no word of the repository that uses it.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";

function main([run, pattern, dir, ...rest]) {
  if (!run || !pattern || !dir || rest.length > 0 || !/^\d+$/.test(run)) {
    console.error("usage: node tools/rerun_red/fetch_run.mjs <run id> <name pattern> <folder>");
    return 2;
  }
  const gh = process.env.RERUN_RED_GH || "gh";
  mkdirSync(dir, { recursive: true });
  const r = spawnSync(gh, ["run", "download", run, "--pattern", pattern, "--dir", dir], {
    encoding: "utf8",
  });
  if (r.error) {
    console.error(`fetch_run: cannot run ${gh}: ${r.error.message}`);
    return 2;
  }
  const got = existsSync(dir) ? readdirSync(dir) : [];
  if (r.status !== 0 || got.length === 0) {
    const why = (r.stderr || "").trim().split("\n").pop();
    console.error(
      `fetch_run: no artifact matches ${pattern} in run ${run}${why ? ` (${why})` : ""}`,
    );
    return 2;
  }
  return 0;
}

if (process.argv[1] && /fetch_run\.mjs$/.test(process.argv[1])) {
  process.exit(main(process.argv.slice(2)));
}
