---
schema_version: 2
feature_slug: upgrade-design-assembly-0-112-0
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fd343ad3fdd365f19d1b3c7b1b09fe7e0ad2c17d
human_signoff: Manh Phan 2026-12-02
---

# Evidence Report: upgrade-design-assembly-0-112-0

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-5 | script | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-6 | script | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-7 | script | PASS |
| E13 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-upgrade-design-assembly-0-112-0-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-02T04:41:49Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: minted-upgrade-design-assembly-0-112-0-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs
  verified_at: 2026-12-02T04:41:49Z
  output: |
    gate: the gate holds 27 decisions by 45 checks; determinism rate: 65/84 (77%) (at fd343ad3fdd3)

- eval: E3
  run_id: r1-l3-1-20261202044149
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs
  verified_at: 2026-12-02T04:41:49Z
  output: |
    held: gate with theme without icon-set-pin (red: gate: the gate did not say: design-assembly: 27 decisions held by 45 checks, each seen failing on a changed copy)

- eval: E4
  run_id: minted-upgrade-design-assembly-0-112-0-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs
  verified_at: 2026-12-02T04:41:49Z
  output: |
    tool: tools/design-assembly is the plugin's version 0.112.0, 64 files, tree 6baeb3b8182f; the stamp says the same; mk/design-assembly.mk is the template's; the installed plugin is 0.112.0 and names that tree in its release ledger

- eval: E5
  run_id: minted-upgrade-design-assembly-0-112-0-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs
  verified_at: 2026-12-02T04:41:49Z
  output: |
    held: tool with no plugin folder (red: tool: cannot read the installed plugin at /nonexistent/design-assembly)

- eval: E6
  run_id: minted-upgrade-design-assembly-0-112-0-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs
  verified_at: 2026-12-02T04:41:49Z
  output: |
    pin: design/theme.json lays icon-set-pin once; design/sources/lucide-react.json and package-lock.json both pin lucide-react 1.70.0 (at fd343ad3fdd3)

- eval: E7
  run_id: minted-upgrade-design-assembly-0-112-0-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs
  verified_at: 2026-12-02T04:41:49Z
  output: |
    held: the gate with gate itself, lockfile pins 1.69.0 (red: ledger-shapes: design/sources/lucide-react.json pins lucide-react at 1.70.0, and package-lock.json pins 1.69.0: write the new version into the row once its licence is read again)

- eval: E8
  run_id: minted-upgrade-design-assembly-0-112-0-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs
  verified_at: 2026-12-02T04:41:49Z
  output: |
    states: each of the 84 decisions has the same state at 47a61c12 (0.109.0) and at HEAD (0.112.0) (at fd343ad3fdd3)

- eval: E9
  run_id: minted-upgrade-design-assembly-0-112-0-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs
  verified_at: 2026-12-02T04:41:49Z
  output: |
    held: states with HEAD loses the checks of raw-table (red: states: raw-table is held at BASE and claimed at HEAD)

- eval: E10
  run_id: minted-upgrade-design-assembly-0-112-0-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs
  verified_at: 2026-12-02T04:41:49Z
  output: |
    changes: from where it leaves main the branch changes 17 files, all in the matrix; of the tool only tools/design-assembly/waiting.mjs changes and the gate step is unchanged (at fd343ad3fdd3)

- eval: E11
  run_id: minted-upgrade-design-assembly-0-112-0-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs
  verified_at: 2026-12-02T04:41:49Z
  output: |
    held: changes with branch changes a file outside the matrix (red: changes: the branch changes README.md, outside the matrix)

- eval: E12
  run_id: minted-upgrade-design-assembly-0-112-0-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs
  verified_at: 2026-12-02T04:41:49Z
  output: |
    audit: the installed plugin's audit says coverage: 53 of 71 core decisions answered (19 held and re-run here, 27 claimed and not re-run, 7 recorded) at 47a61c12 and at HEAD (at fd343ad3fdd3)

- eval: E13
  run_id: minted-upgrade-design-assembly-0-112-0-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs
  verified_at: 2026-12-02T04:41:49Z
  output: |
    held: audit with the ledger without error-copy (red: audit: HEAD says coverage: 52 of 71 core decisions answered (19 held and re-run here, 27 claimed and not re-run, 6 recorded))

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-upgrade-design-assembly-0-112-0-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-02T04:41:49Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-upgrade-design-assembly-0-112-0-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-02T04:41:49Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chu: moi eval deu co baseline n-a (khong do duoc), nen khong co eval nao duoc chung minh la khong-phan-biet.

Baseline khong do
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs gate: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs --only gate: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs tool: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs --only tool: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs pin: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs --only pin: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs states: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs --only states: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs changes: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs --only changes: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs audit: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-112-0/rang/do.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs --only audit: bo qua baseline: tep _acceptance/upgrade-design-assembly-0-112-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 47a61c123d688b4ff77dccda05cf9cb069b2781c — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: all 13 evals passed; no judgment items, no panels proposed (no eval is judgment-type).
