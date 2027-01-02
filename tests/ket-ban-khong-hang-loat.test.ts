// Row ZL-4 (so-co-zalo-va-ket-ban, AC-9, eval E9), SP-3: one press asks about one owner. Beside tests/zalo-khong-gui.test.ts,
// which says where a lookup or an invitation may start, this reads the source for four things that would make one press
// count for many: what acts on several rows names no lookup and no invitation, the contacts have no way to pick rows, a call
// repeated after a lost answer keeps the id of its press, and a greeting opens on a press alone. Each has its broken copy.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..");
const MESSAGING = "src/modules/messaging/ui/";
const STORE = `${MESSAGING}person/use-people.ts`;
const BLOCK = `${MESSAGING}person/person.tsx`;
const CONTACTS = ["src/modules/contacts/ui/", "src/app/(app)/contacts/"];
const PICKS_MANY = /\b(rowSelection|RowPick|DataGridSelectionBar|toggleShown)\b|\bpick\.picked\b/;
const ASKS_ONE =
  /\b(findOwnerOnZalo|sendFriendInvitation|ZaloPerson|LookButton|lookContact|lookNumber|people\.(look|invite|open))\b/;

function read(dir: string): [string, string][] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return read(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)
      ? [[path, readFileSync(join(ROOT, path), "utf8")] as [string, string]]
      : [];
  });
}
const files = new Map(read("src"));

function walk(file: string, text: string, see: (node: ts.Node) => void): void {
  const visit = (node: ts.Node): void => (see(node), ts.forEachChild(node, visit));
  visit(ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true));
}
const called = (node: ts.Node) => (ts.isCallExpression(node) ? node.expression.getText() : "");

/** Whether the node stands in what a button does when it is pressed. */
function pressed(node: ts.Node): boolean {
  for (let at = node; at.parent; at = at.parent)
    if (ts.isJsxAttribute(at) && at.name.getText() === "onClick") return true;
  return false;
}

/** The address of a door that asks, whole or the end of one put together. */
const DOOR = /(^|\/)(lookups\/(contact|number)|invitations)$|^\/find$|messaging\/find$/;
const REPEATS = /^(map|forEach|flatMap|filter|reduce|some|every|from|allSettled|all)$/;
/** What a list's own `find` is given: a function, or the name of a question. */
const isFunction = (node: ts.Node | undefined) =>
  node !== undefined &&
  (ts.isArrowFunction(node) ||
    ts.isFunctionExpression(node) ||
    /^(is|has|holds)[A-Z]/.test(node.getText()));

/** `find` is a word of lists too: there it is given a function. */
const findsInList = (node: ts.PropertyAccessExpression) =>
  node.name.text === "find" &&
  !(
    ts.isCallExpression(node.parent) &&
    node.parent.expression === node &&
    !isFunction(node.parent.arguments[0])
  );

/** A name given to a search of words is the pattern looked for, not a question to anybody (`text.matchAll(find)`). */
const SEARCHES = /\.(matchAll|match|replace|replaceAll|split|search)$/;
const isPattern = (node: ts.Node) =>
  ts.isCallExpression(node.parent) &&
  (node.parent.arguments as readonly ts.Node[]).includes(node) &&
  SEARCHES.test(node.parent.expression.getText());

