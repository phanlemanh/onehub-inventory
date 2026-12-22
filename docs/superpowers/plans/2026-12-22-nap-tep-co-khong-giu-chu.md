# Nạp tệp: ô có/không không mất chữ — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A cell of an own yes/no field gives its yes/no value to the field and every other word to the listing's note, or asks by the whole cell — never drops text.

**Architecture:** A new split kind `yes-no` for own fields of kind `boolean`, chosen by `splitKindOf` and read by `planSplit`, so the preview, every batch and the last batch read it through the one door NT-C3 built. A pure reader `readYesNoPart` splits one part into the yes/no word (plus words of the field's name) and the rest; the whole-cell read of a boolean field asks instead of reading the first word when there is a rest.

**Tech Stack:** TypeScript, Vitest (unit + `vitest.db.config.ts`), Postgres lane DB, Playwright for the ui-check.

**Spec:** `docs/superpowers/specs/2026-12-21-nap-tep-co-khong-giu-chu-design.md`; contract `_acceptance/nap-tep-co-khong-giu-chu/contract.md` (approved 2026-12-22, Hỏi-1/2/3 as recommended); evals `_acceptance/nap-tep-co-khong-giu-chu/evals.yaml`.

## Global Constraints

- No new label, no new screen, no new question reason: the ask is `wrong-kind`, the note is joined with `NOTE_PARTS` (`split-write.ts`), the whole-cell rule is `noteRule` / `keepNoteWhole` (`table.ts`).
- `readYesNo` (`guess.ts:63`) keeps its signature and behaviour: column guessing (`guess.ts:325`) still uses it.
- `YES_WORDS` / `NO_WORDS` do not change.
- Field-name words (Hỏi-1): after the yes/no word, when EVERY folded word is a word of the folded field name, the cell reads as before; one other word sends the WHOLE tail to the note («có 2 ảnh» in «Có ảnh» → note «2 ảnh»).
- A part that does not start with a yes/no word never gives a value: «chủ nói có» and «chủ k nghe máy, có» ask `wrong-kind`.
- A cell holding personal data (`holdsPersonalPart`) never splits; its whole read asks.
- No migration; no restore of old listings (Hỏi-2). Tests and fixtures use `[Tên]` and `0900 000 0xx` only.
- Area declared to the supervisor: `src/modules/imports/{guess,cell-value,column-facts,split-cell,table}.ts`, `tests/db/nhap-tep-tach-o.db.test.ts`, `tests/nap-tep-ai-cho-qua.test.ts`, `ontology/entities/ImportRun.yaml`, the two new test files, `_acceptance/nap-tep-co-khong-giu-chu/`. A file outside it: ask G first (batch rule 31).
- DB cases (`tests/db/…`) run on the lane DB only when no other lane holds s4 on this machine, or through `may-phu` on a free mini slot.

## Review Focus

1. A yes/no word followed only by punctuation («có.», «x!»): reads as the bare word, no note — test in Task 1 (`punctuation-only tail`).
2. The field name with diacritics or case different from the cell («CÓ SỔ» in field «Có sổ»): words compare folded — test in Task 1.
3. A sale part first («đã bán, có sổ»): the sale comes out, «có sổ» reads — test in Task 2 matrix.
4. The same text in the preview and in the last batch of a field created from the file (`newField`): one kind, one outcome — Task 4 DB case per batch.
5. A cell asked by the whole text when the note overflows: the answer typed by a person reaches the listing; no answer leaves the key absent — Task 4.

---

### Task 1: `readYesNoPart` — read one part into value, read text and rest

**independent:** false (Tasks 2–5 use it) · **serves:** E1, E2

**Files:**

- Modify: `src/modules/imports/guess.ts` (after `readYesNo`, line 68)
- Test: `tests/nhap-tep-co-khong-giu-chu.test.ts` (new; `describe("readYesNoPart")`)

**Interfaces:**

- Produces: `export interface YesNoPart { value: boolean; read: string; rest: string }` and `export function readYesNoPart(raw: string, fieldName: string): YesNoPart | null` and `export function readYesNoWhole(raw: string, fieldName: string): boolean | null` (= value when `rest === ""`, else null).
- `read` and `rest` are substrings of `raw.trim()` as written; `read + gap + rest === raw.trim()` where gap is only spaces.

- [ ] **Step 1: Write the failing tests** — `it.each` over this table, each row one assertion on `readYesNoPart(raw, field)`:

| raw                  | field    | value | read          | rest               |
| -------------------- | -------- | ----- | ------------- | ------------------ |
| `có`                 | `Có sổ`  | true  | `có`          | ``                 |
| `k`                  | `Có sổ`  | false | `k`           | ``                 |
| `có ảnh`             | `Có ảnh` | true  | `có ảnh`      | ``                 |
| `chưa có ảnh`        | `Có ảnh` | false | `chưa có ảnh` | ``                 |
| `CÓ SỔ`              | `Có sổ`  | true  | `CÓ SỔ`       | ``                 |
| `có.`                | `Có sổ`  | true  | `có.`         | ``                 |
| `có 2 ảnh`           | `Có ảnh` | true  | `có`          | `2 ảnh`            |
| `có ảnh đẹp`         | `Có ảnh` | true  | `có`          | `ảnh đẹp`          |
| `Có, chủ k nghe máy` | `Có sổ`  | true  | `Có`          | `, chủ k nghe máy` |
| `chủ nói có`         | `Có sổ`  | null  |               |                    |
| ``                   | `Có sổ`  | null  |               |                    |

Note: `readYesNoPart` reads ONE part (Task 2 cuts the cell first, so it never passes a separator); on a whole cell the rest is the tail as written, separator included, and `readYesNoWhole("Có, chủ k nghe máy", "Có sổ")` must be `null`. Add `readYesNoWhole` cases: `("có ảnh","Có ảnh") → true`, `("có 2 ảnh","Có ảnh") → null`, `("Có, 0900 000 001","Có sổ") → null`, and a parity case: for every word of `YES_WORDS ∪ NO_WORDS`, `readYesNoWhole(w, "X") === readYesNo(w)`.

- [ ] **Step 2: Run and see them fail**

Run: `npx vitest run tests/nhap-tep-co-khong-giu-chu.test.ts -t readYesNo --coverage.enabled=false`
Expected: FAIL, `readYesNoPart is not a function`.

- [ ] **Step 3: Implement in `guess.ts`.** Work on the RAW trimmed text, never on folded positions: `fold` (`company-config/rules.ts:42`) collapses spaces and trims, so its indices do not map back. Find the first word with the separator pattern of `readYesNo` (`/[\s,.;:/-]+/`) run on the raw text; fold that one word and look it up in `YES_WORDS` / `NO_WORDS`; null when it is neither. The tail is the raw text after the word. Tail words = the tail split by the same pattern, empties dropped, each folded on its own. No tail word, or every tail word in the set of the folded field name's words → `read` = the whole trimmed text, `rest ""`. Otherwise `read` = the first word as written, `rest` = the tail with leading and trailing spaces trimmed.

- [ ] **Step 4: Run to pass** — same command, expected PASS.

- [ ] **Step 5: Commit** — `feat(imports): read a yes-or-no part with the rest it leaves`.

---

### Task 2: split kind `yes-no` and the whole read of a boolean field

**independent:** false (depends on Task 1; Tasks 3–5 depend on it) · **serves:** E1, E1b, E1c, E1d, E7

**Files:**

- Modify: `src/modules/imports/split-cell.ts` (`SplitKind`, `planSplit`)
- Modify: `src/modules/imports/column-facts.ts` (`splitKindOf`, `splitFacts`, new `ownFieldOf`)
- Modify: `src/modules/imports/cell-value.ts` (`splitOfText` passes the field name; `markWhole` boolean branch, line ~384)
- Create: `_acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh` (all cases E1–E7, as in NT-C3's bench: `passed`, `need`, `vt`, `vdb`; DB lane `a` port `5583`)
- Test: `tests/nhap-tep-co-khong-giu-chu.test.ts` (`describe("markTable yes-no matrix (E1)")`)

**Interfaces:**

- Consumes: `readYesNoPart`, `readYesNoWhole` (Task 1).
- Produces: `SplitKind = "closed" | "free" | "field" | "yes-no"`; `export function ownFieldOf(target: Target, layer: LayerView): { name: string; kind: string } | null` in `column-facts.ts` (the lookup `markWhole` does today: `layer.fields` by `custom` code, or `newField`); `splitKindOf(column: ColumnMatch, layer: LayerView): SplitKind | null` returns `"yes-no"` for an own field whose `ownFieldOf(...).kind === "boolean"`; `planSplit(raw, kind, reads, fieldName = "")`.

- [ ] **Step 1: Write the failing matrix test.** Build tables with `markTable` (as `tests/nhap-tep-tach-o.test.ts` does) with one own boolean field «Có sổ» (and «Có ảnh» for the field-name rows). Axes, written out before the code, one `expect.soft` per row naming the cell:
  - cell shapes: `có` · `có sổ` · `Có, chủ k nghe máy` · `có 2 ảnh, thiếu sổ` (field «Có ảnh») · `có 2 ảnh` (field «Có ảnh») · `Không, đã bán` · `có sổ, đã bán, chủ đi vắng` · `đã bán, có sổ` · `chủ nói có` · `chủ k nghe máy, có` · `rồi đấy`;
  - note home: file note column · company «Ghi chú» field · none (`note-no-field`) · too long (`note-too-long`, a note column already near the limit);
  - each row's expected outcome: field value, row note (joined with `NOTE_PARTS`), proposal, or question key `valueKey(col, cell)` with value null.
    Expected values: `có`/`có sổ` → true, no note, no question, mark identical to `markTable` at `51ea28c0a` (copy the expected marks from a run of the base commit into the test as literals); `Có, chủ k nghe máy` with a home → true + note «chủ k nghe máy»; without a home → question by the whole cell, value null; `có 2 ảnh` in «Có ảnh» → true + note «2 ảnh»; `Không, đã bán` → false + proposal `sold`; `có sổ, đã bán, chủ đi vắng` → true + proposal + note «chủ đi vắng»; `đã bán, có sổ` → true + proposal; `rồi đấy` → true + note «đấy» (with a home) or the whole-cell question (without); `chủ nói có` and `chủ k nghe máy, có` → no split, question `wrong-kind` by the whole cell, value null, whatever the note home. Pinned messages: `'yes-no rest lost: <cell>'` (rest neither in note nor asked), `'field-name words noted'`, `'yes-no guessed from inner word: <cell>'`, `'yes-no read without a question'`, `'status changed without a person'`.
- [ ] **Step 2: Run, see red** — `bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E1`; expected FAIL with `yes-no rest lost: Có, chủ k nghe máy`.
- [ ] **Step 3: Implement.**
  - `planSplit` `yes-no` branch: parts = `splitCell(raw)`; sale parts as today; the first non-sale part must give `readYesNoPart(part, fieldName)`; null → behave as `field` (sale out, else `{ split: false, why: "no-part-read" }`). Else `read` = its `read`, `note` = [its `rest` when non-empty, then every later non-sale part's text]. One part, empty rest, no sale → `{ split: false, why: "one-part" }`.
  - `splitFacts`: for `yes-no`, a cell counts as splitting (`many`) when it has ≥2 parts OR `readYesNoPart` leaves a rest; `planOf` passes the field name.
  - `splitOfText`: pass `ownFieldOf(target, ctx.layer)?.name ?? ""` to `planSplit`.
  - `markWhole` boolean branch: `value = readYesNoWhole(raw, field.name)`.
  - `chay.sh`: copy NT-C3's frame; cases `E1 E2 E4` → `vt tests/nhap-tep-co-khong-giu-chu.test.ts` (filtered `-t` by describe), `E3` → `vdb` on `tests/db/nhap-tep-co-khong-giu-chu.db.test.ts` plus `tests/db/nhap-tep-tach-o.db.test.ts -t "split thresholds"`, `E5` → `npx tsx _acceptance/nap-tep-co-khong-giu-chu/rang/quet-lop.ts`, `E7` → `vt` on the existing import tests listed in E7's `paths`. `need` every test file it names.
- [ ] **Step 4: Run E1 and E7 green** — `bash …/chay.sh E1` and `bash …/chay.sh E7`; expected `Tests N passed`, no failure. E7 may show only the NT-C3 DB row of Task 4 changing; any other changed expectation is a regression — stop and fix the code, not the test.
- [ ] **Step 5: Break-test (MEASURE-BIRTH-CLAUSE).** On a scratch copy: put `value = readYesNo(raw)` back in `markWhole` → E1 red `yes-no read without a question`; drop the note in the `yes-no` branch → red `yes-no rest lost`; read `chủ nói có` as true → red `yes-no guessed from inner word`. Restore; record the three red lines in `_acceptance/nap-tep-co-khong-giu-chu/evidence/pha-thu.md`.
- [ ] **Step 6: Commit** — `fix(imports): keep the rest of a yes-or-no cell in the note or ask`.

---

### Task 3: character count (E2) and personal data (E4), unit level

**independent:** true (after Task 2; Tasks 3, 4, 5 touch different files) · **serves:** E2, E4

**Files:**

- Test: `tests/nhap-tep-co-khong-giu-chu.test.ts` (`describe("char count (E2)")`, `describe("personal data (E4)")`)

**Interfaces:** Consumes `markTable` outcomes (Task 2); reads the yes/no cells of `tests/fixtures/nhap-excel/o-nhieu-nghia/o-nhieu-nghia.xlsx` and `nguon.csv` through the existing readers.

- [ ] **Step 1: Write E2.** A counter written in the test, not calling `splitCell`: drop the separator characters (`,` `;` line break, `/` not between digits, spaced dashes, standalone «và»), then check that the remaining characters of the cell appear, in order, exactly once across: the value text the column read, the field-name words, the note parts, the sale text, the whole-cell question. Print `cells=<n> chars=<n>`. Relation assert: field-name words carry text only when the note's part from the read part is empty, else red `field-name words split from note: <cell>`. Red messages: `char lost: <cell> <char>`, `char twice: <cell>`.
- [ ] **Step 2: Write E4.** The five variants of NT-C3 (`tests/nhap-tep-tach-o-du-lieu-nguoi.test.ts`) put in a yes/no cell (`Có, 0900 000 001`, `có, [Tên]`, the masked copy, …): no split, the whole cell asks, the row note holds no digit run of 9+ and no `[Tên]`; positive control `Có, chủ k nghe máy` splits. Red: `personal text in note`.
- [ ] **Step 3: Run** — `bash …/chay.sh E2` then `E4`; expected PASS. A red here is a Task 2 bug: fix the code there.
- [ ] **Step 4: Break-test** — remove the `personalPart` check in `splitOfText` on a scratch copy → E4 red `personal text in note`; append to `evidence/pha-thu.md`.
- [ ] **Step 5: Commit** — `test(imports): count every character of a yes-or-no cell`.

---

### Task 4: DB sweep through `/api/v1/imports` and Apply (E3, E3b, E4b)

**independent:** true (after Task 2) · **serves:** E3, E3b, E4b

**Files:**

- Create: `tests/db/nhap-tep-co-khong-giu-chu.db.test.ts` (reuse `setUp`, `world`, `asPerson` from `tests/db/nhap-tep-tach-o.db.test.ts` / `./bang-quyen-world` — import, do not copy)
- Modify: `tests/db/nhap-tep-tach-o.db.test.ts:368-371` — the «Có sổ riêng» row: `read: true` stays, the comment changes, and the case now expects «chủ k nghe máy» in the listing note.

**Interfaces:** Consumes the handlers `createImportsHandlers`, `BATCH_ROWS`, `listingIdOf`, `readInventory` as the NT-C3 DB test does.

- [ ] **Step 1: Write the cases.** `it.each` over shape × note home (file column, company field, none) × batch (ordinary, last) × field (existing own field, new field from the file), one `expect.soft` per cell named by its text. Read back each listing as the table owner: `custom_fields` holds the yes/no value; the note holds the rest; an unanswered whole-cell question leaves the key absent, an answered one holds the answer; an unaccepted sale proposal leaves the status as in the file. Personal-data axis: the five NT-C3 variants in both batches and both field kinds; the note holds no number or name; positive control without the number gets a note. Red on a scratch copy: the last batch reads the whole cell by first word → red naming the last-batch cell; drop `holdsPersonalPart` in the last batch → `personal text in note: <cell> lô cuối`.
- [ ] **Step 2: Check the slot, then run** — read `khoa/*/chu.json` of the batch; with s4 held by another lane on this machine, run through `may-phu` on a free mini slot. `bash …/chay.sh E3`; expected PASS, and the NT-C3 «split thresholds» case green with the new expectation.
- [ ] **Step 3: Commit** — `test(imports): read yes-or-no cells back from the listing in both batches`.

---

### Task 5: class sweep of own-field kinds (E5)

**independent:** true (after Task 2) · **serves:** E5

**Files:**

- Create: `_acceptance/nap-tep-co-khong-giu-chu/rang/quet-lop.ts` (runs `markTable` in-process; no DB)
- Create: `_acceptance/nap-tep-co-khong-giu-chu/evidence/quet-lop-kieu-truong.md` (the table it prints, pasted)

- [ ] **Step 1: Write the script.** One table with an own field of each kind (text, number, date, single_select, boolean), cells `<value>, <extra>` and `<value> <extra>`; print one line per kind and shape: `<kind> <shape> → field|note|question|lost`, exit 1 when any line is `lost`.
- [ ] **Step 2: Run** — `bash …/chay.sh E5`; expected exit 0, no `lost` (measure of 21/12: number and date ask, text keeps the whole text).
- [ ] **Step 3: Break-test** — make the boolean branch read by the first word again on a scratch copy → the boolean line prints `lost`, exit 1; append to `evidence/pha-thu.md`. A kind other than boolean printing `lost` on the real code is in scope (AC-7): fix it in this row and add its case to Task 2's matrix.
- [ ] **Step 4: Commit** — `test(imports): sweep every own-field kind for dropped text`.

---

### Task 6: ontology, UI fixture, wiki, full check

**independent:** false (last) · **serves:** E6, E7, every eval through `make check`

**Files:**

- Modify: `ontology/entities/ImportRun.yaml` rule `cell-split` (line 85): add «An own yes-or-no field reads the yes-or-no word, with the words of the field's name that follow it; any other text after it goes to the note, even without a separator, or the cell asks as a whole.» and replace «A cell with no separator … reads exactly as before the split» by «… except a yes-or-no cell, above».
- Create: `tests/fixtures/nhap-excel/co-khong/co-ghi-chu.csv` and `khong-ghi-chu.csv` (header row with «Có sổ» and, in the first, «Ghi chú»; one row each with «Có, chủ k nghe máy»; `[Tên]`/`0900 000 0xx` only) and a line in `tests/fixtures/nhap-excel/NGUON.md`.
- Wiki: `make log m="fix(imports): yes-or-no cells keep their text — nap-tep-co-khong-giu-chu"`.

- [ ] **Step 1:** Edit the ontology rule; run `make ontology`; expected green (run `make gen` only if it says generated code is stale).
- [ ] **Step 2:** Add the two fixtures; check one by hand on the dev server of this worktree (not `preview_start`, which runs the root checkout): upload `co-ghi-chu.csv` → «Có» in the field column, «chủ k nghe máy» in the note column; `khong-ghi-chu.csv` → a question for the cell. This is only a smoke check; E6 is graded in S4.
- [ ] **Step 3:** `node tools/typecheck_own.mjs` then `make check`; expected green. A red outside the area: report to G, do not widen the area alone.
- [ ] **Step 4: Commit** — `docs(imports): yes-or-no cells in the cell-split rule`, then set `status: implemented` in the contract in the S4 hand-off commit (feature-loop S3 step 3).
