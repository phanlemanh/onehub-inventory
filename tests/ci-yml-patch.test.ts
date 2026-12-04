// Row 1s (_acceptance/ci-co-postgres, AC-9, E9): the workflow patch the owner allowed to apply. It only adds lines, its
// job runs in the workflow with the agreed service, ceiling and steps, and db/scripts/ci-thu.sh reads its values from this
// very file. Since repo-setup 0.9.0 (tiered CI) the workflow is laid out again, so the patch no longer applies to it as a
// diff: what the patch agreed is checked on the job itself, and the job sits in the heavy tier, behind `quick`. `check`
// does not wait for it (owner, 2026-11-18): a run that reaches its ceiling does not hold a merge.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { tempDir } from "./support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PATCH = join(ROOT, "_acceptance/ci-co-postgres/ci-yml.patch");
const WORKFLOW = ".github/workflows/ci.yml";
const CI_THU = join(ROOT, "db/scripts/ci-thu.sh");

let dir: string;
let workflow: string;

beforeAll(() => {
  dir = tempDir("ci-yml-");
  workflow = readFileSync(join(ROOT, WORKFLOW), "utf8");
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** Lines a patch removes or changes. */
function removed(patch: string): string[] {
  return patch.split("\n").filter((l) => l.startsWith("-") && !l.startsWith("--- "));
}

/** The block of one job: from `  <name>:` to the next line at job indentation. */
function job(text: string, name: string): string {
  const lines = text.split("\n");
  const start = lines.indexOf(`  ${name}:`);
  if (start < 0) return "";
  let end = start + 1;
  while (end < lines.length && !/^ {2}\S/.test(lines[end]!) && !/^\S/.test(lines[end]!)) end++;
  return lines.slice(start, end).join("\n");
}

/** The `uses:` and `run:` of each step of a job, in order, whether or not the step also has `name:` or `if:`. */
function steps(block: string): string[] {
  return block
    .split("\n")
    .map((l) => /^ {6}- (uses|run): (.+)$/.exec(l) ?? /^ {8}(uses|run): (.+)$/.exec(l))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => `- ${m[1]}: ${m[2]}`);
}

/** The value of the first added line of the patch that matches, as ci-thu.sh reads it. */
function agreed(pattern: RegExp): string {
  const line = readFileSync(PATCH, "utf8")
    .split("\n")
    .find((l) => l.startsWith("+") && pattern.test(l.slice(1)));
  return line ? (pattern.exec(line.slice(1))?.[1] ?? "") : "";
}

/** Whether `want` appears in `have` in the same order, other items allowed in between. */
function inOrder(have: string[], want: string[]): boolean {
  let i = 0;
  for (const item of have) if (item === want[i]) i++;
  return i === want.length;
}

const AGREED_STEPS = [
  "- uses: actions/checkout@v7",
  "- uses: actions/setup-node@v7",
  "- run: npm ci",
  "- run: npx playwright install --with-deps chromium",
  "- run: make ci-db",
];

describe("ban va workflow (AC-9)", () => {
  it("job e2e-db cua workflow mang dung anh, mat khau, cong, tran va lenh cua ban va", () => {
    const block = job(workflow, "e2e-db");
    expect(block).not.toBe("");
    const image = agreed(/^ +image: *(\S+) *$/);
    const password = agreed(/^ +POSTGRES_PASSWORD: *(\S+) *$/);
    const ceiling = agreed(/^ +timeout-minutes: *(\d+) *$/);
    expect([image, password, ceiling]).toEqual(["postgres:16", "local-only", "60"]);
    expect(block).toMatch(new RegExp(`^ {8}image: ${image.replace(".", "\\.")}$`, "m"));
    expect(block).toMatch(new RegExp(`^ {10}POSTGRES_PASSWORD: ${password}$`, "m"));
    expect(block).toMatch(/^ {10}- 5432:5432$/m);
    // The ceiling of the workflow left the patch's 60 on 2026-12-02 (owner: 90, describe «(AC-5)» below); the patch keeps
    // 60 for db/scripts/ci-thu.sh.
  });

  it("pha: ban sao ban va sua mot dong cu thi phep loc bat dung dong", () => {
    const edited = readFileSync(PATCH, "utf8").replace(
      "\n       - run: make e2e\n",
      "\n-      - run: make e2e\n+      - run: make e2e-nhanh\n",
    );
    expect(edited).not.toBe(readFileSync(PATCH, "utf8"));
    expect(removed(edited)).toEqual(["-      - run: make e2e"]);
  });

  it("ban va chi them dong", () => {
    const body = readFileSync(PATCH, "utf8")
      .split("\n")
      .filter((l) => !l.startsWith("--- ") && !l.startsWith("+++ "));
    expect(removed(readFileSync(PATCH, "utf8"))).toEqual([]);
    expect(body.filter((l) => l.startsWith("+")).length).toBeGreaterThan(10);
  });

  it("job e2e-db o tang nang: sau quick, bo qua o ban nhap; o tong check khong cho no (chu kho quyet)", () => {
    const block = job(workflow, "e2e-db");
    expect(block).toMatch(/^ {4}needs: quick$/m);
    expect(block).toMatch(
      /^ {4}if: github\.event_name != 'pull_request' \|\| !github\.event\.pull_request\.draft$/m,
    );
    // The summary check waits for quick only: never for e2e-db (owner, 2026-11-18), and no
    // longer for e2e, which runs on main only (owner, 2026-12-01).
    expect(job(workflow, "check")).toMatch(/^ {4}needs: \[quick\]$/m);
    expect(job(workflow, "check")).not.toMatch(/e2e-db/);
  });

  it("job e2e chi chay tren main sau khi gop, khong chay tren PR (chu kho 2026-12-01)", () => {
    const block = job(workflow, "e2e");
    expect(block).toMatch(/^ {4}needs: quick$/m);
    expect(block).toMatch(/^ {4}if: github\.event_name == 'push'$/m);
  });

  it("job e2e-db: cac buoc da chot theo dung thu tu, checkout van nong", () => {
    const block = job(workflow, "e2e-db");
    expect(inOrder(steps(block), AGREED_STEPS)).toBe(true);
    expect(block).toMatch(/^ {10}node-version-file: \.nvmrc$/m);
    // The checkout stays shallow, as in the other jobs (no fetch-depth).
    expect(block).not.toMatch(/fetch-depth/);
  });

  it("pha: bo buoc make ci-db khoi job thi phep so thu tu bat duoc", () => {
    const block = job(workflow, "e2e-db").replace("run: make ci-db", "run: make e2e");
    expect(inOrder(steps(block), AGREED_STEPS)).toBe(false);
  });
});

describe("ci-thu doc chinh ban va (AC-9, AC-5)", () => {
  const chiDoc = (patch: string) =>
    execFileSync("bash", [CI_THU, "--chi-doc", patch], { encoding: "utf8" });

  it("in anh, mat khau, cong, lenh, tran doc tu tep", () => {
    expect(chiDoc(PATCH)).toBe(
      [
        "postgres: postgres:16 (tu ban va)",
        "mat khau: local-only",
        "cong trong container: 5432",
        "lenh: make ci-db",
        "tran 60 phut",
        "",
      ].join("\n"),
    );
  });

  it("ban sao ban va doi anh thanh postgres:17 thi in postgres:17", () => {
    const copy = join(dir, "ban-va-17.patch");
    writeFileSync(
      copy,
      readFileSync(PATCH, "utf8").replace("image: postgres:16", "image: postgres:17"),
    );
    expect(chiDoc(copy)).toMatch(/^postgres: postgres:17 \(tu ban va\)$/m);
  });

  it("bien tran: 2,5 phut voi tran 3 do; 1,9 phut KHONG do (doi chung)", () => {
    const copy = join(dir, "ban-va-tran-3.patch");
    writeFileSync(
      copy,
      readFileSync(PATCH, "utf8").replace("timeout-minutes: 60", "timeout-minutes: 3"),
    );
    const red = spawnSync("bash", [CI_THU, "--kiem-tran", "2.5", copy], { encoding: "utf8" });
    expect(red.status).toBe(1);
    expect(red.stdout.trim()).toBe("vuot 2/3 tran: 2.5 / 3");
    const green = spawnSync("bash", [CI_THU, "--kiem-tran", "1.9", copy], { encoding: "utf8" });
    expect(green.status).toBe(0);
    expect(green.stdout.trim()).toBe("duoi 2/3 tran: 1.9 / 3");
  });

  it("ban va thieu mot gia tri thi ci-thu tu choi, ma 2", () => {
    const copy = join(dir, "ban-va-thieu.patch");
    writeFileSync(copy, readFileSync(PATCH, "utf8").replace(/^\+ +image: .*\n/m, ""));
    const r = spawnSync("bash", [CI_THU, "--chi-doc", copy], { encoding: "utf8" });
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/bản vá thiếu: image/);
  });
});

