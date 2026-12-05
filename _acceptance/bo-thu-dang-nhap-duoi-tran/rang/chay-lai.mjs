#!/usr/bin/env node
// E7 / AC-7 of row 1w: "Re-run failed jobs" on a split e2e-db run runs the red part and the total again, no more.
// Reads the run of the trial (rang/luot-chay-lai.txt: `run: <id>` and `dau: <text of the temporary red commit>`) with gh,
// read only, attempt by attempt.
//
//   node _acceptance/bo-thu-dang-nhap-duoi-tran/rang/chay-lai.mjs [--pha] [--nguong <min>]
//
// Green (`1W-7 ok: …`) when attempt 1 has exactly one red part, attempt 2 ran that part and the total e2e-db and no
// other job of e2e-db, the total is green in attempt 2 and its log counts eight signed-in parts, attempt 2 took
// ≤ 20 minutes (--nguong) from its first job start to the end of the total, and the text of the temporary red commit is
// no longer in the tree at HEAD. Jobs outside e2e-db (gate, check) are printed, not judged: "Re-run failed jobs" also
// runs any of them that was red for a reason of its own.
// --pha adds a second part to attempt 2 as it is read: the run must then be red with `1W-7 HONG: attempt 2 ran`.
// Exit 0 · 1 with `1W-7 HONG:` lines · 2 when gh cannot run or the trial is not recorded.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const argv = process.argv.slice(2);
const pha = argv.includes("--pha");
const nguong = Number(argv.includes("--nguong") ? argv[argv.indexOf("--nguong") + 1] : 20);

function run(cmd, args) {
  try {
    return execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    if (cmd === "git" && args[0] === "grep" && e.status === 1) return "";
    console.log(`1W-7: không chạy được — ${cmd} ${args.slice(0, 3).join(" ")}: ${e.message.split("\n")[0]}`);
    process.exit(2);
  }
}
const f1 = (x) => x.toFixed(1);

const ghiChep = join(HERE, "luot-chay-lai.txt");
if (!existsSync(ghiChep)) {
  console.log("1W-7: không chạy được — rang/luot-chay-lai.txt is not written yet (the trial of S3 records it)");
  process.exit(2);
}
const field = (k) => new RegExp(`^${k}:\\s*(.+)$`, "m").exec(readFileSync(ghiChep, "utf8"))?.[1]?.trim();
const id = field("run");
const dau = field("dau");
if (!id || !/^\d+$/.test(id) || !dau) {
  console.log("1W-7: không chạy được — rang/luot-chay-lai.txt needs `run: <id>` and `dau: <text>`");
  process.exit(2);
}

const repo = run("gh", ["repo", "view", "--json", "nameWithOwner", "-q", ".nameWithOwner"]).trim();
const jobs = (n) =>
  JSON.parse(run("gh", ["api", "--paginate", `repos/${repo}/actions/runs/${id}/attempts/${n}/jobs`, "--jq", ".jobs"]).replace(/\]\s*\[/g, ","));
const isPart = (j) => /^e2e-db-phan \(/.test(j.name);
const ofE2eDb = (j) => /^e2e-db(-|$| )/.test(j.name);

const lan1 = jobs(1);
// The jobs API of attempt 2 also lists the jobs kept from attempt 1, with their old times: a job ran in attempt 2 when
// it started after that attempt did, and was not skipped.
const t2 = Date.parse(
  run("gh", ["api", `repos/${repo}/actions/runs/${id}/attempts/2`, "--jq", ".run_started_at"]).trim(),
);
const lan2 = jobs(2).filter((j) => Date.parse(j.started_at) >= t2 && j.conclusion !== "skipped");
const red1 = lan1.filter((j) => isPart(j) && j.conclusion === "failure");
if (pha) {
  // A part that was green in attempt 1, as if it had run again.
  const other = lan1.find((j) => isPart(j) && j.conclusion === "success");
  lan2.push({ ...other, id: 0, started_at: new Date(t2).toISOString() });
}

const problems = [];
if (red1.length !== 1) problems.push(`1W-7 HONG: attempt 1 has ${red1.length} red parts (${red1.map((j) => j.name).join(", ")}), not 1`);
const want = new Set([...red1.map((j) => j.name), "e2e-db"]);
const ran2 = lan2.filter(ofE2eDb).map((j) => j.name);
const extra = ran2.filter((n) => !want.has(n));
const missing = [...want].filter((n) => !ran2.includes(n));
if (extra.length > 0) problems.push(`1W-7 HONG: attempt 2 ran ${extra.join(", ")} besides ${[...want].join(", ")}`);
if (missing.length > 0) problems.push(`1W-7 HONG: attempt 2 did not run ${missing.join(", ")}`);
const tong = lan2.find((j) => j.name === "e2e-db");
if (tong && tong.conclusion !== "success") problems.push(`1W-7 HONG: e2e-db of attempt 2 is ${tong.conclusion}`);
if (tong && tong.id) {
  const log = run("gh", ["run", "view", id, "--log", "--job", String(tong.id)]);
  if (!/co-phien: 8 phan \(/.test(log)) problems.push("1W-7 HONG: the count of attempt 2 does not read eight signed-in parts");
  if (!/ci-db: dem đạt/.test(log)) problems.push("1W-7 HONG: no `ci-db: dem đạt` in e2e-db of attempt 2");
}
const dau2 = lan2.filter(ofE2eDb).reduce((a, j) => Math.min(a, Date.parse(j.started_at)), Infinity);
const phut = tong ? (Date.parse(tong.completed_at) - dau2) / 60_000 : Infinity;
if (phut > nguong) problems.push(`1W-7 HONG: rerun took ${f1(phut)} min (> ${nguong})`);
// The record of the trial names the text itself: its folder is not searched.
const conLai = run("git", ["grep", "-n", "-F", dau, "HEAD", "--", ".", ":(exclude)_acceptance/bo-thu-dang-nhap-duoi-tran"]).trim();
if (conLai) problems.push(`1W-7 HONG: the temporary red commit is still in the tree: ${conLai.split("\n")[0]}`);

const ngoai = lan2.filter((j) => !ofE2eDb(j)).map((j) => `${j.name} ${j.conclusion}`);
console.log(`run ${id} · attempt 1 red: ${red1.map((j) => j.name).join(", ") || "none"} · attempt 2 ran: ${ran2.join(", ")}${ngoai.length ? ` · outside e2e-db: ${ngoai.join(", ")}` : ""}`);
if (problems.length > 0) {
  for (const p of problems) console.log(p);
  process.exit(1);
}
console.log(`1W-7 ok: attempt 2 ran ${[...want].join(" and ")} only, e2e-db green with eight parts counted, ${f1(phut)} min (≤ ${nguong})`);
