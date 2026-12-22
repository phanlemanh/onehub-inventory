# The new Excel 365 error cells read as formula errors (NT-H): plan

> Runs task by task in lane P's main session (superpowers:executing-plans); every task leans on the one before it.

**Goal:** a cell with a new Excel error (`#SPILL!`, `#CALC!`…) or Google Sheets' `#ERROR!` is an empty, marked cell with a plain
explanation; it never becomes a question, a unit, a choice of a field, or part of a unit code.

**Architecture:** the new errors join the one list `FORMULA_ERRORS`, so every place that already asks `isFormulaError` follows. The two
places that do not ask it, composing a unit code and guessing a column, start to. For a file Excel 365 itself saved, the reader follows
the cell's `vm` mark to the real error's number and turns it into its name.

**Tech stack:** TypeScript, `fflate`, React 19, Vitest, Playwright, Postgres 17 for E3. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-22-nap-tep-loi-excel-moi-design.md`, with `_acceptance/nap-tep-loi-excel-moi/`
(`contract.md`, `evals.yaml`), approved 2026-12-22 with Hỏi-1 «có», T2.

**Starts when:** NT-I (#406) is in `main` and the supervisor says «được viết». Read for this plan: `main` at `aa56d4bd`, before NT-D.

## Task 0 — take NT-D and NT-I in, before any code (`independent: false`)

- [ ] Merge `origin/main`. Read what NT-D did to `cell-readers.ts` (24 lines), `compose.ts`, `mark.ts`, `guess.ts`, `table.ts`, and what
      NT-I did to `read-file.ts`. Correct the names below in this file.
- [ ] Stop and tell the supervisor when NT-D added a reader of cells that decides without `isFormulaError`, or changed what a formula
      error does: the contract then goes back to the owner.

## Global constraints

- Twelve new errors, in this order after today's seven: `#SPILL!` `#CALC!` `#FIELD!` `#BLOCKED!` `#CONNECT!` `#UNKNOWN!` `#BUSY!`
  `#PYTHON!` `#GETTING_DATA` `#EXTERNAL!` `#TIMEOUT!` `#ERROR!`. Matching stays exact, case and outer spaces aside.
- Meanings are copied from the design's table, word for word. Today's seven meanings and the shared last lines keep every letter.
- No old assertion changes. One old data line does: `length: 12` to `length: 24` in `tests/nap-tep-chon-tep-ro.test.ts`.
- E5 allows exactly four new files under `tests/`, named in the tasks. No new fixture file, no edit of `xlsx-sinh.ts`.
- Test data uses no real name, price, unit code or phone. Tests copy the errors and codes by hand, never from `FORMULA_ERRORS`.
- `/verify`, then the whole `make test`, before each code commit. Heavy runs wait for the machine's lock.

## Review focus

- A column with a header the machine does not know and nothing but errors: no field, no question (Task 1).
- An error in the tower column while the stack column has a value: the row is refused for the error, not «chưa có mã» (Task 1).
- Every one of the first eleven rows has an error in floor: the code is still composed from the rows after them (Task 1).
- A file with two sheets where only the second has `vm` cells: the second sheet's names are right (Task 2).
- A file with both `#ERROR!` and `#REF!`: one last sentence, the Google Sheets one (Task 3).

## Task 1 — one rule for every error, in composing and guessing too (serves E1 (1)–(3), (6)–(9), E5; `independent: false`)

**Files:** `src/modules/imports/cell-readers.ts`, `compose.ts`, `mark.ts`, `ui/file-words.ts` (the meanings: the record type demands them);
test `tests/nhap-tep-loi-excel-moi.test.ts` (new); one data line in `tests/nap-tep-chon-tep-ro.test.ts`.

**Produces:** the longer `FORMULA_ERRORS`; no new export. `composeUnitCode`, `composedRows`, `stackLike`, `guessColumn` keep their
signatures.

- [ ] Write E1's cases (1)–(3) and (6)–(10) as `evals.yaml` states them, plus the first three lines of «Review focus».
- [ ] Run `bash _acceptance/nap-tep-loi-excel-moi/rang/chay.sh E1`. Expected red: (1) `#SPILL!` in a .csv is text; (3) a code
      `S02-#REF!-05`; (7) `#SPILL!` is a choice.
- [ ] `cell-readers.ts`: the twelve errors. `file-words.ts`: their twelve meanings.
- [ ] `compose.ts`: `composeUnitCode` does not try a row with an error in any of the three columns; `composedRows` writes that error,
      as the file spells it, into the stack column, so `table.ts` marks the row as it marks an error in a unit code column; `stackLike`
      counts an error as empty. When two of the three cells hold errors, the first in the order tower, floor, stack is written.
- [ ] `mark.ts` `guessUnknown`: the cells and the unit codes it hands to `hintOf` and `guessColumn` have each error replaced by `""`.
      `guess.ts` itself does not change.
- [ ] Run E1 and `chay.sh E5`'s test list: green. Commit `feat(imports): read the new Excel and Google Sheets errors as formula errors`.

## Task 2 — the real error of a file Excel 365 saved (serves E1 (4), (5); `independent: false`)

**Files:** `src/modules/imports/read-file.ts`; test: the same file as Task 1.

**Produces, inside `read-file.ts`:**

