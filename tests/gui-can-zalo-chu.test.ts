// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-1, AC-2): what the drawer shows, what «Chép tất cả» copies and what the brokerage's Zalo
// sends are one string, built in one place, and the browser and the server give it the same digest.
import { webcrypto } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

import ts from "typescript";
import { describe, expect, it, vi } from "vitest";

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import {
  MAX_MESSAGE_CHARS,
  MAX_UNITS_IN_MESSAGE,
  messageDigest,
  publicUnitText,
  unitsMessage,
  type PublicUnit,
} from "@/modules/sharing";
import { copyAllText, defaultCopyMessage } from "@/modules/sharing/ui/copy-text";

import { besidesPhotos } from "./support/gui-can-zalo-dau";

const UNITS = ["Căn hộ · 2 phòng ngủ\nToà S1", "Căn hộ · 3 phòng ngủ", "Nhà phố\nGiá chào 9 tỷ"];

describe("the text of a message", () => {
  it("is the text «Chép tất cả» copies, words as given, changed or empty, for one unit and for three in the order ticked", () => {
    const given = defaultCopyMessage(3, "căn");
    const order = [UNITS[2]!, UNITS[0]!, UNITS[1]!];
    for (const words of [given, "Chào chị [Tên] M\nem gửi chị mấy căn", "", "   "])
      for (const units of [order, [UNITS[1]!]])
        expect(unitsMessage(words, units)).toBe(copyAllText(words, units));
    expect(unitsMessage(given, order)).toBe(
      `Em gửi anh/chị 3 căn phù hợp:\n\n1. ${UNITS[2]}\n\n2. ${UNITS[0]}\n\n3. ${UNITS[1]}`,
    );
  });

  it("begins at the first unit when the words are empty", () => {
    for (const words of ["", " \n "]) expect(unitsMessage(words, UNITS)).toMatch(/^1\. Căn hộ/);
  });

  it("replaces half of an emoji and keeps a whole one, so that what is stored is what was shown", () => {
    const half = "Chào chị 😀".slice(0, -1);
    expect(unitsMessage(half, [UNITS[1]!]), "half of an emoji went out").toBe(
      `Chào chị \uFFFD\n\n1. ${UNITS[1]}`,
    );
    expect(unitsMessage("Chào chị 😀", [UNITS[1]!])).toBe(`Chào chị 😀\n\n1. ${UNITS[1]}`);
  });

  it("fits ten of the longest units the rule can write, with the words given, into one message", () => {
    const longest = (["Condominium", "Townhouse", "Single Family Residence"] as const).flatMap(
      (propertySubType) =>
        (["Furnished", "Partially", "Unfurnished"] as const).map((furnished): string => {
          const unit: PublicUnit = {
            propertySubType,
            furnished,
            bedrooms: 12,
            livingArea: 1234.5,
            building: "S12.05",
            project: "Vinhomes Grand Park",
            directionFaces: "Đông Nam",
            floorBand: "middle",
            price: 123_450_000_000,
          };
          return publicUnitText(unit, PUBLIC_UNIT_WORDS);
        }),
    );
    const unit = longest.sort((a, b) => b.length - a.length)[0]!;
    const message = unitsMessage(
      defaultCopyMessage(MAX_UNITS_IN_MESSAGE, "căn"),
      Array.from({ length: MAX_UNITS_IN_MESSAGE }, () => unit),
    );
    expect(MAX_UNITS_IN_MESSAGE).toBe(10);
    expect(MAX_MESSAGE_CHARS).toBe(2_000);
    expect(message.length).toBeLessThanOrEqual(MAX_MESSAGE_CHARS);
  });
});

/** The code of the product by file, without its tests. */
const SOURCES = new Map(
  readdirSync("src", { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
    .map((file) => [`src/${file}`, readFileSync(`src/${file}`, "utf8")] as [string, string]),
);
function walk(file: string, text: string, see: (node: ts.Node) => void): void {
  const visit = (node: ts.Node): void => (see(node), ts.forEachChild(node, visit));
  visit(ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true));
}
const calledName = (node: ts.CallExpression) => node.expression.getText().split(".").at(-1)!;

/** The files that use the rule writing the text of a unit; a name only brought in or handed on writes nothing. */
function writersOfUnits(sources: Map<string, string>): string[] {
  return [...sources].flatMap(([file, text]) => {
    let uses = false;
    if (text.includes("publicUnitText"))
      walk(file, text, (node) => {
        uses ||=
          ts.isIdentifier(node) &&
          node.text === "publicUnitText" &&
          !ts.isImportSpecifier(node.parent) &&
          !ts.isExportSpecifier(node.parent) &&
          !ts.isFunctionDeclaration(node.parent);
      });
    return uses ? [file] : [];
  });
}

/** What places a message for a person, at the server and in the browser. */
const PLACES = [
  "placeTask",
  "placeMessage",
  "placedAs",
  "sendUnits",
  "sendUnitsAgain",
  "resendUnits",
];
const REPEATS = /^(map|forEach|flatMap|filter|reduce|some|every|from)$/;
/** The files where one of them, or a function of the file that comes to one, is called from a loop. */
function placersInLoops(
  sources: Map<string, string>,
  places: readonly string[] = PLACES,
): string[] {
  return [...sources].flatMap(([file, text]) => {
    if (!places.some((name) => text.includes(name))) return [];
    const placing = new Set(places);
    let looped = false;
    // Again while a function of the file turns out to place a message: what calls it does too.
    for (let before = -1; before !== placing.size;) {
      before = placing.size;
      walk(file, text, (node) => {
        const isCall = ts.isCallExpression(node) && placing.has(calledName(node));
        const isHandedOn =
          ts.isIdentifier(node) &&
          placing.has(node.text) &&
          ts.isCallExpression(node.parent) &&
          node.parent.expression !== node;
        if (!isCall && !isHandedOn) return;
        for (let at: ts.Node = node; at.parent; at = at.parent) {
          const by = at.parent;
          looped ||=
            ts.isIterationStatement(by, false) ||
            (ts.isCallExpression(by) && by.expression !== at && REPEATS.test(calledName(by)));
          if (ts.isFunctionDeclaration(by) && by.name) placing.add(by.name.text);
          if (
            ts.isVariableDeclaration(by) &&
            (ts.isArrowFunction(at) || ts.isFunctionExpression(at))
          )
            placing.add(by.name.getText());
        }
      });
    }
    return looped ? [file] : [];
  });
}

/**
 * The functions a file hands out that place a message themselves, so that one written later is looked for in loops too. Not what only
 * makes a set of doors or a hook: calling those places nothing.
 */
function handedOut(sources: Map<string, string>, names: ReadonlySet<string>): string[] {
  const found = new Set<string>();
  for (const [file, text] of sources) {
    if (![...names].some((name) => text.includes(`${name}(`))) continue;
    walk(file, text, (node) => {
      if (!ts.isCallExpression(node) || !names.has(calledName(node))) return;
      for (let at: ts.Node = node; at.parent; at = at.parent)
        if (
          ts.isFunctionDeclaration(at) &&
          at.name &&
          at.modifiers?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword)
        )
          found.add(at.name.text);
    });
  }
  return [...found].filter((name) => !/^(create|use)[A-Z]/.test(name));
}