// Row e2e-db-narrow-on-pr (owner, 2026-12-02: «đồng ý thu hẹp»): e2e-db reads its own list of files that are not
// inputs, so a pull request that changes only those reuses the green run of the same inputs; main runs it after every
// merge; ceiling 90 minutes. The list must keep every file `make ci-db` reads (measured in _acceptance/e2e-db-narrow-on-pr).

/** The value of a workflow `env` entry, plain (`KEY: "a b"`) or folded (`KEY: >-` and indented lines). */
function envValue(text: string, name: string): string {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.startsWith(`  ${name}:`));
  if (at < 0) return "";
  const head = lines[at]!.slice(`  ${name}:`.length).trim();
  if (head !== ">-") return head.replace(/^"(.*)"$/, "$1");
  const out: string[] = [];
  for (let i = at + 1; i < lines.length && /^ {4}\S/.test(lines[i]!); i++)
    out.push(lines[i]!.trim());
  return out.join(" ");
}

const KEY_STEP = /^ {10}key=\$\(python3 tools\/ci_inputs\.py key(.*)\)$/m;

/** Why a workflow's e2e-db key does not read its own list, or "" when it does. */
function e2eDbKeyProblem(text: string): string {
  const step = KEY_STEP.exec(job(text, "e2e-db"));
  if (
    !step ||
    step[1] !== ' --not-inputs "$E2E_DB_NOT_INPUTS"' ||
    envValue(text, "E2E_DB_NOT_INPUTS") === ""
  )
    return "AC-1 HONG: e2e-db key does not read E2E_DB_NOT_INPUTS";
  return "";
}

