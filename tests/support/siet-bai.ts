// Pure checkers of row NT-K2 (nap-tep-ai-siet-bai-canh): each takes the rule it asks as an argument and returns its
// failures as messages, so a real run and a break run share one checker. `[]` is green. The lists here are written by
// hand from the contract, never read from the rule they check.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { fold } from "@/modules/company-config";
import { readTable } from "@/modules/imports";

import { asPersonMeetsIt, type FileKey } from "../../evals/nap-tep-ai/ban-lam";
import { callsFor } from "./ask-call";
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

const ROOT = join(import.meta.dirname, "..", "..");
/** The folders whose tables the measures of the import read: the unit test fixtures and the files of row NT-E. */
const TABLE_DIRS = [join("tests", "fixtures", "nhap-excel"), join("evals", "nap-tep-ai")];
const isTable = (f: string) => f.endsWith(".csv") || f.endsWith(".xlsx");

/** A column name as a file types it and as the fake client received it. */
export interface SentHeader {
  file: string;
  typed: string;
  sent: string;
}

function tablesUnder(dir: string): string[] {
  return readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" })
    .filter(isTable)
    .map((f) => join(dir, f))
    .sort();
}

/** The answer key of a file: which column holds the unit code, when a key says so. */
function keyOf(file: string): FileKey | undefined {
  const dir = join(ROOT, file, "..");
  const name = relative(dir, join(ROOT, file));
  let keys: Record<string, unknown>;
  try {
    keys = JSON.parse(readFileSync(join(dir, "dap-an.json"), "utf8")) as Record<string, unknown>;
  } catch {
    return undefined;
  }
  const entry = keys[name];
  if (!entry || typeof entry !== "object") return undefined;
  if ("unitCode" in entry && typeof entry.unitCode === "number")
    return { [String(entry.unitCode)]: "unitCode" };
  return entry as FileKey;
}

/**
 * Every column name the fixtures send, read from the real call: each table read by readTable, its columns as a person
 * meets them, the call made by suggestFrom with a fake client. A file the reader refuses is named, never dropped.
 */
export async function sentHeadersOfFixtures(): Promise<{
  files: number;
  unread: string[];
  sent: SentHeader[];
}> {
  const files = TABLE_DIRS.flatMap(tablesUnder);
  const unread: string[] = [];
  const sent: SentHeader[] = [];
  for (const file of files) {
    const t = await readTable(new File([readFileSync(join(ROOT, file))], file), file);
    if (!t.ok) {
      unread.push(file);
      continue;
    }
    const columns = asPersonMeetsIt(t.headers, t.rows, keyOf(file)).columns;
    for (const call of await callsFor(columns, t.rows))
      for (const c of call.columns)
        sent.push({ file, typed: t.headers[c.index] ?? "", sent: c.header });
  }
  return { files: files.length, unread, sent };
}

const NAME_RULE_READS = (what: string) =>
  `${what}: the name rule reads a person there and masks it; it cannot tell the two apart (AC-2 limit, more masked)`;
/**
 * Column names the rule reads as a person, as the five ways of writing make them from the fixtures' names, each with
 * why. None of them is typed so in a fixture; each is masked, never let out.
 */
