# e2e-db-release-pr Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a pull request whose merge commit has the same e2e-db inputs as the main it merges into skips the heavy
steps of e2e-db, and the release manifest and `.repo-setup.json` stop being e2e-db inputs.

**Architecture:** one new step `Same inputs as main` (id `main`) in the e2e-db job of `.github/workflows/ci.yml`, after
the green-run lookup; it reads the first parent of the checked-out merge commit, fetches it at depth 1, refuses when the
pull request changes `ci.yml`, and compares keys from `tools/ci_inputs.py`. Every later step gains
`&& steps.main.outputs.same != 'true'`. Pins in `tests/ci-yml-patch.test.ts` (blocks «(PH-n)»), measures in
`_acceptance/e2e-db-release-pr/rang/`.

**Tech Stack:** GitHub Actions YAML, bash, Python 3 (`tools/ci_inputs.py`), Vitest, git 2.56.

**Spec:** `docs/superpowers/specs/2026-12-02-e2e-db-release-pr-design.md`, contract
`_acceptance/e2e-db-release-pr/contract.md` (approved 2026-12-02), evals `_acceptance/e2e-db-release-pr/evals.yaml`.

## Global Constraints

- Summary line, exact: `e2e-db not run: no input changed from main <sha>; see the e2e-db run of main for that commit.`
- Failure to read main prints `e2e-db runs: cannot read main` and exits 0 (doubt means run).
- The step never reads `github.event.pull_request.base.sha`; it never writes or saves `.heavy-ok`.
- `quick`, `gate`, `check`, `e2e`, `concurrency`, events, ceiling 90: unchanged. No old test line removed.
- New list head: `wiki/** *.md _acceptance/** LO-TRINH.html .release-please-manifest.json .repo-setup.json`.
- `.gitignore` and `tools/deploy/**` stay inputs.
- `.github/workflows/` change: the owner merges; never merge.

## Review Focus

1. Fetch by SHA refused by the remote → step must fall through to a full run: AC-5 case (e) pins it.
2. Key tool fails on the parent → step must not fail the job nor report same: wrap the assignment in `if !`; PH-5 (e)
   covers the fetch path, the code path is read in PH-3.
3. Push to main → step skipped, outputs empty, every heavy step runs: PH-6 plus old «(AC-4)».
4. Pull request that widens the list in `ci.yml` → no skip: AC-5 case (f).
5. Main advanced after `base.sha` → compare against the merge commit's first parent: AC-5 case (d).

---

### Task 1: ci.yml step, list and conditions, with their pins (E1, E2b, E3–E6b; independent: no)

**Files:** Modify `.github/workflows/ci.yml` (env list, e2e-db steps); Modify `tests/ci-yml-patch.test.ts` (append).

