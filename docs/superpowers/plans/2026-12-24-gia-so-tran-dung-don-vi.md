# Nạp tệp: giá số trần đọc đúng đơn vị — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An imported price column that says a unit other than đồng is read right or asked, never written wrong in silence, and the preview shows the price each bare number was read as.

**Architecture:** The column decides once, on the whole file, what its bare numbers may not be (`PriceDoubt`, pinned in `ColumnFacts`). One function, `readPriceUnder`, reads a price cell; the middle price of the column and every cell go through it. The preview draws two short lines from the same cell the write uses; nothing is computed again on the screen.

**Tech Stack:** TypeScript, React 19, Vitest (unit, jsdom, `vitest.db.config.ts`), lane Postgres, Playwright for the frames.

**Spec:** `_acceptance/gia-so-tran-dung-don-vi/design.md` (laws 0–6), `contract.md` and `evals.yaml` beside it (approved 2026-12-24, Hỏi-1, Hỏi-2, Hỏi-3 as advised).

## Global Constraints

- Product code starts only after PR #419 is in main, and #417 too if that row goes on (#407 is in). Tests and this plan may come first. Before Task 1 Step 3: merge main, write the merge base commit to `_acceptance/gia-so-tran-dung-don-vi/rang/goc.txt`, draw the baseline again (Task 5 Step 1). A cell that differs from `evidence/ma-tran-main-truoc.txt` and changes the meaning of a criterion goes back to the owner.
- Files of this row: `src/modules/imports/{cell-readers,column-facts,cell-value}.ts`, `src/modules/imports/ui/{import-wizard.tsx,copy.ts}`, the five test files and fixtures of the design. Anything else: ask the supervisor first. `edit-rules.ts`, `table.ts`, `file-context.ts` do not change.
- Limits in đồng: bare numbers asked from 1.000.000 to 100.000.000, both ends in; per m² with its own unit asked up to 500.000.000, end in; ×1.000 only into 1–100 tỷ, both ends in.
- No signed test of the import changes a line (AC-7). A red one is a bug of this row.
- `readPriceHeader` gives the same answer as today for every header but two families: «ĐVT»/«đơn vị» right before a unit, and a tax that is the amount itself.
- No label word in `src/`, comments included; `label("PriceUnit")` and `label("PriceUnitDong")` in the copy. No new reason in `ASKED_REASONS`, no new label, right, table or migration.
- Every test command names its files, with `--maxWorkers=1`; whole suites, database and browser run only on a granted slot.

## Review Focus

1. A person ANSWERS with a bare number («4.650.000» typed for «thoả thuận» in «Giá (triệu)», or for «650.000» in «Giá (nghìn đồng)»): never multiplied or taken as đồng in silence; the question stays. Task 2.
2. «Giá (k gồm VAT)»: here «k» means «không», not a thousand: asked, not multiplied. Task 1.
3. A price column whose header has only known words but no price word («Chào», «Chốt»): not a strange header, reads as today. Task 1.
4. A row left out or a unit repeated on two rows: a left-out row is not counted in the sum line. Task 4.
5. A price typed as «4.650.000 đ»: it writes its own unit, so it stays 4,65 triệu in every column but one per m², and has no «đọc là» line. Tasks 2 and 4.

---

### Task 1: What a price header says of its bare numbers

**independent:** false (2–5 use it) · **serves:** E1, E1b, E1c, E1d, E1e

**Files:** Modify `src/modules/imports/cell-readers.ts` (types only), `src/modules/imports/column-facts.ts`. Test `tests/gia-so-tran-dung-don-vi.test.ts`.

**Interfaces — Produces:**

- `cell-readers.ts`:

```ts
/** What the bare numbers of a price column may not be. */
export interface PriceDoubt {
  /** Which bare numbers are asked: 1 to 100 million đồng · any under a billion · any at all. */
  bare?: "to-100m" | "under-1b" | "all";
  /** A price per square metre: a cell with its own unit is asked too, up to 500 million đồng. */
  perSqm?: true;
  /** The column counts in thousands: a bare number of 1 to 100 million is multiplied by 1,000. */
  thousand?: true;
}
/** Digits and separators alone, in any spelling readPrice takes. */
export function isBareNumber(raw: string): boolean;
```

- `column-facts.ts`: `export function priceDoubtOf(header: string, column: { hasFullPrice: boolean; readsOtherUnit: boolean; person?: PriceUnit }): PriceDoubt | null` — `hasFullPrice`: some bare number of the column is over 100 million; `readsOtherUnit`: the column is read in tỷ or triệu now, whoever said so.

