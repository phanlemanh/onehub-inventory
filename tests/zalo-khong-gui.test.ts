// AC-9 of noi-zalo-cua-san (row ZL-1) and of hop-thu-doc-va-tra-loi (row ZL-2), SP-3: only the task table sends. This
// reads the syntax tree of the service and of the product: one file imports the library, that file names nothing outside
// a closed list, the library's send stands once, in the adapter's sendText, only the task table calls sendText, once, and
// nobody calls a Zalo address directly. Row ZL-4 adds the invitation to be friends, held the same way, and that the product
// asks for a lookup, an invitation or a message on a press alone: in no loop, on no timer, not when something opens.
// Of the doors of row ZL-5 one alone sends, once: the press of one unit to one of its owners.
// Row ZL-7 reads the photos owners sent, by the owner's word of 2026-12-25: one file of the product names the two places
// they are kept, through a reader that only gets, carries nothing of a session and follows no redirect.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..");
const ADAPTER = "services/zalo/src/zalo-adapter.ts";

/** The library's own names the adapter may use, then the few of the language it needs. */
const LIBRARY = [
  ...["loginQR", "login", "listener", "on", "start", "stop", "abort"],
  ...["findUser", "getUserInfo", "getFriendRequestStatus", "getOwnId", "requestOldMessages"],
];
const LANGUAGE = [
  ...["type", "data", "actions", "ts", "image", "display_name", "cookie", "imei", "userAgent"],
  ...["QRCodeGenerated", "QRCodeExpired", "QRCodeScanned", "QRCodeDeclined", "GotLoginInfo"],
  ...["User", "message", "status", "aborted", "addEventListener", "includes", "isFinite"],
  ...["onCode", "onScanned", "onExpired", "onDeclined", "reject", "resolve", "promise"],
  ...["now", "then", "race", "cause", "code", "zalo", "seen", "name", "test", "find", "some"],
  ...["get", "set", "replace", "replaceAll", "slice", "splice", "length", "forEach", "push"],
  ...["entries", "canParse", "protocol", "hostname", "href", "endsWith"],
  // A call that stalled is stopped, so that it cannot arrive after the person was told it may not have.
  ...["signal", "timeout", "any", "inUse", "zaloCallMs"],
];
/** What the adapter reads from what Zalo gave, and the limit of a text. */
const READS = [
  ...["isSelf", "msgId", "uidFrom", "msgType", "content", "receiveChars"],
  ...["is_friend", "is_requesting", "is_requested", "uid", "avatar"],
  ...["changed_profiles", "phoneNumber"],
  // Row ZL-7: where the photo of an owner is kept, its words and its place among the photos sent with it. Read, never called.
  ...["thumb", "description", "params", "group_layout_id", "id_in_group"],
  ...["parse", "isInteger", "pictureAddressChars", "captionChars"],
];
const ALLOWED = new Set([...LIBRARY, ...LANGUAGE, ...READS]);
const TASK_TABLE = "services/zalo/src/task-table.ts";
/** What reaches a person: the adapter's method, the one library call that stands once in it, and what a caller does. */
const REACHES = [
  { method: "sendText", library: "sendMessage", does: "sends a message" },
  { method: "askFriend", library: "sendFriendRequest", does: "asks someone to be friends" },
];
/** Where Zalo keeps pictures: a constant of the adapter, and what its test compares with. Never an address to call. */
const PICTURE_HOSTS = new Set([".zadn.vn", ".zdn.vn"]);
const KNOWS_PICTURES = new Set([
  ADAPTER,
  "services/zalo/test/zalo-adapter.test.ts",
  "src/modules/messaging/photos-http.test.ts",
]);
/** Row ZL-7: the one file of the product that names them, everything it may write and call, and the reader it goes through. */
const OWNER_PICTURES = "src/modules/messaging/owner-pictures.ts";
const PICTURE_READER = "src/lib/pictures/read.ts";
const OWNER_PICTURE_HOSTS = new Set(["zadn.vn", "zdn.vn"]);
const PICTURE_CALL = [
  "url",
  [
    'redirect: "manual"',
    'cache: "no-store"',
    'credentials: "omit"',
    'referrerPolicy: "no-referrer"',
    "signal: call.signal",
  ].join(", "),
];
const IS_TEST = /\.test\.tsx?$|^services\/zalo\/test\//;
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

