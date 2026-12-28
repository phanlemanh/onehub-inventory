// Every door that writes «Tuỳ chỉnh sàn» says what it compares with what the person saw, or why it needs not
// (phi-va-truong-rieng-khong-de-len-nhau, AC-8). A door is one method of one route with one part of the screen. The list
// is read from the code, never typed here: the exported methods of the route files, and for a route with [part] the
// parts its handler accepts. A new route, method or part without a line below turns this file red with its name.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

import { LAYER_PARTS } from "@/modules/company-config/layer-types";

const ROUTES = ["src/app/api/v1/company", "src/app/api/v1/company-layer"];
const HANDLERS = "src/modules/company-config/company-layer-http.ts";

/** What a door compares the save with, or why the last save may win. */
type Line = { compares: string } | { because: string };
const ONE_WORD = "one word of its own: the last save wins and nothing else is lost (OOS-1)";
const ADDS = "adds a row and changes none";
const STOPS = "stops using one row, sends no content";
const DOORS: Record<string, Line> = {
  "PUT company/fee-schedule": { compares: "seenVersion with the version in force" },
  "PATCH company-layer/[part]/[id] · fields": {
    compares: "seenOptions with the field's options; a name goes alone (OOS-1)",
  },
  "PATCH company-layer/[part]/[id] · labels": { because: ONE_WORD },
  "PATCH company-layer/[part]/[id] · aliases": { because: ONE_WORD },
  "PATCH company-layer/[part]/[id] · templates": { because: ONE_WORD },
  "POST company-layer/[part] · labels": { because: ADDS },
  "POST company-layer/[part] · fields": { because: ADDS },
  "POST company-layer/[part] · aliases": { because: ADDS },
  "POST company-layer/[part] · pending-units": { because: ADDS },
  "POST company-layer/[part] · templates": { because: ADDS },
  "POST company-layer/[part]/[id]/retire · labels": { because: STOPS },
  "POST company-layer/[part]/[id]/retire · fields": { because: STOPS },
  "POST company-layer/[part]/[id]/retire · aliases": { because: STOPS },
  "POST company-layer/[part]/[id]/retire · pending-units": { because: STOPS },
  "POST company-layer/[part]/[id]/retire · templates": { because: STOPS },
  "POST company-layer/pending-units/match": { because: "asks for a matching, sends no content" },
  "POST company-layer/pending-units/assign": {
    because: "one project of a unit still waiting: the last choice wins (OOS-1)",
  },
  "POST company-layer/pending-projects/[id]/link": {
    compares: "a project already linked is refused",
  },
  "DELETE company-layer/pending-projects/[id]/link": {
    compares: "a project not linked is refused",
  },
};

type Source = Record<string, string>;
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
const readSource = (): Source =>
  Object.fromEntries(
    [...ROUTES.flatMap(walk).filter((f) => f.endsWith("/route.ts")), HANDLERS].map((f) => [
      f,
      readFileSync(f, "utf8"),
    ]),
  );

const parse = (path: string, text: string) =>
  ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
const nameOf = (n: ts.PropertyName) => (ts.isComputedPropertyName(n) ? n.getText() : n.text);

/** The names one declaration gives, `{ PUT }` and `[PUT]` included. */
const bound = (n: ts.BindingName): string[] =>
  ts.isIdentifier(n)
    ? [n.text]
    : n.elements.flatMap((e) => (ts.isOmittedExpression(e) ? [] : bound(e.name)));

/** Every writing method a route file exports, however it is written. */
function writes(path: string, text: string): string[] {
  const out: string[] = [];
  const WRITE = /^(POST|PUT|PATCH|DELETE)$/;
  parse(path, text).forEachChild((n) => {
    if (ts.isExportDeclaration(n) && n.exportClause && ts.isNamedExports(n.exportClause))
      out.push(...n.exportClause.elements.map((e) => e.name.text));
    if (!ts.canHaveModifiers(n)) return;
    if (!ts.getModifiers(n)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) return;
    if (ts.isFunctionDeclaration(n) && n.name) out.push(n.name.text);
    if (ts.isVariableStatement(n))
      out.push(...n.declarationList.declarations.flatMap((d) => bound(d.name)));
  });
  return out.filter((m) => WRITE.test(m));
}

