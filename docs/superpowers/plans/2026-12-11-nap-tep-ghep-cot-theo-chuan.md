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

## Review Focus

1. A composed unit code whose rows mix joiners, or fewer than ten rows → the «Mã căn» row asks; never a half-composed
   code. Test in Task 4.
2. The other sheet's name at the borrowed position is itself broken, or equals a header already in the chosen sheet →
   no borrow (no two columns on one field by borrowing). Test in Task 3.
3. A new field whose name folds to an existing custom field's name (case, accents) → reuses that field, counts once
   toward the 20. Test in Task 5.
4. A person's choice that sends an owner column to a standard field or a custom field → the server refuses (422
   `owner-column`), nothing written. Test in Task 5 and Task 8.
5. A column whose header the template knows but whose values now read as another kind → the template wins, no question
   (AC-6), the value cells that do not parse are kept with a reason. Test in Task 2.

---

### Task 1: Test-file set and answer key

serves E3, E6 (and feeds E2, E7) · independent: false (Tasks 6–9 read it)

**Files:**

- Modify: `tests/fixtures/nhap-excel/tao.mjs` (new section `ghep-cot/`)
- Create: `tests/fixtures/nhap-excel/ghep-cot/{dang-that-lan-hai,doi-ten-hai-cot,toa-tang-can,vuot-tran,ten-chuan-sach}.xlsx`
- Create: `tests/fixtures/nhap-excel/ghep-cot/dap-an.json`

**Interfaces:**

- Produces: `dap-an.json` = `{ "<file>": { "columns": { "<index>": "<target key>" }, "allowedQuestions": [<index>],
"maxQuestions": n, "template": "<file whose template is learned first>" | null } }`; target key is the standard target
  (`"Listing.listPrice"`), `"new:<kind>"`, `"skip"`, `"owner"` or `"sequence"`.

- [ ] Step 1: Extend `tao.mjs` so it writes the five new files with `[Tên]` / `0900 000 0xx` data: second run of the real
      shape; the real shape with two headers renamed and one column added; tower · floor · stack in three columns (codes read
      by form `gach`, e.g. `A01` · `12` · `05`); 24 unknown columns (overflow); clean standard headers (control).
- [ ] Step 2: Run `node tests/fixtures/nhap-excel/tao.mjs` → prints the file count; `git checkout` any older fixture it
      rewrote byte-differently (only `ghep-cot/` may change).
- [ ] Step 3: Write `dap-an.json` by hand from the spec, not from the machine's output.
- [ ] Step 4: Commit `test(imports): answer-keyed test-file set for the column step (NT-B)`.

### Task 2: Value-rule matrix (E1)

serves E1 · independent: true

**Files:**

- Create: `tests/nhap-tep-ghep-cot.test.ts`
- Create: `_acceptance/nap-tep-ghep-cot-theo-chuan/evidence/do-truoc-khi-sua.txt`

**Interfaces:**

- Consumes: `matchColumns(headers, layer, choices, rows)`, `guessColumn`, `isBrokenHeader`, `templateFor`.

- [ ] Step 1: Write the 20-case matrix exactly as E1 lists (cases 1–16, 18, 19, 22, 23; the four row-mark cases are gone),
      as one `const MATRIX` and one `test.each`, plus `expect(MATRIX).toHaveLength(20)`. Add Review Focus 5 as case 25.
- [ ] Step 2: Red side: run the file against the merge-base `1c411a0d` copy of `src/modules/imports/` (a detached
      `git worktree add` in the scratchpad, deleted after) and save the output to `evidence/do-truoc-khi-sua.txt`; cases (1),
      (2), (11), (13), (15) must fail with `header-only match`, `broken header kept`, `owner column asked`.
- [ ] Step 3: Run `bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E1` → all pass on HEAD (cases needing Tasks 3
      and 4 are `test.todo` until those tasks turn them on).
- [ ] Step 4: Commit.

### Task 3: Broken header borrowed from a same-shape sheet (GH3, AC-3)

serves E1, E2, E4(e) · independent: true

**Files:**

- Modify: `src/modules/imports/shape.ts`, `src/modules/imports/read-file.ts`
- Modify: `src/modules/imports/ui/column-mapping.tsx`, `src/modules/imports/ui/copy.ts`
- Test: `tests/nhap-tep-ghep-cot.test.ts` (turn on the GH3 cases)

**Interfaces:**

- Produces: `borrowHeaders(book: readonly BookSheet[], shape: Shape, rowLimit: number): { headers: string[]; borrowed:
{ index: number; sheet: string }[] }` in `shape.ts`; `ReadTable` (ok) gains `borrowed?: { index: number; sheet: string
}[]`; `ColumnMapping` takes `borrowed` and shows `MAPPING_COPY.borrowed(sheet)` = «tên lấy từ trang <tên>».

- [ ] Step 1: Failing tests: same shape = same column count and at least half of the remaining columns equal by folded
      name at the same position; borrow only for `isBrokenHeader`; no borrow when the other sheet's name is broken or already
      a header of the chosen sheet (Review Focus 2); different column count → keep «11.5».
- [ ] Step 2: Implement `borrowHeaders`; `readShape` applies it before `finish`.
- [ ] Step 3: Screen shows the source text on the row; `make test` green; commit.

### Task 4: Unit code composed from tower, floor, stack (GH5, AC-5)

serves E1, E4(b) · independent: true

