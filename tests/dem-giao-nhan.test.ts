// Row 1s (_acceptance/ci-co-postgres, AC-4, E4): the hand-over count on the two JSON reports of a real `make ci-db`
// run (tests/fixtures/ci-db — copied from the run with fields the count does not read left out, never written by
// hand). Break copies are edits of those very reports, each pinned to its line.
//
// The command checks every test file against a list of files. On CI that list is the files on disk; here it is the
// files the stored reports came from (`--tep-bai`), so a row that adds a test file does not have to regenerate the
// stored reports to keep this suite green. The last test pins the default to the files on disk.
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { GIAO as RUNNER_GIAO } from "../tools/e2e_templates/runner";
import { lostAtSize, GIAO, handOver, type PwReport, rows } from "./e2e-db/dem-giao-nhan";
import { testFiles } from "./e2e-db/dem-giao-nhan";
import { readLate } from "./support/read-late";
import { tempDir } from "./support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FIX = join(ROOT, "tests/fixtures/ci-db");
const load = (name: string) =>
  JSON.parse(readFileSync(join(FIX, `${name}.json`), "utf8")) as PwReport;
const COUNT = join(ROOT, "tests/e2e-db/dem-giao-nhan.ts");
const E2E_DB = "tests/e2e-db";

/** The test files the stored signed-in report came from: its top suites are files, named relative to tests/e2e-db. */
const reportFiles = (report: PwReport) =>
  report.suites
    .map((s) => s.file ?? s.title)
    .filter((f) => f.endsWith(".spec.ts"))
    .map((f) => `${E2E_DB}/${f}`);

/**
 * Runs the command on two reports. `files` is the list given with `--tep-bai`; `null` runs it without, on the files
 * on disk (the CI form).
 */