describe("e2e-db doc danh sach rieng (AC-1)", () => {
  it("buoc khoa cua e2e-db doc E2E_DB_NOT_INPUTS; e2e va HEAVY_NOT_INPUTS giu chu cu", () => {
    expect(e2eDbKeyProblem(workflow)).toBe("");
    expect(KEY_STEP.exec(job(workflow, "e2e"))?.[1]).toBe("");
    expect(envValue(workflow, "HEAVY_NOT_INPUTS")).toBe(
      "docs/** wiki/** *.md _acceptance/** LO-TRINH.html",
    );
    // That e2e and everything else equals the base is E6 (_acceptance/e2e-db-narrow-on-pr/rang/same.py): CI checks out
    // shallow, so no test here reads the base from git history (tests/ci-ban-sao-nong.test.ts).
  });

  it("pha: ban sao bo co --not-inputs thi bat duoc", () => {
    const copy = workflow.replace(' --not-inputs "$E2E_DB_NOT_INPUTS")', ")");
    expect(copy).not.toBe(workflow);
    expect(e2eDbKeyProblem(copy)).toBe("AC-1 HONG: e2e-db key does not read E2E_DB_NOT_INPUTS");
  });
});

/** One file of each kind of path, and whether changing it alone must change the e2e-db key. Written before the run. */
const MATRIX: [string, "same" | "change"][] = [
  [".claude/settings.json", "same"],
  [".mcp.json", "same"],
  [".devcontainer/devcontainer.json", "same"],
  [".github/workflows/ci.yml", "same"],
  ["governance/autonomy.yaml", "same"],
  ["design/decisions.yaml", "same"],
  ["design/waiting/plug-reference.json", "same"],
  ["design/tool-stamp.json", "same"],
  ["design/escapes.md", "same"],
  ["design/export/pushed.json", "same"],
  ["tools/sdlc_jobs.py", "same"],
  ["tools/round_metrics/round_metrics.py", "same"],
  ["tools/autonomy.py", "same"],
  ["docs/plan/lo-trinh.json", "same"],
  ["docs/superpowers/specs/a.md", "same"],
  ["docs/START-HERE.md", "same"],
  ["wiki/log/a.md", "same"],
  ["README.md", "same"],
  ["_acceptance/a/contract.md", "same"],
  ["src/app/page.tsx", "change"],
  ["db/migrations/0001_a.sql", "change"],
  ["db/scripts/ci-db.sh", "change"],
  ["tests/e2e/a.spec.ts", "change"],
  ["tests/e2e-db/a.spec.ts", "change"],
  ["tests/db/a.db.test.ts", "change"],
  ["ontology/labels.yaml", "change"],
  ["package.json", "change"],
  ["package-lock.json", "change"],
  ["playwright.db.config.ts", "change"],
  ["Makefile", "change"],
  ["mk/db.mk", "change"],
  ["design/screens/inventory.yaml", "change"],
  ["design/intake/a.yaml", "change"],
  ["design/patterns/luoi.md", "change"],
  ["design/theme.json", "change"],
  ["design/states.md", "change"],
  ["design/new-ledger.json", "change"],
  ["tools/design-assembly/waiting.mjs", "change"],
  ["tools/e2e_templates/suite.ts", "change"],
  ["tools/coverage_matrix/buttons.py", "change"],
  ["tools/ci_inputs.py", "change"],
  ["docs/van-hanh/khoi-phuc.md", "change"],
  ["docs/van-hanh/nhat-ky-khoi-phuc.md", "change"],
  // Row e2e-db-release-pr (PH-1): the release files are not inputs; .gitignore (Tailwind reads it) and tools/deploy
  // (tests/db imports len-ban.mjs) are.
  [".release-please-manifest.json", "same"],
  [".repo-setup.json", "same"],
  ["CHANGELOG.md", "same"],
  [".gitignore", "change"],
  ["tools/deploy/len-ban.mjs", "change"],
  ["tools/deploy/dat-khoa.mjs", "change"],
];

const CI_INPUTS = join(ROOT, "tools/ci_inputs.py");

function sh(cwd: string, cmd: string, args: string[]): string {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
}

