// Hand-over count between the two runs of the register-driven suite (row 1s, _acceptance/ci-co-postgres AC-4; Ngoài-4
// of row 1r), and passed tests per file. Reads the JSON reports `make ci-db` writes into one folder:
//   khong-phien.json — signed-out run (main configuration), co-phien.json — signed-in run (playwright.db.config.ts),
//   bai-db.json      — database tests (vitest), optional: absent when the step did not run. In four parts they are
//                      bai-db-1.json … bai-db-4.json (_acceptance/ci-e2e-db-muoi-lam-phan), read as one report: some
//                      without the others is red (`thieu bao cao:`), so is a file two parts ran. A part longer than
//                      PART_WARN_MINUTES prints a GitHub warning and changes no exit code.
// Row 1w: the signed-in run may come in parts, co-phien-<size>-<number>.json, each in a sub-folder of its own (one CI
// artifact per part); they are read as one report. A report name found twice is red (`bao cao trung phan:`).
//
//   node tests/e2e-db/dem-giao-nhan.ts <folder> [--tep-bai <list>]
//
// Every test file of the repo (`tests/e2e-db/*.spec.ts`, and `tests/db/*.db.test.ts` when their report is there) must
// have at least one passed test. By default the files are the ones on disk — the only form `make ci-db` and CI use.
// `--tep-bai <list>` (one repo-relative path per line) replaces that listing; it exists so tests/dem-giao-nhan.test.ts
// can run the command on its stored reports with the files those reports came from, not the files of today's tree.
//
// A test the signed-out run skipped with the hand-over reason is «giao». Each one must have, in the signed-in run, a
// test with the same title path in project `co-phien-<size>` that passed — the slowed copy (`cham › …`, only at the
// slow size of the signed-out run) is received by the normal test of the same size. And no test of a handed screen may
// pass in the signed-out run: passing there means it measured the sign-in page. Prints
//   giao: <N> · nhan: <N> · roi: 0 · do nham: 0
// and exits 0, or names every `roi: <size> <path>` / `do nham trang dang nhap: <size> <path>` and exits 1.
// Plain Node (types stripped): no imports outside node:.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";

/** Same text as GIAO in tools/e2e_templates/runner.ts (tests/dem-giao-nhan.test.ts keeps them equal). */
export const GIAO = "can dang nhap — do o luot co phien";
const SIGNED_IN_PREFIX = "co-phien-";
const SLOW = "cham";

interface PwResult {
  status?: string;
  annotations?: { type: string; description?: string }[];
}
interface PwTest {
  projectName: string;
  status?: string;
  annotations?: { type: string; description?: string }[];
  results?: PwResult[];
}
interface PwSpec {
  title: string;
  file?: string;
  tests: PwTest[];
}
interface PwSuite {
  title: string;
  file?: string;
  specs?: PwSpec[];
  suites?: PwSuite[];
}
export interface PwReport {
  suites: PwSuite[];
}

export interface Row {
  file: string;
  project: string;
  /** Titles below the file, describe blocks then the test. */
  path: string[];
  /** passed | skipped | failed */
  outcome: "passed" | "skipped" | "failed";
  skipReasons: string[];
}

function outcomeOf(t: PwTest): Row["outcome"] {
  const last = t.results?.[t.results.length - 1];
  if (t.status === "skipped" || last?.status === "skipped") return "skipped";
  if (last?.status === "passed" && (t.status === "expected" || t.status === "flaky"))
    return "passed";
  return "failed";
}

/** Every test of a Playwright JSON report, one row per test and project. */
export function rows(report: PwReport): Row[] {
  const out: Row[] = [];
  const walk = (suite: PwSuite, file: string, path: string[]) => {
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests) {
        const notes = [
          ...(t.annotations ?? []),
          ...(t.results ?? []).flatMap((r) => r.annotations ?? []),
        ];
        out.push({
          // The spec file the run entered, not where the test is defined (the shared suite lives in tools/).
          file,
          project: t.projectName,
          path: [...path, spec.title],
          outcome: outcomeOf(t),
          skipReasons: notes.filter((a) => a.type === "skip").map((a) => a.description ?? ""),
        });
      }
    }
    for (const child of suite.suites ?? []) walk(child, file, [...path, child.title]);
  };
  // The top suites are files: their title is the file path, not part of a test's path.
  for (const top of report.suites) walk(top, top.file ?? top.title, []);
  return out;
}

