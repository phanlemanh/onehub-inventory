#!/usr/bin/env node
// Kết quả bộ trình duyệt có đăng nhập của CI trên ĐÚNG một commit (hồ sơ ve-sinh-bai-do-va-luat-cham, AC-1 và AC-2).
// Hai phép đã ký — E14 của bo-kiem-chung-khi-dang-nhap và E15 của khung-luoi-va-ngan-chi-tiet — gọi tệp này thay cho
// việc chạy lại `npx playwright test -c playwright.db.config.ts` tại máy: bước `co-phien` của `make ci-db` (việc e2e-db
// của CI) chạy đúng lệnh ấy, bốn khổ màn (db/scripts/ci-db.sh). Chỉ đọc, qua gh.
//
//   Lượt ci.yml mới nhất trên commit đã xong, việc e2e-db xanh. Việc ấy có thể chạy thật, hoặc dùng lại kết quả của một
//   lượt cùng đầu vào («not run again: same inputs as run <URL> at commit <sha>»): khi ấy lượt được dùng lại phải chạy
//   ở đúng commit nó nói, xanh, chạy thật, và có CÙNG KHOÁ ĐẦU VÀO với commit đang đo — khoá do chính công cụ của CI
//   tính (`python3 tools/ci_inputs.py key --rev <commit> --not-inputs <HEAVY_NOT_INPUTS của ci.yml>`), để «cùng đầu
//   vào» ở đây và ở CI là một định nghĩa.
//   Từ 02/12 việc ấy còn lối thứ ba trên PR: không đầu vào nào khác main mà PR nhập vào («not run: no input changed
//   from main <sha>»), không chạy và không ghi gì. Khi ấy lượt được dùng là lượt CI của chính commit main ấy: phải có,
//   xong, xanh, chạy thật, và cùng khoá đầu vào như trên. Khoá là của việc e2e-db (E2E_DB_NOT_INPUTS của ci.yml; commit
//   cũ chưa có danh sách ấy thì HEAVY_NOT_INPUTS).
//   Nhật ký của lượt chạy thật phải có «ci-db: co-phien đạt» và không có ca chập chờn.
//   Từ hàng 1w (bo-thu-dang-nhap-duoi-tran) bộ có đăng nhập chạy thành tám việc `e2e-db-phan (co-phien-<khổ>-<nửa>)`,
//   e2e-db là việc tổng: lượt có các phần ấy thì đủ tám phần, mỗi phần xanh và có «ci-db: co-phien đạt», chập chờn và
//   đếm ✓ cộng trên tám nhật ký; lượt không có phần (trước 1w) đọc như cũ.
//   --dem-tep a,b --goc-dem <rev>: với mỗi tệp, số bài `--list` in ở commit đang đo bằng số ở <rev>, và đúng chừng ấy
//   bài đạt (✓) trong bước co-phien của lượt chạy thật — phép đếm đã ký của E14 (bài bị xoá hay bỏ qua thì đỏ).
//
//   Neo: commit đang đo là HEAD (hay --commit <sha>). Không đọc nhánh chính, không đọc điểm rẽ của nhánh.
//
//   node …/doc-ci.mjs [--commit <sha>] [--cho <phút>] [--dem-tep <tệp,…> --goc-dem <rev>]
//   node …/doc-ci.mjs --tu-kiem [--cho <phút>] [--dem-tep … --goc-dem …]
//   Thoát 0 xanh · 1 đỏ (dòng «doc-ci: …» ghim) · 2 không chạy được (thiếu gh, git, python3 hay npx).
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Run as a command, not imported (tests/doc-ci.test.ts imports the pure readers below).
const MAIN = process.argv[1] === fileURLToPath(import.meta.url);

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const argv = process.argv.slice(2);
const opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : undefined);
const waitMin = Number(opt("--cho") ?? 0);
const tuKiem = argv.includes("--tu-kiem");
const demTep = opt("--dem-tep") ? opt("--dem-tep").split(",").filter(Boolean) : [];
const gocDem = opt("--goc-dem");
const deadline = Date.now() + waitMin * 60_000;
const khongChay = (m) => (console.log(`doc-ci: không chạy được — ${m}`), process.exit(2));
if (demTep.length && !gocDem) khongChay("--dem-tep cần --goc-dem <rev>");

