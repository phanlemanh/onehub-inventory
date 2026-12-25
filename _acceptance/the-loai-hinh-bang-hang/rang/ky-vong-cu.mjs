// E4 of the-loai-hinh-bang-hang: the old tests keep what they expect. Reads git from the commit in goc.txt: the lines this
// branch's own commits (first parent; a merge of main counts only for the lines it wrote itself) and the working tree took
// from, or added to, a test file that stood before. For the files of cau-doi.json `doi` those lines are exactly the ones it
// names; a file of `chi_them` loses none; any other old test file is untouched. Cases and assertions never go down.
// Run: node ky-vong-cu.mjs [--red]. --red breaks a copy of the reading four ways and wants each named.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../..");
const git = (...args) =>
  execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
const SPEC = JSON.parse(readFileSync(join(HERE, "cau-doi.json"), "utf8"));
const BASE = readFileSync(join(HERE, "goc.txt"), "utf8").trim();
const isTest = (file) => /^tests\//.test(file) || /\.(test|spec)\.[cm]?[jt]sx?$/.test(file);

/** The lines a patch takes and adds, per file: Map file → { fresh, removed: [{line, text}], added: [...] }. */
function readPatch(patch) {
  const files = new Map();
  let now = null;
  let name = "";
  let fresh = false;
  let inHunk = false;
  let width = 1;
  let from = 0;
  let to = 0;
  for (const line of patch.split("\n")) {
    if (/^diff --/.test(line)) {
      inHunk = false;
      fresh = false;
      name = line.replace(/^diff --(git a\/.* b\/|cc |combined )/, "");
      now = null;
    } else if (!inHunk && /^new file mode/.test(line)) fresh = true;
    else if (/^@@/.test(line)) {
      inHunk = true;
      width = /^@+/.exec(line)[0].length - 1;
      from = Number(/-(\d+)/.exec(line)[1]);
      to = Number(/\+(\d+)/.exec(line)[1]);
      if (!now) {
        now = { fresh, removed: [], added: [] };
        files.set(name, now);
      }
    } else if (inHunk && now && line !== "" && !line.startsWith("\\")) {
      const marks = line.slice(0, width);
      const text = line.slice(width);
      // In a merge only a line that differs from every parent was written by the merge itself.
      if (marks === "-".repeat(width)) now.removed.push({ line: from++, text });
      else if (marks === "+".repeat(width)) now.added.push({ line: to++, text });
      else if (marks.includes("+") || !marks.includes("-")) to += 1;
    }
  }
  return files;
}

/** Everything this branch did to the test files that stood before it, net of its own later corrections. */
function ownChanges() {
  const commits = git("rev-list", "--first-parent", "--reverse", `${BASE}..HEAD`).split("\n");
  const patches = commits
    .filter(Boolean)
    .map((sha) => git("show", "--format=", "--no-renames", "--no-ext-diff", "-U0", "--cc", sha));
  patches.push(git("diff", "--no-renames", "--no-ext-diff", "-U0", "HEAD"));
  const all = new Map();
  for (const patch of patches)
    for (const [file, part] of readPatch(patch)) {
      if (!isTest(file)) continue;
      const seen = all.get(file);
      if (!seen) all.set(file, part);
      else {
        seen.removed.push(...part.removed);
        seen.added.push(...part.added);
      }
    }
  return new Map([...all].filter(([, part]) => !part.fresh).map(([file, part]) => [file, net(part)]));
}

/** `list` without one entry per line of `other`. */
function without(list, other) {
  const left = other.map((o) => o.text);
  return list.filter(({ text }) => {
    const at = left.indexOf(text);
    if (at < 0) return true;
    left.splice(at, 1);
    return false;
  });
}
const net = ({ removed, added }) => ({
  removed: without(removed, added),
  added: without(added, removed),
});
const asLines = (texts) => texts.map((text) => ({ line: 0, text }));
const count = (lines, of) =>
  lines.reduce((sum, { text }) => sum + (text.match(of) ?? []).length, 0);