const size = (project: string) => project.replace(/^co-phien-/, "");
const normal = (path: string[]) => (path[0] === SLOW ? path.slice(1) : path);
const key = (project: string, path: string[]) => `${size(project)} ${normal(path).join(" › ")}`;
/** The screen of a path: its first title `man <id>` once the slowed copy's prefix is removed. */
const screenOf = (path: string[]) => {
  const first = normal(path)[0] ?? "";
  return first.startsWith("man ") ? first : null;
};

export interface Count {
  giao: number;
  nhan: number;
  roi: string[];
  doNham: string[];
}

export function handOver(signedOut: PwReport, signedIn: PwReport): Count {
  const out = rows(signedOut);
  const inRows = rows(signedIn).filter((r) => r.project.startsWith(SIGNED_IN_PREFIX));
  const passedIn = new Set(
    inRows.filter((r) => r.outcome === "passed").map((r) => key(r.project, r.path)),
  );
  const handed = out.filter((r) => r.outcome === "skipped" && r.skipReasons.includes(GIAO));
  const roi = handed
    .filter((r) => !passedIn.has(key(r.project, r.path)))
    .map((r) => `roi: ${key(r.project, r.path)}`);
  const screens = new Set(
    handed.map((r) => screenOf(r.path)).filter((s): s is string => s !== null),
  );
  const doNham = out
    .filter((r) => r.outcome === "passed" && screens.has(screenOf(r.path) ?? ""))
    .map((r) => `do nham trang dang nhap: ${key(r.project, r.path)}`);
  return { giao: handed.length, nhan: handed.length - roi.length, roi, doNham };
}

/**
 * Test files matching `re` directly under `dir`, repo-relative and sorted: the files on disk under `root`, or, when
 * `list` is given, the entries of that list instead. `deep` reads the sub-folders of `dir` too.
 */
export function testFiles(
  root: string,
  dir: string,
  re: RegExp,
  list?: string[],
  deep = false,
): string[] {
  const under = (p: string) => (deep ? p.startsWith(`${dir}/`) : dirname(p) === dir);
  const all = list
    ? list.filter((p) => under(p) && re.test(basename(p)))
    : readdirSync(join(root, dir), { recursive: deep, encoding: "utf8" })
        .filter((f) => re.test(f))
        .map((f) => join(dir, f));
  return [...new Set(all)].sort();
}

/** The screen size a project runs at, or null for the two sign-in setups. */
const sizeOf = (project: string) => /^(?:co-phien-|vai-)?(\d+)$/.exec(project)?.[1] ?? null;

/**
 * The files of `files` with no test at one of the sizes, as `tep vang o kho <size>: <file>`. A test that is skipped
 * counts: some files are measured at one size and leave the others out on purpose. Passed tests are added up over the
 * sizes (filesWithoutPass), so without this a file lost at one size alone would go unseen.
 */
export function lostAtSize(files: string[], signedIn: PwReport): string[] {
  const seen = new Set(rows(signedIn).map((r) => `${sizeOf(r.project)} ${specPath(r.file)}`));
  return SIZES.flatMap((s) =>
    files.filter((f) => !seen.has(`${s} ${f}`)).map((f) => `tep vang o kho ${s}: ${f}`),
  );
}

