// Evals of temp-dir-chi-trong-worker, each in both directions:
//   node _acceptance/temp-dir-chi-trong-worker/rang/cham.mjs E1|E2|E3
// The repo root comes from this file's place (three levels up from rang/), never from the working directory, and is
// printed. Each red direction runs on a broken copy of tests/support/temp-dir.ts in a scratch folder under
// .acceptance-runs/ and must fail with its pinned message; the green direction runs on the real files. Tracked files
// are never changed; the scratch folder goes in `finally`.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const bin = (name) => join(root, "node_modules/.bin", name);
const helperRel = "tests/support/temp-dir.ts";
const testRel = "tests/temp-dir-ngoai-vitest.test.ts";
const id = process.argv[2];

const fail = (code, message, out = "") => {
  if (out) console.error(out.slice(-3000));
  console.error(`${id} HONG: ${message}`);
  process.exit(code);
};

// The fixed line pair, and the pieces the broken copies change.
const workerCheck =
  /const inVitestWorker =\s*typeof \(globalThis as \{ __vitest_worker__\?: unknown \}\)\.__vitest_worker__ !== "undefined";\s*if \(inVitestWorker\) afterAll\(removeAll\);/;
const exitNet = 'process.once("exit", removeAll);';
const real = readFileSync(join(root, helperRel), "utf8");
if (!workerCheck.test(real)) fail(2, `the worker check is not in ${helperRel}; the broken copies cannot be made`);
if (!real.includes(exitNet)) fail(2, `the exit net is not in ${helperRel}; the broken copies cannot be made`);

const broken = {
  oldHook: real.replace(workerCheck, 'if (process.env["VITEST"]) afterAll(removeAll);'),
  noExitNet: real.replace(exitNet, ""),
  neverWorker: real.replace(workerCheck, "const inVitestWorker = false;\nif (inVitestWorker) afterAll(removeAll);"),
};

const run = (cmd, args, cwd, env = {}) => {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", env: { ...process.env, ...env } });
  return { status: r.status, out: `${r.stdout}\n${r.stderr}` };
};
// One file or a probe runs, so the repo's coverage thresholds (set for the whole suite) are off.
const vitest = (cwd, args) => run(bin("vitest"), ["run", "--coverage.enabled=false", ...args], cwd);

