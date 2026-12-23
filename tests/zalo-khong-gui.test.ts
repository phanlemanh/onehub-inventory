// AC-9 of noi-zalo-cua-san (row ZL-1), SP-3: no line of code sends a Zalo message. The library can send, so this reads
// the syntax tree of the service and of the product: one file imports the library, that file names nothing outside a
// closed list, and nobody calls a Zalo address directly.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..");
const ADAPTER = "services/zalo/src/zalo-adapter.ts";

/** The library's own names the adapter may use, then the few of the language it needs. */
const LIBRARY = ["loginQR", "login", "listener", "on", "start", "stop", "abort"];
const LANGUAGE = [
  ...["type", "data", "actions", "ts", "image", "display_name", "cookie", "imei", "userAgent"],
  ...["QRCodeGenerated", "QRCodeExpired", "QRCodeScanned", "QRCodeDeclined", "GotLoginInfo"],
  ...["User", "message", "status", "aborted", "addEventListener", "includes", "isFinite"],
  ...["onCode", "onScanned", "onExpired", "onDeclined", "reject", "resolve", "promise"],
  ...["now", "then", "race", "cause", "code", "zalo", "seen"],
];
const ALLOWED = new Set([...LIBRARY, ...LANGUAGE]);
/** Checks by hand that the library still has these names; the service never loads it. */
const SURFACE_CHECK = "services/zalo/test/surface.ts";
const IMPORTERS = new Set([ADAPTER, SURFACE_CHECK]);
const NETWORK_FILES = new Set([ADAPTER, "services/zalo/src/product-client.ts"]);
const NETWORK_MODULE = /^(node:)?(http|https|http2|net|tls|dgram|ws|undici|axios)$/;
const NETWORK_NAME = new Set(["fetch", "WebSocket", "XMLHttpRequest", "EventSource"]);
const ZALO_ADDRESS = /(^|[/.@])(zalo\.me|zaloapp\.com|zadn\.vn|zdn\.vn)/i;
const ZALO_LIBRARY = /^zca-js(\/|$)/;

const READ = /\.(ts|tsx|js|jsx|mjs|cjs|mts|cts|json)$/;

function read(dir: string): [string, string][] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : read(path);
    return READ.test(entry.name)
      ? [[path, readFileSync(join(ROOT, path), "utf8")] as [string, string]]
      : [];
  });
}

/** The text an expression writes, as far as the code says it: a dot stands for each part known only at run time. */
function written(node: ts.Node): string | null {
  if (ts.isStringLiteralLike(node)) return node.text;
  if (
    ts.isParenthesizedExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node)
  )
    return written(node.expression);
  const all = (parts: readonly ts.Node[], between = "") => {
    const texts = parts.map(written);
    return texts.every((t) => t === null) ? null : texts.map((t) => t ?? ".").join(between);
  };
  if (ts.isTemplateExpression(node))
    return node.templateSpans.reduce(
      (text, span) => text + (written(span.expression) ?? ".") + span.literal.text,
      node.head.text,
    );
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken)
    return all([node.left, node.right]);
  if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
    const { expression: on, name } = node.expression;
    if (name.text === "concat" && !ts.isArrayLiteralExpression(on))
      return all([on, ...node.arguments]);
    if (name.text === "join" && ts.isArrayLiteralExpression(on)) {
      const [by] = node.arguments;
      return all(on.elements, by ? (written(by) ?? ".") : ",");
    }
  }
  return null;
}

const known = new Map<string, { text: string; found: string[] }>();

/** Every place that breaks the rule, as `file:line what`. A file read before, unchanged, is not read again. */
function breaks(files: Map<string, string>): string[] {
  return [...files].flatMap(([file, text]) => {
    const before = known.get(file);
    if (before?.text === text) return before.found;
    const found = breaksOf(file, text);
    if (!before) known.set(file, { text, found });
    return found;
  });
}

function breaksOf(file: string, text: string): string[] {
  const found: string[] = [];
  const inService = file.startsWith("services/zalo/src/");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const say = (node: ts.Node, what: string) => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
    found.push(`${file}:${line + 1} ${what}`);
  };
  const moduleOf = (node: ts.Node): string | null => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier)
      return (node.moduleSpecifier as ts.StringLiteral).text;
    if (!ts.isCallExpression(node)) return null;
    const loads =
      node.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(node.expression) && node.expression.text === "require");
    const [first] = node.arguments;
    if (!loads || !first) return null;
    return ts.isStringLiteralLike(first) ? first.text : "(built at run time)";
  };
  const visit = (node: ts.Node, told = false): void => {
    const name = moduleOf(node);
    if (name !== null) {
      if (ZALO_LIBRARY.test(name) && !IMPORTERS.has(file)) say(node, "imports the Zalo library");
      if (inService && name === "(built at run time)")
        say(node, "loads a module built at run time");
      if (inService && NETWORK_MODULE.test(name)) say(node, `opens the network with ${name}`);
    }
    if (!told && ZALO_ADDRESS.test(written(node) ?? "")) {
      say(node, "names a Zalo address");
      told = true; // its parts say the same address
    }
    // A declaration file only names types; it cannot open anything.
    if (inService && !source.isDeclarationFile && !NETWORK_FILES.has(file) && ts.isIdentifier(node))
      if (NETWORK_NAME.has(node.text)) say(node, `opens the network with ${node.text}`);
    if (file === ADAPTER) {
      if (ts.isElementAccessExpression(node)) say(node, "reaches a name built at run time");
      if (ts.isPropertyAccessExpression(node) && !ALLOWED.has(node.name.text))
        say(node, `uses ${node.name.text}`);
      if (ts.isBindingElement(node) && ts.isObjectBindingPattern(node.parent)) {
        const taken = node.propertyName ?? node.name;
        if (node.dotDotDotToken || !ts.isIdentifier(taken) || !ALLOWED.has(taken.text))
          say(node, `takes ${taken.getText(source)}`);
      }
    }
    ts.forEachChild(node, (child) => visit(child, told));
  };
  visit(source);
  return found;
}

