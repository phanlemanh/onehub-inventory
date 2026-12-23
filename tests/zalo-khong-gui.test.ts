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

function read(dir: string): [string, string][] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : read(path);
    return /\.(ts|tsx|js|mjs|cjs)$/.test(entry.name)
      ? [[path, readFileSync(join(ROOT, path), "utf8")] as [string, string]]
      : [];
  });
}

/** Every place that breaks the rule, as `file:line what`. */
function breaks(files: Map<string, string>): string[] {
  const found: string[] = [];
  for (const [file, text] of files) {
    // A file that names neither the library nor the network cannot break the rule: skip the parse.
    const inService = file.startsWith("services/zalo/src/");
    if (!inService && !/zca-js|zalo\.me|zaloapp|zadn|zdn\.vn/i.test(text)) continue;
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
    const visit = (node: ts.Node): void => {
      const name = moduleOf(node);
      if (name !== null) {
        if (ZALO_LIBRARY.test(name) && !IMPORTERS.has(file)) say(node, "imports the Zalo library");
        if (inService && name === "(built at run time)")
          say(node, "loads a module built at run time");
        if (inService && NETWORK_MODULE.test(name)) say(node, `opens the network with ${name}`);
      }
      // An address may stand before, between or after the values put into a template.
      if (
        ts.isStringLiteralLike(node) ||
        ts.isTemplateHead(node) ||
        ts.isTemplateMiddleOrTemplateTail(node)
      ) {
        if (ZALO_ADDRESS.test(node.text)) say(node, "names a Zalo address");
      }
      // A declaration file only names types; it cannot open anything.
      if (
        inService &&
        !source.isDeclarationFile &&
        !NETWORK_FILES.has(file) &&
        ts.isIdentifier(node)
      )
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
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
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
      "a call straight to Zalo",
      "src/modules/messaging/planted.ts",
      'fetch("https://tt-chat1-wpa.chat.zalo.me/api/message/sms");',
      "src/modules/messaging/planted.ts:1 names a Zalo address",
    ],
    [
      "a call straight to Zalo whose address ends after a value",
      "src/modules/messaging/planted.ts",
      "fetch(`https://${host}.chat.zalo.me/api/message/sms`);",
      "src/modules/messaging/planted.ts:1 names a Zalo address",
    ],
    [
      "a call straight to Zalo between two values, in the file that may open the network",
      "services/zalo/src/product-client.ts",
      "fetch(`https://${host}.chat.zalo.me/${path}`);",
      `services/zalo/src/product-client.ts:${files.get("services/zalo/src/product-client.ts")?.split("\n").length ?? 0} names a Zalo address`,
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
});