- [ ] **Step 1: Failing tests** — the matrix file, answers by hand, through the real road `matchColumns → aboutOf → markTable`. Notation: `hỏi` (price-unread) · `m²` (price-per-sqm) · `xa` (price-far) · `4.65ty` · `×4.65ty` (multiplied). The describes and the messages evals.yaml pins are in the file; it is the spec of this task.
- [ ] **Step 2: See them fail** — `npx vitest run tests/gia-so-tran-dung-don-vi.test.ts --coverage.enabled=false --maxWorkers=1`: red with the pinned messages, not with a type or import error.
- [ ] **Step 3: Implement `priceDoubtOf`**, first match wins (laws 0–5 of the design):

| When                                                                                      | Doubt                                                     |
| ----------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| person `Dong`                                                                             | `{ perSqm }` on a per m² header, else null                |
| person `MillionPerSqm`                                                                    | `{ bare: "all", perSqm }`                                 |
| person `Billion`, `Million`                                                               | as «another unit» below, plus `perSqm` on a per m² header |
| header per m² (a word the `MillionPerSqm` unit matches, `mét vuông`, `đơn giá`)           | `{ bare: "all", perSqm }`                                 |
| header names a tax or a fee as the amount                                                 | `{ bare: "all" }`                                         |
| header counts in thousands, no rent word, no strange word, no other unit, `!hasFullPrice` | `{ bare: "under-1b", thousand }`                          |
| header counts in thousands otherwise                                                      | `{ bare: "under-1b" }`                                    |
| header with a rent word, no strange word                                                  | null                                                      |
| `readsOtherUnit`, or header in tỷ or triệu, or a strange word or another currency         | `{ bare: "to-100m" }`                                     |
| else                                                                                      | null                                                      |

