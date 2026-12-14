#!/usr/bin/env node
// E7 / AC-7 and E8 / AC-8 of row 1z: the split run gives the same result, test by test, as `make ci-db` on the same
// commit, and takes fewer minutes. Reads the measurement folder do/ (rang/do-hai-cach.sh writes it):
//   do/noi-duoi/        `make ci-db`: its JSON reports, man-hinh.log (its screen), nhat-ky/dau.txt (first line)
//   do/chia-phan*/      `make ci-db-chia-phan`: its reports, man-hinh.log, nhat-ky/ (dau.txt, one log per step)
//   do/chay-rieng.txt   tests red in one run only, run again alone: <test>\t<dat|do>\t<command>
// A report or a log may be kept gzipped (<name>.gz, `gzip -9n`): the repository refuses files over 500 KB.
// A test is (report, file, project, title path); a test that several parts run (the sign-in set-up) counts once, red
// when one part has it red. The isolation suite has no JSON report: its step line in the logs stands for it.
//
//   node _acceptance/ci-db-chia-phan-tren-may/rang/so-tung-bai.mjs [--do <folder>] [--phut] [--pha <break>]
//
// Without --phut (E7): `1Z-7 ok: <n> bài, 0 thiếu, 0 thừa, <k> lệch đã chạy riêng`, or `1Z-7 HONG: …` lines.
// With --phut (E8): the minutes of each run and step, the level of each split run, then `1Z-8 ok: …` or `1Z-8 HONG: …`.
// --pha changes the folder as read, never on disk: bo-bai, chi-chia-phan, cay-ban, doi-lock (E7: HEAD as read differs
// from the measured commit on package-lock.json), doi-ten (E7: HEAD as read is a commit object made from HEAD with one
// test file moved out of tests/, never on a branch); mac-dinh, khong-ha, cham, bo-dong-so (E8: the ledger as read loses the lines
// that lower the default), bo-dong-ha (E8: the ledger as read loses only the decision that lowered it, d-…-28, and keeps
// every line that merely names the move, such as the fix to this measure).
// Exit 0 · 1 on HONG · 2 when the folder cannot be read. Plain Node; the report reader is tools/rerun_red's.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

import { kindOf } from "../../../tools/rerun_red/red_list.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const args = process.argv.slice(2);
const opt = (name, dflt) => (args.includes(name) ? args[args.indexOf(name) + 1] : dflt);
const DO = opt("--do", join(HERE, "..", "do"));
const LENH = opt("--lenh", join(ROOT, "db/scripts/ci-db-chia-phan.sh"));
const SO = opt("--so", join(HERE, "..", "decisions.jsonl"));
const PHUT = args.includes("--phut");
const PHA = opt("--pha", "");
// The measured commit may differ from HEAD only in the record (_acceptance/): anything else may change what the runs
// test — the app, the schema, the screen register, the lockfile, a test file moved — and a list of what the runs read,
// picked by hand, missed some of it twice (round 2 t2, round 3 t1/t2/t3). The one exception is ci-db-chia-phan.sh
// differing in its default level only (AC-8; 1Z-8 checks the level).
const isRecord = (f) => f.startsWith("_acceptance/");
const RANK = { bo: 0, dat: 1, do: 2 };

function fail(line) {
  console.log(line);
  process.exit(2);
}

function jsonFiles(dir) {
  return readdirSync(dir)
    .sort()
    .flatMap((name) => {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) return name === "nhat-ky" ? [] : jsonFiles(p);
      return name.endsWith(".json") || name.endsWith(".json.gz") ? [p] : [];
    });
}

