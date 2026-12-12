# Nạp tệp ghép cột theo chuẩn (NT-B) — kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the column step that asks by standard field — header borrowing, unit code composed from three columns,
the server's owner-column refusal — and prove the nine approved criteria with an answer-keyed test-file set.

**Architecture:** One pure function decides each column (`matchColumns` in `src/modules/imports/mark.ts`, value rules in
`guess.ts`); the screen and the server both call it, the server re-runs it on Apply. Header borrowing happens when the
book is read (`shape.ts`), so the server receives the borrowed header as data. Code composition is a pure step of
`markTable`. No migration, no AI.

**Tech Stack:** TypeScript, Next.js 16, React 19, Vitest (jsdom + Postgres lane `p`, port 5573), Playwright (`e2e-db`).

**Spec:** `docs/superpowers/specs/2026-12-11-nap-tep-ghep-cot-theo-chuan-design.md`; contract
`_acceptance/nap-tep-ghep-cot-theo-chuan/contract.md` (approved 2026-12-11, 9 AC); evals `…/evals.yaml`.

**Already built (commit ced11f0b and the merge b082c1a9):** value guessing (`guess.ts`), header hints, owner and
sequence bundle, new-field targets with the 20-field overflow, partial template match (`templateFor`), the clickable
column step (`ui/column-mapping.tsx`), the 19-column fixture `tests/fixtures/nhap-excel/ghep-cot/dang-that.xlsx`.

## Global Constraints

- Thresholds signed at the scope gate: ≥ 95% columns right over the set · 0 columns the machine decides wrong without a
  question · real-shape file first time ≤ 4 questions · same file again 0 questions · file with two renamed and one new
  column ≤ 3 questions.
- ADR-0018: at most 20 custom fields per company counting those in use; a single-choice field at most 30 options; no
  formulas. Overflow columns keep their text in every cell, reason `field-overflow`, screen says «N cột vượt trần 20
  trường riêng — giữ chữ gốc».
- Owner columns follow row 11's recogniser unchanged (name contains «chủ nhà», «SĐT», «điện thoại»…, so «Xác nhận chủ
  nhà» is bundled — Hỏi-4 kept). «Ngân hàng» is an ordinary unknown column → custom field.
- Khu and Dãy columns (code parts) → single-choice custom field, marked temporary until NT-G (Hỏi-2).
- HD4 (row marks: fill colour, strikethrough, hidden rows) is out of this row (owner at the scope gate, 11/12).
- No real personal data: `[Tên]`, `0900 000 0xx`. No AI. Every query through `withCompany`; `/api/v1` the only write.
- Screen words live in `src/modules/imports/ui/copy.ts` (`MAPPING_COPY`); concept labels via `label()`.
- Full `make test` before every commit that touches `src` or `tests`; heavy runs (`e2e-db`, DB suite) only inside a
  machine turn (`xin s4`).
- Every new measure ships with its red side on the same fixture and a pinned message (MEASURE-BIRTH-CLAUSE).

- «Before the change» means the merge base `1c411a0d`, read from a copy OUTSIDE the repository: `git archive 1c411a0d |
tar -x -C "$TRUOC"` with `TRUOC=/private/tmp/claude-501/s/043741977381/scratchpad/truoc-sua`, `node_modules`
  symlinked from the worktree, the new test and fixture files copied in, the test run there. No `git worktree` (the
  batch's worktree hook). Every red-before log goes to `_acceptance/nap-tep-ghep-cot-theo-chuan/evidence/`.
- Tasks run in order 1 → 10. None runs in parallel: Tasks 3, 4 and 5 share `ui/column-mapping.tsx`, `ui/copy.ts`,
  `mark.ts` and `tests/nhap-tep-ghep-cot.test.ts`.

## Review Focus

1. Composed unit code: the tried rows are the first ten data rows (all rows when fewer), as the design says. A joiner
   and form are accepted only when exactly one of the eight catalog forms reads back the same three parts on every tried
   row; a mixed joiner, a row that fails, or two forms that both read → the «Mã căn» row asks, never a half-composed code.
   Test in Task 4 (`src/modules/imports/compose.test.ts`).
2. The other sheet's name at the borrowed position is itself broken, or equals a header already in the chosen sheet →
   no borrow (no two columns on one field by borrowing). Test in Task 3 (`src/modules/imports/shape.test.ts`).
3. A new field whose name folds to an existing custom field's name of the SAME company (case, accents) → reuses that
   field and counts once toward the 20; another company's field of that name is never seen. Test in Task 8.
4. A person's choice that sends an owner column to a standard field or to a custom field → the server refuses (422
   `owner-column`), nothing written; with the guard removed the same case goes red. Test in Task 5 and Task 8.
