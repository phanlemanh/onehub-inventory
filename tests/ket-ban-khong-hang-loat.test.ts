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

/** Every place where one press could count for many, as `file what`. */
function breaks(all: Map<string, string>): string[] {
  const found = new Set<string>();
  for (const [file, text] of all) {
    if (PICKS_MANY.test(text)) {
      if (ASKS_ONE.test(text)) found.add(`${file} asks about people from what acts on many rows`);
      if (CONTACTS.some((dir) => file.startsWith(dir))) found.add(`${file} picks many contacts`);
    }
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
});
