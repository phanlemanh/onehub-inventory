// E1 (AC-1): the two steps of make check this round touches, wiki-lint and the module boundaries, report no error and
// no warning on the tree. --root <dir> measures another tree (the two-way test hands it a broken copy).
import { fail, printRoot, pythonCheck, rootFromArgs } from "./lib.mjs";

const NAME = "warnings-zero";
const root = rootFromArgs(process.argv);
printRoot(NAME, root);
const problems = [];
for (const tool of ["wiki_lint.py", "boundaries.py"]) {
  const out = pythonCheck(tool, root);
  for (const e of out.errors ?? []) problems.push(`${tool} error ${typeof e === "string" ? e : `${e.path}: ${e.message}`}`);
  for (const w of out.warnings ?? []) problems.push(`${tool} warning ${typeof w === "string" ? w : `${w.path}: ${w.message}`}`);
}
if (problems.length > 0) fail(NAME, `problems: ${problems.join("; ")}`);
console.log(`${NAME}: wiki_lint.py and boundaries.py report 0 errors, 0 warnings`);
