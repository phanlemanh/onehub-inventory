#!/usr/bin/env node
// E6 / AC-6 of row 1w: the minutes of one real CI run of the split e2e-db job, read with gh (read only).
//
//   node _acceptance/bo-thu-dang-nhap-duoi-tran/rang/do-luot.mjs [--run <id>] [--nen <id>] [--pha-khac]
//
// Without --run: the newest finished run of ci.yml on this branch that measured the code at HEAD — its parts ran to an
// end (a pull request whose e2e-db inputs equal a green run's skips them and reuses that run; a newer push cancels them), and its commit differs from
// HEAD only by files of `_acceptance/`, which no CI job takes as input of e2e-db (the record's own status and evidence
// are committed after the run they measure). Its own verdict may be red for a job outside e2e-db, such as the
// acceptance gate of a record not yet signed; every e2e-db job must be green, which is checked below. No such run among
// the last 30 → `1W-6 HONG: no finished run of this branch measured the code at HEAD`. With --run, a commit that
// differs outside the record → `1W-6 HONG: HEAD differs from the run's commit outside the record`. --pha-khac adds
// db/scripts/ci-db.sh to every such difference as it is read, and must be red with the first line. Prints one line per
// job (start and length, minutes from the start of the run) beside the baseline of 65 minutes (run 47522724112,
// e2e-db in one job), then checks:
//   (a) heavy work, the start of e2e-db-khoa to the end of e2e-db, ≤ 30 minutes   → else `1W-6 HONG: heavy work …`
//   (b) the start of the run to the end of the last part — printed, not graded: the 20-minute mark left the contract
//       at the scope cut of 06/12 (contract «Known limits»: 18.9, 20.3 and 21.4 minutes measured)
//   (c) each of the eight signed-in parts ran every test its selection lists at that commit (passed + skipped), and
//       none was flaky                                                          → else `1W-6 HONG: part …`
//   (d) the log of the total e2e-db job has `ci-db: dem đạt`                    → else `1W-6 HONG: no hand-over count`
// --nen <id> measures an old run whose e2e-db is one job: its heavy work is that job, start to end; (b)–(d) do not
// apply. Prints `1W-6 ok: …` (exit 0) or the `1W-6 HONG:` lines (exit 1); 2 when gh or a listing cannot run.
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const argv = process.argv.slice(2);
const opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : undefined);
const NEN_PHUT = 65;
const TRAN_NANG = 30;

// A gh read is tried a second time after 5 seconds: one network blip of the GitHub API (seen while checking the record
// before round 3) must not read as a fault of the split. Only reads; the answer read is the same either way.
function run(cmd, args) {
  const opts = { cwd: ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] };
  for (let lan = 1; ; lan++) {
    try {
      return execFileSync(cmd, args, opts);
    } catch (e) {
      if (cmd === "gh" && lan === 1) {
        execFileSync("sleep", ["5"]);
        continue;
      }
      console.log(`1W-6: không chạy được — ${cmd} ${args.slice(0, 3).join(" ")}: ${e.message.split("\n")[0]}`);
      process.exit(2);
    }
  }
}
const gh = (...a) => run("gh", a);
const min = (a, b) => (Date.parse(b) - Date.parse(a)) / 60_000;
const f1 = (x) => x.toFixed(1);

function view(id) {
  return JSON.parse(gh("run", "view", String(id), "--json", "databaseId,createdAt,startedAt,headSha,attempt,jobs"));
}

function table(v) {
  const t0 = v.startedAt ?? v.createdAt;
  console.log(`lượt ${v.databaseId} (commit ${v.headSha.slice(0, 8)}, lần ${v.attempt}) · nền: ${NEN_PHUT} phút (run 47522724112)`);
  for (const j of [...v.jobs].sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt)))
    console.log(
      `  ${j.name.padEnd(34)} bắt đầu +${f1(min(t0, j.startedAt)).padStart(5)}′  dài ${f1(min(j.startedAt, j.completedAt)).padStart(5)}′  ${j.conclusion}`,
    );
}

if (opt("--nen")) {
  const v = view(opt("--nen"));
  table(v);
  const job = v.jobs.find((j) => j.name === "e2e-db");
  if (!job) {
    console.log(`1W-6: không chạy được — run ${v.databaseId} has no e2e-db job`);
    process.exit(2);
  }
  const nang = min(job.startedAt, job.completedAt);
  const ca = min(v.startedAt ?? v.createdAt, job.completedAt);
  if (nang > TRAN_NANG) {
    console.log(`1W-6 HONG: heavy work took ${f1(nang)} min (> ${TRAN_NANG}); run start to e2e-db end ${f1(ca)} min`);
    process.exit(1);
  }
  console.log(`1W-6 ok: heavy work ${f1(nang)} min (≤ ${TRAN_NANG})`);
  process.exit(0);
}

