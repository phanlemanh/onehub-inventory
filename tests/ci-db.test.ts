// Row 1s (_acceptance/ci-co-postgres, AC-3, E3): the real db/scripts/ci-db.sh, run in a scratch folder where psql,
// npx, the isolation runner and the count are fakes that fail on demand. The matrix of red steps is written before the
// code (evals.yaml).
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { tempDir } from "./support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const STEPS = ["chuan-bi", "cach-ly", "bai-db", "co-phien", "khong-phien", "dem"];
const ENV_OF: Record<string, string> = {
  "chuan-bi": "FAIL_CHUAN_BI",
  "cach-ly": "FAIL_CACH_LY",
  "bai-db": "FAIL_BAI_DB",
  "co-phien": "FAIL_CO_PHIEN",
  "khong-phien": "FAIL_KHONG_PHIEN",
  dem: "FAIL_DEM",
};

let dir: string;

function exe(path: string, body: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `#!/usr/bin/env bash\n${body}\n`);
  chmodSync(path, 0o755);
}

/** A copy of the repository's shape with the real ci-db.sh and fakes around it. */
function world(realCount = false): string {
  const d = tempDir("ci-db-");
  mkdirSync(join(d, "db/scripts"), { recursive: true });
  copyFileSync(join(ROOT, "db/scripts/ci-db.sh"), join(d, "db/scripts/ci-db.sh"));
  exe(join(d, "db/scripts/migrate.sh"), 'echo "xong — 0 migration mới"');
  exe(join(d, "db/scripts/cach-ly.sh"), 'echo "cach-ly gia"; exit "${FAIL_CACH_LY:-0}"');
  exe(
    join(d, "bin/psql"),
    '[ "${FAIL_CHUAN_BI:-0}" != 0 ] && { echo "psql: connection refused" >&2; exit 2; }\necho "vai nối: quy_hang_login"',
  );
  exe(
    join(d, "bin/npx"),
    [
      'case "$*" in',
      '  *vitest*) exit "${FAIL_BAI_DB:-0}" ;;',
      '  *playwright.db.config.ts*) exit "${FAIL_CO_PHIEN:-0}" ;;',
      '  *playwright*) exit "${FAIL_KHONG_PHIEN:-0}" ;;',
      "esac",
      "exit 9",
    ].join("\n"),
  );
  mkdirSync(join(d, "tests/e2e-db"), { recursive: true });
  if (realCount)
    copyFileSync(
      join(ROOT, "tests/e2e-db/dem-giao-nhan.ts"),
      join(d, "tests/e2e-db/dem-giao-nhan.ts"),
    );
  else
    writeFileSync(
      join(d, "tests/e2e-db/dem-giao-nhan.ts"),
      'process.exit(Number(process.env["FAIL_DEM"] ?? 0));\n',
    );
  return d;
}

function run(d: string, env: Record<string, string> = {}, args: string[] = []) {
  const out = join(d, "out");
  const r = spawnSync("bash", [join(d, "db/scripts/ci-db.sh"), ...args], {
    cwd: d,
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: `${join(d, "bin")}:${process.env["PATH"]}`,
      CI_DB_OUT: out,
      CI_DB_DOI: "1",
      CI_DB_CONTAINER: "",
      BUOC: "",
      ...env,
    },
  });
  const text = `${r.stdout}${r.stderr}`;
  return { code: r.status, text, last: text.trim().split("\n").pop() ?? "" };
}

