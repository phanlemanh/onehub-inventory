// Row mot-lan-luu-mot-dong, AC-10 (E6): every place that makes a row says how it stands to the same press sent twice. The
// list is doors.yaml; the code is read, not a list of it, so a new place is red until it is declared.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  doorsOf,
  migrationFiles,
  reaches,
  srcFiles,
  standingFunctions,
  type Door,
} from "./doors-read";

const KINDS = ["press-key", "another-way", "repeat-is-right", "later"] as const;
interface Declared {
  at: string;
  table: string;
  times: number;
  caller?: string;
  calls?: number;
  kind: (typeof KINDS)[number];
  why: string;
}

/**
 * Files that call something else by the name of a writer: no place that makes a row, so no line of the list and none of its
 * four kinds. Each is held to it below: the day it reaches a writer it is a door, and red until it is declared.
 */
const SAME_NAME: readonly { door: string; file: string }[] = [
  {
    door: "src/modules/messaging/reply/store.ts owner_reply_dismissals",
    file: "src/modules/messaging/ui/reply/reply-block.tsx",
  },
  {
    door: "src/modules/messaging/reply/store.ts owner_reply_dismissals",
    file: "src/app/api/v1/messaging/conversations/[id]/reply/dismiss/route.ts",
  },
  {
    door: "src/modules/messaging/reply/switch.ts owner_reply_switches",
    file: "src/app/api/v1/messaging/reading/route.ts",
  },
  {
    door: "src/modules/messaging/reply/store.ts owner_reply_dismissals",
    file: "src/components/templates/notify.ts",
  },
  {
    door: "src/modules/messaging/reply/switch.ts owner_reply_switches",
    file: "src/modules/contacts/ui/erase-dialog.tsx",
  },
];

/** The list, in the one shape this file is written in: a line `key: value`, a new item at `- `. */
function declared(text: string): Declared[] {
  const out: Record<string, string | number>[] = [];
  for (const line of text.split("\n")) {
    if (line.trim() === "" || line.startsWith("#")) continue;
    const m = /^(- | {2})([a-z]+): (.+)$/.exec(line);
    if (!m) throw new Error(`doors.yaml: not a line of the list: ${line}`);
    if (m[1] === "- ") out.push({});
    const value = m[3]!;
    out.at(-1)![m[2]!] = value.startsWith('"')
      ? (JSON.parse(value) as string)
      : /^\d+$/.test(value)
        ? Number(value)
        : value;
  }
  return out as unknown as Declared[];
}

const nameOf = (d: { at: string; table: string; caller?: string }) =>
  `${d.at} ${d.table}${d.caller ? ` by ${d.caller}` : ""}`;
/** One line for each door, or for each of its callers; with how many statements and calls there are. */
const linesOf = (doors: Door[]): (Omit<Declared, "kind" | "why"> & { file: string })[] =>
  doors.flatMap(({ at, table, times, callers }) => {
    const from = Object.entries(callers);
    return from.length === 0
      ? [{ at, table, times, file: at }]
      : from.map(([caller, calls]) => ({ at, table, times, caller, calls, file: caller }));
  });

const sameName = (line: { at: string; table: string; file: string }) =>
  SAME_NAME.some(
    (one) => one.door === nameOf({ at: line.at, table: line.table }) && one.file === line.file,
  );

/** What is wrong with the files said to share only a name: one that reaches a writer, or one that holds the name no more. */
function notOnlyNames(src: Record<string, string>, doors: Door[]): string[] {
  return SAME_NAME.flatMap(({ door, file }) => {
    const of = doors.find((d) => nameOf({ at: d.at, table: d.table }) === door);
    if (!of?.callers[file]) return [`the name is gone: ${file}`];
    return reaches(src[file]!, of.names) ? [`undeclared: ${file}`] : [];
  });
}

function differences(doors: Door[], list: Declared[]): string[] {
  const out: string[] = [];
  const said = new Map(list.map((d) => [nameOf(d), d]));
  if (said.size !== list.length) out.push("declared twice");
  for (const line of linesOf(doors)) {
    if (sameName(line)) continue;
    const d = said.get(nameOf(line));
    said.delete(nameOf(line));
    const calls = line.calls ?? 0;
    if (!d || line.times > d.times || calls > (d.calls ?? 0)) out.push(`undeclared: ${line.file}`);
    else if (line.times < d.times || calls < (d.calls ?? 0))
      out.push(`declared but gone: ${nameOf(line)}`);
  }
  return [...out, ...[...said.keys()].map((name) => `declared but gone: ${name}`)];
}

const src = srcFiles();
const migrations = migrationFiles();
const doors = doorsOf(src, migrations);
const list = declared(readFileSync("tests/mot-lan-luu/doors.yaml", "utf8"));

