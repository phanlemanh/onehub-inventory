# nap-tep-ai-siet-bai-canh (row NT-K2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every test that guards what the column guess sends to Claude goes red, naming the break, when the rule it
guards is broken; «Ghi chú / Note» leaves as typed in a column name; two send rules are written in the ontology; undo of
an import with 1,600 pending units takes at most 15 s with the same result as today.

**Architecture:** Test-side changes carry most of the row: an independent list or a list built from the real call
replaces every hand list that read the rule's own table, and each tightened check is a pure function that
`tests/nap-tep-ai-siet-bai.test.ts` also runs on a broken subject. Two product changes: `headerToSend` lets one plain
header word stand after an honorific (`redactCell` unchanged, Hỏi-3), and `undoImport` retires pending units with one
statement instead of one per unit. The bench `rang/chay.sh` runs each eval and the tree-copy break trials.

**Tech Stack:** TypeScript, Node 24, Vitest (unit + `vitest.db.config.ts`), Postgres with forced row rules, Python YAML
loader of `tools/repo_ontology.py`, bash + `git worktree` for tree copies.

**Spec:** `docs/superpowers/specs/2026-12-18-nap-tep-ai-siet-bai-canh-design.md` · contract
`_acceptance/nap-tep-ai-siet-bai-canh/contract.md` (approved 2026-12-19) · evals `evals.yaml` (E1–E9) · owner's answers
`decisions.jsonl` line `d-20261219T002017Z-15`.

## Global Constraints

- Branch base for every «before» copy and every base-tree run: `9e3f87bca` (merge base with `origin/main`, the commit the
  contract read). Record it in each generated file.
- Hỏi-1: undo of 1,600 pending units ≤ 15 s on the lane's Postgres, and t(1,600) / t(400) ≤ 6.
- Hỏi-2: no real AI call. Every command runs with `ANTHROPIC_API_KEY=` empty. The person-name proof is a machine test
  against a copy generated from the base commit, in both column names and cells.
- Hỏi-3: the honorific exception applies in `headerToSend` only. `redactCell` returns byte-identical output to the base
  for every input.
- Pinned red messages (contract wording): `original word survived`, `masked a header word`, `word without a source: Hoa`;
  every other red names the surname, sign + slot, digit, outcome (`ColumnWhy`), rule id, file, role or pending unit.
- No migration expected. If E7 shows one is needed, ask G for the number (054, 056, 057, 058 are held). Migration file
  names and header comments stay Vietnamese.
- Do not touch `_acceptance/nap-tep-ai-de-xuat/**` (NT-E record, signed). No new label, no screen.
- Test data: `[Tên]`, `0900 000 0xx`, «Mẫu», «Thử». No real person.
- Every temp dir in TypeScript comes from `tests/support/temp-dir.ts` `tempDir()` (repo guard).
- DB runs (E7, E8, E9) take `DB_LANE`/`DB_PORT` from the environment of the machine that runs them; heavy runs (E7, the
  base-tree runs) go to the mini or M6-01, never to the Studio while another lane holds s4. `docker ps` for the lane
  container before every DB run.
- Light type check is `node tools/typecheck_own.mjs`, stricter than `tsc -p .`.
- Merge order (G, 18/12): this row merges before `nap-tep-so-dien-thoai-trong-o` (shares `redact.ts`, `store.ts`,
  `ImportRun.yaml`).

## Review Focus

1. A column name typed bare or in capitals («Ghi chu / Note», «GHI CHÚ / NOTE», «ghi chu/note») goes out as typed, like
   the marked form: the bare-honorific pattern of `send-rule.ts` must take the same exception (Task 3, five ways of
   writing over every fixture name).
2. A plain word followed by a name («Ghi chú / Note Mẫu», «chú Note Thử») still masks the name: the exception holds only
   when the whole run after the honorific is one plain word (Task 3).
3. A word added to `HEADER_PLAIN_WORDS` that is also a given name or a surname («Long», «An») would open «chú Long» in a
   column name: the test asserts the set meets none of the 245 names or the surnames, folded (Task 3).
4. An import whose learned pending units are none, repeated, or not shaped like a uuid (rows written before the column
   was typed) undoes with 200 and the same result, never 500 from a `::uuid[]` cast (Task 7).
5. The fixture reader dropping a file in silence would shrink «227 names» to fewer: the builder counts files read and
   names every unread file; the count of names is printed and pinned as at least 227 (Task 3).

## Order, files shared, waits

| Task                             | Serves | Shares files with                                                  | independent |
| -------------------------------- | ------ | ------------------------------------------------------------------ | ----------- |
| 1 Surnames                       | E1     | 2, 3, 5, 6, 8 (`siet-bai.test.ts`, support), 4 (`de-xuat.test.ts`) | false       |
| 2 Separators, numerals           | E2     | 1, 3 (`redact.ts`), 5, 6, 8                                        | false       |
| 3 Column names, «Ghi chú / Note» | E3, E9 | 1, 2, 5                                                            | false       |
| 4 20 outcomes                    | E4     | 1 (`de-xuat.test.ts`)                                              | false       |
| 5 Word sources                   | E5, E9 | 1, 2, 3, 6, 8                                                      | false       |
| 6 Two rules in the ontology      | E6     | 1, 2, 5, 8 (`siet-bai.test.ts`)                                    | false       |
| 7 Undo                           | E7, E9 | none                                                               | true        |
| 8 Permission paths               | E8     | 1, 2, 5, 6                                                         | false       |
| 9 Bench and record               | E1–E9  | all                                                                | false       |

Recommended order: 1 → 2 → 3 → 5 → 4 → 6 → 8 → 9, with 7 in parallel on the mini from the start (it is the long pole:
base-tree timing run ≈ 6 min, three sizes, two companies). Before Task 9 starts, send G the one-line measure notes of
«Open points» A5, A6, A7 (rule 44: tighter measure or run-only fix, no new Gate 1 card).

## File map

