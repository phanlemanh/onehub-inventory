# Chờ ngăn mở xong thật — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `openSheet` and `shown` return only when the sheet or element has truly finished appearing, and `openSheet` presses the sheet button exactly once.

**Architecture:** Both waits in `tools/e2e_templates/settle.ts` change from "nothing is running right now" to "the end state holds on two frames in a row": no `data-starting-style`/`data-ending-style`, computed opacity at its target, no running animation. `openSheet` waits for `html[data-hydrated]` and presses once instead of pressing until the sheet shows. A guard test holds the class sweep of hand-written animation waits.

**Tech Stack:** Playwright (`tools/e2e_templates/fixture`), Vitest for the guard test in `tools/e2e_templates/e2e-templates.test.ts`.

**Spec:** `docs/superpowers/specs/2026-12-22-cho-ngan-mo-xong-that-design.md`; contract `_acceptance/cho-ngan-mo-xong-that/contract.md` (approved 2026-12-22); evals `_acceptance/cho-ngan-mo-xong-that/evals.yaml`.

## Global Constraints

- Area: `tools/e2e_templates/settle.ts`, `tools/e2e_templates/e2e-templates.test.ts`, `tests/e2e/settle.spec.ts`, `_acceptance/cho-ngan-mo-xong-that/**`. No other spec changes (AC-8); a file outside it → ask G first (batch rule 31).
- Pinned messages stay byte for byte: `ngan khong mo`, `ngan chua dung`, `<name>: khong hien`, `<name>: chua dung`. New pinned messages: `ngan chua mo xong: <thuộc tính>`, `ngan tra ve truoc khi truot vao`, `ngan bi dong lai`, `bam truoc hydrate: <số lần>`, `bang tra ve truoc khi chay`, `running animations after openSheet`, `tai khong tai hien loi`, `cho hoat anh tu viet ngoai bang: <tệp>:<dòng>`, `bang con cho khong con: <tệp>:<dòng>`, `tep goi ham doi: <tệp>`.
- `SETTLE_MS` stays `20_000`; `SHEET`, `SHEET_BUTTON` unchanged; the signatures of `openSheet(page)` and `shown(locator, name)` stay valid for every caller; `shown` gains an optional third argument `{ opacity?: number }` (default `1`).
- The old functions are copied verbatim from `51ea28c0a` into `_acceptance/cho-ngan-mo-xong-that/rang/settle-cu.ts` as the control; the spec imports them only from there.
- Heavy runs (E6 load run, E8 whole `make e2e`) go to a mini slot through `may-phu`, never on Studio during another lane's s4; never in parallel with `tests/db` on one mini.

## Review Focus

1. A sheet whose computed opacity never reaches exactly `"1"` because of a theme rule (e.g. `opacity: .98`): `openSheet` would wait the full 20 s then throw `ngan chua dung` — Task 1 reads the target opacity from the end state and the `ngan mo` case runs light and dark.
2. A page already hydrated before the call (the common path through `waitReady`): the hydrate wait returns at once, no extra delay — Task 2 case (b) control records the time.
3. The sheet already open when `openSheet` is called: must not press (a press would close it) — Task 2 adds case `ngan da mo san` with the press counter = 0.
4. `shown` on an element that ends hidden-then-visible with no animation at all: returns after two frames, no timeout — existing case `bang hien` covers it.
5. A spec line that chains `.finished` on something that is not an animation (a Promise field): the sweep's pattern counts it; the table marks it «không phải chờ hoạt ảnh» rather than dropping it — Task 4.

---

### Task 1: end-state wait for `openSheet` and `shown`

**independent:** false (Tasks 2–5 build on it) · **serves:** E1, E2, E4, E5

**Files:**

- Modify: `tools/e2e_templates/settle.ts:16-66`
- Create: `_acceptance/cho-ngan-mo-xong-that/rang/settle-cu.ts` (verbatim old `openSheet`/`shown`, exported as `openSheetCu`, `shownCu`)
- Create: `_acceptance/cho-ngan-mo-xong-that/rang/chay.sh` (cases E1–E8, NT-C3 frame: `passed`, `need`; `pw` = `npx playwright test tests/e2e/settle.spec.ts --grep @cho --reporter=list`)
- Test: `tests/e2e/settle.spec.ts` (cases `ngan mo` strengthened; new `ngan truot vao muon`, `bang chay muon`)

**Interfaces:**

- Produces in `settle.ts`: unexported `async function settledTwice(page: Page, check: () => boolean): Promise<void>` is NOT possible across the page boundary — use `page.waitForFunction(fn, arg, { timeout: SETTLE_MS, polling: "raf" })` where `fn` keeps a counter on `window.__choKhung` (reset per call) and returns true when the end-state predicate held on the previous and the current frame.
- `export async function shown(locator: Locator, name: string, opts?: { opacity?: number }): Promise<void>`.

