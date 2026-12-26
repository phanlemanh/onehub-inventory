// The inputs of row nap-tep-che-so-ngan (tests/nap-tep-che-so-ngan.test.ts): the tables of the repository, the words of
// the signed tests, and cells and columns drawn from a fixed seed. The test file mocks "server-only".
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import ts from "typescript";
import { vi } from "vitest";

import { readTable, type ColumnMatch } from "@/modules/imports";

import { asPersonMeetsIt, type FileKey } from "../../evals/nap-tep-ai/ban-lam";
import type { SentColumn } from "./ask-call";

const ROOT = join(import.meta.dirname, "..", "..");
const TABLE_DIRS = [join("tests", "fixtures", "nhap-excel"), join("evals", "nap-tep-ai")];

export interface Table {
  file: string;
  headers: string[];
  rows: string[][];
  /** The columns as a person meets them, the unit code answered from the file's key. */
  columns: ColumnMatch[];
}

function keyOf(file: string): FileKey | undefined {
  const dir = join(ROOT, file, "..");
  let keys: Record<string, unknown>;
  try {
    keys = JSON.parse(readFileSync(join(dir, "dap-an.json"), "utf8")) as Record<string, unknown>;
  } catch {
    return undefined;
  }
  const entry = keys[relative(dir, join(ROOT, file))];
  if (!entry || typeof entry !== "object") return undefined;
  if ("unitCode" in entry && typeof entry.unitCode === "number")
    return { [String(entry.unitCode)]: "unitCode" };
  return entry as FileKey;
}

async function readAll(): Promise<Table[]> {
  const files = TABLE_DIRS.flatMap((dir) =>
    readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" })
      .filter((f) => /\.(csv|xlsx)$/.test(f))
      .map((f) => join(dir, f))
      .sort(),
  );
  const out: Table[] = [];
  for (const file of files) {
    const t = await readTable(new File([readFileSync(join(ROOT, file))], file), file);
    if (!t.ok) continue;
    const { columns } = asPersonMeetsIt(t.headers, t.rows, keyOf(file));
    out.push({ file, headers: t.headers, rows: t.rows, columns });
  }
  return out;
}
let read: Promise<Table[]> | undefined;
/** Every table of the repository the reader takes, read once. */
export const tables = (): Promise<Table[]> => (read ??= readAll());

let ruleOfCall: object = {};
/** The columns the real call sends for a table, with the given rule in the place of send-rule.ts. */
export async function callOf(t: Table, rule: object): Promise<SentColumn[]> {
  if (rule !== ruleOfCall) {
    vi.resetModules();
    vi.doMock("@/modules/imports/send-rule", () => ({ ...rule }));
    ruleOfCall = rule;
  }
  const { callsFor } = await import("./ask-call");
  return (await callsFor(t.columns, t.rows)).flatMap((c) => c.columns);
}

/** The signed test files whose words and columns are inputs here too. */
function signedTests(): ts.SourceFile[] {
  const names = readdirSync(join(ROOT, "tests")).filter(
    (f) =>
      /^nap-tep-ai-.*\.test\.ts$/.test(f) ||
      ["nap-tep-boi-canh-bang.test.ts", "nhap-tep-loi-excel-moi.test.ts"].includes(f),
  );
  if (names.length < 8) throw new Error(`only ${names.length} signed test files found`);
  return names.map((f) =>
    ts.createSourceFile(
      f,
      readFileSync(join(ROOT, "tests", f), "utf8"),
      ts.ScriptTarget.Latest,
      true,
    ),
  );
}
function strings(node: ts.Node, take: (s: string) => void): void {
  if (ts.isStringLiteralLike(node)) take(node.text);
  ts.forEachChild(node, (child) => strings(child, take));
}
/** Every text a signed test types. */
export function textsOfTests(): string[] {
  const out: string[] = [];
  for (const file of signedTests()) strings(file, (s) => out.push(s));
  return out;
}
/** Every list of texts a signed test types, as a column. */
export function columnsOfTests(): string[][] {
  const out: string[][] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isArrayLiteralExpression(node)) {
      const cells = node.elements.filter(ts.isStringLiteralLike).map((e) => e.text);
      if (cells.length >= 2) out.push(cells);
    }
    ts.forEachChild(node, visit);
  };
  signedTests().forEach(visit);
  return out;
}

/** The same numbers on every run (mulberry32). */
function random(seed: number): (below: number) => number {
  let state = seed;
  return (below) => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((((t ^ (t >>> 14)) >>> 0) / 2 ** 32) * below) | 0;
  };
}
const PIECES = [
  ...[
    "0",
    "00",
    "000",
    "1",
    "12",
    "25",
    "38",
    "3825",
    "0012",
    "22",
    "2026",
    "10",
    "0900",
    "O",
    "I",
    "o",
  ],
  ...[" ", ".", ",", "-", "/", ":", " / ", "(", ")", "+84"],
  ...[
    "đ",
    " tỷ",
    "m2",
    " m²",
    " usd",
    "%",
    " tháng",
    "tr",
    "k",
    "S1",
    "A",
    "B",
    "DT ",
    "Giá chào ",
    "Mẫu ",
    "chu ",
  ],
];
/** Texts made of the pieces a price, a phone, a date, a code and a note are typed with. */
export function seededCells(count: number): string[] {
  const next = random(20261226);
  return Array.from({ length: count }, () =>
    Array.from({ length: 1 + next(7) }, () => PIECES[next(PIECES.length)]!).join(""),
  );
}
/** Columns of prices, some over a thousand million, with now and then another cell among them. */
export function seededColumns(count: number): string[][] {
  const next = random(41);
  const others = seededCells(500);
  const typings = ["", ".", ",", " "];
  return Array.from({ length: count }, () => {
    const sign = typings[next(4)]!;
    const cells = Array.from({ length: 2 + next(9) }, () => {
      const thousands = next(3) === 0 ? 1_000_000 + next(9_000_000) : 5_000 + next(90_000);
      const digits = `${thousands}${next(12) === 0 ? "500" : "000"}`;
      return digits.replace(/(?<=\d)(?=(?:\d{3})+$)/g, sign);
    });
    return next(2) === 0 ? cells : [...cells, others[next(others.length)]!];
  });
}
