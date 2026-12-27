# Nạp tệp giữ kín cột chủ nhà — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A column that names the owner or a way to reach them is dropped on import however its header is typed, and a
company whose board already holds such a column can still import and paste.

**Architecture:** One function, `isOwnerHeader(header)` in `targets.ts`, takes the header as typed. It runs today's rule
first, untouched, then the new rules on a cleaned header. `mark.ts`, `redact.ts` and the paste plan ask that function;
the server's refusal already does. No migration, no route, no word, no button changes.

**Tech Stack:** TypeScript, Vitest (jsdom for the screen case, `vitest.db.config.ts` for Postgres).

**Spec:** `_acceptance/nap-tep-giu-kin-chu-nha/design.md` and `contract.md` (scope approved 2026-12-24; Hỏi-1: way a, way c
is the next row; Hỏi-2: as today).

## Global Constraints

- **Local only.** No push, no draft pull request, no mention on a public issue until the supervisor has booked the
  production release. Branch, commit titles and the pull request name the result, never the spellings that get through.
- Source files written: `src/modules/imports/targets.ts`, `mark.ts`, `redact.ts`, `ui/paste-add-plan.ts`. Nothing else in `src/`.
- `OWNER_PHRASES`, `OWNER_WHOLE` and the body of `isOwnerFolded` do not change by one character: today's rule is the floor.
- Existing test files are not edited. If one goes red, the new rule is wrong.
- Names and numbers in tests: `[Tên]`, `0900 000 0xx`.
- Code, comments and test names in English. No new word on a screen.
- DB cases on lane c, port 5581, on a granted slot only; never on the Studio while another lane grades there.
- The time red case uses one fixed header of 90 letters, measured before (about 0.9 s with the nested expression): Vitest cannot
  stop a running expression.

## Review Focus

