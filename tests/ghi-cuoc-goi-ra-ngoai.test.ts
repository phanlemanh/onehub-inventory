// Row 14a (ghi-cuoc-goi), E10c — SP-4 by the import graph, not by searching strings: nothing that sends a listing out
// of the company (the sharing module, the device's share door, every file that copies text for a person to send) reaches,
// by any chain of imports, a file whose SQL reads or writes owner_calls. The targets and the sources are derived from
// the code, never listed by hand. A positive control proves the walk finds such a chain when there is one: the
// history read reaches owner_calls. Pinned red message: «ra-ngoai: thư mục ra ngoài tới được dữ liệu cuộc gọi».
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "..");
const SRC = join(ROOT, "src");

/** SQL that names the table, not a comment that mentions it. */
const CALLS_SQL = /\b(?:from|into|join|update|table)\s+owner_calls\b/i;
/** A file that puts text in a person's hands to send: the clipboard or the device's share sheet. */
const COPIES = /navigator\.clipboard|\.writeText\(|from\s+['"]@\/lib\/share['"]/;

const isTest = (f: string) => /\.(test|spec)\.[jt]sx?$/.test(f);

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === "generated" ? [] : files(p);
    return /\.[jt]sx?$/.test(name) && !isTest(name) ? [p] : [];
  });
}

const ALL = files(SRC);
const text = new Map(ALL.map((f) => [f, readFileSync(f, "utf8")]));

/** The file an import names, or null for a package. */
function target(from: string, spec: string): string | null {
  const base = spec.startsWith("@/")
    ? join(SRC, spec.slice(2))
    : spec.startsWith(".")
      ? resolve(dirname(from), spec)
      : null;
  if (base === null) return null;
  for (const end of ["", ".ts", ".tsx", ".js", "/index.ts", "/index.tsx"]) {
    const p = base + end;
    if (existsSync(p) && statSync(p).isFile()) return p;
  }
  return null;
}

/**
 * The names inside braces that carry code, by their name in the other file: `type` names are erased when compiled and
 * carry neither code nor data, so they are dropped; `a as b` is `a`.
 */
function valueNames(braces: string): string[] {
  return braces
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x !== "" && !x.startsWith("type "))
    .map((x) => x.split(/\s+as\s+/)[0]!.trim());
}

/** What one file takes from others, and what it passes on. `names: null` is the whole module. */
interface Shape {
  imports: { to: string; names: string[] | null }[];
  /** `export { a as b } from "x"`: b → (x, a). */
  passes: Map<string, { to: string; name: string }>;
  /** `export * from "x"`. */
  passesAll: string[];
}

const shapes = new Map<string, Shape>();
function shape(file: string): Shape {
  const have = shapes.get(file);
  if (have) return have;
  const src = text.get(file) ?? "";
  const out: Shape = { imports: [], passes: new Map(), passesAll: [] };
  for (const m of src.matchAll(/^\s*import\s+(?!type\s)([^'";]*?)\s+from\s+['"]([^'"]+)['"]/gm)) {
    const to = target(file, m[2]!);
    if (!to) continue;
    const clause = m[1]!.trim();
    const braces = clause.match(/\{([^}]*)\}/);
    const bare = clause
      .replace(/\{[^}]*\}/, "")
      .replace(/,/g, "")
      .trim();
    if (bare !== "")
      out.imports.push({ to, names: null }); // a default or namespace import: the whole module
    else if (braces) {
      const names = valueNames(braces[1]!);
      if (names.length > 0) out.imports.push({ to, names });
    }
  }
  for (const m of src.matchAll(
    /^\s*import\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/gm,
  )) {
    const to = target(file, (m[1] ?? m[2])!);
    if (to) out.imports.push({ to, names: null });
  }
  for (const m of src.matchAll(/^\s*export\s+(?!type\s)\{([^}]*)\}\s*from\s+['"]([^'"]+)['"]/gm)) {
    const to = target(file, m[2]!);
    if (!to) continue;
    for (const part of m[1]!.split(",").map((x) => x.trim())) {
      if (part === "" || part.startsWith("type ")) continue;
      const [name, as] = part.split(/\s+as\s+/).map((x) => x.trim());
      out.passes.set(as ?? name!, { to, name: name! });
    }
  }
  for (const m of src.matchAll(/^\s*export\s+\*\s+from\s+['"]([^'"]+)['"]/gm)) {
    const to = target(file, m[1]!);
    if (to) out.passesAll.push(to);
  }
  shapes.set(file, out);
  return out;
}

