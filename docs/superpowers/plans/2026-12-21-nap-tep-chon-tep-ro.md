# NT-P «nap-tep-chon-tep-ro» Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On the first step of the import screen, a real «Chọn tệp» button, a file row with «Đổi tệp» once read, a quick preview drawn as a table with straight columns, and plain notes under it for spreadsheet errors and broken header cells.

**Architecture:** Two module components already prototyped and uncommitted — `FilePick` (`src/modules/imports/ui/file-pick.tsx`) and the DataGrid version of `ReadFromFile` (`read-from-file.tsx`) with `stepOneNotes` — plus their words in `file-words.ts`. The import frame swaps exactly one block (`<label data-slot="file-drop">`) for `<FilePick/>`. The owner chose option A for both layout questions, so the alternative branches of the prototype are removed.

**Tech Stack:** Next.js 16, React 19, ReUI DataGrid (TanStack), Vitest + Testing Library (jsdom), Playwright.

**Spec:** `docs/superpowers/specs/2026-12-21-nap-tep-chon-tep-ro-design.md`, contract `_acceptance/nap-tep-chon-tep-ro/contract.md` (approved 21/12), evals `_acceptance/nap-tep-chon-tep-ro/evals.yaml`.

## Global Constraints

- Owner's choices at the scope gate: file chooser = option A (large zone, button inside); many columns = option A (horizontal scroll, row-number and «Tiêu đề» columns pinned).
- `import-wizard.tsx`: change exactly one block (supervisor's word G-1912-279). `copy.ts` and the NT-C3 files (cell-value, column-facts, guess, imports-http, known-words, mark, split-cell, split-write, store, table) are not touched.
- New words live in `file-words.ts`; no label hard-coded in `src/` (`tests/language.test.ts`).
- No grading (S4) before row NT-C3 is in main; no push, no merge today.
- The hidden file input keeps its accessible name `IMPORT_COPY.drop`, so the thirty existing locators that find it by label keep working.
- Every new measure ships with its red direction on the same fixture (log in `_acceptance/nap-tep-chon-tep-ro/evidence/do-truoc-khi-sua.txt`).

## Review Focus

- A file that fails to read after a good one: the zone comes back and the old file row is gone (AC-3) — E2 case (5).
- The same file chosen twice: it is read again (input value cleared) — E2 case (4).
- «Tiếp» pressed with no file: focus lands on the chooser and the zone shows a ring — E2 case (1b).
- An error cell only beyond the ten preview rows, or in a merged sheet: still counted — E1 cases (8), (9).
- A header row above which rows hold errors: those are not counted — E1 case (11).

---

### Task 1: Keep only the owner's options, mark rows, show focus

**Files:**

- Modify: `src/modules/imports/ui/file-pick.tsx` (drop `layout`/"line"; zone gets `has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring`; input `aria-label={C.drop}`)
- Modify: `src/modules/imports/ui/read-from-file.tsx` (drop `PreviewColumns`/"first8"/`con-lai`; the row-number cell carries `data-dong={r+1}`, `data-tieu-de` on the header row, `data-tren` above it)
- Modify: `src/modules/imports/ui/file-words.ts` (drop `orDrop`)
- Modify: `src/app/(app)/proto/[slug]/nap-tep-chon-tep-ro.tsx` → renders the real `ImportWizard`; `page.tsx` drops `loi`/`cot`
- Verify: `npx tsc --noEmit -p . && npx eslint <files>`
- Serves: E2, E3, E4 · independent: false

### Task 2: Wire FilePick into the import frame

**Files:**

- Modify: `src/modules/imports/ui/import-wizard.tsx` — the `<label data-slot="file-drop">…</label>` block only, replaced by `<FilePick inputRef={fileInput} busy={busy} read={table !== null} onFile={(f) => void onFile(f)} />`
- Verify: `npx vitest run tests/nhap-excel-man.test.tsx tests/nhap-tep-qua-nhieu-dong-man.test.tsx`
- Serves: E2, E3, E5 · independent: false

### Task 3: E1 — notes matrix on books read back through readBook

**Files:** Modify `tests/nap-tep-chon-tep-ro.test.ts` (cases (1)–(16) and the sum relation of E1; books built with `tests/fixtures/nhap-excel/xlsx-sinh.ts`, read back with `readBook`).

- Red direction: drop one meaning → «no meaning for»; count only the preview rows → «counted only the preview».
- Verify: `bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh E1` · Serves: E1 · independent: true

### Task 4: E2 — the real ImportWizard in jsdom

**Files:** Create `tests/nap-tep-chon-tep-ro-man.test.tsx` (cases (1)–(11) of E2; fetch stub records bodies; role ListAgent).

- Red direction on main 847db93a's `import-wizard.tsx` + `read-from-file.tsx`: (1) «no choose button», (7) «preview is not a table».
- Verify: `bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh E2` · Serves: E2 · independent: true

### Task 5: E5 — old screen tests follow the new drawing

**Files:** Modify `tests/nhap-tep-hinh-dang-man.test.tsx` (rows via `role=row` and `[data-dong]` instead of `role=list`/`listitem`), any other unit test asserting the old zone text; e2e specs that read `[data-slot="file-drop"]` or the zone's text (`tests/e2e-db/vp13.spec.ts` and kin). Create `_acceptance/nap-tep-chon-tep-ro/rang/doi-khang-dinh.md` (test · old line · new line · AC).

- Verify: `bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh E5` · Serves: E5 · independent: false (after Task 2)

### Task 6: E3 — browser test at 1024 and 1440

**Files:** Create `tests/e2e/nap-tep-chon-tep-ro.spec.ts` (keyboard opens the chooser, column x drift ≤ 1 px, pinned columns hold while scrolling to column V, hover shows the full text, axe light and dark); API routes stubbed with `page.route`.

- Red direction: the old « · » line → «column x drift».
- Verify: `bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh E3` (needs the batch's machine turn) · Serves: E3 · independent: true

### Task 7: Whole check, commit, stop before grading

- `make test` in full, commit; ask the batch for `duong-nen`, run `make check`, release; report to G and stop (no `s4`).