1. A cell of 32,767 letters used as a header (Excel's limit): each word is split once, not once per match, so the cost
   stays linear (Task 1; the first draft took 1.3 s at 8,000 letters).
2. A developer's header under a merged «Thông tin chủ đầu tư», which starts with «chủ»: must stay importable (Task 2).
3. A dictated column split by a digit («Chủ1nhà») gets through: a stated limit, not a case to fix here.
4. A board that shows the old custom field, and a row pasted over it: every other cell of the row is still written (Tasks 4, 5).
5. An import opened before the release goes on with the columns it pinned (OOS-6): no code here, one line in the release note.

---

### Task 1: One rule for the header, in linear time

`independent: true` · serves E1, E2, E3, E4 (AC-1, AC-2, AC-3, AC-4)

**Files:** Modify `src/modules/imports/targets.ts`, `src/modules/imports/mark.ts`. Create
`tests/nap-tep-giu-kin-chu-nha.test.ts`, `tests/fixtures/giu-kin-chu-nha/{tieu-de,cot-thuong,cach-viet}.json`,
`tests/fixtures/giu-kin-chu-nha/phep-cu.ts`.

**Interfaces — produces:**

- `cleanHeader(header: string): string` — NFKC; `_xHHHH_` back to its character (a carriage return becomes a space);
  drops `/(?![\t\n\r])[\p{DI}\p{Cf}\p{Cc}]/gu`; Ð and ð to đ.
- `isOwnerHeader(header: string): boolean` in `targets.ts`; `mark.ts` re-exports it, so its importers do not change.
- `matchColumns` asks `isOwnerHeader(header)` where it asked `isOwnerFolded(f)`.
- Fixture `phep-cu.ts`: `oldRule(header)` (today's rule, copied), `spacesOutRule`, `digitsAsSpacesRule`, `nestedSplit` — the red
  directions, each named in a case.

**The split, which the signature does not determine.** Letters only, digits become `#`, a wall. For one word `x` of `n`
letters, computed once and kept for the word:

- a piece is `sdt`, `dt`, `stk` or one Vietnamese syllable, nine letters at most;
- `before[i]`: `x[0..i)` splits into whole pieces. The left side is good at `i` when `before[i]`, or when it ends in `cn` and
  `before[i-2]`;
- `after[i]`: `x[i..n)` splits into whole pieces, or is `cn`. `right[i]` is the same with a first piece that opens with a consonant.

A short phrase is found when it matches with optional spaces, its left side is good and its right side is good. The left side
of «liên hệ» and «liên lạc» is free. The working draft is `.acceptance-runs/giu-kin/zz-motlan-s.test.ts` (outside git).

- [ ] **Step 1: Write the fixtures** from the trial's sets: 1,317 headers, 84 with a tower or a number, 151 ordinary ones, the
      19 and 12 spellings, 17 hidden characters. Check by script that no header holds a phone number.
- [ ] **Step 2: Write the cases**, names starting `E1 · ` to `E4 · `. Allowed sets are written in the test, not computed: 64
      misses, all of one price header; kept in addition exactly `ContactPhones, SDT, SDT sàn, SDTsàn, Automobile, Tên 1, Tên 2`.
      Time: 100 kinds of 200-letter header, each under 100 ms; 500 columns under 2 s; one header of 32,767 letters under 1 s.
- [ ] **Step 3: Run, expect red**: `npx vitest run tests/nap-tep-giu-kin-chu-nha.test.ts --coverage.enabled=false --maxWorkers=1`
- [ ] **Step 4: Implement.** Expect green, and green without an edit: `tests/nhap-excel-ghep-cot.test.ts`,
      `tests/nhap-tep-ghep-cot-dap-an.test.ts`, `tests/nap-tep-ai-ngau-nhien.test.ts`, `src/modules/imports/mark.test.ts`.
- [ ] **Step 5: Commit** `fix: the import reads an owner column's header by one rule`.

### Task 2: Two-level headers

`independent: false` · serves E5 (AC-5)

**Files:** Modify `src/modules/imports/targets.ts`. Test: `tests/nap-tep-giu-kin-chu-nha.test.ts`.

Rule: the header is split at its last `·` (as `headersAt` joins it). The upper text matches **whole**, digits and signs aside:
`^((thong ?tin|tt) ?(cua ?|ve ?)?)?chu( ?(ho|dat|cu|moi|dai ?dien))?$`. The lower text, letters only, is one of `ten, hoten, hovaten,
ho, so, dt, didong, somay, tendt, hotendt`.

- [ ] **Step 1: Write the cases** `E5 · `, read through the real `headersAt` from a sheet with merged cells: 15 upper texts by 12
      lower ones dropped; 28 ordinary upper texts by 7 lower ones the same as `oldRule`, among them «Chủ đầu tư», «Thông tin chủ đầu
      tư», «TT chủ đầu tư», «Ghi chú», «Chủ quyền», «Chu kỳ». Red: a rule that looks for « chu » anywhere drops «Ghi chú · Tên».
- [ ] **Step 2: Run, expect red. Step 3: Implement. Step 4: Run, expect green**, Task 1's cases too.
- [ ] **Step 5: Commit** `fix: a column under a merged owner heading is dropped`.

### Task 3: What Claude is asked

`independent: false` · serves E9 (AC-8)

**Files:** Modify `src/modules/imports/redact.ts` (`isPersonHeader` only). Test: `tests/nap-tep-giu-kin-chu-nha.test.ts`.

`isPersonHeader(header)` is true when today's rule is, on the header as typed or cleaned; when `isOwnerHeader(header)` is; or when
one word of the cleaned header contains one of `khach, nguoi, email, stk, sotk, taikhoan, contact, zalo, sdt, phone, dienthoai, lienhe,
lienlac, chunha`.

- [ ] **Step 1: Write the cases** `E9 · ` through `columnsToAsk`: owner spellings are not in the question; «Tênkhách», «Sốtàikhoản»,
      «Emailkhách», «SốTK» send the header and an empty list; every header that sent no value before still sends none. Red: `phep-cu.ts`
      sends the values of «Tênkhách».
- [ ] **Step 2–4: Red, implement, green**, with `tests/nap-tep-ai-ro-ri.test.ts` and `tests/nap-tep-ai-de-xuat.test.ts` unedited.
- [ ] **Step 5: Commit** `fix: a glued person header sends no value with the column question`.

### Task 4: Pasting over the old column, and the screen

`independent: false` · serves E8 (AC-7)

**Files:** Modify `src/modules/imports/ui/paste-add-plan.ts` (`targetOf`). Test: `tests/nap-tep-giu-kin-chu-nha-man.test.tsx` (new, jsdom).

`targetOf(column)` returns `{ skip: true }` for a custom column when `isOwnerHeader(column.header)`; everything else as today.

- [ ] **Step 1: Write the cases** `E8 · `: the mapping step counts the dropped column in the folded owner line and shows no yellow row;
      a column an old template remembers has one yellow row with one button, drop; the paste dialog names the dropped column with its
      samples and no row is blocked. Control: «Ngân hàng» stays a custom column. Red: the plan of before blocks every pasted row.
- [ ] **Step 2–4: Red, implement, green**, with `tests/them-can-tren-luoi.test.ts` unedited.
- [ ] **Step 5: Commit** `fix: pasting a row over a dropped owner column writes the other cells`.

### Task 5: Through the real doors on Postgres

`independent: false` · serves E6, E7 (AC-6, AC-7)

**Files:** Test: `tests/db/nap-tep-giu-kin-chu-nha.db.test.ts` (new), on `bang-quyen-world`, handlers as in
`tests/db/nhap-tep-ghep-cot.db.test.ts`.

**Helper:** `findInCompany(owner, texts: string[]): Promise<{ table: string; column: string }[]>` — every text, varchar, json and jsonb
column of every table that has `company_id`, read as the owner of the tables. It lists the tables from the catalog, so a new table is
searched without an edit.

- [ ] **Step 1: Write `E6 · `**: preview, open and write a file with two glued owner columns and one row that cannot be imported;
      `findInCompany` finds none of their values and `company_fields` has no new row. Three forced targets (standard, new field,
      existing field) answer 422 `owner-column` at open and at batch, nothing written. Control: the same values under «Tên khách xem» are
      found, and the table is named.
- [ ] **Step 2: Write `E7 · `**: seed the field and the template as the version of before leaves them. Import again: preview blocks, a
      plain apply is refused and writes nothing, dropping the column lets it through. Paste with the plan of `pasteTable`: rows are added,
      and every other cell reads back as pasted. Both ways `findInCompany` finds nothing. Control: «Ngân hàng» is written.
- [ ] **Step 3: Run on a granted slot**, green. Then the whole of `tests/db`, three workers.
- [ ] **Step 4: Commit** `test: owner names and phones of a glued header reach no table`.

### Task 6: Measures, records, whole trial

`independent: false` · serves every eval

**Files:** Create `_acceptance/nap-tep-giu-kin-chu-nha/rang/{chay.sh,dem.mjs}`, one entry of `make log`. Modify the record only.

- [ ] **Step 1:** `chay.sh E<n>` runs the eval's files with the JSON reporter; `dem.mjs` asks for the declared number of passed cases whose
      name starts `E<n> · `, none skipped, none failed. E4 and E9 count the old files apart. Show its own red: a renamed case makes it exit 1.
- [ ] **Step 2:** Record in the design: the split is computed once per word, and the numbers of the real code in place of the trial's.
- [ ] **Step 3:** `make log` with the result only. `make check`, then E1–E9, `make e2e` and the whole of `tests/db` on one exact commit.
- [ ] **Step 4:** Merge main when the supervisor says, repeat the trial, then ask for the grading slot. Contract `implemented` last.

## Coverage of the spec

| Criterion              | Task |
| ---------------------- | ---- |
| AC-1, AC-2, AC-3, AC-4 | 1    |
| AC-5                   | 2    |
| AC-6                   | 1, 5 |
| AC-7                   | 4, 5 |
| AC-8                   | 3    |
