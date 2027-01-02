// Row ZL-4 (so-co-zalo-va-ket-ban, AC-3, eval E3), SP-3: a button that sends something to somebody outside the company stands
// inside `data-sends-out`, where the second press of a double one is dropped (src/components/candidate/second-press.ts). This
// reads the source: from the doors that send, through every function and prop that comes to one, to the buttons that press it,
// and up from each button, through the components that draw it, to the mark. A new button is here by itself.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..");
const INBOX = "src/modules/messaging/ui/inbox/inbox-screen.tsx";
const GREETING = "src/modules/messaging/ui/person/greeting-box.tsx";
const UNITS = "src/modules/messaging/ui/send/lane.tsx";
/** The drawer of Today (row ZL-5) has the box of the inbox, outside the inbox. */
const ASK = "src/modules/messaging/ui/ask/ask-panel.tsx";
const ASK_FOLDER = "src/modules/messaging/ui/ask/";
const LAYOUT = "src/app/(app)/layout.tsx";
/** The end of the address of a door that sends to somebody. */
const DOOR = /(^|\/)(invitations|messages)$/;
/** Units to a buyer go by a door of the conversation (row ZL-8). `/listings` alone adds a unit to the inventory. */
const UNITS_DOOR = /^\/conversations\/\$\{[^}]*\}\/listings$/;
/** What is written into the drafts stays in this tab, though the word is the same. */
const DRAFTS = /(^|\.)drafts$/;
const MARK = "data-sends-out";

function read(dir: string): [string, string][] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return path === "src/app/api" ? [] : read(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)
      ? [[path, readFileSync(join(ROOT, path), "utf8")] as [string, string]]
      : [];
  });
}
const files = new Map(read("src"));

const trees = new Map<string, ts.SourceFile>();
function treeOf(file: string, text: string): ts.SourceFile {
  const key = `${file}\n${text}`;
  if (!trees.has(key))
    trees.set(key, ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true));
  return trees.get(key)!;
}
function walk(from: ts.Node, see: (node: ts.Node) => void): void {
  see(from);
  ts.forEachChild(from, (node) => walk(node, see));
}

/**
 * What this node calls or hands on: `.name` of what is held by something, `name` of a function of the file or a prop. A bare
 * name among the arguments is a thing, not a call.
 */
function used(node: ts.Node): string | null {
  if ((ts.isStringLiteralLike(node) || ts.isTemplateTail(node)) && DOOR.test(node.text))
    return "DOOR";
  if (ts.isTemplateExpression(node) && UNITS_DOOR.test(node.getText().slice(1, -1))) return "DOOR";
  // A component that takes its props whole calls them by the names they are given.
  if (ts.isPropertyAccessExpression(node) && node.expression.getText() === "props")
    return node.name.text;
  if (ts.isPropertyAccessExpression(node))
    return DRAFTS.test(node.expression.getText()) ? null : `.${node.name.text}`;
  if (!ts.isIdentifier(node)) return null;
  const by = node.parent;
  if (ts.isCallExpression(by)) return by.expression === node ? node.text : null;
  return ts.isConditionalExpression(by) || ts.isJsxExpression(by) ? node.text : null;
}
/** The function, the method or the prop around the node, as `used` would name it. */
function holder(node: ts.Node): string | null {
  for (let at = node; at.parent; at = at.parent) {
    const by = at.parent;
    if (ts.isFunctionDeclaration(at)) return at.name?.getText() ?? null;
    if (ts.isMethodDeclaration(at)) return `.${at.name.getText()}`;
    if (ts.isJsxAttribute(by)) return by.name.getText();
    if (ts.isPropertyAssignment(by) && by.initializer === at) return `.${by.name.getText()}`;
    if (!ts.isArrowFunction(at) && !ts.isFunctionExpression(at)) continue;
    if (ts.isVariableDeclaration(by)) return by.name.getText();
    if (ts.isPropertyDeclaration(by)) return `.${by.name.getText()}`;
  }
  return null;
}

type Button = { file: string; node: ts.Node };
/** The buttons of one folder whose press comes to a door that sends. */
function sendersOf(ours: [string, ts.SourceFile][]): Button[] {
  const edges: [string, string][] = [];
  for (const [, tree] of ours)
    walk(tree, (node) => {
      // Taken out of what holds it, it goes by its bare name.
      if (ts.isBindingElement(node))
        edges.push([node.name.getText(), `.${(node.propertyName ?? node.name).getText()}`]);
      const what = used(node);
      const by = what && holder(node);
      // A component is no function to call, and the press of a button is where the way ends.
      if (by && !/^([A-Z]|onClick$)/.test(by)) edges.push([by, what]);
    });
  const sends = new Set(["DOOR"]);
  for (let before = -1; before !== sends.size;) {
    before = sends.size;
    for (const [by, what] of edges) if (sends.has(what)) sends.add(by);
  }
  const found: Button[] = [];
  for (const [file, tree] of ours)
    walk(tree, (node) => {
      if (!ts.isJsxAttribute(node) || node.name.getText() !== "onClick") return;
      let reaches = false;
      walk(node, (inside) => void (reaches ||= sends.has(used(inside) ?? "")));
      if (reaches) found.push({ file, node });
    });
  return found;
}

