// E2 (AC-3): after the commit that declared the rules, exactly one non-merge commit changes PRODUCT-INVARIANTS.md; it
// changes no other file and its message quotes the owner's words.
import { execFileSync } from "node:child_process";
import { APPROVED, BEFORE, fail, printRoot, rootFromArgs } from "./lib.mjs";

const N = "commit-rieng";
const root = rootFromArgs(process.argv);
printRoot(N, root);
const git = (...a) => execFileSync("git", ["-C", root, ...a], { encoding: "utf8" }).trim();

const shas = git("log", "--no-merges", "--format=%H", `${BEFORE.declareCommit}..HEAD`, "--", "PRODUCT-INVARIANTS.md")
  .split("\n")
  .filter(Boolean);
if (shas.length !== 1) fail(N, `${shas.length} commits change PRODUCT-INVARIANTS.md after ${BEFORE.declareCommit}, expected 1`);
const [sha] = shas;
const files = git("show", "--format=", "--name-only", sha).split("\n").filter(Boolean);
const others = files.filter((f) => f !== "PRODUCT-INVARIANTS.md");
if (others.length) fail(N, `commit ${sha.slice(0, 8)} also changes ${others.join(", ")}`);
if (!git("show", "-s", "--format=%B", sha).includes(APPROVED.ownerWords))
  fail(N, `commit ${sha.slice(0, 8)} does not quote «${APPROVED.ownerWords}»`);
console.log(`${N}: one commit ${sha.slice(0, 8)} changes only PRODUCT-INVARIANTS.md and quotes the owner`);
