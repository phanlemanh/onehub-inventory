# Nạp tệp: đọc đúng nghĩa ô có/không — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The note of an imported yes-or-no cell never says the opposite of the cell, deal words at the head of a cell are no yes, and "N/A" is an empty cell.

**Architecture:** The rules live in the reader of one part (`readYesNoPart`, `guess.ts`) and in the plan of one cell (`planYesNo`, `split-cell.ts`). A cell that gives no answer splits with an EMPTY read, so `markWhole` gives the field no value through the path a blank cell already takes (`readValue`, "empty"). `cell-value.ts`, `column-facts.ts` and `table.ts` do not change.

**Tech Stack:** TypeScript, Vitest (unit, jsdom, `vitest.db.config.ts`), Postgres lane DB, Playwright for the frames.

**Spec:** `docs/superpowers/specs/2026-12-22-nap-tep-co-khong-doc-dung-nghia-design.md`; contract and evals in `_acceptance/nap-tep-co-khong-doc-dung-nghia/` (approved 2026-12-22, Hỏi-1/2/3 as advised).

## Global Constraints

- Code starts only after PR #405 is in main. First step of Task 1: merge main, write the merge commit of #405 to `_acceptance/nap-tep-co-khong-doc-dung-nghia/rang/goc.txt`.
- Files the supervisor opened: `guess.ts`, `split-cell.ts`, `ui/copy.ts` (`splitTitle`, `splitHow` and ONE new entry), `ui/value-questions.tsx` (one condition in `splitGroupsOf`, one line in `SplitBox`), `ontology/entities/ImportRun.yaml`, `wiki/entities/import-run.md`, the three new test files, `tests/nhap-tep-co-khong-giu-chu.test.ts`, `tests/nhap-tep-co-khong-giu-chu-man.test.tsx`. Anything else: ask first.
- `column-facts.ts` splits a one-part cell only when the reader's `rest` is not empty. So a cell with an empty read returns `rest` = its whole text, "N/A" alone included; `planYesNo` drops that note itself.
- `split-cell.ts` imports nothing from `guess.ts` (`guess.ts` already imports it): word lists both need live in `split-cell.ts`.
- `YES_WORDS`, `NO_WORDS` and `readYesNo` do not change: the column guess reads them.
- Exactly seven signed answers change (contract, «Đáp án đã ký sẽ đổi»); any other red signed test is a bug of this row.
- No label word such as the sold label in `src/`, comments included. Test data uses `[Tên]` and `0900 000 0xx`.

## Review Focus

1. `«Không, có»`, `«có điện, chưa nước»`, and `«đã sang tên, chưa»` in «Đã sang tên chưa»: a later part that says the opposite is never read into one answer — Task 1 and 2 cases.
2. A column whose only special cell is `«n.a.»` or `«NA»` (one part, no separator): still blank, no question — Task 2 case with a one-row file.
3. A name that starts like a no-data spelling (`«Nam giữ chìa»`, `«nã»`): not "N/A" — Task 1 case.
4. `«đã cọc, đã bán»`: the sale still makes its proposal, the note keeps «đã cọc», the field is blank — Task 2 case.
5. `«đã thuê»` with no place for a note: one question about the whole cell, never a silent blank — Task 2, homes `none` and `too long`.

---

### Task 1: The reader of one part

**independent:** false (2–5 use it) · **serves:** E1, E1b, E1c, E1e

**Files:** Modify `src/modules/imports/split-cell.ts`, `src/modules/imports/guess.ts`. Create `tests/nhap-tep-co-khong-doc-dung-nghia.test.ts`. Modify `tests/nhap-tep-co-khong-giu-chu.test.ts` (one row: «chưa có ảnh?» rest).

**Interfaces — Produces:**

- `split-cell.ts`: `export function noDataHeadOf(text: string): string | null` — the spelling at the head as written (`N/A`, `n/a`, `N.A.`, `n.a.`, `NA`; any case, on the raw text, never folded, followed by the end, a space or a mark), else null.
- `split-cell.ts`: `export function dealWordsAt(words: readonly string[]): number` — how many folded words at the start of `words` make a deal phrase (`dat coc`, `coc`, `cho thue`, `thue`, `giao dich`, `ban`), 0 when none.
- `guess.ts`: `YesNoPart.value` becomes `boolean | null`; `read === ""` means "gives no answer".

- [ ] **Step 1: Failing tests** — `describe("readYesNoPart meaning")`, one assertion per row with `toEqual`:

