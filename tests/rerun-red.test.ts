// Row 1w (_acceptance/bo-thu-dang-nhap-duoi-tran, AC-9, AC-10): the generic part of «rerun only the red tests» —
// tools/rerun_red/red_list.mjs reads Playwright and Vitest JSON reports and prints the red tests, fetch_run.mjs downloads
// the report artifacts of one CI run. Both run here as commands on reports written in a temporary folder.
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  cpSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { readLate } from "./support/read-late";
import { tempDir } from "./support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TOOLS = join(ROOT, "tools/rerun_red");

/** A Playwright JSON report: one passed, one flaky and one red test, the red one inside a describe. */
const playwright = {
  config: { rootDir: "/x" },
  suites: [
    {
      title: "a.spec.ts",
      file: "a.spec.ts",
      specs: [
        {
          title: "green",
          file: "a.spec.ts",
          line: 3,
          tests: [{ projectName: "p1", status: "expected" }],
        },
      ],
      suites: [
        {
          title: "S",
          file: "a.spec.ts",
          specs: [
            {
              title: "t",
              file: "a.spec.ts",
              line: 7,
              tests: [
                { projectName: "p1", status: "unexpected" },
                { projectName: "p2", status: "flaky" },
                { projectName: "p3", status: "skipped" },
              ],
            },
          ],
        },
      ],
    },
  ],
};

/** A Vitest JSON report: one passed and one failed assertion. */
const vitest = (root: string) => ({
  numTotalTests: 2,
  testResults: [
    {
      name: join(root, "x.test.ts"),
      assertionResults: [
        { ancestorTitles: ["S"], title: "ok", fullName: "S ok", status: "passed" },
        {
          ancestorTitles: ["S"],
          title: "bad",
          fullName: "S bad",
          status: "failed",
          location: { line: 12, column: 3 },
        },
      ],
    },
  ],
});

const run = (cmd: string, args: string[], cwd: string, env: Record<string, string> = {}) =>
  spawnSync(process.execPath, [join(TOOLS, cmd), ...args], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, ...env },
  });

describe("red_list (1W-9)", () => {
  it("prints one line per red test, flaky and skipped are not red", () => {
    const d = tempDir("rerun-red-");
    mkdirSync(join(d, "e2e-db-part"));
    writeFileSync(join(d, "e2e-db-part/pw.json"), JSON.stringify(playwright));
    writeFileSync(join(d, "vt.json"), JSON.stringify(vitest(d)));
    writeFileSync(join(d, "other.json"), JSON.stringify({ hello: 1 }));
    const r = run("red_list.mjs", [d], d);
    expect(r.status).toBe(0);
    expect(r.stdout.trim().split("\n").sort()).toEqual(
      [
        "playwright\tp1\ta.spec.ts:7\tS › t\ta.spec.ts",
        "vitest\t\tx.test.ts:12\tS > bad\tx.test.ts",
      ].sort(),
    );
  });

  it("names the test file that runs a test declared in a shared module", () => {
    const d = tempDir("rerun-red-");
    const shared = structuredClone(playwright);
    shared.suites[0]!.suites![0]!.specs[0]!.file = "../../shared/suite.ts";
    shared.suites[0]!.suites![0]!.specs[0]!.line = 116;
    writeFileSync(join(d, "pw.json"), JSON.stringify(shared));
    const r = run("red_list.mjs", [d], d);
    expect(r.stdout.trim()).toBe("playwright\tp1\t../../shared/suite.ts:116\tS › t\ta.spec.ts");
  });

  it("a green report prints nothing and exits 0", () => {
    const d = tempDir("rerun-red-");
    const green = structuredClone(playwright);
    green.suites[0]!.suites![0]!.specs[0]!.tests[0]!.status = "expected";
    writeFileSync(join(d, "pw.json"), JSON.stringify(green));
    const r = run("red_list.mjs", [d], d);
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("");
  });

  it("a folder without any report exits 2", () => {
    const d = tempDir("rerun-red-");
    writeFileSync(join(d, "other.json"), "{}");
    const r = run("red_list.mjs", [d], d);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("red_list: no Playwright or Vitest report in");
  });

  describe("a slow reader gets every red test", () => {
    const MANY = 10_000;
    /** A folder with one report of MANY red tests. */
    function manyRed() {
      const d = tempDir("rerun-red-");
      const report = vitest(d);
      const one = report.testResults[0]!.assertionResults[1]!;
      report.testResults[0]!.assertionResults = Array.from({ length: MANY }, (_, i) => ({
        ...one,
        title: `bad ${i}`,
      }));
      writeFileSync(join(d, "vt.json"), JSON.stringify(report));
      return d;
    }
    const lines = (text: string) => text.split("\n").filter((l) => l !== "").length;

    it("the command: one line per red test and exit 0", async () => {
      const d = manyRed();
      const r = await readLate([join(TOOLS, "red_list.mjs"), d], d, 3_000);
      expect(lines(r.text)).toBe(MANY);
      expect(r.status).toBe(0);
    }, 30_000);

    it("break: ended with process.exit, red tests go missing and the exit code still says 0", async () => {
      const d = manyRed();
      const source = readFileSync(join(TOOLS, "red_list.mjs"), "utf8");
      const broken = source.replace(
        "process.exitCode = main(process.argv.slice(2));",
        "process.exit(main(process.argv.slice(2)));",
      );
      expect(broken).not.toBe(source);
      const copy = tempDir("rerun-red-");
      writeFileSync(join(copy, "red_list.mjs"), broken);
      const r = await readLate([join(copy, "red_list.mjs"), d], d);
      expect(lines(r.text)).toBeLessThan(MANY);
      expect(r.status).toBe(0);
    }, 30_000);
  });
});

