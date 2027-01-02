// E4 (AC-4): the change is the one that was read and written down, line for line and in order (doi.txt), and nothing
// beside it. It compares two fixed commits; then it reads what later commits did to the same files up to HEAD: a limit that
// was touched, a line of the change that is gone, a retry or a skip. Exit 0 as written; 1 with one «E4: …» line per fault.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const at = (name) => fileURLToPath(new URL(name, import.meta.url));
const [BASE, CODE] = readFileSync(at("moc.txt"), "utf8").trim().split(/\s+/);
const git = (...a) =>
  execFileSync("git", ["-c", "color.ui=false", "-c", "core.quotepath=false", ...a], { encoding: "utf8", maxBuffer: 64 << 20 });

/** Every file the change touches, and the lines it takes away and adds, in order. */
const linesOf = (diff) => diff.split("\n").filter((l) => /^([+-]|deleted file|new file)/.test(l));
const seen = linesOf(git("diff", "--no-ext-diff", "--no-renames", "-U0", BASE, CODE, "--"));
if (process.argv[2] === "ke") {
  console.log(seen.join("\n"));
  process.exit(0);
}
const written = readFileSync(at("doi.txt"), "utf8").trimEnd().split("\n");
/** The first place where the two readings part, and nothing when they are the same. */
function fault(a, b) {
  const i = a.findIndex((l, k) => l !== b[k]);
  if (i >= 0) return `not written down: ${a[i]}`;
  return a.length < b.length ? `written down, not there: ${b[a.length]}` : "";
}

/** A line that takes a check away or lets a red case pass, whoever wrote it down. */
const looser = (lines) =>
  lines.filter((l) => /^\+(?!\+\+ ).*(retries|\.skip\(|\.fixme\(|\.only\()/.test(l) || /^-(?!-- ).*(expect\(|\bfail\(|\bthrow )/.test(l));
const mine = new Set(written.filter((l) => /^\+(?!\+\+ )./.test(l)).map((l) => l.slice(1)));
/** What came after the pinned commit, in the files of the change. */
const later = (lines) => [
  ...looser(lines),
  ...lines.filter((l) => /^[+-].*(withinMs|SWAP_LIMIT_MS =)/.test(l) || (/^-(?!-- )/.test(l) && mine.has(l.slice(1)))),
];

const wrong = [];
const found = fault(seen, written);
if (found) wrong.push(found);
for (const l of looser(written)) wrong.push(`written down, but looser: ${l}`);
const files = written.filter((l) => l.startsWith("+++ b/")).map((l) => l.slice(6));
for (const l of later(linesOf(git("diff", "--no-ext-diff", "--no-renames", "-U0", CODE, "HEAD", "--", ...files)))) wrong.push(`since the pinned commit: ${l}`);
// Red direction: the same reading of a change that also loosens something must name the line.
const more = [
  "+  retries: 2,",
  "+    test.skip(true);",
  "+export const SWAP_LIMIT_MS = 8_000;",
  "-  expect(message, `${recipe.id}: pha \"${brk.name}\"`).toMatch(pinned(brk, ctx.screen));",
  "+++ b/src/app/globals.css",
];
for (const line of more) {
  for (const place of [seen.length, 3])
    if (fault([...seen.slice(0, place), line, ...seen.slice(place)], written) !== `not written down: ${line}`) wrong.push(`blind to «${line}»`);
}
for (const line of ["+  retries: 2,", "+    test.skip(true);", more[3]]) if (!looser([line]).length) wrong.push(`blind to a looser line: «${line}»`);
for (const line of ["-        withinMs: 15_000,", "+export const SWAP_LIMIT_MS = 8_000;", "-  const started = Date.now();"])
  if (!later([line]).length) wrong.push(`blind to a later «${line}»`);
for (const w of wrong) console.error(`E4: ${w}`);
if (wrong.length) process.exit(1);
console.log(`E4: ${written.filter((l) => l.startsWith("+++ ")).length} files, every line as written down, none looser, none touched since; five other changes are each named`);
