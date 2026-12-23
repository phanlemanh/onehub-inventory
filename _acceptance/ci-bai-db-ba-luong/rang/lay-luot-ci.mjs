// Fetches one CI run for luot-ci.mjs (AC-6, E6): the parts of e2e-db-phan with their result and seconds, the commits CI
// merged, and the two reports of the database tests, cut down to what the check reads. Only reads from GitHub, with gh.
//   node _acceptance/ci-bai-db-ba-luong/rang/lay-luot-ci.mjs <run id>     writes do/luot-ci/
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../do/luot-ci");
const run = process.argv[2] ?? "";
if (!/^\d+$/.test(run)) {
  console.error("usage: lay-luot-ci.mjs <run id>");
  process.exit(2);
}
const gh = (...a) => execFileSync("gh", a, { encoding: "utf8", maxBuffer: 1 << 29 });
const api = (path) => gh("api", `repos/{owner}/{repo}/actions/${path}`);

const info = JSON.parse(api(`runs/${run}`));
const jobs = [];
for (let page = 1; ; page++) {
  const got = JSON.parse(api(`runs/${run}/jobs?per_page=100&page=${page}`)).jobs;
  jobs.push(...got);
  if (got.length < 100) break;
}
const parts = jobs
  .map((j) => ({ j, name: /^(?:.* \/ )?e2e-db-phan \(([^),]+)/.exec(j.name)?.[1] }))
  .filter((x) => x.name)
  .map(({ j, name }) => ({
    ten: name,
    viec: j.id,
    ket_luan: j.conclusion,
    giay: Math.round((Date.parse(j.completed_at) - Date.parse(j.started_at)) / 1000),
  }));
const db = parts.find((p) => p.ten === "bai-db-1");
if (!db) throw new Error(`run ${run} has no part bai-db-1: ${parts.map((p) => p.ten).join(", ")}`);
// CI tests the merge of the pull request's head with main: the checkout says which two commits.
const merged = /HEAD is now at \w+ Merge ([0-9a-f]{40}) into ([0-9a-f]{40})/.exec(api(`jobs/${db.viec}/logs`));
if (!merged) throw new Error("the log of bai-db-1 does not name the merge CI checked out");

mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "luot-ci-"));
try {
  for (const [half, part] of [["1", "bai-db-1"], ["2", "cach-ly-bai-db"]]) {
    gh("run", "download", run, "-n", `e2e-db-${part}`, "-D", join(tmp, part));
    const r = JSON.parse(readFileSync(join(tmp, part, `bai-db-${half}.json`), "utf8"));
    const cut = {
      startTime: r.startTime,
      testResults: r.testResults.map((t) => ({
        name: t.name.slice(t.name.indexOf("tests/db/")),
        startTime: t.startTime,
        endTime: t.endTime,
        assertionResults: t.assertionResults.map((a) => ({
          ancestorTitles: a.ancestorTitles,
          title: a.title,
          status: a.status,
        })),
      })),
    };
    writeFileSync(join(OUT, `bai-db-${half}.json`), `${JSON.stringify(cut)}\n`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
const luot = {
  lan_chay: Number(run),
  lan_thu: info.run_attempt,
  nhanh: merged[1],
  main: merged[2],
  phan: parts.sort((a, b) => (a.ten < b.ten ? -1 : 1)),
};
writeFileSync(join(OUT, "luot.json"), `${JSON.stringify(luot, null, 1)}\n`);
console.log(`lay-luot-ci: run ${run}, ${luot.nhanh.slice(0, 9)} into ${luot.main.slice(0, 9)}, ${parts.length} parts`);
