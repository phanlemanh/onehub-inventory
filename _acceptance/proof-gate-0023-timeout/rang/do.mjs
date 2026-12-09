// Record proof-gate-0023-timeout: the whole-repo ledger case of tools/proof_gate/proof-gate-0023.test.ts has its own
// 90 s budget, and nothing else of the measure changed. Pure checks on (base text, branch text, changed files), so the
// two-way run feeds them broken copies without touching the tree.
//   node _acceptance/proof-gate-0023-timeout/rang/do.mjs --base <sha>             checks the branch, exit 0 = green
//   node _acceptance/proof-gate-0023-timeout/rang/do.mjs --base <sha> --hai-chieu green on the branch, red on breaks
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const FILE = "tools/proof_gate/proof-gate-0023.test.ts";
const CASE = 'it("sổ của kho thật đọc được", () => {';
const BUDGET = "  }, 90_000);";

const git = (...args) => execFileSync("git", ["-C", ROOT, ...args], { encoding: "utf8" });

/** Problems with the change to the test file: empty when only the case's closing line gained the 90 s budget. */
export function xetTep(cu, moi) {
  const a = cu.split("\n");
  const b = moi.split("\n");
  if (a.length !== b.length) return [`line count changed: ${a.length} -> ${b.length}`];
  const doi = a.flatMap((l, i) => (l === b[i] ? [] : [i]));
  if (doi.length === 0) return ["the case has no budget of its own: the file is unchanged"];
  if (doi.length > 1) return [`more than the budget line changed: lines ${doi.map((i) => i + 1).join(", ")}`];
  const i = doi[0];
  if (a[i] !== "  });" || b[i] !== BUDGET) return [`line ${i + 1} is not the budget line: «${b[i].trim()}»`];
  let j = i - 1;
  while (j >= 0 && !/^\s*it\(/.test(b[j])) j--;
  if (j < 0 || b[j].trim() !== CASE) return [`budget on a case other than «sổ của kho thật đọc được»: ${j < 0 ? "none" : b[j].trim()}`];
  return [];
}

// The record's own design note and plan live under docs/superpowers/ by the kit's layout; they are part of the record
// (the contract names the design note in `design_doc`), not a change to the product or its tools.
const HO_SO_DOCS = [
  "docs/superpowers/specs/2026-12-08-proof-gate-0023-timeout-design.md",
  "docs/superpowers/plans/2026-12-08-proof-gate-0023-timeout.md",
];

/** Problems with the files the branch changed: empty when, outside the record, only the test file changed. */
export function xetTepDoi(tep) {
  const ngoai = tep.filter((t) => t !== FILE && !t.startsWith("_acceptance/") && !HO_SO_DOCS.includes(t));
  return ngoai.length ? [`changed outside the test file: ${ngoai.join(", ")}`] : [];
}

function nhanh(base) {
  const cu = git("show", `${base}:${FILE}`);
  const moi = git("show", `HEAD:${FILE}`);
  const tep = git("diff", "--name-only", base, "HEAD").split("\n").filter(Boolean);
  return { cu, moi, tep };
}

const args = process.argv.slice(2);
const base = args[args.indexOf("--base") + 1];
if (!args.includes("--base") || !base) {
  console.error("usage: do.mjs --base <sha> [--hai-chieu]");
  process.exit(2);
}
const { cu, moi, tep } = nhanh(base);

if (!args.includes("--hai-chieu")) {
  const loi = [...xetTep(cu, moi), ...xetTepDoi(tep)];
  if (loi.length) {
    for (const l of loi) console.log(`do: ${l}`);
    process.exit(1);
  }
  console.log(`do: only ${FILE} changed outside _acceptance/; its one changed line gives «sổ của kho thật đọc được» ${BUDGET.trim()}`);
  process.exit(0);
}

// Two-way: the branch is green, each break is red with its pinned message.
const caCase = [
  ["intact", () => [...xetTep(cu, moi), ...xetTepDoi(tep)], null],
  ["no-budget", () => xetTep(cu, cu), "the case has no budget of its own"],
  ["other-case", () => {
    const b = moi.split("\n");
    const i = b.indexOf(BUDGET);
    b[i] = "  });";
    const k = cu.split("\n").findIndex((l, n) => n > i && l === "  });");
    b[k] = BUDGET;
    return xetTep(cu, b.join("\n"));
  }, "budget on a case other than"],
  ["assertion", () => xetTep(cu, moi.replace('not.toContain("intake.yaml · -")', 'toBeDefined()')), "more than the budget line changed"],
  ["other-file", () => xetTepDoi([...tep, "vitest.config.ts"]), "changed outside the test file: vitest.config.ts"],
  ["other-doc", () => xetTepDoi([...tep, "docs/superpowers/plans/2026-12-08-other.md"]), "changed outside the test file: docs/superpowers/plans/2026-12-08-other.md"],
];
let hong = 0;
for (const [ten, chay, mong] of caCase) {
  const loi = chay();
  const dat = mong === null ? loi.length === 0 : loi.some((l) => l.startsWith(mong));
  console.log(`${dat ? "ok" : "SAI"} ${ten}: ${loi.length ? loi.join(" | ") : "green"}`);
  if (!dat) hong++;
}
process.exit(hong ? 1 : 0);
