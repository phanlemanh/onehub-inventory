// Row NQ-B: a command of the record names test files, and vitest leaves out without a word one that is not there. Every
// group of rang/chay.sh is run here with `npx` and `node` stood in for, once whole and once without each file it names.
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "../support/temp-dir";

const SCRIPT = "_acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh";
const text = readFileSync(SCRIPT, "utf8");
const groups = /^# Usage: .*<(.+)>$/m.exec(text)![1]!.split("|");

const stubs = tempDir("chay-stubs-");
for (const name of ["npx", "node"])
  writeFileSync(join(stubs, name), `#!/bin/sh\necho "${name} $*"\n`, { mode: 0o755 });

function run(root: string, group: string) {
  const { status, stdout, stderr } = spawnSync("bash", [join(root, SCRIPT), group], {
    encoding: "utf8",
    env: { ...process.env, PATH: `${stubs}${delimiter}${process.env.PATH}` },
  });
  return { status, stdout, stderr };
}
/** The test files a run handed to vitest or playwright. */
const filesOf = (stdout: string) => [
  ...new Set(stdout.split(/\s+/).filter((w) => /^(src|tests)\/.+\.(test|spec)\.tsx?$/.test(w))),
];

describe("the commands of the record", () => {
  it("the usage line names every group", () => {
    const cases = [...text.matchAll(/^ {2}(\w+)\)/gm)].map((m) => m[1]);
    expect(groups).toEqual(cases);
  });

  it.each(groups)("%s: whole it runs; without any one of its files it says which", (group) => {
    const whole = run(process.cwd(), group);
    expect(whole).toMatchObject({ status: 0, stderr: "" });
    const files = filesOf(whole.stdout);
    expect(files.length).toBeGreaterThan(0);

    const root = tempDir("chay-");
    for (const path of [SCRIPT, ...files]) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      if (path === SCRIPT) copyFileSync(path, join(root, path));
      else writeFileSync(join(root, path), "");
    }
    expect(run(root, group).status).toBe(0);
    for (const file of files) {
      rmSync(join(root, file));
      expect(run(root, group), file).toMatchObject({
        status: 3,
        stderr: `named test file is not there: ${file}\n`,
      });
      writeFileSync(join(root, file), "");
    }
  });
});
