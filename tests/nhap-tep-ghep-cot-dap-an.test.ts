// E3 of row NT-B (nap-tep-ghep-cot-theo-chuan, AC-8): every file of tests/fixtures/nhap-excel/ghep-cot/ read by the real
// reader, mapped by the real matchColumns, compared column by column with the hand-written answer key dap-an.json. The
// person answers only the questions the key allows; a file whose key names a template is read after the company learned
// that template from the first file's run. One table per file is printed; the thresholds signed at the scope gate hold.
// The measure uses only what existed before the row (readTable, matchColumns, templateSignature) so the same file runs
// on the code before the fix (red before, evidence/do-truoc-khi-sua.txt).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { FIELD_LIMIT, templateSignature } from "@/modules/company-config";
import {
  heldQuestions,
  isHeld,
  matchColumns,
  readTable,
  TEMPLATE_FIELD,
  type Choices,
  type ColumnMatch,
  type LayerView,
} from "@/modules/imports";

const DIR = join(import.meta.dirname, "fixtures", "nhap-excel", "ghep-cot");
const BEFORE = join(
  import.meta.dirname,
  "..",
  "_acceptance",
  "nap-tep-ghep-cot-theo-chuan",
  "evidence",
  "ghep-truoc-khi-sua.json",
);

interface FileKey {
  template: string | null;
  columns: Record<string, string>;
  allowedQuestions: number[];
  maxQuestions: number;
}
type Key = Record<string, FileKey>;
const KEY = Object.fromEntries(
  Object.entries(
    JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as Record<string, unknown>,
  ).filter(([k]) => k.endsWith(".xlsx")),
) as Key;

const EMPTY: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const NO_CHOICES: Choices = { columns: {}, values: {}, units: {} };

/** The answer-key word for what the machine made of a column. */
function keyOf(c: ColumnMatch, columns: readonly ColumnMatch[], layer: LayerView): string {
  const composed = columns.find((x) => (x as { composed?: unknown }).composed) as
    (ColumnMatch & { composed: { tower: number; floor: number } }) | undefined;
  if (composed) {
    if (c.index === composed.index) return "compose:stack";
    if (c.index === composed.composed.tower) return "compose:tower";
    if (c.index === composed.composed.floor) return "compose:floor";
  }
  if (c.why === "owner-column") return "owner";
  if (c.why === "sequence") return "sequence";
  // A column that waits reads as the field it goes into once «Giữ» is pressed (row nap-tep-cot-la-cho-bam-giu).
  const t = c.target ?? c.proposed;
  if (!t) return "none";
  if ("standard" in t) return t.standard;
  if ("newField" in t) return `new:${t.newField.kind}`;
  if ("custom" in t) return `new:${layer.fields.find((f) => f.code === t.custom)?.kind ?? "?"}`;
  return "skip";
}

/** The target a person picks when the step asks about a column the key allows a question on. */
function answerOf(
  word: string,
  header: string,
  cells: readonly string[],
): Choices["columns"][number] {
  if (word.startsWith("new:")) {
    const kind = word.slice(4) as "text";
    const options =
      kind === ("single_select" as string)
        ? [...new Set(cells.map((x) => x.trim()).filter(Boolean))]
        : [];
    return { target: { newField: { name: header.trim() || "Cột", kind, options } } };
  }
  return { target: { standard: word as never } };
}

/** A question about what a column is. Whether to keep a column nobody knows is counted apart, in presses. */
const isQuestion = (c: ColumnMatch) =>
  !isHeld(c) && (c.mark === "ask" || (c.mark === "block" && c.why !== "owner-column"));

/** «Giữ» on every waiting column the company has room for, «Bỏ cột» on the others: what a person can do with them. */
function answerWaiting(
  columns: readonly ColumnMatch[],
  answers: Choices["columns"],
  layer: LayerView,
): Choices["columns"] {
  const made = Object.values(answers).filter((a) => a.target && "newField" in a.target).length;
  const room = FIELD_LIMIT - layer.fields.length - made;
  return {
    ...answers,
    ...Object.fromEntries(
      columns
        .filter(isHeld)
        .map((c, i) => [c.index, { target: i < room ? c.proposed! : { skip: true as const } }]),
    ),
  };
}

