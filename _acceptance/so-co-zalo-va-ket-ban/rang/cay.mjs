// What pha.mjs and hinh.mjs share: a copy of a tree in the system's temporary folder, so the working tree is never touched.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

export function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}
export function must(cmd, args, opts) {
  const r = sh(cmd, args, opts);
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")}\n${r.out}`);
  return r.out;
}

/** Puts the files of the working tree under `paths` (all of them when none is named) in `dir`: tracked and new ones. */
export function overlay(dir, ...paths) {
  const names = must("git", [
    ...["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard", "--"],
    ...paths,
  ]);
  for (const rel of names.split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
  }
}

/** The tree as it stands, or as it was at `commit`, with the packages cloned in (copy on write, no space taken). */
export function copyOf(commit) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "ket-ban-")));
  if (commit) {
    const tar = join(dir, "tree.tar");
    must("git", ["-C", ROOT, "archive", "--format=tar", "-o", tar, commit]);
    must("tar", ["-xf", tar, "-C", dir]);
    rmSync(tar);
  } else overlay(dir);
  must("cp", ["-cR", join(ROOT, "node_modules"), join(dir, "node_modules")]);
  rmSync(join(dir, "node_modules", ".cache"), { recursive: true, force: true });
  // The browser suite asks git which records a run changed (tests/e2e-db/canh-ho-so.ts).
  must("git", ["init", "-q", dir]);
  return dir;
}
export const drop = (dir) => rmSync(dir, { recursive: true, force: true });

/** The text with one place of it changed; a break that fits none, or several, is not the break it says it is. */
export function changed(whole, from, to, where) {
  const times = whole.split(from).length - 1;
  if (times !== 1) throw new Error(`the break fits ${times} places of ${where}: ${from.slice(0, 70)}`);
  return whole.replace(from, () => to);
}
export function edit(dir, rel, from, to) {
  const path = join(dir, rel);
  writeFileSync(path, changed(readFileSync(path, "utf8"), from, to, rel));
}

const MIGRATIONS = "db/migrations/";
/** Every definition and every drop of a function or a policy in a migration, in the order they run. */
function piecesOf(whole) {
  const found = [];
  for (const m of whole.matchAll(
    /^(create(?: or replace)?|drop) (?:function (?:if exists )?(app\.\w+)\s*\(|policy (?:if exists )?(\w+)\s+on\s+(?:public\.)?(\w+))/gim,
  )) {
    const name = m[2] ?? `the policy ${m[3]} on ${m[4]}`;
    const dropped = m[1].toLowerCase() === "drop";
    const rest = whole.slice(m.index);
    let length = 0;
    if (!dropped && m[2]) {
      const quote = /\$\w*\$/.exec(rest);
      const body = quote ? quote.index + quote[0].length : -1;
      const close = quote ? rest.indexOf(quote[0], body) : -1;
      if (close < 0) throw new Error(`the body of ${name} is not between two dollar quotes`);
      length = close + quote[0].length;
    } else if (!dropped) {
      length = /;[ \t]*(?:--.*)?$/m.exec(rest)?.index ?? -1;
      if (length < 0) throw new Error(`${name} never ends`);
    }
    found.push({ name, start: m.index, end: m.index + length, dropped });
  }
  return found;
}

/**
 * Where a break of `rel` has to be made for the product to run it. A committed migration keeps its text when a later one
 * writes a function or a policy again, so a break in the older file would change nothing: it goes to the last definition
 * instead. Throws when that is gone, or when the last definition does not hold the text exactly once.
 */
export function broken(root, rel, from, to) {
  const whole = readFileSync(join(root, rel), "utf8");
  const here = { rel, text: changed(whole, from, to, rel) };
  if (!rel.startsWith(MIGRATIONS)) return here;
  const at = whole.indexOf(from);
  const mine = piecesOf(whole).find((p) => at < p.end && at + from.length > p.start);
  if (!mine) return here;
  let last;
  for (const name of readdirSync(join(root, MIGRATIONS)).filter((n) => n.endsWith(".sql")).sort())
    for (const p of piecesOf(readFileSync(join(root, MIGRATIONS, name), "utf8")))
      if (p.name === mine.name) last = { ...p, rel: MIGRATIONS + name };
  if (last.dropped) throw new Error(`${mine.name} is dropped in ${last.rel}: ${from.slice(0, 70)}`);
  if (last.rel === rel && last.start === mine.start) return here;
  const text = readFileSync(join(root, last.rel), "utf8");
  const body = changed(text.slice(last.start, last.end), from, to, `${mine.name} in ${last.rel}`);
  return { rel: last.rel, text: text.slice(0, last.start) + body + text.slice(last.end) };
}