/** The name the function around the node goes by, or the place it is handed to; a function without one is part of the next. */
function holder(node: ts.Node): string | null {
  for (let at = node; at.parent; at = at.parent) {
    const by = at.parent;
    if (ts.isFunctionDeclaration(at) || ts.isMethodDeclaration(at))
      return at.name?.getText() ?? null;
    const handed = ts.isJsxAttribute(by) || ts.isPropertyAssignment(by);
    if (handed && /^on[A-Z]/.test(by.name.getText())) return by.name.getText();
    const kept = handed || ts.isVariableDeclaration(by) || ts.isPropertyDeclaration(by);
    if (kept && (ts.isArrowFunction(at) || ts.isFunctionExpression(at))) return by.name.getText();
  }
  return null;
}
/** What each named function of a file calls or hands on; a door that asks is `DOOR`. Read once for each text. */
const uses = new Map<string, [string, string][]>();
function usesOf(file: string, text: string): [string, string][] {
  const key = `${file}\n${text}`;
  const before = uses.get(key);
  if (before) return before;
  const found: [string, string][] = [];
  walk(file, text, (node) => {
    let used: string | undefined;
    if ((ts.isStringLiteralLike(node) || ts.isTemplateTail(node)) && DOOR.test(node.text))
      used = "DOOR";
    // `PERSON_COPY.look` is a word on a button.
    else if (
      ts.isPropertyAccessExpression(node) &&
      !findsInList(node) &&
      !/^[A-Z_]+$/.test(node.expression.getText())
    )
      used = node.name.text;
    else if (
      ts.isIdentifier(node) &&
      ts.isCallExpression(node.parent) &&
      node.parent.expression === node
    )
      used = node.text;
    const by = used && holder(node);
    if (by) found.push([by, used!]);
  });
  uses.set(key, found);
  return found;
}
/**
 * What asks about one person, by its own name, whoever holds it: every function of the module that comes to a door that asks,
 * through as many others as it takes. A new name is here by itself. Of the server only what it exports, since a name of one
 * file alone says nothing elsewhere; the press of a button and a component are no functions to call.
 */
function askers(all: Map<string, string>): Set<string> {
  const asking = new Set(["DOOR", "placeTask"]);
  const ours = [...all].filter(([file]) => file.startsWith("src/modules/messaging/"));
  const edges = ours.flatMap(([file, text]) =>
    usesOf(file, text).filter(
      ([by]) =>
        !/^([A-Z]|onClick$)/.test(by) &&
        (file.startsWith(MESSAGING) ||
          new RegExp(`export (async )?(function|const) ${by}\\b`).test(text)),
    ),
  );
  for (let before = -1; before !== asking.size;) {
    before = asking.size;
    for (const [by, used] of edges) if (asking.has(used)) asking.add(by);
  }
  asking.delete("DOOR");
  return asking;
}

/** Whether the file asks about people from inside a loop, by itself or through a function or a name of its own. */
function asksInLoop(file: string, text: string, asking: Set<string>): boolean {
  const own = new Set<string>();
  let found = false;
  const asks = (node: ts.Node): boolean => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateTail(node)) return DOOR.test(node.text);
    if (ts.isPropertyAccessExpression(node)) {
      const by = node.parent;
      // Only whether there is one to call.
      if (ts.isConditionalExpression(by) && by.condition === node) return false;
      if (own.has(node.getText())) return true;
      // A greeting begun for everybody is a step from an invitation to everybody.
      if (node.getText() === "people.open") return true;
      return asking.has(node.name.text) && !findsInList(node);
    }
    if (!ts.isIdentifier(node) || isPattern(node)) return false;
    const by = node.parent;
    const used = ts.isCallExpression(by) && (by.expression === node || by.arguments.includes(node));
    return used && (own.has(node.text) || node.text === "placeTask");
  };
  const inLoop = (asking: ts.Node): boolean => {
    for (let at = asking; at.parent; at = at.parent) {
      const by = at.parent;
      // What a press of one button does; a loop inside it was met on the way here.
      if (
        (ts.isJsxAttribute(by) || ts.isPropertyAssignment(by)) &&
        /^on[A-Z]/.test(by.name.getText())
      )
        return false;
      if (ts.isIterationStatement(by, false)) return true;
      if (
        ts.isCallExpression(by) &&
        (by.arguments as readonly ts.Node[]).includes(at) &&
        REPEATS.test(by.expression.getText().split(".").at(-1)!)
      )
        return true;
      if (ts.isFunctionDeclaration(at) && at.name) own.add(at.name.text);
      if (ts.isMethodDeclaration(at)) own.add(`this.${at.name.getText()}`);
      // A function kept under a name, or an address, or a function taken out of its holder.
      if (ts.isVariableDeclaration(by)) own.add(by.name.getText());
      if (ts.isPropertyDeclaration(by)) own.add(`this.${by.name.getText()}`);
    }
    return false;
  };
  // Again while a name of the file turns out to ask: what uses it asks too.
  for (let before = -1; before !== own.size && !found;) {
    before = own.size;
    walk(file, text, (node) => {
      if (ts.isBindingElement(node) && ts.isIdentifier(node.name)) {
        if (asking.has((node.propertyName ?? node.name).getText())) own.add(node.name.text);
      } else found ||= asks(node) && inLoop(node);
    });
  }
  return found;
}