5. A column whose header the template knows but whose values now read as another kind → the template wins, no question
   (AC-6); cells that do not parse are kept with a reason. Test in Task 2, in `src/modules/imports/mark.test.ts` (not in
   the E1 matrix, which holds exactly 20 cases).

---

### Task 1: Test-file set and answer key

serves E3, E6, E8 (and feeds E2, E7) · depends on: nothing

**Files:**

- Modify: `tests/fixtures/nhap-excel/tao.mjs` (new section `ghep-cot/`)
- Create: `tests/fixtures/nhap-excel/ghep-cot/{dang-that-lan-hai,doi-ten-hai-cot,toa-tang-can,vuot-tran,ten-chuan-sach}.xlsx`
- Create: `tests/fixtures/nhap-excel/ghep-cot/dap-an.json`

**Interfaces:**

- Produces: `dap-an.json` = `{ "<file>": { "columns": { "<index>": "<target key>" }, "allowedQuestions": [<index>],
"maxQuestions": n, "template": "<file whose template is learned first>" | null, "yellowRows": n, "folded": {
"missing": n, "custom": n, "owner": n, "sequence": n } } }`; target key is the standard target (`"Listing.listPrice"`),
  `"new:<kind>"`, `"skip"`, `"owner"` or `"sequence"`. `yellowRows` and `folded` are what E8 compares the pictures with.

- [ ] Step 1: Extend `tao.mjs` so it writes the five new files with `[Tên]` / `0900 000 0xx` data: second run of the real
      shape; the real shape with two headers renamed and one column added; tower · floor · stack in three columns (codes read
      by form `gach`, e.g. `A01` · `12` · `05`); 24 unknown columns (overflow); clean standard headers (control).
- [ ] Step 2: Run `node tests/fixtures/nhap-excel/tao.mjs` → prints the file count; `git status` shows changes only under
      `ghep-cot/` (any other fixture rewritten byte-differently is restored).
- [ ] Step 3: Write `dap-an.json` by hand from the spec, not from the machine's output.
- [ ] Step 4: Commit `test(imports): answer-keyed test-file set for the column step (NT-B)`.

### Task 2: Value-rule matrix and template reuse (E1; AC-2, AC-6)

serves E1 · depends on: Task 1

The value rules and the partial template match already exist (ced11f0b). These steps prove them, red before and green
now, so AC-2 and AC-6 rest on a measure, not on «already built».

**Files:**

- Create: `tests/nhap-tep-ghep-cot.test.ts`
- Modify: `src/modules/imports/mark.test.ts` (Review Focus 5)
- Create: `_acceptance/nap-tep-ghep-cot-theo-chuan/evidence/do-truoc-khi-sua.txt`

**Interfaces:**

- Consumes: `matchColumns(headers, layer, choices, rows)`, `guessColumn`, `isBrokenHeader`, `templateFor`.

- [ ] Step 1: Write the 20-case matrix exactly as E1 lists — cases 1–16, 18, 19, 22, 23 — as one `const MATRIX` and one
      `test.each`, plus `expect(MATRIX).toHaveLength(20)`. Cases (11) and (13) are `test.todo` until Tasks 3 and 4.
- [ ] Step 2: Review Focus 5 in `mark.test.ts`: a template that names column «Phí» keeps it when its values read as
      dates; the cells that do not parse are kept with a reason.
- [ ] Step 3: Red before: run the matrix in `$TRUOC` → cases (1), (2), (14), (15) fail with `header-only match`,
      `broken header kept`, `template not partial`, `owner column asked`; append the output to `evidence/do-truoc-khi-sua.txt`.
- [ ] Step 4: `bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E1` → green on HEAD.
- [ ] Step 5: `make test` green; commit.

### Task 3: Broken header borrowed from a same-shape sheet (GH3, AC-3)

serves E1, E2, E4(e) · depends on: Task 2

**Files:**

- Modify: `src/modules/imports/shape.ts`, `src/modules/imports/read-file.ts`
- Modify: `src/modules/imports/ui/column-mapping.tsx`, `src/modules/imports/ui/copy.ts`
- Test: `src/modules/imports/shape.test.ts` (create), `tests/nhap-tep-ghep-cot.test.ts` (turn on case 11)

