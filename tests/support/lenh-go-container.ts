// Finds every command in the repository that removes a Docker container, and says whether it also removes the
// container's anonymous volumes. A disposable Postgres leaves its data volume behind when the flag is missing: on
// 2026-12-24 a machine held 247 of them, 26 GB (record go-postgres-kem-volume). Reads three spellings: a shell or
// Makefile line, a Node call with an argument list, and a list that starts with the program's own name.
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";
import { join } from "node:path";

export interface ContainerRemoval {
  file: string;
  line: number;
  /** The words after the program's name, joined by one space. */
  command: string;
  /** The first container named, as written: a variable stays a variable. Empty when the names come from elsewhere. */
  target: string;
  removesVolumes: boolean;
}

/** The places the record go-postgres-kem-volume fixed. The scan must find at least these. */
export const KNOWN_SITES: readonly { file: string; count: number }[] = [
  { file: "mk/db.mk", count: 1 },
  { file: "db/scripts/ci-db-chia-phan.sh", count: 2 },
  { file: "db/scripts/ci-thu.sh", count: 1 },
  { file: "tests/db/rieng-cum.ts", count: 1 },
  { file: "tools/deploy/thu-ban-dung.sh", count: 1 },
];

const NOT_CODE = /^(?:_acceptance|docs|wiki)\/|\.md$/;
// A line that starts with a star is a comment only when a space, a slash or a star follows: `*)` opens an arm of a shell case.
const COMMENT_LINE = /^[ \t]*(?:#|\/\/|\/\*|\*(?=[ \t/*]|$)).*$/gm;
// The program's name in a shell line; make allows @, + and - right before it at the start of a recipe line.
const SHELL_CALL = /(?:^[ \t]*[@+-]+|(?<![\w.-]))docker(?=[ \t])/gm;
const LIST_CALL = /(?:["'`]docker["'`]\s*,\s*\[|\bdocker\w*\(\s*\[|\[\s*["'`]docker["'`]\s*,)/g;
const LIST_ITEM = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`|([^\s,"'`][^,]*)/g;
const GLOBAL_WITH_VALUE = new Set([
  "--config",
  "--context",
  "--host",
  "--log-level",
  "-H",
  "-c",
  "-l",
]);
const CLOSER: Readonly<Record<string, string>> = { "(": ")", "{": "}" };

// Joined in messages only: this file is scanned like any other, and must not read as a removal itself.
const PROGRAM = "docker";

const blank = (s: string): string => " ".repeat(s.length);

/** The end of `$(…)` or `${…}` that opens at `at`, or of the quoted text that starts there; -1 when it never closes. */
function endOfGroup(text: string, at: number): number {
  const open = text[at]!;
  const close = CLOSER[open] ?? open;
  let depth = 0;
  for (let i = at; i < text.length; i++) {
    const c = text[i]!;
    if (c === "\\") i++;
    else if (c === close && (close !== open ? --depth === 0 : i > at)) return i;
    else if (c === open) depth++;
  }
  return -1;
}

