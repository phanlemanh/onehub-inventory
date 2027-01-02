// Row ZL-8: what each grading command starts (_acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh) is among the `paths` of its eval, it is
// red when any part of it is, it starts nothing when a file is gone, and it needs no setting from outside. The files it names are empty
// stand-ins in a tree of their own here, so this holds before the last of them is written; whether they exist is for `chay.sh kiem`.
import { spawnSync } from "node:child_process";
import { chmodSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";

import { beforeAll, describe, expect, it, vi } from "vitest";

import { tempDir } from "./support/temp-dir";

const RECORD = "_acceptance/gui-can-qua-zalo-cua-san";
const SCRIPT = `${RECORD}/rang/chay.sh`;
/** The Postgres of each measure: those of one wait for each other, the others run beside them. */
const LANES: Record<string, string> = {
  E1: "zl8c|5762",
  E2: "zl8c|5762",
  E3: "zl8b|5761",
  E4: "zl8c|5762",
  E5: "zl8|5603",
  E6: "zl8b|5761",
  E7: "zl8c|5762",
  E8: "zl8|5603",
  E9: "zl8|5603",
  E10: "zl8|5603",
};
const CASES = Array.from({ length: 10 }, (_, n) => `E${n + 1}`);

let dir: string;
let stand: string;
const filesOf = (id: string) =>
  spawnSync("/bin/bash", [SCRIPT, "tep", id], { encoding: "utf8" })
    .stdout.split("\n")
    .filter(Boolean);
const touch = (tree: string, file: string) => {
  mkdirSync(dirname(join(tree, file)), { recursive: true });
  writeFileSync(join(tree, file), "");
};
beforeAll(() => {
  stand = tempDir("gui-can-cay-gia-");
  for (const file of CASES.flatMap(filesOf)) touch(stand, file);
  mkdirSync(dirname(join(stand, SCRIPT)), { recursive: true });
  cpSync(SCRIPT, join(stand, SCRIPT));
  dir = tempDir("gui-can-lenh-cham-");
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

function run(id: string, red = 0, tree = stand, env: Record<string, string> = {}) {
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
    const { status, settings } = run(id, 0, stand, {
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
    const tests = filesOf(id);
    expect(tests).not.toEqual([]);
    for (const file of tests) {
      rmSync(join(stand, file));
      const { status, stderr, calls } = run(id);
      touch(stand, file);
      expect({ status, calls }, `${file} is gone`).toEqual({ status: 1, calls: [] });
      expect(stderr).toContain(`${id}: ${file} is missing`);
    }
  });
});
