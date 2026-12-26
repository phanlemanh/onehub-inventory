// The two-way measure of the record man-ket-neu-dong-bi-bo. In a copy of the tree outside the repository it makes one break of
// pha.json at a time, runs that eval, wants it red on the case that measures the broken place, puts the file back, and
// at the end wants every eval green again. Each text to break occurs once in its file; a text that moved stops the run
// (exit 2), so a break never passes by not breaking.
// Usage: node _acceptance/man-ket-neu-dong-bi-bo/rang/hai-chieu.mjs [E1 E2 E3] [--only TEXT]   (no name: all; TEXT is in the break's why)
// E1 and E3 need this lane's Postgres (DB_LANE, DB_PORT): only with the machine's turn.
import { execFile, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

const OWN = "_acceptance/man-ket-neu-dong-bi-bo/";
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../..");
const args = process.argv.slice(2);
const at = args.indexOf("--only");
const only = at < 0 ? "" : (args.splice(at, 2)[1] ?? "");
const asked = args.length > 0 ? args : ["E1", "E2", "E3"];
const breaks = JSON.parse(readFileSync(join(HERE, "pha.json"), "utf8")).filter((b) => asked.includes(b.eval) && b.why.includes(only));
if (breaks.length === 0) {
  console.error(`no break for ${asked.join(" ")}`);
  process.exit(2);
}
for (const b of breaks)
  for (const { from } of b.edits)
    if (readFileSync(join(ROOT, b.file), "utf8").split(from).length !== 2) {
      console.error(`${b.eval}: the text to break is not there once in ${b.file}: ${from}`);
      process.exit(2);
    }

const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const GIT_DIR = git("rev-parse", "--absolute-git-dir").trim();
const scratch = mkdtempSync(join(tmpdir(), "man-ket-hai-chieu-"));
/** Only files git knows or would take, so no .env of this machine is copied (decision 0056); of the records, this one. */
const files = git("ls-files", "-coz", "--exclude-standard")
  .split("\0")
  .filter((f) => f !== "" && (!f.startsWith("_acceptance/") || f.startsWith(OWN)));
function copy(n) {
  const tree = join(scratch, `tree-${n}`);
  execFileSync("rsync", ["-a", "--from0", "--files-from=-", `${ROOT}/`, `${tree}/`], { input: files.join("\0") });
  symlinkSync(join(ROOT, "node_modules"), join(tree, "node_modules"));
  return tree;
}
/** E3 compares files with a commit, so its copy reads the history of the repository; nothing is written there. */
const run = (tree, name, only) =>
  new Promise((done) => {
    const env = name === "E3" ? { ...process.env, GIT_DIR, GIT_WORK_TREE: tree } : process.env;
    execFile("bash", [`${OWN}rang/chay.sh`, name, ...(only ? ["-t", only] : [])], { cwd: tree, env, maxBuffer: 64 * 1024 * 1024 }, (err, out, bad) =>
      done({ code: err ? err.code : 0, out: stripVTControlCharacters(`${out}${bad}`) }),
    );
  });
const faults = [];
/** What failed: vitest writes «FAIL file > case», chay.sh «FAIL file changed since …». */
const failed = (out) => out.split("\n").filter((l) => /^\s*FAIL\s/.test(l));
async function broken(tree, b) {
  const file = join(tree, b.file);
  const sound = readFileSync(file, "utf8");
  writeFileSync(file, b.edits.reduce((text, { from, to }) => text.replace(from, () => to), sound));
  // A break of E1 runs the cases of its number alone: they start with it, «(6) what is written …».
  const r = await run(tree, b.eval, b.case && `\\(${b.case.slice(1, -1)}\\)`);
  writeFileSync(file, sound);
  const red = failed(r.out);
  const ok = r.code === 1 && red.some((l) => l.includes(b.says));
  console.log(`${ok ? "red " : "MISS"} ${b.eval} ${b.case ?? ""} · ${b.why} · ${red.length} cases`);
  if (!ok) faults.push(`${b.eval} · ${b.why}: exit ${r.code}, wanted «${b.says}»\n${red.join("\n") || r.out.slice(-1500)}`);
}
async function whole(tree, name) {
  const r = await run(tree, name);
  console.log(`${r.code === 0 ? "green" : "MISS"} ${name} on the sound tree`);
  if (r.code !== 0) faults.push(`${name} on the sound tree: exit ${r.code}\n${r.out.slice(-1500)}`);
}
try {
  // One tree for what needs the lane's Postgres, whose test databases have fixed names; one for the screens.
  const lanes = [breaks.filter((b) => b.eval !== "E2"), breaks.filter((b) => b.eval === "E2")];
  await Promise.all(
    lanes.map(async (own, n) => {
      if (own.length === 0) return;
      const tree = copy(n);
      for (const b of own) await broken(tree, b);
      for (const name of new Set(own.map((b) => b.eval))) await whole(tree, name);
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