- [ ] **Step 1: Write the failing cases** in `settle.spec.ts`:
  - `ngan mo` (AC-1): after `openSheet`, read in ONE `page.evaluate`: the sheet and the overlay (`[data-slot="sheet-overlay"]`, `src/components/ui/sheet.tsx:29`) have neither `data-starting-style` nor `data-ending-style`; `getComputedStyle(sheet).opacity === "1"`; running animations = 0. Each failing property → `expect(…, 'ngan chua mo xong: <thuộc tính>')`.
  - `ngan truot vao muon` (AC-2): `page.addInitScript` a MutationObserver that, when `[data-mobile="true"]` is attached, sets inline `opacity: 0; transition: none`, then after 400 ms sets `transition: opacity 300ms` and `opacity: 1`. `await openSheet(page)` then opacity is `"1"`. Control in the same test: `openSheetCu` on a fresh page with the same script returns while opacity < 1 → the test asserts that and labels it `ngan tra ve truoc khi truot vao`.
  - `bang chay muon` (AC-5): same idea on the offline banner, animation starting 400 ms after it shows; `shown` returns after it ends; `shownCu` returns early → `bang tra ve truoc khi chay`.
- [ ] **Step 2: Run, see red** — `bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh E2`; expected FAIL on `ngan truot vao muon` (the real `openSheet` still returns early).
- [ ] **Step 3: Implement** the end-state wait in `openSheet` (step two) and in `shown`, keeping the try/catch and the pinned messages. The predicate for `shown` runs on the element and its subtree; the predicate for `openSheet` on the sheet and its overlay plus `document.getAnimations()`.
- [ ] **Step 4: Run green** — `chay.sh E1`, `E2`, `E4`, `E5`; expected `Tests N passed`; `E4` shows the two old cases unchanged (`git diff 51ea28c0a -- tests/e2e/settle.spec.ts` shows no line inside their blocks).
- [ ] **Step 5: Break-test** on a scratch copy: put the old step-two condition back → E1/E2 red with the pinned messages; change a thrown string → E4 red. Record the red lines in `_acceptance/cho-ngan-mo-xong-that/evidence/pha-thu.md`.
- [ ] **Step 6: Commit** — `fix(e2e): wait for the sheet's end state, not an empty animation list`.

---

### Task 2: press once, after hydration

**independent:** false (after Task 1, same file) · **serves:** E3, E4

**Files:**

- Modify: `tools/e2e_templates/settle.ts` (`openSheet` step one)
- Test: `tests/e2e/settle.spec.ts` (new `ngan bam tre`, `ngan truoc hydrate`, `ngan da mo san`)

- [ ] **Step 1: Write the failing cases.**
  - `ngan bam tre` (AC-3a): `addInitScript` a capture-phase `click` listener on the sheet button that counts every click reaching it in `window.__soLanBam`, swallows the first one and replays it with `el.click()` 2.5 s later. After `openSheet`: sheet visible and `__soLanBam === 1`. Control: `openSheetCu` on the same setup → 2 presses and the sheet closed, asserted under the label `ngan bi dong lai`.
  - `ngan truoc hydrate` (AC-3b): `page.goto(PROTO)` without `waitReady`, record `document.documentElement.hasAttribute("data-hydrated")` at call time (expected false — the positive control), `await openSheet(page)`: sheet open, presses = 1; else `bam truoc hydrate: <n>`. The `E3` command runs this file with `E2E_CPU_THROTTLE=4`.
  - `ngan da mo san` (Review Focus 3): open the sheet, call `openSheet` again → still open, no extra press.
- [ ] **Step 2: Run, see red** — `chay.sh E3`; expected FAIL on `ngan bam tre` with 2 presses.
- [ ] **Step 3: Implement** step one of `openSheet`: `page.waitForFunction(() => document.documentElement.hasAttribute("data-hydrated"), undefined, { timeout: SETTLE_MS })`; if the sheet is not already visible, `button.click({ timeout: SETTLE_MS })` once; then `expect(sheet.first()).toBeVisible({ timeout: SETTLE_MS })`. Any failure in step one → `ngan khong mo`.
- [ ] **Step 4: Run green** — `chay.sh E3` and `chay.sh E4`; expected pass; `ngan khong mo` still thrown when the button is removed.
- [ ] **Step 5: Break-test** — drop the hydrate wait → `ngan truoc hydrate` red; put the press-until-visible loop back → `ngan bam tre` red `ngan bi dong lai`; append to `evidence/pha-thu.md`.
- [ ] **Step 6: Commit** — `fix(e2e): press the sheet button once after the page hydrates`.

