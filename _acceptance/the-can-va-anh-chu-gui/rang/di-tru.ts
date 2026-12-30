// Where a function, a policy or a trigger stands as the database runs it: in the last migration that defines it. A break names the
// object and not the file, so that a later row that writes it anew is broken too, and no break changes a body nothing calls any
// more. A sentence that is not there, or there twice, is an error, never a break that was seen.
// Read by node itself (pha.mjs) and by Playwright (pha.pw.ts): types only, nothing to build.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MIGRATIONS = "db/migrations";
/** A sentence that stands once in all the migrations: a grant, an index, a constraint. */
export const SQL = "the migrations";
/** `where`: a file, SQL, `function app.name`, `policy name on table` or `trigger name on table`. */
export type Edit = [where: string, from: string, to: string];
type Read = (rel: string) => string;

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

/** The start of every sentence that makes the object or takes it away. */
function saying(object: string): RegExp {
  const [, fn] = /^function app\.(\w+)$/.exec(object) ?? [];
  if (fn)
    return new RegExp(
      `^(?:create|create or replace|drop) function (?:if exists )?app\\.${fn}\\(`,
      "gm",
    );
  const [, kind, name, table] = /^(policy|trigger) (\w+) on (\w+)$/.exec(object) ?? [];
  if (kind === "policy")
    return new RegExp(`^(?:create|alter|drop) policy (?:if exists )?${name} on ${table}\\b`, "gm");
  if (kind === "trigger")
    return new RegExp(
      `^(?:create|drop) trigger (?:if exists )?${name} [^;]*?\\bon ${table}\\b`,
      "gm",
    );
  throw new Error(`neither a function, a policy nor a trigger: ${object}`);
}

/** Where the sentence that starts here ends: for a function, after the body between its two marks ($$, $f$). */
function endOf(sql: string, start: number, isFunction: boolean): number {
  let from = start;
  if (isFunction) {
    const mark = /\bas (\$\w*\$)/g;
    mark.lastIndex = start;
    const open = mark.exec(sql);
    const close = open ? sql.indexOf(open[1]!, mark.lastIndex) : -1;
    if (close < 0) return -1;
    from = close + open![1]!.length;
  }
  return sql.indexOf(";", from) + 1 || -1;
}

/** Throws when no migration defines the object, or a later one takes it away. */
function placeOf(root: string, read: Read, object: string) {
  for (const file of migrations(root).reverse()) {
    const sql = read(file);
    const last = [...sql.matchAll(saying(object))].at(-1);
    if (!last) continue;
    if (last[0].startsWith("drop")) throw new Error(`${object} is taken away in ${file}`);
    const end = endOf(sql, last.index, object.startsWith("function "));
    if (end < 0) throw new Error(`${object} has no end in ${file}`);
    return { file, start: last.index, end };
  }
  throw new Error(`no migration defines ${object}`);
}

const onDisk =
  (root: string): Read =>
  (rel) =>
    readFileSync(join(root, rel), "utf8");

/** The object as the migrations leave it, to be run on a database that has it. */
export function definitionOf(root: string, object: string): string {
  const read = onDisk(root);
  const { file, start, end } = placeOf(root, read, object);
  return read(file)
    .slice(start, end)
    .replace(/^create (function|trigger)/, "create or replace $1");
}

/** The files as they would be with all these edits, one after another. Nothing is written. */
export function broken(root: string, edits: readonly Edit[]): Map<string, string> {
  const changed = new Map<string, string>();
  const read: Read = (rel) => changed.get(rel) ?? onDisk(root)(rel);
  for (const [where, from, to] of edits) {
    if (/^(function|policy|trigger) /.test(where)) {
      const { file, start, end } = placeOf(root, read, where);
      const sql = read(file);
      const body = replaceOnce(sql.slice(start, end), from, to, `${where}, ${file}`);
      changed.set(file, sql.slice(0, start) + body + sql.slice(end));
      continue;
    }
    let file = where;
    if (where === SQL) {
      const holds = migrations(root).filter((one) => read(one).includes(from));
      if (holds.length !== 1) throw new Error(`the break fits ${holds.length} migrations: ${from}`);
      file = holds[0]!;
    }
    changed.set(file, replaceOnce(read(file), from, to, file));
  }
  return changed;
}