/** A step of the walk: a file, and the one name taken from it (null: its own code, the whole module). */
type Step = { file: string; name: string | null };
const key = (s: Step) => `${s.file}#${s.name ?? "*"}`;

/** Where a step leads. A name a door passes on leads to the file that has it; a name of the file's own, to its code. */
function next(step: Step): Step[] {
  const sh = shape(step.file);
  if (step.name === null)
    return sh.imports.flatMap(({ to, names }): Step[] =>
      names === null ? [{ file: to, name: null }] : names.map((name) => ({ file: to, name })),
    );
  const passed = sh.passes.get(step.name);
  if (passed) return [{ file: passed.to, name: passed.name }];
  const own = new RegExp(
    `export\\s+(?:default\\s+)?(?:async\\s+)?(?:function\\*?|const|let|var|class|enum)\\s+${step.name}\\b|export\\s*\\{[^}]*\\b${step.name}\\b[^}]*\\}\\s*;`,
  );
  if (own.test(text.get(step.file) ?? "") || sh.passesAll.length === 0)
    return [{ file: step.file, name: null }];
  return sh.passesAll.map((to) => ({ file: to, name: step.name }));
}

/** The first chain of steps from the whole of `start` to a file of `goal`, or null. */
function chain(start: string, goal: ReadonlySet<string>): string[] | null {
  const first: Step = { file: start, name: null };
  const back = new Map<string, Step | null>([[key(first), null]]);
  const queue: Step[] = [first];
  while (queue.length > 0) {
    const at = queue.shift()!;
    if (goal.has(at.file)) {
      const path: string[] = [];
      for (let s: Step | null = at; s !== null; s = back.get(key(s)) ?? null)
        path.unshift(`${relative(ROOT, s.file)}${s.name ? ` (${s.name})` : ""}`);
      return path;
    }
    for (const n of next(at)) {
      if (back.has(key(n))) continue;
      back.set(key(n), at);
      queue.push(n);
    }
  }
  return null;
}

const rel = (f: string) => relative(ROOT, f);
const TARGETS = new Set(ALL.filter((f) => CALLS_SQL.test(text.get(f)!)));
const SOURCES = ALL.filter(
  (f) =>
    f.startsWith(join(SRC, "modules", "sharing") + "/") ||
    f.startsWith(join(SRC, "lib", "share") + "/") ||
    COPIES.test(text.get(f)!),
);

describe("ra-ngoai", () => {
  it("finds the files whose SQL names owner_calls, and the files that send out", () => {
    expect([...TARGETS].map(rel)).toContain("src/modules/listings/owner-calls.ts");
    expect(SOURCES.map(rel)).toContain("src/modules/sharing/ui/send-copy.ts");
    expect(SOURCES.map(rel)).toContain("src/lib/share/index.ts");
  });

  it("walks to owner_calls from the history read (positive control)", () => {
    expect(chain(join(SRC, "modules/listings/events-http.ts"), TARGETS)).not.toBeNull();
  });

  it.each(SOURCES.map(rel))("%s reaches no call data", (source) => {
    const found = chain(join(ROOT, source), TARGETS);
    expect(found, "ra-ngoai: thư mục ra ngoài tới được dữ liệu cuộc gọi").toBeNull();
  });
});
