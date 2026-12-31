// Fetches two CI runs for luot-ci.mjs (AC-11, E11), cut down to what the check reads. Only reads from GitHub, with gh.
//   node _acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang/lay-luot-ci.mjs <run of the pull request> <run of main>
// Writes do/luot-ci/: luot.json (commits and parts), bao-cao/e2e-db-<part>/<report>.json laid out as CI downloads them, and
// main.json: the tests that did not pass in a run of main, by key. Those alone may be red or skipped in the first run.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { cut, notPassed, reportRows } from "./bao-cao.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../do/luot-ci");
const [pr, main, ...rest] = process.argv.slice(2);
if (![pr, main].every((r) => /^\d+$/.test(r ?? "")) || rest.length > 0) {
  console.error("usage: lay-luot-ci.mjs <run of the pull request> <run of main>");
  process.exit(2);
}
const gh = (...a) => execFileSync("gh", a, { encoding: "utf8", maxBuffer: 1 << 29 });
const api = (path) => gh("api", `repos/{owner}/{repo}/actions/${path}`);

/** The parts of e2e-db-phan of a run: name, job, result, seconds. */
function partsOf(run) {
  const jobs = [];
  for (let page = 1; ; page++) {
    const got = JSON.parse(api(`runs/${run}/jobs?per_page=100&page=${page}`)).jobs;
    jobs.push(...got);
    if (got.length < 100) break;
  }
  const parts = jobs
    .map((j) => ({ j, ten: /^(?:.* \/ )?e2e-db-phan \(([^),]+)/.exec(j.name)?.[1] }))
    .filter((x) => x.ten)
    .map(({ j, ten }) => ({
      ten,
      viec: j.id,
      ket_luan: j.conclusion,
      giay: Math.round((Date.parse(j.completed_at) - Date.parse(j.started_at)) / 1000),
    }));
  if (parts.length === 0) throw new Error(`run ${run} has no part of e2e-db-phan`);
  return parts.sort((a, b) => (a.ten < b.ten ? -1 : 1));
}

/** Every report of a run as [folder, file, report], cut down. A cancelled part may have left none. */
function reportsOf(run) {
  const tmp = mkdtempSync(join(tmpdir(), "lay-luot-ci-"));
  try {
    gh("run", "download", run, "-p", "e2e-db-*", "-D", tmp);
    return readdirSync(tmp).flatMap((d) =>
      readdirSync(join(tmp, d))
        .filter((f) => f.endsWith(".json"))
        .map((f) => [d, f, cut(JSON.parse(readFileSync(join(tmp, d, f), "utf8")))]),
    );
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

const info = JSON.parse(api(`runs/${pr}`));
const mainInfo = JSON.parse(api(`runs/${main}`));
if (mainInfo.head_branch !== "main" || mainInfo.event !== "push") throw new Error(`run ${main} is not a push to main`);
const phan = partsOf(pr);
// CI tests the merge of the pull request's head with main: the checkout says which two commits.
const merged = /HEAD is now at \w+ Merge ([0-9a-f]{40}) into ([0-9a-f]{40})/.exec(api(`jobs/${phan[0].viec}/logs`));
if (!merged) throw new Error(`the log of ${phan[0].ten} does not name the merge CI checked out`);

const reports = reportsOf(pr);
// A report of an earlier run must not stand in for one this run lost.
rmSync(join(OUT, "bao-cao"), { recursive: true, force: true });
for (const [folder, file, report] of reports) {
  mkdirSync(join(OUT, "bao-cao", folder), { recursive: true });
  writeFileSync(join(OUT, "bao-cao", folder, file), `${JSON.stringify(report)}\n`);
}
const luot = { lan_chay: Number(pr), lan_thu: info.run_attempt, nhanh: merged[1], main: merged[2], phan };
writeFileSync(join(OUT, "luot.json"), `${JSON.stringify(luot, null, 1)}\n`);
const known = {
  lan_chay: Number(main),
  lan_thu: mainInfo.run_attempt,
  commit: mainInfo.head_sha,
  phan: partsOf(main),
  khong_dat: notPassed(reportsOf(main).flatMap(([, file, r]) => reportRows(file, r))),
};
writeFileSync(join(OUT, "main.json"), `${JSON.stringify(known, null, 1)}\n`);
console.log(
  `lay-luot-ci: run ${pr}, ${luot.nhanh.slice(0, 9)} into ${luot.main.slice(0, 9)}, ${phan.length} parts, ${reports.length} reports; ` +
    `main ${known.commit.slice(0, 9)}, ${Object.keys(known.khong_dat).length} tests not passed`,
);