- Create `tests/nap-tep-ai-siet-bai.test.ts` — one `describe` per AC: the in-test break trials of AC-1, AC-3, AC-5;
  the tightened checks of AC-2 (real and broken); the YAML reader of AC-6; the permission-paths builder of AC-8.
- Create `tests/support/siet-bai.ts` — pure checkers shared by a real-run file and the break file: `surnameLeaks`,
  `sentHeadersOfFixtures`, `headerChanges`, `wordsWithoutSource`. Each returns failure messages; `[]` is green.
- Modify `tests/nap-tep-ai-de-xuat.test.ts` — redaction block calls `surnameLeaks`; «columns sent» becomes a `Record`.
- Modify `tests/nap-tep-ai-cho-qua.test.ts` — (b5) takes names from the real call; (b7) also checks the three other
  lists; new (b5) block against the base copy.
- Modify `tests/nap-tep-ai-ro-ri.test.ts` — (c) reader builds its field words from `ontology/labels.yaml`.
- Modify `src/modules/imports/redact.ts` — export `NUMBER_GAP`; `redactText(raw, opts)` with `redactCell` unchanged.
- Modify `src/modules/imports/send-rule.ts` — `headerToSend` passes the plain-word exception.
- Modify `src/modules/imports/known-words.ts` — `HEADER_PLAIN_WORDS`; header comment updated (every list now has a test).
- Modify `src/modules/imports/store.ts` — `undoImport` pending-unit step.
- Modify `ontology/entities/ImportRun.yaml` — two rules.
- Create `tests/db/hoan-tac-lan-nhap-lon.db.test.ts` — E7.
- Create `tests/fixtures/nhap-excel/ten-nguoi-truoc-sua.json` — base copy for AC-3 (generated, never hand-edited).
- Create `_acceptance/nap-tep-ai-siet-bai-canh/rang/chay.sh`, `rang/ban-chep-truoc.ts`, `rang/hoan-tac-goc.json`.
- Modify `wiki/entities/import-run.md`; one `make log` entry.

---

### Task 1: Sixteen surnames, three typings, both halves of the mask (AC-1)

Serves E1 · `independent: false`

**Files:**

- Create: `tests/support/siet-bai.ts`, `tests/nap-tep-ai-siet-bai.test.ts`
- Modify: `tests/nap-tep-ai-de-xuat.test.ts` (inside `describe("redaction")`)
- Source touched only if the matrix finds a real leak: `src/modules/imports/redact.ts`

**Interfaces:**

- Produces in `tests/support/siet-bai.ts`:
  - `export const SURNAMES_16: readonly string[]` — written in the file, the 16 of the contract, not read from `redact.ts`.
  - `export const HONORIFICS_ALL: readonly string[]` — the 13 of `name-forms.ts` `HONORIFICS` plus `mr ms mrs a. c.`.
  - `export function surnameLeaks(redact: (raw: string) => string, surnames?: readonly string[]): string[]`
  - `export function surnameListMismatch(rule: readonly string[]): string[]`

- [ ] **Step 1: Write the checks and the failing real run.** `surnameListMismatch(VIET_SURNAMES)` compares two ways and
      returns `surname missing from the rule: <s>` / `surname not in the test list: <s>`. `surnameLeaks` builds, for each
      surname × typing (title «Nguyễn», capitals «NGUYỄN», bare «Nguyen» via `withoutMarks`) × {alone `${s} Mẫu`, after
      each honorific in three cases `${h} ${s} Mẫu`, in a sentence `gọi ${h} ${s} Mẫu trước 9h`}, the output of `redact`;
      a case fails with `not masked: <surname> (<typing>) «<input>»` when `[Tên]` is absent, and with
      `original word survived: <word> «<input>» → «<output>»` when any folded word of the name (`fold`, word by word) is still
      in the folded output. In `de-xuat.test.ts`:

```ts
it("masks each of the sixteen surnames, typed three ways, alone and after every honorific", () => {
  expect(surnameListMismatch(VIET_SURNAMES)).toEqual([]);
  const leaks = surnameLeaks(redactCell);
  expect(leaks.slice(0, 10), `${leaks.length} leak(s)`).toEqual([]);
});
```

- [ ] **Step 2: In-test breaks.** In `siet-bai.test.ts`, `describe("AC-1 break trials")`:

```ts
expect(surnameListMismatch(VIET_SURNAMES.filter((s) => s !== "Phạm"))).toEqual([
  "surname missing from the rule: Phạm",
]);
expect(surnameLeaks((s) => redactCell(s).replace("[Tên]", "[Tên] Mẫu"))[0]).toMatch(
  /^original word survived: mẫu/,
);
```

Also print the case count (`console.info("[E1] <n> ca")`) and pin it from the first run, so a matrix that shrinks fails.

- [ ] **Step 3: Run.** `ANTHROPIC_API_KEY= npx vitest run --coverage.enabled=false tests/nap-tep-ai-de-xuat.test.ts tests/nap-tep-ai-siet-bai.test.ts -t "sixteen surnames|AC-1"`.
      Expected: green on today's rule (all 16 are listed). If a typing leaks (a real hole), stop, record it in the PR, fix
      `redact.ts` within this task, and rerun.
- [ ] **Step 4: Commit** `test(imports): ask the redaction of all sixteen surnames, three typings, and both halves of the mask`.

### Task 2: Separators at every slot, numeral values from the engine (AC-2)

Serves E2 · `independent: false`

**Files:**

- Modify: `src/modules/imports/redact.ts` (export only; no behaviour change)
- Modify: `tests/nap-tep-ai-siet-bai.test.ts` (`describe("AC-2 …")`, real and break runs both here)

**Interfaces:**

- Produces in `redact.ts`: `export const NUMBER_GAP = "[^\\p{L}0-9]";` and `NOT_LETTER_OR_DIGIT` becomes `NUMBER_GAP`
  (same string, so `DIGIT_RUN` is unchanged).
- Produces in the test: `gapLeaks(redact, gaps: readonly string[]): string[]`,
  `gapCategoryMismatch(gapSource: string): string[]`, `numeralMisreads(redact): string[]`.