/** The words of one shell command from `at` to the end of the command. `quote` closes the text the command sits in. */
function shellWords(text: string, at: number, quote: string): string[] {
  const lineEnd = text.indexOf("\n", at);
  const rest = text.slice(at, lineEnd === -1 ? undefined : lineEnd);
  const words: string[] = [];
  let word = "";
  const push = () => {
    if (word) words.push(word);
    word = "";
  };
  for (let i = 0; i < rest.length; i++) {
    const c = rest[i]!;
    if (c === " " || c === "\t") push();
    else if (c === "#" && !word) break;
    else if (c === quote || ";&|)}]`".includes(c)) break;
    else if (c === "<" || c === ">") {
      if (/^\d+$/.test(word)) word = "";
      break;
    } else if (c === '"' || c === "'" || (c === "$" && /[({]/.test(rest[i + 1] ?? ""))) {
      const end = endOfGroup(rest, c === "$" ? i + 1 : i);
      if (end === -1) break;
      word += c === "$" ? rest.slice(i, end + 1) : rest.slice(i + 1, end);
      i = end;
    } else word += c;
  }
  push();
  return words;
}

/** The items of the list that is open at `at`. */
function listWords(text: string, at: number): string[] {
  let end = at;
  for (let depth = 1; end < text.length; end++) {
    if (text[end] === "[") depth++;
    else if (text[end] === "]" && --depth === 0) break;
  }
  return [...text.slice(at, end).matchAll(LIST_ITEM)].map((m) =>
    (m[1] ?? m[2] ?? m[3] ?? m[4] ?? "").trim(),
  );
}

/** Reads the words after the program's name; null when they do not remove a container. */
function readRemoval(words: string[]): Omit<ContainerRemoval, "file" | "line"> | null {
  let i = 0;
  while (words[i]?.startsWith("-")) i += GLOBAL_WITH_VALUE.has(words[i]!) ? 2 : 1;
  const group = words[i] === "container";
  if (group) i++;
  if (words[i] !== "rm" && !(group && words[i] === "remove")) return null;
  const args = words.slice(i + 1);
  const stop = args.indexOf("--");
  const flags = (stop === -1 ? args : args.slice(0, stop)).filter((a) => a.startsWith("-"));
  return {
    command: words.join(" "),
    target: args.find((a) => !a.startsWith("-")) ?? "",
    removesVolumes: flags.some(
      (f) => /^-[a-z]*v[a-z]*$/.test(f) || /^--volumes(?:=true)?$/.test(f),
    ),
  };
}

export function findContainerRemovals(file: string, text: string): ContainerRemoval[] {
  if (!text.includes("docker")) return [];
  // Every replacement keeps the length, so a position still tells its line.
  const code = text.replace(COMMENT_LINE, blank);
  const joined = code.replace(/\\\r?\n/g, blank);
  const found: (ContainerRemoval & { at: number })[] = [];
  const add = (at: number, words: string[]) => {
    const removal = readRemoval(words);
    const line = text.slice(0, at).split("\n").length;
    if (removal) found.push({ at, file, line, ...removal });
  };
  for (const m of joined.matchAll(SHELL_CALL)) {
    const start = m.index + m[0].length - "docker".length;
    const before = joined[start - 1] ?? "";
    add(start, shellWords(joined, m.index + m[0].length, /["'`]/.test(before) ? before : ""));
  }
  for (const m of code.matchAll(LIST_CALL)) {
    const start = m.index + m[0].indexOf("docker");
    add(start, listWords(code, m.index + m[0].length));
  }
  return found.sort((a, b) => a.at - b.at).map(({ at: _at, ...removal }) => removal);
}

/**
 * Every removal in the code under `root`: all files but the records, the docs and the wiki. New files git does not track
 * yet are read too, so a fault shows before the commit that adds them.
 */
export function scanCode(root: string): ContainerRemoval[] {
  return execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 1 << 26,
  })
    .split("\0")
    .filter((file) => file && !NOT_CODE.test(file))
    .flatMap((file) => {
      const stat = lstatSync(join(root, file), { throwIfNoEntry: false });
      return stat?.isFile()
        ? findContainerRemovals(file, readFileSync(join(root, file), "utf8"))
        : [];
    });
}

/** One line for each removal that leaves the container's anonymous volumes behind. */
export function withoutVolumes(found: readonly ContainerRemoval[]): string[] {
  return found
    .filter((r) => !r.removesVolumes)
    .map((r) => `${r.file}:${r.line} ${PROGRAM} rm thiếu -v`);
}

/** One line for each known file where the scan finds fewer removals than the record fixed. */
export function lostSites(found: readonly ContainerRemoval[]): string[] {
  return KNOWN_SITES.filter(
    ({ file, count }) => found.filter((r) => r.file === file).length < count,
  ).map(({ file }) => `mất chỗ gỡ: ${file}`);
}
