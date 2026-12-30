// AC-8, E8: the stored CI run (do/luot-ci, written by lay-luot-ci.mjs) speaks for HEAD, ran all fifteen parts to their end in
// at most 120 minutes each, and ran every test of the repository; the hand-over count is green on its reports. A test that is
// red or skipped there must be so in the stored run of main as well.
//   node _acceptance/ci-e2e-db-muoi-lam-phan/rang/luot-ci.mjs             controls, then the stored run
//   node _acceptance/ci-e2e-db-muoi-lam-phan/rang/luot-ci.mjs --tu-kiem   the controls alone (before there is a run)
import { execFile, execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { dbKey, outcomes, reportRows } from "./bao-cao.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const DO = join(ROOT, "_acceptance/ci-e2e-db-muoi-lam-phan/do/luot-ci");
const CI = ".github/workflows/ci.yml";
const MAX_MINUTES = 120;
const PARTS = [
  "cach-ly-bai-db",
  "bai-db-1",
  "bai-db-3",
  "bai-db-4",
  "khong-phien",
  ...["360", "414", "1024"].flatMap((k) => [`co-phien-${k}-1`, `co-phien-${k}-2`]),
  ...["1", "2", "3", "4"].map((n) => `co-phien-1440-${n}`),
];

// ---------- does the run speak for HEAD

const gitAt = (root) => (...a) =>
  execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });

/** E2E_DB_NOT_INPUTS as ci.yml declares it, folded over several lines or on one. */
function notInputs(workflow) {
  const lines = workflow.split("\n");
  const at = lines.findIndex((l) => l.startsWith("  E2E_DB_NOT_INPUTS:"));
  if (at < 0) throw new Error("ci.yml has no E2E_DB_NOT_INPUTS");
  const head = lines[at].slice("  E2E_DB_NOT_INPUTS:".length).trim();
  if (head !== ">-") return head.replace(/^"(.*)"$/, "$1");
  const out = [];
  for (let i = at + 1; /^ {4}\S/.test(lines[i] ?? ""); i++) out.push(lines[i].trim());
  return out.join(" ");
}

/** Why the run at `nhanh`, merged by CI with `main`, does not speak for HEAD of `root`, or []. */
function stale(root, { nhanh, main }) {
  const git = gitAt(root);
  const say = (why) => [`ML-8 HONG: stale run: ${why}`];
  try {
    git("merge-base", "--is-ancestor", main, "HEAD");
  } catch {
    return say(`main ${main.slice(0, 9)}, which CI merged, is not in HEAD`);
  }
  if (git("show", `${nhanh}:${CI}`) !== git("show", `HEAD:${CI}`)) return say(CI);
  const list = notInputs(git("show", `HEAD:${CI}`));
  const tool = (...a) =>
    execFileSync("python3", [join(ROOT, "tools/ci_inputs.py"), ...a, "--not-inputs", list], { cwd: root, encoding: "utf8" });
  if (tool("key", "--root", root, "--rev", nhanh) === tool("key", "--root", root, "--rev", "HEAD")) return [];
  const inputs = git("diff", "--name-only", "--no-renames", nhanh, "HEAD")
    .split("\n")
    .filter(Boolean)
    .filter((f) => {
      try {
        tool("matches", f);
        return true;
      } catch {
        return false;
      }
    });
  return say(inputs.join(", ") || "the key differs");
}

// ---------- did every part run to its end, and every test in it

