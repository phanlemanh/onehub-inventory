// Row ZL-8a: what each grading command starts (_acceptance/ket-ban-va-nhan-tin-khach/rang/chay.sh) is among the `paths` of
// its eval. A signed record is asked again only when one of those files changes, so a test left out could lose an assertion
// and the evidence would still count as new. It reads this record alone; the scenes those tests share with other rows are asked for
// by `chay.sh kiem` before a round, so no later row turns this test red. Every program is a stand-in here that writes down what it was given.
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { delimiter, dirname, join } from "node:path";

import { beforeAll, describe, expect, it, vi } from "vitest";

import { tempDir } from "./support/temp-dir";

const RECORD = "_acceptance/ket-ban-va-nhan-tin-khach";
const SCRIPT = `${RECORD}/rang/chay.sh`;
/** The Postgres of each measure: those of one wait for each other, the others run beside them. */
const LANES: Record<string, string> = {
  E1: "zl8ad|5754",
  E2: "zl8ac|5753",
  E3: "zl8ab|5752",
  E4: "zl8a|5751",
  E5: "zl8ac|5753",
  E6: "zl8ad|5754",
  E7: "zl8ac|5753",
  E8: "zl8ab|5752",
  E9: "zl8ad|5754",
  E10: "zl8a|5751",
  E11: "zl8a|5751",
  E12: "zl8a|5751",
  E15: "zl8a|5751",
  E16: "zl8a|5751",
};
const CASES = Object.keys(LANES);

let dir: string;
beforeAll(() => {
  dir = tempDir("khach-lenh-cham-");
  // One line for each call; the call whose number is in RED ends with 1.
  const body = `#!/bin/sh
echo "$*" >> "$CALLS"
echo "$DATABASE_URL|$MIGRATE_DATABASE_URL|$MIGRATIONS_DIR|$DB_LANE|$DB_PORT|$NO_COLOR" >> "$CALLS.env"
[ "$(wc -l < "$CALLS" | tr -d ' ')" = "$RED" ] && exit 1
exit 0
`;
  for (const name of ["npx", "node", "make", "python3", "bash"]) {
    writeFileSync(join(dir, name), body);
    chmodSync(join(dir, name), 0o755);
  }
});

function run(id: string, red = 0, tree = ".", env: Record<string, string> = {}) {
  const log = join(dir, "calls");
  writeFileSync(log, "");
  writeFileSync(`${log}.env`, "");
  const { status, stderr } = spawnSync("/bin/bash", [join(tree, SCRIPT), id], {
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: `${dir}${delimiter}${process.env["PATH"]}`,
      CALLS: log,
      RED: String(red),
      ...env,
    },
  });
  const lines = (file: string) => readFileSync(file, "utf8").split("\n").filter(Boolean);
  return { status, stderr, calls: lines(log), settings: lines(`${log}.env`) };
}

const evals = readFileSync(`${RECORD}/evals.yaml`, "utf8").split(/^(?= {2}- id: )/m);
/** As the kit reads them (pathGlobToRe): two stars take any folders, or none; one star stays inside a folder. */
const asKit = (glob: string) =>
  new RegExp(
    `^${glob.replace(/\*\*\/?|[*?]|[.()+^$[\]{}|\\]/g, (c) =>
      c.startsWith("**") ? ".*" : c === "*" ? "[^/]*" : c === "?" ? "[^/]" : `\\${c}`,
    )}$`,
  );
function watched(id: string): RegExp[] {
  const block = evals.find((text) => text.startsWith(`  - id: ${id}\n`))!;
  const list = block.split("\n    paths: [")[1]!.split("]\n")[0]!;
  return [...list.matchAll(/"([^"]+)"/g)].map(([, glob]) => {
    expect(glob, `${id}: all tests at once make the record old with every other row`).not.toMatch(
      /^tests\/(\w[\w-]*\/)?\*+$/,
    );
    return asKit(glob!);
  });
}

it("reads a pattern as the kit does", () => {
  const kit = (glob: string, file: string) => asKit(glob).test(file);
  expect(kit("tests/**/gui-*", "tests/gui-a.test.ts")).toBe(true);
  expect(kit("tests/**/gui-*", "tests/db/gui-a.test.ts")).toBe(true);
  expect(kit("src/*.ts", "src/modules/a.ts")).toBe(false);
  expect(kit("src/app/[id]/**", "src/app/[id]/route.ts")).toBe(true);
});

