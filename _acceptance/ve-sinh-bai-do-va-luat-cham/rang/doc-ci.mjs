#!/usr/bin/env node
// Kết quả bộ trình duyệt có đăng nhập của CI trên ĐÚNG một commit (hồ sơ ve-sinh-bai-do-va-luat-cham, AC-1 và AC-2).
// Hai phép đã ký — E14 của bo-kiem-chung-khi-dang-nhap và E15 của khung-luoi-va-ngan-chi-tiet — gọi tệp này thay cho
// việc chạy lại `npx playwright test -c playwright.db.config.ts` tại máy: bước `co-phien` của `make ci-db` (việc e2e-db
// của CI) chạy đúng lệnh ấy, bốn khổ màn (db/scripts/ci-db.sh). Chỉ đọc, qua gh.
//
//   Lượt ci.yml mới nhất trên commit đã xong, việc e2e-db xanh. Việc ấy có thể chạy thật, hoặc dùng lại kết quả của một
//   lượt cùng đầu vào («not run again: same inputs as run <URL> at commit <sha>»): khi ấy lượt được dùng lại phải chạy
//   ở đúng commit nó nói, xanh, chạy thật, và có cùng mã với commit đang đo (ngoài _acceptance/ và hai trang máy vẽ).
//   Nhật ký của lượt chạy thật phải có «ci-db: co-phien đạt».
//
//   Neo: commit đang đo là HEAD (hay --commit <sha>). Không đọc origin/main, không đọc điểm rẽ của nhánh — để phép đo
//   không đổi nghĩa khi nhánh đã gộp (lớp «thước điểm rẽ nhánh» của hàng luat-cham-va-bai-do-hong).
//
//   node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs [--commit <sha>] [--cho <phút>]
//   node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs --tu-kiem [--cho <phút>]
//   --cho: chờ tối đa bấy nhiêu phút cho lượt CI trên commit xong, và cho hạn mức API của GitHub đặt lại.
//   Thoát 0 xanh · 1 đỏ (dòng «doc-ci: …» ghim) · 2 không chạy được (thiếu gh, thiếu git).
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const argv = process.argv.slice(2);
const opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : undefined);
const waitMin = Number(opt("--cho") ?? 0);
const tuKiem = argv.includes("--tu-kiem");
const deadline = Date.now() + waitMin * 60_000;

