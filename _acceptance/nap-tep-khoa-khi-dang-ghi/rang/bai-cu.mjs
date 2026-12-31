// Half of E6: what this row changed in the tests that were there before it. The one thing it may add is the wait before a
// press on a button that came up just now, a line of its own right before that press, and before the wait a line that waits
// for that very button, so that the wait counts from when it came up and not from the press before; no line may go, but the numbers of
// the table that names lines of those files. What had to change otherwise is in ca-cu-doi.json, old and new word for word: with
// it put back, the file must be the one of the base.
// A commit of another row that was picked onto this branch is that row's change, not this one's: lay-nguyen.txt names it by its full
// name here. Each test file it changed must read as that commit left it, and as the base read before it; one letter more is a fault.
// Usage: node _acceptance/nap-tep-khoa-khi-dang-ghi/rang/bai-cu.mjs [base]   (base: nen.txt, or the merge base with main)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OWN = "nap-tep-khoa-khi-dang-ghi";
const TABLE = "tools/e2e_templates/e2e-templates.test.ts";
const WAIT = /^\s*await page\.waitForTimeout\((\d+)\); \/\/ longer than OWN_PRESS_MS: /;
/** Only with the wait after it, and then the press of the same button: `X.waitFor();`, the wait, `X.click();`. */
const COMES_UP = /^\+(\s*await .+)\.waitFor\(\);$/;
const PRESS = /Áp|C\.apply|C\.undo|C\.retry|apply\.click/;

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const isIn = (a, b) => {
  try {
    execFileSync("git", ["merge-base", "--is-ancestor", a, b], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};
function baseOf() {
  if (process.argv[2]) return process.argv[2];
  const main = git("merge-base", "origin/main", "HEAD").trim();
  const file = join(HERE, "nen.txt");
  const row = existsSync(file) ? (/^[0-9a-f]{40}$/m.exec(readFileSync(file, "utf8"))?.[0] ?? "") : "";
  // Once the row this one stands on is in main, main is the base.
  return row && isIn(row, "HEAD") && !isIn(row, main) ? row : main;
}

const base = baseOf();
const faults = [];
const named = JSON.parse(readFileSync(join(HERE, "ca-cu-doi.json"), "utf8"));
/** Why this file is not the base's but for the changes named; nothing when it is. */
function otherThanNamed(file, edits) {
  let text = readFileSync(file, "utf8");
  for (const { from, to } of edits) {
    if (text.split(to).length !== 2) return `${file}: the change named is not there once: ${to.slice(0, 80)}`;
    text = text.replace(to, () => from);
  }
  return text === git("show", `${base}:${file}`) ? null : `${file}: more changed than what is named`;
}
const picked = (readFileSync(join(HERE, "lay-nguyen.txt"), "utf8").match(/^[0-9a-f]{40}$/gm) ?? []).filter((c) => isIn(c, "HEAD"));
/** The picked commit that made this file what it is, all of it. */
const pickedAs = (file) =>
  picked.find((c) => {
    if (!git("diff", "--name-only", `${c}^`, c).split("\n").includes(file)) return false;
    return git("show", `${c}^:${file}`) === git("show", `${base}:${file}`) && git("show", `${c}:${file}`) === readFileSync(file, "utf8");
  });
let taken = 0;
let waits = 0;
let comesUp = 0;
/** Against the working tree, so that a change not committed yet is seen too. */
const changed = git("diff", "--name-only", base, "--", "tests", "tools", "src")
  .split("\n")
  .filter((f) => /\.(test|spec)\.tsx?$/.test(f) && !f.includes(OWN));
for (const file of changed) {
  if (pickedAs(file)) {
    taken += 1;
    continue;
  }
  const own = named.find((n) => n.file === file);
  if (own) {
    const fault = otherThanNamed(file, own.edits);
    if (fault) faults.push(fault);
    continue;
  }
  const lines = git("diff", "-U1", base, "--", file).split("\n").slice(4);
  lines.forEach((line, i) => {
    if (line.startsWith("-") || line.startsWith("+")) {
      if (file === TABLE && /^[-+]\s*(\[".*", )?\d+,/.test(line)) return;
      const button = COMES_UP.exec(line)?.[1];
      if (button && WAIT.test((lines[i + 1] ?? "").slice(1)) && lines[i + 2] === ` ${button}.click();`) {
        comesUp += 1;
        return;
      }
      const wait = line.startsWith("+") && WAIT.exec(line.slice(1));
      if (!wait) return faults.push(`${file}: ${line}`);
      if (Number(wait[1]) <= 600) return faults.push(`${file}: the wait is not longer than 600 ms: ${line}`);
      if (!PRESS.test(lines[i + 1] ?? "")) return faults.push(`${file}: the wait stands before no press: ${lines[i + 1]}`);
      waits += 1;
    }
  });
}
if (faults.length > 0) {
  console.error(`FAIL an old test was changed in another way than a wait (base ${base.slice(0, 9)}):\n${faults.join("\n")}`);
  process.exit(1);
}
console.log(`${changed.length} old test files changed since ${base.slice(0, 9)}, by ${waits} waits (${comesUp} of them once the button is there) and ${named.length} change named, ${taken} taken word for word from another row, nothing else`);