describe.each(CASES)("chay.sh %s", (id) => {
  // A round starts it in a new shell, on a machine where somebody may have named a database of theirs.
  it("sets what it needs by itself, and never reads somebody else's database", () => {
    for (const name of ["DB_LANE", "DB_PORT", "NO_COLOR"]) vi.stubEnv(name, undefined);
    const theirs = "postgres://their-own";
    const { status, settings } = run(id, 0, ".", {
      DATABASE_URL: theirs,
      MIGRATE_DATABASE_URL: theirs,
      MIGRATIONS_DIR: "their-own",
    });
    vi.unstubAllEnvs();
    expect(status).toBe(0);
    expect([...new Set(settings)]).toEqual([`|||${LANES[id]}|1`]);
  });

  it("is asked again when a test it runs changes", () => {
    const words = run(id).calls.flatMap((call) => call.split(" "));
    const files = [SCRIPT, ...words.filter((word) => /\.\w+$/.test(word))];
    expect(files.length).toBeGreaterThan(1);
    const globs = watched(id);
    expect(
      files.filter((file) => !globs.some((glob) => glob.test(file))),
      `${id} runs these and is not asked again when they change`,
    ).toEqual([]);
  });

  it("is asked again when a file its breaks are cut into changes", () => {
    const { status, stdout } = spawnSync(process.execPath, [`${RECORD}/rang/pha.mjs`, "tep", id], {
      encoding: "utf8",
    });
    expect(status).toBe(0);
    // Two have no break in the code: the trial with the real Zalo, whose test holds them, and the report of the paid measure.
    if (!["E11", "E16"].includes(id)) expect(stdout.trim()).not.toBe("");
    const globs = watched(id);
    expect(
      stdout.split("\n").filter((file) => file && !globs.some((glob) => glob.test(file))),
      `${id} breaks these and is not asked again when they change`,
    ).toEqual([]);
  });

  it("is red when any one of the commands it starts is, and starts nothing after it", () => {
    const whole = run(id);
    expect(whole.status, whole.stderr).toBe(0);
    for (const n of whole.calls.keys()) {
      const { status, calls } = run(id, n + 1);
      expect(status, `green although this was red: ${whole.calls[n]}`).not.toBe(0);
      expect(calls).toEqual(whole.calls.slice(0, n + 1));
    }
  });

  // Vitest passes over a file that is not there as long as it is given one that is, and ends with 0.
  it("starts nothing when any one of its test files is gone", () => {
    const words = run(id).calls.flatMap((call) => call.split(" "));
    const tests = words.filter((word) => /^(src|tests)\//.test(word) && existsSync(word));
    expect(tests).not.toEqual([]);
    const tree = tempDir("khach-thieu-tep-");
    for (const file of [SCRIPT, ...tests]) {
      mkdirSync(dirname(join(tree, file)), { recursive: true });
      cpSync(file, join(tree, file), { recursive: true });
    }
    expect(run(id, 0, tree).status, "red with every file there").toBe(0);
    for (const file of tests) {
      rmSync(join(tree, file), { recursive: true });
      const { status, stderr, calls } = run(id, 0, tree);
      expect({ status, calls }, `${file} is gone`).toEqual({ status: 1, calls: [] });
      expect(stderr).toContain(`${id}: ${file} is missing`);
      cpSync(file, join(tree, file), { recursive: true });
    }
  });
});

// A break cut into a body that a later migration replaced changes nothing that runs: it still finds its words, and its test stays
// green or is red for another reason. Nineteen breaks of row ZL-4 had died like that and were still said to fit.
describe("pha.mjs vua", () => {
  it("names the breaks whose function or row rule a later migration replaced", () => {
    const tree = tempDir("khach-than-cu-");
    const ask = (...args: string[]) =>
      spawnSync(process.execPath, [join(tree, RECORD, "rang/pha.mjs"), ...args], {
        encoding: "utf8",
      });
    const copy = (path: string) => {
      mkdirSync(dirname(join(tree, path)), { recursive: true });
      cpSync(path, join(tree, path), { recursive: true });
    };
    for (const path of [`${RECORD}/rang`, "db/migrations"]) copy(path);
    for (const id of CASES) for (const f of ask("tep", id).stdout.split("\n")) if (f) copy(f);
    const plant = (sql: string) => {
      writeFileSync(join(tree, "db/migrations/999_sau.sql"), sql);
      const { status, stderr } = ask("vua");
      return { status, said: stderr.split("\n").filter((line) => line.includes("999_sau.sql")) };
    };
    expect(plant("-- nothing").said).toEqual([]);
    const body = "language sql as $f$ select null::uuid $f$;";
    const fn = plant(
      `create or replace function app.messaging_place_task() returns uuid\n  ${body}`,
    );
    expect(fn).toMatchObject({ status: 1 });
    expect(fn.said.join()).toContain("app.messaging_place_task");
    const rule = "conversation_entries_read_by_permission on conversation_entries";
    const policy = plant(`drop policy ${rule};\ncreate policy ${rule} using (true);`);
    expect(policy).toMatchObject({ status: 1 });
    expect(policy.said.join()).toContain("conversation_entries_read_by_permission");
  });
});
