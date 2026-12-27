# Nạp tệp: cột giá đọc như nhau dù viết chấm hay phẩy nghìn — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** While the machine remembers a unit from an earlier import, one price typed in three spellings gives one answer: the same price written, or the same question asked.

**Architecture:** The file's context keeps the unit of the last import (`priceBefore`) after the numbers of the column speak against it. That key only adds doubt; it never changes the unit a column is read in. The rules of the remembered unit live in one new file, `price-past.ts`; `priceFacts` asks it and pins the answer on the column, so every batch reads what the preview read.

**Tech Stack:** TypeScript, React 19, Vitest (unit, jsdom, `vitest.db.config.ts`), lane Postgres, Playwright for two pictures.

**Spec:** `_acceptance/cot-gia-hieu-phay-nghin/design.md`, with `contract.md` and `evals.yaml` beside it (approved 2026-12-25; Hỏi-1, Hỏi-2, Hỏi-3, Hỏi-4 as advised). The prototype `evidence/ban-thu.patch` gives the behaviour to reach, not the shape of the code.

## Global Constraints

- Two waves. Wave 1 (Tasks 1–3) touches `cell-readers.ts`, `cell-value.ts`, `column-facts.ts`, `file-context.ts`, `table.ts`, the new `price-past.ts` and this row's tests. Wave 2 (Tasks 4–6) touches `imports-http.ts`, `ui/copy.ts`, `ui/import-wizard.tsx`, `ImportRun.yaml`, `import-run.md`, and starts after `man-ket-neu-dong-bi-bo` and `nap-tep-giu-kin-chu-nha` are in main. Both waves need the supervisor's word on the files. `store.ts` does not change.
- Before Task 1: merge main, write the merge base to `rang/goc.txt`, take the snapshot there (Task 1 Step 1). A cell that differs from the contract's table and changes the meaning of a criterion goes back to the owner.
- Limits in đồng, both ends in: asked from 1.000.000 to 100.000.000 (remembered Triệu, Tỷ) or to 500.000.000 (remembered Triệu mỗi m²). «Far» is more than 5 times. A small closing price is written only from 1 to 100 tỷ. Enough prices to compare: 5.
- «Tiêu đề trơn» is: `readPriceHeader(header)` is sure and says no unit, no rent, and not a header that asks every bare number today. Everything else reads as before this row (AC-5).
- `numberText` and `readNumber` do not change: area and room columns share them (AC-9).
- `tests/gia-so-tran-dung-don-vi.test.ts` opens only by Hỏi-4: named groups added to its allow-list and two counts recounted. No case removed, no other line changed. Any other signed test that turns red is a bug of this row.
- No label word in `src/`; the units and «Đơn vị giá» come from `label(...)`. No new label, right, table or migration.
- Test runs name their files, `--maxWorkers=1`, the list built and checked for being empty first. Whole suites, database and browser only on a granted slot.

## Review Focus

1. A person ANSWERS an asked cell with a bare number («4.650.000» typed for «4,650,000») while a unit is remembered: the question stays, nothing is written 1,000 times too low. Task 3.
2. The person chose a unit for the file, then removes the choice: the remembered unit speaks again, and the cells are asked again. Task 5.
3. Rows left out of the import (a repeated unit code, a skipped row) hold prices asked for the remembered unit: the line does not count them. Task 5.
4. A file with an asking price column in which no cell is a number («liên hệ» on every row) beside a closing price: no middle asking price exists, a small closing price is asked, nothing throws. Task 3.
5. An import opened before this row is in main has no `priceBefore`: its later batches are accepted and read by the facts already pinned. Task 4.

---

### Task 1: The tests, red first

**independent:** false (2–5 use it) · **serves:** E1, E1b, E1c, E1d, E2, E2b, E3

**Files:** Create `tests/cot-gia-hieu-phay-nghin.test.ts`, `tests/cot-gia-hieu-phay-nghin-quet.test.ts`, `tests/fixtures/nhap-excel/cot-gia-hieu-phay-nghin/truoc.json`, `_acceptance/cot-gia-hieu-phay-nghin/rang/goc.txt`.

**Interfaces — Consumes:** `mark`, `markFile`, `shown`, `column` of `tests/support/doc-gia.ts`. That file does not change; what is missing goes in this row's test.

