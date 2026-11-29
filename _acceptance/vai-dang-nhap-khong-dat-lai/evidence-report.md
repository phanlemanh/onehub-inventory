---
schema_version: 2
feature_slug: vai-dang-nhap-khong-dat-lai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 3bdefd2ae8d7e3f16cc51601fe3c0505688c9450
human_signoff:
---

# Evidence Report: vai-dang-nhap-khong-dat-lai

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-vai-dang-nhap-khong-dat-lai-E1-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-11-29T08:44:54Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    runs: 1, passes: 1 (deterministic, no variance)

- eval: E2
  run_id: minted-vai-dang-nhap-khong-dat-lai-E2-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-11-29T08:44:54Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    runs: 1, passes: 1 (deterministic, no variance)

- eval: E3
  run_id: minted-vai-dang-nhap-khong-dat-lai-E3-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-11-29T08:44:54Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    runs: 1, passes: 1 (deterministic, no variance)

- eval: E4
  run_id: minted-vai-dang-nhap-khong-dat-lai-E4-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-11-29T08:44:54Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    runs: 1, passes: 1 (deterministic, no variance)

- eval: E5
  run_id: minted-vai-dang-nhap-khong-dat-lai-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: tests/db/vai-dang-nhap-thu.db.test.ts
  verified_at: 2026-11-29T08:44:54Z
  output: |
    DB_LANE=${DB_LANE:-d} DB_PORT=${DB_PORT:-5571} npx vitest run -c vitest.db.config.ts tests/db/vai-dang-nhap-thu.db.test.ts --reporter=verbose
    runs: 1, passes: 1 (deterministic, no variance)

- eval: E6
  run_id: minted-vai-dang-nhap-khong-dat-lai-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/vai-dang-nhap-khong-dat-lai/rang/so-tay.mjs
  verified_at: 2026-11-29T08:44:54Z
  output: |
    so-tay: hàng kiem-nhanh nói đọc lại, dặn đợi, chỉ lối xoay và trỏ trang sự cố; trang sự cố đủ bốn mục

- eval: E7
  run_id: minted-vai-dang-nhap-khong-dat-lai-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-11-29T08:44:54Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-vai-dang-nhap-khong-dat-lai-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-11-29T08:44:54Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-vai-dang-nhap-khong-dat-lai-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-11-29T08:44:54Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh trên cả bản đang kiểm lẫn bản nền, chứng minh bộ thử chứ chưa chứng minh tính năng; nên viết lại để khẳng định hành vi mới, hoặc xác nhận là lưới chặn hồi quy có chủ ý):
- E1, E2, E3, E4 (cùng lệnh `npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose`)

Baseline khong do:
- DB_LANE=${DB_LANE:-d} DB_PORT=${DB_PORT:-5571} npx vitest run -c vitest.db.config.ts tests/db/vai-dang-nhap-thu.db.test.ts --reporter=verbose: bo qua baseline: tep tests/db/vai-dang-nhap-thu.db.test.ts co o cay dang kiem nhung chua co o merge-base f74843abc133194bceee25e2c98825a155470e2b — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/vai-dang-nhap-khong-dat-lai/rang/so-tay.mjs --root .: bo qua baseline: tep _acceptance/vai-dang-nhap-khong-dat-lai/rang/so-tay.mjs co o cay dang kiem nhung chua co o merge-base f74843abc133194bceee25e2c98825a155470e2b — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform (mọi eval chạy một lần, xác định, không có phương sai)

## Iterations

Round 1: E1–E7 đều xanh, hai lệnh suite (build, e2e) xanh. Không có mục cần người chốt ở phần chấm; các lỗi ngoài hợp đồng nằm trong review-findings.md.
