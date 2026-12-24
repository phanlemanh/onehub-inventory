// The two-way measure of the record nap-tep-loi-excel-moi (row NT-H). In a copy of the tree outside the repository it
// makes one break of pha.json at a time, runs that eval, wants it red on the case that measures the broken place, puts
// the file back, and at the end wants every eval green again. A break is one exact text that occurs once in its file; a
// text that moved stops the run (exit 2), so a break never passes by not breaking.
// Usage: node _acceptance/nap-tep-loi-excel-moi/rang/hai-chieu.mjs [E1 E2 E3] [--only TEXT]   (no name: E1 and E2; TEXT is in the break's why)
// E3 needs this lane's Postgres: only with the machine's turn.
import { execFile, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

const OWN = "_acceptance/nap-tep-loi-excel-moi/";
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../..");
const args = process.argv.slice(2);
const at = args.indexOf("--only");
const only = at < 0 ? "" : (args.splice(at, 2)[1] ?? "");
const asked = args.length > 0 ? args : ["E1", "E2"];
const breaks = JSON.parse(readFileSync(join(HERE, "pha.json"), "utf8")).filter((b) => asked.includes(b.eval) && b.why.includes(only));
if (breaks.length === 0) {
  console.error(`no break for ${asked.join(" ")}`);
  process.exit(2);
}
for (const b of breaks)
  if (readFileSync(join(ROOT, b.file), "utf8").split(b.from).length !== 2) {
    console.error(`${b.eval}: the text to break is not there once in ${b.file}: ${b.from}`);
    process.exit(2);
  }

const scratch = mkdtempSync(join(tmpdir(), "nt-h-hai-chieu-"));
/** Only files git knows or would take, so no .env of this machine is copied (decision 0056); of the records, this one. */
const files = execFileSync("git", ["ls-files", "-coz", "--exclude-standard"], {
  cwd: ROOT,
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024,
})
  .split("\0")
  .filter((f) => f !== "" && (!f.startsWith("_acceptance/") || f.startsWith(OWN)));
function copy(n) {
  const tree = join(scratch, `tree-${n}`);
  execFileSync("rsync", ["-a", "--from0", "--files-from=-", `${ROOT}/`, `${tree}/`], { input: files.join("\0") });
  symlinkSync(join(ROOT, "node_modules"), join(tree, "node_modules"));
  return tree;
}
const run = (tree, name) =>
  new Promise((done) => {
    execFile("bash", [`${OWN}rang/chay.sh`, name], { cwd: tree, maxBuffer: 64 * 1024 * 1024 }, (err, out, bad) =>
      done({ code: err ? err.code : 0, out: stripVTControlCharacters(`${out}${bad}`) }),
    );
  });
const faults = [];
/** The names of the cases that failed: vitest writes «FAIL file > case». */
const failed = (out) => out.split("\n").filter((l) => /^\s*FAIL\s/.test(l));
async function broken(tree, b) {
  const file = join(tree, b.file);
  const sound = readFileSync(file, "utf8");
  writeFileSync(file, sound.replace(b.from, () => b.to));
  const r = await run(tree, b.eval);
  writeFileSync(file, sound);
  const red = failed(r.out);
  const ok = r.code === 1 && red.some((l) => l.includes(b.says));
  console.log(`${ok ? "red " : "MISS"} ${b.eval} · ${b.why} · ${red.length} cases`);
  if (!ok) faults.push(`${b.eval} · ${b.why}: exit ${r.code}, wanted «${b.says}»\n${red.join("\n") || r.out.slice(-1500)}`);
}
async function whole(tree, name) {
  const r = await run(tree, name);
  console.log(`${r.code === 0 ? "green" : "MISS"} ${name} on the sound tree`);
  if (r.code !== 0) faults.push(`${name} on the sound tree: exit ${r.code}\n${r.out.slice(-1500)}`);
}
try {
  const jobs = [
    ...breaks.map((b) => (tree) => broken(tree, b)),
    ...[...new Set(breaks.map((b) => b.eval))].map((e) => (tree) => whole(tree, e)),
  ];
  const trees = (asked.includes("E3") ? [0] : [0, 1]).map(copy);
  await Promise.all(
    trees.map(async (tree) => {
      for (let job = jobs.shift(); job; job = jobs.shift()) await job(tree);
    }),
  );
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
if (faults.length > 0) {
  console.error(`\n${faults.join("\n\n")}`);
  process.exit(1);
}
console.log(`${breaks.length} breaks seen red, each eval green again`);