- [ ] **Step 1: Snapshot** — the sweep writes `truoc.json` only under `GHI_ANH_CHUP=1`, on the commit in `goc.txt`. Without it the test only reads, and fails when the file is missing. One line per column: run, header, cells, and for each cell its mark, value and reason.
- [ ] **Step 2: Unit cases**, answers written by hand, in `shown`'s words. Among them:

```ts
// AC-1, AC-2: the same answer in three spellings, both ends in
for (const past of ["Million", "Billion"] as const)
  for (const cell of ["4650000", "4.650.000", "4,650,000", "1,000,000", "100,000,000"])
    expect
      .soft(read("Giá", cell, { past }), `a price against the remembered unit written: ${cell}`)
      .toBe("hỏi");
// AC-3: per square metre asks up to 500 million, and is the whole price past it, in both price columns
expect(column("Giá", ["500.000.000", "500,000,001"], { past: "MillionPerSqm" })).toBe(
  "m² 500.000001tr",
);
// AC-8: beside an asking price in full, whichever spelling it has
expect(
  closing(["75"], { past: "Million" }),
  "a small closing price written far from the asking prices: 75",
).toBe("hỏi");
expect(closing(["4,65"], { past: "MillionPerSqm" }), "a right closing price asked: 4,65").toBe(
  "4.65ty",
);
expect(closing(["4650"], { past: "Million" })).toBe("4.65ty");
expect(closing(["4650"], { past: "MillionPerSqm" })).toBe("m²");
```

`closing(cells, run)` is a helper of this file: a «Giá chốt» column of those cells, repeated to 29 rows, beside a «Giá» column in full around 4,65 tỷ. The rest of the cases are the ones `expected` names in E1, E1b, E1c, E1d and E3, each with its pinned message.

- [ ] **Step 3: The sweep** — columns drawn with a fixed seed over spelling × remembered unit × header × which price × size × mix, plus the pinned cases of E2b. Three demands: outside the promise 0 cells change (`a column outside the promise changed: <header> <cell>`); in dotted and unmarked columns a cell goes from asked to written only in the three groups of AC-4 (`an asked cell is now written: <cell>`), and never more than 5 times away from the middle asking price (`a price far from the asking prices is now written: <cell>`); a column with commas or mixed spellings reads as the same column all dotted. The allow-list is written from the contract alone, never from the code.
- [ ] **Step 4: See them fail** — `npx vitest run tests/cot-gia-hieu-phay-nghin.test.ts --coverage.enabled=false --maxWorkers=1`: red with the pinned messages, not with a type or import error. The sweep must finish in about a minute.
- [ ] **Step 5: Commit** — `test(imports): one price in three spellings, with a remembered unit`

### Task 2: The file remembers what the last import said

**independent:** false (after 1) · **serves:** E1, E1b, E2b

**Files:** Modify `src/modules/imports/file-context.ts` (`ImportContext`, `priceOfColumn`, `priceLine`, `pricedByColumn`), `src/modules/imports/table.ts` (`matchedWhole`), `src/modules/imports/column-facts.ts` (`FilePriceUnit`).

**Interfaces — Produces:**

```ts
// file-context.ts, on ImportContext
/** The unit of the last import, which the numbers of this file speak against: it still puts small ones in doubt. */
priceBefore?: PriceUnit;
// column-facts.ts, on FilePriceUnit
before?: PriceUnit;
```

- [ ] **Step 1: `priceOfColumn(column, rows, past)`** — with a remembered unit other than `Dong`, a number in full is seen by `bareInFull`, else by `readNumber` as today. A line decided by the numbers under a header that says no unit carries `priceBefore`, both when it says `Dong` and when it says `Billion`. No remembered unit, or `Dong`: not one step differs from today.
- [ ] **Step 2: `pricedByColumn`** passes `priceUnit` of a `work-area` context, else the `priceBefore` it already carries: reading the same file twice gives the same context. Pin it with a case.
- [ ] **Step 3: `matchedWhole`** hands `priceBefore` on as `priceAs.before`.
- [ ] **Step 4: Check** — `node tools/typecheck_own.mjs` clean; `tests/nap-tep-boi-canh*.test.ts` green, untouched. Commit with Task 3: alone, this step makes a comma column forget the unit.

### Task 3: What a remembered unit puts in doubt

**independent:** false (after 2) · **serves:** E1, E1b, E1c, E1d, E2, E2b

