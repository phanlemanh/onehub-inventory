// Row 1w (_acceptance/bo-thu-dang-nhap-duoi-tran, AC-9): `make bai-do RUN=<run|folder>` turns the red tests of one
// split e2e-db run into the commands that run each of them again, and only them. The reports here are not written by
// hand: the repository's own Playwright and Vitest run temporary tests that are always red, with their JSON reporters.
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PW_TEST = join(ROOT, "node_modules/@playwright/test/index.js");

// An ANSI colour code, built at run time (a control character in a literal pattern is a lint error).
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g");

type Ran = { code: number | null; out: string; err: string };
const sh = (cmd: string, args: string[], env: Record<string, string> = {}, cwd = ROOT): Ran => {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", env: { ...process.env, ...env } });
  // CI forces colour: the summary lines carry ANSI codes there.
  const plain = (t: string) => t.replace(ANSI, "");
  return { code: r.status, out: plain(r.stdout), err: plain(r.stderr) };
};

/** Temporary Playwright tests: a red one in a describe, a green one, and a red one declared in a shared module. */
function playwrightWorld(): string {
  const d = tempDir("bai-do-pw-");
  // Its own results folder: these runs start from the repository root, and Playwright empties its output folder when a
  // run starts. Without it they emptied the repository's test-results/, with the traces of browser runs going at the
  // same time (a gate round runs make check beside its browser evals; VP11-2, S4 round 7).
  writeFileSync(
    join(d, "pw.config.ts"),
    `import { defineConfig } from ${JSON.stringify(PW_TEST)};\n` +
      `export default defineConfig({ testDir: ".", outputDir: ${JSON.stringify(join(d, "test-results"))}, projects: [{ name: "co-phien-414" }, { name: "414" }] });\n`,
  );
  writeFileSync(
    join(d, "pha.spec.ts"),
    [
      `import { expect, test } from ${JSON.stringify(PW_TEST)};`,
      'test("xanh", () => expect(1).toBe(1));',
      'test.describe("nhom", () => {',
      '  test("do", () => expect(1).toBe(2));',
      "});",
      "",
    ].join("\n"),
  );
  writeFileSync(
    join(d, "mau.ts"),
    [
      `import { expect, test } from ${JSON.stringify(PW_TEST)};`,
      "export function mau(ten: string): void {",
      '  test.describe(ten, () => test("khung [a] (b)", () => expect(1).toBe(2)));',
      "}",
      "",
    ].join("\n"),
  );
  writeFileSync(
    join(d, "chung.spec.ts"),
    'import { mau } from "./mau";\nmau("man sent");\nmau("man khac");\n',
  );
  return d;
}

/** One Playwright run of the temporary tests, its JSON report written to `out`. */
function playwrightReport(pw: string, out: string, args: string[]): void {
  mkdirSync(dirname(out), { recursive: true });
  const r = sh(
    "npx",
    ["playwright", "test", "-c", join(pw, "pw.config.ts"), "--reporter=json", ...args],
    { PLAYWRIGHT_JSON_OUTPUT_NAME: out },
  );
  expect(r.code, r.err).not.toBeNull();
  expect(readFileSync(out, "utf8")).toContain('"suites"');
}

const PHA_LINE = 4; // line of test("do") in pha.spec.ts

let pw = "";
let vt = "";
let red = ""; // a run's reports: one signed-in part, the signed-out run, the database tests, each with one red test
let green = "";
let shared = "";
// Something kept in the repository's test-results/ (a person's own run, its traces): the runs below leave it.
const BEN_CANH = join(ROOT, "test-results", `luot-e2e-bai-do-${process.pid}`);