- [ ] **Step 1: Write the failing tests.**
  - Independent list `GAPS`: the printable ASCII signs, `\t     　 – — ‒ − · • ‧ ／ ＿`, `\n`, `​`, `́`,
    `📞` — written in the test.
  - `gapLeaks`: for phone `0900|000|012`, account `0071|0001|23456`, each sign of `GAPS` at slot 1 and slot 2 (other
    slot joined plain): want `[SĐT]` / `[STK]`, else `gap not read: <JSON sign> at slot <k> of <phone|account>`.
    Positive controls with each sign: `75${sign}5` and `A${sign}12${sign}05` come back as written, else
    `control masked: <input>`.
  - Two ways with the rule's gap: (a) every sign of `GAPS` matches `new RegExp(NUMBER_GAP, "u")`; (b)
    `gapCategoryMismatch(NUMBER_GAP)` walks every code point but the surrogates, collects the General Categories
    (`\p{gc=…}` probes) of those the class accepts, and compares with the test's own statement «every category but the
    five letter ones (Lu Ll Lt Lm Lo)» — message `gap category differs: <gc>`. A class narrowed by one sign is caught by
    (a) and `gapLeaks`, a category gained or lost by (b).
  - `numeralMisreads`: for every `\p{N}` code point not `[0-9]`, the independent value is (in order) the run-of-ten rule
    over `\p{Nd}`; the digits of `ch.normalize("NFKC")` with signs stripped (⑩ → 10, ⑴ → 1, 🄁 → 0); a Roman numeral read
    from NFKC letters (Ⅻ → 12); else the hand anchor table `ANCHORS` for the blocks people type (U+2776–2793 dingbat
    circled, U+24EB–24FF, U+3007 〇), written from the Unicode charts in the test. A numeral with none of these is asked
    only to be masked whole (the existing generated test does that). `redact(`a${ch}b`)` must read `a<value>b` (or
    `a[STK]b` from nine digits); message `numeral misread: U+<hex> <ch> want <v> got <out>`. Never import
    `unicode-numerals.ts`. Print counts by source (today: 760 decimal, 142 NFKC, 32 Roman, the anchors).
- [ ] **Step 2: In-test breaks** (subject passed in, source untouched):
      `gapLeaks((s) => redactCell(s.replaceAll("/", "x")), GAPS)` → contains `gap not read: "/" at slot 1 of phone`;
      `gapCategoryMismatch("[^\\p{L}0-9\\p{Pd}]")` → `["gap category differs: Pd"]`;
      `numeralMisreads((s) => redactCell(s.replace("❶", "2")))` → first message names `U+2776 ❶`. The rule-table breaks
      (a sign taken out of the class, a digit skewed in `unicode-numerals.ts`) are tree-copy breaks of Task 9.
- [ ] **Step 3: Run.** `ANTHROPIC_API_KEY= npx vitest run --coverage.enabled=false tests/nap-tep-ai-siet-bai.test.ts -t "AC-2"` — green;
      `node tools/typecheck_own.mjs` — green.
- [ ] **Step 4: Commit** `test(imports): try every gap at every slot, and read numeral values without the rule's table`.

### Task 3: Every column name the fixtures send; «Ghi chú / Note» as typed (AC-3)

Serves E3, E9 · `independent: false`

**Files:**

- Modify: `src/modules/imports/redact.ts`, `src/modules/imports/send-rule.ts`, `src/modules/imports/known-words.ts`
- Modify: `tests/nap-tep-ai-cho-qua.test.ts` (`describe("what a column name may send")`)
- Modify: `tests/support/siet-bai.ts`, `tests/nap-tep-ai-siet-bai.test.ts`
- Create: `_acceptance/nap-tep-ai-siet-bai-canh/rang/ban-chep-truoc.ts`, `tests/fixtures/nhap-excel/ten-nguoi-truoc-sua.json`

**Interfaces:**

- Produces in `redact.ts`:
  - `export interface RedactOptions { plainAfterHonorific?: (run: string) => boolean }`
  - `export function redactText(raw: string, opts?: RedactOptions): string` — `redactCell(raw)` is `redactText(raw)`.
    In the `AFTER_HONORIFIC` replacer: keep the match as typed when `opts?.plainAfterHonorific?.(name)` is true, where
    `name` is the match minus its honorific; otherwise `${honorific}[Tên]` as today.
- Produces in `known-words.ts`: `export const HEADER_PLAIN_WORDS: readonly string[]` (folded; starts as `["note"]`,
  grows only by what Step 2 shows, each word with a source in Task 5).
- `send-rule.ts`: `headerToSend` calls `redactText(header, { plainAfterHonorific: isPlainHeaderWord })` and the
  `AFTER_BARE_HONORIFIC` replacer takes the same exception; `const isPlainHeaderWord = (run: string) => !/\s/.test(run.trim()) && PLAIN.has(fold(run))`.
- Produces in `tests/support/siet-bai.ts`:
  - `export async function sentHeadersOfFixtures(): Promise<{ files: number; unread: string[]; sent: { file: string; typed: string; sent: string }[] }>`
    — every `.csv`/`.xlsx` under `tests/fixtures/nhap-excel/` and `evals/nap-tep-ai/`, read by `readTable`, columns by
    `asPersonMeetsIt` (key from `evals/nap-tep-ai/dap-an.json` or `tieu-de/dap-an.json` when present), call by
    `callsFor`; `typed` is `t.headers[index]`, `sent` is the header the fake client received.
  - `export const DECLARED_PERSON_HEADERS: Record<string, string>` — header → why it carries a person (today the two
    `CO ANH CHUA` forms of (b5)).
  - `export function headerChanges(pairs: readonly { file: string; typed: string; sent: string }[], declared: Record<string, string>): string[]`
    → `masked a header word: <file> «<typed>» → «<sent>»` for each pair that changed and is not declared.
  - `export function copyDifferences(cases: Record<string, { cell: string; header: string }>, cell: (s: string) => string, header: (s: string) => string): string[]`
    → `cell differs: «<input>» <want> → <got>` / `header differs: …`.