// Files of the difference between a run's commit and HEAD that are outside the record.
const HEAD_SHA = run("git", ["rev-parse", "HEAD"]).trim();
function outsideRecord(sha) {
  const khac = run("git", ["diff", "--name-only", sha, HEAD_SHA]).split("\n").filter(Boolean);
  if (argv.includes("--pha-khac")) khac.push("db/scripts/ci-db.sh");
  return { khac, ngoai: khac.filter((f) => !f.startsWith("_acceptance/")) };
}
// The parts ran when EVERY part finished: a skipped part (inputs equal a green run's) or a cancelled one (a newer push
// cancels the parts still running, while those already done keep their result) measured nothing.
const ranParts = (jobs) => {
  const parts = jobs.filter((j) => /^e2e-db-phan \(/.test(j.name));
  return parts.length > 0 && parts.every((j) => j.conclusion === "success" || j.conclusion === "failure");
};

let id = opt("--run");
if (!id) {
  const branch = run("git", ["rev-parse", "--abbrev-ref", "HEAD"]).trim();
  const runs = JSON.parse(
    gh("run", "list", "--workflow", "ci.yml", "--branch", branch, "--status", "completed", "--limit", "30", "--json", "databaseId,headSha"),
  );
  for (const r of runs) {
    if (outsideRecord(r.headSha).ngoai.length > 0) continue;
    if (ranParts(view(r.databaseId).jobs)) {
      id = String(r.databaseId);
      break;
    }
  }
  if (!id) {
    console.log(`1W-6 HONG: no finished run of this branch measured the code at HEAD (${runs.length} runs read)`);
    process.exit(1);
  }
}
const v = view(id);
table(v);
const t0 = v.startedAt ?? v.createdAt;
const byName = (n) => v.jobs.find((j) => j.name === n);
const problems = [];

// (a) heavy work
const khoa = byName("e2e-db-khoa");
const tong = byName("e2e-db");
if (!khoa || !tong) problems.push(`1W-6 HONG: run ${id} is not split (no e2e-db-khoa or e2e-db)`);
const nang = khoa && tong ? min(khoa.startedAt, tong.completedAt) : Infinity;
if (nang > TRAN_NANG) problems.push(`1W-6 HONG: heavy work took ${f1(nang)} min (> ${TRAN_NANG})`);
for (const j of v.jobs.filter((j) => /^e2e-db/.test(j.name)))
  if (j.conclusion !== "success") problems.push(`1W-6 HONG: ${j.name} is ${j.conclusion}`);

// (b) when the last part is done: printed only (contract «Known limits»)
const parts = v.jobs.filter((j) => /^e2e-db-phan \(/.test(j.name));
const muon = parts.reduce((a, j) => (!a || Date.parse(j.completedAt) > Date.parse(a.completedAt) ? j : a), null);
const muonPhut = muon ? min(t0, muon.completedAt) : Infinity;
if (parts.length !== 10) problems.push(`1W-6 HONG: ${parts.length} parts, not 10`);

// (c) every listed test of each signed-in part ran, none flaky
function listed(size, half) {
  const sel = run("bash", ["db/scripts/ci-db.sh", "--lua-chon", size, half]).split("\n").filter(Boolean);
  const out = run("npx", ["playwright", "test", "-c", "playwright.db.config.ts", "--list", "--reporter=json", ...sel]);
  const report = JSON.parse(out.slice(out.indexOf("\n{") + 1));
  let n = 0;
  const walk = (s) => {
    for (const spec of s.specs ?? []) n += (spec.tests ?? []).length;
    for (const c of s.suites ?? []) walk(c);
  };
  for (const s of report.suites ?? []) walk(s);
  return n;
}
const head = HEAD_SHA;
const { khac, ngoai } = outsideRecord(v.headSha);
if (ngoai.length > 0)
  problems.push(
    `1W-6 HONG: HEAD differs from the run's commit outside the record: run ${id} is of ${v.headSha.slice(0, 8)}, HEAD ${head.slice(0, 8)} also changes ${ngoai.join(", ")}`,
  );
else if (head !== v.headSha) console.log(`  HEAD ${head.slice(0, 8)} differs from the run's commit only in _acceptance/ (${khac.length} files)`);
let ranSum = 0;
let listSum = 0;
for (const size of ["360", "414", "1024", "1440"])
  for (const half of ["1", "2"]) {
    const name = `co-phien-${size}-${half}`;
    const job = byName(`e2e-db-phan (${name})`);
    if (!job) {
      problems.push(`1W-6 HONG: part ${name} missing`);
      continue;
    }
    const log = gh("run", "view", id, "--log", "--job", String(job.databaseId));
    const a = log.indexOf("ci-db: ── co-phien");
    const step = a < 0 ? "" : log.slice(a, log.indexOf("ci-db: co-phien ", a + 1));
    const count = (w) => Number(new RegExp(`\\s(\\d+) ${w}\\s*(?:\\(|$)`, "m").exec(step)?.[1] ?? 0);
    const ran = count("passed") + count("skipped");
    const want = listed(size, `${half}/2`);
    ranSum += ran;
    listSum += want;
    if (count("flaky") > 0) problems.push(`1W-6 HONG: part ${name} has ${count("flaky")} flaky`);
    if (ran !== want) problems.push(`1W-6 HONG: part ${name} ran ${ran} of ${want} listed tests`);
  }

// (d) the hand-over count of the total job
if (tong && !/ci-db: dem đạt/.test(gh("run", "view", id, "--log", "--job", String(tong.databaseId))))
  problems.push("1W-6 HONG: no hand-over count (`ci-db: dem đạt`) in the e2e-db log");

if (problems.length > 0) {
  for (const p of problems) console.log(p);
  process.exit(1);
}
console.log(
  `1W-6 ok: heavy work ${f1(nang)} min (≤ ${TRAN_NANG}, baseline ${NEN_PHUT}) · last part done at ${f1(muonPhut)} min (${muon?.name ?? "no part"}; not graded, see Known limits) · signed-in parts ran ${ranSum}/${listSum} listed, 0 flaky · dem đạt`,
);