- [ ] **Step 1: pins first.** Append to the test file:
  - six `MATRIX` rows (`.release-please-manifest.json` same, `.repo-setup.json` same, `CHANGELOG.md` same,
    `.gitignore` change, `tools/deploy/len-ban.mjs` change, `tools/deploy/dat-khoa.mjs` change); a break test in
    «(AC-2)» with `${list} tools/deploy/**` expecting `AC-2 HONG: tools/deploy/len-ban.mjs expected key change, got same`;
  - a break test in «(AC-3)» with `${list} tools/deploy/**` expecting `AC-3 HONG: tools/deploy/len-ban.mjs`;
  - `describe("... (PH-3)")`: `mainStepProblem(text)` → `"PH-3 HONG: the main step reads base.sha"` first, else shape
    checks (one step, `id: main`, after `id: earlier`, before setup-node, exact `if`, reads `git cat-file -p HEAD`,
    `tools/ci_inputs.py key --rev "$parent" --not-inputs "$E2E_DB_NOT_INPUTS"`,
    `git diff --quiet "$parent" HEAD -- .github/workflows/ci.yml`); break copy with base.sha;
  - `describe("... (PH-4)")`: every step after `main` carries `steps.main.outputs.same != 'true'`; the summary text;
    break without it on cache/save → `PH-4 HONG: Record or save runs after a skip`;
  - `describe("... (PH-5)")`: `runMainStep(caseName)` builds a source repo (real `tools/ci_inputs.py`, real `ci.yml`),
    a merge commit, `git clone --depth 1 --branch merge file://…`, runs the `run:` body extracted from ci.yml with
    `bash -e`, env `GITHUB_OUTPUT`, `GITHUB_STEP_SUMMARY`, `E2E_DB_NOT_INPUTS` (from the merge commit's ci.yml), `KEY`
    (key step computed in the clone); returns `same` or `run` plus exit and stdout. Six cases (a)…(f), three breaks
    (base.sha → (d); `git rev-parse HEAD^1` → (a); no ci.yml guard → (f)) with the contract's messages;
  - `describe("... (PH-6)")`: the `if` starts `github.event_name == 'pull_request'`; break → `PH-6 HONG: the main step runs on push`.
- [ ] **Step 2:** `bash _acceptance/e2e-db-release-pr/rang/vitest.sh PH-3` → FAIL (no step yet).
- [ ] **Step 3:** edit ci.yml: list head; insert after `Same inputs as a green run`:

```yaml
- name: Same inputs as main
  id: main
  if: github.event_name == 'pull_request' && steps.earlier.outputs.cache-hit != 'true'
  env:
    KEY: ${{ steps.key.outputs.key }}
  run: |
    parent=$(git cat-file -p HEAD | sed -n 's/^parent //p' | head -n 1)
    ...
```

and add `&& steps.main.outputs.same != 'true'` to the six later conditions.

- [ ] **Step 4:** `bash _acceptance/e2e-db-release-pr/rang/vitest.sh all` → all pass; `make test` green.
- [ ] **Step 5:** commit `ci: e2e-db skips pull requests with no input changed from main`.

### Task 2: record measures (E2a, E2c, E2d, E7, E8, E9; independent: yes after Task 1)

**Files:** Create `rang/vitest.sh`, `rang/hai-chieu.sh`, `rang/repo-setup.py`, `rang/same.py`, `rang/bai-cu.py`;
Modify `rang/do.py` (main-step count, `--pha`, `--chi-danh-sach`, base list from the merge-base).

- `vitest.sh <AC-n|PH-n|all>` — as the e2e-db-narrow-on-pr copy, accepting `PH-`.
- `repo-setup.py [--pha]` — scans the files of `CI_DB_CODE` (parsed from the test file) for `.repo-setup.json`;
  exactly `tools/repo_ontology.py:<line> exists-only, after ontology/` then `PH-2 ok`; `--pha` adds a temp file that
  reads it → `PH-2 HONG: <file>`.
- `same.py [--base REF] [--pha] [--chi-danh-sach]` — REMOVED/ADDED written before the ci.yml edit; `PH-7 ok` /
  `PH-7 HONG: ci.yml changes a line outside the agreed`.
- `bai-cu.py [--base REF] [--pha]` — no removable line; `PH-9 ok` / `PH-9 HONG: removed from the old tests: …`.
- `do.py` — prints `main step would skip: <n>`, `PH-8 ok` when n ≥ 22 and same-new = n, same-main = 0, reuse = 0,
  skip = n; `--pha` uses main's list as the new list → `PH-8 HONG: release PR runs under main's list`.
- `hai-chieu.sh E2a|E2c|E2d|E7|E8|E9` — runs the sound pass (exit 0, ok line) and the break pass (exit 1, HONG line),
  prints both, exits 0 only when both hold.
- Verify: each `hai-chieu.sh` id exits 0. Commit `test(acceptance): e2e-db-release-pr measures`.

### Task 3: wrap (independent: no)

- `make check` green; `make log m="…"`; contract `status: implemented`; commit.
