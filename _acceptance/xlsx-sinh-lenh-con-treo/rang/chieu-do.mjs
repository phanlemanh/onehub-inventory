// The red direction of E1–E4, run at grading time: a broken copy of xlsx-sinh.ts goes under .acceptance-runs/ (never the
// tracked file), the test file is pointed at it by a vitest alias, and the one case of the eval must fail with its pinned
// message. Then the real test runs on the real file.
// node _acceptance/xlsx-sinh-lenh-con-treo/rang/chieu-do.mjs <E1|E2|E3|E4>
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const source = join(root, "tests/fixtures/nhap-excel/xlsx-sinh.ts");
const test = "tests/xlsx-sinh-gioi-han.test.ts";

/** Per eval: the case, the break (one exact text and its replacement), and the message the broken copy must fail with. */
const BREAKS = {
  E1: ["AC-1", "        timeout: limitMs,\n", "", "the child was not cut at its limit"],
  E2: [
    "AC-2",
    'stdio: ["ignore", "pipe", "pipe"],',
    'stdio: ["pipe", "pipe", "pipe"], input: raw,',
    "the child read its part from a pipe",
  ],
  E3: ["AC-3", "    rmSync(part, { force: true });\n", "", "temporary files left behind"],
  E4: [
    "AC-4",
    "deflateSync(input, { level: 9 })",
    "deflateSync(input, { level: 6 })",
    "the child wrote other bytes than fflate",
  ],
};

const id = process.argv[2];
const spec = BREAKS[id];
if (!spec) {
  console.error("usage: chieu-do.mjs E1|E2|E3|E4");
  process.exit(2);
}
const [testCase, from, to, message] = spec;

const vitest = (args) =>
  spawnSync("npx", ["vitest", "run", test, "--coverage.enabled=false", "-t", testCase, ...args], {
    cwd: root,
    encoding: "utf8",
  });

const good = readFileSync(source, "utf8");
if (good.split(from).length !== 2) {
  console.error(`${id} HONG: the text to break is not in xlsx-sinh.ts exactly once: ${JSON.stringify(from)}`);
  process.exit(1);
}
// The copy lives outside tests/, so its relative import of the shared temporary-folder helper points at the real file.
const HELPER_IMPORT = '"../../support/temp-dir"';
if (good.split(HELPER_IMPORT).length !== 2) {
  console.error(`${id} HONG: xlsx-sinh.ts does not import ${HELPER_IMPORT} exactly once`);
  process.exit(1);
}
const helper = JSON.stringify(join(root, "tests/support/temp-dir.ts"));
const work = join(root, ".acceptance-runs/xlsx-sinh-lenh-con-treo", `pha-${id}-${process.pid}`);
mkdirSync(work, { recursive: true });
try {
  const broken = join(work, "xlsx-sinh.ts");
  writeFileSync(broken, good.replace(from, to).replace(HELPER_IMPORT, helper));
  const config = join(work, "vitest.config.mts");
  writeFileSync(
    config,
    `import { mergeConfig } from "vitest/config";
import base from ${JSON.stringify(join(root, "vitest.config.ts"))};
export default mergeConfig(base, {
  root: ${JSON.stringify(root)},
  resolve: { alias: [{ find: /^\\.\\/fixtures\\/nhap-excel\\/xlsx-sinh$/, replacement: ${JSON.stringify(broken)} }] },
});
`,
  );
  const red = vitest(["-c", config]);
  const out = `${red.stdout}${red.stderr}`;
  if (red.status === 0 || !out.includes(message)) {
    console.error(out.slice(-3000));
    console.error(`${id} HONG: the broken copy did not fail with «${message}» (exit ${red.status})`);
    process.exit(1);
  }
  console.log(`${id} chieu do ok: the broken copy fails ${testCase} with «${message}» (exit ${red.status})`);
} finally {
  rmSync(work, { recursive: true, force: true });
}

const green = vitest([]);
process.stdout.write(green.stdout);
process.stderr.write(green.stderr);
if (green.status !== 0) {
  console.error(`${id} HONG: ${testCase} fails on the real xlsx-sinh.ts (exit ${green.status})`);
  process.exit(1);
}
console.log(`${id} ok: ${testCase} passes on the real xlsx-sinh.ts`);