/** The parts one handler of the layer names: the cases of its switch, and the keys of the body table it reads. */
function partsOf(text: string, handler: "add" | "edit", table: "ADD" | "EDIT"): string[] {
  const out = new Set<string>();
  const cases = (n: ts.Node): void => {
    if (ts.isCaseClause(n) && ts.isStringLiteral(n.expression)) out.add(n.expression.text);
    n.forEachChild(cases);
  };
  const visit = (n: ts.Node): void => {
    if (ts.isPropertyAssignment(n) && nameOf(n.name) === handler) cases(n);
    if (ts.isVariableDeclaration(n) && n.name.getText() === table && n.initializer) {
      const body = ts.isAsExpression(n.initializer) ? n.initializer.expression : n.initializer;
      if (ts.isObjectLiteralExpression(body))
        for (const p of body.properties) if (p.name) out.add(nameOf(p.name));
    }
    n.forEachChild(visit);
  };
  visit(parse(HANDLERS, text));
  return [...out];
}

function doorsOf(source: Source): string[] {
  const handlers = source[HANDLERS]!;
  const doors = Object.entries(source)
    .filter(([path]) => path !== HANDLERS)
    .flatMap(([path, text]) => {
      const route = path.replace("src/app/api/v1/", "").replace("/route.ts", "");
      return writes(path, text).flatMap((method) => {
        const door = `${method} ${route}`;
        if (!route.includes("[part]")) return [door];
        const parts = route.endsWith("/retire")
          ? [...LAYER_PARTS]
          : method === "POST"
            ? partsOf(handlers, "add", "ADD")
            : partsOf(handlers, "edit", "EDIT");
        // A route with parts whose parts cannot be read is not a route without doors.
        if (parts.length === 0) throw new Error(`DO-HONG: no part found for ${door}`);
        return parts.map((p) => `${door} · ${p}`);
      });
    });
  if (doors.length === 0) throw new Error("DO-HONG: no writing door found");
  return doors.sort();
}

/** Fails with the names of the doors that have no line, and of the lines whose door is gone. */
function check(source: Source): void {
  const doors = doorsOf(source);
  const silent = doors.filter((d) => !(d in DOORS));
  if (silent.length) throw new Error(`a door says nothing: ${silent.join(", ")}`);
  const gone = Object.keys(DOORS).filter((d) => !doors.includes(d));
  if (gone.length) throw new Error(`a line has no door: ${gone.join(", ")}`);
}

describe("cua-sua-so-ban", () => {
  const source = readSource();

  it("every writing door says what it compares, or why it needs not", () => {
    check(source);
    console.log(`cua-sua-so-ban: ${doorsOf(source).length} doors`);
  });

  it("a new route, a new method and a new part are named", () => {
    const route = "src/app/api/v1/company/notes/route.ts";
    for (const text of [
      "export function PUT() {}",
      "export const PUT = save;",
      "export const { PUT } = doors;",
      "export const { save: PUT } = doors;",
      'export { PUT } from "./x";',
    ])
      expect(() => check({ ...source, [route]: text })).toThrow(
        "a door says nothing: PUT company/notes",
      );
    const fees = "src/app/api/v1/company/fee-schedule/route.ts";
    expect(() =>
      check({ ...source, [fees]: `${source[fees]}\nexport function PATCH() {}\n` }),
    ).toThrow("a door says nothing: PATCH company/fee-schedule");
    const change = (from: string, to: string) => {
      expect(source[HANDLERS]!.split(from)).toHaveLength(2);
      return { ...source, [HANDLERS]: source[HANDLERS]!.replace(from, to) };
    };
    const named = "a door says nothing: PATCH company-layer/[part]/[id] · colours";
    expect(() =>
      check(change("const EDIT = {", "const EDIT = {\n  colours: z.object({}),")),
    ).toThrow(named);
    expect(() =>
      check(
        change(
          'default:\n            return error("not-found");',
          'case "colours":\n          default:\n            return error("not-found");',
        ),
      ),
    ).toThrow(named);
  });

  it("a door that is gone, and a list that reads as empty, are not green", () => {
    const { ["src/app/api/v1/company/fee-schedule/route.ts"]: _gone, ...rest } = source;
    expect(() => check(rest)).toThrow("a line has no door: PUT company/fee-schedule");
    expect(() => check({ [HANDLERS]: source[HANDLERS]! })).toThrow("DO-HONG");
    expect(() => check({ ...source, [HANDLERS]: "" })).toThrow("DO-HONG");
  });
});
