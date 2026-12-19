// The copy «before the fix» of row NT-K2 (AC-3, Hỏi-2): what redactCell and headerToSend of the tree this runs in send
// for every made-up person's name, alone, after a surname and after every honorific, typed in the ways sheets type them.
// Run on a tree at the branch base (9e3f87bca), never on the branch: `npx tsx <this file> <output folder>` from that
// tree. The JSON is generated, never edited by hand; tests/nap-tep-ai-cho-qua.test.ts holds the branch to it.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { format, resolveConfig } from "prettier";

import { fold } from "../../../src/modules/company-config";
import { HEADER_FOLDED, HEADER_PHRASES, WORD_GROUPS } from "../../../src/modules/imports/known-words";
import { redactCell } from "../../../src/modules/imports/redact";
import { headerToSend } from "../../../src/modules/imports/send-rule";
import { HONORIFICS, PERSON_WORDS, withoutMarks } from "../../../tests/support/name-forms";

const outDir = process.argv[2];
if (!outDir) throw new Error("usage: npx tsx ban-chep-truoc.ts <output folder>");

const capitalised = (w: string) => w[0]!.toLocaleUpperCase("vi") + w.slice(1);
const upper = (w: string) => w.toLocaleUpperCase("vi");

/** The words of the header dictionaries that are also one of the 245 names («Nam», «Đông»…). */
const dictionary = new Set(
  [
    ...HEADER_PHRASES,
    ...HEADER_FOLDED,
    ...WORD_GROUPS.flatMap((g) => [...g.phrases, ...g.folded]),
  ].flatMap((p) => fold(p).split(/[^a-z0-9]+/)),
);
const dictionaryWords = PERSON_WORDS.filter((w) => dictionary.has(fold(w)));

/** Every form of one word: alone, after a surname, and after each honorific in three cases. */
function typedFormsOf(w: string): string[] {
  return [
    w,
    `Nguyễn ${w}`,
    ...HONORIFICS.flatMap((h) => [`${h} ${w}`, `${capitalised(h)} ${w}`, `${upper(h)} ${upper(w)}`]),
  ];
}

const typed = [...new Set(PERSON_WORDS.flatMap(typedFormsOf))];
const seen = new Set(typed);
// The same forms typed without marks, each once: a form that has no mark is already in the first part.
const bare = [...new Set(typed.map(withoutMarks))].filter((f) => !seen.has(f));
const base = execFileSync("git", ["rev-parse", "--short=9", "HEAD"], { encoding: "utf8" }).trim();

/** «=» stands for the input as typed; one value when the cell and the column name agree, else [cell, header]. */
function caseLine(input: string): string {
  const asOut = (s: string) => (s === input ? "=" : s);
  const cell = asOut(redactCell(input));
  const header = asOut(headerToSend(input));
  return `${JSON.stringify(input)}:${JSON.stringify(cell === header ? cell : [cell, header])}`;
}

// Two files: the whole copy is past the 500 KB a committed file may weigh (pre-commit check-added-large-files). Each is
// written as the repository's formatter writes it, so a copy made again is the same bytes.
async function write(file: string, part: string, inputs: readonly string[], extra: string[]) {
  const path = join(outDir!, file);
  const text = [
    "{",
    `"base":${JSON.stringify(base)},`,
    `"part":${JSON.stringify(part)},`,
    ...extra,
    '"cases":{',
    inputs.map(caseLine).join(",\n"),
    "}",
    "}",
  ].join("\n");
  writeFileSync(path, await format(text, { ...(await resolveConfig(path)), filepath: path }));
}
await write("ten-nguoi-truoc-sua.json", "typed", typed, [
  `"dictionaryWords":${JSON.stringify(dictionaryWords)},`,
]);
await write("ten-nguoi-truoc-sua-khong-dau.json", "without marks", bare, []);
console.info(
  `[E3] bản chép trước khi sửa: ${typed.length} + ${bare.length} = ${typed.length + bare.length} ca, gốc ${base}`,
);