const files = new Map([...read("services/zalo"), ...read("src")]);

/** The real files, with one of them changed. */
function planted(file: string, change: (text: string) => string): Map<string, string> {
  return new Map(files).set(file, change(files.get(file) ?? ""));
}

describe("no line of code sends a Zalo message", () => {
  it("holds for the service and the product as they are", () => {
    expect(files.has(ADAPTER)).toBe(true);
    expect(files.size).toBeGreaterThan(300);
    expect(files.get(ADAPTER)).toContain('from "zca-js"');
    expect(breaks(files)).toEqual([]);
    const loadsTheCheck = [...files].filter(([, text]) => /from ["'][^"']*\/surface/.test(text));
    expect(loadsTheCheck).toEqual([]);
  });

  const lines = files.get(ADAPTER)?.split("\n").length ?? 0;
  const last = (code: string) => (text: string) => `${text}${code}\n`;
  it.each([
    ["a send", ADAPTER, "api.sendMessage('x', 'y');", `${ADAPTER}:${lines} uses sendMessage`],
    [
      "a send taken apart",
      ADAPTER,
      "const { sendMessage } = api;",
      `${ADAPTER}:${lines} takes sendMessage`,
    ],
    [
      "a send whose name is put together",
      ADAPTER,
      'api[name + "Message"]("x");',
      `${ADAPTER}:${lines} reaches a name built at run time`,
    ],
    [
      "the library in another file",
      "src/modules/messaging/planted.ts",
      'import { Zalo } from "zca-js";',
      "src/modules/messaging/planted.ts:1 imports the Zalo library",
    ],
    [
      "the library loaded later",
      "services/zalo/src/planted.ts",
      'await import("zca-js");',
      "services/zalo/src/planted.ts:1 imports the Zalo library",
    ],
    [
      "the network from another file of the service",
      "services/zalo/src/planted.ts",
      "fetch(address);",
      "services/zalo/src/planted.ts:1 opens the network with fetch",
    ],
  ])("goes red on %s", (_what, file, code, want) => {
    expect(breaks(planted(file, last(code)))).toEqual([want]);
  });

  // Every way of writing an address that this file promises to see. An address put together at run time from a name
  // (`https://${host}`) or read from the settings of the machine is out of its reach.
  const CALLER = "src/modules/messaging/planted.ts";
  it.each([
    ["a plain string", 'fetch("https://tt.chat.zalo.me/api");'],
    ["a template with nothing put in", "fetch(`https://tt.chat.zalo.me/api`);"],
    ["a template, before the value", "fetch(`https://tt.chat.zalo.me/${path}`);"],
    ["a template, between two values", "fetch(`https://${host}.chat.zalo.me/${path}`);"],
    ["a template, after the value", "fetch(`https://${host}.chat.zalo.me/api`);"],
    ["a template, right after the value", "fetch(`https://${host}zalo.me/api`);"],
    ["a template cut inside the name", 'fetch(`https://tt.chat.za${"lo"}.me/api`);'],
    ["strings added together", 'fetch("https://" + host + ".chat.zalo.me/api");'],
    ["strings cut inside the name", 'fetch("https://tt.chat.za" + "lo.me" + path);'],
    ["strings joined", 'fetch(["https://tt.chat", "zalo", "me"].join("."));'],
    ["strings put one after another", 'fetch("https://tt.chat.za".concat("lo.me/api"));'],
    ["letters written by their number", 'fetch("https://tt.chat.\\x7aalo.me/api");'],
    ["capital letters", 'fetch("https://tt.chat.ZALO.me/api");'],
    ["another of its domains", 'fetch("https://upload.zdn.vn/api");'],
  ])("goes red on an address written as %s", (_what, code) => {
    expect(breaks(planted(CALLER, () => code))).toEqual([`${CALLER}:1 names a Zalo address`]);
  });

  it.each([
    [
      "a constant of another file",
      "src/lib/planted-address.ts",
      'export const A = "https://chat.zalo.me";',
    ],
    ["a data file", "src/lib/planted-address.json", '{\n  "address": "https://chat.zalo.me"\n}'],
  ])("goes red on an address kept in %s", (_what, kept, text) => {
    const both = planted(CALLER, () => 'import { A } from "@/lib/planted-address";\nfetch(A);').set(
      kept,
      text,
    );
    expect(READ.test(kept), "the file is not read").toBe(true);
    expect(breaks(both)).toEqual([
      `${kept}:${kept.endsWith(".json") ? 2 : 1} names a Zalo address`,
    ]);
  });

  it("goes red in a file that may open the network", () => {
    const product = "services/zalo/src/product-client.ts";
    const at = files.get(product)!.split("\n").length;
    expect(breaks(planted(product, last("fetch(`https://${host}.chat.zalo.me/api`);")))).toEqual([
      `${product}:${at} names a Zalo address`,
    ]);
  });
});
