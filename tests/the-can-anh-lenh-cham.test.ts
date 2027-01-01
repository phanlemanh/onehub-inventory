// Row ZL-7: the grading command itself (_acceptance/the-can-va-anh-chu-gui/rang/chay.sh). bash stops asking for the end of each
// command inside a function that is called behind `&&`, `||` or `if`, so a red test in the middle of it can end with 0; that
// happened to the commands of two other rows. Here every command it starts is a stand-in that only writes itself down, and
// each one is red once, in every case: the whole has to be red too, and to stop there.
import { spawnSync } from "node:child_process";
import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const SCRIPT = "_acceptance/the-can-va-anh-chu-gui/rang/chay.sh";
const EVALS = ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8", "E9", "E10"];
const CASES = [...EVALS, "anh", "kiem"];

let dir: string;
beforeAll(() => {
  dir = tempDir("the-can-anh-lenh-cham-");
  // A stand-in: one line for each call; the call whose number is in RED ends with 1.
  const body = `#!/bin/sh
echo "$(basename "$0")|\${DATABASE_URL-unset}|$*" >> "$CALLS"
[ "$(wc -l < "$CALLS" | tr -d ' ')" = "$RED" ] && exit 1
exit 0
`;
  for (const name of ["npx", "node", "make", "python3", "bash"]) {
    writeFileSync(join(dir, name), body);
    chmodSync(join(dir, name), 0o755);
  }
});

type Call = { program: string; database: string; args: string };
function run(args: string[], red = 0, script = SCRIPT) {
  const log = join(dir, "calls");
  writeFileSync(log, "");
  const { status, stdout, stderr } = spawnSync("/bin/bash", [script, ...args], {
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: `${dir}${delimiter}${process.env["PATH"]}`,
      DATABASE_URL: "postgres://somebody/else",
      CALLS: log,
      RED: String(red),
    },
  });
  const calls = readFileSync(log, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((text): Call => {
      const [program, database, ...rest] = text.split("|");
      return { program: program!, database: database!, args: rest.join("|") };
    });
  return { status, said: stdout + stderr, calls };
}
const usesDatabase = ({ args }: Call) =>
  /vitest\.db\.config|rang\/playwright\.config|pha\.mjs|cach-ly\.sh/.test(args);

describe.each(CASES)("chay.sh %s", (id) => {
  it("is green when everything it starts is", () => {
    const { status, said, calls } = run([id]);
    expect(calls.length).toBeGreaterThan(0);
    expect(status, said).toBe(0);
  });

  it("is red when any one of them is, and starts nothing after it", () => {
    const whole = run([id]).calls;
    for (const n of whole.keys()) {
      const { status, calls } = run([id], n + 1);
      expect(status, `green although this was red: ${whole[n]!.args}`).not.toBe(0);
      expect(calls, whole[n]!.args).toEqual(whole.slice(0, n + 1));
    }
  });

  it("gives no address of a database to what needs none", () => {
    for (const call of run([id]).calls)
      expect(call.database, call.args).toBe(usesDatabase(call) ? "postgres://somebody/else" : "");
  });
});

it("asks first whether every break still fits, and runs those of the case", () => {
  for (const id of CASES.filter((of) => of !== "anh")) {
    const said = run([id]).calls.map(({ args }) => args);
    expect(said[0], id).toMatch(/pha\.mjs vua$/);
    if (/^E[1-8]$/.test(id)) {
      expect(
        said.filter((args) => args.endsWith(`pha.mjs ${id}`)),
        id,
      ).toHaveLength(1);
      expect(
        said.filter((args) => args.endsWith(`pha.mjs trinh-duyet ${id}`)),
        id,
      ).toHaveLength(1);
    }
  }
});

it("every test a case runs is among the paths its eval watches", () => {
  const evals = readFileSync(SCRIPT.replace("rang/chay.sh", "evals.yaml"), "utf8").split(
    /^(?= {2}- id: )/m,
  );
  for (const id of EVALS) {
    const block = evals.find((text) => text.startsWith(`  - id: ${id}\n`))!;
    const paths = [
      ...block
        .split("\n    paths: [")[1]!
        .split("]\n")[0]!
        .matchAll(/"([^"]+)"/g),
    ];
    // As the gate reads them, in the pattern of a shell `case`: one star crosses a slash, and [id] would be a set of letters.
    const watched = paths.map(([, glob]) => {
      expect(glob, `${id}: square brackets match no folder`).not.toMatch(/[[\]]/);
      return new RegExp(`^${glob!.replace(/[.()+?^$]/g, "\\$&").replace(/\*+/g, ".*")}$`);
    });
    const files = run([id]).calls.flatMap(({ args }) =>
      args.split(" ").filter((word) => /^(src|tests|services|db)\/.*\.\w+$/.test(word)),
    );
    expect(files.length, id).toBeGreaterThan(0);
    expect(
      files.filter((file) => !watched.some((glob) => glob.test(file))),
      `${id} runs these and is not asked again when they change`,
    ).toEqual([]);
  }
});

it("a case nobody wrote is no green", () => {
  for (const args of [[], ["E11"], ["e1"]]) expect(run(args).status).not.toBe(0);
});

it.each([
  ["db the-can-anh-the", "db the-can-anh-the khong-co", "tests/db/khong-co.db.test.ts"],
  ["don_vi src/", "don_vi tests/khong-co.test.ts src/", "tests/khong-co.test.ts"],
  ["man the\n", "man khong-co\n    man the\n", "tests/e2e-db/the-can-anh-khong-co.spec.ts"],
])("a file that is not there is named, and is no green: %s", (from, to, file) => {
  const text = readFileSync(SCRIPT, "utf8");
  expect(text).toContain(from);
  const other = join(dir, "other.sh");
  writeFileSync(other, text.replace(/^cd .*$/m, `cd "${process.cwd()}"`).replace(from, to));
  const { status, said, calls } = run(["E1"], 0, other);
  expect(status, "green without a file it names").not.toBe(0);
  expect(said).toContain(`${file}: not written yet`);
  expect(calls.filter(({ args }) => args.includes("khong-co"))).toEqual([]);
});

it("the measure can fail: the same functions behind `&&` let a red one through", () => {
  const broken = join(dir, "broken.sh");
  writeFileSync(
    broken,
    `set -euo pipefail
two() { node "$1"; node "$2"; }
two first second && echo done
`,
  );
  expect(run([], 1, broken)).toMatchObject({ status: 0, said: "done\n" });
});

it("the table of what has to be red is the one the breaks give", () => {
  const { status, stdout } = spawnSync(
    process.execPath,
    [SCRIPT.replace("chay.sh", "pha.mjs"), "bang"],
    { encoding: "utf8" },
  );
  expect(status).toBe(0);
  const written = readFileSync("_acceptance/the-can-va-anh-chu-gui/chieu-do.md", "utf8");
  expect(written, "write it again: rang/pha.mjs bang").toContain(stdout.trim());
});
