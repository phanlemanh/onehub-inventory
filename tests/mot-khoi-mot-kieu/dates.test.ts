// Row NQ-B, AC-9: a date a person reads is written by the shared function. Each way round it is seen going red.
import { describe, expect, it } from "vitest";

import { brokenCopy, ROOT } from "./copy-of-src";
import { DATES, SKIP } from "./declared";
import { checkDates, readTree } from "./reader";

const tree = readTree(ROOT, SKIP);
const now = checkDates(tree, DATES);
const after = (file: string, text: string) =>
  checkDates(readTree(brokenCopy({ [file]: () => text }), SKIP), DATES).problems;

const TS = "src/modules/contacts/new-day.ts";
const TSX = "src/modules/contacts/ui/new-day.tsx";

describe("dates outside the shared function", () => {
  it("only the debts and the reasons are left", () => {
    console.info([JSON.stringify(now.counts), ...now.listed.map((l) => `  ${l}`)].join("\n"));
    expect(now.problems).toEqual([]);
    expect(now.counts.files).toBeGreaterThan(0);
    expect(now.counts.debts).toBe(3);
    expect(now.counts.reasons).toBe(DATES.reasons.length);
    expect(now.counts.found).toBe(now.counts.debts! + now.counts.reasons!);
  });

  it.each([
    ["toLocaleDateString", TS, `export const day = (d: Date) =>\n  d.toLocaleDateString("vi");\n`],
    [
      "Intl.DateTimeFormat",
      TS,
      `const f =\n  new Intl.DateTimeFormat("vi");\nexport const day = (d: Date) => f.format(d);\n`,
    ],
    [
      "toLocaleString with a day",
      TS,
      `export const day = (d: Date) =>\n  d.toLocaleString("vi", { day: "2-digit", month: "2-digit" });\n`,
    ],
    [
      "the day and the month joined by /",
      TS,
      `export const day = (d: Date) =>\n  \`\${d.getDate()}/\${d.getMonth() + 1}\`;\n`,
    ],
    [
      "the same, through names and padding",
      TS,
      `export function day(d: Date) { const a = String(d.getDate()).padStart(2, "0"); const b = d.getMonth() + 1;\n  return a + "/" + b;\n}\n`,
    ],
    [
      "the date split, turned round and joined by /",
      TS,
      `export const day = (iso: string) =>\n  iso.split("-").reverse().join("/");\n`,
    ],
    [
      "the same, piece by piece",
      TS,
      `export function day(iso: string) { const [y, m, d] = iso.split("-");\n  return \`\${d}/\${m}/\${y}\`;\n}\n`,
    ],
    [
      "the pieces cut and joined",
      TS,
      `export const day = (iso: string) =>\n  \`\${iso.slice(8, 10)}/\${iso.slice(5, 7)}\`;\n`,
    ],
    [
      "the date cut and shown as it is",
      TSX,
      `export const Day = ({ iso }: { iso: string }) =>\n  <span>{iso.slice(0, 10)}</span>;\n`,
    ],
    [
      "the same, through a name",
      TSX,
      `export function Day({ iso }: { iso: string }) { const day = iso.slice(0, 10);\n  return <span>{iso ? day : null}</span>;\n}\n`,
    ],
    [
      "toLocaleString of a date",
      TS,
      `export const day = (d: Date) =>\n  d.toLocaleString("vi-VN");\n`,
    ],
    [
      "toLocaleString of something nobody can read",
      TS,
      `export const day = (row: { at: unknown }) =>\n  (row.at as Date).toLocaleString("vi-VN");\n`,
    ],
    [
      "a date library",
      TS,
      `export const a = 1;\nimport { format } from "date-fns"; export const day = (d: Date) => format(d, "dd/MM");\n`,
    ],
    [
      "the pieces swapped by replace",
      TS,
      `export const day = (iso: string) =>\n  iso.replace(/(\\d+)-(\\d+)-(\\d+)/, "$3/$2/$1");\n`,
    ],
    [
      "the day and the month in words",
      TS,
      `export const day = (d: Date) =>\n  \`ngày \${d.getDate()} tháng \${d.getMonth() + 1}\`;\n`,
    ],
  ])("%s is red", (_way, file, text) => {
    expect(after(file, text)).toEqual([`date written outside the shared function: ${file}:2`]);
  });

  it("control: the shared function, a path and a cut kept for a comparison are green", () => {
    const text = `import { formatDate } from "@/lib/format";
export const Day = ({ iso, today }: { iso: string; today: string }) => (
  <a href={["a", "b"].join("/")}>{iso.slice(0, 10) === today ? null : formatDate(iso)}</a>
);
`;
    expect(after(TSX, text)).toEqual([]);
  });

  it("control: toLocaleString of a number is green", () => {
    const text = `const LIMIT = 5000;
export const say = (n: number, s: { rows: number }) =>
  [n, LIMIT].map((x) => x.toLocaleString("vi")).join() + n.toLocaleString("vi") + LIMIT.toLocaleString("vi") + s.rows.toLocaleString("vi") + Math.abs(n).toLocaleString("vi");
`;
    expect(
      after(TS, text.replace('[n, LIMIT].map((x) => x.toLocaleString("vi")).join() + ', "")),
    ).toEqual([]);
  });

  it("a debt repaid, or moved, has to leave the list", () => {
    const stale = { file: "src/a.ts", what: "x", why: "y" };
    expect(checkDates(tree, { ...DATES, reasons: [...DATES.reasons, stale] }).problems).toEqual([
      "stale exemption: src/a.ts x",
    ]);
  });
});