function inScratch(name, body) {
  const dir = join(root, ".acceptance-runs/temp-dir-chi-trong-worker", `${name}-${process.pid}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, "tests/support"), { recursive: true });
  try {
    return body(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function expectRed(label, r, pinned) {
  if (r.status === 0) fail(1, `the ${label} copy passed; the measure does not catch it`, r.out);
  if (!r.out.includes(pinned)) fail(1, `the ${label} copy failed, but not with «${pinned}»`, r.out);
  console.log(`${id} chieu do ok: the ${label} copy fails with «${pinned}» (exit ${r.status})`);
}

console.log(`${id}: repo root ${root}`);

// E1 / AC-1: a child process that inherits VITEST but is no worker loads tempDir(), and its folder goes on exit.
function e1() {
  const redCases = [
    ["old VITEST hook", broken.oldHook, "failed to find the current suite"],
    ["no exit net", broken.noExitNet, "the folder outlived the child process"],
  ];
  for (const [label, text, pinned] of redCases) {
    const r = inScratch("e1", (dir) => {
      writeFileSync(join(dir, helperRel), text);
      cpSync(join(root, testRel), join(dir, testRel));
      writeFileSync(join(dir, "vitest.config.mjs"), 'export default { test: { include: ["tests/**/*.test.ts"] } };\n');
      return vitest(dir, ["--config", "vitest.config.mjs", testRel]);
    });
    expectRed(label, r, pinned);
  }
  const green = vitest(root, [testRel]);
  if (green.status !== 0 || !/2 passed/.test(green.out)) fail(1, `${testRel} did not pass with 2 cases (exit ${green.status})`, green.out);
  console.log(`E1 ok: AC-1 passes on the real ${helperRel} (2 cases)`);
}

// E2 / AC-2: Playwright's own loader lists a spec that imports tempDir() while VITEST is set, as `playwright --list`
// does under tools/e2e_templates/e2e-templates.test.ts.
function e2() {
  const pinned = "failed to find the current suite";
  const list = (helperImport) =>
    inScratch("e2", (dir) => {
      writeFileSync(
        join(dir, "probe.spec.ts"),
        `import { test } from "@playwright/test";\nimport { tempDir } from ${JSON.stringify(helperImport(dir))};\n` +
          `test("probe", () => { tempDir("temp-dir-chi-trong-worker-e2-"); });\n`,
      );
      writeFileSync(join(dir, "pw.config.mjs"), "export default { testDir: '.', testMatch: 'probe.spec.ts' };\n");
      return run(bin("playwright"), ["test", "--list", "-c", "pw.config.mjs"], dir, { VITEST: "true" });
    });
  const red = list((dir) => {
    writeFileSync(join(dir, helperRel), broken.oldHook);
    return "./tests/support/temp-dir.ts";
  });
  expectRed("old VITEST hook", red, pinned);
  const green = list(() => join(root, helperRel));
  if (green.status !== 0 || green.out.includes(pinned) || !/Total: 1 test/.test(green.out))
    fail(1, `playwright --list under VITEST=true did not list the probe on the real ${helperRel} (exit ${green.status})`, green.out);
  console.log(`E2 ok: AC-2 passes — playwright --list with VITEST=true loads the real ${helperRel}`);
}

// E3 / AC-3: inside a vitest worker the folder goes at the end of its test file, before the worker exits. Two probe
// files run in one worker that is reused without isolation, in name order; b checks a's folder.
function e3() {
  const pinned = "the folder outlived its test file";
  const probe = (helperPath) =>
    inScratch("e3", (dir) => {
      writeFileSync(
        join(dir, "a.test.ts"),
        `import { it } from "vitest";\nimport { tempDir } from ${JSON.stringify(helperPath(dir))};\n` +
          `it("a makes a folder", () => { (globalThis as Record<string, unknown>).probeDir = tempDir("temp-dir-chi-trong-worker-e3-"); });\n`,
      );
      writeFileSync(
        join(dir, "b.test.ts"),
        `import { existsSync } from "node:fs";\nimport { expect, it } from "vitest";\n` +
          `it("b runs after a's file ended", () => {\n  const dir = (globalThis as Record<string, unknown>).probeDir as string;\n` +
          `  expect(dir, "b ran before a, or in another worker").toBeTypeOf("string");\n` +
          `  expect(existsSync(dir), ${JSON.stringify(pinned)}).toBe(false);\n});\n`,
      );
      writeFileSync(
        join(dir, "vitest.config.mjs"),
        'import { BaseSequencer } from "vitest/node";\n' +
          "class ByName extends BaseSequencer { async sort(files) { return [...files].sort((x, y) => x.moduleId.localeCompare(y.moduleId)); } }\n" +
          'export default { test: { include: ["*.test.ts"], pool: "forks", isolate: false, fileParallelism: false, maxWorkers: 1, sequence: { sequencer: ByName } } };\n',
      );
      return vitest(dir, ["--config", "vitest.config.mjs"]);
    });
  const red = probe((dir) => {
    writeFileSync(join(dir, helperRel), broken.neverWorker);
    return "./tests/support/temp-dir.ts";
  });
  expectRed("never-a-worker", red, pinned);
  const green = probe(() => join(root, helperRel));
  if (green.status !== 0 || !/2 passed/.test(green.out)) fail(1, `the probe did not pass on the real ${helperRel} (exit ${green.status})`, green.out);
  console.log(`E3 ok: AC-3 passes — inside a worker the folder goes when its test file ends`);
}

const evals = { E1: e1, E2: e2, E3: e3 };
if (!Object.hasOwn(evals, id)) fail(2, "usage: cham.mjs E1|E2|E3");
evals[id]();