interface Measured {
  file: string;
  headers: string[];
  rows: string[][];
  first: ColumnMatch[];
  final: ColumnMatch[];
  questions: number;
  /** Presses the waiting columns take: one for each asked alone, one for all the others. */
  presses: number;
  right: number;
  wrongDecided: number[];
  mismatched: { col: number; want: string; got: string }[];
}

/** One file through the step: the machine's first marks, the allowed questions answered, then compared with the key. */
async function measure(file: string, key: FileKey, layer: LayerView): Promise<Measured> {
  const read = await readTable(new Blob([readFileSync(join(DIR, file))]), file);
  if (!read.ok) throw new Error(`${file}: not read`);
  const { headers, rows } = read;
  const first = matchColumns(headers, layer, NO_CHOICES, rows);
  const unitMissing = !first.some(
    (c) => c.target && "standard" in c.target && c.target.standard === "unitCode",
  );
  const asked = first.filter(isQuestion).map((c) => c.index);
  // A missing unit code column is one question of its own (the «Mã căn» row), on top of the blocked columns it causes.
  const questions =
    first.filter((c) => isQuestion(c) && c.why !== "no-unit-column").length + (unitMissing ? 1 : 0);
  const answers: Choices["columns"] = {};
  for (const i of asked)
    if (key.allowedQuestions.includes(i))
      answers[i] = answerOf(
        key.columns[String(i)]!,
        headers[i]!,
        rows.map((r) => r[i] ?? ""),
      );
  const marks = (columns: Choices["columns"]) =>
    matchColumns(headers, layer, { ...NO_CHOICES, columns }, rows);
  const final = marks(answerWaiting(marks(answers), answers, layer));
  // A sequence column the template drops is the same outcome as the first run's: dropped, nothing asked.
  const same = (want: string, got: string, c: ColumnMatch) =>
    want === got || (want === "sequence" && got === "skip" && c.why === "template");
  const mismatched = final
    .map((c) => ({
      col: c.index,
      want: key.columns[String(c.index)] ?? "(no key)",
      got: keyOf(c, final, layer),
      c,
    }))
    .filter((m) => !same(m.want, m.got, m.c))
    .map(({ col, want, got }) => ({ col, want, got }));
  return {
    file,
    headers,
    rows,
    first,
    final,
    questions,
    presses: heldQuestions(first),
    right: headers.length - mismatched.length,
    wrongDecided: mismatched.filter((m) => !asked.includes(m.col)).map((m) => m.col),
    mismatched,
  };
}

/** What the company keeps after the person applies the first file: its custom fields and the file's template. */
function learned(m: Measured): LayerView {
  const fields: { code: string; name: string; kind: never; options: string[] }[] = [];
  const columns = m.final.map((c) => {
    const t = c.target;
    if (c.why === "owner-column" || c.why === "sequence" || !t || "skip" in t)
      return { skip: true as const };
    // As the server keeps it (store.ts): a standard target under its template field name.
    if ("standard" in t) return { standard: TEMPLATE_FIELD[t.standard] };
    if ("newField" in t) {
      const code = `f_${c.index}`;
      fields.push({
        code,
        name: t.newField.name,
        kind: t.newField.kind as never,
        options: t.newField.options,
      });
      return { custom: code };
    }
    return { custom: t.custom };
  });
  return {
    ...EMPTY,
    fields,
    templates: [{ id: `mau-${m.file}`, signature: templateSignature(m.headers), columns }],
  };
}

function table(m: Measured): string {
  const lines = [
    `── ${m.file}: ${m.right}/${m.headers.length} cột đúng · ${m.wrongDecided.length} cột máy quyết sai · ${m.questions} câu`,
    ...m.mismatched.map(
      (x) =>
        `   cột ${x.col} «${m.headers[x.col]}»: đáp án ${x.want}, máy ${x.got}${m.wrongDecided.includes(x.col) ? " (máy quyết)" : " (đã hỏi)"}`,
    ),
  ];
  return lines.join("\n");
}

