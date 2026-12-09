# proof-gate-0023-timeout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
> Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The case «sổ của kho thật đọc được» of `tools/proof_gate/proof-gate-0023.test.ts` gets its own 90 s budget,
so `main` stops going red at random on the CI job `quick`.

**Architecture:** One changed line in the test file — the closing `});` of that case becomes `}, 90_000);`. The shared
`testTimeout: 20_000` in `vitest.config.ts`, `tools/proof_gate/check.py` and every assertion stay as they are. The
owner chose this route at the Scope Gate (Hỏi-1, 2026-12-08).

**Tech Stack:** Vitest, Node 24, bash.

**Spec:** `docs/superpowers/specs/2026-12-08-proof-gate-0023-timeout-design.md`; contract
`_acceptance/proof-gate-0023-timeout/contract.md` (approved 2026-12-08).

## Global Constraints

- Nothing outside `_acceptance/` changes except `tools/proof_gate/proof-gate-0023.test.ts` (AC-2).
- The budget is `90_000` on that one case only; no other case gets a budget of its own (AC-1).
- Grading runs only when the supervisor grants the `s4` lock; it is one Vitest file, no `make check`.
- The comparison point is `git merge-base HEAD origin/main`, never a fixed SHA.

## Review Focus

1. The budget argument lands on a nested call rather than on the `it(...)` of the case — E4 catches it (head must
   survive a 100 ms shared limit).
2. Merging `main` into the branch before the merge widens the diff — E2 uses the merge base, so it does not.
3. E4 leaves its base copy `tools/proof_gate/proof-gate-0023.e4-base.test.ts` behind after a crash — the `trap` removes
   it on every exit; check `git status` is clean after the run.
4. Another case of the file becomes slow on CI — out of scope (OOS-2); E1 shows its name if it goes red.
5. `check.py` itself gets slower than 90 s on CI — out of scope (OOS-1); the PR's own CI run is read at the Evidence
   Gate.

---

### Task 1: The case's own budget

**Files:**

- Modify: `tools/proof_gate/proof-gate-0023.test.ts:933` (`  });` → `  }, 90_000);`) — already on the branch as
  334a9972.

**Interfaces:** none; no other task depends on it. `independent: true`. Serves E1, E2, E3, E4.

- [ ] **Step 1: Confirm the line is the only change outside `_acceptance/`**

Run: `bash _acceptance/proof-gate-0023-timeout/rang/chay.sh E2`
Expected: exit 0, `do: only tools/proof_gate/proof-gate-0023.test.ts changed outside _acceptance/; its one changed line
gives «sổ của kho thật đọc được» }, 90_000);`

- [ ] **Step 2: Confirm the checks of Step 1 turn red on the four breaks**

Run: `bash _acceptance/proof-gate-0023-timeout/rang/chay.sh E3`
Expected: exit 0, `ok intact: green` and the four pinned red messages.

- [ ] **Step 3: Confirm the budget is real, not only present**

Run: `bash _acceptance/proof-gate-0023-timeout/rang/chay.sh E4`
Expected: exit 0, `e4: head green under a 100 ms shared limit` and `e4: base red: Test timed out in 100ms`; `git status`
shows no `e4-base` file afterwards.

- [ ] **Step 4: Run the whole file**

Run: `bash _acceptance/proof-gate-0023-timeout/rang/chay.sh E1`
Expected: exit 0, `Tests  75 passed (75)`, the line `✓ … sổ của kho thật đọc được`.

- [ ] **Step 5: Mark the contract `implemented` and commit**

```bash
git add _acceptance/proof-gate-0023-timeout/contract.md
git commit -m "chore(acceptance): mark proof-gate-0023-timeout implemented"
```

Steps 1–4 are the grading lane (S4) and run under the `s4` lock only.
