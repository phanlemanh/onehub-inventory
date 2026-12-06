// E2 (AC-2): the two config changes of this round quiet only what they name. Each case is a source text linted in memory
// at a path (no file written); the rules it reports must equal the matrix written before the change (evals.yaml).
// Broken sides of the two-way pair: --break=probe reports unused names again in probes; --break=app turns the rule off
// in src/; --break=expr-wide and --break=anon-wide quiet the other two rules in all of _acceptance/, not only rang/;
// --break=rang-anywhere quiets unused names in every rang/ folder, src/ included.
import { ESLint } from "eslint";

import { fail, printRoot, ROOT } from "./lib.mjs";

const NAME = "scope-matrix";
const UNUSED = "@typescript-eslint/no-unused-vars";
const EXPR = "@typescript-eslint/no-unused-expressions";
const ANON = "import/no-anonymous-default-export";

const CASES = [
  { path: "src/app/x.tsx", code: "const unused = 1;\nexport const a = 2;\n", rules: [UNUSED] },
  { path: "src/app/x.tsx", code: "const _unused = 1;\nexport const a = 2;\n", rules: [] },
  { path: "src/app/x.tsx", code: "export function f(o: { a: number; b: number }) {\n  const { a, ...rest } = o;\n  return rest;\n}\n", rules: [] },
  { path: "src/app/x.tsx", code: "export function f(a: number) {\n  a > 1 && a;\n}\n", rules: [EXPR] },
  { path: "tests/x.test.ts", code: "export function f(unused: number) {\n  return 1;\n}\n", rules: [UNUSED] },
  { path: "tests/x.test.ts", code: "export function f(_unused: number) {\n  return 1;\n}\n", rules: [] },
  { path: "tools/x.ts", code: "export default { a: 1 };\n", rules: [ANON] },
  { path: "_acceptance/x/rang/y.mjs", code: "import { readFileSync } from \"node:fs\";\nexport const a = 1;\n", rules: [] },
  { path: "_acceptance/x/rang/y.mjs", code: "const a = process.argv.length;\na > 1 || console.log(a);\n", rules: [] },
  { path: "_acceptance/x/rang/y.ts", code: "export default { a: 1 };\n", rules: [] },
  { path: "_acceptance/x/contract-check.mjs", code: "import { readFileSync } from \"node:fs\";\nexport const a = 1;\n", rules: [UNUSED] },
  { path: "_acceptance/x/contract-check.mjs", code: "const a = process.argv.length;\na > 1 || console.log(a);\n", rules: [EXPR] },
  { path: "_acceptance/x/tool.ts", code: "export default { a: 1 };\n", rules: [ANON] },
  { path: "src/app/rang/y.mjs", code: "import { readFileSync } from \"node:fs\";\nexport const a = 1;\n", rules: [UNUSED] },
];

const BREAKS = {
  probe: [{ files: ["_acceptance/*/rang/**"], rules: { [UNUSED]: "warn" } }],
  app: [{ files: ["src/**"], rules: { [UNUSED]: "off" } }],
  "expr-wide": [{ files: ["_acceptance/**"], rules: { [EXPR]: "off" } }],
  "anon-wide": [{ files: ["_acceptance/**"], rules: { [ANON]: "off" } }],
  "rang-anywhere": [{ files: ["**/rang/**"], rules: { [UNUSED]: "off" } }],
};

printRoot(NAME);
const mode = (process.argv.find((a) => a.startsWith("--break=")) ?? "").slice("--break=".length);
const eslint = new ESLint({ cwd: ROOT, ...(BREAKS[mode] ? { overrideConfig: BREAKS[mode] } : {}) });
const wrong = [];
for (const c of CASES) {
  const [result] = await eslint.lintText(c.code, { filePath: `${ROOT}/${c.path}` });
  const got = [...new Set(result.messages.map((m) => m.ruleId))].sort();
  const want = [...c.rules].sort();
  if (JSON.stringify(got) !== JSON.stringify(want)) {
    wrong.push(`${c.path} [${want.join(" ")}] got [${got.join(" ")}]`);
  }
}
if (wrong.length > 0) fail(NAME, `rules differ at ${wrong.join("; ")}`);
console.log(`${NAME}: ${CASES.length} of ${CASES.length} cases report the rules of the matrix`);