function sh(cmd, args) {
  try {
    return execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    if (e.code === "ENOENT") {
      console.log(`doc-ci: không chạy được — thiếu lệnh ${cmd}`);
      process.exit(2);
    }
    throw e;
  }
}
// GitHub's API quota is shared by every session of the account: wait for its reset inside --cho rather than crash.
function gh(...a) {
  for (;;) {
    try {
      return sh("gh", a);
    } catch (e) {
      const msg = String(e.stderr ?? e.message);
      if (!/rate limit exceeded/i.test(msg) || Date.now() > deadline) {
        console.log(`doc-ci: không chạy được — gh ${a[0]} ${a[1] ?? ""}: ${msg.trim().split("\n")[0]}`);
        process.exit(2);
      }
      execFileSync("sleep", ["60"]);
    }
  }
}
const EXCL = [":(exclude)_acceptance", ":(exclude)PRODUCT-MAP.md", ":(exclude)LO-TRINH.html"];
// CI prints the reused run as a URL (ci.yml: RUN_URL in .heavy-ok); a bare run number is read too.
export const REUSE = /not run again: same inputs as run (?:https?:\/\/\S*\/actions\/runs\/)?(\d+) at commit ([0-9a-f]{7,40})/;
export const parseReuse = (log) => {
  const m = REUSE.exec(log);
  return m ? { run: m[1], commit: m[2] } : null;
};
export const CO_PHIEN = /ci-db: co-phien đạt \(mã 0/;
// Playwright's summary line «  <n> flaky» in the co-phien step: a test that passed only on retry is not a clean run.
// gh prints every log line behind «<job>\t<step>\t<timestamp>», so the count is matched after whitespace, not at ^.
export const FLAKY = /\s(\d+) flaky\s*$/m;
// A real summary line of the same log («…   241 skipped»), the shape the flaky line takes: the break is built from it.
const SUMMARY = /^.*\s\d+ (?:skipped|passed|failed)\s*$/m;

const sha = sh("git", ["rev-parse", opt("--commit") ?? "HEAD"]).trim();
const s8 = (x) => String(x).slice(0, 8);

function latestRun(c) {
  for (;;) {
    const runs = JSON.parse(gh("run", "list", "--workflow", "ci.yml", "--commit", c, "--limit", "5", "--json", "databaseId,status,conclusion,createdAt,headSha"));
    const r = runs.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    if (r && r.status === "completed") return r;
    if (Date.now() > deadline) return { missing: r ? `chưa xong (${r.status})` : "chưa xong (chưa có lượt nào)" };
    execFileSync("sleep", ["60"]);
  }
}
const viewOf = (id) => JSON.parse(gh("run", "view", String(id), "--json", "jobs,headSha"));
const logOf = (runId, jobId) => gh("run", "view", String(runId), "--log", "--job", String(jobId));
function sameCode(a, b) {
  try {
    execFileSync("git", ["diff", "--quiet", a, b, "--", ".", ...EXCL], { cwd: ROOT });
    return true;
  } catch {
    return false;
  }
}

/** Everything the verdict needs, read from GitHub and git once. */
function gather() {
  const d = { sha, run: latestRun(sha) };
  if (d.run.missing) return d;
  const v = viewOf(d.run.databaseId);
  d.runSha = v.headSha;
  const db = v.jobs.find((j) => j.name === "e2e-db");
  d.job = db ? { conclusion: db.conclusion, id: db.databaseId } : null;
  d.log = db ? logOf(d.run.databaseId, db.databaseId) : "";
  const m = parseReuse(d.log);
  if (m) {
    const full = sh("git", ["rev-parse", m.commit]).trim();
    const rv = viewOf(m.run);
    const rj = rv.jobs.find((j) => j.name === "e2e-db");
    d.reuse = { run: m.run, commit: full, runSha: rv.headSha, conclusion: rj?.conclusion ?? null, log: rj ? logOf(m.run, rj.databaseId) : "", sameCode: sameCode(full, sha) };
  }
  return d;
}

/** Pure verdict over gathered data → { errs, line }. Each red line is pinned by one break of --tu-kiem. */
export function verdict(d) {
  const errs = [];
  if (d.run.missing) return { errs: [`doc-ci: lượt CI trên ${s8(d.sha)} ${d.run.missing}`] };
  if (d.runSha !== d.sha) errs.push(`doc-ci: lượt CI của ${s8(d.runSha)}, không phải ${s8(d.sha)}`);
  if (!d.job) return { errs: errs.concat(`doc-ci: lượt CI trên ${s8(d.sha)} không có việc e2e-db`) };
  if (d.job.conclusion !== "success") errs.push(`doc-ci: e2e-db trên ${s8(d.sha)} không xanh (${d.job.conclusion})`);
  let real = d.log;
  let where = `chạy thật, run ${d.run.databaseId}`;
  if (d.reuse) {
    where = `dùng lại run ${d.reuse.run} ở ${s8(d.reuse.commit)}`;
    if (d.reuse.runSha !== d.reuse.commit) errs.push(`doc-ci: lượt dùng lại (run ${d.reuse.run}) không chạy ở ${s8(d.reuse.commit)}`);
    if (d.reuse.conclusion !== "success") errs.push(`doc-ci: lượt dùng lại (run ${d.reuse.run}) không xanh (${d.reuse.conclusion})`);
    if (!d.reuse.sameCode) errs.push(`doc-ci: lượt dùng lại ở ${s8(d.reuse.commit)} có mã khác đầu nhánh`);
    if (parseReuse(d.reuse.log)) errs.push(`doc-ci: lượt dùng lại (run ${d.reuse.run}) cũng không chạy thật`);
    real = d.reuse.log;
  }
  if (!CO_PHIEN.test(real)) errs.push("doc-ci: nhật ký e2e-db chạy thật không có «ci-db: co-phien đạt»");
  const fl = FLAKY.exec(real);
  if (fl) errs.push(`doc-ci: bộ có đăng nhập có ${fl[1]} ca chập chờn`);
  return { errs, line: `doc-ci ok: ${s8(d.sha)} run ${d.run.databaseId} · e2e-db xanh · co-phien đạt, 0 chập chờn · ${where}` };
}

const d = gather();
if (!tuKiem) {
  const { errs, line } = verdict(d);
  for (const e of errs) console.log(e);
  if (!errs.length) console.log(line);
  process.exit(errs.length ? 1 : 0);
}

// --tu-kiem: the fixture is the real data just read (round trip), each break changes one thing.
if (d.run.missing) {
  console.log(verdict(d).errs[0]);
  console.log("tu-kiem: không chạy được — lượt CI trên commit chưa có để làm dữ liệu");
  process.exit(2);
}
const clone = () => JSON.parse(JSON.stringify(d));
const realOf = (c) => (c.reuse ? c.reuse : c);
const cases = [];
const add = (name, edit, pinned) => {
  const c = clone();
  edit(c);
  cases.push([name, c, typeof pinned === "function" ? pinned(c) : pinned]);
};
const lanh = verdict(clone());
const s = s8(sha);
add("pha-e2e-db-do", (c) => (c.job.conclusion = "failure"), `doc-ci: e2e-db trên ${s} không xanh (failure)`);
add("pha-chua-xong", (c) => (c.run = { missing: "chưa xong (in_progress)" }), `doc-ci: lượt CI trên ${s} chưa xong (in_progress)`);
add("pha-thieu-viec", (c) => (c.job = null), `doc-ci: lượt CI trên ${s} không có việc e2e-db`);
add("pha-sai-commit", (c) => (c.runSha = "0".repeat(40)), `doc-ci: lượt CI của 00000000, không phải ${s}`);
add("pha-thieu-co-phien", (c) => (realOf(c).log = realOf(c).log.replace(/ci-db: co-phien đạt/g, "ci-db: co-phien HỎNG")), "doc-ci: nhật ký e2e-db chạy thật không có «ci-db: co-phien đạt»");
const mau = SUMMARY.exec(realOf(d).log)?.[0];
if (mau) add("pha-chap-chon", (c) => (realOf(c).log += `\n${mau.replace(/\d+ (?:skipped|passed|failed)\s*$/, "1 flaky")}\n`), "doc-ci: bộ có đăng nhập có 1 ca chập chờn");
else console.log("DO tu-kiem: nhật ký thật không có dòng tổng kết nào để dựng bản phá chập chờn");
if (d.reuse) {
  add("pha-dung-lai-ma-khac", (c) => (c.reuse.sameCode = false), (c) => `doc-ci: lượt dùng lại ở ${s8(c.reuse.commit)} có mã khác đầu nhánh`);
  add("pha-dung-lai-do", (c) => (c.reuse.conclusion = "failure"), (c) => `doc-ci: lượt dùng lại (run ${c.reuse.run}) không xanh (failure)`);
  add("pha-dung-lai-sai-commit", (c) => (c.reuse.runSha = "0".repeat(40)), (c) => `doc-ci: lượt dùng lại (run ${c.reuse.run}) không chạy ở ${s8(c.reuse.commit)}`);
} else {
  // The head ran e2e-db for real: build the reuse branch from the same real log, pointing at the head itself.
  const reuseOf = (c) => (c.reuse = { run: String(c.run.databaseId), commit: sha, runSha: sha, conclusion: "success", log: c.log, sameCode: true });
  add("pha-dung-lai-ma-khac", (c) => (reuseOf(c), (c.reuse.sameCode = false)), `doc-ci: lượt dùng lại ở ${s} có mã khác đầu nhánh`);
  console.log("tu-kiem: commit chạy e2e-db thật — nhánh dùng lại thử trên chính dữ liệu ấy");
}
let good = 0;
const lanhOk = lanh.errs.length === 0;
console.log(`${lanhOk ? "ok" : "DO"} vat-lanh — ${lanh.errs[0] ?? lanh.line}`);
for (const [name, data, pinned] of cases) {
  const { errs } = verdict(data);
  const ok = errs.includes(pinned);
  console.log(`${ok ? "ok" : "DO"} ${name} — ${errs[0] ?? "xanh"}`);
  if (ok) good++;
  else console.log(`DO tu-kiem: bản phá ${name} không đỏ đúng`);
}
console.log(`tu-kiem: dữ liệu thật ${lanhOk ? "xanh" : "ĐỎ"} · ${good}/${cases.length} bản phá đỏ đúng thông điệp`);
process.exit(lanhOk && good === cases.length ? 0 : 1);