/** The tests of one run folder, key → dat | do | bo, the worst outcome when a key comes more than once. */
function testsOf(dir, logs) {
  const tests = new Map();
  const add = (key, outcome) => {
    const had = tests.get(key);
    if (had === undefined || RANK[outcome] > RANK[had]) tests.set(key, outcome);
  };
  for (const file of jsonFiles(dir)) {
    let json;
    try {
      const raw = readFileSync(file);
      json = JSON.parse((file.endsWith(".gz") ? gunzipSync(raw) : raw).toString("utf8"));
    } catch {
      continue;
    }
    const family = basename(file).replace(/\.json(\.gz)?$/, "").replace(/^(co-phien).*$/, "$1");
    const kind = kindOf(json);
    if (kind === "playwright") {
      const walk = (suite, titles, top) => {
        for (const spec of suite.specs ?? [])
          for (const t of spec.tests ?? [])
            add(
              `${family} · ${top} · ${t.projectName ?? ""} · ${[...titles, spec.title].join(" › ")}`,
              t.status === "unexpected" ? "do" : t.status === "skipped" ? "bo" : "dat",
            );
        for (const child of suite.suites ?? []) walk(child, [...titles, child.title], top);
      };
      for (const top of json.suites ?? []) walk(top, [], top.file ?? top.title ?? "");
    } else if (kind === "vitest") {
      for (const f of json.testResults ?? []) {
        // From tests/ on: the two runs, or two machines, may sit in different folders.
        const name = String(f.name).replace(/^.*?\/(tests\/)/, "$1");
        for (const a of f.assertionResults ?? [])
          add(
            `${family} · ${name} · vitest · ${[...(a.ancestorTitles ?? []), a.title].join(" > ")}`,
            a.status === "failed" ? "do" : a.status === "passed" ? "dat" : "bo",
          );
      }
    }
  }
  const cachLy = /^ci-db: cach-ly (đạt|HỎNG) /m.exec(logs);
  if (cachLy) add("cach-ly · db/scripts/cach-ly.sh · · bộ cách ly", cachLy[1] === "đạt" ? "dat" : "do");
  return tests;
}

function readRun(dir) {
  const dauFile = join(dir, "nhat-ky", "dau.txt");
  if (!existsSync(dauFile)) fail(`so-tung-bai: không đọc được ${dauFile}`);
  const dau = Object.fromEntries(
    readFileSync(dauFile, "utf8")
      .trim()
      .split("\n")
      .map((l) => [l.slice(0, l.indexOf(" ")), l.slice(l.indexOf(" ") + 1)]),
  );
  const read = (p) =>
    existsSync(p) ? readFileSync(p, "utf8") : existsSync(`${p}.gz`) ? gunzipSync(readFileSync(`${p}.gz`)).toString("utf8") : "";
  const man = read(join(dir, "man-hinh.log"));
  const logs = man + read(join(dir, "nhat-ky", "cach-ly-bai-db.log"));
  return { name: basename(dir), dau, man, tests: testsOf(dir, logs) };
}

if (!existsSync(join(DO, "noi-duoi"))) fail(`so-tung-bai: chưa có lượt đo ở ${DO} (rang/do-hai-cach.sh ghi nó)`);
const tail = readRun(join(DO, "noi-duoi"));
const splits = readdirSync(DO)
  .filter((n) => n.startsWith("chia-phan") && statSync(join(DO, n)).isDirectory())
  .sort()
  .map((n) => readRun(join(DO, n)));
if (splits.length === 0) fail(`so-tung-bai: ${DO} không có lượt chia phần`);
const rieng = new Map(
  (existsSync(join(DO, "chay-rieng.txt")) ? readFileSync(join(DO, "chay-rieng.txt"), "utf8") : "")
    .split("\n")
    .filter((l) => l.trim() && !l.startsWith("#"))
    .map((l) => l.split("\t"))
    .map(([key, outcome]) => [key, outcome]),
);
let level = Number(/CHIA_PHAN_CUNG_LUC:-(\d)/.exec(readFileSync(LENH, "utf8"))?.[1] ?? NaN);
const atLevel = (n) => splits.find((s) => Number(s.dau.cung_luc) === n);
const firstKey = (map, want) => [...map].find(([, v]) => v === want)?.[0];
// A test red only in a split run that is green alone: the split made it red.
const madeRed = (run) =>
  [...run.tests].filter(([k, v]) => v === "do" && tail.tests.get(k) === "dat" && rieng.get(k) === "dat").map(([k]) => k);

// The breaks: the same checks on a copy of the folder as read.
const split0 = atLevel(level) ?? splits[0];
if (PHA === "bo-bai") split0.tests.delete(firstKey(tail.tests, "do") ?? firstKey(tail.tests, "dat"));
if (PHA === "chi-chia-phan" || PHA === "khong-ha") {
  const key = [...split0.tests].find(([k, v]) => v === "dat" && tail.tests.get(k) === "dat")[0];
  split0.tests.set(key, "do");
  rieng.set(key, "dat");
  if (PHA === "khong-ha") split0.dau.cung_luc = String((level = 3));
}
if (PHA === "cay-ban") split0.dau.cay = "ban";
if (PHA === "mac-dinh") level = 1;
if (PHA === "cham") split0.dau.ket_thuc = String(Number(split0.dau.bat_dau) + (tail.dau.ket_thuc - tail.dau.bat_dau) + 60);

