// AC-6, E6: the stored CI run (do/luot-ci, written by lay-luot-ci.mjs) speaks for HEAD, is green in all eleven parts, ran
// every database test once, and leaves each half at most 70 minutes on the slowest machine measured.
//   node _acceptance/ci-bai-db-ba-luong/rang/luot-ci.mjs             controls, then the stored run
//   node _acceptance/ci-bai-db-ba-luong/rang/luot-ci.mjs --tu-kiem   the controls alone (before there is a run)
//
// The minutes are scaled, not raw: runners differ 1.8 times. The factor is the median, over the test files a half shares
// with the 88-minute run (do/moc-88-phut.json), of that run's seconds to this run's.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const DO = join(ROOT, "_acceptance/ci-bai-db-ba-luong/do");
const CI = ".github/workflows/ci.yml";
const MAX_MINUTES = 70;
const MIN_SHARED = 20;
const PARTS = [
  "bai-db-1",
  "cach-ly-bai-db",
  "khong-phien",
  ...["360", "414", "1024", "1440"].flatMap((k) => [`co-phien-${k}-1`, `co-phien-${k}-2`]),
];
const HALVES = [["bai-db-1", "1"], ["cach-ly-bai-db", "2"]];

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
  const say = (why) => [`HP-6 HONG: stale run: ${why}`];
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

// ---------- is it green, whole and short enough

const caseNames = (report) =>
  report.testResults.flatMap((t) =>
    t.assertionResults.map((a) => ({
      name: `${t.name} > ${[...a.ancestorTitles, a.title].join(" > ")}`,
      status: a.status,
    })),
  );
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** The minutes of a half on the machine of the 88-minute run, or null when they cannot be told. */
function scaled(part, report, moc) {
  const ratios = report.testResults
    .filter((t) => moc.giay_tung_tep[t.name] > 0 && t.endTime > t.startTime)
    .map((t) => (moc.giay_tung_tep[t.name] * 1000) / (t.endTime - t.startTime));
  const minutes = ratios.length < MIN_SHARED ? NaN : (part.giay / 60) * median(ratios);
  return { shared: ratios.length, minutes: Number.isFinite(minutes) ? minutes : null };
}

/** Every reason the run is not the evidence AC-6 asks for. `list`: the test names of HEAD, one entry per test. */
function judge({ phan, reports, moc, list }, say = () => {}) {
  const out = [];
  for (const ten of PARTS) {
    const p = phan.find((x) => x.ten === ten);
    if (p?.ket_luan !== "success") out.push(`HP-6 HONG: part not green: ${ten} ${p?.ket_luan ?? "absent"}`);
  }
  for (const p of phan) if (!PARTS.includes(p.ten)) out.push(`HP-6 HONG: strange part: ${p.ten}`);

  const ran = [...caseNames(reports["1"]), ...caseNames(reports["2"])];
  for (const c of ran) if (c.status !== "passed") out.push(`HP-6 HONG: case not passed: ${c.name} (${c.status})`);
  const left = new Map();
  for (const c of ran) left.set(c.name, (left.get(c.name) ?? 0) + 1);
  for (const n of list) {
    const k = left.get(n) ?? 0;
    if (k === 0) out.push(`HP-6 HONG: missing case: ${n}`);
    else left.set(n, k - 1);
  }
  for (const [n, k] of left) if (k > 0) out.push(`HP-6 HONG: case too many: ${n}`);
  say(`cases: ${ran.length} ran, ${list.length} at HEAD`);

  for (const [ten, half] of HALVES) {
    const p = phan.find((x) => x.ten === ten);
    if (!p) continue;
    const s = scaled(p, reports[half], moc);
    if (s.minutes === null) {
      out.push(`HP-6 HONG: cannot scale: ${ten} shares ${s.shared} files with the 88-minute run`);
      continue;
    }
    say(`${ten}: ${(p.giay / 60).toFixed(1)} minutes raw, ${s.minutes.toFixed(1)} scaled over ${s.shared} files`);
    // Exactly 70 is not too long: the margin only absorbs floating point.
    if (s.minutes > MAX_MINUTES + 1e-6) out.push(`HP-6 HONG: too long: ${ten} ${s.minutes.toFixed(1)} minutes scaled`);
  }
  return out;
}

// ---------- controls, on data written here

/** A green run of 25 files a half; every file takes 100 s in both runs, a half 60 minutes. `slow` divides the times. */
function made({ files = 25, minutes = 60, slow = 1 } = {}) {
  const file = (h, i) => `tests/db/${h}-${i}.db.test.ts`;
  const report = (h) => ({
    startTime: 0,
    testResults: Array.from({ length: files }, (_, i) => ({
      name: file(h, i),
      startTime: 0,
      endTime: 100_000 / slow,
      assertionResults: [{ ancestorTitles: ["nhom"], title: "ca", status: "passed" }],
    })),
  });
  const reports = { 1: report("a"), 2: report("b") };
  const names = Object.values(reports).flatMap((r) => r.testResults.map((t) => t.name));
  return {
    phan: PARTS.map((ten) => ({ ten, ket_luan: "success", giay: (minutes * 60) / slow })),
    reports,
    moc: { giay_tung_tep: Object.fromEntries(names.map((n) => [n, 100])) },
    list: names.map((n) => `${n} > nhom > ca`),
  };
}