---

### Task 3: guard list of the shared waits' tests

**independent:** false (after Task 2: it lists the cases Tasks 1–2 added) · **serves:** E1–E5 (keeps `make check` green)

**Files:**

- Modify: `tools/e2e_templates/settle.ts` `CHO_TESTS["tests/e2e/settle.spec.ts"]` (add the five new test names)
- Modify: `tools/e2e_templates/e2e-templates.test.ts:964` (`toHaveLength(5)` → the new count, 10)

- [ ] **Step 1:** Run `npx vitest run tools/e2e_templates/e2e-templates.test.ts --coverage.enabled=false`; expected FAIL naming the new tests missing from `CHO_TESTS`.
- [ ] **Step 2:** Add the names; change the length to 10; run again → PASS. This adds entries and raises a count to match added tests; it takes nothing away from the guard.
- [ ] **Step 3: Commit** — `test(e2e): list the new settle cases among the shared waits`.

---

### Task 4: class sweep of hand-written animation waits (AC-7)

**independent:** true (after Task 3; touches only the guard test and the record) · **serves:** E7

**Files:**

- Create: `_acceptance/cho-ngan-mo-xong-that/evidence/quet-lop.md` (written BEFORE the guard code)
- Modify: `tools/e2e_templates/e2e-templates.test.ts` (new `describe("hand-written animation waits (AC-7)")`)

**Interfaces:** the guard reads the table rows `| <tệp>:<dòng> | <câu lệnh đứng trước> | <kết luận> |` from `quet-lop.md` — the table is the constant, so the code and the record cannot drift.

- [ ] **Step 1: Write the table.** `git grep -n -E 'getAnimations\(|\.playState|\.finished' 51ea28c0a -- tests/e2e tests/e2e-db`; expected 40 `getAnimations` lines in 29 files and 37 `playState`/`.finished` lines (print and paste both counts). One row per line: file:line, the statement right before it copied verbatim, the conclusion (after which step it waits; «không phải chờ hoạt ảnh» where it is not one).
- [ ] **Step 2: Write the guard** reading the code with the same pattern and comparing each row (file, line, preceding statement) to the code, not only the row count. Messages: `cho hoat anh tu viet ngoai bang: <tệp>:<dòng>`, `bang con cho khong con: <tệp>:<dòng>`. One positive control per syntax form (`getAnimations()`, `getAnimations({ subtree: true })`, `.playState`, `.finished`) on an in-memory copy of a spec.
- [ ] **Step 3: Run** — `chay.sh E7`; expected PASS. Break-test on an in-memory copy: add a wait → red with the first message; delete one → red with the second; append to `evidence/pha-thu.md`.
- [ ] **Step 4: Commit** — `test(e2e): hold the sweep of hand-written animation waits`.

---

### Task 5: load run and whole-suite check (AC-6, AC-8)

**independent:** false (last) · **serves:** E6, E8

**Files:**

- Modify: `_acceptance/cho-ngan-mo-xong-that/rang/chay.sh` (E6, E8 cases)

- [ ] **Step 1: E6 command** — `E2E_CPU_THROTTLE=4 npx playwright test tests/e2e/settle.spec.ts --grep @cho --repeat-each=20 --workers=8` at the four sizes; prints the total runs; then the same command with `ngan mo` calling `openSheetCu` (env `CHO_DOI_CHUNG=1` switches the import) must go red at least once with `running animations after openSheet`, else exit 1 with `tai khong tai hien loi`.
- [ ] **Step 2: E8 command** — `make e2e`, then `git diff 51ea28c0a..HEAD --name-only` against the callers at the base: the files that import the shared waits, `git grep -l 'e2e_templates/settle' 51ea28c0a -- tests` (24 files, printed with their count). The contract's «42» is not reproducible by any grep of `openSheet`/`shown` (37, 27, 24 or 91 by pattern); a file can only call the two waits by importing `settle.ts`, so the import list is the exact set — shown on the Gate 1.5 card as one line, not a scope change. Any of them changed other than `tests/e2e/settle.spec.ts` → `tep goi ham doi: <tệp>`; every test of those files must appear in the Playwright report as passed.
- [ ] **Step 3: Trial run on a free mini slot** (check `khoa/*/chu.json` first): `chay.sh E6` and `chay.sh E8`; expected exit 0. This is the trial before s4, not the grading.
- [ ] **Step 4:** `node tools/typecheck_own.mjs` and `make check`; expected green. Commit — `test(e2e): load and whole-suite benches for the settle waits`; then `status: implemented` in the S4 hand-off commit.