**Interfaces:**

- Produces: `borrowHeaders(book: readonly BookSheet[], shape: Shape, rowLimit: number): { headers: string[]; borrowed:
{ index: number; sheet: string }[] }` in `shape.ts`; `ReadTable` (ok) gains `borrowed?: { index: number; sheet: string
}[]`; `ColumnMapping` takes `borrowed` and shows `MAPPING_COPY.borrowed(sheet)` = «tên lấy từ trang <tên>».

- [ ] Step 1: Failing tests: same shape = same column count and at least half of the remaining columns equal by folded
      name at the same position; borrow only for `isBrokenHeader`; Review Focus 2; different column count → keep «11.5».
- [ ] Step 2: Run them → fail with `borrowHeaders is not a function`.
- [ ] Step 3: Implement `borrowHeaders`; `readShape` applies it before `finish`; the row shows the source text.
- [ ] Step 4: Tests and case 11 green; `make test` green; commit.

### Task 4: Unit code composed from tower, floor, stack (GH5, AC-5)

serves E1, E4(b) · depends on: Task 3

**Files:**

- Create: `src/modules/imports/compose.ts`, `src/modules/imports/compose.test.ts`
- Modify: `src/modules/imports/table.ts` (`markTable` reads the composed code when no column is `unitCode`)
- Modify: `src/modules/imports/mark.ts` (stack column words; why `composed`)
- Modify: `src/modules/imports/ui/column-mapping.tsx`, `ui/copy.ts`
- Test: `tests/nhap-tep-ghep-cot.test.ts` (turn on case 13)

**Interfaces:**

- Produces: `composeUnitCode(rows: readonly (readonly string[])[], at: { tower: number; floor: number; stack: number }):
{ joiner: "-" | "."; form: string } | null` — tries `-` then `.` on the tried rows of Review Focus 1, reading with
  `readUnitCode` and `UNIT_CODE_FORMS` of `@/modules/catalog`; `codeOf(row, at, joiner): string`. The «Mã căn» row says
  `MAPPING_COPY.composed(tower, floor, stack)` = «ghép từ <toà> · <tầng> · <căn>»; examples are composed codes.

- [ ] Step 1: Failing tests in `compose.test.ts`: `A01`·`12`·`05` → `A01-12-05`, form `gach`; Review Focus 1 cases → `null`;
      a file with a unit code column never composes.
- [ ] Step 2: Run them → fail with `composeUnitCode is not a function`.
- [ ] Step 3: Implement; the stack column is the one whose folded header is `can`, `so can` or `truc`.
- [ ] Step 4: Tests and case 13 green; `make test` green; commit.

### Task 5: Server refusal of owner columns, the overflow line (AC-4, AC-7)

serves E4(a)(d), E2 · depends on: Task 4

**Files:**

- Modify: `src/modules/imports/mark.ts` (an owner column chosen into any field stays `block` `owner-column`)
- Modify: `src/modules/imports/imports-http.ts` (preview and Apply with a blocking owner column → 422
  `{ error: "owner-column" }`)
- Modify: `src/modules/imports/ui/column-mapping.tsx`, `ui/copy.ts` (`MAPPING_COPY.overflow(n)`)
- Test: `tests/nhap-excel-may-chu.test.ts` (extend)
- Create: `_acceptance/nap-tep-ghep-cot-theo-chuan/evidence/chot-chu-nha-do.txt`

- [ ] Step 1: Failing tests: the phone column chosen into `Listing.listPrice` → 422 `owner-column`; the phone column
      chosen into a new custom field → 422 `owner-column`; the overflow sentence for 2 columns.
- [ ] Step 2: Implement; tests green.
- [ ] Step 3: Control: comment out the guard in `imports-http.ts`, run the two 422 tests → both red with
      `owner column reached the import`; save the output to `evidence/chot-chu-nha-do.txt`; restore the guard
      (`git diff` of `imports-http.ts` shows only the intended change).
- [ ] Step 4: `make test` green; commit.

### Task 6: Screen test (E2)

serves E2 · depends on: Tasks 1, 3, 5

**Files:** Create `tests/nhap-tep-ghep-cot-man.test.tsx`.

- [ ] Step 1: Write E2 as specified (ImportWizard, jsdom, fake fetch from `matchColumns`, role ListAgent, real-shape file).
- [ ] Step 2: Red before: run it in `$TRUOC` → fails with `no standard-first mapping`; append to `do-truoc-khi-sua.txt`.
- [ ] Step 3: `chay.sh E2` green with the two old screen tests; `make test` green; commit.

