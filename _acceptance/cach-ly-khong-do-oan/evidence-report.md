---
schema_version: 2
feature_slug: cach-ly-khong-do-oan
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 391d642167456cbb143d25410a306db82e95ea83
human_signoff:
---

# Evidence Report: cach-ly-khong-do-oan

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-cach-ly-khong-do-oan-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T12:08:36Z
  output: |
    __EXIT=0

- eval: E2
  run_id: minted-cach-ly-khong-do-oan-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T12:08:36Z
  output: |
    __EXIT=0

- eval: E3
  run_id: r1-l3-1-20261224120836
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/rang/chay.sh
  verified_at: 2026-12-24T12:08:36Z
  output: |
    chay.sh E3: đạt
    __EXIT=0

- eval: E4
  run_id: minted-cach-ly-khong-do-oan-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T12:08:36Z
  output: |
    __EXIT=0

- eval: E5
  run_id: minted-cach-ly-khong-do-oan-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T12:08:36Z
  output: |
    __EXIT=0

- eval: E6
  run_id: minted-cach-ly-khong-do-oan-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T12:08:36Z
  output: |
    __EXIT=0

- eval: E7
  run_id: minted-cach-ly-khong-do-oan-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-24T12:08:36Z
  output: |
    __EXIT=0

- eval: E8
  run_id: minted-cach-ly-khong-do-oan-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/rang/chay.sh
  verified_at: 2026-12-24T12:08:36Z
  output: |
    chay.sh E8: đạt
    __EXIT=0

- eval: E9
  run_id: minted-cach-ly-khong-do-oan-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/rang/chay.sh
  verified_at: 2026-12-24T12:08:36Z
  output: |
    chay.sh E9: đạt
    __EXIT=0

- eval: E10
  run_id: minted-cach-ly-khong-do-oan-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-khong-do-oan/rang/chay.sh
  verified_at: 2026-12-24T12:08:36Z
  output: |
    chay.sh E10: đạt
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cach-ly-khong-do-oan-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-24T12:08:36Z

- cmd: npm run build
  run_id: minted-cach-ly-khong-do-oan-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-24T12:08:36Z

- cmd: DATABASE_URL= make e2e
  run_id: ba4pr8xfd
  exit_code: 0
  verified_at: 2026-12-24T12:08:36Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được thấy xanh trên cả hai phía. Cũng không eval nào được thấy đỏ trên baseline: cả mười eval đều là n-a, nên lượt này không có bằng chứng A/B về khả năng phân biệt.

### Baseline không đo

- npx vitest run tests/cach-ly-so-ca.test.ts --coverage.enabled=false --reporter=verbose -t "a listed case is never called unlisted": bo qua baseline: tep tests/cach-ly-so-ca.test.ts co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- npx vitest run tests/cach-ly-so-ca.test.ts --coverage.enabled=false --reporter=verbose -t "an unlisted case is still named": bo qua baseline: tep tests/cach-ly-so-ca.test.ts co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-khong-do-oan/rang/chay.sh E3: bo qua baseline: tep _acceptance/cach-ly-khong-do-oan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} npx vitest run -c vitest.db.config.ts tests/db/cach-ly-ban-mau.db.test.ts --reporter=verbose -t "applies each migration twice": bo qua baseline: tep tests/db/cach-ly-ban-mau.db.test.ts co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} npx vitest run -c vitest.db.config.ts tests/db/cach-ly-ban-mau.db.test.ts --reporter=verbose -t "template differs": bo qua baseline: tep tests/db/cach-ly-ban-mau.db.test.ts co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} npx vitest run -c vitest.db.config.ts tests/db/cach-ly-ban-mau.db.test.ts --reporter=verbose -t "database level": bo qua baseline: tep tests/db/cach-ly-ban-mau.db.test.ts co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} npx vitest run -c vitest.db.config.ts tests/db/cach-ly-ban-mau.db.test.ts --reporter=verbose -t "a migration that fails": bo qua baseline: tep tests/db/cach-ly-ban-mau.db.test.ts co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-khong-do-oan/rang/chay.sh E8: bo qua baseline: tep _acceptance/cach-ly-khong-do-oan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-khong-do-oan/rang/chay.sh E9: bo qua baseline: tep _acceptance/cach-ly-khong-do-oan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-khong-do-oan/rang/chay.sh E10: bo qua baseline: tep _acceptance/cach-ly-khong-do-oan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 76135b024f1925c5981631f1a7fa236a66d94761 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần cho kết quả lẫn lộn.

## Iterations

Round 1: không eval nào đỏ; ba lệnh suite xanh. Phát hiện của lượt review nằm ở review-findings.md, trong đó có một mục thuộc AC-1 (chiều đỏ của E1 trên Linux) cần người đọc trước khi ký. Phần đuôi đầu ra được giữ lại rất ngắn: không in số ca, giờ hay số đếm mà các eval mô tả.