/** Every place where one press could count for many, as `file what`. */
function breaks(all: Map<string, string>): string[] {
  const found = new Set<string>();
  const asking = askers(all);
  for (const [file, text] of all) {
    if (PICKS_MANY.test(text)) {
      if (ASKS_ONE.test(text)) found.add(`${file} asks about people from what acts on many rows`);
      if (CONTACTS.some((dir) => file.startsWith(dir))) found.add(`${file} picks many contacts`);
    }
    if (looped(file, text, asking)) found.add(`${file} asks about people in a loop`);
    if (!file.startsWith(MESSAGING)) continue;
    walk(file, text, (node) => {
      if (called(node) === "settle")
        walk(file, (node as ts.CallExpression).arguments[1]?.getText() ?? "", (inside) => {
          if (/randomUUID$|\.press$/.test(called(inside)))
            found.add(`${file} makes a new id for a repeated call`);
        });
      if (called(node) === "people.open" && !pressed(node))
        found.add(`${file} opens a greeting without a press`);
    });
  }
  return [...found];
}
/** Read once for each text of a file and each list of names: a planted break changes one of them. */
const known = new Map<string, boolean>();
function looped(file: string, text: string, asking: Set<string>): boolean {
  const key = [file, ...asking, text].join("\n");
  if (!known.has(key)) known.set(key, asksInLoop(file, text, asking));
  return known.get(key)!;
}
const planted = (file: string, change: (text: string) => string) => {
  const before = files.get(file) ?? "";
  const after = change(before);
  expect(after, `the break changed nothing in ${file}`).not.toBe(before);
  return new Map(files).set(file, after);
};

