// E1 (AC-1): the change is the one that was read and written down, line for line (doi.txt), and nothing beside it.
// It compares two fixed commits, so what other rows merge later cannot turn it; then it reads the same files at HEAD: no
// line of the change may be gone, and none may have come that gives a test more room. Exit 0 as written; 1 with one «E1: …» line per fault.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const git = (...a) =>
  execFileSync("git", ["-c", "color.ui=false", "-c", "core.quotepath=false", ...a], { encoding: "utf8", maxBuffer: 64 << 20 });
const at = (name) => fileURLToPath(new URL(name, import.meta.url));
const [BASE, CODE] = readFileSync(at("moc.txt"), "utf8").trim().split(/\s+/);

/** Every file the change touches, and the lines it takes away and adds, in order. */
const linesOf = (diff) =>
  diff
    .split("\n")
    .filter((l) => /^(\+\+\+ b\/|--- a\/|[+-])/.test(l) || /^(deleted|new) file/.test(l))
    .join("\n");
const faults = (seen, written) => {
  const a = seen.split("\n");
  const b = written.split("\n");
  return [
    ...a.filter((l) => !b.includes(l)).map((l) => `not written down: ${l}`),
    ...b.filter((l) => !a.includes(l)).map((l) => `written down, not there: ${l}`),
    ...(a.length !== b.length ? [`${a.length} lines, ${b.length} written down`] : []),
  ];
};

const seen = linesOf(git("diff", "--no-ext-diff", "--no-renames", "-U0", BASE, CODE, "--"));
const written = readFileSync(at("doi.txt"), "utf8").trimEnd();
let red = 0;
for (const f of faults(seen, written)) {
  red = 1;
  console.error(`E1: ${f}`);
}
/** What later commits did to the same files: a line of the change that is gone, or a line of theirs that gives more room. */
const LOOSER = /retries|timeout|setTimeout|\.skip\(|\.fixme\(|\.only\(|\.slow\(|disableRules|\bexclude\(/i;
const linesIn = (text, line) => text.split("\n").filter((l) => l === line).length;
const files = written.split("\n").filter((l) => l.startsWith("+++ b/")).map((l) => l.slice(6));
function later(file, atCode, atHead) {
  const out = [];
  const code = new Set(atCode.split("\n"));
  for (const l of new Set(atHead.split("\n")))
    if (LOOSER.test(l) && linesIn(atHead, l) > linesIn(atCode, l)) out.push(`looser since the pinned commit: ${file}: ${l.trim()}`);
  let mine = false;
  for (const l of written.split("\n")) {
    if (l.startsWith("+++ b/")) mine = l.slice(6) === file;
    else if (mine && l.startsWith("+") && l !== "+" && code.has(l.slice(1)) && linesIn(atHead, l.slice(1)) < linesIn(atCode, l.slice(1)))
      out.push(`gone since the pinned commit: ${file}: ${l.slice(1).trim()}`);
  }
  return out;
}
const read = (rev, file) => git("show", `${rev}:${file}`);
for (const f of files)
  for (const l of later(f, read(CODE, f), read("HEAD", f))) {
    red = 1;
    console.error(`E1: ${l}`);
  }
const KET_BAN = "tests/e2e/ket-ban.spec.ts";
const ketBan = read(CODE, KET_BAN);
const config = read(CODE, "playwright.config.ts");
for (const [what, file, before, after, want] of [
  ["a retry added later", "playwright.config.ts", config, config.replace("  projects:", "  retries: 2,\n  projects:"), "looser"],
  ["a longer expect added later", "playwright.config.ts", config, config.replace("  projects:", "  expect: { timeout: 20_000 },\n  projects:"), "looser"],
  ["a budget put back later", KET_BAN, ketBan, ketBan.replace("\n    test.setTimeout(360_000);", "\n    test.setTimeout(180_000);"), "gone"],
]) {
  if (before === after || !later(file, before, after).some((l) => l.startsWith(want))) {
    red = 1;
    console.error(`E1: blind to ${what}`);
  }
}
// Red direction: the same reading of a change that also loosens something must name the line.
for (const extra of [
  "+  retries: 2,",
  "+  expect: { timeout: 20_000 },",
  "+  test.skip(true);",
  "+++ b/src/modules/messaging/ui/inbox/copy.ts",
]) {
  if (!faults(`${seen}\n${extra}`, written).includes(`not written down: ${extra}`)) {
    red = 1;
    console.error(`E1: blind to «${extra}»`);
  }
}
if (red) process.exit(1);
console.log(`E1: ${written.split("\n").filter((l) => l.startsWith("+++")).length} files, every line as written down, none looser at HEAD; seven looser changes are each named`);