- [ ] **Step 1: Write the failing tests in `cho-qua.test.ts`.**
  - Replace the hand list `SENT_HEADERS` (29) by `sentHeadersOfFixtures()`; keep the five ways of writing over the
    distinct `typed` names. Assert `unread` is the pinned list of files the reader refuses (name each), `sent.length ≥ 227`,
    print `[E3] <files> tệp · <n> tên cột`, and `headerChanges(...)` is `[]` with `declared` holding only headers that
    really carry a person (expected: the two `CO ANH CHUA` forms stay declared as today; each entry has a reason).
  - `for (const h of ["Ghi chú / Note", "Ghi chú/Note", "Ghi chú - Note"]) it(\`(b5) «${h}» goes out as typed\`, …)`.
  - Review Focus 2: `["Ghi chú / Note Mẫu", "Ghi chú / [Tên] Mẫu"]`, `["chú Note Thử", "chú [Tên]"]` go out masked.
  - Review Focus 3: `HEADER_PLAIN_WORDS` meets no `fold` of `PERSON_WORDS` or `name-forms` `SURNAMES` → message
    `header plain word is a name: <w>`.
- [ ] **Step 2: Run, see red.** `ANTHROPIC_API_KEY= npx vitest run --coverage.enabled=false tests/nap-tep-ai-cho-qua.test.ts -t "column name"`.
      Expected: `masked a header word: evals/nap-tep-ai/d-08.csv «Ghi chú / Note» → «Ghi chú / [Tên]»`, and any other
      over-masked fixture name. Save the output to `_acceptance/nap-tep-ai-siet-bai-canh/evidence/do-truoc-e3.txt`.
- [ ] **Step 3: Generate the base copy.** `rang/ban-chep-truoc.ts` (run with `npx tsx`) imports `redactCell` and
      `headerToSend` of the tree it runs in, and `PERSON_WORDS`, `HONORIFICS`, `SURNAMES`, `withoutMarks` of
      `tests/support/name-forms.ts`; writes `{ base: "<sha>", cases: { [input]: { cell, header } } }`, one case per line,
      for: each of the 245 words and each word of the header dictionaries that is also one of them (computed: folded words
      of `HEADER_PHRASES`, `HEADER_FOLDED`, `WORD_GROUPS` phrases ∩ folded `PERSON_WORDS`; expect «Nam», «Đông» at least),
      in the forms alone, `Nguyễn ${w}`, and, for every honorific `h`, `${h} ${w}`, `${capitalised(h)} ${w}`,
      `${h.toUpperCase()} ${w.toUpperCase()}` and the bare form of each. Run it on a tree at `9e3f87bca` (Task 9 helper `cay`, or by hand: `git worktree add --detach <tmp> 9e3f87bca`
      plus `cp -cR node_modules`), output to `tests/fixtures/nhap-excel/ten-nguoi-truoc-sua.json`. Never edit it by hand.
- [ ] **Step 4: Write the test against the copy.** In `cho-qua.test.ts`:

```ts
it("(b5) masks every name the base masked, in column names and in cells, the same way", async () => {
  const { base, cases } = JSON.parse(
    readFileSync(join(FIXTURES, "ten-nguoi-truoc-sua.json"), "utf8"),
  );
  expect(base).toBe("9e3f87bca");
  const differs = copyDifferences(cases, redactCell, headerToSend);
  expect(differs.slice(0, 10), `${differs.length} case(s)`).toEqual([]);
  expect(Object.keys(cases).length).toBeGreaterThan(245 * 13);
});
```

- [ ] **Step 5: Implement** `redactText`, `HEADER_PLAIN_WORDS = ["note"]` and the `headerToSend` exception. Add a word
      to `HEADER_PLAIN_WORDS` only when Step 2 shows a fixture name over-masked by it and it is no name (Review Focus 3).
      Update the header comment of `redact.ts` (the declared limits) and of `known-words.ts`.
- [ ] **Step 6: In-test breaks** in `siet-bai.test.ts` `describe("AC-3 break trials")`, on the same builder:
      `headerChanges(sent.map((p) => ({ ...p, sent: headerToSend(p.typed).replace("Note", "[Tên]") })), DECLARED_PERSON_HEADERS)`
      → contains `masked a header word: evals/nap-tep-ai/d-08.csv «Ghi chú / Note» → «Ghi chú / [Tên]»`;
      `copyDifferences(cases, (s) => redactText(s, { plainAfterHonorific: () => true }), headerToSend)` → contains a
      `cell differs: «chú Nam»` line.
- [ ] **Step 7: Run.** `ANTHROPIC_API_KEY= npx vitest run --coverage.enabled=false tests/nap-tep-ai-cho-qua.test.ts tests/nap-tep-ai-siet-bai.test.ts tests/nap-tep-ai-de-xuat.test.ts tests/nap-tep-ai-ro-ri.test.ts`
      — green (the leak suite must stay green with the rule change: E9).
- [ ] **Step 8: Commit** `fix(imports): send a plain word after an honorific as typed in a column name, never in a cell`.

### Task 4: Twenty outcomes declared by type (AC-4)

Serves E4 · `independent: false`

**Files:**

- Modify: `tests/nap-tep-ai-de-xuat.test.ts` (`describe("columns sent")`)

**Interfaces:**

- Consumes: `columnsToAsk(columns, rows)`, `type ColumnWhy` (20 values, `mark.ts:56`).
- Produces in the test file: `const ANSWER = { … } satisfies Record<ColumnWhy, "sent" | "kept">`.

- [ ] **Step 1: Write the table and the matrix.** `ANSWER` holds all 20 outcomes: `sent` for `value-tie header-hint
unknown target-retired new-field code-part field-overflow`; `kept` for the other 13, among them `same-target`,
      `no-unit-column`, `field-refused`. Replace the two hand arrays by one loop over `Object.entries(ANSWER)`:

