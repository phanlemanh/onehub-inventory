// The two-way measure of the record nap-tep-boi-canh-va-bo-sung: every red sentence evals.yaml pins is seen once. In a
// copy of the tree outside the repository it makes one break of pha.json at a time, runs that eval, wants it red with the
// pinned sentence, puts the file back, and at the end wants every eval it broke green again. A break is one exact text
// that occurs once in its file; a text that moved stops the run (exit 2), so a break never passes by not breaking.
// Breaks of evals without a database run four at a time, each in a copy of its own; the others share the lane, one by one.
// Usage: node _acceptance/nap-tep-boi-canh-va-bo-sung/rang/hai-chieu.mjs [E1 E5 …]   (no name: every eval of pha.json)
import { execFile, execFileSync } from "node:child_process";
import { constants, copyFileSync, cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../..");
const RANG = "_acceptance/nap-tep-boi-canh-va-bo-sung/rang";
const WORKERS = 4;
/** Evals of chay.sh that read no database. */
const PURE = new Set(["E1", "E2", "E7", "E10"]);
const asked = process.argv.slice(2);
const breaks = JSON.parse(readFileSync(join(HERE, "pha.json"), "utf8")).filter(
  (b) => asked.length === 0 || asked.includes(b.eval),
);
if (breaks.length === 0) {
  console.error(`no break for ${asked.join(" ") || "any eval"}`);
  process.exit(2);
}
// A break that no longer fits its file is a fault of this measure, not a red: say so before anything runs.
for (const b of breaks)
  if (readFileSync(join(ROOT, b.file), "utf8").split(b.from).length !== 2) {
    console.error(`${b.eval}: the text to break is not there once in ${b.file}: ${b.from}`);
    process.exit(2);
  }

// Every red sentence evals.yaml pins has a break that must say it, so a sentence added later is not left unseen.
const yaml = readFileSync(join(HERE, "../evals.yaml"), "utf8");
const all = JSON.parse(readFileSync(join(HERE, "pha.json"), "utf8"));
const unseen = yaml.split(/\n {2}- id: /).slice(1).flatMap((part) => {
  const name = part.split("\n", 1)[0];
  const red = /expected: "((?:[^"\\]|\\.)*)"/.exec(part)?.[1].split("Chiều đỏ")[1] ?? "";
  return [...red.matchAll(/cho '((?:[^']|'(?=s ))+)'/g)]
    .map((m) => m[1])
    .filter((sentence) => {
      const says = new RegExp(
        sentence
          .split(/<[^>]*>|\b[AB]\b/) // «<tên>» and a bare A or B stand for a name of the test's own
          .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
          .join(".*"),
      );
      return !all.some((b) => b.eval === name && (says.test(b.says) || sentence.startsWith(b.says)));
    })
    .map((sentence) => `${name}: no break for '${sentence}'`);
});
if (unseen.length > 0) {
  console.error(unseen.join("\n"));
  process.exit(2);
}

const scratch = mkdtempSync(join(tmpdir(), "nt-d-hai-chieu-"));
/** The lane chay.sh takes when none is named: a narrower command of a break does not go through it. */
const LANE = { DATABASE_URL: "", NO_COLOR: "1", DB_LANE: process.env.DB_LANE || "ntg", DB_PORT: process.env.DB_PORT || "5640" };
/** E16 compares with a commit: it reads this repository's history against the copy, through an index of its own. */
function history(tree, name) {
  if (name !== "E16") return { ...process.env, ...LANE };
  const git = (...a) => execFileSync("git", ["rev-parse", ...a], { cwd: ROOT, encoding: "utf8" }).trim();
  const index = join(scratch, "index");
  copyFileSync(resolve(ROOT, git("--git-path", "index")), index);
  return {
    ...process.env,
    GIT_DIR: resolve(ROOT, git("--absolute-git-dir")),
    GIT_WORK_TREE: tree,
    GIT_INDEX_FILE: index,
    GIT_OPTIONAL_LOCKS: "0",
  };
}
/** One eval, or the narrower command a break names when the whole eval would take an hour. */
const run = (tree, name, [bin, ...args] = ["bash", `${RANG}/chay.sh`, name]) =>
  new Promise((done) => {
    execFile(bin, args, { cwd: tree, maxBuffer: 64 * 1024 * 1024, env: history(tree, name) }, (err, out, bad) =>
      done({ code: err ? err.code : 0, out: `${out}${bad}` }),
    );
  });