beforeAll(() => {
  mkdirSync(BEN_CANH, { recursive: true });
  writeFileSync(join(BEN_CANH, "trace.zip"), "");
  pw = playwrightWorld();
  red = tempDir("bai-do-red-");
  playwrightReport(pw, join(red, "e2e-db-co-phien-414-1/co-phien-414-1.json"), [
    "--project=co-phien-414",
    "pha.spec.ts",
  ]);
  playwrightReport(pw, join(red, "e2e-db-khong-phien/khong-phien.json"), [
    "--project=414",
    "pha.spec.ts",
  ]);
  vt = tempDir("bai-do-vt-");
  writeFileSync(
    join(vt, "bad.test.ts"),
    'describe("nhom", () => {\n  it("do (1)", () => expect(1).toBe(2));\n  it("xanh", () => {});\n});\n',
  );
  mkdirSync(join(red, "e2e-db-cach-ly-bai-db"));
  const v = sh("npx", [
    "vitest",
    "run",
    "--root",
    vt,
    "--globals",
    "--reporter=json",
    `--outputFile.json=${join(red, "e2e-db-cach-ly-bai-db/bai-db.json")}`,
  ]);
  expect(v.code, v.err).toBe(1);
  green = tempDir("bai-do-green-");
  playwrightReport(pw, join(green, "e2e-db-co-phien-360-2/co-phien-360-2.json"), [
    "--project=co-phien-414",
    "pha.spec.ts",
    "--grep",
    "xanh",
  ]);
  shared = tempDir("bai-do-shared-");
  playwrightReport(pw, join(shared, "e2e-db-co-phien-1440-1/co-phien-1440-1.json"), [
    "--project=co-phien-414",
    "chung.spec.ts",
  ]);
}, 180_000);

const vitestFile = (): string =>
  sh("node", ["-e", `process.stdout.write(require("fs").realpathSync(${JSON.stringify(vt)}))`])
    .out + "/bad.test.ts";

/** The three commands the red run must give, one per report. */
const threeCommands = (): string[] => [
  `npx playwright test -c playwright.db.config.ts --project=co-phien-414 tests/e2e-db/pha.spec.ts:${PHA_LINE}`,
  `npx playwright test --project=414 tests/e2e/pha.spec.ts:${PHA_LINE}`,
  `npx vitest run -c vitest.db.config.ts ${vitestFile()} -t '^nhom > do \\(1\\)$'`,
];

/** "" when the printed commands are exactly the three, else the `1W-9 HONG:` line. */
function check(r: Ran): string {
  const got = r.out.trim().split("\n");
  const want = threeCommands();
  if (r.code !== 0) return `1W-9 HONG: exit ${r.code}: ${r.err.trim()}`;
  if (JSON.stringify([...got].sort()) !== JSON.stringify([...want].sort()))
    return `1W-9 HONG: printed ${JSON.stringify(got)}, not ${JSON.stringify(want)}`;
  return "";
}

/** A copy of bai-do.sh in a folder of its own, reading the repository's tools. */
function copyWorld(edit: (s: string) => string): string {
  const d = tempDir("bai-do-copy-");
  mkdirSync(join(d, "db/scripts"), { recursive: true });
  writeFileSync(
    join(d, "db/scripts/bai-do.sh"),
    edit(readFileSync(join(ROOT, "db/scripts/bai-do.sh"), "utf8")),
  );
  copyFileSync(join(ROOT, "db/scripts/ci-db.sh"), join(d, "db/scripts/ci-db.sh"));
  symlinkSync(join(ROOT, "tools"), join(d, "tools"));
  return d;
}

afterAll(() => rmSync(BEN_CANH, { recursive: true, force: true }));

