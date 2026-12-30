// Row mot-lan-luu-mot-dong, AC-10 (E6): every place that makes a row, read from the code: the statements in src, those in
// the database functions still standing after the last migration, and, where one statement serves several callers, each
// caller. A statement a migration runs once is no door: nobody presses it.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export interface Door {
  /** The file in src, or `db: <function>`. */
  at: string;
  table: string;
  /** How many statements make a row of this table there. */
  times: number;
  /** The files that call the function the statement stands in, when there is more than one; with the number of calls. */
  callers: Record<string, number>;
  /** The names its callers are found by. */
  names: string[];
}
type Files = Record<string, string>;

export function filesUnder(dir: string, fits: (name: string) => boolean): Files {
  const out: Files = {};
  for (const one of readdirSync(dir, { recursive: true, encoding: "utf8" })) {
    const path = join(dir, one);
    if (fits(one)) out[path] = readFileSync(path, "utf8");
  }
  return out;
}
export const srcFiles = () =>
  filesUnder("src", (n) => /\.tsx?$/.test(n) && !/\.test\.|^generated\//.test(n));
export const migrationFiles = () => filesUnder("db/migrations", (n) => n.endsWith(".sql"));

/** Comments out, so a word in one is neither a statement nor a call. */
const bare = (code: string) =>
  code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*(\/\/|--).*$/gm, "");
const INSERT = /\binsert\s+into\s+"?([a-z_]+(?:\.[a-z_]+)?)"?/gi;
const tableOf = (name: string) => name.toLowerCase().replace(/^public\./, "");

/**
 * A writer whose caller serves other files in its turn: they are doors too, or a way of their own would hide behind it. The
 * save of a unit writes the call for the ordinary door and for a message of the owner (row ZL-6).
 */
const SAVES_FOR_OTHERS: Record<string, string> = { recordOwnerCall: "saveChange" };

const namesOf = (name: string | undefined) =>
  [name, name && SAVES_FOR_OTHERS[name]].filter(
    (one) => one !== undefined && one !== "",
  ) as string[];

/**
 * Whether a file that holds one of these names can reach the writer behind it: it makes a row itself, or it takes the name,
 * or a whole module, from another file. A file that does none of it calls something else by the same name.
 */
export function reaches(text: string, names: readonly string[]): boolean {
  const code = bare(text);
  const taken = [
    ...code.matchAll(/^(?:import|export)\s[^;]*?\sfrom\s*["'][^"']+["']/gm),
    ...code.matchAll(/^.*\b(?:import|require)\(.*$/gm),
  ].map((m) => m[0]);
  return (
    [...code.matchAll(INSERT)].length > 0 ||
    taken.some(
      (line) =>
        /\*|\b(?:import|require)\(/.test(line) ||
        names.some((name) => new RegExp(`(?<![\\w$])${name}(?![\\w$])`).test(line)),
    )
  );
}

/** The functions of the database as the last migration leaves them, by name: a later body takes the place of an earlier. */
export function standingFunctions(migrations: Files): Files {
  const standing: Files = {};
  const EVENT =
    /\bcreate\s+(?:or\s+replace\s+)?function\s+([a-z_.]+)\s*\([\s\S]*?\bas\s+(\$[a-z_]*\$)([\s\S]*?)\2|\bdrop\s+function\s+(?:if\s+exists\s+)?([a-z_.]+)/gi;
  for (const path of Object.keys(migrations).sort())
    for (const [, name, , body, dropped] of bare(migrations[path]!).matchAll(EVENT)) {
      if (dropped) delete standing[tableOf(dropped)];
      else standing[tableOf(name!)] = body!;
    }
  return standing;
}

export function doorsOf(src: Files, migrations: Files): Door[] {
  const code = Object.fromEntries(Object.entries(src).map(([path, text]) => [path, bare(text)]));
  const doors = new Map<string, Door>();
  const add = (
    at: string,
    table: string,
    callers: Record<string, number>,
    names: string[] = [],
  ) => {
    const key = `${at} ${table}`;
    const door = doors.get(key) ?? { at, table, times: 0, callers: {}, names: [] };
    doors.set(key, {
      ...door,
      times: door.times + 1,
      callers: { ...door.callers, ...callers },
      names: [...new Set([...door.names, ...names])],
    });
  };
  const callersOf = (name: string | undefined, own: string) => {
    const out: Record<string, number> = {};
    if (!name) return out;
    for (const one of namesOf(name)) {
      const call = new RegExp(`(?<!function )(?<![\\w$])${one.replace(".", "\\.")}\\(`, "g");
      for (const [path, text] of Object.entries(code)) {
        const n = [...text.matchAll(call)].length;
        const itsOwn = path === own || (one !== name && text.includes(`function ${one}(`));
        if (n > 0 && !itsOwn) out[path] = (out[path] ?? 0) + n;
      }
    }
    return Object.values(out).reduce((a, b) => a + b, 0) > 1 ? out : {};
  };
  for (const [path, text] of Object.entries(code))
    for (const found of text.matchAll(INSERT)) {
      const before = text.slice(0, found.index);
      const inside = [
        ...before.matchAll(/^export (?:async )?(?:function|const) ([A-Za-z_$][\w$]*)/gm),
      ].at(-1)?.[1];
      add(path, tableOf(found[1]!), callersOf(inside, path), namesOf(inside));
    }
  for (const [name, body] of Object.entries(standingFunctions(migrations)))
    for (const found of body.matchAll(INSERT)) add(`db: ${name}`, tableOf(found[1]!), {});
  return [...doors.values()].sort((a, b) => (`${a.at} ${a.table}` < `${b.at} ${b.table}` ? -1 : 1));
}
