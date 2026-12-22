// NT-S, số nền: ở gốc kho, chạy `npx tsx _acceptance/nap-tep-trang-thai-da-giao-dich/do/dem-nts.ts`. Chỉ đọc.
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";

import { markTable, readTable, VALUE_CONCEPTS } from "@/modules/imports";
import { fold } from "@/modules/company-config";

import { asPersonMeetsIt, EMPTY_LAYER } from "../../../evals/nap-tep-ai/ban-lam";

type Marked = ReturnType<typeof markTable>;
type Choices = NonNullable<Parameters<typeof markTable>[2]>;
type Asked = Extract<Marked["questions"][number], { kind: "value" }>;

const DIR = "evals/nap-tep-ai";
const STATUS = "Listing.standardStatus";
const keys = JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8"));
const closed = new Set([...Object.keys(VALUE_CONCEPTS), "Unit.directionFaces"]);
const files = [
  ...readdirSync(DIR)
    .filter((f) => f.endsWith(".csv"))
    .map((f) => join(DIR, f)),
  "tests/fixtures/nhap-excel/ghep-cot/dang-that.xlsx",
];
const DEAL =
  /\b(da coc|coc|deposit|sold|da ban|ban roi|dang giao dich|dang thue|thue|rented|off market|off|ngung han)\b/;
const isDeal = (raw: string) => DEAL.test(fold(raw)) && !/chua|cho thue/.test(fold(raw));
const isOpen = (q: Asked) => q.why === "status-needs" || isDeal(q.raw);
const cellsOf = (asked: Asked[]) => asked.reduce((n, q) => n + q.cells, 0);
const statusAt = (m: Marked) =>
  m.columns.findIndex(
    (c) => c.target && "standard" in c.target && c.target.standard === STATUS,
  );
const statusAsks = (m: Marked) =>
  m.questions.filter((q): q is Asked => q.kind === "value" && q.column === statusAt(m));

const sum = {
  files: files.length,
  withStatus: 0,
  withDeal: 0,
  groups: 0,
  cells: 0,
  typedBox: 0,
  afterWithdrawnQuestions: 0,
  afterWithdrawnCells: 0,
  filesStuck: 0,
  max: 0,
};
const words = new Map<string, number>();
const whys = new Map<string, number>();
const add = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);

for (const path of files) {
  const name = basename(path);
  const key = keys[name];
  const read = await readTable(new File([readFileSync(path)], name), name);
  if (!("rows" in read)) throw new Error(`${name}: not read`);
  const table = { headers: read.headers, rows: read.rows };
  const met = asPersonMeetsIt(table.headers, table.rows, key);
  const ctx = { layer: EMPTY_LAYER, today: "2026-12-22", units: new Map(), listed: new Set<string>() };
  const columns = { ...met.choices.columns } as Record<number, unknown>;
  for (const [i, v] of Object.entries(key ?? {}))
    if (typeof v === "string" && closed.has(v)) columns[Number(i)] = { target: { standard: v } };
  const mark = (values: Choices["values"]) =>
    markTable(table, ctx, {
      ...met.choices,
      columns: columns as Choices["columns"],
      values: { ...met.choices.values, ...values },
    });
  const before = mark({});
  if (statusAt(before) < 0) continue;
  sum.withStatus++;
  const asked = statusAsks(before).filter(isOpen);
  if (asked.length === 0) continue;
  sum.withDeal++;
  sum.groups += asked.length;
  sum.cells += cellsOf(asked);
  const values: Choices["values"] = {};
  for (const q of asked) {
    add(words, `${q.raw} (${q.why})`);
    const hasButtons = Boolean(q.options?.length);
    if (!hasButtons) sum.typedBox++;
    if (q.why === "status-needs") continue;
    for (const s of q.spellings ?? [{ key: q.key }])
      values[s.key] = { value: hasButtons ? "Withdrawn" : "Ngừng hẳn", remember: false };
  }
  const left = statusAsks(mark(values)).filter(isOpen);
  for (const q of left) add(whys, q.why);
  sum.afterWithdrawnQuestions += left.length;
  sum.afterWithdrawnCells += cellsOf(left);
  if (left.length > 0) sum.filesStuck++;
  sum.max = Math.max(sum.max, left.length);
}

console.log(sum, Object.fromEntries(whys));
for (const [k, v] of [...words].sort((a, b) => b[1] - a[1])) console.log(v, k);