describe("bai-do (1W-9)", () => {
  it("its Playwright runs leave the repository's test-results/ alone (a browser run beside them keeps its traces)", () => {
    expect(existsSync(join(BEN_CANH, "trace.zip"))).toBe(true);
  });

  it("prints exactly one command per red test, with the configuration its report names", () => {
    const r = sh("make", ["-s", "bai-do", `RUN=${red}`, "IN=1"]);
    expect(check(r)).toBe("");
  });

  it("the printed Vitest pattern selects the red test and nothing else", () => {
    const r = sh("npx", ["vitest", "run", "--root", vt, "--globals", "-t", "^nhom > do \\(1\\)$"]);
    expect(r.out + r.err).toMatch(/1 failed \| 1 skipped/);
  });

  it("a test declared in a shared module is named by its test file and its title", () => {
    const r = sh("bash", ["db/scripts/bai-do.sh", shared, "--in"]);
    expect(r.code).toBe(0);
    const lines = r.out.trim().split("\n");
    expect([...lines].sort()).toEqual([
      "npx playwright test -c playwright.db.config.ts --project=co-phien-414 tests/e2e-db/chung.spec.ts --grep '(^| )man khac khung \\[a\\] \\(b\\)( @[^ ]+)*$'",
      "npx playwright test -c playwright.db.config.ts --project=co-phien-414 tests/e2e-db/chung.spec.ts --grep '(^| )man sent khung \\[a\\] \\(b\\)( @[^ ]+)*$'",
    ]);
    // The pattern, given to Playwright, selects one test of the two the shared module declares.
    const grep = lines
      .find((l) => l.includes("man sent"))!
      .split(" --grep ")[1]!
      .slice(1, -1);
    const listed = sh("npx", [
      "playwright",
      "test",
      "-c",
      join(pw, "pw.config.ts"),
      "--list",
      "--project=co-phien-414",
      "chung.spec.ts",
      "--grep",
      grep,
    ]);
    expect(listed.out).toMatch(/Total: 1 test in 1 file/);
    expect(listed.out).toContain("man sent › khung [a] (b)");
  });

  it("a run without red tests prints that, and runs nothing", () => {
    const r = sh("bash", ["db/scripts/bai-do.sh", green], { DB_PORT: "1" });
    expect(r.out.trim()).toBe("bai-do: khong co bai do");
    expect(r.code).toBe(0);
  });

  it("a run id with no artifact to download stops with exit 2", () => {
    const d = tempDir("bai-do-gh-");
    const gh = join(d, "gh");
    writeFileSync(gh, '#!/bin/sh\necho "no valid artifacts found to download" >&2\nexit 1\n');
    chmodSync(gh, 0o755);
    const r = sh("bash", ["db/scripts/bai-do.sh", "47522724112", "--in"], { RERUN_RED_GH: gh });
    expect(r.out.trim()).toBe("bai-do: luot khong co bao cao tai duoc");
    expect(r.code).toBe(2);
  });

  it("a copy that maps the signed-in report to the main configuration is caught", () => {
    const d = copyWorld((s) =>
      s.replace("co-phien*.json) loai=co-phien ;;", "co-phien*.json) loai=khong-phien ;;"),
    );
    const r = sh("bash", [join(d, "db/scripts/bai-do.sh"), red, "--in"], {}, d);
    expect(check(r)).toMatch(/^1W-9 HONG: printed /);
    const same = sh("bash", [
      join(
        copyWorld((s) => s),
        "db/scripts/bai-do.sh",
      ),
      red,
      "--in",
    ]);
    expect(check(same)).toBe("");
  });
});