/** The name a piece of code takes from an object: `a.name`, `a["name"]`, `{ name } = a`. */
function taken(node: ts.Node): string | null {
  if (ts.isPropertyAccessExpression(node)) return node.name.text;
  if (ts.isElementAccessExpression(node)) return written(node.argumentExpression);
  if (!ts.isBindingElement(node) || !ts.isObjectBindingPattern(node.parent)) return null;
  const name = node.propertyName ?? node.name;
  return ts.isIdentifier(name) || ts.isStringLiteralLike(name) ? name.text : null;
}

/** Whether the nearest method around the node has this name. */
function within(node: ts.Node, name: string): boolean {
  let at = node.parent;
  while (at && !ts.isMethodDeclaration(at)) at = at.parent;
  return !!at && ts.isMethodDeclaration(at) && at.name.getText() === name;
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
  const seen = new Set<string>();
  /** True the first time a name is asked about in this file. */
  const first = (what: string) => !seen.has(what) && !!seen.add(what);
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
    const loaded = moduleOf(node);
    if (loaded !== null) {
      if (ZALO_LIBRARY.test(loaded) && !IMPORTERS.has(file)) say(node, "imports the Zalo library");
      if (inService && loaded === "(built at run time)")
        say(node, "loads a module built at run time");
      if (inService && NETWORK_MODULE.test(loaded)) say(node, `opens the network with ${loaded}`);
    }
    const text = written(node) ?? "";
    const isPictureHost =
      (PICTURE_HOSTS.has(text) && KNOWS_PICTURES.has(file)) ||
      (OWNER_PICTURE_HOSTS.has(text) && file === OWNER_PICTURES);
    if (!told && ZALO_ADDRESS.test(text) && !isPictureHost) {
      say(node, "names a Zalo address");
      told = true; // its parts say the same address
    }
    if (file === OWNER_PICTURES) {
      const isImport = text === "@/lib/pictures/read" && ts.isImportDeclaration(node.parent);
      if (text && !told && !isPictureHost && !isImport) say(node, "names another place");
      if (ts.isCallExpression(node) && node.expression.getText(source) !== "readPicture")
        say(node, `calls ${node.expression.getText(source)}`);
    }
    if (file === PICTURE_READER && ts.isCallExpression(node)) {
      const called = node.expression.getText(source);
      if (NETWORK_NAME.has(called)) say(node, `opens the network with ${called}`);
      const [url, how, ...more] = node.arguments;
      const said =
        how && ts.isObjectLiteralExpression(how)
          ? [url!.getText(source), how.properties.map((of) => of.getText(source)).join(", ")]
          : [];
      if (called === "send" && (more.length > 0 || said.join("|") !== PICTURE_CALL.join("|")))
        say(node, "calls for a picture in another way");
    }
    // A declaration file only names types; it cannot open anything.
    if (inService && !source.isDeclarationFile && !NETWORK_FILES.has(file) && ts.isIdentifier(node))
      if (NETWORK_NAME.has(node.text)) say(node, `opens the network with ${node.text}`);
    const name = taken(node);
    const caller = REACHES.find(({ method }) => method === name);
    if (!IS_TEST.test(file) && caller && !(file === TASK_TABLE && first(caller.method)))
      say(node, caller.does);
    if (file === ADAPTER) {
      if (ts.isElementAccessExpression(node)) say(node, "reaches a name built at run time");
      const door = REACHES.find(({ library }) => library === name);
      const theCall = door && within(node, door.method) && first(door.library);
      if (ts.isPropertyAccessExpression(node) && !ALLOWED.has(node.name.text) && !theCall)
        say(node, `uses ${node.name.text}`);
      if (ts.isBindingElement(node) && ts.isObjectBindingPattern(node.parent)) {
        const from = node.propertyName ?? node.name;
        if (node.dotDotDotToken || !ts.isIdentifier(from) || !ALLOWED.has(from.text))
          say(node, `takes ${from.getText(source)}`);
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

describe("only the task table sends a Zalo message", () => {
  it("holds for the service and the product as they are", () => {
    expect(files.has(ADAPTER)).toBe(true);
    expect(files.size).toBeGreaterThan(300);
    expect(files.get(ADAPTER)).toContain('from "zca-js"');
    expect(files.get(ADAPTER)!.split(".sendMessage(")).toHaveLength(2);
    expect(files.get(TASK_TABLE)!.split(".sendText(")).toHaveLength(2);
    expect(files.get(ADAPTER)!.split(".sendFriendRequest(")).toHaveLength(2);
    expect(files.get(TASK_TABLE)!.split(".askFriend(")).toHaveLength(2);
    expect(breaks(files)).toEqual([]);
    const loadsTheCheck = [...files].filter(([, text]) => /from ["'][^"']*\/surface/.test(text));
    expect(loadsTheCheck).toEqual([]);
    // Reads the syntax tree of every file of the product: seconds alone, over twenty on a slow machine.
  }, 90_000);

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
    ["a send to a group", ADAPTER, "ThreadType.Group;", `${ADAPTER}:${lines} uses Group`],
    [
      "an ask to be friends",
      ADAPTER,
      'api.sendFriendRequest("x", "y");',
      `${ADAPTER}:${lines} uses sendFriendRequest`,
    ],
    [
      "a second send in a method of the same name",
      ADAPTER,
      'const more = { sendText() { session.sendMessage("x", "y"); } };',
      `${ADAPTER}:${lines} uses sendMessage`,
    ],
    [
      "another file of the service that sends",
      "services/zalo/src/planted.ts",
      'connection.sendText("x", "y");',
      "services/zalo/src/planted.ts:1 sends a message",
    ],
    [
      "a send of the product, by a name in quotes",
      "src/modules/messaging/planted.ts",
      'connection["send" + "Text"]("x", "y");',
      "src/modules/messaging/planted.ts:1 sends a message",
    ],
    [
      "a second send of the task table",
      TASK_TABLE,
      'connection.sendText("x", "y");',
      `${TASK_TABLE}:${files.get(TASK_TABLE)?.split("\n").length} sends a message`,
    ],
    [
      "a second ask in a method of the same name",
      ADAPTER,
      'const more = { askFriend() { session.sendFriendRequest("x", "y"); } };',
      `${ADAPTER}:${lines} uses sendFriendRequest`,
    ],
    [
      "an ask in the method that sends",
      ADAPTER,
      'const more = { sendText() { session.sendFriendRequest("x", "y"); } };',
      `${ADAPTER}:${lines} uses sendFriendRequest`,
    ],
    [
      "a look at many people at once",
      ADAPTER,
      "session.getMultiUsersByPhones(phones);",
      `${ADAPTER}:${lines} uses getMultiUsersByPhones`,
    ],
    [
      "another file of the service that asks someone to be friends",
      "services/zalo/src/planted.ts",
      'connection.askFriend("x", "y");',
      "services/zalo/src/planted.ts:1 asks someone to be friends",
    ],
    [
      "an ask of the product, by a name put together",
      "src/modules/messaging/planted.ts",
      'connection["ask" + "Friend"]("x", "y");',
      "src/modules/messaging/planted.ts:1 asks someone to be friends",
    ],
    [
      "a second ask of the task table",
      TASK_TABLE,
      'connection.askFriend("x", "y");',
      `${TASK_TABLE}:${files.get(TASK_TABLE)?.split("\n").length} asks someone to be friends`,
    ],
    [
      "a picture host in another file",
      "src/modules/messaging/planted.ts",
      'const host = ".zadn.vn";',
      "src/modules/messaging/planted.ts:1 names a Zalo address",
    ],
    [
      "a call to a picture host from the adapter",
      ADAPTER,
      'fetch("https://s120.zadn.vn/a");',
      `${ADAPTER}:${lines} names a Zalo address`,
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

  // Row ZL-7: the four things the owner was told about the reading of a photo, each broken once.
  const swap = (from: string, to: string) => (text: string) => {
    expect(text.split(from), from).toHaveLength(2);
    return text.replace(from, to);
  };
  const lineOf = (file: string, what: string) =>
    files.get(file)!.slice(0, files.get(file)!.indexOf(what)).split("\n").length;
  it.each([
    [
      "a photo asked for with something else than a GET",
      PICTURE_READER,
      swap('redirect: "manual",', 'method: "POST", redirect: "manual",'),
      `${PICTURE_READER}:${lineOf(PICTURE_READER, "send(url")} calls for a picture in another way`,
    ],
    [
      "a session that goes with the call",
      PICTURE_READER,
      swap('credentials: "omit"', 'credentials: "include"'),
      `${PICTURE_READER}:${lineOf(PICTURE_READER, "send(url")} calls for a picture in another way`,
    ],
    [
      "a redirect that is followed out of the two places",
      PICTURE_READER,
      swap('redirect: "manual"', 'redirect: "follow"'),
      `${PICTURE_READER}:${lineOf(PICTURE_READER, "send(url")} calls for a picture in another way`,
    ],
    [
      "a third place",
      OWNER_PICTURES,
      swap('"zdn.vn"]', '"zdn.vn", "example.com"]'),
      `${OWNER_PICTURES}:${lineOf(OWNER_PICTURES, '"zdn.vn"')} names another place`,
    ],
    [
      "a second file that names the two places",
      CALLER,
      () => 'const hosts = ["zadn.vn"];',
      `${CALLER}:1 names a Zalo address`,
    ],
    [
      "that file calling by itself",
      OWNER_PICTURES,
      last("fetch(address);"),
      `${OWNER_PICTURES}:${files.get(OWNER_PICTURES)?.split("\n").length} calls fetch`,
    ],
  ])("goes red on %s", (_what, file, change, want) => {
    expect(breaks(planted(file, change))).toEqual([want]);
  });

  it("goes red in a file that may open the network", () => {
    const product = "services/zalo/src/product-client.ts";
    const at = files.get(product)!.split("\n").length;
    expect(breaks(planted(product, last("fetch(`https://${host}.chat.zalo.me/api`);")))).toEqual([
      `${product}:${at} names a Zalo address`,
    ]);
  });
});

/** What puts one task in the table, by the name the product calls it: the store's function, the doors, the screen's own. */
const PLACES = new Set(["placeTask", "placeMessage", "sendAsk", "lookContact", "lookNumber"]);
const DOOR = /^\/(lookups\/(contact|number)|invitations|find|conversations\/[^/]+\/messages)$/;
/** These are words of other things too: here when asked of the screen's own holders, and `look` of anything that is called. */
const PLACES_OF = /\b(people|held|feed|inbox)\??\.(find|invite|look|send|resend|write)$/;
const LOOKS = /^look(Up)?$/;
const REPEATS = /^(map|forEach|flatMap|filter|reduce|some|every|from|allSettled|all)$/;
const LATER =
  /^(setTimeout|setInterval|setImmediate|queueMicrotask|requestAnimationFrame|requestIdleCallback|after|wait)$/;
const OPENS = /^use(Layout|Insertion)?Effect(Event)?$/;
/** A person's press, and nothing that a page does by itself, such as opening, showing or taking the focus. */
const PRESS = /^on(Click|Select|Send|Find)$/;
/** A door of the server: somebody's request, which the screen makes on a press. */
const REQUEST = /^(door|handler)$/;
/** Keeps the function and asks with it in its own `lookUp`, which is watched like the rest. */
const KEEPS = /^useLookups$/;
const COMPONENT = /^[A-Z][a-z]/;

const pressed = new Map<string, { text: string; found: string[] }>();

/** Every place of the product that asks for a task without a press of its own, as `file:line what`. */
function unpressed(files: Map<string, string>): string[] {
  return [...files].flatMap(([file, text]) => {
    if (!file.startsWith("src/") || !/\.tsx?$/.test(file) || IS_TEST.test(file)) return [];
    const before = pressed.get(file);
    if (before?.text === text) return before.found;
    const found = unpressedOf(file, text);
    if (!before) pressed.set(file, { text, found });
    return found;
  });
}

function unpressedOf(file: string, text: string): string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const found: string[] = [];
  /** The file's own functions that ask for a task: a name, or `this.name`. */
  const own = new Set<string>();
  const asks = (node: ts.Node): boolean => {
    if (ts.isPropertyAccessExpression(node)) {
      const called = ts.isCallExpression(node.parent) && node.parent.expression === node;
      return (
        PLACES.has(node.name.text) ||
        PLACES_OF.test(node.getText()) ||
        own.has(node.getText()) ||
        (called && LOOKS.test(node.name.text))
      );
    }
    if (ts.isIdentifier(node)) {
      const by = node.parent;
      const used =
        ts.isCallExpression(by) && (by.expression === node || by.arguments.includes(node));
      return used && (PLACES.has(node.text) || own.has(node.text));
    }
    return ts.isStringLiteralLike(node) && ts.isCallExpression(node.parent) && DOOR.test(node.text);
  };
  /** The name of the function a node stands in, when it stands in one that is called by name. */
  const named = (node: ts.Node): string | null => {
    if (ts.isFunctionDeclaration(node)) return node.name?.text ?? null;
    if (ts.isMethodDeclaration(node)) return `this.${node.name.getText()}`;
    if (!ts.isArrowFunction(node) && !ts.isFunctionExpression(node)) return null;
    const by = node.parent;
    if (ts.isVariableDeclaration(by)) return by.name.getText();
    return ts.isPropertyDeclaration(by) ? `this.${by.name.getText()}` : null;
  };
  /** Up from the asking to the press it hangs on, or to what asks by itself. */
  const why = (asking: ts.Node): string | null => {
    let byName = false;
    for (let at = asking; at.parent; at = at.parent) {
      const by = at.parent;
      if ((ts.isJsxAttribute(by) || ts.isPropertyAssignment(by)) && PRESS.test(by.name.getText()))
        return null;
      if (ts.isIterationStatement(by, false)) return "asks in a loop";
      if (ts.isCallExpression(by) && (by.arguments as readonly ts.Node[]).includes(at)) {
        const name = taken(by.expression) ?? by.expression.getText();
        if (REPEATS.test(name)) return "asks in a loop";
        if (LATER.test(name)) return "asks on a timer";
        if (OPENS.test(name)) return "asks when something opens";
        if (REQUEST.test(name) || KEEPS.test(name)) return null;
      }
      const name = named(at);
      if (name && COMPONENT.test(name)) return "asks when something opens";
      if (name) own.add(name);
      byName ||= name !== null;
    }
    if (file.includes("/cron/")) return "asks on a timer";
    return byName ? null : "asks without a press";
  };
  /** Taken out of its holder, or under another name: that name asks from here on. */
  const renamed = (node: ts.Node): string | null => {
    if (ts.isBindingElement(node) && /^(look|lookNumber|invite)$/.test(taken(node) ?? ""))
      return node.name.getText();
    const by = node.parent;
    return asks(node) && by && ts.isVariableDeclaration(by) && by.initializer === node
      ? by.name.getText()
      : null;
  };
  const visit = (node: ts.Node): void => {
    const other = renamed(node);
    if (other) own.add(other);
    const what = !other && asks(node) ? why(node) : null;
    const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
    if (what) found.push(`${file}:${line + 1} ${what}`);
    ts.forEachChild(node, visit);
  };
  // Again while a function of the file turns out to ask: what calls it asks too.
  for (let before = -1; before !== own.size;) {
    before = own.size;
    found.length = 0;
    visit(source);
  }
  return [...new Set(found)];
}

describe("the product asks for a task on a press alone", () => {
  it("holds for the product as it is, and the database keeps no timetable", () => {
    const all = [...files].map(([, text]) => text).join("\n");
    for (const name of [
      "placeTask(",
      "people.look(",
      "people.lookNumber(",
      "people.invite(",
      "feed.write(",
    ])
      expect(all, name).toContain(name);
    expect(unpressed(files)).toEqual([]);
    const migrations = readdirSync(join(ROOT, "db/migrations"));
    expect(migrations.length).toBeGreaterThan(70);
    expect(
      migrations.filter((f) =>
        /cron\.schedule/.test(readFileSync(join(ROOT, "db/migrations", f), "utf8")),
      ),
    ).toEqual([]);
  });

  const FILE = "src/modules/messaging/ui/planted.tsx";
  it.each([
    ["a timer", "setTimeout(() => people.look(id), 9);", "asks on a timer"],
    ["a timer given the function itself", "setTimeout(people.look, 9, id);", "asks on a timer"],
    [
      "a timer that comes again",
      "setInterval(() => void people.invite(id), 9);",
      "asks on a timer",
    ],
    [
      "a timer that calls the door",
      'setTimeout(() => ask("/invitations", "POST", b), 9);',
      "asks on a timer",
    ],
    ["a timer of the store", "setTimeout(() => placeTask(client, task), 9);", "asks on a timer"],
    ["work left for after the answer", "after(() => placeTask(client, task));", "asks on a timer"],
    [
      "a function of the file, on a timer",
      "const go = () => people.look(id); setTimeout(go, 9);",
      "asks on a timer",
    ],
    [
      "a timer set inside a press",
      "const a = <A onClick={() => setTimeout(() => people.look(id), 9)} />;",
      "asks on a timer",
    ],
    ["a message on a timer", 'setTimeout(() => inbox.send("Chào"), 9);', "asks on a timer"],
    [
      "a message to every buyer of a list",
      'rows.map((r) => feed.write(drafts, "reply", r.text));',
      "asks in a loop",
    ],
    [
      "a message when a conversation opens",
      'useEffect(() => void inbox.send("Chào"), []);',
      "asks when something opens",
    ],
    [
      "a timer that calls the door of a message",
      'setTimeout(() => ask("/conversations/1/messages", "POST", b), 9);',
      "asks on a timer",
    ],
    ["a loop over the rows", "for (const r of rows) people.look(r.id);", "asks in a loop"],
    ["a map over the rows", "rows.map((r) => people.look(r.id));", "asks in a loop"],
    [
      "a record that opens",
      "useEffect(() => void people.look(id), [id]);",
      "asks when something opens",
    ],
  ])("goes red on %s", (_what, code, want) => {
    expect(unpressed(planted(FILE, () => code))).toEqual([`${FILE}:1 ${want}`]);
  });

  // A page does all of these by itself, whatever the one who holds the function is called.
  const OPENED = "asks when something opens";
  it.each([
    ["the store under its other name", "useEffect(() => void held.look(id), [id]);", OPENED],
    ["a holder of any name", "useEffect(() => void here[0].look(id), [id]);", OPENED],
    ["a layout effect", "useLayoutEffect(() => void people.look(id), [id]);", OPENED],
    [
      "a function taken out of its holder",
      "const { look } = people; useEffect(() => void look(id), [id]);",
      OPENED,
    ],
    [
      "a function given another name",
      "const go = people.look; useEffect(() => void go(id), [id]);",
      OPENED,
    ],
    ["a list being drawn", "function List() { people.look(id); return null; }", OPENED],
    [
      "a panel that opens",
      "const a = <A onOpenChange={() => people.look(id)} />;",
      "asks without a press",
    ],
    [
      "a field that takes the focus",
      "const a = <A onFocus={() => people.look(id)} />;",
      "asks without a press",
    ],
    [
      "a pointer passing by",
      "const a = <A onMouseEnter={() => people.look(id)} />;",
      "asks without a press",
    ],
    [
      "a number being typed",
      "const a = <A onChange={() => people.lookNumber(l, n)} />;",
      "asks without a press",
    ],
    [
      "a picture that loads",
      "const a = <A onLoad={() => people.invite(id)} />;",
      "asks without a press",
    ],
    [
      "an element that appears",
      "const a = <A ref={() => people.look(id)} />;",
      "asks without a press",
    ],
    ["an answer that came", "load({ onSuccess: () => people.look(id) });", "asks without a press"],
    ["a file that is read", "people.look(id);", "asks without a press"],
  ])("goes red on %s", (_what, code, want) => {
    expect(unpressed(planted(FILE, () => code))).toEqual([`${FILE}:1 ${want}`]);
  });

  it("goes red on a door called by a timetable, and stays green on a button in every row", () => {
    const cron = "src/app/api/cron/zalo/route.ts";
    expect(unpressed(planted(cron, () => "placeTask(client, task);"))).toEqual([
      `${cron}:1 asks on a timer`,
    ]);
    const rows = "rows.map((r) => <A key={r.id} onClick={() => people.look(r.id)} />);";
    expect(unpressed(planted(FILE, () => rows))).toEqual([]);
  });
});

/** The doors of rows ZL-3, ZL-6 and ZL-7 that only record: what each file may take from its own module, and what it may ask the database. */
const RECORDS: Record<string, { takes: Record<string, string[]>; calls: string[] }> = {
  "assign-http": {
    takes: { "./assign-store": ["assignConversation", "beHere", "readAssignees"] },
    calls: [],
  },
  "assign-store": {
    takes: {},
    // Row ZL-8a: whether the conversation is a buyer's, which nobody is given by hand. It reads, and answers in a person's session only.
    calls: ["messaging_assign", "conversation_assignees", "messaging_here", "conversation_given"],
  },
  "sender-http": { takes: { "./sender-store": ["correctNumber", "saveSender"] }, calls: [] },
  "sender-store": {
    takes: {},
    calls: ["messaging_claim", "messaging_claimed_is", "allowed"],
  },
  "unlock-http": { takes: { "./unlock-store": ["confirmCall", "readCallCard"] }, calls: [] },
  "unlock-store": { takes: {}, calls: ["messaging_call_card", "messaging_confirm"] },
  // Row ZL-7: a photo an owner sent is read and put into a unit; nobody is written to.
  "photos-http": {
    takes: {
      "./inbox-http": ["entered"],
      "./owner-pictures": ["readOwnerPicture"],
      "./photo-store": ["addFromConversation", "markGone", "pictureOf", "sentPhotosOf"],
      "./service-http": ["errorCode"],
    },
    calls: [],
  },
  "photo-store": {
    takes: { "./on-line": ["readPhotoMarks", "PhotoMarks"] },
    // Which photos of a removed contact go with their data: read, by the owner's word of 2026-12-26.
    calls: ["conversation_people", "photo_keys_of_removed_contact"],
  },
  // Row ZL-6: an owner's words are read, set aside or recorded on a unit, and nobody is written to.
  "reply-http": {
    takes: {
      "./inbox-http": ["personDoorApart"],
      "./reply/ask": ["AskDeps", "defaultReplyDeps", "readingModel"],
      "./reply/judge": ["SuggestedOutcome"],
      "./reply/record": ["Press", "recordPress"],
      "./reply/release": ["marksOf", "shutBy"],
      "./reply/store": ["dismiss", "openReply"],
      "./reply/switch": ["ReadingLimits", "readReading", "setReading"],
    },
    calls: [],
  },
  "reply/record": {
    takes: {
      "../inbox-http": ["Within"],
      "./judge": ["SuggestedOutcome"],
      "./owner-lines": ["holdSides"],
      "./store": ["offerOf", "offersFor", "readTalk", "recordedFrom", "standingOf"],
      "./view": ["NotRecorded", "Pressed"],
    },
    calls: [],
  },
};
/** The parts of a door that every door of the inbox shares: who is asking, and how an answer is written. */
const SHARED = ["Id", "json", "nothing", "Nothing", "personDoor", "storable", "InboxDeps", "OfOne"];
const recorder = (name: string) => `src/modules/messaging/${name}.ts`;

/** Everything a door that only records takes or asks beyond its list, as `file what`. */
function reachesOut(files: Map<string, string>): string[] {
  return Object.entries(RECORDS).flatMap(([name, { takes, calls }]) => {
    const file = recorder(name);
    const text = files.get(file);
    if (text === undefined) return [`${file} is not there`];
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    const found: string[] = [];
    const visit = (node: ts.Node): void => {
      if (ts.isExportDeclaration(node) && node.moduleSpecifier)
        found.push(`${file} passes on ${node.moduleSpecifier.getText()}`);
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword)
        found.push(`${file} loads a file later`);
      if (ts.isImportDeclaration(node)) {
        const from = (node.moduleSpecifier as ts.StringLiteral).text;
        if (from.startsWith(".") || from.startsWith("@/modules/messaging")) {
          const may = [...(from === "./inbox-http" ? SHARED : []), ...(takes[from] ?? [])];
          const names = node.importClause?.namedBindings;
          if (!names || !ts.isNamedImports(names) || node.importClause?.name)
            found.push(`${file} takes all of ${from}`);
          else
            for (const { propertyName, name: as } of names.elements)
              if (!may.includes((propertyName ?? as).text))
                found.push(`${file} takes ${(propertyName ?? as).text} from ${from}`);
        }
      }
      const said = written(node);
      if (said !== null && !ts.isImportDeclaration(node.parent))
        for (const [, asked] of said.matchAll(/\bapp\.(\w+)/g))
          if (!calls.includes(asked!)) found.push(`${file} asks app.${asked}`);
      if (said === null) ts.forEachChild(node, visit);
    };
    visit(source);
    return found;
  });
}

describe("giving, saving, correcting, unlocking and being there only record", () => {
  it("holds for the doors as they are, and each asks for all that its list says", () => {
    expect(reachesOut(files)).toEqual([]);
    for (const [name, { calls }] of Object.entries(RECORDS))
      for (const call of calls) expect(files.get(recorder(name)), name).toContain(`app.${call}(`);
  });

  it.each([
    [
      "a lookup after the number is corrected",
      "sender-http",
      'import { findForConversation } from "./conversation-store";',
      "takes findForConversation from ./conversation-store",
    ],
    [
      "a message after the call",
      "unlock-store",
      'import { placeTask as go } from "./tasks";',
      "takes placeTask from ./tasks",
    ],
    [
      "a task placed in the database itself",
      "assign-store",
      'client.query("select app.messaging_place_task($1)");',
      "asks app.messaging_place_task",
    ],
    [
      "a task whose function is put together",
      "unlock-store",
      'client.query("select app.messaging_" + "place_task($1)");',
      "asks app.messaging_place_task",
    ],
    [
      "the module's own way in",
      "sender-store",
      'import { placeTask } from "@/modules/messaging/server";',
      "takes placeTask from @/modules/messaging/server",
    ],
    [
      "everything of a file at once",
      "unlock-http",
      'import * as tasks from "./tasks";',
      "takes all of ./tasks",
    ],
    [
      "an answer to the owner after the press that records",
      "reply/record",
      'import { placeTask } from "../tasks";',
      "takes placeTask from ../tasks",
    ],
    ["a file loaded later", "assign-http", 'await import("./tasks");', "loads a file later"],
  ])("goes red on %s", (_what, name, code, want) => {
    const file = recorder(name);
    expect(reachesOut(planted(file, (text) => `${text}${code}\n`))).toEqual([`${file} ${want}`]);
  });
});

const ASK_STORE = "src/modules/messaging/ask-store.ts";
const ASK_DOORS = "src/modules/messaging/ask-http.ts";
const ASK_ROUTE = "src/app/api/v1/messaging/asks/[listing]/route.ts";
/** Everything of the module that can put a task in the table, as a file of it may import it. */
const SENDERS = /^(placeTask|placeMessage|findForConversation|findOwner)$/;

/** Every use of a name in a file outside its imports, as the top-level function or constant it stands in. */
function usesIn(file: string, text: string, is: (name: string) => boolean): string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const found: string[] = [];
  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement)) continue;
    const at = ts.isFunctionDeclaration(statement)
      ? (statement.name?.text ?? "default")
      : ts.isVariableStatement(statement)
        ? statement.declarationList.declarations.map((d) => d.name.getText()).join(" ")
        : "the file";
    const visit = (node: ts.Node): void => {
      if (ts.isIdentifier(node) && is(node.text) && node.parent !== statement) found.push(at);
      ts.forEachChild(node, visit);
    };
    visit(statement);
  }
  return found;
}