const stepLines = (text: string) =>
  text.split("\n").filter((l) => /^ci-db: \S+ (đạt|HỎNG) \(mã/.test(l));

beforeAll(() => {
  dir = world();
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("make ci-db: sau buoc, thu tu co dinh (AC-3)", () => {
  it("doi chung: moi lenh xanh → sau dong 'dat' dung thu tu, '6/6 bước đạt', ma 0", () => {
    const r = run(dir);
    expect(stepLines(r.text)).toEqual(
      STEPS.map((s) =>
        expect.stringMatching(new RegExp(`^ci-db: ${s} đạt \\(mã 0, \\d+ giây\\)$`)),
      ),
    );
    expect(r.last).toBe("ci-db: 6/6 bước đạt");
    expect(r.code).toBe(0);
  });

  it("chuan-bi do → dung ngay, '0/6 bước đạt — HỎNG: chuan-bi'", () => {
    const r = run(dir, { FAIL_CHUAN_BI: "1" });
    expect(stepLines(r.text)).toEqual([expect.stringMatching(/^ci-db: chuan-bi HỎNG \(mã \d+, /)]);
    expect(r.last).toBe("ci-db: 0/6 bước đạt — HỎNG: chuan-bi");
    expect(r.code).toBe(1);
  });

  for (const step of STEPS.slice(1)) {
    it(`${step} do mot minh → cac buoc sau van chay, '5/6', dung ten buoc`, () => {
      const r = run(dir, { [ENV_OF[step]!]: "1" });
      expect(stepLines(r.text)).toHaveLength(6);
      expect(stepLines(r.text).filter((l) => l.includes("HỎNG"))).toEqual([
        expect.stringMatching(new RegExp(`^ci-db: ${step} HỎNG`)),
      ]);
      expect(r.last).toBe(`ci-db: 5/6 bước đạt — HỎNG: ${step}`);
      expect(r.code).toBe(1);
    });
  }

  it("cach-ly va dem do → 'HỎNG: cach-ly dem' dung thu tu", () => {
    const r = run(dir, { FAIL_CACH_LY: "1", FAIL_DEM: "1" });
    expect(r.last).toBe("ci-db: 4/6 bước đạt — HỎNG: cach-ly dem");
  });

  it("BUOC ba buoc → dung ba dong, '3/3'", () => {
    const r = run(dir, { BUOC: "dem co-phien khong-phien" });
    expect(stepLines(r.text).map((l) => l.split(" ")[1])).toEqual([
      "co-phien",
      "khong-phien",
      "dem",
    ]);
    expect(r.last).toBe("ci-db: 3/3 bước đạt");
  });

  it("buoc la → ma 2, khong chay gi", () => {
    const r = run(dir, {}, ["khong-co"]);
    expect(r.code).toBe(2);
    expect(stepLines(r.text)).toEqual([]);
  });

  it("dem voi bao cao vang → 'ci-db: dem HỎNG' kem 'thieu bao cao:'", () => {
    const d = world(true);
    try {
      const r = run(d, {}, ["dem"]);
      expect(r.text).toMatch(/^thieu bao cao: .*khong-phien\.json$/m);
      expect(stepLines(r.text)).toEqual([expect.stringMatching(/^ci-db: dem HỎNG/)]);
      expect(r.last).toBe("ci-db: 0/1 bước đạt — HỎNG: dem");
    } finally {
      rmSync(d, { recursive: true, force: true });
    }
  });
});

// Row 1w (_acceptance/bo-thu-dang-nhap-duoi-tran, AC-8, E8): one part of the signed-in step (one screen size, one half of
// the files). A fake playwright hands one hydration warning to whatever reporter the command line names, through the
// repository's real guard (tests/e2e/gac-hydration.ts): the part must be red when the guard is on its command line.
describe("mot phan co-phien (1W-8)", () => {
  function partWorld(script?: string): string {
    const d = world();
    if (script !== undefined) writeFileSync(join(d, "db/scripts/ci-db.sh"), script);
    for (const f of ["a.spec.ts", "b.spec.ts", "c.spec.ts"])
      writeFileSync(join(d, "tests/e2e-db", f), "");
    mkdirSync(join(d, "tests/e2e"), { recursive: true });
    copyFileSync(join(ROOT, "tests/e2e/gac-hydration.ts"), join(d, "tests/e2e/gac-hydration.ts"));
    writeFileSync(
      join(d, "bin/pw-host.mjs"),
      [
        'import { resolve } from "node:path";',
        'import { pathToFileURL } from "node:url";',
        "const guard = new (await import(pathToFileURL(resolve(process.argv[2])).href)).default();",
        'if (process.env.FAKE_HYDRATION === "1") guard.onStdErr("Warning: Hydration failed because the server HTML did not match\\n");',
        'const r = await guard.onEnd({ status: "passed" });',
        'process.exit(r?.status === "failed" ? 1 : 0);',
        "",
      ].join("\n"),
    );
    exe(
      join(d, "bin/npx"),
      [
        'case "$*" in',
        "  *playwright.db.config.ts*)",
        '    printf "%s\\n" "$@" > "$(dirname "$0")/../pw-args.txt"',
        '    echo "$PLAYWRIGHT_JSON_OUTPUT_NAME" > "$(dirname "$0")/../pw-report.txt"',
        '    rep=$(printf "%s\\n" "$@" | sed -n "s/^--reporter=//p" | tr "," "\\n" | grep "^\\./" | head -n 1)',
        '    [ -n "$rep" ] && { node "$(dirname "$0")/pw-host.mjs" "$rep"; exit $?; }',
        "    exit 0 ;;",
        "esac",
        "exit 9",
      ].join("\n"),
    );
    return d;
  }

  const PART = { CO_PHIEN_KHO: "414", CO_PHIEN_NUA: "1/2", PATH: "" };
  const runPart = (d: string, env: Record<string, string> = {}) =>
    run(d, { ...PART, PATH: `${join(d, "bin")}:${process.env["PATH"]}`, ...env }, ["co-phien"]);
  const args = (d: string) => readFileSync(join(d, "pw-args.txt"), "utf8").trim().split("\n");

  /** The verdict this row pins: a part whose run stays green over a hydration warning runs without the guard. */
  const guardVerdict = (warned: { code: number | null; text: string }) =>
    warned.code === 1 && /^ci-db: co-phien HỎNG/m.test(warned.text)
      ? ""
      : "1W-8 HONG: part runs without the guard";

  it("one hydration warning turns the part red; none leaves it green", () => {
    const d = partWorld();
    const warned = runPart(d, { FAKE_HYDRATION: "1" });
    expect(warned.text).toContain("gac-hydration: 1 canh bao");
    expect(guardVerdict(warned)).toBe("");
    const clean = runPart(d);
    expect(clean.text).toMatch(/^ci-db: co-phien đạt \(mã 0/m);
    expect(clean.code).toBe(0);
  });

  it("the part runs its size's three projects on its half of the files, guard among the reporters", () => {
    const d = partWorld();
    runPart(d);
    expect(args(d)).toEqual([
      "playwright",
      "test",
      "-c",
      "playwright.db.config.ts",
      "tests/e2e-db/a.spec.ts",
      "tests/e2e-db/c.spec.ts",
      "--project=414",
      "--project=co-phien-414",
      "--project=vai-414",
      "--reporter=list,json,./tests/e2e/gac-hydration.ts",
    ]);
    runPart(d, { CO_PHIEN_NUA: "2/2" });
    expect(args(d).filter((a) => a.endsWith(".spec.ts"))).toEqual(["tests/e2e-db/b.spec.ts"]);
  });

  it("break: a copy whose part drops the guard stays green over the warning, and is caught", () => {
    const src = readFileSync(join(ROOT, "db/scripts/ci-db.sh"), "utf8");
    const copy = src.replace(
      /("\$\{LUA_CHON\[@\]\}" )--reporter="list,json,\$GAC_HYDRATION"/,
      '$1--reporter="list,json"',
    );
    expect(copy).not.toBe(src);
    const warned = runPart(partWorld(copy), { FAKE_HYDRATION: "1" });
    expect(guardVerdict(warned)).toBe("1W-8 HONG: part runs without the guard");
  });

  it("size without half, or an unknown size: exit 2, nothing runs", () => {
    const d = partWorld();
    const r = run(d, { CO_PHIEN_KHO: "414" }, ["co-phien"]);
    expect(r.code).toBe(2);
    expect(r.text).toContain("ci-db: CO_PHIEN_KHO và CO_PHIEN_NUA đi cùng nhau");
    const s = run(d, { CO_PHIEN_KHO: "500", CO_PHIEN_NUA: "1/2" }, ["co-phien"]);
    expect(s.code).toBe(2);
    expect(s.text).toContain("ci-db: khổ lạ: 500");
  });

  it("the part's report is named after its size and half", () => {
    const d = partWorld();
    expect(runPart(d, { CO_PHIEN_NUA: "2/2" }).code).toBe(0);
    expect(readFileSync(join(d, "pw-report.txt"), "utf8").trim()).toBe(
      join(d, "out/co-phien-414-2.json"),
    );
  });
});

// Row ci-bai-db-ba-luong (_acceptance/ci-bai-db-ba-luong): the database test files run in parts, one CI machine each; four
// parts since row ci-e2e-db-muoi-lam-phan. Blocks «(HP-<n>)» map to the first record's evals, «(ML-<n>)» to the second's.
const SCRIPT = readFileSync(join(ROOT, "db/scripts/ci-db.sh"), "utf8");

/** Every database test file under a root, as vitest.db.config.ts includes them: sub-folders too. */
const dbTests = (root: string): string[] =>
  readdirSync(join(root, "tests/db"), { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".db.test.ts"))
    .map((f) => join("tests/db", f))
    .sort();

/** Why the parts are not the files on disk, each once, or "". */
function partsProblem(disk: string[], parts: string[][], name = "ML-1"): string {
  const ran = parts.flat();
  const missing = disk.find((f) => !ran.includes(f));
  if (missing) return `${name} HONG: missing: ${missing}`;
  const twice = ran.find((f, i) => ran.indexOf(f) !== i);
  if (twice) return `${name} HONG: twice: ${twice}`;
  const strange = ran.find((f) => !disk.includes(f));
  return strange ? `${name} HONG: not on disk: ${strange}` : "";
}
const FOUR = ["1", "2", "3", "4"];
/** The parts CI makes of 1440 (row bai-kiem-chia-deu-va-dong-cua-so). */
const FIFTHS = ["1", "2", "3", "4", "5"];

const listHalf = (root: string, half: string, script = join(root, "db/scripts/ci-db.sh")) => {
  const r = spawnSync("bash", [script, "--tep-bai-db", half], { cwd: root, encoding: "utf8" });
  return { code: r.status, files: r.stdout.split("\n").filter(Boolean), err: r.stderr };
};

/** A scratch copy with database test files of the given names and, on request, an edited ci-db.sh. */
function dbWorld(files: string[], script?: string): string {
  const d = world();
  if (script !== undefined) writeFileSync(join(d, "db/scripts/ci-db.sh"), script);
  mkdirSync(join(d, "tests/db"), { recursive: true });
  for (const f of files) {
    mkdirSync(dirname(join(d, "tests/db", f)), { recursive: true });
    writeFileSync(join(d, "tests/db", f), "");
  }
  // npx writes down each vitest call, one line per call.
  exe(
    join(d, "bin/npx"),
    'echo "$*" >> "$(dirname "$0")/../npx.log"\ncase "$*" in vitest*) exit "${FAIL_BAI_DB:-0}" ;; esac\nexit 0',
  );
  return d;
}
const npxCalls = (d: string): string[] =>
  existsSync(join(d, "npx.log"))
    ? readFileSync(join(d, "npx.log"), "utf8").trim().split("\n").filter(Boolean)
    : [];
const FIVE = ["b", "d", "f", "h", "k"].map((n) => `${n}.db.test.ts`);

describe("bon phan cua bai co so du lieu (HP-1) (ML-1)", () => {
  const problem = (d: string) =>
    partsProblem(
      dbTests(d),
      FOUR.map((n) => listHalf(d, n).files),
    );

  it("the repository: every database test file is in exactly one part, and the parts are even", () => {
    const parts = FOUR.map((n) => listHalf(ROOT, n));
    expect(parts.map((p) => p.code)).toEqual([0, 0, 0, 0]);
    expect(dbTests(ROOT).length).toBeGreaterThan(70);
    expect(
      partsProblem(
        dbTests(ROOT),
        parts.map((p) => p.files),
      ),
    ).toBe("");
    const sizes = parts.map((p) => p.files.length);
    expect(Math.min(...sizes)).toBeGreaterThan(0);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
  });

  it.each(["a.db.test.ts", "e.db.test.ts", "z.db.test.ts", "nhom/c.db.test.ts"])(
    "a new file %s finds its part by itself",
    (name) => {
      const d = dbWorld([...FIVE, name]);
      expect(dbTests(d)).toHaveLength(6);
      expect(problem(d)).toBe("");
    },
  );

  it("the files are dealt out in turn; other files of the folder go to no part", () => {
    const d = dbWorld([...FIVE, "helpers.ts", "c.test.ts"]);
    expect(FOUR.map((n) => listHalf(d, n).files)).toEqual(
      [["b", "k"], ["d"], ["f"], ["h"]].map((ns) => ns.map((n) => `tests/db/${n}.db.test.ts`)),
    );
  });

  it.each([["5"], ["0"], [""], ["1/4"]])("part %j: exit 2, no file printed", (half) => {
    const r = listHalf(ROOT, half);
    expect(r.code).toBe(2);
    expect(r.files).toEqual([]);
  });

  it("break: a copy that loses the last file is caught, naming it", () => {
    const copy = SCRIPT.replace(/(find tests\/db [^|]*\| LC_ALL=C sort)/, "$1 | sed '$d'");
    expect(copy).not.toBe(SCRIPT);
    expect(problem(dbWorld(FIVE, copy))).toBe("ML-1 HONG: missing: tests/db/k.db.test.ts");
  });

  it("break: a copy whose part 2 takes every file is caught, naming the file", () => {
    const copy = SCRIPT.replace(
      '[ $((i % 4 + 1)) = "$nua" ] && echo "$f"',
      '{ [ "$nua" = 2 ] || [ $((i % 4 + 1)) = "$nua" ]; } && echo "$f"',
    );
    expect(copy).not.toBe(SCRIPT);
    expect(problem(dbWorld(FIVE, copy))).toBe("ML-1 HONG: twice: tests/db/b.db.test.ts");
  });
});

describe("buoc bai-db-1 toi bai-db-4 (HP-2) (ML-1)", () => {
  /** "" when a red half turns its step and the run red, else the pinned message. */
  const redProblem = (r: { code: number | null; text: string }, step: string) =>
    r.code === 1 && r.text.includes(`ci-db: ${step} HỎNG`) ? "" : "HP-2 HONG: red half, green step";

  it.each([
    ["bai-db-1", ["b", "k"]],
    ["bai-db-2", ["d"]],
    ["bai-db-3", ["f"]],
    ["bai-db-4", ["h"]],
  ])("%s runs vitest once on its part, with a report of its own", (step, names) => {
    const d = dbWorld(FIVE);
    const r = run(d, {}, [step]);
    expect(r.code).toBe(0);
    expect(r.last).toBe("ci-db: 1/1 bước đạt");
    const files = names.map((n) => `tests/db/${n}.db.test.ts`).join(" ");
    expect(npxCalls(d)).toEqual([
      `vitest run -c vitest.db.config.ts ${files} --reporter=default --reporter=json --outputFile.json=${join(d, "out")}/${step}.json`,
    ]);
  });

  it("bai-db still runs every file with the command line it had", () => {
    const d = dbWorld(FIVE);
    expect(run(d, {}, ["bai-db"]).code).toBe(0);
    expect(npxCalls(d)).toEqual([
      `vitest run -c vitest.db.config.ts --reporter=default --reporter=json --outputFile.json=${join(d, "out")}/bai-db.json`,
    ]);
  });

  it("without arguments the six steps are the ones of before: no half among them", () => {
    const r = run(dir);
    expect(stepLines(r.text).map((l) => l.split(" ")[1])).toEqual(STEPS);
  });

  it("isolation comes before the half it shares a part with, whatever the order given", () => {
    const d = dbWorld(FIVE);
    const r = run(d, { BUOC: "bai-db-2 cach-ly chuan-bi" });
    expect(stepLines(r.text).map((l) => l.split(" ")[1])).toEqual([
      "chuan-bi",
      "cach-ly",
      "bai-db-2",
    ]);
  });

  it.each(["bai-db-1", "bai-db-2", "bai-db-3", "bai-db-4"])(
    "a red test in %s: the step and the run are red",
    (step) => {
      const r = run(dbWorld(FIVE), { FAIL_BAI_DB: "1" }, [step]);
      expect(redProblem(r, step)).toBe("");
    },
  );

  it("a half without files is red and runs nothing: vitest without a file would run them all", () => {
    const d = dbWorld(["b.db.test.ts"]);
    const r = run(d, {}, ["bai-db-2"]);
    expect(redProblem(r, "bai-db-2")).toBe("");
    expect(r.text).toContain("ci-db: phần 2 không có tệp bài nào");
    expect(npxCalls(d)).toEqual([]);
  });

  it("break: a copy that swallows the exit code of a half is caught", () => {
    const copy = SCRIPT.replace(
      '--outputFile.json="$OUT/bai-db-$nua.json"',
      '--outputFile.json="$OUT/bai-db-$nua.json" || true',
    );
    expect(copy).not.toBe(SCRIPT);
    const r = run(dbWorld(FIVE, copy), { FAIL_BAI_DB: "1" }, ["bai-db-1"]);
    expect(redProblem(r, "bai-db-1")).toBe("HP-2 HONG: red half, green step");
  });
});

// Row ZL-7 (pull request 470, run 52541682061): six browser test files get their photos from the stand-in for Zalo and leave every
// test out when nobody leads the product there, so the count found no passed test in them. One part of the signed-in step runs them
// again, by themselves, through db/scripts/voi-anh-gia.sh.
describe("tep bai co anh gia chay o mot phan (AG-1)", () => {
  const PHOTO = "tests/e2e-db/b-anh.spec.ts";
  /** Five test files, one for each part of 1440, one of them with photos, and an npx that writes down each call: its photo log, its report, its arguments. */
  function photoWorld(script = SCRIPT): string {
    const d = world();
    writeFileSync(join(d, "db/scripts/ci-db.sh"), script);
    copyFileSync(join(ROOT, "db/scripts/voi-anh-gia.sh"), join(d, "db/scripts/voi-anh-gia.sh"));
    for (const f of ["a", "c", "d", "e"]) writeFileSync(join(d, `tests/e2e-db/${f}.spec.ts`), "");
    writeFileSync(join(d, PHOTO), "// runWithPictures\nrunWithPictures(SCENES);\n");
    exe(
      join(d, "bin/npx"),
      [
        'anh="${PICTURES_LOG:+anh}"',
        '[ -n "$anh" ] && [ -n "${PRODUCT_LOG:-}" ] || anh=-',
        'case "${NODE_OPTIONS:-}" in *--import=file://*/tests/support/pictures-from-fake-zalo.mjs*) ;; *) anh=- ;; esac',
        'echo "$anh $(basename "$PLAYWRIGHT_JSON_OUTPUT_NAME") $*" >> "$(dirname "$0")/../npx.log"',
        '[ "$anh" = anh ] && exit "${FAIL_ANH:-0}"',
        'exit "${FAIL_CO_PHIEN:-0}"',
      ].join("\n"),
    );
    return d;
  }
  const part = (d: string, size: string, half: string, env: Record<string, string> = {}) =>
    run(d, { CO_PHIEN_KHO: size, CO_PHIEN_NUA: half, ...env }, ["co-phien"]);
  const PHOTO_CALL = `anh co-phien-1440-9.json playwright test -c playwright.db.config.ts --project=1440 ${PHOTO} --reporter=list,json,./tests/e2e/gac-hydration.ts`;

  /** The eleven signed-in parts of CI: size and share of the files. */
  const ELEVEN = [
    ...["360", "414", "1024"].flatMap((size) => ["1/2", "2/2"].map((n) => [size, n] as const)),
    ...FIFTHS.map((n) => ["1440", `${n}/5`] as const),
  ];

  /** Why the photo files do not run once, over the eleven parts of CI, or "". */
  function photoProblem(d: string): string {
    for (const [size, n] of ELEVEN) part(d, size, n);
    const n = npxCalls(d).filter((call) => call === PHOTO_CALL).length;
    return n === 1 ? "" : `AG-1 HONG: photo files run with photos in ${n} parts`;
  }

  it("over the eleven parts the photo files run once with photos, in a report the count reads", () => {
    const d = photoWorld();
    expect(photoProblem(d)).toBe("");
    const calls = npxCalls(d);
    expect(calls).toHaveLength(12);
    // The other tests of the part never see the preload: it would lead their photos to the stand-in as well.
    expect(calls.filter((call) => call.startsWith("anh "))).toEqual([PHOTO_CALL]);
  });

  /** Why two runs over the eleven parts write one report, or "". The call log names each run's report second. */
  const reportProblem = (d: string): string => {
    for (const [size, n] of ELEVEN) part(d, size, n);
    const names = npxCalls(d).map((call) => call.split(" ")[1]);
    const twice = names.find((n, i) => names.indexOf(n) !== i);
    return twice ? `ML-6 HONG: two runs write one report: ${twice}` : "";
  };

  it("twelve runs over the eleven parts write twelve reports (ML-6)", () => {
    const d = photoWorld();
    expect(reportProblem(d)).toBe("");
    expect(npxCalls(d)).toHaveLength(12);
    expect(npxCalls(d).filter((call) => call.includes(" co-phien-1440-9.json "))).toHaveLength(1);
  });

  it("break: a copy whose photo run takes the report of the third quarter is caught (ML-6)", () => {
    const copy = SCRIPT.replace("$OUT/co-phien-1440-9.json", "$OUT/co-phien-1440-3.json");
    expect(copy).not.toBe(SCRIPT);
    expect(reportProblem(photoWorld(copy))).toBe(
      "ML-6 HONG: two runs write one report: co-phien-1440-3.json",
    );
  });

  it("a red photo test turns the part red, and so does a red test beside a green photo run", () => {
    const red = part(photoWorld(), "360", "2/2", { FAIL_ANH: "1" });
    expect([red.code, red.last]).toEqual([1, "ci-db: 0/1 bước đạt — HỎNG: co-phien"]);
    const d = photoWorld();
    const beside = part(d, "360", "2/2", { FAIL_CO_PHIEN: "1" });
    expect([beside.code, beside.last]).toEqual([1, "ci-db: 0/1 bước đạt — HỎNG: co-phien"]);
    expect(npxCalls(d)).toHaveLength(2);
  });

  it("the whole signed-in step runs once, with photos: its one report may not stand beside parts", () => {
    const d = photoWorld();
    expect(run(d, {}, ["co-phien"]).code).toBe(0);
    expect(npxCalls(d)).toEqual([
      "anh co-phien.json playwright test -c playwright.db.config.ts --reporter=list,json,./tests/e2e/gac-hydration.ts",
    ]);
    const red = run(photoWorld(), { FAIL_ANH: "1" }, ["co-phien"]);
    expect(red.last).toBe("ci-db: 0/1 bước đạt — HỎNG: co-phien");
  });

  it("without a photo file no run is added", () => {
    const d = photoWorld();
    rmSync(join(d, PHOTO));
    expect(part(d, "360", "2/2").code).toBe(0);
    expect(npxCalls(d)).toHaveLength(1);
    expect(npxCalls(d)[0]).toMatch(/^- co-phien-360-2\.json /);
  });

  it("the repository: every file that leaves its tests out without photos is one ci-db.sh finds", () => {
    const files = readdirSync(join(ROOT, "tests/e2e-db"))
      .filter((f) => f.endsWith(".spec.ts"))
      .filter((f) =>
        readFileSync(join(ROOT, "tests/e2e-db", f), "utf8").includes("runWithPictures"),
      )
      .map((f) => `tests/e2e-db/${f}`)
      .sort();
    const r = spawnSync("bash", [join(ROOT, "db/scripts/ci-db.sh"), "--tep-anh"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    expect(files.length).toBeGreaterThan(0);
    expect(r.stdout.split("\n").filter(Boolean)).toEqual(files);
  });

  it("break: a copy whose parts never run the photo files is caught", () => {
    const copy = SCRIPT.replace(/^PHAN_ANH=.*$/m, 'PHAN_ANH="khong phan nao"');
    expect(copy).not.toBe(SCRIPT);
    expect(photoProblem(photoWorld(copy))).toBe(
      "AG-1 HONG: photo files run with photos in 0 parts",
    );
  });
});

// Row ci-e2e-db-muoi-lam-phan (_acceptance/ci-e2e-db-muoi-lam-phan, AC-2): 1440 runs in quarters; the other sizes keep halves.
describe("kho 1440 chia bon phan (ML-2)", () => {
  const FILES = ["a", "c", "e", "g", "i"].map((n) => `${n}.spec.ts`);
  function specWorld(files: string[], script = SCRIPT): string {
    const d = world();
    writeFileSync(join(d, "db/scripts/ci-db.sh"), script);
    for (const f of readdirSync(join(d, "tests/e2e-db")).filter((x) => x.endsWith(".spec.ts")))
      rmSync(join(d, "tests/e2e-db", f));
    for (const f of files) writeFileSync(join(d, "tests/e2e-db", f), "");
    return d;
  }
  const select = (root: string, size: string, share: string) => {
    const r = spawnSync("bash", [join(root, "db/scripts/ci-db.sh"), "--lua-chon", size, share], {
      cwd: root,
      encoding: "utf8",
    });
    const args = r.stdout.split("\n").filter(Boolean);
    return {
      code: r.status,
      err: r.stderr,
      files: args.filter((a) => a.endsWith(".spec.ts")),
      projects: args.filter((a) => a.startsWith("--project=")),
    };
  };
  const onDisk = (root: string) =>
    readdirSync(join(root, "tests/e2e-db"))
      .filter((f) => f.endsWith(".spec.ts"))
      .map((f) => `tests/e2e-db/${f}`)
      .sort();
  const quarters = (root: string) => FOUR.map((n) => select(root, "1440", `${n}/4`));
  const problem = (root: string) =>
    partsProblem(
      onDisk(root),
      quarters(root).map((q) => q.files),
      "ML-2",
    );

  it("the repository: every signed-in test file is in exactly one quarter, with the three projects of 1440", () => {
    expect(onDisk(ROOT).length).toBeGreaterThan(100);
    expect(problem(ROOT)).toBe("");
    for (const q of quarters(ROOT)) {
      expect(q.code).toBe(0);
      expect(q.projects).toEqual([
        "--project=1440",
        "--project=co-phien-1440",
        "--project=vai-1440",
      ]);
    }
  });

  it.each(["0.spec.ts", "d.spec.ts", "z.spec.ts"])(
    "a new file %s finds its quarter by itself",
    (f) => {
      const d = specWorld([...FILES, f]);
      expect(onDisk(d)).toHaveLength(6);
      expect(problem(d)).toBe("");
    },
  );

  it("the halves a signed record asks for still work at 1440: half 1 is quarters 1 and 3", () => {
    const [q1, q2, q3, q4] = quarters(ROOT).map((q) => q.files) as [string[], ...string[][]];
    expect(select(ROOT, "1440", "1/2").files).toEqual([...q1, ...q3!].sort());
    expect(select(ROOT, "1440", "2/2").files).toEqual([...q2!, ...q4!].sort());
  });

  it.each([
    ["360", "1/4"],
    ["1024", "3/4"],
    ["1440", "5/4"],
    ["1440", "0/4"],
    ["1440", "6/5"],
    ["1440", "0/5"],
    ["360", "1/5"],
    ["1440", "3/2"],
    ["1440", "1/3"],
  ])("%s %s: exit 2, no file printed", (size, share) => {
    const r = select(ROOT, size, share);
    expect([r.code, r.files]).toEqual([2, []]);
    expect(r.err).toContain(`ci-db: nửa lạ: ${share}`);
  });

  it("break: a copy that loses the last file is caught, naming it", () => {
    const copy = SCRIPT.replace(
      "tep_co_phien | chia_theo_phut",
      "tep_co_phien | sed '$d' | chia_theo_phut",
    );
    expect(copy).not.toBe(SCRIPT);
    expect(problem(specWorld(FILES, copy))).toBe("ML-2 HONG: missing: tests/e2e-db/i.spec.ts");
  });

  it("break: a copy whose third quarter takes every file is caught, naming the file", () => {
    const copy = SCRIPT.replace(
      'if (index(cac, " " nhe " "))',
      'if (cac == " 3 " || index(cac, " " nhe " "))',
    );
    expect(copy).not.toBe(SCRIPT);
    expect(problem(specWorld(FILES, copy))).toBe("ML-2 HONG: twice: tests/e2e-db/a.spec.ts");
  });

  // The four parts go by the seconds measured for each file (db/scripts/e2e-db-phut.tsv), so that no part comes near its limit.
  const TABLE = "db/scripts/e2e-db-phut.tsv";
  const UNMEASURED = 180;
  const secondsOf = (root: string) =>
    new Map(
      readFileSync(join(root, TABLE), "utf8")
        .split("\n")
        .filter((l) => l && !l.startsWith("#"))
        .map((l) => l.split("\t") as [string, string])
        .map(([f, n]) => [f, Number(n)] as const),
    );
  /** How much longer the longest part is than an even share, as a share of it. */
  function unevenness(root: string, seconds = secondsOf(root)): number {
    const parts = quarters(root).map((q) =>
      q.files.reduce((sum, f) => sum + (seconds.get(f) ?? UNMEASURED), 0),
    );
    return (Math.max(...parts) * 4) / parts.reduce((a, b) => a + b, 0) - 1;
  }
  const tableOf = (rows: [string, string | number][]) =>
    rows.map(([f, n]) => `tests/e2e-db/${f}\t${n}\n`).join("");
  const nameOf = (f: string) => f.replace("tests/e2e-db/", "");
  const named = (root: string) => quarters(root).map((q) => q.files.map(nameOf));

  it("the repository: no quarter is more than a twentieth over an even share of the measured time (CP-1)", () => {
    const seconds = secondsOf(ROOT);
    for (const [f, n] of seconds) expect([f, Number.isInteger(n) && n > 0]).toEqual([f, true]);
    expect(onDisk(ROOT).filter((f) => seconds.has(f)).length).toBeGreaterThan(100);
    expect(unevenness(ROOT)).toBeLessThan(0.05);
  });

  it("the heaviest file goes first, each next one to the lightest part; one without a time counts as three minutes (CP-2)", () => {
    const d = specWorld(["a", "b", "c", "d", "e", "f"].map((n) => `${n}.spec.ts`));
    const rows: [string, number][] = [
      ["a.spec.ts", 100],
      ["b.spec.ts", 900],
      ["c.spec.ts", 170],
      ["d.spec.ts", 60],
      ["f.spec.ts", 300],
      ["gone.spec.ts", 5000],
    ];
    writeFileSync(join(d, TABLE), `# seconds\n${tableOf(rows)}`);
    // 900 b · 300 f · 180 e, not measured · 170 c, then 100 a on c (270) and 60 d on e (240).
    expect(named(d)).toEqual([
      ["b.spec.ts"],
      ["f.spec.ts"],
      ["d.spec.ts", "e.spec.ts"],
      ["a.spec.ts", "c.spec.ts"],
    ]);
    expect(problem(d)).toBe("");
  });

  it.each([
    ["no table", null],
    ["an empty table", ""],
    [
      "a time that is no number",
      tableOf([
        ["a.spec.ts", "nhanh"],
        ["c.spec.ts", "-5"],
        ["e.spec.ts", ""],
      ]),
    ],
    [
      "a file named twice",
      tableOf([
        ["a.spec.ts", 10],
        ["a.spec.ts", 900],
      ]),
    ],
    ["Windows line ends", "tests/e2e-db/a.spec.ts\t10\r\ntests/e2e-db/c.spec.ts\t900\r\n"],
    [
      "files that are gone",
      tableOf([
        ["a.spec.ts", 10],
        ["da-xoa.spec.ts", 5000],
      ]),
    ],
  ])("%s: still every file in exactly one quarter, and in exactly one fifth (CP-3)", (_, table) => {
    const d = specWorld([...FILES, "k.spec.ts", "m.spec.ts", "o.spec.ts"]);
    rmSync(join(d, TABLE), { force: true });
    if (table !== null) writeFileSync(join(d, TABLE), table);
    expect(problem(d)).toBe("");
    expect(named(d).every((files) => files.length > 0)).toBe(true);
    expect(fifthsProblem(d)).toBe("");
  });

  it("break: a copy that deals the files out by name is caught (CP-1)", () => {
    const copy = SCRIPT.replace("w = (f in giay) ? giay[f] : mac_dinh", "w = mac_dinh");
    expect(copy).not.toBe(SCRIPT);
    const d = specWorld(onDisk(ROOT).map(nameOf), copy);
    copyFileSync(join(ROOT, TABLE), join(d, TABLE));
    expect(problem(d)).toBe("");
    expect(unevenness(d)).toBeGreaterThan(0.05);
  });

  // CI takes fifths; the quarters above stay for the records that ask for them.
  const fifths = (root: string) => FIFTHS.map((n) => select(root, "1440", `${n}/5`));
  const fifthsProblem = (root: string) =>
    partsProblem(
      onDisk(root),
      fifths(root).map((q) => q.files),
      "CP-4",
    );

  it("the repository: every file is in exactly one fifth, none more than a twentieth over an even share (CP-4)", () => {
    expect(fifthsProblem(ROOT)).toBe("");
    for (const q of fifths(ROOT))
      expect([q.code, q.projects]).toEqual([0, quarters(ROOT)[0]!.projects]);
    const seconds = secondsOf(ROOT);
    const parts = fifths(ROOT).map((q) =>
      q.files.reduce((sum, f) => sum + (seconds.get(f) ?? UNMEASURED), 0),
    );
    expect((Math.max(...parts) * 5) / parts.reduce((a, b) => a + b, 0) - 1).toBeLessThan(0.05);
  });

  it("a new file finds its fifth by itself (CP-4)", () => {
    expect(fifthsProblem(specWorld([...FILES, "d.spec.ts"]))).toBe("");
  });

  it("break: a copy that still deals to four parts leaves the last fifth empty and is caught (CP-4)", () => {
    const copy = SCRIPT.replace("p <= so", "p <= 4").replace('-v so="$1"', "");
    expect(copy).not.toBe(SCRIPT);
    const d = specWorld(FILES, copy);
    expect(fifths(d)[4]!.files).toEqual([]);
    const r = spawnSync("bash", ["db/scripts/ci-db.sh", "co-phien"], {
      cwd: d,
      encoding: "utf8",
      env: { ...process.env, CO_PHIEN_KHO: "1440", CO_PHIEN_NUA: "5/5" },
    });
    expect([r.status, r.stderr.trim()]).toEqual([
      2,
      "ci-db: phần 5/5 của khổ 1440 không có tệp bài nào",
    ]);
  });

  it("break: a copy that loses the last file is caught in fifths too (CP-4)", () => {
    const copy = SCRIPT.replace(
      "tep_co_phien | chia_theo_phut",
      "tep_co_phien | sed '$d' | chia_theo_phut",
    );
    expect(copy).not.toBe(SCRIPT);
    expect(fifthsProblem(specWorld(FILES, copy))).toBe(
      "CP-4 HONG: missing: tests/e2e-db/i.spec.ts",
    );
  });
});
