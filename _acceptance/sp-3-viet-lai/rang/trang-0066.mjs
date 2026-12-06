// E4 (AC-5): decision page 0066 has the page format, quotes the owner, links the rules file and AGENTS.md, and a wiki
// log file names it.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { APPROVED, fail, printRoot, rootFromArgs } from "./lib.mjs";

const N = "trang-0066";
const root = rootFromArgs(process.argv);
printRoot(N, root);
const page = join(root, "wiki", "decisions", "0066-viet-lai-sp-3.md");
if (!existsSync(page)) fail(N, "wiki/decisions/0066-viet-lai-sp-3.md is missing");
const t = readFileSync(page, "utf8");
const front = t.startsWith("---\n") ? t.slice(4, t.indexOf("\n---", 4)) : "";
if (!/^type: decision$/m.test(front)) fail(N, "front matter has no 'type: decision'");
if (!/^title: \S/m.test(front)) fail(N, "front matter has no title");
for (const s of ["Status", "Context", "Decision", "Consequences"])
  if (!new RegExp(`^## ${s}$`, "m").test(t)) fail(N, `missing section ${s}`);
if (!t.includes(`«${APPROVED.ownerWords}»`)) fail(N, `page does not quote «${APPROVED.ownerWords}»`);
for (const l of ["PRODUCT-INVARIANTS.md", "AGENTS.md"])
  if (!front.includes(l)) fail(N, `links do not name ${l}`);
const logDir = join(root, "wiki", "log");
const named = readdirSync(logDir).filter((f) => readFileSync(join(logDir, f), "utf8").includes("0066"));
if (!named.length) fail(N, "no wiki/log file names 0066");
console.log(`${N}: page 0066 has its format, quotes the owner, links both files; log ${named[0]}`);