/** Where row ZL-5 sends beyond its one press, as `file what`; nothing when only that press reaches the task table. */
function asksBeyond(files: Map<string, string>): string[] {
  const store = files.get(ASK_STORE) ?? "";
  const found = usesIn(ASK_STORE, store, (name) => SENDERS.test(name))
    .filter((at, n) => at !== "sendAsk" || n > 0)
    .map((at) => `${ASK_STORE} sends in ${at}`);
  if (/messaging_place_task/.test(store)) found.push(`${ASK_STORE} places a task itself`);
  const doors = files.get(ASK_DOORS) ?? "";
  if (usesIn(ASK_DOORS, doors, (name) => SENDERS.test(name)).length)
    found.push(`${ASK_DOORS} sends by itself`);
  // One use, and it is the whole answer of the door named `send`.
  if (
    usesIn(ASK_DOORS, doors, (name) => name === "sendAsk").length !== 1 ||
    !doors.includes('    send: handler("sendMessage", json, Asked, sendAsk),')
  )
    found.push(`${ASK_DOORS} sends from another door`);
  for (const [file, text] of files) {
    if (!file.startsWith("src/app/") || !text.includes("askHandlers")) continue;
    for (const at of usesIn(file, text, (name) => name === "send"))
      if (file !== ASK_ROUTE || at !== "POST") found.push(`${file} sends on ${at}`);
  }
  return found;
}

