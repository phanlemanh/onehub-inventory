# A too long first sheet no longer blocks the file (NT-I): plan

> Runs task by task in lane P's main session (superpowers:executing-plans); every task leans on the one before it.

**Goal:** a .xlsx whose first sheet is far too long still opens on the sheet that fits; the long sheet is listed with its name, its row
count and the reason; a file with no sheet that fits is refused in one sentence that names each long sheet and the limit.

**Architecture:** the early count of row 11b counts every sheet instead of stopping at the first. A sheet past 50,000 rows is swapped for
an empty part before the full reader runs and stays in the book as a marked, empty sheet. `shape.ts` treats the mark like today's
`overLimit`; the screen turns both into the same label, reason and refusal.

**Tech stack:** TypeScript, `fflate`, `read-excel-file/universal`, React 19, Vitest, Playwright. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-22-nap-tep-trang-dau-qua-dai-design.md`, with `_acceptance/nap-tep-trang-dau-qua-dai/`
(`contract.md`, `evals.yaml`), approved 2026-12-22, T2.

**Starts when:** NT-D is in `main` and the supervisor says «được viết». Read for this plan: `main` at `aa56d4bd`, before NT-D.

## Task 0 — take NT-D in, before any code (serves all; `independent: false`)

- [ ] Merge `origin/main`. Read NT-D's diff of `read-file.ts`, `shape.ts`, `ui/copy.ts`, `ui/import-wizard.tsx` and find where
      `readBook`, `readShape`, `defaultShape`, `sameHeaderOf`, `onFile` and `applyShape` now live. Correct the names below in this file.
- [ ] Stop and tell the supervisor when NT-D changed the rule that picks the sheet, the «quá nhiều dòng» sentence, or one of the twelve
      assertions: the contract then goes back to the owner.

## Global constraints

- 5,000 rows a sheet (`ROW_LIMIT`), 50,000 for the early stop (`EARLY_ROW_LIMIT`), 10 MB a file: none changes.
- Six sentences are fixed by the design's table «Nguyên văn»; numbers are written the Vietnamese way («5.000»). They live in `ui/copy.ts`.
- `countValueRows` keeps its name, signature and result. A file whose sheets all fit reads as before.
- Exactly twelve old assertions change (contract, «Bài cũ phải đổi»), with their test data untouched. Any thirteenth: stop, ask.
- Nothing in `src/components/ui` or `src/components/reui` is edited. Fixtures use no real name, price, unit code or phone.
- `/verify`, then the whole `make test`, before each code commit. Heavy runs wait for the machine's lock.

## Review focus

- A sheet that fits but whose part is damaged, beside a long sheet: «broken» as today, never «too many rows» (Task 1).
- A workbook whose parts are stored without compression: same result as the compressed one (Task 1).
- A sheet with a broken header (`#REF!`) whose twin is past 50,000 rows: no name is borrowed, the column shows «Cột N» (Task 1).
- The reader has two long sheets and changes the header row so the open sheet passes 5,000: the refusal names only the open sheet, the
  reason names only the other two (Task 2).
- After «Gộp 2 trang», the reason for the long sheet stays (Task 2).

## Task 1 — the reader and the sheet rules (serves E1, E5; `independent: false`)

**Files:** `src/modules/imports/read-file.ts`, `src/modules/imports/shape.ts`; test `tests/nap-tep-trang-dau.test.ts` (new); fixture
`tests/fixtures/nhap-excel/xlsx-sinh.ts` (one new builder, nothing existing edited); assertions 1–8 in
`tests/nhap-tep-qua-nhieu-dong.test.ts` and `tests/nhap-tep-hinh-dang.test.ts`.

**Produces:**

```ts
// read-file.ts
export type LongSheet = { name: string; rows: number; exact: boolean }; // rows under the header; exact false = «hơn 50.000»
export function countSheets(
  bytes: Uint8Array,
  stopAbove: number,
): { name: string; path: string; rows: number; over: boolean }[] | null; // workbook order; null = cannot tell
// the refusals of ReadBook and ReadTable gain `long?: LongSheet[]`, set only with "too-many-rows" and never for a .csv

// shape.ts
// BookSheet gains `tooLong?: true` (rows: [], merges: [])
// SheetInfo gains `exact: boolean`; a tooLong sheet gives headerRow -1, rowCount 50_000, exact false, overLimit true
export function longSheets(info: readonly SheetInfo[]): LongSheet[]; // named sheets over the limit, in order

// xlsx-sinh.ts
export function xlsxShared(
  sheets: readonly { name: string; rows: readonly (readonly string[])[] }[],
): Uint8Array;
```

- [ ] Write E1's ten cases as they stand in `evals.yaml`, the matrix first, plus the first three lines of «Review focus». Case (3)
      compares with the same workbook built without the long sheet. Case (7) wraps `read-excel-file/universal` with a spy.
- [ ] Run `bash _acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh E1`. Expected red: case (1) with 50.001 and 200.000 rows first, on
      `problem: "too-many-rows"`; case (6), the long sheet is in the merge list.
- [ ] `countSheets`: today's loop, stopping when every sheet is done or over. `countValueRows` becomes: the first counted sheet that is
      over or has a row.
- [ ] `readBook`: when a sheet is over and no other has a row with a value, refuse at once with `long`. Otherwise unzip every part but
      the long ones, put `<worksheet><sheetData/></worksheet>` in their place, zip at level 0, and give that to the full reader and to
      `sheetsOf`. Mark those sheets `tooLong`. No sheet over: the original bytes, as today.
