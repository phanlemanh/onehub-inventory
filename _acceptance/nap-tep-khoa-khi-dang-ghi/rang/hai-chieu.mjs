// The two-way measure of the record nap-tep-khoa-khi-dang-ghi. In a copy of the tree outside the repository it makes one
// break of pha.json at a time, runs that eval's cases, and wants them red with the message the break names, in the error a
// test throws and not in its name. The sound copy is run first and must be green. A text to break that is not there once
// stops the run (exit 2), so a break never passes by not breaking.
// Usage: node _acceptance/nap-tep-khoa-khi-dang-ghi/rang/hai-chieu.mjs [vua] [E1 E4 E6 E7 E10]   (none: E1 E4 E6)
//   vua: only checks that every text to break is there once. E7 needs this lane's Postgres, E7 and E10 a browser.
import { execFile, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

const OWN = "_acceptance/nap-tep-khoa-khi-dang-ghi/";
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../..");
const args = process.argv.slice(2);
const onlyFit = args[0] === "vua";
if (onlyFit) args.shift();
const asked = args.length > 0 ? args : onlyFit ? ["E1", "E4", "E6", "E7", "E10"] : ["E1", "E4", "E6"];
const breaks = JSON.parse(readFileSync(join(HERE, "pha.json"), "utf8")).filter((b) => asked.includes(b.eval));
if (breaks.length === 0) {
  console.error(`no break for ${asked.join(" ")}`);
  process.exit(2);
}

/** The files of one break as they read once broken. */
function brokenFiles(b, root) {
  const files = new Map();
  for (const { file, from, to } of b.edits) {
    const text = files.get(file) ?? readFileSync(join(root, file), "utf8");
    if (text.split(from).length !== 2) {
      console.error(`${b.eval} · ${b.why}: the text to break is not there once in ${file}: ${from}`);
      process.exit(2);
    }
    files.set(file, text.replace(from, () => to));
  }
  return files;
}
for (const b of breaks) brokenFiles(b, ROOT);
if (onlyFit) {
  console.log(`${breaks.length} breaks fit the tree`);
  process.exit(0);
}

const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const scratch = mkdtempSync(join(tmpdir(), "khoa-nap-hai-chieu-"));
const tree = join(scratch, "tree");
/** Only files git knows or would take, so no .env of this machine is copied (decision 0056); of the records, this one. */
const files = git("ls-files", "-coz", "--exclude-standard")
  .split("\0")
  .filter((f) => f !== "" && (!f.startsWith("_acceptance/") || f.startsWith(OWN)));

const command = (b) => {
  if (b.eval === "E7" || b.eval === "E10") return [`${OWN}rang/chay.sh`, [b.eval, "-g", b.only]];
  // The old tests are no part of a break: E6 runs its own cases of the new file.
  return [`${OWN}rang/chay.sh`, ["E1", "-t", b.only ?? "AC-4"]];
};
const run = (b) =>
  new Promise((done) => {
    const [script, rest] = command(b);
    // `CI` and the variables of a grading round are not this copy's.
    execFile("bash", [script, ...rest], { cwd: tree, env: process.env, maxBuffer: 256 * 1024 * 1024 }, (err, out, bad) =>
      done({ code: err ? err.code : 0, out: stripVTControlCharacters(`${out}${bad}`) }),
    );
  });
/** What was thrown: the lines of vitest and Playwright that hold an error, never a test's name or its source. */
const thrown = (out) => out.split("\n").filter((l) => /^\s*(AssertionError|Error|→)/.test(l));

const faults = [];
try {
  execFileSync("rsync", ["-a", "--from0", "--files-from=-", `${ROOT}/`, `${tree}/`], { input: files.join("\0") });
  // A repository of its own: the tests on Postgres ask git whether a record changed under them (tests/e2e-db/canh-ho-so.ts).
  execFileSync("git", ["init", "-q"], { cwd: tree });
  // Cloned, not linked: the dev server follows no link out of the tree. A clone of APFS takes no room.
  execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
  const seen = new Set();
  for (const b of breaks) {
    const key = JSON.stringify(command(b));
    if (!seen.has(key)) {
      seen.add(key);
      const r = await run(b);
      const isGreen = r.code === 0 && /\b[1-9]\d* passed/.test(r.out);
      console.log(`${isGreen ? "green" : "MISS "} ${b.eval} · ${b.only ?? "AC-4"} on the sound copy`);
      if (!isGreen) faults.push(`${b.eval} · ${b.only} on the sound copy: exit ${r.code}\n${r.out.slice(-3000)}`);
    }
    const broken = brokenFiles(b, tree);
    const sound = [...broken.keys()].map((f) => [f, readFileSync(join(tree, f), "utf8")]);
    for (const [f, text] of broken) writeFileSync(join(tree, f), text);
    const r = await run(b);
    for (const [f, text] of sound) writeFileSync(join(tree, f), text);
    const errors = thrown(r.out);
    const isRed = r.code === 1 && errors.some((l) => l.includes(b.says));
    console.log(`${isRed ? "red  " : "MISS "} ${b.eval} · ${b.why}`);
    if (!isRed) faults.push(`${b.eval} · ${b.why}: exit ${r.code}, wanted «${b.says}»\n${errors.join("\n") || r.out.slice(-3000)}`);
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
if (faults.length > 0) {
  console.error(`\n${faults.join("\n\n")}`);
  process.exit(1);
}
console.log(`${breaks.length} breaks seen red, the sound copy green`);