function runCount(out: PwReport, inn: PwReport, files: string[] | null) {
  const dir = tempDir("dem-giao-nhan-");
  try {
    writeFileSync(join(dir, "khong-phien.json"), JSON.stringify(out));
    writeFileSync(join(dir, "co-phien.json"), JSON.stringify(inn));
    const args = [COUNT, dir];
    if (files !== null) {
      writeFileSync(join(dir, "tep-bai.txt"), files.join("\n") + "\n");
      args.push("--tep-bai", join(dir, "tep-bai.txt"));
    }
    return spawnSync(process.execPath, args, { cwd: ROOT, encoding: "utf8" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Counted here independently of the count: tests the signed-out run skipped with the hand-over reason. */
function handedIndependently(report: PwReport): number {
  let n = 0;
  const walk = (s: PwReport["suites"][number]) => {
    for (const spec of s.specs ?? [])
      for (const t of spec.tests) {
        const notes = [
          ...(t.annotations ?? []),
          ...(t.results ?? []).flatMap((r) => r.annotations ?? []),
        ];
        if (
          t.status === "skipped" &&
          notes.some((a) => a.type === "skip" && a.description === GIAO)
        )
          n++;
      }
    for (const c of s.suites ?? []) walk(c);
  };
  report.suites.forEach(walk);
  return n;
}

/** Visit every test of a report with its title path; the callback may change it in place. */
function eachTest(
  report: PwReport,
  fn: (
    path: string[],
    t: PwReport["suites"][number]["specs"] extends (infer S)[] | undefined
      ? S extends { tests: (infer T)[] }
        ? T
        : never
      : never,
  ) => void,
): void {
  const walk = (s: PwReport["suites"][number], path: string[]) => {
    for (const spec of s.specs ?? []) for (const t of spec.tests) fn([...path, spec.title], t);
    for (const c of s.suites ?? []) walk(c, [...path, c.title]);
  };
  for (const top of report.suites) walk(top, []);
}

describe("phep dem giao nhan tren bao cao that (AC-4)", () => {
  const out = load("khong-phien");
  const inn = load("co-phien");

  it("ly do giao trung voi bo kiem chung", () => {
    expect(GIAO).toBe(RUNNER_GIAO);
  });

  it("doi chung duong: giao N · nhan N · roi 0 · do nham 0, N = so bai skip ly do giao dem doc lap", () => {
    const n = handedIndependently(out);
    expect(n).toBeGreaterThan(0);
    const c = handOver(out, inn);
    expect(c).toEqual({ giao: n, nhan: n, roi: [], doNham: [] });
  });

  it("pha 1: bo mot bai nhan khoi luot co phien → 'roi: <kho> <duong ten>'", () => {
    const handed = rows(out).find((r) => r.outcome === "skipped" && r.skipReasons.includes(GIAO))!;
    const want = `${handed.project.replace(/^co-phien-/, "")} ${handed.path.join(" › ")}`;
    const broken = structuredClone(inn);
    let removed = 0;
    const strip = (s: PwReport["suites"][number], path: string[]) => {
      for (const spec of s.specs ?? []) {
        const full = [...path, spec.title].join(" › ");
        const before = spec.tests.length;
        spec.tests = spec.tests.filter(
          (t) =>
            !(full === handed.path.join(" › ") && t.projectName === `co-phien-${handed.project}`),
        );
        removed += before - spec.tests.length;
      }
      for (const c of s.suites ?? []) strip(c, [...path, c.title]);
    };
    for (const top of broken.suites) strip(top, []);
    expect(removed).toBe(1);
    expect(handOver(out, broken).roi).toEqual([`roi: ${want}`]);
  });

  it("pha 2: doi bai nhan ay thanh bi bo qua → 'roi: <kho> <duong ten>'", () => {
    const handed = rows(out).find((r) => r.outcome === "skipped" && r.skipReasons.includes(GIAO))!;
    const broken = structuredClone(inn);
    let changed = 0;
    eachTest(broken, (path, t) => {
      if (
        path.join(" › ") === handed.path.join(" › ") &&
        t.projectName === `co-phien-${handed.project}`
      ) {
        t.status = "skipped";
        for (const r of t.results ?? []) r.status = "skipped";
        changed++;
      }
    });
    expect(changed).toBe(1);
    expect(handOver(out, broken).roi).toEqual([
      `roi: ${handed.project} ${handed.path.join(" › ")}`,
    ]);
  });

  it("pha 3: mot bai cua man da giao bao dat o luot khong phien → 'do nham trang dang nhap: …'", () => {
    const handed = rows(out).find((r) => r.outcome === "skipped" && r.skipReasons.includes(GIAO))!;
    const broken = structuredClone(out);
    eachTest(broken, (path, t) => {
      if (path.join(" › ") === handed.path.join(" › ") && t.projectName === handed.project) {
        t.status = "expected";
        t.annotations = [];
        t.results = [{ status: "passed", annotations: [] }];
      }
    });
    const c = handOver(broken, inn);
    expect(c.doNham).toEqual([
      `do nham trang dang nhap: ${handed.project} ${handed.path.join(" › ")}`,
    ]);
    expect(c.giao).toBe(handedIndependently(out) - 1);
  });

  it("pha 4: luot khong phien khong giao bai nao → giao 0, va lenh in dong ghim, ma 1", () => {
    const broken = structuredClone(out);
    eachTest(broken, (_p, t) => {
      t.annotations = (t.annotations ?? []).filter((a) => a.description !== GIAO);
      for (const r of t.results ?? [])
        r.annotations = (r.annotations ?? []).filter((a) => a.description !== GIAO);
    });
    expect(handOver(broken, inn).giao).toBe(0);
    const r = runCount(broken, inn, reportFiles(inn));
    expect(r.stdout).toMatch(/^giao: 0 — luot khong phien khong giao bai nao$/m);
    expect(r.status).toBe(1);
  });

  it("pha 5: moi bai cua mot tep spec bi bo qua → 'tep khong co bai dat: <tep>', ma 1", () => {
    const broken = structuredClone(inn);
    const top = broken.suites.find((s) => s.title === "goc-nhin.spec.ts")!;
    const skipAll = (s: PwReport["suites"][number]) => {
      for (const spec of s.specs ?? [])
        for (const t of spec.tests) {
          t.status = "skipped";
          for (const r of t.results ?? []) r.status = "skipped";
        }
      for (const c of s.suites ?? []) skipAll(c);
    };
    skipAll(top);
    const r = runCount(out, broken, reportFiles(inn));
    expect(r.stdout.match(/^tep khong co bai dat: .*$/gm)).toEqual([
      "tep khong co bai dat: tests/e2e-db/goc-nhin.spec.ts",
    ]);
    expect(r.stdout).toMatch(/^giao: \d+ · nhan: \d+ · roi: 0 · do nham: 0$/m);
    expect(r.status).toBe(1);
  });

  it("pha 6: mot tep bai trong danh sach ma bao cao khong co bai dat nao → 'tep khong co bai dat: <tep>', ma 1", () => {
    const missing = `${E2E_DB}/khong-co-trong-bao-cao.spec.ts`;
    expect(reportFiles(inn)).not.toContain(missing);
    const r = runCount(out, inn, [...reportFiles(inn), missing]);
    expect(r.stdout).toMatch(/^tep: tests\/e2e-db\/khong-co-trong-bao-cao\.spec\.ts dat 0$/m);
    expect(r.stdout.match(/^tep khong co bai dat: .*$/gm)).toEqual([
      `tep khong co bai dat: ${missing}`,
    ]);
    const n = handedIndependently(out);
    expect(r.stdout).toMatch(new RegExp(`^giao: ${n} · nhan: ${n} · roi: 0 · do nham: 0$`, "m"));
    expect(r.status).toBe(1);
  });

  it("doi chung: lenh tren hai bao cao lanh, voi danh sach tep cua chinh bao cao, in dong tong va ma 0", () => {
    const files = reportFiles(inn);
    expect(files).toContain(`${E2E_DB}/goc-nhin.spec.ts`);
    const r = runCount(out, inn, files);
    const n = handedIndependently(out);
    expect(r.stdout.match(/^tep: .*$/gm)?.map((l) => l.replace(/ dat \d+$/, ""))).toEqual(
      [...files].sort().map((f) => `tep: ${f}`),
    );
    expect(r.stdout).not.toMatch(/^tep khong co bai dat:/m);
    expect(r.stdout).toMatch(new RegExp(`^giao: ${n} · nhan: ${n} · roi: 0 · do nham: 0$`, "m"));
    expect(r.status).toBe(0);
  });

  it("mac dinh (CI, make ci-db): khong co --tep-bai thi lenh xet dung cac tep bai dang co trong kho", () => {
    const onDisk = readdirSync(join(ROOT, E2E_DB))
      .filter((f) => f.endsWith(".spec.ts"))
      .map((f) => `tep: ${E2E_DB}/${f}`)
      .sort();
    expect(onDisk.length).toBeGreaterThan(0);
    const r = runCount(out, inn, null);
    expect(r.stdout.match(/^tep: .*$/gm)?.map((l) => l.replace(/ dat \d+$/, ""))).toEqual(onDisk);
  });

  describe("a slow reader gets every line", () => {
    const READ_AFTER_MS = 3_000;
    /** Far more than a pipe holds, on Linux and on macOS. */
    const MANY = Array.from({ length: 2_000 }, (_, i) => `${E2E_DB}/khong-co-${i}.spec.ts`);

    async function countReadLate(count: string, readAfterMs?: number) {
      const dir = tempDir("dem-doc-cham-");
      try {
        writeFileSync(join(dir, "khong-phien.json"), JSON.stringify(out));
        writeFileSync(join(dir, "co-phien.json"), JSON.stringify(inn));
        writeFileSync(join(dir, "tep-bai.txt"), MANY.join("\n") + "\n");
        const args = [count, dir, "--tep-bai", join(dir, "tep-bai.txt")];
        const { status, text } = await readLate(args, ROOT, readAfterMs);
        return { files: text.match(/^tep: .* dat \d+$/gm)?.length ?? 0, text, status };
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }

    it("the command: every file line, the total line and its exit code", async () => {
      const r = await countReadLate(COUNT, READ_AFTER_MS);
      expect(r.files).toBe(MANY.length);
      expect(r.text).toMatch(/^giao: \d+ · nhan: \d+ · roi: \d+ · do nham: \d+$/m);
      expect(r.status).toBe(1);
    }, 30_000);

    it("break: ended with process.exit, the same command loses the total line", async () => {
      const dir = tempDir("dem-pha-");
      try {
        const source = readFileSync(COUNT, "utf8");
        const broken = source.replace(
          "process.exitCode = main(folder, list);",
          "process.exit(main(folder, list));",
        );
        expect(broken).not.toBe(source);
        writeFileSync(join(dir, "dem-giao-nhan.ts"), broken);
        const r = await countReadLate(join(dir, "dem-giao-nhan.ts"));
        expect(r.files).toBeGreaterThan(0);
        expect(r.text).not.toMatch(/^giao: /m);
        // The code was right all along: only the text was cut.
        expect(r.status).toBe(1);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }, 30_000);
  });

  it("lenh tu choi --tep-bai thieu duong dan hay doi so la: ma 2", () => {
    for (const extra of [["--tep-bai"], ["--khac", "x"]]) {
      const r = spawnSync(process.execPath, [COUNT, FIX, ...extra], {
        cwd: ROOT,
        encoding: "utf8",
      });
      expect(r.status).toBe(2);
    }
  });
});

// Row 1w (_acceptance/bo-thu-dang-nhap-duoi-tran, AC-5, E5): CI runs the signed-in suite in eleven parts (one
// screen size, one half of the files; at 1440 one fifth) and downloads each part's report into a folder of its own. The stored report of a whole
// run, split with the very selection db/scripts/ci-db.sh builds (`--lua-chon <size> <half>`), must count the same as
// the one file.
describe("doc nhieu bao cao (1W-5) (ML-4) (ML-5)", () => {
  const SIZES = ["360", "414", "1024", "1440"];
  const out = load("khong-phien");
  const inn = load("co-phien");
  const files = reportFiles(inn);

  /** The selection of one part as ci-db.sh prints it: its files (names under tests/e2e-db) and its projects. */
  function selection(size: string, half: string) {
    const r = spawnSync("bash", ["db/scripts/ci-db.sh", "--lua-chon", size, half], {
      cwd: ROOT,
      encoding: "utf8",
    });
    expect(r.status).toBe(0);
    const args = r.stdout.trim().split("\n");
    return {
      files: new Set(
        args.filter((a) => a.endsWith(".spec.ts")).map((a) => a.replace(`${E2E_DB}/`, "")),
      ),
      projects: new Set(args.filter((a) => a.startsWith("--project=")).map((a) => a.slice(10))),
    };
  }

  /** One part of the stored report: its files, and in them only its projects' tests. */
  function part(size: string, half: string, sel = selection(size, half)): PwReport {
    const keep = (s: PwReport["suites"][number]): PwReport["suites"][number] => ({
      ...s,
      specs: (s.specs ?? []).map((spec) => ({
        ...spec,
        tests: spec.tests.filter((t) => sel.projects.has(t.projectName)),
      })),
      suites: (s.suites ?? []).map(keep),
    });
    return { suites: inn.suites.filter((s) => sel.files.has(s.file ?? s.title)).map(keep) };
  }

  /** Runs the count on a folder laid out as CI downloads it: one sub-folder per artifact. */
  function countFolder(reports: Record<string, PwReport>, count = COUNT) {
    const dir = tempDir("dem-phan-");
    for (const [path, report] of Object.entries(reports)) {
      mkdirSync(join(dir, dirname(path)), { recursive: true });
      writeFileSync(join(dir, path), JSON.stringify(report));
    }
    writeFileSync(join(dir, "tep-bai.txt"), files.join("\n") + "\n");
    return spawnSync(process.execPath, [count, dir, "--tep-bai", join(dir, "tep-bai.txt")], {
      cwd: ROOT,
      encoding: "utf8",
    });
  }

  const parts = () => {
    const all: Record<string, PwReport> = { "e2e-db-khong-phien/khong-phien.json": out };
    // Parts come with the four database reports; these name no file, and the lists of this block hold none.
    for (const n of [1, 2, 3, 4])
      all[`e2e-db-bai-db-${n}/bai-db-${n}.json`] = {
        startTime: 0,
        testResults: [],
      } as unknown as PwReport;
    for (const size of SIZES) {
      const of = size === "1440" ? 5 : 2;
      for (let n = 1; n <= of; n++)
        all[`e2e-db-co-phien-${size}-${n}/co-phien-${size}-${n}.json`] = part(size, `${n}/${of}`);
    }
    return all;
  };
  const counted = (text: string) =>
    text.split("\n").filter((l) => /^(giao: |tep: |roi: |do nham|tep khong co bai dat)/.test(l));

  it("every signed-in spec file of the stored report is in exactly one half", () => {
    const halves = ["1/2", "2/2"].map((h) => selection("360", h).files);
    for (const f of inn.suites.map((s) => s.file ?? s.title).filter((f) => f.endsWith(".spec.ts")))
      expect([halves[0]!.has(f), halves[1]!.has(f)].filter(Boolean), f).toHaveLength(1);
  });

  it("eleven part reports count the same as the one file", () => {
    const one = countFolder({ "khong-phien.json": out, "co-phien.json": inn });
    const eleven = countFolder(parts());
    expect(one.status).toBe(0);
    expect(eleven.status).toBe(0);
    expect(eleven.stdout).toContain("co-phien: 11 phan");
    expect(counted(eleven.stdout)).toEqual(counted(one.stdout));
    expect(counted(eleven.stdout).some((l) => /^giao: [1-9]/.test(l))).toBe(true);
  });

  it("break: without the two parts of 414 the count is red with 'roi: 414'", () => {
    const all = parts();
    for (const k of Object.keys(all)) if (k.includes("co-phien-414-")) delete all[k];
    const r = countFolder(all);
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/^roi: 414 /m);
  });

  it("break: parts of the browser tests without any of the four database reports are red, naming all four (ML-4)", () => {
    const all = parts();
    for (const k of Object.keys(all)) if (k.includes("bai-db-")) delete all[k];
    const r = countFolder(all);
    expect(r.status).toBe(1);
    expect(r.stdout.match(/^thieu bao cao: .*$/gm)).toEqual(
      [1, 2, 3, 4].map((n) => `thieu bao cao: bai-db-${n}.json`),
    );
  });

  /** The reports with one spec file taken out of the parts of 1440 alone, and the file. */
  const lostAt1440 = () => {
    const all = parts();
    const at = Object.keys(all).find(
      (k) => /co-phien-1440-\d\.json$/.test(k) && all[k]!.suites.length > 0,
    )!;
    const gone = all[at]!.suites.find((s) => (s.file ?? s.title).endsWith(".spec.ts"))!;
    all[at] = { suites: all[at]!.suites.filter((s) => s !== gone) };
    return { all, gone, file: `${E2E_DB}/${gone.file ?? gone.title}` };
  };
  /** "" when a file lost at 1440 alone turns the count red and is named, else the pinned message. */
  const lostProblem = (r: { status: number | null; stdout: string }, file: string) =>
    r.status === 1 && r.stdout.split("\n").includes(`tep vang o kho 1440: ${file}`)
      ? ""
      : "ML-5 HONG: a file lost at one size is green";

  it("a file lost at 1440 alone is red, naming the file and the size", () => {
    const { all, file } = lostAt1440();
    expect(lostProblem(countFolder(all), file)).toBe("");
  });

  it("the extra run of the photo files does not stand in for the parts of 1440", () => {
    const { all, gone, file } = lostAt1440();
    all["e2e-db-co-phien-360-2/co-phien-1440-9.json"] = { suites: [gone] };
    expect(lostProblem(countFolder(all), file)).toBe("");
  });

  it("the photo report beside every part changes nothing", () => {
    const all = parts();
    const some = all["e2e-db-co-phien-1440-1/co-phien-1440-1.json"]!.suites.slice(0, 1);
    all["e2e-db-co-phien-360-2/co-phien-1440-9.json"] = { suites: some };
    expect(countFolder(all).status).toBe(0);
  });

  it("a file that skips every test at one size is not lost there", () => {
    const report = (outcome: string): PwReport => ({
      suites: [
        {
          title: "a.spec.ts",
          file: "a.spec.ts",
          specs: SIZES.map((size) => ({
            title: "t",
            tests: [
              { projectName: size, status: size === "360" ? outcome : "expected", results: [] },
            ],
          })),
        },
      ],
    });
    expect(lostAtSize([`${E2E_DB}/a.spec.ts`], report("skipped"))).toEqual([]);
  });

  it.each([
    ...["360", "414", "1024"].flatMap((size) => ["1", "2"].map((n) => [size, n])),
    ...["1", "2", "3", "4", "5"].map((n) => ["1440", n]),
  ])(
    "break: without the report of size %s, part %s, the count is red and names the size",
    (size, n) => {
      const all = parts();
      // The stored report has few files, and ci-db.sh deals out those of today: one part could be empty. Here its own
      // files are dealt out, so that every part has one to lose.
      const own = inn.suites.map((s) => s.file ?? s.title).filter((f) => f.endsWith(".spec.ts"));
      const of = size === "1440" ? 5 : 2;
      const { projects } = selection(size!, `1/${of}`);
      const key = (i: number) => `e2e-db-co-phien-${size}-${i}/co-phien-${size}-${i}.json`;
      for (let i = 1; i <= of; i++) {
        const files = new Set(own.filter((_, at) => (at % of) + 1 === i));
        all[key(i)] = part(size!, `${i}/${of}`, { files, projects });
        expect(all[key(i)]!.suites.length).toBeGreaterThan(0);
      }
      expect(countFolder(all).stdout).not.toContain("tep vang o kho");
      delete all[key(Number(n))];
      const r = countFolder(all);
      expect(r.status).toBe(1);
      expect(r.stdout).toMatch(new RegExp(`^tep vang o kho ${size}: `, "m"));
    },
  );

  it("break: a copy that does not look at each size is caught", () => {
    const src = readFileSync(COUNT, "utf8");
    const copy = src.replace("of lostAtSize(specs, ownRuns)", "of [] as string[]");
    expect(copy).not.toBe(src);
    const file = join(tempDir("dem-khong-kho-"), "dem-giao-nhan.ts");
    writeFileSync(file, copy);
    // Only a file whose passed tests elsewhere hide the loss shows the hole: one that no hand-over waits for.
    const { all, file: gone } = lostAt1440();
    expect(lostProblem(countFolder(all, file), gone)).toBe(
      "ML-5 HONG: a file lost at one size is green",
    );
  });

  it("break: one part's report in two folders is red with 'bao cao trung phan:'", () => {
    const all = parts();
    all["e2e-db-co-phien-360-1-again/co-phien-360-1.json"] =
      all["e2e-db-co-phien-360-1/co-phien-360-1.json"]!;
    const r = countFolder(all);
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/^bao cao trung phan: co-phien-360-1\.json /m);
  });

  it("break: the whole report next to part reports is red with 'bao cao trung phan:'", () => {
    const r = countFolder({ ...parts(), "co-phien.json": inn });
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/^bao cao trung phan: co-phien\.json cung /m);
  });
});

// Row ci-bai-db-ba-luong (_acceptance/ci-bai-db-ba-luong): the database tests come as four reports, one per part (two until row
// ci-e2e-db-muoi-lam-phan). The
// stored report is a green CI run of main (76 files, 1174 tests; fields the count does not read left out), split here by
// the turns ci-db.sh deals the files out in. Every call names its files with --tep-bai: a test file main
// gains later is not in the stored reports.
interface DbReport {
  startTime: number;
  testResults: {
    name: string;
    startTime: number;
    endTime: number;
    assertionResults: { ancestorTitles: string[]; title: string; status: string }[];
  }[];
}
const DB_STORED = join(ROOT, "_acceptance/ci-bai-db-ba-luong/do/bai-db-main.json");
const loadDb = () => JSON.parse(readFileSync(DB_STORED, "utf8")) as DbReport;

/** The files of the stored report that part `n` gets, sorted by name and dealt out in turn as ci-db.sh does. */
const dbPart = (whole: DbReport, n: 1 | 2 | 3 | 4): DbReport => ({
  ...whole,
  testResults: [...whole.testResults]
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .filter((_, i) => (i % 4) + 1 === n),
});

/** Runs the count on a folder of reports laid out as CI downloads them, with the stored reports' own files. */
function countDb(db: Record<string, DbReport>, count = COUNT, more: string[] = []) {
  const dir = tempDir("dem-hai-nua-");
  const inn = load("co-phien");
  const put = (path: string, report: unknown) => {
    mkdirSync(join(dir, dirname(path)), { recursive: true });
    writeFileSync(join(dir, path), JSON.stringify(report));
  };
  put("e2e-db-khong-phien/khong-phien.json", load("khong-phien"));
  put("co-phien/co-phien.json", inn);
  for (const [path, report] of Object.entries(db)) put(path, report);
  const files = [...reportFiles(inn), ...loadDb().testResults.map((t) => t.name), ...more];
  writeFileSync(join(dir, "tep-bai.txt"), files.join("\n") + "\n");
  return spawnSync(process.execPath, [count, dir, "--tep-bai", join(dir, "tep-bai.txt")], {
    cwd: ROOT,
    encoding: "utf8",
  });
}
const ONE = "e2e-db-bai-db-1/bai-db-1.json";
const TWO = "e2e-db-cach-ly-bai-db/bai-db-2.json";
const THREE = "e2e-db-bai-db-3/bai-db-3.json";
const LAST = "e2e-db-bai-db-4/bai-db-4.json";
const dbParts = () => ({
  [ONE]: dbPart(loadDb(), 1),
  [TWO]: dbPart(loadDb(), 2),
  [THREE]: dbPart(loadDb(), 3),
  [LAST]: dbPart(loadDb(), 4),
});
const fileLines = (text: string) => text.split("\n").filter((l) => l.startsWith("tep: tests/db/"));

describe("bon phan bai co so du lieu doc nhu mot (HP-4) (ML-4)", () => {
  it("four parts count the same files, with the same passed tests, as the whole report", () => {
    const whole = countDb({ "e2e-db-cach-ly-bai-db/bai-db.json": loadDb() });
    const two = countDb(dbParts());
    expect(whole.status).toBe(0);
    expect(two.status).toBe(0);
    expect(fileLines(whole.stdout)).toHaveLength(76);
    expect(fileLines(two.stdout)).toEqual(fileLines(whole.stdout));
    expect(two.stdout).not.toContain("bai-db: khong co bao cao");
  });

  it.each([
    [ONE, "bai-db-1.json"],
    [TWO, "bai-db-2.json"],
    [THREE, "bai-db-3.json"],
    [LAST, "bai-db-4.json"],
  ])("break: without %s the count is red and names the missing part", (gone, name) => {
    const reports: Record<string, DbReport> = dbParts();
    delete reports[gone];
    const r = countDb(reports);
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(new RegExp(`^thieu bao cao: ${name.replace(".", "\\.")}$`, "m"));
  });

  it.each([1, 2, 3, 4] as const)(
    "break: part %s in two folders is red with 'bao cao trung phan:'",
    (n) => {
      const r = countDb({ ...dbParts(), [`again/bai-db-${n}.json`]: dbPart(loadDb(), n) });
      expect(r.status).toBe(1);
      expect(r.stdout).toMatch(new RegExp(`^bao cao trung phan: bai-db-${n}\\.json `, "m"));
    },
  );

  it("break: the whole report next to a half is red with 'bao cao trung phan:'", () => {
    const r = countDb({ ...dbParts(), "cu/bai-db.json": loadDb() });
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(
      /^bao cao trung phan: bai-db\.json cung bai-db-1\.json, bai-db-2\.json, bai-db-3\.json, bai-db-4\.json$/m,
    );
  });

  it("break: a file two parts ran is red, naming the file", () => {
    const reports = dbParts();
    const again = reports[ONE]!.testResults[0]!;
    reports[TWO] = { ...reports[TWO]!, testResults: [...reports[TWO]!.testResults, again] };
    const r = countDb(reports);
    expect(r.status).toBe(1);
    expect(r.stdout).toContain(`bao cao trung phan: ${again.name} o hai phan`);
  });

  it("break: a file no part ran is red, naming the file", () => {
    const reports = dbParts();
    const [gone, ...rest] = reports[TWO]!.testResults;
    reports[TWO] = { ...reports[TWO]!, testResults: rest };
    const r = countDb(reports);
    expect(r.status).toBe(1);
    expect(r.stdout).toContain(`tep khong co bai dat: ${gone!.name}`);
  });
});

describe("tep bai o thu muc con cua tests/db (HP-4)", () => {
  // ci-db.sh and vitest.db.config.ts take sub-folders of tests/db; the count names a file there that ran in no half.
  const NEW = "tests/db/nhom/moi.db.test.ts";

  it("a file of a sub-folder that no part ran is red, naming the file", () => {
    const r = countDb(dbParts(), COUNT, [NEW]);
    expect(r.status).toBe(1);
    expect(r.stdout).toContain(`tep khong co bai dat: ${NEW}`);
  });

  it("the files on disk are read with the sub-folders", () => {
    const root = tempDir("dem-thu-muc-con-");
    mkdirSync(join(root, dirname(NEW)), { recursive: true });
    writeFileSync(join(root, NEW), "");
    writeFileSync(join(root, "tests/db/cu.db.test.ts"), "");
    const found = testFiles(root, "tests/db", /\.db\.test\.ts$/, undefined, true);
    expect(found).toEqual(["tests/db/cu.db.test.ts", NEW]);
  });
});

describe("mot nua qua dai thi canh bao, khong do (HP-7) (ML-4)", () => {
  /** The two halves, the given one ending `minutes` after it started. */
  const lasting = (path: string, minutes: number) => {
    const reports: Record<string, DbReport> = dbParts();
    const r = reports[path]!;
    const end = r.startTime + minutes * 60_000;
    reports[path] = {
      ...r,
      testResults: r.testResults.map((t, i) => ({
        ...t,
        startTime: r.startTime,
        endTime: i === 3 ? end : r.startTime + 1000,
      })),
    };
    return reports;
  };
  const warnings = (text: string) => text.split("\n").filter((l) => l.startsWith("::warning::"));
  /** "" when a part of 121 minutes gives its one warning and leaves the count green, else the pinned message. */
  const problem = (r: { status: number | null; stdout: string }, half: string) => {
    if (r.status !== 0) return "HP-7 HONG: warning turned red";
    return JSON.stringify(warnings(r.stdout)) ===
      JSON.stringify([`::warning::${half} dai 121.0 phut, qua moc 120: can nhac chia lai`])
      ? ""
      : "HP-7 HONG: no warning";
  };
  /** The count with one edit, in a folder of its own; it imports nothing but node:. */
  const copyOf = (edit: (s: string) => string) => {
    const src = readFileSync(COUNT, "utf8");
    const copy = edit(src);
    expect(copy).not.toBe(src);
    const file = join(tempDir("dem-ban-sao-"), "dem-giao-nhan.ts");
    writeFileSync(file, copy);
    return file;
  };

  it.each([
    [ONE, "bai-db-1"],
    [TWO, "bai-db-2"],
    [THREE, "bai-db-3"],
    [LAST, "bai-db-4"],
  ])(
    "121 minutes in %s: one warning naming the part and the minutes, still green",
    (path, half) => {
      expect(problem(countDb(lasting(path, 121)), half)).toBe("");
    },
  );

  it("120 minutes exactly, and the stored run: no warning", () => {
    expect(warnings(countDb(lasting(ONE, 120)).stdout)).toEqual([]);
    expect(warnings(countDb(dbParts()).stdout)).toEqual([]);
  });

  it("break: a copy without the warning is caught", () => {
    const copy = copyOf((s) => s.replace(/console\.log\((\s*`::warning::)/, "String($1"));
    expect(problem(countDb(lasting(ONE, 121), copy), "bai-db-1")).toBe("HP-7 HONG: no warning");
  });

  it("break: a copy whose warning turns the count red is caught", () => {
    const copy = copyOf((s) => s.replace(/(console\.log\(\s*`::warning::)/, "red = true;\n$1"));
    expect(problem(countDb(lasting(ONE, 121), copy), "bai-db-1")).toBe(
      "HP-7 HONG: warning turned red",
    );
  });
});