function sh(cmd, args, cwd = ROOT) {
  try {
    return execFileSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    if (e.code === "ENOENT") khongChay(`thiếu lệnh ${cmd}`);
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
      if (!/rate limit exceeded/i.test(msg) || Date.now() > deadline) khongChay(`gh ${a[0]} ${a[1] ?? ""}: ${msg.trim().split("\n")[0]}`);
      execFileSync("sleep", ["60"]);
    }
  }
}
// CI prints the reused run as a URL (ci.yml: RUN_URL in .heavy-ok); a bare run number is read too.
export const REUSE = /not run again: same inputs as run (?:https?:\/\/\S*\/actions\/runs\/)?(\d+) at commit ([0-9a-f]{7,40})/;
export const parseReuse = (log) => {
  const m = REUSE.exec(log);
  return m ? { run: m[1], commit: m[2] } : null;
};
// e2e-db on a pull request whose inputs equal those of the main it merges into (ci.yml, step «Same inputs as main»).
export const SAME_MAIN = /e2e-db not run: no input changed from main ([0-9a-f]{7,40})/;
export const parseSameMain = (log) => {
  const m = SAME_MAIN.exec(log);
  return m ? { commit: m[1] } : null;
};
export const CO_PHIEN = /ci-db: co-phien đạt \(mã 0/;
// Playwright's summary line «  <n> flaky» in the co-phien step: a test that passed only on retry is not a clean run.
// gh prints every log line behind «<job>\t<step>\t<timestamp>», so the count is matched after whitespace, not at ^.
export const FLAKY = /\s(\d+) flaky\s*$/m;
// A real summary line of the same log («…   241 skipped»), the shape the flaky line takes: the break is built from it.
const SUMMARY = /^.*\s\d+ (?:skipped|passed|failed)\s*$/m;
/** The co-phien step only: from its opening line to its result line. */
const coPhien = (log) => {
  const a = log.indexOf("ci-db: ── co-phien");
  const b = log.indexOf("ci-db: co-phien ", a + 1);
  return a < 0 ? "" : log.slice(a, b < 0 ? undefined : b);
};
const esc = (f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Passed tests per file in the co-phien step, from the list reporter's «✓ <n> [<project>] › tests/e2e-db/<file>:…» lines. */
export const datTheoTep = (log, files) =>
  Object.fromEntries(files.map((f) => [f, (coPhien(log).match(new RegExp(`✓\\s+\\d+\\s+\\[[^\\]]+\\] › tests/e2e-db/${esc(f)}:`, "g")) || []).length]));

/** The eight signed-in parts a split run has (row 1w). */
export const PHAN_CO_PHIEN = ["360", "414", "1024", "1440"].flatMap((k) => [1, 2].map((n) => `co-phien-${k}-${n}`));
const PHAN_RE = /^e2e-db-phan \((co-phien-\d+-\d)\)$/;
/** The signed-in part jobs of a run: `{ name, conclusion, id }` per job named `e2e-db-phan (co-phien-<size>-<half>)`. */
export const partsOf = (jobs) =>
  jobs.flatMap((j) => {
    const m = PHAN_RE.exec(j.name);
    return m ? [{ name: m[1], conclusion: j.conclusion, id: j.databaseId }] : [];
  });
/** The verdict over the parts of a split run (each with its `log`): red lines, flaky count, ✓ per file summed. */
export function phanVerdict(parts, files = []) {
  const errs = [];
  const by = new Map(parts.map((p) => [p.name, p]));
  for (const n of PHAN_CO_PHIEN) if (!by.has(n)) errs.push(`doc-ci: thiếu phần ${n}`);
  let flaky = 0;
  const dat = Object.fromEntries(files.map((f) => [f, 0]));
  for (const p of parts) {
    if (p.conclusion !== "success") errs.push(`doc-ci: phần ${p.name} không xanh (${p.conclusion})`);
    if (!CO_PHIEN.test(p.log ?? "")) errs.push(`doc-ci: nhật ký phần ${p.name} không có «ci-db: co-phien đạt»`);
    flaky += Number(FLAKY.exec(coPhien(p.log ?? ""))?.[1] ?? 0);
    const per = datTheoTep(p.log ?? "", files);
    for (const f of files) dat[f] += per[f];
  }
  if (flaky > 0) errs.push(`doc-ci: bộ có đăng nhập có ${flaky} ca chập chờn`);
  return { errs, dat };
}

const sha = MAIN ? sh("git", ["rev-parse", opt("--commit") ?? "HEAD"]).trim() : "";
const s8 = (x) => String(x).slice(0, 8);
/**
 * What is not an input of the e2e-db job: the very list CI passes to ci_inputs.py for that job, read, not copied, so «same
 * inputs» here and on CI is one definition. E2E_DB_NOT_INPUTS (a folded block, 2026-12-02 on) or, at an older commit,
 * the quoted HEAVY_NOT_INPUTS.
 */
export function notInputsOf(ciYml) {
  const lines = ciYml.split("\n");
  const i = lines.findIndex((l) => /^\s*E2E_DB_NOT_INPUTS:\s*>-?\s*$/.test(l));
  if (i >= 0) {
    const ind = lines[i].search(/\S/);
    const body = [];
    for (const l of lines.slice(i + 1)) {
      if (l.trim() && l.search(/\S/) <= ind) break;
      if (l.trim()) body.push(l.trim());
    }
    return body.join(" ");
  }
  const m = /^\s*HEAVY_NOT_INPUTS:\s*"([^"]*)"/m.exec(ciYml);
  return m ? m[1] : null;
}
function notInputs() {
  return notInputsOf(sh("git", ["show", `${sha}:.github/workflows/ci.yml`])) ?? khongChay(`không thấy E2E_DB_NOT_INPUTS hay HEAVY_NOT_INPUTS trong .github/workflows/ci.yml ở ${s8(sha)}`);
}
function khoa(rev) {
  try {
    return sh("python3", ["tools/ci_inputs.py", "key", "--rev", rev, "--not-inputs", notInputs()]).trim();
  } catch (e) {
    return khongChay(`tools/ci_inputs.py key --rev ${s8(rev)}: ${String(e.stderr ?? e.message).trim().split("\n")[0]}`);
  }
}
/** Tests per file that `playwright --list` prints for the signed-in config at a revision (no browser, no database). */
function liet(rev) {
  // Always a clean copy of the revision, HEAD included: a dirty working tree must not change the count.
  const cwd = join(mkdtempSync(join(tmpdir(), "doc-ci-")), "cay");
  sh("git", ["worktree", "add", "-q", "--detach", cwd, rev]);
  symlinkSync(join(ROOT, "node_modules"), join(cwd, "node_modules"));
  try {
    // only the counted files: other specs may read files the repository draws on the spot (not in a fresh copy)
    const r = spawnSync("npx", ["playwright", "test", "-c", "playwright.db.config.ts", "--list", ...demTep.map((f) => `tests/e2e-db/${f}`)], { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    if (r.status !== 0) khongChay(`playwright --list ở ${s8(rev)} thoát ${r.status}: ${(r.stderr || r.stdout).trim().split("\n").pop()}`);
    return Object.fromEntries(demTep.map((f) => [f, (r.stdout.match(new RegExp(`\\] › ${esc(f)}:`, "g")) || []).length]));
  } finally {
    sh("git", ["worktree", "remove", "--force", cwd]);
  }
}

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

/** Everything the verdict needs, read from GitHub and git once. */
function gather() {
  const d = { sha, run: latestRun(sha) };
  if (d.run.missing) return d;
  const v = viewOf(d.run.databaseId);
  d.runSha = v.headSha;
  const db = v.jobs.find((j) => j.name === "e2e-db");
  d.job = db ? { conclusion: db.conclusion, id: db.databaseId } : null;
  d.log = db ? logOf(d.run.databaseId, db.databaseId) : "";
  d.parts = partsOf(v.jobs).map((p) => ({ ...p, log: logOf(d.run.databaseId, p.id) }));
  const m = parseReuse(d.log);
  const cm = parseSameMain(d.log);
  if (cm && !m) {
    if (sh("git", ["cat-file", "-t", cm.commit]).trim() !== "commit") sh("git", ["fetch", "-q", "--no-tags", "origin", cm.commit]);
    const full = sh("git", ["rev-parse", cm.commit]).trim();
    const mr = latestRun(full);
    if (mr.missing) d.reuse = { via: "main", commit: full, missing: mr.missing };
    else {
      const rv = viewOf(mr.databaseId);
      const rj = rv.jobs.find((j) => j.name === "e2e-db");
      d.reuse = { via: "main", run: String(mr.databaseId), commit: full, runSha: rv.headSha, conclusion: rj?.conclusion ?? null, log: rj ? logOf(mr.databaseId, rj.databaseId) : "", parts: partsOf(rv.jobs).map((p) => ({ ...p, log: logOf(mr.databaseId, p.id) })), sameKey: khoa(full) === khoa(sha) };
    }
  } else if (m) {
    const full = sh("git", ["rev-parse", m.commit]).trim();
    const rv = viewOf(m.run);
    const rj = rv.jobs.find((j) => j.name === "e2e-db");
    d.reuse = { run: m.run, commit: full, runSha: rv.headSha, conclusion: rj?.conclusion ?? null, log: rj ? logOf(m.run, rj.databaseId) : "", parts: partsOf(rv.jobs).map((p) => ({ ...p, log: logOf(m.run, p.id) })), sameKey: khoa(full) === khoa(sha) };
  }
  if (demTep.length) d.dem = { goc: sh("git", ["rev-parse", gocDem]).trim(), liGoc: liet(sh("git", ["rev-parse", gocDem]).trim()), liDo: liet(sha) };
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
  if (d.reuse?.missing) return { errs: errs.concat(`doc-ci: lượt CI của main ở ${s8(d.reuse.commit)} ${d.reuse.missing}`) };
  if (d.reuse) {
    where = d.reuse.via === "main" ? `cùng đầu vào với main ${s8(d.reuse.commit)}, run ${d.reuse.run} của main, cùng khoá đầu vào` : `dùng lại run ${d.reuse.run} ở ${s8(d.reuse.commit)}, cùng khoá đầu vào`;
    if (d.reuse.runSha !== d.reuse.commit) errs.push(`doc-ci: lượt dùng lại (run ${d.reuse.run}) không chạy ở ${s8(d.reuse.commit)}`);
    if (d.reuse.conclusion !== "success") errs.push(`doc-ci: lượt dùng lại (run ${d.reuse.run}) không xanh (${d.reuse.conclusion})`);
    if (!d.reuse.sameKey) errs.push(`doc-ci: lượt dùng lại ở ${s8(d.reuse.commit)} có khoá đầu vào khác commit đang đo`);
    if (parseReuse(d.reuse.log) || parseSameMain(d.reuse.log)) errs.push(`doc-ci: lượt dùng lại (run ${d.reuse.run}) cũng không chạy thật`);
    real = d.reuse.log;
  }
  const parts = (d.reuse ? d.reuse.parts : d.parts) ?? [];
  let dat;
  if (parts.length > 0) {
    // A split run (row 1w): the signed-in suite ran in eight part jobs; the total e2e-db holds none of its lines.
    const pv = phanVerdict(parts, demTep);
    errs.push(...pv.errs);
    dat = pv.dat;
  } else {
    if (!CO_PHIEN.test(real)) errs.push("doc-ci: nhật ký e2e-db chạy thật không có «ci-db: co-phien đạt»");
    const fl = FLAKY.exec(coPhien(real));
    if (fl) errs.push(`doc-ci: bộ có đăng nhập có ${fl[1]} ca chập chờn`);
    dat = datTheoTep(real, demTep);
  }
  let dem = "";
  if (d.dem) {
    for (const f of demTep) {
      if (d.dem.liDo[f] !== d.dem.liGoc[f]) errs.push(`doc-ci: ${f} có ${d.dem.liDo[f]} bài ở ${s8(d.sha)}, ${d.dem.liGoc[f]} bài ở ${s8(d.dem.goc)}`);
      if (dat[f] !== d.dem.liDo[f]) errs.push(`doc-ci: ${f} đạt ${dat[f]}/${d.dem.liDo[f]} bài trên CI`);
    }
    dem = ` · ${demTep.map((f) => `${f} ${d.dem.liDo[f]}`).join(", ")} bài, bằng ${s8(d.dem.goc)}, đạt đủ`;
  }
  const hinh = parts.length > 0 ? ` (${parts.length} phần)` : "";
  return { errs, line: `doc-ci ok: ${s8(d.sha)} run ${d.run.databaseId} · e2e-db xanh · co-phien đạt${hinh}, 0 chập chờn${dem} · ${where}` };
}

function main() {
  const d = gather();
  if (!tuKiem) {
    const { errs, line } = verdict(d);
    for (const e of errs) console.log(e);
    if (!errs.length) console.log(line);
    process.exit(errs.length ? 1 : 0);
  }

  // --tu-kiem: the fixture is the real data just read (round trip), each break changes one thing. Every red line of
  // verdict() has a break; a break that cannot be built counts as a failure, never as a silent skip.
  if (d.run.missing) {
    console.log(verdict(d).errs[0]);
    console.log("tu-kiem: không chạy được — lượt CI trên commit chưa có để làm dữ liệu");
    process.exit(2);
  }
  const clone = () => JSON.parse(JSON.stringify(d));
  const realOf = (c) => (c.reuse ? c.reuse : c);
  // The reuse branch on a head that ran for real: the same real log, presented as a reuse of the head itself.
  const reuseOf = (c) => c.reuse || (c.reuse = { run: String(c.run.databaseId), commit: sha, runSha: sha, conclusion: "success", log: c.log, sameKey: true });
  const cases = [];
  let khongDung = 0;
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
  // Where the signed-in lines live: the real e2e-db log, or (a split run, row 1w) the first part's log.
  const partsIn = (c) => (c.reuse ? c.reuse.parts : c.parts) ?? [];
  const tach = partsIn(d).length > 0;
  const coLog = (c) => (tach ? partsIn(c)[0] : realOf(c));
  add("pha-thieu-co-phien", (c) => (coLog(c).log = coLog(c).log.replace(/ci-db: co-phien đạt/g, "ci-db: co-phien HỎNG")), tach ? `doc-ci: nhật ký phần ${partsIn(d)[0].name} không có «ci-db: co-phien đạt»` : "doc-ci: nhật ký e2e-db chạy thật không có «ci-db: co-phien đạt»");
  if (tach) {
    add("pha-thieu-phan", (c) => partsIn(c).pop(), `doc-ci: thiếu phần ${partsIn(d)[partsIn(d).length - 1].name}`);
    add("pha-phan-do", (c) => (partsIn(c)[0].conclusion = "failure"), `doc-ci: phần ${partsIn(d)[0].name} không xanh (failure)`);
  }
  const mau = SUMMARY.exec(coPhien(coLog(d).log))?.[0];
  if (mau) add("pha-chap-chon", (c) => (coLog(c).log = coLog(c).log.replace(mau, `${mau}\n${mau.replace(/\d+ (?:skipped|passed|failed)\s*$/, "1 flaky")}`)), "doc-ci: bộ có đăng nhập có 1 ca chập chờn");
  else {
    console.log("DO tu-kiem: nhật ký thật không có dòng tổng kết nào trong bước co-phien để dựng bản phá chập chờn");
    khongDung++;
  }
  add("pha-dung-lai-khoa-khac", (c) => (reuseOf(c).sameKey = false), (c) => `doc-ci: lượt dùng lại ở ${s8(c.reuse.commit)} có khoá đầu vào khác commit đang đo`);
  add("pha-dung-lai-do", (c) => (reuseOf(c).conclusion = "failure"), (c) => `doc-ci: lượt dùng lại (run ${c.reuse.run}) không xanh (failure)`);
  add("pha-dung-lai-sai-commit", (c) => (reuseOf(c).runSha = "0".repeat(40)), (c) => `doc-ci: lượt dùng lại (run ${c.reuse.run}) không chạy ở ${s8(c.reuse.commit)}`);
  const dongDungLai = (d.log.split("\n").find((l) => REUSE.test(l)) ?? `e2e-db not run again: same inputs as run 1 at commit ${sha}.`).trim();
  add("pha-dung-lai-cung-dung-lai", (c) => (reuseOf(c).log += `\n${dongDungLai}`), (c) => `doc-ci: lượt dùng lại (run ${c.reuse.run}) cũng không chạy thật`);
  const dongCungMain = `e2e-db not run: no input changed from main ${sha}; see the e2e-db run of main for that commit.`;
  add("pha-dung-lai-cung-main", (c) => (reuseOf(c).log += `\n${dongCungMain}`), (c) => `doc-ci: lượt dùng lại (run ${c.reuse.run}) cũng không chạy thật`);
  add("pha-main-chua-xong", (c) => (c.reuse = { via: "main", commit: sha, missing: "chưa xong (in_progress)" }), `doc-ci: lượt CI của main ở ${s} chưa xong (in_progress)`);
  if (d.dem) {
    const f = demTep[0];
    add("pha-xoa-bai", (c) => (c.dem.liDo[f] -= 1), `doc-ci: ${f} có ${d.dem.liDo[f] - 1} bài ở ${s}, ${d.dem.liGoc[f]} bài ở ${s8(d.dem.goc)}`);
    const re = new RegExp(`^.*✓\\s+\\d+\\s+\\[[^\\]]+\\] › tests/e2e-db/${esc(f)}:.*$`, "m");
    const holder = (c) => (tach ? partsIn(c).find((p) => re.test(coPhien(p.log))) : realOf(c));
    const dong = holder(d) ? re.exec(coPhien(holder(d).log))?.[0] : undefined;
    if (dong) add("pha-bo-qua-bai", (c) => (holder(c).log = holder(c).log.replace(dong, dong.replace("✓", "-"))), `doc-ci: ${f} đạt ${d.dem.liDo[f] - 1}/${d.dem.liDo[f]} bài trên CI`);
    else {
      console.log(`DO tu-kiem: nhật ký thật không có dòng ✓ nào của ${f} để dựng bản phá bỏ qua bài`);
      khongDung++;
    }
  }
  if (!d.reuse) console.log("tu-kiem: commit chạy e2e-db thật — nhánh dùng lại thử trên chính dữ liệu ấy");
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
  const tong = cases.length + khongDung;
  console.log(`tu-kiem: dữ liệu thật ${lanhOk ? "xanh" : "ĐỎ"} · ${good}/${tong} bản phá đỏ đúng thông điệp`);
  process.exit(lanhOk && good === tong ? 0 : 1);
}
if (MAIN) main();