**Files:** Create `src/modules/imports/price-past.ts`. Modify `cell-readers.ts` (`PriceDoubt`, `readDoubted`, `isFarPrice` moves here), `column-facts.ts` (`ColumnFacts`, `priceFacts`, `withFacts`), `cell-value.ts` (the far check). Modify `tests/gia-so-tran-dung-don-vi.test.ts` as Hỏi-4 allows.

**Interfaces — Produces:**

```ts
// cell-readers.ts, on PriceDoubt
bare?: "to-100m" | "to-500m" | "under-1b" | "in-full" | "all";
/** With to-500m: the asking prices count in billions, so the cell is asked without the word «per m²». */
inBillions?: true;
/** Beside an asking price in full: a small number counts in one of these units when that lands near the middle asking price. */
beside?: { middle: number | null; units: ("Billion" | "Million")[] };
// column-facts.ts, on ColumnFacts
/** The middle of the column before its small numbers were asked, and the middle asking price: far from both is asked. */
priceFarBoth?: readonly [number, number];
/** The remembered unit that makes cells of this column ask; absent when the asking prices count in billions. */
pricePast?: PriceUnit;
// price-past.ts
export const asksAllByHeader: (header: string) => boolean;
export function pastDoubt(input: {
  before: PriceUnit | undefined; byHeader: PriceDoubt | null; isBeside: boolean;
  inBillions: boolean; isAskingInBillions: boolean; middle: number | undefined;
}): PriceDoubt | null;
```

Order of the rules in `pastDoubt`, first match wins:

| When                                                         | Doubt                                                            |
| ------------------------------------------------------------ | ---------------------------------------------------------------- |
| the header itself is in doubt (any `byHeader` but `to-100m`) | `byHeader`, unchanged                                            |
| remembered `MillionPerSqm`                                   | `to-500m`, `inBillions` when the asking prices count in billions |
| remembered `Million` or `Billion`                            | `to-100m`                                                        |
| nothing remembered, or `Dong`                                | `byHeader`, unchanged                                            |

Added to the second and third rows, beside an asking price in full, unless `Billion` is remembered: `beside`, whose units are `Billion` when most of the column writes billions and `Million` when that is remembered.

- [ ] **Step 1: `readDoubted`** — `beside` first (near the middle in one of its units, else asked), then `to-500m`, then the rules of today. A number of seven digits or more is never «small».
- [ ] **Step 2: `withFacts`** works out the middle of the asking prices in full once for the file. A closing price whose header says the remembered unit itself, or asks every bare number, beside an asking price seen to be in full only by its commas, keeps the unit it had (`fileFor`, design «giữ cách đọc cũ»).
- [ ] **Step 3: `priceFacts`** — small numbers that are asked leave the middle price. With under 5 prices left, the others are held against the middle asking price, only in a column that had 5 before. `priceFarBoth` is pinned beside an asking price in full.
- [ ] **Step 4: Answers** — an answer with its own unit is read with no doubt; a bare one keeps the question (Review Focus 1). A case for each, and one for Review Focus 4.
- [ ] **Step 5: Green** — both files of Task 1, then every import test by name. Exactly the two signed cases of Hỏi-4 are red.
- [ ] **Step 6: Open those two** — groups named after this row (`phay-nghin AC-2`, `AC-3`, `AC-8`), each bound by remembered unit, plain header, range and direction of change. Recount both sums. The prototype gave 1.672 and 1.354 with 61 cells outside the old list (29 written to asked, 15 asked to written, 17 reason only): a different figure is explained cell by cell in the record before it is written down.
- [ ] **Step 7: Commit** — `feat(imports): read a price the same in every spelling when a unit is remembered`

### Task 4: The key travels, and every batch reads the same

**independent:** false (after 3; wave 2) · **serves:** E4

**Files:** Modify `src/modules/imports/imports-http.ts` (`ContextSchema`), `ontology/entities/ImportRun.yaml` (rule `price-unit-doubted-asks`), `wiki/entities/import-run.md`. Create `tests/db/cot-gia-hieu-phay-nghin.db.test.ts`.