- [ ] `sameHeaderOf` leaves out every sheet over the limit.
- [ ] `readTable`: when the chosen sheet has only a header and the book has long sheets, answer `too-many-rows` with `long`, not
      `header-only`. `readShape`, called on a shape past the limit, gives `long` with the chosen sheet and its exact count.
- [ ] Change assertions 1–8 as the contract's table says. Run E1 and the two old files: green. Commit
      `feat(imports): count every sheet and keep a too long one out of the reader`.

## Task 2 — the first step says which sheet and why (serves E2, E4, E6; `independent: false`)

**Files:** `src/modules/imports/ui/copy.ts`, `ui/read-from-file.tsx`, `ui/import-wizard.tsx`; test `tests/nap-tep-trang-dau-man.test.tsx`
(new); assertions 9–11 in `tests/nhap-tep-hinh-dang-man.test.tsx`.

**Consumes:** `LongSheet`, `longSheets`, `SheetInfo.exact`. **Produces, in `copy.ts`:**

```ts
IMPORT_COPY.sheetOver: (name: string) => string;              // «Lưu trữ · hơn 50.000 dòng»; sheetOverWhy is removed
IMPORT_COPY.longWhy: (names: readonly string[]) => string;    // the reason, table rows 1–3
IMPORT_COPY.longRefused: (sheets: readonly LongSheet[]) => string; // the refusal, table rows 4–6
export function problemWords(r: { problem: ReadProblem; long?: LongSheet[] }): string; // longRefused when `long` has a sheet
```

- [ ] Load the skills `reui` and `inventory-ui`, then `design:ux-copy` for the six sentences (the owner's plug).
- [ ] Write E2's cases, sentences copied by hand from the design, plus the last two lines of «Review focus». Run
      `… chay.sh E2`. Expected red: case (1) on «Tệp có hơn 5.000 dòng», case (3) because the reason is only in `title`.
- [ ] `read-from-file.tsx`: an exact long sheet uses `sheetButton`, an inexact one `sheetOver`. Under the sheet list, before the merge
      offer, one `<p id="trang-qua-dai-ly-do" data-state="trang-qua-tran" className="text-sm text-muted-foreground">` with `longWhy`,
      only when a sheet other than the open one is too long. Each of those buttons takes `aria-describedby` to it; `title` goes. The
      `select` form of the list shows the same line.
- [ ] `import-wizard.tsx`: `onFile` and `applyShape` both take their sentence from `problemWords`; «header-only» keeps its own.
- [ ] Change assertions 9–11. Run E2, the old screen file, and `node …/design-floor-khuon` through E6: green. Commit
      `feat(imports): name the too long sheet, its rows and the limit on step one`.

## Task 3 — the real browser and the pictures (serves E3, E4; `independent: false`)

**Files:** test `tests/e2e/nap-tep-trang-dau.spec.ts` (new); assertion 12 in `tests/e2e-db/nhap-excel.spec.ts`.

- [ ] Write E3's five checks at 1024 and 1440 on `/proto/nap-tep-chon-tep-ro`, and one test named «pictures for E4» that runs only with
      `NAP_TEP_ANH=1` and saves E4's two files. Both large workbooks are built once per worker (`xlsxOf` with `manyNumbers`,
      `xlsxShared`), outside the timed part.
- [ ] Change assertion 12: the .xlsx pass expects the refusal sentence, the .csv pass keeps its own.
- [ ] With the lock: `… chay.sh E3`, then `… chay.sh anh`; look at both pictures. Commit
      `test(imports): a near 10 MB workbook with a long first sheet in the real browser`.

## Task 4 — the comparison, the notes and the pull request (serves E5; `independent: false`)

**Files:** `_acceptance/nap-tep-trang-dau-qua-dai/rang/doi-chieu.mjs`, `rang/doi-khang-dinh.md`, `rang/ci-e2e-db.json`;
`wiki/entities/import-run.md`; one new file in `wiki/log/` by `make log`.

- [ ] `doi-khang-dinh.md`: a table of test file, test name, old line, new line, twelve entries.
- [ ] `doi-chieu.mjs`: diff the old test files and `nhap-excel.spec.ts` against the merge base; every removed or edited line outside the
      table is red and printed; read `ci-e2e-db.json` as E5 says. `--tu-kiem` runs the three red directions of E5 on temporary copies.
- [ ] Run E5 and the self-check; update the wiki page and the log; `/verify`, `make check`.
- [ ] Push, wait for CI, write `ci-e2e-db.json` from the green database run, set the contract to `implemented`, run `make check` again.

## When main is merged in

- `tools/e2e_templates/e2e-templates.test.ts` (row CM-6b, in main since 548172936) holds the line of every wait on an animation written by hand. This row adds two lines above three of them in `tests/e2e-db/nhap-excel.spec.ts`: in `HAND_WAITS` 1065, 1259 and 1386 become 1067, 1261 and 1388, nothing else. That file is outside the files the contract names, so the supervisor of the batch allowed exactly these three (G-1912-381, 22/12), not the owner, who may refuse it: one line on the evidence card says so. The browser test of this row waits with `dungYen` and needs no row.

## Where each criterion lands

| Criterion | Tasks | Evals          |
| --------- | ----- | -------------- |
| AC-1      | 1     | E1             |
| AC-2      | 1, 2  | E1, E2, E3, E4 |
| AC-3      | 1, 2  | E1, E2, E3     |
| AC-4      | 1, 3  | E1, E3         |
| AC-5      | 1–4   | E5             |