- Split `readPriceHeader` into a private `headerWords(header): { isStrange: boolean; saysPrice: boolean; unit: PriceUnit | null }` and today's `{ sure, unit }` built from it; `isStrange` is an unknown word, `OTHER_MONEY`, `RATE`, a tax without its in-or-out word, or two units.
- «ĐVT», «đơn vị», «đơn vị tính» (marked or not) go only right before tỷ, triệu, nghìn, đồng or a spelling of them.
- Tax as the amount: `thuế`, `phí` or `phi` right after `giá` or `tiền`, and either no in-or-out word, or another tax after that word. «GIA THUE» without marks is a rent (today's price stays).
- Thousand: `nghìn`, `ngàn`, `1000`, `1.000đ`, and `k` only as the last word or before a spelling of đồng.
- Rent words: the list of the design, removed before looking for a strange word.
- [ ] **Step 4: Type check** — `node tools/typecheck_own.mjs`; `tests/nap-tep-boi-canh-gia.test.ts` green, untouched. The matrix stays red until Task 2.

### Task 2: One reader for the cell and for the middle price

**independent:** false (after 1) · **serves:** E1, E1b–E1f

**Files:** Modify `src/modules/imports/cell-readers.ts`, `column-facts.ts` (`priceFacts`, `withFacts`, `ColumnFacts`), `cell-value.ts` (`markWhole`, the price branch of `readValue`). Test: the same file.

**Interfaces — Produces:**

```ts
export interface PriceReading {
  inBillions: boolean;
  said?: PriceUnit | undefined;
  guessed?: boolean | undefined;
  doubt?: PriceDoubt | undefined;
}
export type PriceCell =
  | { value: number; why: "price-read" | "price-billion" | "price-million" | "price-thousand" }
  | { value: null; why: "price-unread" | "price-per-sqm" };
export function readPriceUnder(raw: string, reading: PriceReading): PriceCell;
// column-facts.ts
export interface ColumnFacts {
  /* … */ priceDoubt?: PriceDoubt;
}
```

- [ ] **Step 1: Implement `readPriceUnder`** — doubt first (thousand, then asked), then `readPriceIn` or `readPriceCell` as today. The bare number asked under `perSqm` + `all` says `price-per-sqm`; every other asked bare number says `price-unread`.
- [ ] **Step 2: `priceFacts`** reads the column with it for the median. `priceDoubt` is pinned only when it changes how a cell, or an answer already typed for the column, is read; `withFacts` hands the answers in as it does for `readOn`. An answer never decides `thousand`, `hasFullPrice` or the median.
- [ ] **Step 3: Answers** (`markWhole`) — an answer with its own unit is read with no doubt at all (law 6); a bare answer is read with the doubt less `thousand`, so it is never multiplied.
- [ ] **Step 4: See the matrix pass**, then `tests/nap-tep-boi-canh-gia.test.ts tests/nhap-tep-gia-tri.test.ts tests/nhap-excel-gia-tri.test.ts` green, untouched. Type check clean.
- [ ] **Step 5: Commit** — `feat(imports): read a bare price by the unit its column says, or ask`

### Task 3: Every batch reads what the preview read

**independent:** true after 2 · **serves:** E4

**Files:** Test `tests/db/gia-so-tran-dung-don-vi.db.test.ts`; fixtures are built in the test, no file of a real company.

- [ ] **Step 1: The test** — through the handlers of `/api/v1/imports`, columns «Giá (nghìn đồng)» → asking price and «Giá chốt (triệu)» → closing price:
  - file A, 201 rows, all bare numbers up to 100 million: row 1 and row 201 written as 4650000000 (`price differs from preview in batch <n>`);
  - file B, 201 rows, row 201 holds `4.650.000.000`: every row of batch 1 under a billion has no price;
  - file C, 200 rows, one batch (`price differs from preview in a one-batch file`);
  - the closing price kept on the run (`import_runs.kept`) follows its own header.
- [ ] **Step 2: Run on a granted slot**, never on the Studio without one. No product change is expected: the facts are already pinned when the import opens. If one is needed in `store.ts`, stop and ask.
- [ ] **Step 3: Commit** — `test(imports): prices written equal the preview in every batch`

### Task 4: The preview says the price it read

**independent:** true after 2 · **serves:** E5, E5b, E6

**Files:** Modify `src/modules/imports/column-facts.ts` (one pure function), `ui/import-wizard.tsx`, `ui/copy.ts`. Tests `tests/gia-so-tran-dung-don-vi-man.test.tsx`, `tests/e2e/gia-so-tran-dung-don-vi.spec.ts`.

**Interfaces — Produces:**

- `column-facts.ts`: `export function priceShown(target: Target | null, raw: string, cell: { mark: string; value: unknown; why: string }): { value: number; isMultiplied: boolean } | null` — a price column, `isBareNumber(raw)`, a number written, not asked; multiplied when `why` is `price-thousand`.
- `copy.ts`, exact words:

```ts
priceRead: (v: number) => `đọc là ${formatMoneyPrecise(v)}`,
priceMultiplied: (v: number) => `nhân 1.000: ${formatMoneyPrecise(v)}`,
/** One price when the lowest and the highest are the same. */
multipliedSum: (n: number, low: number, high: number) => …
// Máy đã nhân 1.000 cho 57 ô giá, từ 4,1 tỷ tới 4,157 tỷ. Sai thì quay lại «Chọn tệp», đổi Đơn vị giá thành «Đồng, viết đủ số».
// Máy đã nhân 1.000 cho 1 ô giá, 4,65 tỷ. Sai thì …
```

- [ ] **Step 1: The jsdom test** on the real `ImportWizard`, answers from the real reader, messages as pinned in E5 and E5b.
- [ ] **Step 2: See it fail.**
- [ ] **Step 3: Implement** — under the raw text, `<span data-gia-doc className="block truncate text-xs text-muted-foreground">`; a multiplied one `data-gia-doc="nhan"` with `text-foreground font-medium`. The sum line stands after `AskedReasons`, `data-state="gia-nhan"`, its cells counted over `marked.cells`, the whole file.
- [ ] **Step 4: Pass**; `tests/nhap-excel-man.test.tsx tests/nhap-tep-gia-tri-man.test.tsx` green, untouched; the language test of the labels.
- [ ] **Step 5: Frames** on a granted slot (`chay.sh anh`), 1440 and 768, read as a picture, then `design:ux-copy` on the three sentences (`decision:plug-content`).
- [ ] **Step 6: Commit** — `feat(imports): the preview shows the price a bare number was read as`

### Task 5: Measures, red directions, records

**independent:** false (last) · **serves:** E1–E6

**Files:** Create `_acceptance/gia-so-tran-dung-don-vi/rang/{chay.sh,pha-thu.sh,goc.txt,anh.pw.ts,anh.config.ts}`, `tests/fixtures/nhap-excel/gia-so-tran/truoc.json`; one entry by `make log`; `wiki/entities/import-run.md` only with the supervisor's word.

- [ ] **Step 1: Baseline** — `GHI_ANH_CHUP=1` makes the matrix test write `truoc.json` on the merge base commit, once; without it the test only reads. The test demands every cell outside the list of changed cells to be the same (`cell changed outside the promise`) and prints the count of changes per criterion.
- [ ] **Step 2: `chay.sh`** — one branch per eval, `need` and `passed` as in `nap-tep-co-khong-doc-dung-nghia`; `E2` also runs the signed import tests by name and `git diff` against `goc.txt` with no line removed or changed in them.
- [ ] **Step 3: `pha-thu.sh`** — one red direction per message of evals.yaml, each on a copy, the copy green first.
- [ ] **Step 4: Trial** on a granted slot at the exact tip: every eval, `make check`; then the grading round.

## Coverage check

AC-1 → 1, 2 · AC-2 → 1, 2 · AC-3 → 1, 2 · AC-4 → 1 · AC-5 → 1 · AC-6 → 2, 4 · AC-7 → 2, 5 · AC-8 → 3 · AC-9 → 4 · AC-10 → 4. Review Focus 1–5 each have a case in the task named.
