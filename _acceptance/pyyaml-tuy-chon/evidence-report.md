---
schema_version: 2
feature_slug: pyyaml-tuy-chon
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9f05e5e9afe1de6ffb709b3a3e98d8e81e2c0c68
human_signoff:
---

# Evidence Report: pyyaml-tuy-chon

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-pyyaml-tuy-chon-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T15:16:37Z
  output: |
    AC-1 ok: HEAD {"a": 1, "b": null, "c": null}; base reader fails with 'bad flow map'

- eval: E2
  run_id: minted-pyyaml-tuy-chon-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T15:16:37Z
  output: |
    AC-2 ok: HEAD reports "unknown key 'server'" with empty stderr; base reader dies with 'bad flow map'

- eval: E3
  run_id: minted-pyyaml-tuy-chon-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T15:16:37Z
  output: |
    AC-3 ok: 224 files read the same as the base reader, 1 the base reader cannot read; a broken copy differs on 181 files

- eval: E4
  run_id: minted-pyyaml-tuy-chon-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T15:16:37Z
  output: |
    AC-4 ok: 293 test files, none imports PyYAML; at the base the scan finds ['tests/db/nhap-excel.db.test.ts', 'tests/nhap-excel-ontology.test.ts']; a planted yaml.load is caught

- eval: E5
  run_id: minted-pyyaml-tuy-chon-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T15:16:37Z
  output: |
    AC-5 ok: no assertion removed or changed in 3 test files since 47e7d1d6; a copy with one expect removed is caught

- eval: E6
  run_id: minted-pyyaml-tuy-chon-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T15:16:37Z
  output: |
    (no output tail captured by the runner; the command finished successfully)

- eval: E7
  run_id: minted-pyyaml-tuy-chon-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T15:16:37Z
  output: |
    (Use `node --trace-warnings ...` to show where the warning was created)

- eval: E8
  run_id: minted-pyyaml-tuy-chon-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pyyaml-tuy-chon/rang/kiem.py
  verified_at: 2026-12-06T15:16:37Z
  output: |
    AC-8 ok: on ['architecture/modules.yaml', 'ontology/actions.yaml', 'ontology/entities/ImportRun.yaml', 'ontology/relations.yaml'] the fallback reader under python3 -S equals PyYAML 6.0.4; a broken copy differs on 2

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-pyyaml-tuy-chon-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-06T15:16:37Z

- cmd: npm run build
  run_id: minted-pyyaml-tuy-chon-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-06T15:16:37Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-pyyaml-tuy-chon-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-06T15:16:37Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — danh sách eval không-phân-biệt là rỗng; tuy vậy baseline không đo được cho cả 8 eval (xem dưới).

Baseline khong do:
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E1: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E2: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 -S _acceptance/pyyaml-tuy-chon/rang/kiem.py E3: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E4: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E5: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E6: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E7: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi
- python3 _acceptance/pyyaml-tuy-chon/rang/kiem.py E8: bo qua baseline: tep _acceptance/pyyaml-tuy-chon/rang/kiem.py co o cay dang kiem nhung chua co o merge-base c73d593e16376ccfb2350fb32c1354358f71db06 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: tất cả 8 eval và 3 lệnh suite đạt; không có eval nào cần phán đoán của người. Verdict PASS.