const problems = [];
const list = (label, keys) => {
  for (const k of keys.slice(0, 20)) problems.push(`${label} ${k}`);
  if (keys.length > 20) problems.push(`${label} … và ${keys.length - 20} bài nữa`);
};

/** The file at the commit and at HEAD differ in the default level only. */
const git = (argv, env = {}) =>
  execFileSync("git", argv, {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    env: { ...process.env, ...env },
  });

/** doi-ten: a commit object made from HEAD with its first file under tests/e2e-db moved to khac/, on no branch; its own
 * index file, so the working tree and the real index are not touched. */
function movedOut() {
  const index = join(tmpdir(), `so-tung-bai-doi-ten-${process.pid}.index`);
  const env = {
    GIT_INDEX_FILE: index,
    GIT_AUTHOR_NAME: "doi-ten",
    GIT_AUTHOR_EMAIL: "doi-ten@invalid",
    GIT_COMMITTER_NAME: "doi-ten",
    GIT_COMMITTER_EMAIL: "doi-ten@invalid",
  };
  try {
    const [line] = git(["ls-tree", "-r", "HEAD", "--", "tests/e2e-db"]).split("\n");
    const [meta, path] = line.split("\t");
    const [mode, , blob] = meta.split(" ");
    git(["read-tree", "HEAD"], env);
    git(["update-index", "--force-remove", path], env);
    git(["update-index", "--add", "--cacheinfo", `${mode},${blob},khac/${basename(path)}`], env);
    const tree = git(["write-tree"], env).trim();
    return git(["commit-tree", tree, "-p", "HEAD", "-m", "doi-ten"], env).trim();
  } finally {
    rmSync(index, { force: true });
  }
}