### Task 7: Answer-key measure (E3, AC-8)

serves E3 · depends on: Tasks 1, 3, 4

**Files:** Create `tests/nhap-tep-ghep-cot-dap-an.test.ts`, `_acceptance/…/evidence/ghep-truoc-khi-sua.json`.

- [ ] Step 1: Read every file with `readTable`, learn the template from the first run, compare with `dap-an.json`, print
      one table per file, assert the Global Constraints thresholds.
- [ ] Step 2: Measure can go red: a deliberately wrong key entry (in-test copy) fails with `answer key mismatch`.
- [ ] Step 3: Red before: run it in `$TRUOC` → the real-shape file prints 3/19 columns right, 16 questions; append to
      `do-truoc-khi-sua.txt`; the clean-header file's mapping there is saved as `ghep-truoc-khi-sua.json`.
- [ ] Step 4: On HEAD the clean-header file maps exactly as `ghep-truoc-khi-sua.json`; `chay.sh E3` green; commit.

### Task 8: Database cases (E4, E6, company isolation) — machine turn

serves E4, E6 · depends on: Tasks 1, 3, 4, 5

**Files:** Create `tests/db/nhap-tep-ghep-cot.db.test.ts`.

- [ ] Step 1: Case «truong rieng ma ghep mau mot phan chu nha» with parts (a)–(e), its control, as E4 lists, through the
      real `/api/v1/imports` door as the non-owning role. Part (d) covers both a standard field and a custom field.
- [ ] Step 2: Case «san khac khong thay» (SP-1): company A imports, creating a custom field and a template; company B,
      through `withCompany`, sees neither, and B importing a column of the same name creates B's own field (Review Focus 3).
      Red side: the same read without `withCompany` (owner connection) sees A's rows, proving the case looks at real rows.
- [ ] Step 3: Case «bo tep thu qua cua» as E6 lists, with its red control (`cells neither a value nor kept on the server`).
- [ ] Step 4: Take a machine turn (`xin s4`); run `chay.sh E4`, `chay.sh E6` and the isolation case; red before: E4 from
      `$TRUOC` against the lane database, appended to `do-truoc-khi-sua.txt`; release the turn.
- [ ] Step 5: `make test` green; commit.

### Task 9: Browser case, the NT-A case it broke, pictures (E7, E8) — machine turn

serves E7, E8 · depends on: Tasks 3–5

**Files:** Modify `tests/e2e-db/nhap-excel.spec.ts` (case «ghep cot theo chuan»; repair the NT-A «hinh dang» case — only
the lines that drive step 2).

- [ ] Step 1: Write the E7 case at 1024 and 1440 (keyboard path, light and dark, axe, no overflowing cell).
- [ ] Step 2: Take a machine turn; `chay.sh E7` green; red before: the case on `$TRUOC` → fails at
      `[data-slot=ghep-cot-chuan]`, logged to `evidence/e2e-do-truoc-khi-sua.txt`; then `chay.sh anh` once (the three
      pictures E8 reads); release the turn.
- [ ] Step 3: E8 dry read: open the three pictures beside `dap-an.json` (`yellowRows`, `folded`) and fix any mismatch
      before S4; commit.

### Task 10: Close the loop (E9, E10, wiki)

serves E9, E10 · depends on: Tasks 1–9

- [ ] Step 1: E9: run the template check of `executors.design.khuon` → no line «lệch:» for the import screen's files.
- [ ] Step 2: Screen proof `_acceptance/nap-tep-ghep-cot-theo-chuan/chung-minh-man.md`: add `### Ma trận trạng thái`,
      `### Khối`, `### Vùng` (the approved-stage sections are already there); `python3 tools/proof_gate/check.py` passes
      with the record set to `implemented`.
- [ ] Step 3: Wiki: `wiki/entities/import-run.md` (partial template, borrowed header, composed code); `make log
m="NT-B column step by standard field — PR #291"`.
- [ ] Step 4: `make check` green; contract `status: implemented`; commit; push (the push net passes once the record is
      armed).
- [ ] Step 5: E10 (the repository's whole browser suite, `DATABASE_URL= make e2e`, up to 60 minutes) runs in the S4
      grading turn only, not before; S4 starts only when the owner has answered the red-baseline cell.