describe("of the doors of row ZL-5 the press of one unit alone sends", () => {
  it("holds for the doors as they are", () => {
    for (const file of [ASK_STORE, ASK_DOORS, ASK_ROUTE]) expect(files.has(file), file).toBe(true);
    expect(usesIn(ASK_ROUTE, files.get(ASK_ROUTE)!, (name) => name === "send")).toEqual(["POST"]);
    expect(asksBeyond(files)).toEqual([]);
  });

  const end = (code: string) => (text: string) => `${text}${code}\n`;
  const TALKS = "src/app/api/v1/messaging/talks/route.ts";
  it.each([
    [
      "a reading that sends",
      ASK_STORE,
      end('export const warm = (c: DbClient) => placeMessage(c, "x", {} as never);'),
      `${ASK_STORE} sends in warm`,
    ],
    [
      "a second message of the same press",
      ASK_STORE,
      (text: string) =>
        text.replace(
          "  const placed = await placeMessage(client,",
          "  await placeMessage(client, null, written);\n  const placed = await placeMessage(client,",
        ),
      `${ASK_STORE} sends in sendAsk`,
    ],
    [
      "a task placed in the database itself",
      ASK_STORE,
      end('const direct = "select app.messaging_place_task($1)";'),
      `${ASK_STORE} places a task itself`,
    ],
    [
      "a door that opens and sends",
      ASK_DOORS,
      (text: string) =>
        text.replace(
          "readAsk(client, listingId, of, deps.replies?.())",
          "sendAsk(client, listingId, of as never)",
        ),
      `${ASK_DOORS} sends from another door`,
    ],
    [
      "the opening of the drawer",
      ASK_ROUTE,
      (text: string) => text.replace("askHandlers().open(", "askHandlers().send("),
      `${ASK_ROUTE} sends on GET`,
    ],
    [
      "another route",
      TALKS,
      (text: string) => text.replace("askHandlers().talks(", "askHandlers().send("),
      `${TALKS} sends on GET`,
    ],
  ])("goes red on %s", (_what, file, change, want) => {
    const after = planted(file, change);
    expect(after.get(file), "nothing was planted").not.toBe(files.get(file));
    expect(asksBeyond(after)).toEqual([want]);
  });

  it("goes red on one press that asks every owner in turn", () => {
    const FILE = "src/modules/messaging/planted.ts";
    const every = "owners.map((o) => sendAsk(client, id, { ...asked, contactId: o.id }));";
    expect(unpressed(planted(FILE, () => every))).toEqual([`${FILE}:1 asks in a loop`]);
  });
});