/** The hand-over count of HEAD on reports laid out as CI downloads them. `reports`: [folder, file, report]. */
function count(reports) {
  const dir = mkdtempSync(join(tmpdir(), "luot-ci-dem-"));
  try {
    for (const [folder, file, report] of reports) {
      mkdirSync(join(dir, folder), { recursive: true });
      // The count reads the database files by absolute path, as vitest writes them.
      const text = report.testResults
        ? { ...report, testResults: report.testResults.map((t) => ({ ...t, name: join(ROOT, t.name) })) }
        : report;
      writeFileSync(join(dir, folder, file), JSON.stringify(text));
    }
    const r = spawnSync(process.execPath, ["tests/e2e-db/dem-giao-nhan.ts", dir], { cwd: ROOT, encoding: "utf8" });
    return { code: r.status, text: `${r.stdout}${r.stderr}` };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Every reason the run is not the evidence AC-8 asks for. `list`: the keys of HEAD; `known`: what did not pass on main. */
function judge({ phan, reports, list, known, dem }, say = () => {}) {
  const out = [];
  const hong = (why) => out.push(`ML-8 HONG: ${why}`);
  const rowsOf = new Map(PARTS.map((ten) => [ten, []]));
  for (const [folder, file, report] of reports) rowsOf.get(folder.replace(/^e2e-db-/, ""))?.push(...reportRows(file, report));

  for (const ten of PARTS) {
    const p = phan.find((x) => x.ten === ten);
    if (p?.ket_luan !== "success" && p?.ket_luan !== "failure") {
      hong(`part did not end by itself: ${ten} ${p?.ket_luan ?? "absent"}`);
      continue;
    }
    if (!(p.giay / 60 <= MAX_MINUTES)) hong(`too long: ${ten} ${(p.giay / 60).toFixed(1)} minutes`);
    if (rowsOf.get(ten).length === 0) hong(`no report: ${ten}`);
    // A part can be red for another reason than a test, and that one is not known from main.
    else if (p.ket_luan === "failure" && !rowsOf.get(ten).some((r) => r.outcome === "failed"))
      hong(`part red without a red test: ${ten}`);
  }
  for (const p of phan) if (!PARTS.includes(p.ten)) hong(`strange part: ${p.ten}`);

  const rows = [...rowsOf.values()].flat();
  const got = outcomes(rows);
  // The signed-out run is not listed here: its part did not change, and the hand-over count reads it.
  // Two tests of the repository may share a key: each key is held to the number of tests that have it.
  const tally = (keys) => keys.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map());
  const listed = tally(list);
  const there = tally(rows.map((r) => r.key));
  for (const [k, n] of listed) if ((there.get(k) ?? 0) < n) hong(`missing test: ${k}`);
  for (const k of got.keys()) if (!k.startsWith("khong-phien ") && !listed.has(k)) hong(`strange test: ${k}`);
  const ran = tally(rows.filter((r) => !r.setup && r.outcome !== "skipped").map((r) => r.key));
  for (const [k, n] of ran) if (n > (listed.get(k) ?? 1)) hong(`test run ${n} times: ${k}`);
  for (const [k, o] of got)
    if (o !== "passed" && known[k] !== o) hong(`new ${o === "failed" ? "red" : "skipped"} test: ${k} (main: ${known[k] ?? "passed or absent"})`);
  if (dem.code !== 0) hong(`the count is red: ${dem.text.split("\n").find((l) => /^(thieu|bao cao|tep |roi|do nham|tep vang)/.test(l) && !/^tep: /.test(l)) ?? `exit ${dem.code}`}`);

  const longest = [...phan].sort((a, b) => b.giay - a.giay).slice(0, 3);
  say(`longest: ${longest.map((p) => `${p.ten} ${(p.giay / 60).toFixed(1)}`).join(", ")} minutes`);
  say(`tests: ${list.length} at HEAD, ${got.size} in the reports, ${[...got.values()].filter((o) => o !== "passed").length} not passed, each as on main`);
  return out;
}

// ---------- controls, on data written here

const pw = (project, file, titles, status = "passed") => ({
  title: file,
  file,
  specs: titles.map((title) => ({
    title,
    tests: [
      {
        projectName: project,
        status: { passed: "expected", failed: "unexpected", skipped: "skipped" }[status],
        results: status === "none" ? [] : [{ status }],
      },
    ],
  })),
  suites: [],
});
const TITLES = ["ca 1", "ca 2"];

/** A green run: each part has one file of its own with two tests; every signed-in part also runs the sign-in setup. */
function made() {
  const reports = PARTS.map((ten) => {
    const folder = `e2e-db-${ten}`;
    const db = ten === "cach-ly-bai-db" ? "2" : /^bai-db-(\d)$/.exec(ten)?.[1];
    if (db)
      return [folder, `bai-db-${db}.json`, {
        startTime: 0,
        testResults: [{
          name: `tests/db/t${db}.db.test.ts`, startTime: 0, endTime: 1000,
          assertionResults: TITLES.map((title) => ({ ancestorTitles: ["nhom"], title, status: "passed" })),
        }],
      }];
    if (ten === "khong-phien") return [folder, "khong-phien.json", { suites: [pw("360", "a.spec.ts", TITLES)] }];
    const [, size, n] = /^co-phien-(\d+)-(\d)$/.exec(ten);
    return [folder, `${ten}.json`, { suites: [pw("phien", "phien.setup.ts", ["dang nhap"]), pw(size, `t${n}.spec.ts`, TITLES)] }];
  });
  const keys = reports.flatMap(([, file, r]) => reportRows(file, r)).map((r) => r.key);
  return {
    phan: PARTS.map((ten) => ({ ten, ket_luan: "success", giay: 60 * 60 })),
    reports,
    list: [...new Set(keys)].filter((k) => !k.startsWith("khong-phien ")),
    known: {},
    dem: { code: 0, text: "" },
  };
}

function judgeControls() {
  const with_ = (change) => {
    const m = made();
    change(m);
    return m;
  };
  const part = (m, ten) => m.phan.find((p) => p.ten === ten);
  const report = (m, ten) => m.reports.find(([folder]) => folder === `e2e-db-${ten}`)[2];
  const lastSuite = (m, ten) => report(m, ten).suites.at(-1);
  const set = (m, ten, status) => {
    const suite = lastSuite(m, ten);
    lastSuite(m, ten).specs[1] = pw(suite.specs[0].tests[0].projectName, suite.file, ["ca 2"], status).specs[0];
  };
  const KEY = "co-phien 1440 t3.spec.ts › ca 2";
  const red = (m) => {
    set(m, "co-phien-1440-3", "failed");
    part(m, "co-phien-1440-3").ket_luan = "failure";
  };
  const twin = (m) => {
    lastSuite(m, "co-phien-1440-3").specs.push(pw("1440", "t3.spec.ts", ["ca 2"]).specs[0]);
    m.list.push(KEY);
  };
  return [
    ["a green run", made(), null],
    ...PARTS.map((ten) => [`${ten} absent`, with_((m) => (m.phan = m.phan.filter((p) => p.ten !== ten))), `ML-8 HONG: part did not end by itself: ${ten} absent`]),
    ["a part cancelled", with_((m) => (part(m, "bai-db-4").ket_luan = "cancelled")), "ML-8 HONG: part did not end by itself: bai-db-4 cancelled"],
    ["exactly 120 minutes", with_((m) => (part(m, "bai-db-1").giay = 7200)), null],
    ["121 minutes", with_((m) => (part(m, "bai-db-1").giay = 7260)), "ML-8 HONG: too long: bai-db-1 121.0"],
    ["seconds that are not a number", with_((m) => (part(m, "bai-db-1").giay = NaN)), "ML-8 HONG: too long: bai-db-1"],
    ["a part the plan does not have", with_((m) => m.phan.push({ ten: "phan-la", ket_luan: "success", giay: 60 })), "ML-8 HONG: strange part: phan-la"],
    ["a test lost at 1440 alone", with_((m) => lastSuite(m, "co-phien-1440-3").specs.pop()), `ML-8 HONG: missing test: ${KEY}`],
    ["a database test lost", with_((m) => report(m, "bai-db-3").testResults[0].assertionResults.pop()), `ML-8 HONG: missing test: ${dbKey("t3.db.test.ts", ["nhom", "ca 2"])}`],
    ["a test HEAD does not have", with_((m) => (m.list = m.list.filter((k) => k !== KEY))), `ML-8 HONG: strange test: ${KEY}`],
    ["a test two parts ran", with_((m) => report(m, "co-phien-1440-1").suites.push(pw("1440", "t3.spec.ts", ["ca 2"]))), `ML-8 HONG: test run 2 times: ${KEY}`],
    ["two tests with one key, both run", with_(twin), null],
    ["two tests with one key, one lost", with_((m) => (twin(m), lastSuite(m, "co-phien-1440-3").specs.pop())), `ML-8 HONG: missing test: ${KEY}`],
    ["a red test main does not have", with_(red), `ML-8 HONG: new red test: ${KEY}`],
    ["the same test red on main", with_((m) => (red(m), (m.known = { [KEY]: "failed" }))), null],
    ["a test red here and skipped on main", with_((m) => (red(m), (m.known = { [KEY]: "skipped" }))), `ML-8 HONG: new red test: ${KEY}`],
    ["a skipped test main does not have", with_((m) => set(m, "co-phien-1440-3", "skipped")), `ML-8 HONG: new skipped test: ${KEY}`],
    ["a test that never started", with_((m) => set(m, "co-phien-1440-3", "none")), `ML-8 HONG: new skipped test: ${KEY}`],
    ["the same test skipped on main", with_((m) => (set(m, "co-phien-1440-3", "skipped"), (m.known = { [KEY]: "skipped" }))), null],
    ["a photo test skipped in its part and passed in the photo run", with_((m) => {
      set(m, "co-phien-1440-3", "skipped");
      m.reports.push(["e2e-db-co-phien-360-2", "co-phien-1440-9.json", { suites: [pw("1440", "t3.spec.ts", ["ca 2"])] }]);
    }), null],
    ["a part red without a red test", with_((m) => (part(m, "bai-db-4").ket_luan = "failure")), "ML-8 HONG: part red without a red test: bai-db-4"],
    ["the count red", with_((m) => (m.dem = { code: 1, text: "tep: a 1\nthieu bao cao: bai-db-4.json\n" })), "ML-8 HONG: the count is red: thieu bao cao: bai-db-4.json"],
  ].map(([name, data, want]) => [name, judge(data), want]);
}

/** A scratch repository: CI ran `nhanh` merged with `main`; HEAD then gains the given file. */
function staleControls() {
  const root = mkdtempSync(join(tmpdir(), "luot-ci-"));
  try {
    const git = gitAt(root);
    const put = (file, text) => {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), text);
    };
    const save = (msg) => {
      git("add", "-A");
      git("-c", "user.name=t", "-c", "user.email=t@example.test", "commit", "-qm", msg);
      return git("rev-parse", "HEAD").trim();
    };
    git("init", "-q");
    put(CI, readFileSync(join(ROOT, CI), "utf8"));
    put("db/migrations/001_a.sql", "select 1;\n");
    const main = save("main");
    put("db/scripts/ci-db.sh", "echo a\n");
    const nhanh = save("head");
    const after = (file, text) => {
      put(file, text);
      save(file);
      const got = stale(root, { nhanh, main });
      git("reset", "-q", "--hard", nhanh);
      return got;
    };
    git("checkout", "-q", "-b", "khac", main);
    put("wiki/a.md", "a\n");
    const other = save("main moved");
    git("checkout", "-q", "-");
    return [
      ["the same commit", stale(root, { nhanh, main }), null],
      ["only _acceptance/ differs", after("_acceptance/a/contract.md", "a\n"), null],
      ["db/migrations differs", after("db/migrations/002_b.sql", "select 2;\n"), "ML-8 HONG: stale run: db/migrations/002_b.sql"],
      ["ci.yml differs", after(CI, "on: push\n"), `ML-8 HONG: stale run: ${CI}`],
      ["CI merged a main that HEAD does not have", stale(root, { nhanh, main: other }), "ML-8 HONG: stale run: main"],
    ];
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function controls() {
  let ok = true;
  for (const [name, got, want] of [...judgeControls(), ...staleControls()]) {
    const good = want === null ? got.length === 0 : got.length > 0 && got.every((p) => p.startsWith(want));
    ok &&= good;
    console.log(`control (${name}): ${good ? (want === null ? "green" : `red as it must be: ${got[0]}`) : `WRONG: ${got.join(" | ") || "green"}`}`);
  }
  return ok;
}

/** The keys of every signed-in and database test at HEAD. Both listings run at once and reach no Postgres (a lane that is not there). */
async function listAtHead() {
  const dir = mkdtempSync(join(tmpdir(), "luot-ci-ds-"));
  const run = promisify(execFile);
  const env = { ...process.env, DB_LANE: "khong-co", DB_PORT: "1" };
  const at = { cwd: ROOT, maxBuffer: 1 << 28 };
  try {
    const db = join(dir, "db.json");
    const web = join(dir, "web.json");
    await Promise.all([
      run("npx", ["vitest", "list", "-c", "vitest.db.config.ts", "--staticParse=false", `--json=${db}`], { ...at, env }),
      run("npx", ["playwright", "test", "-c", "playwright.db.config.ts", "--list", "--reporter=json"], {
        ...at,
        env: { ...env, PLAYWRIGHT_JSON_OUTPUT_NAME: web, PLAYWRIGHT_JSON_OUTPUT_FILE: web },
      }),
    ]);
    return [
      ...JSON.parse(readFileSync(db, "utf8")).map((c) => dbKey(c.file, c.name.split(" > "))),
      ...reportRows("co-phien", JSON.parse(readFileSync(web, "utf8"))).map((r) => r.key),
    ];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv.includes("--liet-ke")) {
  for (const k of await listAtHead()) console.log(k);
  process.exit(0);
}
if (!controls()) process.exit(1);
if (process.argv.includes("--tu-kiem")) process.exit(0);
const load = (f) => JSON.parse(readFileSync(join(DO, f), "utf8"));
if (!existsSync(join(DO, "luot.json")) || !existsSync(join(DO, "main.json"))) {
  console.log("ML-8 HONG: no stored run: run lay-luot-ci.mjs <run of the pull request> <run of main> first");
  process.exit(1);
}
const luot = load("luot.json");
const main = load("main.json");
console.log(`luot-ci: run ${luot.lan_chay}, attempt ${luot.lan_thu}, ${luot.nhanh.slice(0, 9)} into ${luot.main.slice(0, 9)}; main run ${main.lan_chay}, ${main.commit.slice(0, 9)}`);
const reports = readdirSync(join(DO, "bao-cao")).flatMap((d) => readdirSync(join(DO, "bao-cao", d)).map((f) => [d, f, load(join("bao-cao", d, f))]));
const found = [
  ...stale(ROOT, luot),
  ...judge({ phan: luot.phan, reports, list: await listAtHead(), known: main.khong_dat, dem: count(reports) }, console.log),
];
for (const p of found) console.log(p);
if (found.length > 0) process.exit(1);
console.log("luot-ci: ok");