/** A Playwright file name as a path of the repository. */
const specPath = (file: string) => join("tests/e2e-db", file.replace(/^.*tests\/e2e-db\//, ""));

/** Files of `files` with no passed test in `passed`. */
export function filesWithoutPass(files: string[], passed: Map<string, number>): string[] {
  return files.filter((f) => (passed.get(f) ?? 0) === 0);
}

interface VitestReport {
  startTime: number;
  testResults: { name: string; endTime: number; assertionResults: { status: string }[] }[];
}

/** A part of the database tests longer than this gets a warning: the files may need splitting again. */
const PART_WARN_MINUTES = 120;

/** Minutes from the start of a Vitest run to the end of its last file. */
function reportMinutes(report: VitestReport): number {
  const end = Math.max(report.startTime, ...report.testResults.map((t) => t.endTime));
  return (end - report.startTime) / 60_000;
}

/** A signed-in report: the whole run (`co-phien.json`) or one part (`co-phien-<size>-<number>.json`, row 1w). */
const SIGNED_IN_REPORT = /^co-phien(-\d+-\d)?\.json$/;
/** The extra run of the photo files (ci-db.sh, PHAN_ANH): never proof that a file ran in the parts of 1440. */
const PHOTO_REPORT = "co-phien-1440-9.json";
/** The screen sizes every signed-in test file runs at (playwright.db.config.ts). */
const SIZES = ["360", "414", "1024", "1440"];
/** The database tests' reports when they come in parts. */
const DB_PARTS = ["bai-db-1.json", "bai-db-2.json", "bai-db-3.json", "bai-db-4.json"];
const KNOWN_REPORT = (name: string) =>
  name === "khong-phien.json" ||
  name === "bai-db.json" ||
  DB_PARTS.includes(name) ||
  SIGNED_IN_REPORT.test(name);

/**
 * The reports under `folder`, searched in sub-folders too (row 1w: CI downloads each part's artifact into a folder of
 * its own), by file name. A name found twice, or a whole signed-in report next to part reports, is one part counted
 * twice: `bao cao trung phan: …`.
 */
export function findReports(folder: string): { byName: Map<string, string>; twice: string[] } {
  const byName = new Map<string, string>();
  const twice: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir).sort()) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (KNOWN_REPORT(name)) {
        const first = byName.get(name);
        if (first !== undefined) twice.push(`bao cao trung phan: ${name} (${first}, ${p})`);
        else byName.set(name, p);
      }
    }
  };
  walk(folder);
  const parts = [...byName.keys()].filter((n) => SIGNED_IN_REPORT.test(n) && n !== "co-phien.json");
  if (byName.has("co-phien.json") && parts.length > 0)
    twice.push(`bao cao trung phan: co-phien.json cung ${parts.join(", ")}`);
  const dbParts = DB_PARTS.filter((n) => byName.has(n));
  if (byName.has("bai-db.json") && dbParts.length > 0)
    twice.push(`bao cao trung phan: bai-db.json cung ${dbParts.join(", ")}`);
  return { byName, twice };
}