describe("fetch_run (1W-9)", () => {
  /** A fake gh: `run download` creates nothing unless FAKE_GH_MAKE names a file to create in --dir. */
  function fakeGh(d: string): string {
    const gh = join(d, "gh");
    writeFileSync(
      gh,
      [
        "#!/usr/bin/env bash",
        'echo "$@" >> "$(dirname "$0")/gh.log"',
        'dir=""; while [ $# -gt 0 ]; do [ "$1" = "--dir" ] && dir="$2"; shift; done',
        'if [ -n "${FAKE_GH_MAKE:-}" ]; then mkdir -p "$dir/a"; echo "{}" > "$dir/a/$FAKE_GH_MAKE"; exit 0; fi',
        'echo "no valid artifacts found to download" >&2; exit 1',
        "",
      ].join("\n"),
    );
    chmodSync(gh, 0o755);
    return gh;
  }

  it("downloads the artifacts that match into the folder", () => {
    const d = tempDir("rerun-red-");
    const gh = fakeGh(d);
    const out = join(d, "out");
    const r = run("fetch_run.mjs", ["123", "part-*", out], d, {
      RERUN_RED_GH: gh,
      FAKE_GH_MAKE: "r.json",
    });
    expect(r.status).toBe(0);
    expect(readFileSync(join(d, "gh.log"), "utf8")).toContain(
      `run download 123 --pattern part-* --dir ${out}`,
    );
    expect(statSync(join(out, "a/r.json")).isFile()).toBe(true);
  });

  it("no artifact matches: exit 2 with the pinned line", () => {
    const d = tempDir("rerun-red-");
    const r = run("fetch_run.mjs", ["123", "part-*", join(d, "out")], d, {
      RERUN_RED_GH: fakeGh(d),
    });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("fetch_run: no artifact matches part-* in run 123");
  });
});

/** Words of this repository that the generic part must not carry (AC-10). */
const INVENTORY_WORDS = [
  "co-phien",
  "khong-phien",
  "ci-db",
  "postgres",
  "hydration",
  "e2e-db",
  "360",
  "414",
  "1024",
  "1440",
];

/** Every line of the files under `dir` that carries one of the words: `<path>:<line>: <text>`. */
function inventoryWordsIn(dir: string, base = dir): string[] {
  const hits: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      hits.push(...inventoryWordsIn(p, base));
      continue;
    }
    readFileSync(p, "utf8")
      .split("\n")
      .forEach((text, i) => {
        if (INVENTORY_WORDS.some((w) => text.toLowerCase().includes(w)))
          hits.push(`tools/rerun_red/${relative(base, p)}:${i + 1}: ${text.trim()}`);
      });
  }
  return hits;
}

const weaker = (hits: string[]) => (hits.length ? `1W-10 HONG: weaker: ${hits.join(" | ")}` : "");

describe("generic words (1W-10)", () => {
  it("tools/rerun_red carries no word of this repository", () => {
    expect(weaker(inventoryWordsIn(TOOLS))).toBe("");
  });

  it("break: a copy with an Inventory word is caught", () => {
    const d = tempDir("rerun-red-");
    cpSync(TOOLS, d, { recursive: true });
    const f = join(d, "red_list.mjs");
    writeFileSync(f, readFileSync(f, "utf8") + "\n// co-phien\n");
    expect(weaker(inventoryWordsIn(d))).toMatch(
      /^1W-10 HONG: weaker: tools\/rerun_red\/red_list\.mjs:\d+: \/\/ co-phien/,
    );
  });
});