describe("one press, one owner", () => {
  it("holds for the product as it is, and there is something to look at", () => {
    expect(files.size).toBeGreaterThan(300);
    expect([...files].filter(([, text]) => PICKS_MANY.test(text)).length).toBeGreaterThan(1);
    expect(files.get(STORE)!.split("settle(press,")).toHaveLength(4);
    expect(files.get(BLOCK)).toContain("people.open(");
    expect(breaks(files)).toEqual([]);
    // Reads the syntax tree of every file of the product: about sixteen seconds on a slow machine.
  }, 90_000);

  it("knows by itself every function that asks, in the inbox as in a record", () => {
    expect([...askers(files)]).toEqual(
      expect.arrayContaining(
        ["look", "lookNumber", "invite", "onSelect"].concat("find", "lookUp", "onFind"),
      ),
    );
  });

  it.each([
    [
      "an action in the strip of picked rows",
      "src/modules/sharing/ui/send-strip.tsx",
      (text: string) => `${text}\nexport const more = { action: "sendFriendInvitation" };\n`,
      "asks about people from what acts on many rows",
    ],
    [
      "rows to pick in the contacts",
      "src/modules/contacts/ui/planted.tsx",
      () => "const a = <DataRegion rowSelection={pick} />;",
      "picks many contacts",
    ],
    [
      "a new id each time the call is repeated",
      STORE,
      (text: string) =>
        text.replace("{ ...body, requestId }", "{ ...body, requestId: crypto.randomUUID() }"),
      "makes a new id for a repeated call",
    ],
    [
      "a greeting opened when the next record opens",
      BLOCK,
      (text: string) =>
        `${text}\nfunction Next() { useEffect(() => people.open(id, drafts), [id]); }\n`,
      "opens a greeting without a press",
    ],
  ])("goes red on %s", (_what, file, change, want) => {
    expect(breaks(planted(file, change))).toEqual([`${file} ${want}`]);
  });

  const FILE = "src/modules/messaging/ui/planted.tsx";
  const GRID = "src/modules/contacts/ui/contacts-grid.tsx";
  const LOOP = "asks about people in a loop";
  it.each([
    [
      "the whole address",
      'for (const id of ids) fetch("/api/v1/messaging/lookups/contact", b(id));',
    ],
    [
      "an address put together from its root",
      "for (const id of ids) fetch(`${ROOT}/lookups/contact`, b(id));",
    ],
    ["an address added to its root", 'for (const id of ids) fetch(ROOT + "/invitations", b(id));'],
    [
      "an address kept under a name",
      'const at = ROOT + "/lookups/number"; ids.forEach((id) => fetch(at, b(id)));',
    ],
    ["the store under another name", "for (const id of ids) void held.look(id);"],
    ["the lookups of the inbox", "for (const o of owners) void lookups.lookUp(o.id, o.phones);"],
    ["what a row of the inbox was given", "rows.forEach((row) => row.props.onFind());"],
    [
      "one button that begins a greeting for every owner",
      "const a = <A onClick={() => owners.forEach((o) => people.open(o.contactId))} />;",
    ],
    ["the inbox under another name", "for (const id of ids) void talks.find(id);"],
    [
      "the lookup of the inbox, taken out",
      "const { find } = talks; for (const id of ids) void find(id);",
    ],
    ["the same, given by name", "const { find } = talks; ids.map(find);"],
    ["the same, given by name to each", "const { find } = talks; ids.forEach(find);"],
    [
      "the same, beside a pattern of that name",
      "BOUNDED.some(({ find }) => { for (const m of words.matchAll(find)) see(m); }); const { find } = talks; for (const id of ids) void find(id);",
    ],
    ["a function taken out of its store", "const { look } = held; for (const id of ids) look(id);"],
    [
      "a function taken out under another name",
      "const { invite: go } = held; ids.map((id) => go(id));",
    ],
    ["a function given another name", "const go = held.look; while (ids.length) go(ids.pop());"],
    [
      "a function of the file that asks",
      "function lookOne(id) { held.look(id); } function everybody() { ids.forEach(lookOne); }",
    ],
    [
      "the store's functions, called one after another",
      "Promise.all(ids.map(async (id) => held.lookNumber(l, id)));",
    ],
    [
      "one button for the items of everybody",
      "const a = <A onClick={() => rows.forEach((c) => slots?.actionsOf(c)[0]?.onSelect())} />;",
    ],
    [
      "the items of everybody, gathered first",
      "const all = rows.flatMap((c) => slots.actionsOf(c)); const go = () => { for (const a of all) a.onSelect(); };",
    ],
    [
      "the items of everybody, given by name",
      "const go = () => rows.map((c) => slots.actionsOf(c)[0].onSelect).forEach((f) => f());",
    ],
  ])("goes red on a loop that asks by %s", (_what, code) => {
    expect(breaks(planted(FILE, () => code))).toEqual([`${FILE} ${LOOP}`]);
    // The table that holds everybody is where such a button would be drawn.
    expect(breaks(planted(GRID, (text) => `${text}\n${code}\n`))).toEqual([`${GRID} ${LOOP}`]);
  });

  it("goes red on «look everybody up» in the list of the inbox, also through a function that is new", () => {
    const LIST = `${MESSAGING}inbox/conversation-list.tsx`;
    const all = "const all = <A onClick={() => owners.forEach((o) => lookups.lookUp(o.id, 1))} />;";
    expect(breaks(planted(LIST, (text) => `${text}\n${all}\n`))).toEqual([`${LIST} ${LOOP}`]);
    const FEED = `${MESSAGING}inbox/use-inbox.ts`;
    const both = planted(
      FEED,
      (text) => `${text}\nexport const seek = (id) => post("/find", id);\n`,
    );
    both.set(
      LIST,
      `${files.get(LIST)}\nconst go = () => owners.forEach((o) => door.seek(o.id));\n`,
    );
    expect(breaks(both), "a new name is not known").toEqual([`${LIST} ${LOOP}`]);
    // Reads the syntax tree of every file of the product: about sixteen seconds on a slow machine.
  }, 90_000);

  it.each([
    ["a button in every row", "rows.map((r) => <A key={r.id} onClick={() => held.look(r.id)} />);"],
    ["an item in every menu", "items.map((i) => <A key={i.id} onSelect={() => i.onSelect()} />);"],
    ["the items of every row", "rows.map((c) => <Menu key={c.id} items={slots.actionsOf(c)} />);"],
    ["a search of a list", "for (const id of ids) rows.find((r) => r.id === id);"],
    [
      "a pattern kept under the name of a lookup",
      "const twice = (words) => BOUNDED.some(({ find, most }) => { for (const match of words.matchAll(find)) if (match.length > most) return true; return false; });",
    ],
  ])("stays green on %s", (_what, code) => {
    expect(breaks(planted(FILE, () => code))).toEqual([]);
  });
});