function main(folder: string, list?: string[]): number {
  const root = process.cwd();
  const { byName, twice } = findReports(folder);
  if (twice.length > 0) {
    for (const line of twice) console.log(line);
    return 1;
  }
  const signedInFiles = [...byName.keys()].filter((n) => SIGNED_IN_REPORT.test(n)).sort();
  const need = [
    ...(byName.has("khong-phien.json") ? [] : ["khong-phien.json"]),
    ...(signedInFiles.length > 0 ? [] : ["co-phien.json"]),
  ];
  const dbParts = DB_PARTS.filter((n) => byName.has(n));
  // Signed-in reports in parts come from CI's parts, and those run the database tests too: all four reports or none is
  // no longer a choice there. A whole signed-in report may still stand without database tests.
  const inParts = signedInFiles.some((f) => f !== "co-phien.json");
  const wantParts = dbParts.length > 0 || (inParts && !byName.has("bai-db.json"));
  const lostParts = wantParts ? DB_PARTS.filter((n) => !byName.has(n)) : [];
  if (need.length > 0 || lostParts.length > 0) {
    for (const f of need) console.log(`thieu bao cao: ${join(folder, f)}`);
    for (const f of lostParts) console.log(`thieu bao cao: ${f}`);
    return 1;
  }
  const read = <T>(f: string) => JSON.parse(readFileSync(byName.get(f)!, "utf8")) as T;
  // The parts of one run read as one report: their files, each with the tests of its part.
  const signedIn: PwReport = {
    suites: signedInFiles.flatMap((f) => read<PwReport>(f).suites),
  };
  if (signedInFiles.length > 1)
    console.log(`co-phien: ${signedInFiles.length} phan (${signedInFiles.join(", ")})`);
  const c = handOver(read<PwReport>("khong-phien.json"), signedIn);
  let red = false;

  // Passed tests per file, from the reports — a name in a log does not prove a file ran.
  const perSpec = new Map<string, number>();
  for (const r of rows(signedIn)) {
    const f = specPath(r.file);
    perSpec.set(f, (perSpec.get(f) ?? 0) + (r.outcome === "passed" ? 1 : 0));
  }
  const perDb = new Map<string, number>();
  const dbReports = byName.has("bai-db.json") ? ["bai-db.json"] : dbParts;
  for (const name of dbReports) {
    const report = read<VitestReport>(name);
    for (const t of report.testResults) {
      const f = relative(root, t.name);
      if (perDb.has(f)) {
        console.log(`bao cao trung phan: ${f} o hai phan`);
        red = true;
      }
      perDb.set(f, t.assertionResults.filter((a) => a.status === "passed").length);
    }
    const minutes = reportMinutes(report);
    if (DB_PARTS.includes(name) && minutes > PART_WARN_MINUTES) {
      const part = basename(name, ".json");
      const shown = (Math.ceil(minutes * 10) / 10).toFixed(1);
      console.log(
        `::warning::${part} dai ${shown} phut, qua moc ${PART_WARN_MINUTES}: can nhac chia lai`,
      );
    }
  }
  if (dbReports.length === 0) {
    console.log("bai-db: khong co bao cao (buoc khong chay)");
  }
  const groups: [string, RegExp, Map<string, number>][] = [
    ["tests/e2e-db", /\.spec\.ts$/, perSpec],
  ];
  if (dbReports.length > 0) groups.unshift(["tests/db", /\.db\.test\.ts$/, perDb]);
  for (const [dir, re, m] of groups) {
    // The database tests are run from the sub-folders too (vitest.db.config.ts, ci-db.sh).
    const files = testFiles(root, dir, re, list, dir === "tests/db");
    for (const f of files) console.log(`tep: ${f} dat ${m.get(f) ?? 0}`);
    for (const f of filesWithoutPass(files, m)) {
      console.log(`tep khong co bai dat: ${f}`);
      red = true;
    }
  }

  // The photo files run a second time at 1440: that report is left out here.
  const ownRuns: PwReport = {
    suites: signedInFiles
      .filter((f) => f !== PHOTO_REPORT)
      .flatMap((f) => read<PwReport>(f).suites),
  };
  const specs = testFiles(root, "tests/e2e-db", /\.spec\.ts$/, list);
  for (const line of lostAtSize(specs, ownRuns)) {
    console.log(line);
    red = true;
  }

  for (const line of [...c.roi, ...c.doNham]) console.log(line);
  if (c.giao === 0) {
    console.log("giao: 0 — luot khong phien khong giao bai nao");
    return 1;
  }
  console.log(
    `giao: ${c.giao} · nhan: ${c.nhan} · roi: ${c.roi.length} · do nham: ${c.doNham.length}`,
  );
  return red || c.roi.length > 0 || c.doNham.length > 0 ? 1 : 0;
}

if (process.argv[1] && /dem-giao-nhan\.ts$/.test(process.argv[1])) {
  const [folder, flag, listFile, ...rest] = process.argv.slice(2);
  if (!folder || (flag !== undefined && (flag !== "--tep-bai" || !listFile)) || rest.length > 0) {
    console.error(
      "cach dung: node tests/e2e-db/dem-giao-nhan.ts <thu muc bao cao> [--tep-bai <danh sach tep>]",
    );
    process.exit(2);
  }
  const list = listFile
    ? readFileSync(listFile, "utf8")
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l !== "")
    : undefined;
  // Not process.exit: it drops the lines a full pipe has not taken yet, so a slow reader loses the end of the count.
  process.exitCode = main(folder, list);
}