function judgeControls() {
  const red = (ten) => ({ ...made(), phan: made().phan.map((p) => (p.ten === ten ? { ...p, ket_luan: "failure" } : p)) });
  const gone = (ten) => ({ ...made(), phan: made().phan.filter((p) => p.ten !== ten) });
  const caseLess = made();
  caseLess.reports[2].testResults[3].assertionResults = [];
  const notNumber = made();
  notNumber.phan[0].giay = NaN;
  // One half alone is wrong, and the message must name that half: a check that reads one half passes the pairs above.
  const slowHalf = (ten) => ({ ...made(), phan: made().phan.map((p) => (p.ten === ten ? { ...p, giay: 70.1 * 60 } : p)) });
  const fewShared = (half) => {
    const m = made();
    for (const t of m.reports[half].testResults.slice(0, 6)) delete m.moc.giay_tung_tep[t.name];
    return m;
  };
  const oneCase = (half, change) => {
    const m = made();
    change(m.reports[half].testResults[3].assertionResults);
    return m;
  };
  // Written out, not read from HALVES: a control that reads the list it guards goes blind with it.
  const halves = [["bai-db-1", "1"], ["cach-ly-bai-db", "2"]].flatMap(([ten, half]) => [
    [`only ${ten} takes 70.1 minutes`, slowHalf(ten), `HP-6 HONG: too long: ${ten} `],
    [`only ${ten} shares 19 files`, fewShared(half), `HP-6 HONG: cannot scale: ${ten} shares 19 `],
    ...["failed", "skipped", "pending"].map((s) => [
      `a case ${s} in half ${half}`, oneCase(half, (a) => (a[0].status = s)), "HP-6 HONG: case not passed",
    ]),
    [`a case run twice in half ${half}`, oneCase(half, (a) => a.push({ ...a[0] })), "HP-6 HONG: case too many"],
    [`a case of half ${half} that HEAD does not have`, oneCase(half, (a) => a.push({ ...a[0], title: "la" })), "HP-6 HONG: case too many"],
  ]);
  const strange = { ...made(), phan: [...made().phan, { ten: "phan-la", ket_luan: "success", giay: 60 }] };
  return [
    ["a green run", made(), null],
    ["exactly 70 minutes", made({ minutes: 70 }), null],
    ["70.1 minutes", made({ minutes: 70.1 }), "HP-6 HONG: too long"],
    ["70 minutes on a machine 1.8 times faster", made({ minutes: 70, slow: 1.8 }), null],
    ["70.1 minutes on a machine 1.8 times faster", made({ minutes: 70.1, slow: 1.8 }), "HP-6 HONG: too long"],
    ["one case less", caseLess, "HP-6 HONG: missing case"],
    ["one part red", red("co-phien-414-2"), "HP-6 HONG: part not green"],
    ["one part absent", gone("khong-phien"), "HP-6 HONG: part not green"],
    ["19 shared files", made({ files: 19 }), "HP-6 HONG: cannot scale"],
    ["20 shared files", made({ files: 20 }), null],
    ["seconds that are not a number", notNumber, "HP-6 HONG: cannot scale"],
    ["a part the plan does not have", strange, "HP-6 HONG: strange part"],
    ...halves,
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
      ["db/migrations differs", after("db/migrations/002_b.sql", "select 2;\n"), "HP-6 HONG: stale run: db/migrations/002_b.sql"],
      ["ci.yml differs", after(CI, "on: push\n"), `HP-6 HONG: stale run: ${CI}`],
      ["CI merged a main that HEAD does not have", stale(root, { nhanh, main: other }), "HP-6 HONG: stale run: main"],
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
    console.log(`control (${name}): ${good ? (want === null ? "green" : `red as it must be: ${got[0]}`) : `WRONG: ${got[0] ?? "green"}`}`);
  }
  return ok;
}

/** The names of every database test at HEAD, as vitest collects them; no Postgres is reached (a lane that is not there). */
function listAtHead() {
  const dir = mkdtempSync(join(tmpdir(), "luot-ci-ds-"));
  try {
    const file = join(dir, "ds.json");
    execFileSync("npx", ["vitest", "list", "-c", "vitest.db.config.ts", "--staticParse=false", `--json=${file}`], {
      cwd: ROOT,
      env: { ...process.env, DB_LANE: "khong-co", DB_PORT: "1" },
      stdio: ["ignore", "ignore", "inherit"],
    });
    return JSON.parse(readFileSync(file, "utf8")).map((c) => `${c.file.slice(c.file.lastIndexOf("tests/db/"))} > ${c.name}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (!controls()) process.exit(1);
if (process.argv.includes("--tu-kiem")) process.exit(0);
const load = (f) => JSON.parse(readFileSync(join(DO, f), "utf8"));
if (!existsSync(join(DO, "luot-ci/luot.json"))) {
  console.log("HP-6 HONG: no stored run: run lay-luot-ci.mjs <run id> first");
  process.exit(1);
}
const luot = load("luot-ci/luot.json");
console.log(`luot-ci: run ${luot.lan_chay}, attempt ${luot.lan_thu}, ${luot.nhanh.slice(0, 9)} into ${luot.main.slice(0, 9)}`);
const found = [
  ...stale(ROOT, luot),
  ...judge(
    {
      phan: luot.phan,
      reports: { 1: load("luot-ci/bai-db-1.json"), 2: load("luot-ci/bai-db-2.json") },
      moc: load("moc-88-phut.json"),
      list: listAtHead(),
    },
    console.log,
  ),
];
for (const p of found) console.log(p);
if (found.length > 0) process.exit(1);
console.log("luot-ci: ok");
