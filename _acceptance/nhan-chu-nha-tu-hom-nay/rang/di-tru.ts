// Where a function or a policy stands as the database runs it: in the last migration that defines it. A break names the object and
// not the file, so that a later row that writes the function anew is broken too, and no break changes a body nothing calls any more.
// Read by node itself (pha.mjs) and by Playwright (pha.pw.ts): types only, nothing to build.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MIGRATIONS = "db/migrations";
/** The last migration, whichever it is: something new is written at its end. */
export const LAST = "the last migration";
/** `where`: a file, LAST, `function app.name` or `policy name on table`. `from` null: `to` is written at the end of the file. */
export type Edit = [where: string, from: string | null, to: string];
type Read = (rel: string) => string;

/** A sentence that is not there, or there twice, breaks nothing: that is an error, never a break that was seen. */
export function replaceOnce(text: string, from: string, to: string, where: string): string {
  const places = text.split(from).length - 1;
  if (places !== 1) throw new Error(`the break fits ${places} places of ${where}: ${from}`);
  return text.replace(from, () => to);
}

const migrations = (root: string): string[] =>
  readdirSync(join(root, MIGRATIONS))
    .filter((file) => file.endsWith(".sql"))
    .sort()
    .map((file) => `${MIGRATIONS}/${file}`);

/** Throws when no migration defines the object, or a later one takes it away. */
function placeOf(root: string, read: Read, object: string) {
  const [, fn] = /^function app\.(\w+)$/.exec(object) ?? [];
  const [, policy, table] = /^policy (\w+) on (\w+)$/.exec(object) ?? [];
  if (!fn && !policy) throw new Error(`neither a function nor a policy: ${object}`);
  const name = fn ? `app\\.${fn}\\(` : `${policy} on ${table}\\b`;
  const verbs = fn
    ? "create function|create or replace function|drop function|drop function if exists"
    : "create policy|alter policy|drop policy|drop policy if exists";
  const said = new RegExp(`^(?:${verbs}) ${name}`, "gm");
  for (const file of migrations(root).reverse()) {
    const sql = read(file);
    const last = [...sql.matchAll(said)].at(-1);
    if (!last) continue;
    if (last[0].startsWith("drop")) throw new Error(`${object} is taken away in ${file}`);
    const close = fn ? "$f$;" : ";";
    const end = sql.indexOf(close, last.index) + close.length;
    if (end < last.index) throw new Error(`${object} has no end in ${file}`);
    return { file, start: last.index, end };
  }
  throw new Error(`no migration defines ${object}`);
}

const onDisk =
  (root: string): Read =>
  (rel) =>
    readFileSync(join(root, rel), "utf8");

/** The function as the migrations leave it, to be run on a database that has it. */
export function functionOf(root: string, name: string): string {
  const read = onDisk(root);
  const { file, start, end } = placeOf(root, read, `function app.${name}`);
  return read(file).slice(start, end).replace(/^create function/, "create or replace function");
}

/** The files as they would be with all these edits, one after another. Nothing is written. */
export function broken(root: string, edits: readonly Edit[]): Map<string, string> {
  const changed = new Map<string, string>();
  const read: Read = (rel) => changed.get(rel) ?? onDisk(root)(rel);
  for (const [where, from, to] of edits) {
    const isObject = /^(function|policy) /.test(where);
    if (isObject && from !== null) {
      const { file, start, end } = placeOf(root, read, where);
      const sql = read(file);
      const body = replaceOnce(sql.slice(start, end), from, to, `${where}, ${file}`);
      changed.set(file, sql.slice(0, start) + body + sql.slice(end));
      continue;
    }
    const file = where === LAST ? migrations(root).at(-1)! : where;
    const text = read(file);
    changed.set(file, from === null ? `${text}\n${to}\n` : replaceOnce(text, from, to, file));
  }
  return changed;
}