export const DECLARED_PERSON_HEADERS: Record<string, string> = {
  "CO ANH CHUA": NAME_RULE_READS(
    "«Có ảnh chưa» in capitals without marks spells the honorific «cô» and a name",
  ),
  "Co Anh Chua": NAME_RULE_READS(
    "«Có ảnh chưa» in title case without marks spells «cô» and a name",
  ),
  "PHAN KHU": NAME_RULE_READS(
    "«Phân khu» in capitals without marks spells the surname Phan and a name",
  ),
  "Phan Khu": NAME_RULE_READS(
    "«Phân khu» in title case without marks spells the surname Phan and a name",
  ),
  "HỒ BƠI": NAME_RULE_READS("«Hồ bơi» in capitals spells the surname Hồ and a name"),
  "HO BOI": NAME_RULE_READS("«Hồ bơi» in capitals without marks spells the surname Ho and a name"),
  "Ho Boi": NAME_RULE_READS(
    "«Hồ bơi» in title case without marks spells the surname Ho and a name",
  ),
  "DUONG RONG (M)": NAME_RULE_READS(
    "«Đường rộng» in capitals without marks spells the surname Duong and a name",
  ),
  "DA DI XEM CHUA": NAME_RULE_READS(
    "«Đã đi xem chưa» in capitals without marks spells the honorific «dì» and a name of two words",
  ),
  "Da Di Xem Chua": NAME_RULE_READS(
    "«Đã đi xem chưa» in title case without marks spells «dì» and a name of two words",
  ),
};

// The rule writes every Unicode numeral in ASCII digits («m²» → «m2», redact.ts): a numeral the engine's NFKC brings to
// digits is no masked word. The value comes from the engine, never from the rule's table.
const numeralsAsDigits = (s: string) =>
  s.replace(/\p{N}/gu, (ch) => {
    const compatible = ch.normalize("NFKC");
    return /^[0-9]+$/.test(compatible) ? compatible : ch;
  });

/** Each column name that went out changed and is not declared as carrying a person. */
export function headerChanges(
  pairs: readonly SentHeader[],
  declared: Record<string, string>,
): string[] {
  return pairs
    .filter(
      (p) => p.sent !== p.typed && p.sent !== numeralsAsDigits(p.typed) && !(p.typed in declared),
    )
    .map((p) => `masked a header word: ${p.file} «${p.typed}» → «${p.sent}»`);
}

/** A case of the copy made before the fix: what the cell rule and the header rule then sent for an input. */
export interface CopyCase {
  cell: string;
  header: string;
}

/** Each input whose cell or column name now goes out otherwise than the copy made before the fix says. */
export function copyDifferences(
  cases: Record<string, CopyCase>,
  cell: (s: string) => string,
  header: (s: string) => string,
): string[] {
  return Object.entries(cases).flatMap(([input, want]) => {
    const out: string[] = [];
    const gotCell = cell(input);
    if (gotCell !== want.cell) out.push(`cell differs: «${input}» ${want.cell} → ${gotCell}`);
    const gotHeader = header(input);
    if (gotHeader !== want.header)
      out.push(`header differs: «${input}» ${want.header} → ${gotHeader}`);
    return out;
  });
}

/** The two files of the copy made before the fix (rang/ban-chep-truoc.ts on the branch base). */
export const BEFORE_COPY_FILES = ["ten-nguoi-truoc-sua.json", "ten-nguoi-truoc-sua-khong-dau.json"];
type Stored = string | [string, string];
/**
 * The copy made before the fix, as one record: «=» in a file stands for the input as typed, one value for a cell and a
 * column name that agree, a pair for [cell, column name].
 */
export function beforeCopy(): {
  bases: string[];
  dictionaryWords: string[];
  cases: Record<string, CopyCase>;
} {
  const files = BEFORE_COPY_FILES.map(
    (f) =>
      JSON.parse(readFileSync(join(ROOT, "tests", "fixtures", "nhap-excel", f), "utf8")) as {
        base: string;
        dictionaryWords?: string[];
        cases: Record<string, Stored>;
      },
  );
  const cases: Record<string, CopyCase> = {};
  for (const f of files)
    for (const [input, stored] of Object.entries(f.cases)) {
      const [cell, header] = typeof stored === "string" ? [stored, stored] : stored;
      const asIn = (s: string) => (s === "=" ? input : s);
      cases[input] = { cell: asIn(cell), header: asIn(header) };
    }
  return {
    bases: files.map((f) => f.base),
    dictionaryWords: files.flatMap((f) => f.dictionaryWords ?? []),
    cases,
  };
}