/** For each row, "" when the key behaves as written, else the pinned message. Real ci_inputs.py, a real git tree. */
function matrixProblems(list: string): string[] {
  const repo = tempDir("e2e-db-matrix-");
  sh(repo, "git", ["init", "-q"]);
  for (const [file] of MATRIX) {
    mkdirSync(dirname(join(repo, file)), { recursive: true });
    writeFileSync(join(repo, file), "v1\n");
  }
  const key = (): string => {
    sh(repo, "git", ["add", "-A"]);
    const tree = sh(repo, "git", ["write-tree"]);
    return sh(repo, "python3", [
      CI_INPUTS,
      "key",
      "--root",
      repo,
      "--rev",
      tree,
      "--not-inputs",
      list,
    ]);
  };
  const before = key();
  return MATRIX.map(([file, want]) => {
    writeFileSync(join(repo, file), "v2\n");
    const got = key() === before ? "same" : "change";
    writeFileSync(join(repo, file), "v1\n");
    return got === want ? "" : `AC-2 HONG: ${file} expected key ${want}, got ${got}`;
  });
}

describe("ma tran tep x khoa cua e2e-db (AC-2)", () => {
  // Read at collection: the shared `workflow` is set in beforeAll.
  const list = envValue(readFileSync(join(ROOT, WORKFLOW), "utf8"), "E2E_DB_NOT_INPUTS");

  it("danh sach cua e2e-db co trong ci.yml", () => {
    expect(list.split(" ").length).toBeGreaterThan(10);
  });

  let rows: string[] = [];
  beforeAll(() => {
    rows = matrixProblems(list);
  }, 120_000);

  it.each(MATRIX.map(([file, want], i) => [file, want, i] as const))(
    "%s: khoa %s",
    (_file, _want, i) => {
      expect(rows).toHaveLength(MATRIX.length);
      expect(rows[i]).toBe("");
    },
  );

  it("pha: danh sach them tests/** thi tests/e2e/a.spec.ts bat duoc", { timeout: 120_000 }, () => {
    const red = matrixProblems(`${list} tests/**`).filter(Boolean);
    expect(red).toContain("AC-2 HONG: tests/e2e/a.spec.ts expected key change, got same");
  });
});

