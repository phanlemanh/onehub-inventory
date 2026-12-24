// The timed series (AC-4): node bam-gio.mjs [--vi-sao "<why a new series>"]. Run it on the Studio while this row holds the machine's grading
// slot. Four whole `make e2e` runs of one commit, one after the other: the old way first (suite.ts of main), then three
// new ones. The runs happen in a checkout of their own that stays on that commit; this branch only gets the ledger.
// A line is committed when a run opens and another when it ends, so no run can be dropped later. The series stops at the
// first run that is red or, for a new one, over 24 minutes: the owner decides then, and nothing is run again.
// A series after the first needs `--vi-sao`; the reason and every earlier time stay in the ledger, and E4 prints them.
// `--thu <file>` proves the script without the browser: the runs execute that shell file instead of `make e2e`, and the
// ledger is written under .acceptance-runs/ and not committed.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { appendFileSync, createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { cpus, hostname, loadavg } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { hashFile, LEDGER, STUDIO } from "./phieu.mjs";

const ROOT = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const SLUG = "bai-man-sinh-chay-song-song";
const RUNS = join(ROOT, ".acceptance-runs", SLUG);
const trial = process.argv.includes("--thu") ? process.argv[process.argv.indexOf("--thu") + 1] : null;
const DIR = trial ? join(RUNS, "bam-gio-thu") : join(ROOT, "_acceptance", SLUG, "so-do");
const SUITE = "tools/e2e_templates/suite.ts";
const CONFIG = "playwright.config.ts";
const LIMIT_S = 1440;
const MAX_LOAD = 7;
const WAIT_QUIET_MS = 15 * 60_000;
const STOP_GRACE_MS = 20_000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const git = (cwd, ...a) => execFileSync("git", a, { cwd, encoding: "utf8" }).trim();
const machine = hostname().replace(/\.local$/, "");
const stop = (why) => {
  console.error(`bam-gio: DỪNG: ${why}`);
  process.exit(1);
};

if (!trial && machine !== STUDIO) stop(`máy ${machine} không phải Studio`);
if (git(ROOT, "status", "--porcelain")) stop("cây của nhánh chưa commit hết");
mkdirSync(DIR, { recursive: true });
const commit = git(ROOT, "rev-parse", "HEAD");
const base = git(ROOT, "merge-base", "HEAD", "refs/remotes/origin/main");
const suiteNew = git(ROOT, "rev-parse", `HEAD:${SUITE}`);
if (suiteNew === git(ROOT, "rev-parse", `${base}:${SUITE}`)) stop("suite.ts của nhánh giống hệt bản của main");

const tree = join(RUNS, `cay-do-${process.pid}`);
mkdirSync(RUNS, { recursive: true });
git(ROOT, "worktree", "add", "-q", "--detach", tree, commit);
let running = null;
process.on("exit", () => {
  try {
    git(ROOT, "worktree", "remove", "--force", tree);
  } catch {
    console.error(`bam-gio: còn cây ${tree}`);
  }
});
/** Sends a signal to the run and to every process started from its checkout. */
function signalRun(signal) {
  const started = spawnSync("pgrep", ["-f", tree], { encoding: "utf8" }).stdout.split("\n").filter(Boolean).map(Number);
  for (const pid of [...(running ? [-running.pid] : []), ...started.filter((p) => p !== process.pid)]) {
    try {
      process.kill(pid, signal);
    } catch {
      // already gone
    }
  }
}
// A stopped series leaves no browser or dev server behind. The interrupt lets Playwright close its web server, which is a
// process group of its own; whatever is left after the grace time is killed.
let stopping = false;
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"])
  process.on(s, async () => {
    if (stopping) return;
    stopping = true;
    signalRun("SIGINT");
    const until = Date.now() + STOP_GRACE_MS;
    while (running && Date.now() < until) await sleep(250);
    signalRun("SIGKILL");
    process.exit(130);
  });
execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
execFileSync("make", ["derived"], { cwd: tree, stdio: "ignore" });

/** Test runs and dev servers of anybody else on this machine. */
const others = () =>
  execFileSync("ps", ["-axo", "pid=,command="], { encoding: "utf8", maxBuffer: 64 << 20 })
    .split("\n")
    .filter((l) => /(?:playwright(?:\/cli\.js)? test|vitest|next (?:dev|build)|next-server)/.test(l) && !/bam-gio|grep|ps -axo/.test(l))
    .map((l) => l.trim().slice(0, 160));