| raw                | field           | value | read           | rest               |
| ------------------ | --------------- | ----- | -------------- | ------------------ |
| `chưa có`          | `Sổ hồng riêng` | false | `chưa có`      | ``                 |
| `đã có rồi`        | `Sổ hồng riêng` | true  | `đã có rồi`    | ``                 |
| `chưa có sổ`       | `Sổ hồng riêng` | false | `chưa có sổ`   | ``                 |
| `có rồi chủ vắng`  | `Chính chủ`     | true  | `có rồi`       | `chủ vắng`         |
| `có sổ rồi`        | `Chính chủ`     | true  | `có`           | `sổ rồi`           |
| `chưa cọc`         | `Chính chủ`     | false | `chưa`         | `chưa cọc`         |
| `không có người ở` | `Thang máy`     | false | `không`        | `không có người ở` |
| `đã cọc`           | `Chính chủ`     | null  | ``             | `đã cọc`           |
| `đã cọc`           | `Đã cọc`        | true  | `đã cọc`       | ``                 |
| `có đã cọc`        | `Chính chủ`     | true  | `có`           | `đã cọc`           |
| `đã xác nhận`      | `Chính chủ`     | true  | `đã`           | `xác nhận`         |
| `N/A`              | `Thang máy`     | null  | ``             | `N/A`              |
| `n.a. chờ sổ`      | `Thang máy`     | null  | ``             | `n.a. chờ sổ`      |
| `n`                | `Thang máy`     | false | `n`            | ``                 |
| `có ảnh/video`     | `Có ảnh/video`  | true  | `có ảnh/video` | ``                 |

Plus: `Không, có` in «Chính chủ» and `đã sang tên, chưa` in «Đã sang tên chưa» have `rest !== ""`; `Nam giữ chìa` and `nã` give null.

- [ ] **Step 2: See them fail** — `npx vitest run tests/nhap-tep-co-khong-doc-dung-nghia.test.ts --coverage.enabled=false`; each new row red.
- [ ] **Step 3: Implement**, in this order inside `readYesNoPart`:
  1. `noDataHeadOf(text)` → `{ value: null, read: "", rest: text }`.
  2. First word «đã», `dealWordsAt(rest words) > 0` and those words not all in the field's name → same empty answer.
  3. Swallow the words right after the first one, joined by spaces only: after a yes «có», «rồi», «đã» (not «đã» before deal words); after a no «có».
  4. Every word left names the field, and no word after a mark other than a space is a yes or no word of the other side → `read` = whole text, `rest` = "".
  5. Otherwise a yes gives `read` = the swallowed run, `rest` = the words after it; a no gives `read` = its first word, `rest` = the WHOLE text.
- [ ] **Step 4: See them pass**, then the whole signed file: only «chưa có ảnh?» of its reader table is red; change that row's `rest` to «chưa có ảnh?». `node tools/typecheck_own.mjs` clean.
- [ ] **Step 5: Commit** — `feat(imports): read a yes-or-no part by its meaning`

### Task 2: The plan of one cell, and the matrix

**independent:** false (after 1) · **serves:** E1, E1b–E1e

**Files:** Modify `src/modules/imports/split-cell.ts` (`planYesNo`), both unit test files (five rows of the signed matrix).

**Interfaces — Consumes:** `noDataHeadOf`, a `YesNoReader` whose `read` may be "". **Produces:** `SplitPlan` with `read: ""` for a cell that gives no answer; no type changes.

- [ ] **Step 1: First case, before any other** — `markTable` on a one-row file, «đã cọc» in «Chính chủ» with a note column: field `value` null, `mark` not `ask`, row note «đã cọc». This proves the empty-read path the design took from reading the code. Red at the split today; if it stays red after Step 3 because of `cell-value.ts`, STOP and tell the supervisor (that file waits for NT-D).
- [ ] **Step 2: The matrix** — an array of `{ cell, field, want }` written by hand, run over homes `field`, `column`, `none`, `too long` × `existing`, `new`, with the messages pinned in evals E1–E1e (`yes-no word noted`, `note says the opposite`, `no-data read as no`, `field-name words noted`, `deal words read as yes`, `deal words cut`). Its axes are the contract's Coverage section; a self-check walks the product and fails with `cell of the matrix without an answer: <ô>`. It holds every cell of the contract's table and of Review Focus 1–5, and the count of deposit cells.
- [ ] **Step 3: Implement** in `planYesNo`, before today's rules:
  1. The reader on the WHOLE cell gives `read !== ""` and `rest === ""` → `{ split: false, why: "one-part" }` (the whole-cell read answers it).
  2. The first part that is no sale, or the whole cell when it starts with a no-data spelling, reads as "" → `read: ""`, `note` = the cell less its sale parts as written (`restOf`), or none when that text is only a no-data spelling; signal and sale as today.
- [ ] **Step 4: Pass**; the signed matrix is red on exactly «chưa-sold», «chưa: sold», «chưa có sold», «chưa sold», «không bán rồi»: change those five notes. Run `tests/nhap-tep-tach-o*.test.ts`, `tests/nhap-excel-gia-tri.test.ts`, `tests/nap-tep-ai-cho-qua.test.ts`: green, untouched.
- [ ] **Step 5: Commit** — `feat(imports): keep a yes-or-no cell's meaning in the note`

### Task 3: The step of values says where each word goes

**independent:** true (after 2, no file shared with 4) · **serves:** E6, E6b

**Files:** Modify `src/modules/imports/ui/copy.ts`, `src/modules/imports/ui/value-questions.tsx`, `tests/nhap-tep-co-khong-giu-chu-man.test.tsx` («chưa sold»). Create `tests/nhap-tep-co-khong-doc-dung-nghia-man.test.tsx`.