/** The code `make ci-db` runs (db/scripts/ci-db.sh): its scripts, tests, the tools they import or call, configurations. */
const CI_DB_CODE = [
  "db/scripts",
  "tests/e2e-db",
  "tests/db",
  "tests/support",
  "tests/e2e/screens/screens.spec.ts",
  "tests/e2e/cong-chay.ts",
  "tests/e2e/gac-hydration.ts",
  "tests/e2e/phone-list.ts",
  "tests/e2e/sua-trang.ts",
  "tests/e2e/do-diem-anh.ts",
  "tools/e2e_templates",
  // vai-man.ts calls buttons.py, which imports registry.py and repo_ontology.py; the other coverage tools
  // (lifecycle.py, check.py) run under make check, not under ci-db.
  "tools/coverage_matrix/buttons.py",
  "tools/coverage_matrix/registry.py",
  "tools/repo_ontology.py",
  "tools/deploy",
  "playwright.config.ts",
  "playwright.db.config.ts",
  "vitest.db.config.ts",
  // The app the browser tests start (next dev) and its build configuration.
  "src",
  "next.config.ts",
  "postcss.config.mjs",
];
// Not called by ci-db.sh: the lane rebuild of row 1s and the reader of CI runs, which reads the workflow itself.
const NOT_RUN = new Set(["db/scripts/ci-thu.sh", "db/scripts/ci-that.mjs"]);
const LITERAL =
  /["'`](?:\.\.\/)*((?:design|ontology|docs|tools|governance|\.claude|\.github)\/[A-Za-z0-9_.\-/]+)/g;
const CODE = /\.(ts|tsx|mjs|cjs|js|sh|py)$/;

function codeFiles(rel: string): string[] {
  const full = join(ROOT, rel);
  if (!statSync(full).isDirectory()) return [rel];
  return readdirSync(full, { recursive: true, encoding: "utf8" })
    .map((f) => join(rel, f))
    .filter((f) => CODE.test(f) && !f.includes("node_modules") && !f.includes("__pycache__"));
}

// A folder named alone, joined later (join(ROOT, "docs", x)), escapes the path scan; each one is listed with the path
// it builds, and that path must be an input. Written before the run.
const SEGMENT = /["'`](design|docs|governance|\.claude|\.github)["'`]/g;
const SEGMENTS_KNOWN: Record<string, string> = {
  "tools/deploy/so-tay-khop.test.ts:docs": "docs/van-hanh/README.md",
};

/** Folders named alone in the code ci-db runs that are not in SEGMENTS_KNOWN. */
function unknownSegments(): string[] {
  const out: string[] = [];
  for (const file of CI_DB_CODE.flatMap(codeFiles).filter((f) => !NOT_RUN.has(f))) {
    for (const m of readFileSync(join(ROOT, file), "utf8").matchAll(SEGMENT)) {
      if (!SEGMENTS_KNOWN[`${file}:${m[1]}`])
        out.push(`AC-3 HONG: ${file} names the folder ${m[1]} alone`);
    }
  }
  return out;
}

/** Every repository path named in the code ci-db runs that the list calls not an input. */
function readButNotInput(list: string, extra: string[] = []): string[] {
  const paths = new Set<string>(extra);
  for (const file of CI_DB_CODE.flatMap(codeFiles).filter((f) => !NOT_RUN.has(f))) {
    for (const m of readFileSync(join(ROOT, file), "utf8").matchAll(LITERAL))
      paths.add(m[1]!.replace(/[./]+$/, ""));
  }
  const out = spawnSync(
    "python3",
    [
      "-c",
      "import sys;sys.path.insert(0,'tools');import ci_inputs as c;p=sys.argv[1].split();[print(x) for x in sys.argv[2:] if c.is_not_input(x,p)]",
      list,
      ...paths,
    ],
    { cwd: ROOT, encoding: "utf8" },
  );
  if (out.status !== 0) throw new Error(out.stderr);
  return out.stdout
    .split("\n")
    .filter(Boolean)
    .map((p) => `AC-3 HONG: ${p}`);
}

describe("moi duong ma ci-db doc la dau vao (AC-3)", () => {
  // Read at collection: the shared `workflow` is set in beforeAll.
  const list = envValue(readFileSync(join(ROOT, WORKFLOW), "utf8"), "E2E_DB_NOT_INPUTS");

  it("quet dung ma ci-db chay, va khong duong nao khop danh sach", () => {
    expect(CI_DB_CODE.flatMap(codeFiles).length).toBeGreaterThan(50);
    expect(readButNotInput(list)).toEqual([]);
    expect(unknownSegments()).toEqual([]);
    expect(readButNotInput(list, Object.values(SEGMENTS_KNOWN))).toEqual([]);
  });

  it("pha: danh sach them design/states.md thi bat duoc", () => {
    expect(readButNotInput(`${list} design/states.md`)).toContain("AC-3 HONG: design/states.md");
  });
});

describe("main luon chay e2e-db, PR nhap van bo qua (AC-4)", () => {
  const RESTORE =
    /- name: Look for a green run with the same inputs\n {8}id: earlier\n {8}if: github\.event_name == 'pull_request'\n/;

  /** Why e2e-db would not run in full on a push to main, or "" when it does. */
  function pushProblem(text: string): string {
    const block = job(text, "e2e-db");
    if (
      !/^ {4}if: github\.event_name != 'pull_request' \|\| !github\.event\.pull_request\.draft$/m.test(
        block,
      )
    )
      return "AC-4 HONG: e2e-db condition changed";
    if (!RESTORE.test(block)) return "AC-4 HONG: e2e-db looks for a green run on push";
    return "";
  }

  it("viec chay o push len main va PR roi nhap; buoc tim luot xanh chi o pull_request", () => {
    expect(pushProblem(workflow)).toBe("");
  });

  it("pha: bo dieu kien cua buoc tim luot xanh thi bat duoc", () => {
    const block = job(workflow, "e2e-db");
    const copy = workflow.replace(
      block,
      block.replace(
        "        id: earlier\n        if: github.event_name == 'pull_request'\n",
        "        id: earlier\n",
      ),
    );
    expect(copy).not.toBe(workflow);
    expect(pushProblem(copy)).toBe("AC-4 HONG: e2e-db looks for a green run on push");
  });
});

describe("tran cua e2e-db 90 phut (AC-5)", () => {
  /** Why the e2e-db ceiling is not 90 minutes, or "". */
  function ceilingProblem(text: string): string {
    const m = /^ {4}timeout-minutes: (\d+)$/m.exec(job(text, "e2e-db"));
    return m?.[1] === "90" ? "" : `AC-5 HONG: e2e-db ceiling ${m?.[1] ?? "none"}, want 90`;
  }

  it("ci.yml mang tran 90; ban va da ky cua ci-co-postgres van 60", () => {
    expect(ceilingProblem(workflow)).toBe("");
    expect(agreed(/^ +timeout-minutes: *(\d+) *$/)).toBe("60");
  });

  it("pha: ban sao tran 60 thi bat duoc", () => {
    const copy = workflow.replace("    timeout-minutes: 90\n", "    timeout-minutes: 60\n");
    expect(copy).not.toBe(workflow);
    expect(ceilingProblem(copy)).toBe("AC-5 HONG: e2e-db ceiling 60, want 90");
  });
});

// Row e2e-db-release-pr (owner, 2026-12-02, Hỏi-1 «làm»): the release manifest and .repo-setup.json are not inputs, and a
// pull request whose merge commit has the same e2e-db inputs as the main it merges into (the merge commit's first parent)
// does not run the heavy steps. Blocks «(PH-n)» map to _acceptance/e2e-db-release-pr/contract.md AC-n.

describe("tools/deploy van la dau vao cua e2e-db (AC-2, PH-1)", () => {
  const list = envValue(readFileSync(join(ROOT, WORKFLOW), "utf8"), "E2E_DB_NOT_INPUTS");

  it("pha: danh sach them tools/deploy/** thi len-ban.mjs bat duoc", { timeout: 120_000 }, () => {
    const red = matrixProblems(`${list} tools/deploy/**`).filter(Boolean);
    expect(red).toContain("AC-2 HONG: tools/deploy/len-ban.mjs expected key change, got same");
  });
});

describe("quet chuoi voi danh sach moi (AC-3, PH-2)", () => {
  const list = envValue(readFileSync(join(ROOT, WORKFLOW), "utf8"), "E2E_DB_NOT_INPUTS");

  it("pha: danh sach them tools/deploy/** thi quet chuoi bat duoc", () => {
    expect(readButNotInput(`${list} tools/deploy/**`)).toContain(
      "AC-3 HONG: tools/deploy/len-ban.mjs",
    );
  });
});

/** The steps of the e2e-db job, comment lines set aside, each from its `      - ` line to the next. */
function stepTexts(text: string): string[] {
  const out: string[] = [];
  for (const line of job(text, "e2e-db").split("\n")) {
    if (/^\s*#/.test(line)) continue;
    if (/^ {6}- /.test(line)) out.push(line);
    else if (out.length > 0) out[out.length - 1] += `\n${line}`;
  }
  return out;
}

const MAIN_NAME = /^ {6}- name: Same inputs as main$/m;
const MAIN_IF =
  /^ {8}if: github\.event_name == 'pull_request' && steps\.earlier\.outputs\.cache-hit != 'true'$/m;
const MAIN_KEY = 'python3 tools/ci_inputs.py key --rev "$parent" --not-inputs "$E2E_DB_NOT_INPUTS"';
const MAIN_GUARD = 'git diff --quiet "$parent" HEAD -- .github/workflows/ci.yml';
const SUMMARY =
  "e2e-db not run: no input changed from main $parent; see the e2e-db run of main for that commit.";

/** Why the main step is not as agreed, or "". */
function mainStepProblem(text: string): string {
  const all = stepTexts(text);
  const mains = all.filter((s) => MAIN_NAME.test(s) || /^ {8}id: main$/m.test(s));
  if (mains.some((s) => /base[._]sha/.test(s))) return "PH-3 HONG: the main step reads base.sha";
  if (mains.length !== 1) return `PH-3 HONG: ${mains.length} main steps`;
  const step = mains[0]!;
  const at = all.indexOf(step);
  const earlier = all.findIndex((s) => /^ {8}id: earlier$/m.test(s));
  const node = all.findIndex((s) => s.includes("uses: actions/setup-node@"));
  if (!(earlier >= 0 && earlier < at && at < node))
    return "PH-3 HONG: the main step is out of place";
  if (!MAIN_NAME.test(step) || !/^ {8}id: main$/m.test(step)) return "PH-3 HONG: name or id";
  if (!MAIN_IF.test(step)) return "PH-3 HONG: the main step condition";
  if (!step.includes("git cat-file -p HEAD"))
    return "PH-3 HONG: the main step does not read the merge commit";
  if (!step.includes(MAIN_KEY))
    return "PH-3 HONG: the main step does not key with E2E_DB_NOT_INPUTS";
  if (!step.includes(MAIN_GUARD))
    return "PH-3 HONG: the main step does not refuse a change to ci.yml";
  return "";
}

/** The step that holds `id: main` in a workflow text, with its comment lines set aside. */
function mainStepCopy(text: string, edit: (step: string) => string): string {
  const step = stepTexts(text).find((s) => /^ {8}id: main$/m.test(s));
  if (!step) throw new Error("no main step");
  const copy = text.replace(step, edit(step));
  if (copy === text) throw new Error("the break copy changed nothing");
  return copy;
}

// Split so tests/ci-ban-sao-nong.test.ts does not read the text as a history call: it runs only in the temporary clone.
const PARENT_LINE = ["parent=$(git", "cat-file -p HEAD | sed -n 's/^parent //p' | head -n 1)"].join(
  " ",
);

describe("buoc so voi main: hinh (PH-3)", () => {
  it("dung mot buoc, sau buoc tim luot xanh, truoc setup-node, doc cha thu nhat va chan doi ci.yml", () => {
    expect(mainStepProblem(workflow)).toBe("");
  });

  it("pha: ban sao doc base.sha thi bat duoc", () => {
    const copy = mainStepCopy(workflow, (s) =>
      s.replace(PARENT_LINE, 'parent="${{ github.event.pull_request.base.sha }}"'),
    );
    expect(mainStepProblem(copy)).toBe("PH-3 HONG: the main step reads base.sha");
  });
});

/** Why a step after the main step would run after it reported same, or "". */
function skipProblem(text: string): string {
  const all = stepTexts(text);
  const at = all.findIndex((s) => /^ {8}id: main$/m.test(s));
  if (at < 0) return "PH-4 HONG: no main step";
  if (!all[at]!.includes(SUMMARY)) return "PH-4 HONG: the summary line";
  if (!all[at]!.includes('echo "same=true" >> "$GITHUB_OUTPUT"'))
    return "PH-4 HONG: no same output";
  const after = all.slice(at + 1);
  if (after.length !== 6) return `PH-4 HONG: ${after.length} steps after the main step, want 6`;
  for (const s of after) {
    const cond = /^ {6}- if: (.+)$/m.exec(s)?.[1] ?? /^ {8}if: (.+)$/m.exec(s)?.[1] ?? "";
    if (!cond.includes("steps.main.outputs.same != 'true'")) {
      return /Record the green run|actions\/cache\/save/.test(s)
        ? "PH-4 HONG: Record or save runs after a skip"
        : "PH-4 HONG: a heavy step runs after a skip";
    }
  }
  return "";
}

describe("buoc nang khong chay, khong ghi luot xanh sau khi trung main (PH-4)", () => {
  it("sau buoc main: setup-node, npm ci, playwright, make ci-db, ghi, luu deu mang dieu kien", () => {
    expect(skipProblem(workflow)).toBe("");
  });

  it("pha: bo dieu kien o buoc luu cache thi bat duoc", () => {
    const save = stepTexts(workflow).find((s) => s.includes("actions/cache/save@"))!;
    const copy = workflow.replace(save, save.replace(" && steps.main.outputs.same != 'true'", ""));
    expect(copy).not.toBe(workflow);
    expect(skipProblem(copy)).toBe("PH-4 HONG: Record or save runs after a skip");
  });
});

/** The `run: |` body of the main step, as GitHub runs it. */
function mainScript(text: string): string {
  const step = stepTexts(text).find((s) => /^ {8}id: main$/m.test(s));
  if (!step) throw new Error("no main step");
  const lines = step.split("\n");
  const at = lines.indexOf("        run: |");
  if (at < 0) throw new Error("the main step has no run block");
  return `${lines
    .slice(at + 1)
    .map((l) => l.slice(10))
    .join("\n")
    .trimEnd()}\n`;
}

type Case = "a" | "b" | "c" | "d" | "e" | "f";
type Outcome = { got: "same" | "run"; status: number; out: string; summary: string; main: string };

function git(cwd: string, ...args: string[]): string {
  return sh(cwd, "git", [
    "-c",
    "user.name=t",
    "-c",
    "user.email=t@example.invalid",
    "-c",
    "commit.gpgsign=false",
    "-c",
    "core.hooksPath=/dev/null",
    ...args,
  ]);
}

/**
 * One case on a temporary repository with a remote: main, a pull request branch, the merge commit CI checks out, a
 * shallow clone of it over file:// (as actions/checkout), then the main step's script run in that clone. Real
 * tools/ci_inputs.py, the workflow of the case's merge commit.
 */
function runMainStep(c: Case, script: string): Outcome {
  const src = tempDir(`e2e-db-main-${c}-`);
  const put = (file: string, body: string) => {
    mkdirSync(dirname(join(src, file)), { recursive: true });
    writeFileSync(join(src, file), body);
  };
  git(src, "init", "-q", "-b", "main");
  put("tools/ci_inputs.py", readFileSync(CI_INPUTS, "utf8"));
  put(WORKFLOW, readFileSync(join(ROOT, WORKFLOW), "utf8"));
  put("src/a.ts", "v1\n");
  put("tests/e2e/a.spec.ts", "v1\n");
  put("CHANGELOG.md", "v1\n");
  put(".release-please-manifest.json", '{".": "0.1.0"}\n');
  put(".repo-setup.json", "{}\n");
  git(src, "add", "-A");
  git(src, "commit", "-q", "-m", "base");
  const base = git(src, "rev-parse", "HEAD");
  git(src, "checkout", "-q", "-b", "pr");
  if (c === "a" || c === "d" || c === "e") {
    put(".release-please-manifest.json", '{".": "0.2.0"}\n');
    put("CHANGELOG.md", "v2\n");
  }
  if (c === "b") put(".repo-setup.json", '{"v": 2}\n');
  if (c === "c") put("tests/e2e/a.spec.ts", "v2\n");
  if (c === "f") {
    const ci = readFileSync(join(src, WORKFLOW), "utf8");
    const wider = ci.replace(
      "    wiki/** *.md _acceptance/** LO-TRINH.html",
      "    wiki/** *.md _acceptance/** LO-TRINH.html src/**",
    );
    if (wider === ci) throw new Error("case f changed nothing");
    put(WORKFLOW, wider);
    put("src/a.ts", "v2\n");
  }
  git(src, "add", "-A");
  git(src, "commit", "-q", "-m", "pr");
  git(src, "checkout", "-q", "main");
  if (c === "d") {
    put("src/a.ts", "v2\n");
    git(src, "add", "-A");
    git(src, "commit", "-q", "-m", "main moves after base.sha");
  }
  const main = git(src, "rev-parse", "HEAD");
  git(src, "checkout", "-q", "-b", "merge");
  git(src, "merge", "-q", "--no-ff", "-m", "merge", "pr");
  const clone = tempDir(`e2e-db-main-${c}-clone-`);
  rmSync(clone, { recursive: true, force: true });
  git(ROOT, "clone", "-q", "--depth", "1", "--branch", "merge", `file://${src}`, clone);
  if (c === "e") git(clone, "remote", "set-url", "origin", `file://${src}-gone`);
  const list = envValue(readFileSync(join(clone, WORKFLOW), "utf8"), "E2E_DB_NOT_INPUTS");
  const key = `heavy-ok-e2e-db-${sh(clone, "python3", ["tools/ci_inputs.py", "key", "--not-inputs", list])}`;
  const body = script.replaceAll("${{ github.event.pull_request.base.sha }}", base);
  if (body.includes("${{")) throw new Error("the script still holds an expression");
  const out = join(src, ".git", "github-output");
  const summary = join(src, ".git", "github-step-summary");
  writeFileSync(out, "");
  writeFileSync(summary, "");
  const r = spawnSync("bash", ["-e", "-c", body], {
    cwd: clone,
    encoding: "utf8",
    env: {
      ...process.env,
      GITHUB_OUTPUT: out,
      GITHUB_STEP_SUMMARY: summary,
      E2E_DB_NOT_INPUTS: list,
      KEY: key,
    },
  });
  const same = r.status === 0 && readFileSync(out, "utf8").split("\n").includes("same=true");
  return {
    got: same ? "same" : "run",
    status: r.status ?? -1,
    out: `${r.stdout}${r.stderr}`,
    summary: readFileSync(summary, "utf8"),
    main,
  };
}

const CASES: [Case, "same" | "run"][] = [
  ["a", "same"],
  ["b", "same"],
  ["c", "run"],
  ["d", "same"],
  ["e", "run"],
  ["f", "run"],
];

/** The pinned messages of one case, "" when it behaves as written. */
function caseProblems(c: Case, want: "same" | "run", o: Outcome): string[] {
  const out: string[] = [];
  if (o.got !== want) out.push(`PH-5 HONG: (${c}) expected ${want}, got ${o.got}`);
  if (want === "run" && o.status !== 0) out.push(`PH-5 HONG: (${c}) exit ${o.status}`);
  if (want === "same" && o.got === "same") {
    const line = SUMMARY.replace("$parent", o.main);
    if (!o.summary.includes(line)) out.push(`PH-5 HONG: (${c}) summary line missing`);
  }
  if (c === "e" && !o.out.includes("e2e-db runs: cannot read main"))
    out.push("PH-5 HONG: (e) no 'cannot read main' line");
  return out;
}

describe("buoc so voi main chay that tren ban nong (PH-5)", () => {
  const text = readFileSync(join(ROOT, WORKFLOW), "utf8");
  const outcomes = new Map<Case, Outcome>();
  beforeAll(() => {
    const script = mainScript(text);
    for (const [c] of CASES) outcomes.set(c, runMainStep(c, script));
  }, 120_000);

  it.each(CASES)("(%s): %s", (c, want) => {
    expect(caseProblems(c, want, outcomes.get(c)!)).toEqual([]);
  });

  it("pha: so voi base.sha thi (d) bat duoc", { timeout: 60_000 }, () => {
    const copy = mainStepCopy(text, (s) =>
      s.replace(PARENT_LINE, 'parent="${{ github.event.pull_request.base.sha }}"'),
    );
    expect(caseProblems("d", "same", runMainStep("d", mainScript(copy)))).toContain(
      "PH-5 HONG: (d) expected same, got run",
    );
  });

  it(
    "pha: doc cha bang git rev-parse HEAD^1 thi (a) bat duoc tren ban nong",
    { timeout: 60_000 },
    () => {
      const copy = mainStepCopy(text, (s) =>
        s.replace(PARENT_LINE, "parent=$(git rev-parse HEAD^1)"),
      );
      expect(caseProblems("a", "same", runMainStep("a", mainScript(copy)))).toContain(
        "PH-5 HONG: (a) expected same, got run",
      );
    },
  );

  it("pha: bo chot PR doi ci.yml thi (f) bat duoc", { timeout: 60_000 }, () => {
    const copy = mainStepCopy(text, (s) =>
      s.replace(/^ {10}if ! git diff --quiet[^\n]*\n(?: {12}[^\n]*\n)+ {10}fi\n/m, ""),
    );
    expect(caseProblems("f", "run", runMainStep("f", mainScript(copy)))).toContain(
      "PH-5 HONG: (f) expected run, got same",
    );
  });
});

/** Why the main step would run on a push to main, or "". */
function pushRunsMain(text: string): string {
  const step = stepTexts(text).find((s) => /^ {8}id: main$/m.test(s));
  if (!step) return "PH-6 HONG: no main step";
  return /^ {8}if: github\.event_name == 'pull_request' && /m.test(step)
    ? ""
    : "PH-6 HONG: the main step runs on push";
}

describe("main luon chay tron: buoc so voi main chi o pull_request (PH-6)", () => {
  it("dieu kien cua buoc main bat dau bang pull_request", () => {
    expect(pushRunsMain(workflow)).toBe("");
  });

  it("pha: bo dieu kien pull_request thi bat duoc", () => {
    const copy = mainStepCopy(workflow, (s) =>
      s.replace("if: github.event_name == 'pull_request' && ", "if: "),
    );
    expect(pushRunsMain(copy)).toBe("PH-6 HONG: the main step runs on push");
  });
});
