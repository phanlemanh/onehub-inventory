# axe-cho-dung-yen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
> Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Two e2e specs wait for the page to stand still before axe reads it.

**Architecture:** One `await dungYen(page);` becomes the first line of each scan function: `axeFaults` in tin-rao and
the `axe` closure in so-chu-nha. The two older records that measure these files are pinned again, one lane each.

**Tech Stack:** Playwright, @axe-core/playwright, the record's own runner `_acceptance/axe-cho-dung-yen/rang/chay.sh`.

**Spec:** `docs/superpowers/specs/2026-12-08-axe-cho-dung-yen-design.md`

## Global Constraints

- No `disableRules`, no `exclude`, no change to `include`, `withTags`, the serious/critical filter or `toEqual([])`.
- Edit only `tests/e2e-db/tin-rao-gia-tri-rieng.spec.ts`, `tests/e2e/so-chu-nha.spec.ts` and the records of this row
  and of the two re-pinned rows.
- Do not edit the test files while the S1 base run is still running on this tree.
- Heavy runs (the re-pin lane, the grading round) take the batch's `s4` lock and use a throwaway Postgres.

## Review Focus

- A scan function that later gains a return type: `kiem-cho.mjs` accepts `): Promise<void> => {` as a function start.
- The wait placed above the scan function, not inside it: red direction 3 of E1.
- A filter or an expectation slipping into the diff: E2 with its red direction.
- One size not running at all: E3 and E4 count passed cases per size.
- The signed tin-rao record touched by the regrade: E6 runs without `TIN_RAO_ANH`.

---

### Task 1: The wait before axe in both specs

**Files:**

- Modify: `tests/e2e-db/tin-rao-gia-tri-rieng.spec.ts` (import block; `axeFaults`, ~line 469)
- Modify: `tests/e2e/so-chu-nha.spec.ts` (`axe` closure, ~line 250)

**Interfaces:** Consumes `dungYen(page: Page): Promise<void>` from `tests/e2e/dung-yen.ts`. Produces nothing new.

Serves E1, E1b, E2, E3, E4. `independent: false` (Task 2 pins this commit).

- [ ] **Step 1:** Run `bash _acceptance/axe-cho-dung-yen/rang/chay.sh E1`. Expected: exit 1 with
      `axe không chờ đứng yên:` for so-chu-nha.spec.ts:251 and tin-rao-gia-tri-rieng.spec.ts:470.
- [ ] **Step 2:** In tin-rao, add `import { dungYen } from "../e2e/dung-yen";` after the `../e2e/phone-list` import.
      Make `await dungYen(page);` the first line of `axeFaults`, under a one-line comment.
- [ ] **Step 3:** In so-chu-nha, make `await dungYen(page);` the first line of `const axe = async (state: string) => {`.
- [ ] **Step 4:** Run `chay.sh E1` and `chay.sh E2`. Expected: exit 0 for both, every red direction red with its message.
- [ ] **Step 5:** Run `npx prettier --check` and `npx eslint` on the two specs, then
      `npx tsc --noEmit -p tsconfig.json`. Expected: clean.
- [ ] **Step 6:** Commit with `test(e2e): wait for the page to stand still before axe in tin-rao and so-chu-nha`.

### Task 2: Pin again the two older records

**Files:** `_acceptance/so-chu-nha/{run-log.jsonl,evidence-report.md}` and
`_acceptance/tin-rao-giu-gia-tri-rieng/{run-log.jsonl,evidence-report.md}` (written by the lane).

Serves E5. `independent: false` (needs Task 1's commit).

Two lanes, one record each, so the s4 lock is released every ~70 minutes (supervisor, changes Hỏi-2). Between the
two lanes, a queued s4 request of another lane goes first.

Done on the Mac mini (ledger d-…-22, ADR 0073), with the same commands and `DATABASE_URL=` blank: so-chu-nha
`repin-20261208T173253Z-22732` on 5e62b460 (one flaky case, E6, passed on rerun), then tin-rao-giu-gia-tri-rieng
`repin-20261208T181031Z-26564` on c4420828. Branch C took the two commits as a fast-forward (c5daa29d), and the kit's
pre-merge check on the Studio passes both records. The steps below were the Studio plan.

- [ ] **Step 1:** `xin s4 --uoc-phut 70`, and wait for the lock in the background.
- [ ] **Step 2:** `make db-up DB_LANE=c2 DB_PORT=5591`, if it is not up. Check that 0 `cach_ly_%` databases exist.
- [ ] **Step 3:** Run the lane under `giu-nhip`, with `--slug so-chu-nha --write`:
      `CLAUDE_PLUGIN_ROOT= DB_LANE=c2 DB_PORT=5591 CI_DB_CONTAINER=onehub-inventory-db-c2 node repin-lane.mjs …`.
- [ ] **Step 4:** If the lane is red, release the lock and send the supervisor the red line verbatim. Do not run another
      lane on your own.
- [ ] **Step 5:** If the lane is green, commit the record with
      `repin(so-chu-nha): pin on the commit that waits before axe (<run_id>)`, then `nha s4`.
- [ ] **Step 6:** Queue s4 again and repeat steps 2–5 with `--slug tin-rao-giu-gia-tri-rieng`, commit
      `repin(tin-rao-giu-gia-tri-rieng): pin on the commit that waits before axe (<run_id>)`.

### Task 3: Grading round

Set the contract to `implemented`, then run S4 under the `s4` lock. E4 runs on the throwaway lane c2 (its `cmd` sets `E4_DB_LANE=c2 E4_DB_PORT=5591`); E6 uses a
throwaway lane.
