---
schema_version: 2
feature_slug: e2e-db-release-pr
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5627f329ad2a3b2f80f759d2e19d8233b7f53a18
human_signoff: Manh Phan 2026-12-02
---

# Evidence Report: e2e-db-release-pr

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2a | AC-2 | script | PASS |
| E2b | AC-2 | script | PASS |
| E2c | AC-2 | script | PASS |
| E2d | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E6b | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-e2e-db-release-pr-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/vitest.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/vitest.sh AC-2
    ma trận tệp x khoá đạt, gồm sáu dòng mới; bài phá thêm tools/deploy/** bị bắt.

- eval: E2a
  run_id: minted-e2e-db-release-pr-E2a-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/hai-chieu.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E2a
    hai-chieu E2a: both ways hold

- eval: E2b
  run_id: minted-e2e-db-release-pr-E2b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/vitest.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/vitest.sh AC-3
    khối «(AC-3)» đạt với danh sách mới.

- eval: E2c
  run_id: minted-e2e-db-release-pr-E2c-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/hai-chieu.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E2c
    hai-chieu E2c: both ways hold

- eval: E2d
  run_id: minted-e2e-db-release-pr-E2d-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/hai-chieu.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E2d
    hai-chieu E2d: both ways hold

- eval: E3
  run_id: minted-e2e-db-release-pr-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/vitest.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/vitest.sh PH-3
    bước main đạt; bài phá dùng base.sha bị bắt.

- eval: E4
  run_id: minted-e2e-db-release-pr-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/vitest.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/vitest.sh PH-4
    sáu bước sau bước main đều mang điều kiện same; đạt.

- eval: E5
  run_id: minted-e2e-db-release-pr-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/vitest.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/vitest.sh PH-5
    sáu ca (a) đến (f) trên bản lấy nông đạt; ba bài phá bị bắt.

- eval: E6
  run_id: minted-e2e-db-release-pr-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/vitest.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/vitest.sh PH-6
    bước main chỉ chạy ở pull_request; đạt.

- eval: E6b
  run_id: minted-e2e-db-release-pr-E6b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/vitest.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/vitest.sh AC-4
    khối «(AC-4)» cũ đạt không sửa.

- eval: E7
  run_id: minted-e2e-db-release-pr-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/hai-chieu.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E7
    hai-chieu E7: both ways hold

- eval: E8
  run_id: minted-e2e-db-release-pr-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/hai-chieu.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E8
    hai-chieu E8: both ways hold

- eval: E9
  run_id: minted-e2e-db-release-pr-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-release-pr/rang/hai-chieu.sh
  verified_at: 2026-12-02T14:53:55Z
  output: |
    cmd: bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E9
    hai-chieu E9: both ways hold

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-e2e-db-release-pr-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-02T14:53:55Z

- cmd: npm run build
  run_id: minted-e2e-db-release-pr-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-02T14:53:55Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-e2e-db-release-pr-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-02T14:53:55Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

### Baseline khong do

- bash _acceptance/e2e-db-release-pr/rang/vitest.sh AC-2: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E2a: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-db-release-pr/rang/vitest.sh AC-3: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E2c: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E2d: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-db-release-pr/rang/vitest.sh PH-3: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-db-release-pr/rang/vitest.sh PH-4: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-db-release-pr/rang/vitest.sh PH-5: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-db-release-pr/rang/vitest.sh PH-6: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-db-release-pr/rang/vitest.sh AC-4: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E7: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E8: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E9: bo qua baseline: tep _acceptance/e2e-db-release-pr/rang/hai-chieu.sh co o cay dang kiem nhung chua co o merge-base abd7e67e5e4d1f1da30252c02cae8371e6f02999 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: tất cả eval đạt, không eval nào đỏ; không có mục phán đoán nào cần người chốt.