async function measureAll(key: Key): Promise<Measured[]> {
  const out: Measured[] = [];
  const layers = new Map<string, LayerView>();
  const order = Object.keys(key).sort(
    (a, b) => Number(key[a]!.template !== null) - Number(key[b]!.template !== null),
  );
  for (const file of order) {
    const k = key[file]!;
    const layer = k.template ? layers.get(k.template) : EMPTY;
    if (!layer) throw new Error(`${file}: template ${k.template} not measured first`);
    const m = await measure(file, k, layer);
    if (!k.template) layers.set(file, learned(m));
    out.push(m);
  }
  return out;
}

/** The files with columns nobody knows, and the presses they take (row nap-tep-cot-la-cho-bam-giu, AC-7). */
const PRESSES: Record<string, number> = {
  "dang-that.xlsx": 2,
  "vuot-tran.xlsx": 1,
  // Two columns renamed since the template: one of them is unknown under its new name.
  "doi-ten-hai-cot.xlsx": 1,
};

describe("ghep-cot dap-an (E3)", () => {
  it("every file against the answer key: ≥ 95% right, 0 decided wrong, questions within each file's ceiling", async () => {
    const all = await measureAll(KEY);
    console.log(all.map(table).join("\n"));
    if (process.env.GHEP_DO_OUT)
      writeFileSync(
        process.env.GHEP_DO_OUT,
        JSON.stringify(
          Object.fromEntries(
            all.map((m) => [
              m.file,
              m.first.map((c) => ({ i: c.index, key: keyOf(c, m.first, EMPTY), why: c.why })),
            ]),
          ),
          null,
          1,
        ),
      );
    const cols = all.reduce((n, m) => n + m.headers.length, 0);
    const right = all.reduce((n, m) => n + m.right, 0);
    const summary = `${right}/${cols} cột đúng (${((right / cols) * 100).toFixed(1)}%)`;
    console.log(`== tổng: ${summary}`);
    for (const m of all) {
      expect(m.wrongDecided, `answer key mismatch: ${m.file} ${table(m)}`).toEqual([]);
      expect(m.questions, `${m.file}: questions`).toBeLessThanOrEqual(KEY[m.file]!.maxQuestions);
      // Nothing waits on a file whose template already answered, nor on one whose columns are all known.
      expect(m.presses, `${m.file}: presses`).toBe(PRESSES[m.file] ?? 0);
    }
    expect(right / cols, `answer key mismatch: ${summary}`).toBeGreaterThanOrEqual(0.95);
  });

  it("the measure can go red: one wrong answer-key column is reported as a mismatch", async () => {
    const wrong: Key = structuredClone(KEY);
    wrong["ten-chuan-sach.xlsx"]!.columns["5"] = "Unit.livingArea";
    const m = (await measureAll(wrong)).find((x) => x.file === "ten-chuan-sach.xlsx")!;
    expect(m.wrongDecided).toEqual([5]);
    expect(() => expect(m.wrongDecided, `answer key mismatch: ${m.file}`).toEqual([])).toThrow(
      /answer key mismatch/,
    );
  });

  // The clean-header file must map exactly as the code before the row did (no regression on files that already worked).
  // The record was written by the red-before run on the copy of the code before the fix (plan task 7, step 3); a
  // missing record is red, never a skip.
  it("ten-chuan-sach.xlsx maps exactly as before the fix", async () => {
    expect(existsSync(BEFORE), "the record of the code before the fix is missing").toBe(true);
    const before = JSON.parse(readFileSync(BEFORE, "utf8")) as Record<
      string,
      { i: number; key: string }[]
    >;
    const m = (await measureAll(KEY)).find((x) => x.file === "ten-chuan-sach.xlsx")!;
    expect(m.first.map((c) => ({ i: c.index, key: keyOf(c, m.first, EMPTY) }))).toEqual(
      before["ten-chuan-sach.xlsx"]!.map(({ i, key }) => ({ i, key })),
    );
  });
});
