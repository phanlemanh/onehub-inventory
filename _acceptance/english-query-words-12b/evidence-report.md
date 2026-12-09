---
schema_version: 2
feature_slug: english-query-words-12b
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 50dcdae0bc8a994c95e9ca944a1a6ed6d1693662
human_signoff: Manh Phan 2026-12-09
---

# Evidence Report: english-query-words-12b

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 1) |
| E2 | AC-2 | test | PASS (mang từ vòng 1) |
| E3 | AC-1 | script | PASS (mang từ vòng 1) |
| E4 | khong-lui | test | PASS |

## Evidence

- eval: E1
  run_id: minted-english-query-words-12b-E1-r1
  exit_code: 0
  carried_from_round: 1
  verifier: _acceptance/english-query-words-12b/rang/chay.sh
  verified_at: 2026-12-09T07:58:23Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-english-query-words-12b-E2-r1
  exit_code: 0
  carried_from_round: 1
  verifier: _acceptance/english-query-words-12b/rang/chay.sh
  verified_at: 2026-12-09T07:58:23Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-english-query-words-12b-E3-r1
  exit_code: 0
  carried_from_round: 1
  verifier: _acceptance/english-query-words-12b/rang/chay.sh
  verified_at: 2026-12-09T07:58:23Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-english-query-words-12b-E4-r2
  exit_code: 0
  baseline: red
  runs: 1
  verifier: config:executors.script.e2e
  verified_at: 2026-12-09T08:49:12Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-english-query-words-12b-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-09T08:49:12Z

- cmd: npm run build
  run_id: minted-english-query-words-12b-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-09T08:49:12Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E2, E3 passed; S4 round was recorded as blocked in the repository history.
Round 2: E4 (browser suite) and suite commands run on the pinned commit, all passed; E1, E2, E3 carried forward from round 1 because the delta does not touch their paths.