const faults = [];
async function broken(tree, b) {
  const file = join(tree, b.file);
  const sound = readFileSync(file, "utf8");
  writeFileSync(file, sound.replace(b.from, () => b.to));
  const r = await run(tree, b.eval, b.cmd);
  writeFileSync(file, sound);
  const ok = r.code === 1 && r.out.includes(b.says);
  console.log(`${ok ? "red " : "MISS"} ${b.eval} · ${b.says}`);
  if (!ok) faults.push(`${b.eval} · ${b.says}: exit ${r.code}\n${r.out.slice(-1500)}`);
}
/** Green again with every break undone; an eval whose breaks name a narrower command is asked by those. */
async function whole(tree, name) {
  const own = breaks.filter((b) => b.eval === name).map((b) => b.cmd);
  for (const cmd of own.every(Boolean) ? own : [undefined]) {
    const r = await run(tree, name, cmd);
    console.log(`${r.code === 0 ? "green" : "MISS"} ${name} on the sound tree`);
    if (r.code !== 0) faults.push(`${name} on the sound tree: exit ${r.code}\n${r.out.slice(-1500)}`);
  }
}
try {
  // Only files git knows or would take, so no .env of this machine is ever copied (decision 0056); of the records, this one.
  // Of two more: an older test of E10 reads the evals of one, and E11 joins its two turns with a script of the other.
  const OWN = [
    "_acceptance/nap-tep-boi-canh-va-bo-sung/",
    "_acceptance/nap-tep-ai-siet-bai-canh/",
    "_acceptance/nhan-can-va-doi-nguoi-giu/rang/gop-db.mjs",
  ];
  const files = execFileSync("git", ["ls-files", "-coz", "--exclude-standard"], {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  })
    .split("\0")
    .filter((f) => f !== "" && (!f.startsWith("_acceptance/") || OWN.some((o) => f.startsWith(o))));
  // The packages are a link; only the browser needs them in place (Turbopack leaves a link out).
  const make = (tree) => {
    execFileSync("rsync", ["-a", "--from0", "--files-from=-", `${ROOT}/`, `${tree}/`], {
      input: files.join("\0"),
    });
    const [here, there] = [join(ROOT, "node_modules"), join(tree, "node_modules")];
    if (breaks.some((b) => b.eval === "E12" || b.eval === "E19")) {
      cpSync(here, there, { recursive: true, verbatimSymlinks: true, mode: constants.COPYFILE_FICLONE });
      // The browser run's guard asks git which files of a record changed: the copy is a repository of its own.
      execFileSync("git", ["init", "-q"], { cwd: tree });
      // Drawn files are not in git and no browser test starts without them. Copied, not drawn again: the role table
      // is drawn from every record, and the copy holds only some.
      for (const f of ["component-registry.json", "intake.yaml", "role-screen-buttons.md", "screens.yaml"])
        copyFileSync(join(ROOT, "design", f), join(tree, "design", f));
    } else symlinkSync(here, there);
    return tree;
  };
  const evals = [...new Set(breaks.map((b) => b.eval))];
  const jobs = [
    ...breaks.filter((b) => PURE.has(b.eval)).map((b) => (tree) => broken(tree, b)),
    ...evals.filter((e) => PURE.has(e)).map((e) => (tree) => whole(tree, e)),
  ];
  const trees = Array.from({ length: Math.max(1, Math.min(WORKERS, jobs.length)) }, (_, n) =>
    make(join(scratch, `tree-${n}`)),
  );
  await Promise.all(
    trees.map(async (tree) => {
      for (let job = jobs.shift(); job; job = jobs.shift()) await job(tree);
    }),
  );
  for (const b of breaks.filter((x) => !PURE.has(x.eval))) await broken(trees[0], b);
  for (const e of evals.filter((x) => !PURE.has(x))) await whole(trees[0], e);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
if (faults.length > 0) {
  console.error(`\n${faults.join("\n\n")}`);
  process.exit(1);
}
console.log(`${breaks.length} breaks seen red, each eval green again`);
