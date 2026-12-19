// Pure checkers of row NT-K2 (nap-tep-ai-siet-bai-canh): each takes the rule it asks as an argument and returns its
// failures as messages, so a real run and a break run share one checker. `[]` is green. The lists here are written by
// hand from the contract, never read from the rule they check.
import { fold } from "@/modules/company-config";

import { HONORIFICS, withoutMarks } from "./name-forms";

/** The sixteen common surnames of the contract (AC-1), written here, not read from redact.ts. */
export const SURNAMES_16: readonly string[] = [
  ...["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Huỳnh", "Phan", "Vũ"],
  ...["Võ", "Đặng", "Bùi", "Đỗ", "Hồ", "Ngô", "Dương", "Lý"],
];

/** Every honorific a sheet puts before a name: the thirteen words, the English ones and the two short ones with a dot. */
export const HONORIFICS_ALL: readonly string[] = [...HONORIFICS, "mr", "ms", "mrs", "a.", "c."];

/** Each surname the rule and the test list do not share, both ways. */
export function surnameListMismatch(rule: readonly string[]): string[] {
  const inRule = new Set(rule);
  const inTest = new Set(SURNAMES_16);
  return [
    ...SURNAMES_16.filter((s) => !inRule.has(s)).map((s) => `surname missing from the rule: ${s}`),
    ...rule.filter((s) => !inTest.has(s)).map((s) => `surname not in the test list: ${s}`),
  ];
}

const NAME_MARK = "[Tên]";
const GIVEN = "Mẫu";
/** The three ways a sheet types a name: title case, capitals, no marks. */
const TYPINGS: readonly [string, (name: string) => string][] = [
  ["title", (n) => n],
  ["capitals", (n) => n.toLocaleUpperCase("vi")],
  ["bare", withoutMarks],
];
const inThreeCases = (h: string) => [
  h,
  h[0]!.toLocaleUpperCase("vi") + h.slice(1),
  h.toLocaleUpperCase("vi"),
];
const foldedWords = (s: string) =>
  fold(s)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** The cells of the surname matrix: each surname, typed three ways, alone, after every honorific, inside a sentence. */
export function surnameCases(
  surnames: readonly string[] = SURNAMES_16,
): { surname: string; typing: string; name: string; input: string }[] {
  const heads = HONORIFICS_ALL.flatMap(inThreeCases);
  return surnames.flatMap((surname) =>
    TYPINGS.flatMap(([typing, type]) => {
      const name = type(`${surname} ${GIVEN}`);
      return [
        name,
        ...heads.map((h) => `${h} ${name}`),
        ...heads.map((h) => `gọi ${h} ${name} trước 9h`),
      ].map((input) => ({ surname, typing, name, input }));
    }),
  );
}

/**
 * Both halves of the mask for every cell of the matrix: the mark is there, and no word of the name is left in the text
 * that goes out (compared folded, word by word).
 */
export function surnameLeaks(
  redact: (raw: string) => string,
  surnames: readonly string[] = SURNAMES_16,
): string[] {
  return surnameCases(surnames).flatMap(({ surname, typing, name, input }) => {
    const output = redact(input);
    if (!output.includes(NAME_MARK)) return [`not masked: ${surname} (${typing}) «${input}»`];
    const left = new Set(foldedWords(output.replaceAll(NAME_MARK, " ")));
    return name
      .split(" ")
      .filter((w) => left.has(fold(w)))
      .map((w) => `original word survived: ${w.toLocaleLowerCase("vi")} «${input}» → «${output}»`);
  });
}