const CASE = /\b(?:test|it)(?:\.(?:each|only|skip|fixme))?\(/g;
const ASSERTION = /\bexpect(?:\.\w+)*\(/g;

function problems(changes) {
  const out = [];
  const onlyAdds = new Set(SPEC.chi_them.map((c) => c.tep));
  const named = Map.groupBy(SPEC.doi, (d) => d.tep);
  for (const [file, { removed, added }] of changes) {
    const allowed = net({
      removed: asLines((named.get(file) ?? []).flatMap((d) => d.cu)),
      added: asLines((named.get(file) ?? []).flatMap((d) => d.moi)),
    });
    const strange = [
      ...without(removed, allowed.removed),
      ...(onlyAdds.has(file) ? [] : without(added, allowed.added)),
    ];
    for (const { line } of strange)
      out.push(`an old expectation changed that cau-doi.json does not name: ${file}:${line}`);
    if (count(added, CASE) < count(removed, CASE)) out.push(`${file}: fewer cases than the base`);
    if (count(added, ASSERTION) < count(removed, ASSERTION))
      out.push(`${file}: fewer assertions than the base`);
  }
  for (const [file, entries] of named) {
    const got = changes.get(file) ?? { removed: [], added: [] };
    const want = net({
      removed: asLines(entries.flatMap((d) => d.cu)),
      added: asLines(entries.flatMap((d) => d.moi)),
    });
    if (without(want.removed, got.removed).length + without(want.added, got.added).length > 0)
      out.push(`cau-doi.json names a change that is not in the file: ${file}`);
  }
  return out;
}

const changes = ownChanges();

if (process.argv.includes("--red")) {
  const FILE = SPEC.doi[0].tep;
  const lines = readFileSync(join(ROOT, FILE), "utf8").split("\n");
  const lineOf = (match) => {
    const at = lines.findIndex(match);
    if (at < 0) throw new Error(`the red cases found no line to break in ${FILE}`);
    return { line: at + 1, text: lines[at] };
  };
  const broken = (removed, added = []) => {
    const now = changes.get(FILE) ?? { removed: [], added: [] };
    const copy = new Map(changes);
    copy.set(FILE, net({ removed: [...now.removed, ...removed], added: [...now.added, ...added] }));
    return problems(copy);
  };
  const aCase = lineOf((l) => /^\s*test\("/.test(l));
  const anAssertion = lineOf((l) => /^\s*(await )?expect\(.*\);$/.test(l));
  const another = lineOf((l) => /^const /.test(l));
  const listed = lineOf((l) => l === SPEC.doi[0].moi[0]);
  const unnamed = (line) =>
    `an old expectation changed that cau-doi.json does not name: ${FILE}:${line}`;
  const reds = [
    ["a case taken away", broken([aCase]), `${FILE}: fewer cases than the base`],
    ["an assertion taken away", broken([anAssertion]), `${FILE}: fewer assertions than the base`],
    [
      "a line outside the list",
      broken([another], [{ ...another, text: `${another.text} //` }]),
      unnamed(another.line),
    ],
    [
      "a listed line given other words",
      broken([listed], [{ ...listed, text: '    const buttons = [...bar.querySelectorAll("a")]' }]),
      unnamed(listed.line),
    ],
  ];
  let missed = 0;
  for (const [name, got, want] of reds) {
    const ok = got.includes(want);
    if (!ok) missed += 1;
    console.log(`${ok ? "red as wanted" : "NOT RED"} · ${name}: ${want}`);
  }
  process.exit(missed === 0 ? 0 : 1);
}

const found = problems(changes);
for (const { tep, dong, ly_do } of SPEC.doi.filter((d) => d.them_sau_cong))
  console.log(`added after the gate · ${tep}:${dong} · ${ly_do}`);
for (const line of found) console.error(line);
console.log(
  `old test files touched: ${changes.size}; named changes: ${SPEC.doi.length}; problems: ${found.length}`,
);
process.exit(found.length === 0 ? 0 : 1);