/** Every button that sends, and whether the mark is around it wherever it is drawn. */
function buttons(all: Map<string, string>): { sends: string[]; bare: string[] } {
  const parsed = [...all].map(
    ([file, text]) => [file, treeOf(file, text)] as [string, ts.SourceFile],
  );
  const drawn = new Map<string, Button[]>();
  for (const [file, tree] of parsed)
    if (file.endsWith("x"))
      walk(tree, (node) => {
        if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return;
        const name = node.tagName.getText();
        drawn.set(name, [...(drawn.get(name) ?? []), { file, node }]);
      });
  const marked = ({ node }: Button, seen: string[] = []): boolean => {
    for (let at = node; at.parent; at = at.parent) {
      const opening = ts.isJsxElement(at)
        ? at.openingElement
        : ts.isJsxSelfClosingElement(at)
          ? at
          : null;
      if (opening?.attributes.properties.some((p) => p.name?.getText() === MARK)) return true;
      const by = at.parent;
      const name =
        ts.isFunctionDeclaration(at) && at.name
          ? at.name.text
          : ts.isVariableDeclaration(by) && ts.isArrowFunction(at)
            ? by.name.getText()
            : "";
      if (!/^[A-Z]/.test(name)) continue;
      const places = seen.includes(name) ? [] : (drawn.get(name) ?? []);
      return places.length > 0 && places.every((place) => marked(place, [...seen, name]));
    }
    return false;
  };
  const folders = new Set([...all.keys()].map((file) => file.split("/").slice(0, 3).join("/")));
  const found = [...folders].flatMap((folder) =>
    sendersOf(parsed.filter(([file]) => file.startsWith(`${folder}/`))),
  );
  return {
    sends: [...new Set(found.map((b) => b.file))].sort(),
    bare: [...new Set(found.filter((b) => !marked(b)).map((b) => b.file))].sort(),
  };
}
const planted = (file: string, change: (text: string) => string) => {
  const before = files.get(file) ?? "";
  const after = change(before);
  expect(after, `the break changed nothing in ${file}`).not.toBe(before);
  return new Map(files).set(file, after);
};

describe("what sends to somebody outside is marked", () => {
  it("every button that sends is found, and stands inside the mark", () => {
    const { sends, bare } = buttons(files);
    expect(sends).toEqual(
      expect.arrayContaining([
        "src/modules/messaging/ui/inbox/entry.tsx",
        "src/modules/messaging/ui/inbox/write-box.tsx",
        GREETING,
        UNITS,
      ]),
    );
    expect(bare, "a button that sends has no mark around it").toEqual([]);
    // Reads the syntax tree of every screen: about fifteen seconds on a slow machine.
  }, 90_000);
  it("a button that adds a unit to the inventory sends to nobody, and is asked for no mark", () => {
    const file = "src/modules/listings/ui/planted.tsx";
    const adds =
      "export function Add() { const go = () => post(`/api/v1/listings`); return <Button onClick={go}>x</Button>; }";
    expect(buttons(new Map(files).set(file, adds)).sends).not.toContain(file);
    const talks = adds.replace("/api/v1/listings", "/conversations/${id}/listings");
    expect(
      buttons(new Map(files).set(file, talks)).bare,
      "the door that does send is not seen",
    ).toContain(file);
  });
  it("the lock listens in the frame of every internal screen", () => {
    expect(files.get(LAYOUT)).toContain("<SecondPress />");
  });
  // Rows ZL-5 and ZL-6: the drawer of Today draws the box of the inbox a second time, outside the frame of the inbox.
  it("goes red when the drawer of Today loses the mark", () => {
    const drawer = [...files].filter(
      ([file, text]) => file.startsWith(ASK_FOLDER) && text.includes(MARK),
    );
    expect(drawer, "nothing in the drawer of Today carries the mark").not.toEqual([]);
    const without = new Map(files);
    for (const [file, text] of drawer) without.set(file, text.replaceAll(` ${MARK}`, ""));
    expect(buttons(without).bare).toContain("src/modules/messaging/ui/inbox/write-box.tsx");
  });
  it.each([
    ["the units lose the mark", UNITS, (t: string) => t.replace(` ${MARK}`, ""), [UNITS]],
    ["the greeting loses the mark", GREETING, (t: string) => t.replace(` ${MARK}`, ""), [GREETING]],
    [
      "the inbox loses the mark",
      INBOX,
      (t: string) => t.replace(` ${MARK}`, ""),
      ["src/modules/messaging/ui/inbox/entry.tsx", "src/modules/messaging/ui/inbox/write-box.tsx"],
    ],
    [
      "the drawer that asks an owner loses the mark",
      ASK,
      (t: string) => t.replace(/\s+data-sends-out\b/, ""),
      ["src/modules/messaging/ui/inbox/write-box.tsx"],
    ],
    [
      "a new button invites",
      "src/modules/messaging/ui/person/planted.tsx",
      () =>
        "export function More() { return <Button onClick={() => people.invite(id)}>x</Button>; }",
      ["src/modules/messaging/ui/person/planted.tsx"],
    ],
    [
      "another module sends by a door of its own",
      "src/modules/sharing/ui/planted.tsx",
      () =>
        "export function Units() { const go = () => post(`/talks/${id}/messages`); return <Button onClick={go}>x</Button>; }",
      ["src/modules/sharing/ui/planted.tsx"],
    ],
  ])("goes red when %s", (_what, file, change, want) => {
    expect(buttons(planted(file, change)).bare).toEqual(expect.arrayContaining(want));
  });
});