// Row ci-bai-db-ba-luong (_acceptance/ci-bai-db-ba-luong): the database tests come as four reports (two until
// row ci-e2e-db-muoi-lam-phan). Each is the
// report the repository's Vitest wrote above, its red test renamed after the part.
describe("bai-do doc bon phan bai co so du lieu (HP-4) (ML-4)", () => {
  /** A run folder with one red test in each part, laid out as CI names the parts. */
  function fourParts(): string {
    const d = tempDir("bai-do-hai-nua-");
    const whole = readFileSync(join(red, "e2e-db-cach-ly-bai-db/bai-db.json"), "utf8");
    for (const [n, path] of Object.entries(PATHS)) {
      mkdirSync(join(d, dirname(path)));
      writeFileSync(join(d, path), whole.replaceAll("do (1)", `do (${n})`));
    }
    return d;
  }
  /** The report of a green run: the same test file, its red test not selected. */
  let greenReport = "";
  beforeAll(() => {
    const out = join(tempDir("bai-do-vt-xanh-"), "bai-db.json");
    const v = sh("npx", [
      "vitest",
      "run",
      "--root",
      vt,
      "--globals",
      "-t",
      "^nhom > xanh$",
      "--reporter=json",
      `--outputFile.json=${out}`,
    ]);
    expect(v.code, v.err).toBe(0);
    greenReport = readFileSync(out, "utf8");
    expect(greenReport).toContain('"passed"');
  }, 60_000);

  /** bai-do.sh run for real on `folder`: Postgres is not prepared, and `npx` answers with `code` and runs nothing. */
  function runFor(folder: string, code: number, edit: (s: string) => string = (s) => s): Ran {
    const d = copyWorld(edit);
    writeFileSync(join(d, "db/scripts/ci-db.sh"), "exit 0\n");
    const bin = tempDir("bai-do-npx-");
    writeFileSync(join(bin, "npx"), `#!/bin/sh\nexit ${code}\n`);
    chmodSync(join(bin, "npx"), 0o755);
    return sh(
      "bash",
      [join(d, "db/scripts/bai-do.sh"), folder],
      { PATH: `${bin}:${process.env.PATH ?? ""}` },
      d,
    );
  }
  const lastLine = (r: Ran) => r.out.trim().split("\n").at(-1);
  const PATHS = {
    "1": "e2e-db-bai-db-1/bai-db-1.json",
    "2": "e2e-db-cach-ly-bai-db/bai-db-2.json",
    "3": "e2e-db-bai-db-3/bai-db-3.json",
    "4": "e2e-db-bai-db-4/bai-db-4.json",
  } as const;
  const NUMBERS = ["1", "2", "3", "4"] as const;
  /** The order bai-do reads the reports in: by path, so part 2, in the folder of cach-ly-bai-db, comes last. */
  const BY_PATH = ["1", "3", "4", "2"] as const;
  const wanted = () =>
    BY_PATH.map(
      (n) => `npx vitest run -c vitest.db.config.ts ${vitestFile()} -t '^nhom > do \\(${n}\\)$'`,
    );

  it("prints one Vitest command for the red test of each part", () => {
    const r = sh("bash", ["db/scripts/bai-do.sh", fourParts(), "--in"]);
    expect(r.code).toBe(0);
    expect(r.out.trim().split("\n")).toEqual(wanted());
    expect(r.err).not.toContain("thieu bao cao");
  });

  it("every part there, every red test green when run again: all pass, no part is called missing", () => {
    const r = runFor(fourParts(), 0);
    expect(lastLine(r)).toBe("bai-do: 4/4 lenh dat");
    expect(r.out + r.err).not.toContain("thieu bao cao");
    expect(r.code).toBe(0);
  });

  it("every part green: 'khong co bai do', exit 0, no part is called missing", () => {
    const d = fourParts();
    for (const path of Object.values(PATHS)) writeFileSync(join(d, path), greenReport);
    const r = runFor(d, 0);
    expect(r.out.trim()).toBe("bai-do: khong co bai do");
    expect(r.err).not.toContain("thieu bao cao");
    expect(r.code).toBe(0);
  });

  it.each(NUMBERS)(
    "part %s left no report, the red tests of the others green when run again: not a pass, and the last line says which",
    (n) => {
      const d = fourParts();
      rmSync(join(d, PATHS[n]));
      const r = runFor(d, 0);
      expect(r.out).toContain("bai-do: 3/3 lenh dat");
      expect(lastLine(r)).toBe(`bai-do: chua du: thieu bao cao bai-db-${n}.json`);
      expect(r.code).toBe(2);
    },
  );

  it("part 2 left no report and the red tests are red again: exit 1, and the last line still says which part", () => {
    const d = fourParts();
    rmSync(join(d, PATHS["2"]));
    const r = runFor(d, 1);
    expect(r.out).toContain("bai-do: 0/3 lenh dat");
    expect(lastLine(r)).toBe("bai-do: chua du: thieu bao cao bai-db-2.json");
    expect(r.code).toBe(1);
  });

  it("break: a copy that always calls part 4 missing is caught by a run with every part", () => {
    const blind = (s: string) =>
      s.replace('case "$nua_co" in *"$n"*) ;;', 'case "$nua_co" in *[123]"$n") ;;');
    const src = readFileSync(join(ROOT, "db/scripts/bai-do.sh"), "utf8");
    expect(blind(src)).not.toBe(src);
    const r = runFor(fourParts(), 0, blind);
    expect(r.code).toBe(2);
    expect(r.out + r.err).toContain("thieu bao cao");
  });

  it.each(NUMBERS)(
    "part %s left no report: said, and the red tests of the others still listed",
    (n) => {
      const d = fourParts();
      rmSync(join(d, PATHS[n]));
      const r = sh("bash", ["db/scripts/bai-do.sh", d, "--in"]);
      expect(r.code).toBe(0);
      expect(r.out.trim().split("\n")).toEqual(wanted().filter((_, i) => BY_PATH[i] !== n));
      expect(r.err).toContain(`bai-do: thieu bao cao bai-db-${n}.json`);
    },
  );

  it("one part green, the others without a report: exit 2, never 'khong co bai do'", () => {
    const d = tempDir("bai-do-mot-nua-");
    mkdirSync(join(d, "e2e-db-bai-db-1"));
    writeFileSync(join(d, "e2e-db-bai-db-1/bai-db-1.json"), greenReport);
    const r = sh("bash", ["db/scripts/bai-do.sh", d]);
    expect(r.code).toBe(2);
    expect(r.err).toContain("bai-do: thieu bao cao bai-db-2.json, bai-db-3.json, bai-db-4.json");
    expect(r.out).not.toContain("khong co bai do");
  });

  it("break: a copy that knows only the whole report is caught: it finds no report at all", () => {
    const src = readFileSync(join(ROOT, "db/scripts/bai-do.sh"), "utf8");
    const old = src.replace("bai-db.json | bai-db-[1-4].json)", "bai-db.json)");
    expect(old).not.toBe(src);
    const d = copyWorld(() => old);
    const r = sh("bash", [join(d, "db/scripts/bai-do.sh"), fourParts(), "--in"], {}, d);
    expect(r.code).toBe(2);
    expect(r.out.trim()).toBe("bai-do: luot khong co bao cao tai duoc");
  });
});

// Row ZL-7: a photo test run again without the stand-in's photos is skipped, and a skipped test ends with 0 — «dat» for nothing.
describe("bai-do va bai co anh gia (AG-2)", () => {
  const printed = (spec: string): string[] => {
    const d = copyWorld((s) => s);
    mkdirSync(join(d, "tests/e2e-db"), { recursive: true });
    writeFileSync(join(d, "tests/e2e-db/chung.spec.ts"), spec);
    const r = sh("bash", [join(d, "db/scripts/bai-do.sh"), shared, "--in"], {}, d);
    expect(r.code).toBe(0);
    return r.out.trim().split("\n");
  };
  const WITH = "bash db/scripts/voi-anh-gia.sh npx playwright test -c playwright.db.config.ts ";

  it("a red test of a photo file runs again with photos; any other as before", () => {
    const photo = printed("runWithPictures(SCENES);\n");
    expect(photo).toHaveLength(2);
    expect(photo.every((line) => line.startsWith(WITH))).toBe(true);
    const other = printed("runAll(SCENES);\n");
    expect(other).toEqual(photo.map((line) => line.replace("bash db/scripts/voi-anh-gia.sh ", "")));
  });
});