```ts
/** MS-XLSX 2.3.6.1.3; a number not here keeps the text of the cell. */
const RICH_ERRORS: Record<number, string> = {
  4: "#NAME?",
  8: "#SPILL!",
  9: "#CONNECT!",
  10: "#BLOCKED!",
  11: "#UNKNOWN!",
  12: "#FIELD!",
  13: "#CALC!",
  14: "#BUSY!",
  17: "#BUSY!",
  19: "#TIMEOUT!",
};
function richErrors(bytes: Uint8Array): (vm: number) => string | null; // null on any gap; never throws
```

- [ ] Write cases (4) and (5) and the fourth line of «Review focus». The test builds its package itself: `xlsxOf`, unzipped, the
      error cells rewritten as `<c r="B2" t="e" vm="1"><v>#VALUE!</v></c>`, the three parts added, zipped.
- [ ] Run E1. Expected red: (4) reads `#VALUE!`.
- [ ] `richErrors`, in this order, each number checked against the list it points into:
      `vm` (from 1) → the `bk` at that place in `valueMetadata` of `xl/metadata.xml` → its `rc`, whose `t` (from 1) must name the type
      `XLRICHVALUE` → `v` (from 0) is the `bk` in that type's `futureMetadata` → `rvb i` (from 0) is the `rv` in
      `xl/richData/rdrichvalue.xml` → `s` (from 0) is the structure in `rdrichvaluestructure.xml`, which must be `_error` → the place of the
      key `errorType` is the place of its value in the `rv`.
- [ ] The error cells `partExtras` returns carry their `vm`; `readBook` opens the three parts once, and only when some cell has one.
- [ ] Run E1: green. Commit `feat(imports): show the error Excel shows, not the one it writes for older programs`.

## Task 3 — the notes on step one (serves E2, E4, E6; `independent: false`)

**Files:** `ui/file-words.ts`, `ui/read-from-file.tsx`; tests `tests/nhap-tep-loi-excel-moi-man.test.tsx` and
`tests/e2e/nhap-tep-loi-excel-moi.spec.ts` (new).

**Produces:** `FILE_WORDS.errorsWhy: (fromSheets?: boolean) => string`; with no argument, today's sentence.

- [ ] Load `reui`, `inventory-ui`, then `design:ux-copy` for the meanings (the owner's plug); a wording it would change goes to the
      supervisor, since the owner approved the table.
- [ ] Write E2's five cases and the last line of «Review focus». Run `chay.sh E2`. Before Task 1 case (1) is red on `main`; after it,
      the red left is case (3), the Google Sheets sentence.
- [ ] `errorsWhy(true)` ends with «Muốn có giá trị, bạn sửa trong Google Sheets, tải về rồi chọn lại tệp.»; `read-from-file.tsx` passes
      whether `#ERROR!` is among the errors found.
- [ ] The browser file runs only with `NAP_TEP_ANH=1`: E4's two pictures and axe on each. With the lock: `chay.sh anh`, look at both.
- [ ] Run E2 and E6: green. Commit `feat(imports): send a Google Sheets error back to Google Sheets`.

## Task 4 — the database, the notes and the pull request (serves E3, E5; `independent: false`)

**Files:** `tests/db/nhap-tep-loi-excel-moi.db.test.ts` (new); `wiki/entities/import-run.md`; one file in `wiki/log/` by `make log`.

- [ ] Write E3's four cases on lane P's Postgres (`DB_LANE=p DB_PORT=5595`). Check once that case (1) is red with Task 1's change to
      `cell-readers.ts` taken out, then put it back.
- [ ] Run E3 and E5; update the wiki page and the log; `/verify`, `make check`.
- [ ] Push, wait for CI, set the contract to `implemented`, run `make check` again.

## As built (differs from the tasks above)

- `richErrors` and its table live in a file of their own, `src/modules/imports/rich-errors.ts`: they were written before the rest.
- `guess.ts` does change: `GuessContext.hasErrors`. With its errors given as empty, a column of errors alone read as empty and a running
  number with one error read as a running number; both drop the column, and a dropped column keeps nothing, so the errors were lost
  (two old tests went red on it).
- `table.ts` `keptCellsOf` changes: in a row refused for an error in the tower or floor, the stack cell holds its own text and is kept
  as `row-not-created`, so one error in the file is one error in the count.
- `store.ts` changes: beside a unit code column of its own, an error in the tower column was written as the tower of the new
  waiting unit. It reads the cell through `wordsAt` now. Found by going through every read of a cell in the module; the other
  reads ask `isFormulaError` or never reach a cell with an error. `file-context.ts`, `group-rows.ts` and `shape.ts` are row
  NT-D's own fix.

## When main is merged in

- `tools/e2e_templates/e2e-templates.test.ts` (row CM-6b, not in main on 22/12) holds the line of every wait on an animation
  written by hand, in its table `HAND_WAITS`. Once that row is in main, bring the table up to date in the same merge: this row adds the
  wait of `tests/e2e/nhap-tep-loi-excel-moi.spec.ts`; those of `nhap-excel.spec.ts` and `nap-tep-trang-dau.spec.ts` come with row NT-I.

## Where each criterion lands

| Criterion | Tasks | Evals      |
| --------- | ----- | ---------- |
| AC-1      | 1, 4  | E1, E2, E3 |
| AC-2      | 1, 4  | E1, E3     |
| AC-3      | 2     | E1, E3     |
| AC-4      | 1, 3  | E1, E2, E4 |
| AC-5      | 1, 4  | E1, E3, E5 |