function sameButDefault(commit, file, target = "HEAD") {
  const show = (rev) =>
    execFileSync("git", ["show", `${rev}:${file}`], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
      .replace(/CHIA_PHAN_CUNG_LUC:-\d/g, "CHIA_PHAN_CUNG_LUC:-N")
      .replace(/(CHIA_PHAN_CUNG_LUC [^\n]*\(default )\d\)/g, "$1N)");
  try {
    return show(commit) === show(target);
  } catch {
    return false;
  }
}

function e7() {
  const split = atLevel(level);
  if (!split) return problems.push(`1Z-7 HONG: no split run at the command's default level ${level}`);
  for (const run of [tail, split]) {
    if (!/^[0-9a-f]{40}$/.test(run.dau.commit ?? "")) problems.push(`1Z-7 HONG: ${run.name}: no commit in its first line`);
    if (run.dau.cay !== "sach") problems.push(`1Z-7 HONG: dirty tree (${run.name})`);
  }
  if (tail.dau.commit !== split.dau.commit)
    problems.push(`1Z-7 HONG: commit differs: noi-duoi ${tail.dau.commit}, ${split.name} ${split.dau.commit}`);
  else if (/^[0-9a-f]{40}$/.test(tail.dau.commit ?? "")) {
    try {
      const target = PHA === "doi-ten" ? movedOut() : "HEAD";
      // --no-renames: a file moved out of a folder is listed under its old path too, not only under the new one.
      const changed = git(["diff", "--no-renames", "--name-only", tail.dau.commit, target]).trim().split("\n").filter(Boolean);
      if (PHA === "doi-lock") changed.push("package-lock.json");
      const differ = changed
        .filter((f) => !isRecord(f))
        .filter((f) => f !== "db/scripts/ci-db-chia-phan.sh" || !sameButDefault(tail.dau.commit, f, target));
      if (differ.length) problems.push(`1Z-7 HONG: commit ${tail.dau.commit} differs from HEAD on: ${differ.join(", ")}`);
    } catch {
      problems.push(`1Z-7 HONG: commit ${tail.dau.commit} is not in this repository`);
    }
  }
  const n = tail.tests.size;
  if (n === 0) problems.push("1Z-7 HONG: the tail run has no test");
  list("1Z-7 HONG: missing:", [...tail.tests.keys()].filter((k) => !split.tests.has(k)));
  list("1Z-7 HONG: extra:", [...split.tests.keys()].filter((k) => !tail.tests.has(k)));
  let lech = 0;
  for (const [k, a] of tail.tests) {
    const b = split.tests.get(k);
    if (b === undefined || a === b) continue;
    const alone = rieng.get(k);
    if (a === "do" && b === "dat") {
      if (alone) lech++;
      else problems.push(`1Z-7 HONG: red only in the tail run, not run alone: ${k}`);
    } else if (a === "dat" && b === "do") {
      if (alone === "do") lech++;
      else problems.push(`1Z-7 HONG: chia-phan-only: ${k} (${alone === "dat" ? "green alone" : "not run alone"})`);
    } else problems.push(`1Z-7 HONG: outcome differs: ${k}: noi-duoi ${a}, chia-phan ${b}`);
  }
  if (problems.length === 0) console.log(`1Z-7 ok: ${n} bài, 0 thiếu, 0 thừa, ${lech} lệch đã chạy riêng`);
}

// The ledger, one decision per line; a line that is not JSON is not a decision.
function ledger() {
  if (!existsSync(SO)) return [];
  return readFileSync(SO, "utf8")
    .split("\n")
    .flatMap((l) => {
      try {
        return [JSON.parse(l)];
      } catch {
        return [];
      }
    });
}
// The line that lowers the default from 3 to 2: a fix or a revisit (a change after the design step) whose decision OPENS
// with the lowering itself, or a line marked as a change to the product (target san-pham) that names it, and says why.
// A line that only mentions the move — the fix to this very measure (d-…-32), the owner's rewording (d-…-31) — is not it:
// before this, such a line kept 1Z-8 green with the real decision gone (round 1 t5, round 2 t1/t3).
const OPENS = /^\s*Hạ mặc định CHIA_PHAN_CUNG_LUC\b[^;]*từ 3 xuống 2/;
const lowers = (d) =>
  (d.type === "fix" || d.type === "revisit") &&
  (OPENS.test(d.decision ?? "") ||
    (d.target === "san-pham" && /CHIA_PHAN_CUNG_LUC[^;]*từ 3 xuống 2/.test(d.decision ?? ""))) &&
  String(d.why ?? "").trim() !== "";
// The decision that lowered the default, by its id: the ledger is append-only, so the id stays. bo-dong-ha drops it and
// nothing else, so the break is not drawn by the predicate it checks.
const LOWERED_BY = "d-20261213T132321Z-28";

function e8() {
  const minutes = (run) => (Number(run.dau.ket_thuc) - Number(run.dau.bat_dau)) / 60;
  const steps = (run, re) => [...run.man.matchAll(re)].map((m) => `${m[1]} ${(Number(m[2]) / 60).toFixed(1)}`);
  console.log(`noi-duoi: ${minutes(tail).toFixed(1)} phút (${steps(tail, /^ci-db: (\S+) \S+ \(mã \d+, (\d+) giây\)$/gm).join(" · ")})`);
  for (const s of splits)
    console.log(
      `${s.name}: mức ${s.dau.cung_luc}, ${minutes(s).toFixed(1)} phút (${steps(s, /^ci-db-chia-phan: (\S+) \S+ \(mã \d+, (\d+) giây\)$/gm).join(" · ")})`,
    );
  const split = atLevel(level);
  if (!split)
    return problems.push(
      `1Z-8 HONG: default ${level} of ci-db-chia-phan.sh is not a measured level (${splits.map((s) => s.dau.cung_luc).join(", ")})`,
    );
  if (!(minutes(tail) > 0) || !(minutes(split) > 0)) problems.push("1Z-8 HONG: a run has no start or end in its first line");
  else if (minutes(split) >= minutes(tail))
    problems.push(`1Z-8 HONG: slower: chia-phan ${minutes(split).toFixed(1)} phút, noi-duoi ${minutes(tail).toFixed(1)} phút`);
  const three = atLevel(3);
  const made = three ? madeRed(three) : [];
  if (made.length && level === 3) list("1Z-8 HONG: not lowered:", made);
  if (made.length && level === 2) {
    const so = ledger().filter(
      (d) => !(PHA === "bo-dong-so" && lowers(d)) && !(PHA === "bo-dong-ha" && d.id === LOWERED_BY),
    );
    if (!so.some(lowers)) problems.push("1Z-8 HONG: default lowered to 2 without a line in decisions.jsonl");
  }
  if (problems.length === 0)
    console.log(
      `1Z-8 ok: noi-duoi ${minutes(tail).toFixed(1)} phút, chia-phan ${minutes(split).toFixed(1)} phút ở mức ${level}`,
    );
}

if (PHUT) e8();
else e7();
for (const p of problems) console.log(p);
process.exit(problems.length ? 1 : 0);