```ts
for (const [why, answer] of Object.entries(ANSWER) as [ColumnWhy, "sent" | "kept"][])
  it(`${answer === "sent" ? "sends" : "never sends"} a column the tiers left as ${why}`, () =>
    expect(
      columnsToAsk([col(0, why)], rows).map((c) => c.why),
      `outcome answered wrong: ${why}`,
    ).toEqual(answer === "sent" ? [why] : []));
it("declares all twenty outcomes", () => expect(Object.keys(ANSWER)).toHaveLength(20));
```

- [ ] **Step 2: Run.** `ANTHROPIC_API_KEY= npx vitest run --coverage.enabled=false tests/nap-tep-ai-de-xuat.test.ts -t "columns sent"` and
      `node tools/typecheck_own.mjs` — green (three new cases included).
- [ ] **Step 3: Commit** `test(imports): declare the answer of every column outcome in a typed table`.

The two breaks of E4 (send `same-target` in `columnsToAsk`; drop a row of `ANSWER` → type check red with the missing key)
are tree-copy breaks in Task 9: a type error cannot be a `make test` case.

### Task 5: Every word sent as typed has a source outside its list (AC-5)

Serves E5, E9 · `independent: false`

**Files:**

- Modify: `tests/support/siet-bai.ts`, `tests/nap-tep-ai-cho-qua.test.ts` (`describe("where the words come from")`),
  `tests/nap-tep-ai-ro-ri.test.ts` ((c) reader), `tests/nap-tep-ai-siet-bai.test.ts`
- Modify: `src/modules/imports/known-words.ts` (comment only, unless a word has no source and must go)

**Interfaces:**

- Produces: `export function wordsWithoutSource(list: string, words: readonly string[]): string[]` → `word without a source: <w>`.
  Sources: `pref`, `lease`, `en`, `alt` of `ontology/labels.yaml` concepts and the ontology's value names (read with the
  same Python loader as `withoutSource` in `cho-qua.test.ts`), compared lower-case, with and without marks; else a line
  of `REASONS: Record<string, string>` written in `siet-bai.ts` (e.g. `"ghi chú"`: the note column every sheet has;
  `"dt"`, `"pn"`: folded abbreviations with no vowel; `"note"`: English name of the note column).

- [ ] **Step 1: Write the failing tests** in `cho-qua.test.ts`:

```ts
for (const [name, words] of [
  ["HEADER_PHRASES", HEADER_PHRASES],
  ["NUMBER_FIELD_WORDS", NUMBER_FIELD_WORDS],
  ["HEADER_PLAIN_WORDS", HEADER_PLAIN_WORDS],
] as const)
  it(`(b7) every word of ${name} has a source outside the list`, () =>
    expect(wordsWithoutSource(name, words)).toEqual([]));
```

Print counts by list. In `siet-bai.test.ts`: `wordsWithoutSource("NUMBER_FIELD_WORDS", [...NUMBER_FIELD_WORDS, "Hoa"])`
→ `["word without a source: Hoa"]`; and a static check that `tests/nap-tep-ai-ro-ri.test.ts` neither imports nor names
`NUMBER_FIELD_WORDS` → `leak reader reads the rule: NUMBER_FIELD_WORDS`.

- [ ] **Step 2: Run, see red** on the leak-reader check (it imports `NUMBER_FIELD_WORDS` today) and on any word with no
      source.