- [ ] **Step 1: The test**, through the handlers of `/api/v1/imports` only: a first import in tỷ leaves the remembered unit in the database; then a file of `BATCH_ROWS + 1` rows with commas is opened, previewed and applied. Row 1 and the last row equal the preview (`a later batch read another price`); a cell nobody answered has no price; the closing price kept on the run equals the preview. The request with `priceBefore` is accepted (`the import refused its own context`). A run whose stored contexts have no `priceBefore` still takes its later batches (Review Focus 5).
- [ ] **Step 2: Schema** — `priceBefore` with the same four values as `priceUnit`, optional.
- [ ] **Step 3: Ontology and wiki** — the rule says a remembered unit asks up to 100 million, or up to 500 million by the square metre, in every spelling, and that a small closing price is held against the asking prices. `make gen`, then `make ontology`. The pull request names this change.
- [ ] **Step 4: Run on a granted slot.** Commit — `feat(imports): carry the remembered price unit through every batch`

- [ ] **Added 2026-12-25 for AC-10 (E4b):** in the same database test file, three real imports through `/api/v1/imports` of one project that remembers Tỷ, typed with dots: in full, in full, in thousands. After each, `company_work_areas` read as the table owner still says `Billion`, and the third is asked. A person's «Đồng» replaces it; undoing that import brings the earlier unit back. Red: store the guessed unit → `the remembered unit was replaced by a guess`.

### Task 5: The preview says why it asks, and the way out

**independent:** true after 3 (wave 2) · **serves:** E5, E6

**Files:** Modify `src/modules/imports/price-past.ts` (one pure function), `ui/copy.ts`, `ui/import-wizard.tsx`. Create `tests/cot-gia-hieu-phay-nghin-man.test.tsx`, `tests/e2e/cot-gia-hieu-phay-nghin.spec.ts`.

**Interfaces — Produces:**

```ts
// price-past.ts: the remembered unit when this cell is asked because of it, else null
export function askedByPast(
  facts: ColumnFacts | undefined,
  raw: string,
  cell: { mark: string; why: string },
): PriceUnit | null;
// copy.ts, exact words for «Tỷ đồng» and N cells
askedByPast: (n: number, unit: PriceUnit) => string;
// Máy đang nhớ giá theo «Tỷ đồng» từ một lần nạp trước, nên hỏi N ô giá. Nếu cột này là giá cả căn, ghi đủ số đồng, quay lại «Chọn tệp», mở Đơn vị giá và chọn lại «Đồng, viết đủ số».
```

`askedByPast` is a cell asked as `price-unread` or `price-per-sqm`, a bare number in full within the asked range, in a column with `pricePast`. So `75` is not counted, nor a cell asked for being far.

- [ ] **Step 1: The jsdom test** on the real `ImportWizard`, messages as pinned in E5. It follows the line word by word: back to the file step, choose the unit already shown, forward again; mapped columns and answers are still there. Cases for Review Focus 2 and 3.
- [ ] **Step 2: See it fail**, then draw the line after `MultipliedPrices`, `data-state="gia-nho"`, `text-sm`, counted over the whole file. No line at zero.
- [ ] **Step 3: Green**, with `tests/nhap-excel-man.test.tsx`, `tests/gia-so-tran-dung-don-vi-man.test.tsx` and the language test untouched.
- [ ] **Step 4: Pictures** on a granted slot at 1440 and 768: `chay.sh anh`, the sha into `evidence/e6-sha.txt`. Look at both before the round.
- [ ] **Step 5: Commit** — `feat(imports): the preview says why a remembered unit asks`

### Task 6: Red directions, records, trial

**independent:** false (last) · **serves:** E1–E6

**Files:** Create `_acceptance/cot-gia-hieu-phay-nghin/rang/pha-thu.sh`; one entry by `make log`.

- [ ] **Step 1: `pha-thu.sh`** — one red direction for each message `evals.yaml` pins, each in a copy, the copy green first. The breaks run side by side, at most four at a time.
- [ ] **Step 2: Independent review** of the whole branch by a fresh reviewer, and Soát's sweep once more on the finished code.
- [ ] **Step 3: Trial** on a granted slot at the exact tip: every eval, `make check`, `tests/e2e-db`, a table of every exit code. Then the grading round, when the supervisor gives the turn.

## Coverage check

AC-1 → 1, 2, 3 · AC-2 → 1, 3 · AC-3 → 1, 3 · AC-4 → 1, 3 · AC-5 → 1, 2, 3 · AC-6 → 5 · AC-7 → 4 · AC-8 → 1, 3 · AC-9 → 1, with `numberText` untouched. Review Focus 1–5 each have a case in the task named.