**Interfaces — Produces:** `IMPORT_COPY.fieldBlank: (field: string) => string`.

- [ ] **Step 1: Failing screen tests**, the expected words typed out, never read from `copy.ts`:
  - title `Chữ của ô đi vào đâu`; sentence `Mỗi ô dưới đây ghi rõ chữ nào vào trường, chữ nào vào ghi chú. Chữ báo đã bán chỉ thành đề xuất.`
  - «đã cọc» → `Chính chủ để trống — ô không ghi có hay không`, `«đã cọc» vào ghi chú`; «chưa cọc» → `«chưa» vào Chính chủ`, `«chưa cọc» vào ghi chú`; «có, chủ đi vắng» → its two lines, no blank line.
  - «N/A» and «chưa có»: no `nhom-tach` box, message `empty split box: N/A`.
  - over the cells of the NT-C3 screen file, no line of another kind of column says `để trống`.
- [ ] **Step 2: See them fail.** The «N/A» box must be RED here. If it is green, the empty box does not exist: leave `splitGroupsOf` alone and say so in the ledger.
- [ ] **Step 3: Implement** — the two sentences and `fieldBlank` in `copy.ts`; in `SplitBox`, when `read` is "" and `note` is not empty, the blank line with `fieldNameOf(column)`; in `splitGroupsOf`, skip a split with no read, note or sale text.
- [ ] **Step 4: Pass**, and `tests/nhap-tep-tach-o-man.test.tsx`, `tests/language.test.ts` green. Change the signed «chưa sold» line to `«chưa sold» vào ghi chú`.
- [ ] **Step 5: Commit** — `feat(imports): say which field an imported cell leaves empty`

### Task 4: Through the real handlers and the database

**independent:** true (after 2) · **serves:** E3, E4

**Files:** Create `tests/db/nhap-tep-co-khong-doc-dung-nghia.db.test.ts` on the pattern of `tests/db/nhap-tep-co-khong-giu-chu.db.test.ts`.

- [ ] **Step 1: Write the cases**: cells «chưa cọc», «không có người ở», «đã cọc», «đã thuê», «N/A», positive control «có, chủ đi vắng» × note home (file column, own note field, none) × batch (first, last) × field (existing, new); read `custom_fields` and the note back from the listing, one named `expect.soft` each. Personal axis (phone, `[Tên]`, masked cell, its twin, «chưa cọc» with a name) × both batches, message `personal data in the note: <ô>`, each with the same cell less the name or number as its control.
- [ ] **Step 2: Run on a mini slot** (`make db-up DB_LANE=a DB_PORT=5583` there): green; a red here is fixed in Tasks 1–2, never in the test.
- [ ] **Step 3: Commit** — `test(imports): yes-or-no cells by their meaning, through the import API`

### Task 5: Nothing lost, nothing signed changed, and every measure seen red

**independent:** false (after 2–4) · **serves:** E2, E5, every red direction

**Files:** Create `_acceptance/nap-tep-co-khong-doc-dung-nghia/rang/{chay.sh,goc.txt,so-dap-an.ts,pha-thu.sh,anh.config.ts,anh.pw.ts,nam-o.csv}`; add `describe("word order")` to the unit test file.

- [ ] **Step 1: E2** — a word counter of its own that never calls the split: the words of the cell, in order, against value, field-name words, note, proposal, question. Runs on this matrix, the #405 matrix and every cell of `tests/fixtures/nhap-excel/**/*.xlsx` that starts with a yes or no word, under two field names; floors for files and cells pinned. The two exceptions of AC-7 are typed by hand; the control that drops «rồi» of «có sổ rồi» fails with `char lost`.
- [ ] **Step 2: E5** — `so-dap-an.ts` reads the signed test files at `goc.txt` and at HEAD: the set of changed answers EQUALS the contract's seven, both ways, with the three messages of the eval; no case removed.
- [ ] **Step 3: `pha-thu.sh`** — each red direction named in the evals runs on a copy of the code in a temp directory under the scratch area, one mutation each, and must fail with its pinned message.
- [ ] **Step 4: `chay.sh`** (E1, E2, E3, E5, E6b, `anh`) on the pattern of #405's; `anh` takes step 3 with `nam-o.csv` at 1440 and 1024, light and dark, into `evidence/`.
- [ ] **Step 5: Commit** — `test(imports): measures of the yes-or-no meaning row`

### Task 6: Words of the business, and the whole check

**independent:** false (last) · **serves:** all

**Files:** Modify `ontology/entities/ImportRun.yaml` (only the yes-or-no paragraph), `wiki/entities/import-run.md`; new `wiki/log/` entry (`make log`).

- [ ] **Step 1:** The rule says: a no keeps its whole phrase in the note, deal words at the head leave the field empty, a no-data spelling is an empty cell, words of the same meaning right after the answer belong to it. `make gen`, `make ontology`: 0 errors.
- [ ] **Step 2:** `make check` and every eval on a mini slot, one after another, on the exact tip.
- [ ] **Step 3: Commit** — `docs(ontology): how an import reads a yes-or-no cell`; contract `status: implemented`.