- [ ] **Step 3: Change the (c) reader.** In `ro-ri.test.ts`, build the field words of `SAFE_FOLDED` from the labels of
      the concepts `ListPrice ClosePrice LivingArea BedroomsTotal Floor` (codes written in the test) plus `dt`, `pn`, read
      through the Python loader; remove the `NUMBER_FIELD_WORDS` import. Do not touch checks (a), (b), (d), (e) or any break.
      Add a `REASONS` line for each word Step 2 showed without a source, or drop the word from `known-words.ts` if it has
      none (then rerun Task 3's base-copy check).
- [ ] **Step 4: Run.** `ANTHROPIC_API_KEY= npx vitest run --coverage.enabled=false tests/nap-tep-ai-cho-qua.test.ts tests/nap-tep-ai-ro-ri.test.ts tests/nap-tep-ai-siet-bai.test.ts` — green.
- [ ] **Step 5: Commit** `test(imports): give every word sent as typed a source outside its own list`.

### Task 6: The two send rules in the ontology (AC-6)

Serves E6 · `independent: false`

**Files:**

- Modify: `ontology/entities/ImportRun.yaml` (`rules`), `tests/nap-tep-ai-siet-bai.test.ts`

**Interfaces:**

- Two rules, each `id`, `description`, `implemented_in` (one path: `tools/wiki_lint.py:174` reads it as one string) and a
  new key `functions: [<path>#<name>]`:
  - `ai-send-allow-list` — `implemented_in: src/modules/imports/send-rule.ts`; functions
    `src/modules/imports/send-rule.ts#valuesToSend`, `#headerToSend`, `#isHeaderRowSure`,
    `src/modules/imports/redact.ts#redactCell`, `#isPersonHeader`. Description says what the code does: a cell leaves as
    typed only when the whole cell is a number, date, code, value phrase of a closed set or field word with its number,
    otherwise `[chữ]`; at most 8 values of 60 characters; a person column sends no value; a column name is masked by the
    name rule, and one plain header word after an honorific stays (Hỏi-3); no call without a sure header row.
  - `named-number-column-measure` — `implemented_in: src/modules/imports/guess.ts`; functions `#sureMeasure`,
    `#measureNamed`. Description: a column of numbers is the price or the area only when its name holds a word of the
    measure and every other word keeps that meaning; a name that says both is neither; the size of the numbers never
    decides.
- `make gen`: `tools/ontology_codegen.py` does not read entity `rules`, so `src/generated/ontology.ts` does not change
  (verify with `make gen && git status --short src/generated`; if it does change, ask G before committing it).

- [ ] **Step 1: Write the failing test** `describe("AC-6 the send rules in ImportRun.yaml")`: load the YAML with the
      Python loader; `ruleProblems(yaml, root)` returns `rule missing: <id>` for each of the two ids absent,
      `implemented_in not found: <id> <path>`, `function not declared: <id> <path>#<name>` (file text has
      `function <name>` or `const <name>`), `files differ: <id>` when the set of files of `functions` is not
      `{send-rule.ts, redact.ts}` / `{guess.ts}`. In-test breaks: the same function on a YAML object with `implemented_in`
      set to `src/modules/imports/nowhere.ts` → names it; with `named-number-column-measure` removed → names it.
- [ ] **Step 2: Run, see red** (`rule missing: ai-send-allow-list`, `rule missing: named-number-column-measure`).
- [ ] **Step 3: Write the two rules** in `ImportRun.yaml`.
- [ ] **Step 4: Run.** `make ontology` (no new warning for ImportRun) and
      `npx vitest run --coverage.enabled=false tests/nap-tep-ai-siet-bai.test.ts -t "AC-6"` — green.
- [ ] **Step 5: Commit** `docs(ontology): write the AI send rule and the named number column rule of ImportRun`.
      The PR description says this records business meaning (AGENTS).

### Task 7: Undo retires pending units in one statement (AC-7)

Serves E7, E9 · `independent: true`

**Files:**

- Create: `tests/db/hoan-tac-lan-nhap-lon.db.test.ts`, `_acceptance/nap-tep-ai-siet-bai-canh/rang/hoan-tac-goc.json`
- Modify: `src/modules/imports/store.ts` (`undoImport`, lines 734–765)

**Interfaces:**

- `undoImport(c: Queryable, runId: string, by: string): Promise<UndoResult>` — signature and `UndoResult` unchanged.
- New pending step, one statement, ids filtered to uuid shape and de-duplicated first:

```sql
update company_pending_units p set retired_at = now()
 where p.id = any($1::uuid[]) and p.retired_at is null and p.unit_key is null
   and not exists (select from listing_pending_units x where x.pending_unit_id = p.id)
```

`retired += rowCount`. Skip the query when the list is empty. Ids that are not uuid-shaped matched nothing before
(`id::text = $1`) and match nothing now.

- Test world: `world()` of `tests/db/bang-quyen-world.ts` and `createImportsHandlers` as in
  `tests/db/nhap-excel.db.test.ts:62-100`, written inside the new file (no new support file: E7 `paths`). Undo goes
  through `e.h.undo(req(\`${URL_}/${id}/undo\`, "POST", {}, cookie))` under the API role.
- `normalise(result, runId)`: listing ids → row numbers via `listingIdOf(runId, row)`; pending units → `raw_code`;
  output `{ removed: number[], kept: number[], keptCodes: string[], retired: number, retiredCodes: string[], liveCodes: string[] }`.

- [ ] **Step 1: Write the test, three blocks.**
  - `it("undoes a small import exactly as the code before the fix did")`: one import of 6 rows outside the catalog —
    3 plain pending units, 1 also carried by an open listing of a second import, 1 matched to the catalog (owner sets
    `unit_key`), 1 listing edited to version 2 (kept). `HOAN_TAC_GHI=<path>` writes `normalise(...)` with the commit sha;
    otherwise the test compares with `rang/hoan-tac-goc.json` and names each pending unit that differs
    (`undo differs: <raw_code> …`).
  - `it("undoes 400, 800 and 1,600 pending units within the limits of Hỏi-1")`: three imports of N rows (batches of
    `BATCH_ROWS` = 200, each code chosen `{ pending: true }`), time only the undo call, print
    `[E7] 400 → x s · 800 → y s · 1600 → z s · tỉ số r`, assert `z ≤ 15` and `z / x ≤ 6` with messages
    `undo of 1600 took <z> s` / `ratio <r> over 6`; each result's `retired` equals N.
  - `it("leaves every row of another company as it was")`: company B (owner fixture) holds a pending unit with the same
    raw code and an open listing on it; snapshot B's `company_pending_units`, `listing_pending_units`, `listings` as owner
    before and after A's undo → equal, else `company B changed: <raw_code>`; A's normalised result equals the small-case
    snapshot (positive control: A's `removed` is not empty).
  - Review Focus 4: an import whose learned list is emptied, then duplicated, then given one malformed id (owner edits
    `import_runs.learned`) → each undo 200 with the same normalised result.
- [ ] **Step 2: Record the base result.** On a tree at `9e3f87bca` with this test file copied in, run the small case with
      `HOAN_TAC_GHI=_acceptance/nap-tep-ai-siet-bai-canh/rang/hoan-tac-goc.json`. Then run the size case there: expected
      red, `undo of 1600 took ≈ 288 s` (bảng đo 16/12) — save to `evidence/do-truoc-e7.txt`. Mini or M6-01 only.
- [ ] **Step 3: Implement** the single statement in `undoImport`.
- [ ] **Step 4: Run** on the lane's Postgres:
      `ANTHROPIC_API_KEY= DB_LANE=<lane> DB_PORT=<port> npx vitest run -c vitest.db.config.ts tests/db/hoan-tac-lan-nhap-lon.db.test.ts`
      — green, then `bash db/scripts/cach-ly.sh` — green. If 1,600 still exceeds 15 s, read the plan of the statement
      (`explain analyze` as owner on the scratch db); an index on `listing_pending_units (pending_unit_id)` needs a migration
      number from G.
- [ ] **Step 5: Commit** `perf(imports): retire the pending units of an undone import in one statement`.

### Task 8: Every file that decides the permission is in E8's paths (AC-8)

Serves E8 · `independent: false`

**Files:**

- Modify: `tests/nap-tep-ai-siet-bai.test.ts` (`describe("AC-8 permission files")`)

**Interfaces:**

- `permissionFiles(root): { group: string; file: string }[]`, built by reading files, never listed by hand:
  - closure: static `import … from` (`@/` and relative) from `src/app/api/v1/imports/suggest/route.ts` and
    `src/modules/imports/imports-http.ts`, inside `src/**`;
  - `identity door`: closure files under `src/modules/identity/`;
  - `other module door`: closure files outside imports and identity whose text holds an access marker
    (`withCompany(`, `openDoor(`, `actionDoor(`, `guarded(`, `app.allowed`, `ACTIONS`);
  - `actions` / `roles`: `ontology/actions.yaml`, `ontology/roles.yaml`;
  - `row rules`: `db/migrations/*.sql` with `create policy … on <t>` for a table `<t>` named in an SQL string of a closure
    file, or `create (or replace) function app.<f>` for an `app.<f>(` called there.
- `pathsOf("E8")`: the `paths` of E8 read from `_acceptance/nap-tep-ai-siet-bai-canh/evals.yaml` (Python loader);
  `outside(files, globs)` uses `path.matchesGlob` → `permission file outside paths: <file>`.

- [ ] **Step 1: Write the failing test.** Positive control: at least 2 identity doors, 1 actions, 1 roles, 1 migration
      with `create policy` on `import_runs` (today `015_nhap_excel.sql`), 1 listings door — else
      `group too small: <group>`. Print the list. Then `outside(permissionFiles(root), pathsOf("E8"))` is `[]`. In-test break:
      `outside(files, globs.filter((g) => g !== "db/migrations/**"))` names `db/migrations/015_nhap_excel.sql`.
- [ ] **Step 2: Run.** `npx vitest run --coverage.enabled=false tests/nap-tep-ai-siet-bai.test.ts -t "AC-8"`. Expected
      today: red on `src/modules/contacts/server.ts` (imported by `src/modules/listings/server.ts:15`, holds `withCompany`
      and `actionDoor`) and possibly other doors. Do not narrow the builder: send G the list for a one-line `paths` addition
      (Open point A5), then rerun green.
- [ ] **Step 3: Commit** `test(imports): build the permission files of the import from the code and hold them to E8's paths`.

The role table itself is the existing `(a)` of `tests/db/nap-tep-ai-de-xuat.db.test.ts` (LA, TL → 200; BA, CA → 403,
Claude never called); E8 runs it unchanged on the lane. Its break (TL expected 403) is a tree-copy break in Task 9.

### Task 9: The bench, the break trials on tree copies, and the record

Serves E1–E9 · `independent: false`

**Files:**

- Create: `_acceptance/nap-tep-ai-siet-bai-canh/rang/chay.sh`
- Modify: `wiki/entities/import-run.md`; one fragment via `make log`

**Interfaces:**

- `bash _acceptance/nap-tep-ai-siet-bai-canh/rang/chay.sh <E1…E9>`; `set -euo pipefail`; `ANTHROPIC_API_KEY=`
  exported; E7–E9 refuse to start without `DB_LANE` and `DB_PORT`; one DB run at a time (lock as in
  `_acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh`).
- `cay <sha> <dir>`: `git worktree add --detach` plus `cp -cR node_modules` (precedent
  `_acceptance/bang-quyen-va-nhat-ky/rang/chay.sh:47-60`); removed on exit.
- `pha <name> <dir> <edit command> <expect regex> -- <run command>`: applies the edit on the copy, runs, passes only when
  the run exits non-zero and its output matches; prints `ca phá đỏ đúng lời: <name>`, else prints the output received
  and the script exits 1.

- [ ] **Step 1: Write each eval's real run and breaks** (copy of `HEAD` unless said):

| Eval | Real run                                                                                                                                                            | Breaks on a copy (expect)                                                                                                                                                                                                   |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E1   | vitest `de-xuat` + `siet-bai`                                                                                                                                       | drop `"Phạm",` from `VIET_SURNAMES` (`Phạm`); `FROM_SURNAME` replacer keeps the last word (`original word survived`)                                                                                                        |
| E2   | vitest `siet-bai -t AC-2`                                                                                                                                           | `NUMBER_GAP` → `[^\\p{L}0-9/]` (`gap not read: "/" at slot`); first range of U+2776 starts at 2 (`U+2776`), and on a base copy with the same skew the base `de-xuat` redaction block exits 0 → print `bài cũ xanh oan`      |
| E3   | vitest `cho-qua` + `siet-bai -t AC-3`; base copy regenerated by `ban-chep-truoc.ts` on `cay 9e3f87bca` and `diff` with the committed JSON (`case differs: <input>`) | new tests and support copied onto a base copy (`masked a header word` at «Ghi chú / Note»); `note` taken out of `HEADER_PLAIN_WORDS` (`masked a header word`); `redactCell` given the exception (`cell differs: «chú Nam»`) |
| E4   | vitest `de-xuat -t "columns sent"` + `make typecheck`                                                                                                               | `columnsToAsk` also sends `same-target` (`outcome answered wrong: same-target`); delete the `field-refused` row of `ANSWER` → `tsc` red naming `field-refused`                                                              |
| E5   | vitest `cho-qua -t "words come from"` + `ro-ri` + `siet-bai -t AC-5`                                                                                                | append `"hoa"` to `NUMBER_FIELD_WORDS` (`word without a source: Hoa`); re-import `NUMBER_FIELD_WORDS` in `ro-ri` (`leak reader reads the rule`)                                                                             |
| E6   | `make ontology` + vitest `siet-bai -t AC-6`                                                                                                                         | `implemented_in` → `src/modules/imports/nowhere.ts` (`implemented_in not found`); remove `named-number-column-measure` (`rule missing`)                                                                                     |
| E7   | DB vitest `hoan-tac-lan-nhap-lon`                                                                                                                                   | test file on a base copy (`undo of 1600 took`); drop `not exists (…)` (`undo differs:` naming a pending unit); the company break per Open point A6                                                                          |
| E8   | DB vitest `nap-tep-ai-de-xuat.db -t "(a)"` + `siet-bai -t AC-8`                                                                                                     | remove the `db/migrations/**` glob in a copy of `evals.yaml` (`permission file outside paths`); `(a)` expects TL 403 (`TL`)                                                                                                 |
| E9   | `vitest tests/nap-tep-ai-ro-ri.test.ts` + `bash db/scripts/cach-ly.sh`                                                                                              | none (breaks live in the two suites); pin exit codes and total lines                                                                                                                                                        |

- [ ] **Step 2: Run every eval once** on the mini (heavy ones) and record before/after numbers for the contract's
      «Đường đo» table: 16/16 surnames, ≥ 227/227 names, 20/20 outcomes, 7/7 tightened tests with a red break, t(1,600),
      ratio, 0 differences, 0 rows of B changed.
- [ ] **Step 3: Record.** `wiki/entities/import-run.md`: the two rules, the header exception (Hỏi-3), the undo statement.
      `make log m="NT-K2: tighter AI send tests, «Ghi chú / Note» in column names, one-statement undo — PR #<n>"`. Then
      `make check` green.
- [ ] **Step 4: Commit** `test(acceptance): bench of nap-tep-ai-siet-bai-canh with its break trials`.

---

## Open points (spec ambiguities and risks the files do not settle)

- **A1. The rule has no table of separators.** `redact.ts` reads a number across any run of `[^\p{L}0-9]` («this rule has
  no list»). Reading taken: export the class as `NUMBER_GAP`; «two ways» = every sign of the test's own list is read at
  every slot, and the General Categories the class accepts equal the test's own set; «remove a sign from the table» = narrow
  the class by that sign on a tree copy.
- **A2. The engine values only half the numerals.** Of 1,914 non-ASCII numerals (Unicode 17.0), `\p{Nd}`, NFKC and Roman
  letters give an independent value for 934; 980 have none in Node (124 are not whole). Reading taken: engine oracle for
  the 934, a hand anchor table in the test for the blocks people type (❶–➓, ⓫–⓿, 〇), «masked whole» only for the rest
  (ancient scripts, counting rods); the skew break targets ❶. Valuing every numeral independently would mean a second
  copy of UnicodeData in the test.
- **A3. E9 says the leak suite runs «không sửa», AC-5/E5 require changing its (c) reader.** Reading taken: E9's bench
  adds no case and pins exit and totals; the (c) source change is AC-5's, named in the PR.
- **A4. `implemented_in` is one path in `tools/wiki_lint.py`; AC-6 names two files for the send rule.** A list would
  only warn «not found» (`make ontology` stays green, so it is no measure). Reading taken: one path in `implemented_in`,
  both files with their functions in a new `functions:` key, enforced by the AC-6 test.
- **A5. E8's `paths` will likely miss `src/modules/contacts/**`.** `listings/server.ts:15` imports
  `contacts/server.ts`, which opens `withCompany`/`actionDoor`; `bang-quyen-api.db.test.ts` also builds contacts and
  sharing handlers. Recommendation: let the builder find them and send G one line to add the globs (tighter measure,
  rule 44); do not narrow the builder to fit the approved list.
- **A6. E7's company break cannot go red as written.** Under forced row rules and an id-based anti-join, a query without
  its company bound still sees only company A. Recommendation (one line to G): the break matches pending units by
  `raw_code` with no company bound, in a world whose row rules on `company_pending_units` and `listing_pending_units` are
  loosened for that world only (precedent `tests/db/nhap-excel.db.test.ts:1411`); then the two-company case goes red
  naming B's pending unit.
- **A7. Shared checkers need `tests/support/siet-bai.ts`, which no eval's `paths` holds;** `src/modules/imports/suggestion.ts`
  (`ASK_WHYS`, the real switch of AC-4) is not in E4's `paths`. Unwatched files are the KC7 hole. Recommendation: one
  line to G adding them (E1, E3, E5; E4).
- **A8. Timing noise of the ratio.** If t(400) is well under a second, one run per size can push t(1,600)/t(400) past 6
  on load alone. If a green run flaps, measure the median of three undos per size (three imports each) and tell G; never
  raise the threshold.
- **A9. `store.ts` writes `company_pending_units`, owned by `company-config` (`architecture/modules.yaml`).** The plan
  keeps the existing place (E7's `paths` name `store.ts`); moving it behind a company-config door is a separate design
  change.

## Rulings after the plan was written (2026-12-19)

Supervisor G ruled on open points A5–A8 under rule 44 (ledger lines `d-20261219T004450Z-17` … `-20`); `evals.yaml`
already carries them:

- **A5 → E8:** `src/modules/contacts/**` is in E8's `paths` now. Task 8 still builds the list from the code; any
  further file it finds goes to G as one line.
- **A6 → E7:** the break matches pending units by `raw_code` with no company bound, in a test world of its own whose
  row rules on `company_pending_units` and `listing_pending_units` are loosened for that world only (precedent
  `tests/db/nhap-excel.db.test.ts:1411`). The real run keeps forced row rules and the test asserts it
  (`relforcerowsecurity` of both tables). Evidence records both exit codes: red on the planted bug, green on the
  correct code.
- **A7 → E1, E3, E5, E4:** `tests/support/siet-bai.ts` is in the `paths` of E1, E3 and E5, and
  `src/modules/imports/suggestion.ts` in E4's.
- **A8 → E7 / Task 7:** each size runs three times. The ratio is median t(1,600) / median t(400) ≤ 6, and every one
  of the three 1,600-unit runs is ≤ 15 s. Fixed before any number is seen.
- **A3 → E9: owner decided at Gate 1.5 (2026-12-19):** the (c) reader of `tests/nap-tep-ai-ro-ri.test.ts` changes
  under AC-5 and no other case is added or removed; E9 gains one break case on a tree copy — plant a person's name in
  the string sent out, and the changed leak suite must go red with `leak: <file> <string>` naming it. Exit codes and
  totals of both suites stay pinned.
- **A9:** the `store.ts` write to `company_pending_units` stays as planned; the PR names it as an existing
  module-boundary debt (G opens an issue).