describe("the source of the product", () => {
  it("writes the text of a unit in one place", () => {
    expect(SOURCES.size).toBeGreaterThan(300);
    expect(writersOfUnits(SOURCES), "the text of a unit is written in a second place").toEqual([
      "src/modules/sharing/customer-copy.ts",
    ]);
  });

  it("places no message from a loop", () => {
    for (const name of PLACES)
      expect(
        [...SOURCES.values()].some((text) => text.includes(`${name}(`)),
        `nothing is called ${name} any more`,
      ).toBe(true);
    const places = [...PLACES, ...handedOut(SOURCES, new Set(PLACES))];
    expect(places, "the functions of the store are not looked for").toContain("sendMessage");
    expect(placersInLoops(SOURCES, places), "a message is placed from a loop").toEqual([]);
  });

  it.each([
    ["for each unit", "for (const id of ids) await sendUnits(ask, presses, { ...what, id });"],
    ["at the store", "for (const b of buyers) await placeMessage(client, b.talk, body);"],
    ["for each buyer", "buyers.map((b) => placeTask(client, { ...task, to: b }));"],
    ["while some are left", "while (left.length) await feed.resendUnits(left.pop());"],
    [
      "through a function",
      "const one = (b) => placedAs(client, b); buyers.forEach((b) => one(b));",
    ],
    ["handed on by name", "function one(b) { return sendUnits(b); } Promise.all(buyers.map(one));"],
  ])("a loop is seen: %s", (_, line) => {
    expect(placersInLoops(new Map([["a.ts", line]]))).toEqual(["a.ts"]);
  });

  it("a press of its own is no loop, and neither is a loop beside it", () => {
    const line =
      "for (const id of ids) see(id); const press = () => sendUnits(ask, presses, what);";
    expect(placersInLoops(new Map([["a.ts", line]]))).toEqual([]);
  });
});

describe("the digest of a message", () => {
  it("is the SHA-256 of its bytes, in lower case, whichever crypto the page or the server has", async () => {
    // From `printf 'abc' | shasum -a 256`.
    const abc = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
    expect(await messageDigest("abc")).toBe(abc);
    vi.stubGlobal("crypto", webcrypto);
    expect(await messageDigest("abc")).toBe(abc);
    vi.unstubAllGlobals();
    const [one, two] = [unitsMessage("Chào chị", UNITS), unitsMessage("Chào chị ", UNITS)];
    expect(await messageDigest(one)).toBe(await messageDigest(two));
    expect(await messageDigest(one)).not.toBe(await messageDigest(unitsMessage("Chào", UNITS)));
  });
});

describe("the one line of the product's log that is not looked at", () => {
  const ID = "8edcffe5-087c-4676-b7e6-e53d65a3c6fa";
  const asked = ` GET /api/v1/listings/${ID}/photos?for=share 200 in`;

  it.each([
    [`${asked} 13ms`],
    [`${asked} 401ms (next.js: 386ms, application-code: 15ms)`],
    [`${asked} 2.4s (next.js: 1.3ms, proxy.ts: 0.9ms, application-code: 11ms)`],
  ])("the server's note of the photos of this listing: %s", (line) => {
    expect(besidesPhotos(`before\n${line}\nafter`, ID)).toBe("before\n\nafter");
  });

  it.each([
    ["a mark after the time", `${asked} 13ms dau-ma-can`],
    ["a mark among the steps", `${asked} 13ms (next.js: 1.3ms, dau-ma-can: 11ms)`],
    ["a mark after the steps", `${asked} 13ms (next.js: 1.3ms) 2,988 tỷ`],
    ["a mark in the address", `${asked.replace("share", "share&code=dau-ma-can")} 13ms`],
    ["another door", ` GET /api/v1/listings/${ID} 200 in 13ms`],
    ["a refusal", `${asked.replace("200", "500")} 13ms`],
    ["words of the product", `[listings] photos of ${ID} failed`],
    ["another listing", `${asked.replace("8edcffe5", "00000000")} 13ms`],
  ])("%s stays to be found", (_, line) => {
    expect(besidesPhotos(line, ID)).toBe(line);
  });
});
