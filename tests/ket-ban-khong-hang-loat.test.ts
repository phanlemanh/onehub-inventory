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

/** What asks about one person, by its own name, whoever holds it; `onSelect` is the item a person's «…» was lent. */
const ASKS = /^(look|lookNumber|lookContact|invite|placeTask|onSelect)$/;
/** The address of a door that asks, whole or the end of one put together. */
const DOOR = /(^|\/)(lookups\/(contact|number)|invitations)$|^\/find$|messaging\/find$/;
const REPEATS = /^(map|forEach|flatMap|filter|reduce|some|every|from|allSettled|all)$/;
/** What a list's own `find` is given: a function, or the name of a question. */
const isFunction = (node: ts.Node | undefined) =>
  node !== undefined &&
  (ts.isArrowFunction(node) ||
    ts.isFunctionExpression(node) ||
    /^(is|has|holds)[A-Z]/.test(node.getText()));

/** Whether the file asks about people from inside a loop, by itself or through a function or a name of its own. */
function asksInLoop(file: string, text: string): boolean {
  if (!/look|invite|invitations|find|placeTask|onSelect/.test(text)) return false;
  const own = new Set<string>();
  let found = false;
  const asks = (node: ts.Node): boolean => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateTail(node)) return DOOR.test(node.text);
    if (ts.isPropertyAccessExpression(node)) {
      const by = node.parent;
      // Only whether there is one to call.
      if (ts.isConditionalExpression(by) && by.condition === node) return false;
      if (ASKS.test(node.name.text) || own.has(node.getText())) return true;
      // `find` is a word of lists too: there it is given a function.
      return (
        node.name.text === "find" &&
        ts.isCallExpression(by) &&
        by.expression === node &&
        !isFunction(by.arguments[0])
      );
    }
    if (!ts.isIdentifier(node)) return false;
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
        if (ASKS.test((node.propertyName ?? node.name).getText())) own.add(node.name.text);
      } else found ||= asks(node) && inLoop(node);
    });
  }
  return found;
}

/** Every place where one press could count for many, as `file what`. */
function breaks(all: Map<string, string>): string[] {
  const found = new Set<string>();
  for (const [file, text] of all) {
    if (PICKS_MANY.test(text)) {
      if (ASKS_ONE.test(text)) found.add(`${file} asks about people from what acts on many rows`);
      if (CONTACTS.some((dir) => file.startsWith(dir))) found.add(`${file} picks many contacts`);
    }
    if (looped(file, text)) found.add(`${file} asks about people in a loop`);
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
/** Read once for each text of a file: a planted break changes one of them. */
const known = new Map<string, boolean>();
function looped(file: string, text: string): boolean {
  const key = `${file}\n${text}`;
  if (!known.has(key)) known.set(key, asksInLoop(file, text));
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
    ["the inbox under another name", "for (const id of ids) void talks.find(id);"],
    ["a function taken out of its store", "const { look } = held; for (const id of ids) look(id);"],
    [
      "a function taken out under another name",
      "const { invite: go } = held; ids.map((id) => go(id));",
    ],
    ["a function given another name", "const go = held.look; while (ids.length) go(ids.pop());"],
    [
      "a function of the file that asks",
      "function one(id) { held.look(id); } function all() { ids.forEach(one); }",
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

  it.each([
    ["a button in every row", "rows.map((r) => <A key={r.id} onClick={() => held.look(r.id)} />);"],
    ["an item in every menu", "items.map((i) => <A key={i.id} onSelect={() => i.onSelect()} />);"],
    ["the items of every row", "rows.map((c) => <Menu key={c.id} items={slots.actionsOf(c)} />);"],
    ["a search of a list", "for (const id of ids) rows.find((r) => r.id === id);"],
  ])("stays green on %s", (_what, code) => {
    expect(breaks(planted(FILE, () => code))).toEqual([]);
  });
});