function note(line, message) {
  appendFileSync(join(DIR, LEDGER), `${JSON.stringify(line)}\n`);
  if (trial) return;
  git(ROOT, "add", "--", DIR);
  const file = join(RUNS, "loi-ghi.txt");
  writeFileSync(file, `${message}\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n`);
  execFileSync("git", ["commit", "-q", "-F", file], { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] });
}

const past = existsSync(join(DIR, LEDGER)) ? readFileSync(join(DIR, LEDGER), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
const why = process.argv.includes("--vi-sao") ? process.argv[process.argv.indexOf("--vi-sao") + 1]?.trim() : "";
if (past.length && !why) stop("đã có loạt đo trong sổ; không đo lại để lấy lượt đẹp. Đo loạt mới thì khai --vi-sao");
const loat = Math.max(0, ...past.map((l) => l.loat ?? 0)) + 1;
let stt = Math.max(0, ...past.map((l) => l.stt ?? 0));
// A run an earlier series left open (a crash, a stop) gets its honest result before anything new starts.
for (const o of past.filter((l) => l.k === "mo" && !past.some((x) => x.k === "ket" && x.stt === l.stt)))
  note({ k: "ket", stt: o.stt, ma: "dở dang", giay: null }, `test(acceptance): ${SLUG}: timed run ${o.stt} was cut short`);
note({ k: "loat", loat, vi_sao: why || "loạt đầu", luc: new Date().toISOString() }, `test(acceptance): ${SLUG}: timed series ${loat}`);

for (const ban of ["cu", "moi", "moi", "moi"]) {
  writeFileSync(join(tree, SUITE), execFileSync("git", ["show", `${ban === "cu" ? base : commit}:${SUITE}`], { cwd: ROOT }));
  const until = Date.now() + WAIT_QUIET_MS;
  while (!trial && (loadavg()[0] > MAX_LOAD || others().length)) {
    if (Date.now() > until) stop(`máy không yên sau 15 phút: tải ${loadavg()[0].toFixed(2)}, ${others().join(" | ")}`);
    await sleep(10_000);
  }
  stt++;
  const slip = {
    stt, ban, may: machine, nhan: cpus().length, commit,
    cay: git(tree, "rev-parse", "HEAD^{tree}"),
    cay_ban: git(tree, "diff", "HEAD", "--name-only").split("\n").concat(git(tree, "ls-files", "--others", "--exclude-standard").split("\n")).filter(Boolean),
    suite: git(tree, "hash-object", SUITE), config: git(tree, "hash-object", CONFIG),
    tai_truoc: Number(loadavg()[0].toFixed(2)), khac: others(),
  };
  note({ k: "mo", loat, stt, ban, may: machine, commit, suite_moi: suiteNew, luc: new Date().toISOString() }, `test(acceptance): ${SLUG}: timed run ${stt} opens`);
  const log = join(RUNS, `luot-${stt}.log`);
  const out = createWriteStream(log);
  const start = Date.now();
  const code = await new Promise((done) => {
    const p = spawn(trial ? "bash" : "make", [trial ?? "e2e"], { cwd: tree, stdio: ["ignore", "pipe", "pipe"], detached: true });
    running = p;
    p.stdout.pipe(out, { end: false });
    p.stderr.pipe(out, { end: false });
    p.on("close", (c, s) => {
      running = null;
      done(c ?? `tín hiệu ${s}`);
    });
  });
  const end = Date.now();
  await new Promise((r) => out.end(r));
  if (stopping) await new Promise(() => {});
  const giay = Math.ceil((end - start) / 1000);
  const whole = { ...slip, bat_dau: new Date(start).toISOString(), ket_thuc: new Date(end).toISOString(), giay, ma: code, tai_sau: Number(loadavg()[0].toFixed(2)) };
  writeFileSync(join(DIR, `luot-${stt}.log.gz`), gzipSync(readFileSync(log), { level: 9 }));
  writeFileSync(join(DIR, `luot-${stt}.json`), `${JSON.stringify(whole, null, 2)}\n`);
  const phieu = hashFile(join(DIR, `luot-${stt}.json`));
  const nhat_ky = hashFile(join(DIR, `luot-${stt}.log.gz`));
  note({ k: "ket", stt, ma: code, giay, phieu, nhat_ky }, `test(acceptance): ${SLUG}: timed run ${stt} ends after ${giay} s`);
  console.log(`bam-gio: lượt ${stt} (${ban}): ${giay} giây, thoát ${code}, tải trước ${slip.tai_truoc}`);
  if (code !== 0) stop(`lượt ${stt} đỏ; báo chủ kho`);
  if (ban === "moi" && giay > LIMIT_S) stop(`lượt ${stt} vượt 24 phút; báo chủ kho`);
}
console.log("bam-gio: đủ bốn lượt");
