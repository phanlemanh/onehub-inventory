// E1 (AC-1): ESLint with the repository's own config, over the whole tree, reports no error and no warning.
// --plant adds one source text with an unused import at src/app/__plant.tsx (linted in memory, no file written):
// the broken side of the two-way pair, which must turn the probe red and name the planted path.
import { ESLint } from "eslint";

import { fail, printRoot, ROOT } from "./lib.mjs";

const NAME = "lint-zero";
const PLANT_PATH = "src/app/__plant.tsx";
const PLANT_CODE = 'import { useState } from "react";\n\nexport const plant = 1;\n';

printRoot(NAME);
const eslint = new ESLint({ cwd: ROOT });
const results = await eslint.lintFiles(["."]);
if (process.argv.includes("--plant")) {
  results.push(...(await eslint.lintText(PLANT_CODE, { filePath: `${ROOT}/${PLANT_PATH}` })));
}
const problems = results.flatMap((r) =>
  r.messages.map((m) => `${r.filePath.slice(ROOT.length + 1)}:${m.line} ${m.ruleId ?? "parse"}`),
);
if (problems.length > 0) fail(NAME, `problems: ${problems.join(", ")}`);
console.log(`${NAME}: 0 errors, 0 warnings in ${results.length} files`);