**Files:**

- Create: `src/modules/imports/compose.ts`
- Modify: `src/modules/imports/table.ts` (`markTable` reads the composed code when no column is `unitCode`)
- Modify: `src/modules/imports/mark.ts` (stack column words; why `composed`)
- Modify: `src/modules/imports/ui/column-mapping.tsx`, `ui/copy.ts`

**Interfaces:**

- Produces: `composeUnitCode(rows: readonly (readonly string[])[], at: { tower: number; floor: number; stack: number }):
{ joiner: "-" | "."; form: string } | null` — tries `-` then `.` on the first ten data rows and accepts the joiner for
  which exactly one `UNIT_CODE_FORMS` form (`@/modules/catalog`) reads back the same three parts on every tried row;
  `codeOf(row, at, joiner): string`. The «Mã căn» row says `MAPPING_COPY.composed(tower, floor, stack)` = «ghép từ
  <toà> · <tầng> · <căn>», examples are composed codes.

- [ ] Step 1: Failing tests: `A01`·`12`·`05` → `A01-12-05`; mixed joiners or under ten rows where a row fails → `null`
      and the «Mã căn» row is a question (Review Focus 1); a file with a unit code column never composes.
- [ ] Step 2: Implement; the stack column is the one whose folded header is `can`, `so can`, `truc` or whose values the
      three-part reading needs.
- [ ] Step 3: `make test` green; commit.

### Task 5: Server refusals and the overflow line (AC-4, AC-7)

serves E4(a)(d), E2 · independent: true

**Files:**

- Modify: `src/modules/imports/mark.ts` (an owner column chosen into any field stays `block` `owner-column`)
- Modify: `src/modules/imports/imports-http.ts` (Apply with a blocking owner column → 422 `{ error: "owner-column" }`)
- Modify: `src/modules/imports/store.ts` (a new field whose folded name equals an existing field reuses it)
- Modify: `src/modules/imports/ui/column-mapping.tsx`, `ui/copy.ts` (`MAPPING_COPY.overflow(n)`)
- Test: `tests/nhap-excel-may-chu.test.ts` (extend)

- [ ] Step 1: Failing tests for the 422, the reuse (Review Focus 3, 4) and the overflow sentence.
- [ ] Step 2: Implement; `make test` green; commit.

### Task 6: Screen test (E2)

serves E2 · independent: false (needs Tasks 1, 3, 5)

**Files:** Create `tests/nhap-tep-ghep-cot-man.test.tsx`.

- [ ] Step 1: Write E2 as specified (ImportWizard, jsdom, fake fetch from `matchColumns`, role ListAgent, real-shape file);
      red side against the merge-base wizard with pinned message `no standard-first mapping`, appended to the evidence log.
- [ ] Step 2: `chay.sh E2` green with the two old screen tests; commit.

### Task 7: Answer-key measure (E3, AC-8)

serves E3 · independent: false (needs Tasks 1, 3, 4)

**Files:** Create `tests/nhap-tep-ghep-cot-dap-an.test.ts`, `_acceptance/…/evidence/ghep-truoc-khi-sua.json`.

- [ ] Step 1: Read every file with `readTable`, learn the template from the first run, compare with `dap-an.json`, print
      one table per file, assert the Global Constraints thresholds; a deliberately wrong key entry fails with
      `answer key mismatch`.
- [ ] Step 2: Record the clean-header file's mapping on the merge-base into `ghep-truoc-khi-sua.json` and assert equality.
- [ ] Step 3: `chay.sh E3` green; commit.

### Task 8: Database cases (E4, E6)

serves E4, E6 · independent: false (needs Tasks 1, 3, 4, 5) · machine turn required

**Files:** Create `tests/db/nhap-tep-ghep-cot.db.test.ts`.

- [ ] Step 1: Case «truong rieng ma ghep mau mot phan chu nha» with parts (a)–(e) and the positive control, as E4
      lists, through the real `/api/v1/imports` door as the non-owning role.
- [ ] Step 2: Case «bo tep thu qua cua» as E6 lists, with its red control (pinned message `cells neither a value nor kept
on the server`).
- [ ] Step 3: Inside a machine turn: `bash …/rang/chay.sh E4` and `E6` green; release the turn; commit.

### Task 9: Browser case and the NT-A case it broke (E7)

serves E7, E8, E10 · independent: false (needs Tasks 3–5) · machine turn required

**Files:** Modify `tests/e2e-db/nhap-excel.spec.ts` (case «ghep cot theo chuan»; repair the NT-A «hinh dang» case for the
new column step — only the lines that drive step 2).

- [ ] Step 1: Write the E7 case at 1024 and 1440 (keyboard path, light and dark, axe, no overflowing cell); red side on
      the merge-base logged to `evidence/e2e-do-truoc-khi-sua.txt`.
- [ ] Step 2: Inside a machine turn: `chay.sh E7`, then `chay.sh anh` once to retake the three pictures; release.
- [ ] Step 3: Commit.

### Task 10: Close the loop

serves all · independent: false (last)

- [ ] Step 1: Wiki: `wiki/entities/import-run.md` (partial template, borrowed header, composed code); `make log
m="NT-B column step by standard field — PR #291"`.
- [ ] Step 2: `make check` green; contract `status: implemented`; commit; push (the pre-push net passes once the record
      is armed).
- [ ] Step 3: Hand to S4 (`xin s4`).