describe("every place that makes a row", () => {
  it("is declared, and nothing declared is gone", () => {
    console.info(
      `doors: ${doors.reduce((n, d) => n + d.times, 0)} statements, ${linesOf(doors).length} lines`,
    );
    expect(doors.length).toBeGreaterThan(50);
    expect(Object.keys(standingFunctions(migrations)).length).toBeGreaterThan(30);
    expect(differences(doors, list)).toEqual([]);
  });

  it("a file that shares only the name of a writer reaches none", () => {
    expect(notOnlyNames(src, doors)).toEqual([]);
  });

  it("has one of the four kinds, and why", () => {
    for (const d of list) {
      expect(KINDS, nameOf(d)).toContain(d.kind);
      expect(d.why.length, nameOf(d)).toBeGreaterThan(10);
    }
  });

  it("the call carries the code of its press; photos and imports are for later", () => {
    const kindOf = (table: string) => [
      ...new Set(list.filter((d) => d.table === table).map((d) => d.kind)),
    ];
    const byCaller = (table: string) =>
      Object.fromEntries(list.filter((d) => d.table === table).map((d) => [d.caller, d.kind]));
    expect(byCaller("owner_calls")).toEqual({
      "src/modules/listings/listings-http.ts": "press-key",
      "src/modules/messaging/reply/record.ts": "another-way",
    });
    // A photo taken from a message finds the one it made before (row ZL-7); one a person picks does not yet.
    expect(byCaller("listing_photos")).toEqual({
      "src/modules/listings/photos-http.ts": "later",
      "src/modules/messaging/photo-store.ts": "another-way",
    });
    for (const table of ["photo_bytes", "import_runs"])
      expect(kindOf(table), table).toEqual(["later"]);
  });
});

describe("the reading itself", () => {
  const CALLS = "src/modules/listings/owner-calls.ts";
  it("a new statement in a new file, in a known file, and in a function of the database", () => {
    const insert = "export async function f(c) { await c.query(`INSERT INTO owner_calls (id)`); }";
    expect(differences(doorsOf({ ...src, "src/new.ts": insert }, migrations), list)).toEqual([
      "undeclared: src/new.ts",
    ]);
    const photos = "src/modules/listings/photo-store.ts";
    expect(
      differences(doorsOf({ ...src, [photos]: src[photos]! + src[photos]! }, migrations), list),
    ).toEqual([`undeclared: ${photos}`]);
    const fn =
      "create or replace function app.new_one() returns void language plpgsql as $$ begin insert into public.listings (id) values (null); end $$;";
    expect(
      differences(doorsOf(src, { ...migrations, "db/migrations/999_x.sql": fn }), list),
    ).toEqual(["undeclared: db: app.new_one"]);
  });
  it("a new caller, in a new file and in a known one", () => {
    const call = "await recordOwnerCall(c, id, call);";
    expect(differences(doorsOf({ ...src, "src/new.ts": call }, migrations), list)).toEqual([
      "undeclared: src/new.ts",
    ]);
    const through = "await saveChange(c, door, input, { source });";
    expect(differences(doorsOf({ ...src, "src/new.ts": through }, migrations), list)).toEqual([
      "undeclared: src/new.ts",
    ]);
    const http = "src/modules/listings/listings-http.ts";
    expect(
      differences(doorsOf({ ...src, [http]: `${src[http]}\n${call}` }, migrations), list),
    ).toEqual([`undeclared: ${http}`]);
  });
  it("a statement that is gone, and a function dropped", () => {
    const without = Object.fromEntries(Object.entries(src).filter(([path]) => path !== CALLS));
    expect(differences(doorsOf(without, migrations), list)).toEqual([
      `declared but gone: ${CALLS} owner_calls by src/modules/listings/listings-http.ts`,
      `declared but gone: ${CALLS} owner_calls by src/modules/messaging/reply/record.ts`,
    ]);
    const drop = "drop function app.messaging_here(uuid, boolean);";
    expect(
      differences(doorsOf(src, { ...migrations, "db/migrations/999_x.sql": drop }), list),
    ).toEqual(["declared but gone: db: app.messaging_here conversation_viewers"]);
  });
  it("a file that shared only a name, and now takes the writer: undeclared", () => {
    for (const { door, file } of SAME_NAME) {
      const name = doors.find((d) => nameOf({ at: d.at, table: d.table }) === door)!.names[0]!;
      for (const more of [
        `import { ${name} } from "@/modules/messaging/server";`,
        `import {\n  other,\n  ${name} as mine,\n} from "../store";`,
        `import * as store from "../store";`,
        `const store = await import("../store");`,
        "const sql = `insert into owner_calls (id)`;",
      ]) {
        const now = { ...src, [file]: `${more}\n${src[file]}` };
        expect(notOnlyNames(now, doorsOf(now, migrations)), more).toContain(`undeclared: ${file}`);
      }
      const gone = { ...src, [file]: "" };
      expect(notOnlyNames(gone, doorsOf(gone, migrations))).toContain(`the name is gone: ${file}`);
    }
  });
  it("a word in a comment is no statement and no call", () => {
    const words = "// insert into listings\n/* recordOwnerCall( */\n";
    expect(differences(doorsOf({ ...src, "src/new.ts": words }, migrations), list)).toEqual([]);
  });
});
