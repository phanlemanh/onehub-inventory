// E3 of roi-ho-so-doc-mot-lan: the row changes the body of `leftEdit` in one spec, and nothing else a test runs.
// Usage: node kiem-ham.mjs [--thay <old text> <new text>] [--them-tep <path>]
// Both versions of the spec are compared with `leftEdit` and the comment above it cut out: what is left must be the same,
// byte for byte, so no assertion, wait, retry or skip can have moved. The function itself may hold no time and no catch,
// neither as the row wrote it nor as the tree has it now. Before the row is in main, the files the branch changes are read
// too: only the spec, this dossier and wiki/log/. `--thay` breaks the row's version in one place, for a red side.
// Exit 0 in bounds; 1 with «ngoài phép: …»; 2 when the function has not changed; 3 when a break has no single place.
import { baseRev, consts, fixCommit, git, NAME, ROOT, SPEC, specAt } from "./ham.mjs";

const SLUG = "roi-ho-so-doc-mot-lan";
const args = process.argv.slice(2);
const opt = (n, at = 1) => (args.includes(n) ? args[args.indexOf(n) + at] : undefined);
const base = baseRev();
const inMain = base.endsWith("^");
const old = specAt(base);
let now = specAt(inMain ? fixCommit() : undefined);
const from = opt("--thay");
if (from !== undefined) {
  if (now.split(from).length !== 2) {
    console.error(`kiem-ham: không đúng một chỗ có «${from}»`);
    process.exit(3);
  }
  now = now.replace(from, () => opt("--thay", 2));
}

/** The spec without the function and the comment right above it, and the function's text. */
function cut(text) {
  const { from, to, text: body } = consts(text).get(NAME) ?? {};
  if (from === undefined) return { rest: text, body: "" };
  const head = text.slice(0, from);
  const start = /\*\/\n$/.test(head) ? head.lastIndexOf("/**") : from;
  return { rest: `${text.slice(0, start)}«${NAME}»${text.slice(to)}`, body };
}

const [a, b] = [cut(old), cut(now)];
if (a.body === b.body && a.rest === b.rest) {
  console.error(`kiem-ham: ${NAME} chưa đổi so với ${base.slice(0, 9)}`);
  process.exit(2);
}
const bad = [];
if (a.rest !== b.rest) {
  const [x, y] = [a.rest.split("\n"), b.rest.split("\n")];
  const i = y.findIndex((l, n) => l !== x[n]);
  bad.push(`${SPEC}: ngoài thân ${NAME} đổi «${(y[i] ?? x[y.length] ?? "").trim()}»`);
}
if (a.body === b.body) bad.push(`${SPEC}: ${NAME} chưa đổi`);
const tree = cut(specAt()).body;
for (const w of ["timeout", "waitFor", "setTimeout", "catch", "retries"])
  if (b.body.includes(w) || tree.includes(w)) bad.push(`${SPEC}: thân ${NAME} có «${w}»`);
const lines = (out) => out.split("\n").filter(Boolean);
const files = inMain
  ? []
  : [
      ...lines(git("-C", ROOT, "diff", "--name-only", "--no-renames", base)),
      ...lines(git("-C", ROOT, "ls-files", "--others", "--exclude-standard")),
    ];
if (opt("--them-tep")) files.push(opt("--them-tep"));
for (const f of files)
  if (f !== SPEC && !f.startsWith(`_acceptance/${SLUG}/`) && !f.startsWith("wiki/log/"))
    bad.push(`${f}: tệp ngoài danh sách`);
if (bad.length > 0) {
  for (const l of bad) console.error(`ngoài phép: ${l}`);
  process.exit(1);
}
console.log(
  `kiem-ham: ${inMain ? `ở commit ${fixCommit().slice(0, 9)} ` : ""}chỉ thân ${NAME} đổi so với ${git("-C", ROOT, "rev-parse", "--short=9", base)}; phần còn lại của ${SPEC} giống từng byte`,
);
