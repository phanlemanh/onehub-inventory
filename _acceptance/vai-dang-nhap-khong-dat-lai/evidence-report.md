---
schema_version: 2
feature_slug: vai-dang-nhap-khong-dat-lai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: bf555f1c9a11e549ff795a6bf408a87b9347843b
human_signoff:
---

# Evidence Report: vai-dang-nhap-khong-dat-lai

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS (mang từ vòng 1) |
| E3 | AC-3 | test | PASS (mang từ vòng 1) |
| E4 | AC-4 | test | PASS (mang từ vòng 1) |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-vai-dang-nhap-khong-dat-lai-E1-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-11-29T09:15:28Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    chạy 1 lần, đạt 1/1, không phương sai

- eval: E2
  run_id: minted-vai-dang-nhap-khong-dat-lai-E2-r1
  exit_code: 0
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-11-29T08:44:54Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-vai-dang-nhap-khong-dat-lai-E3-r1
  exit_code: 0
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-11-29T08:44:54Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-vai-dang-nhap-khong-dat-lai-E4-r1
  exit_code: 0
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-11-29T08:44:54Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-vai-dang-nhap-khong-dat-lai-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/vai-dang-nhap-khong-dat-lai/rang/e5.sh
  verified_at: 2026-11-29T09:15:28Z
  output: |
    bash _acceptance/vai-dang-nhap-khong-dat-lai/rang/e5.sh
    chạy 1 lần, đạt 1/1

- eval: E6
  run_id: minted-vai-dang-nhap-khong-dat-lai-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/vai-dang-nhap-khong-dat-lai/rang/so-tay.mjs
  verified_at: 2026-11-29T09:15:28Z
  output: |
    so-tay: hàng kiem-nhanh nói đọc lại, dặn đợi, chỉ lối xoay và trỏ trang sự cố; trang sự cố đủ bốn mục

- eval: E7
  run_id: minted-vai-dang-nhap-khong-dat-lai-E7-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.script.check
  verified_at: 2026-11-29T09:15:28Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-vai-dang-nhap-khong-dat-lai-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-11-29T09:15:28Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-vai-dang-nhap-khong-dat-lai-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-11-29T09:15:28Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên mã mới lẫn mã cũ, chứng minh khung chạy chứ chưa chứng minh tính năng; xác nhận là hàng rào hồi quy có chủ ý hoặc viết lại để đòi hành vi mới):

- E1: `npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose`
- E7: `make check`

Baseline khong do:

- bash _acceptance/vai-dang-nhap-khong-dat-lai/rang/e5.sh: bo qua baseline: tep _acceptance/vai-dang-nhap-khong-dat-lai/rang/e5.sh co o cay dang kiem nhung chua co o merge-base f74843abc133194bceee25e2c98825a155470e2b — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/vai-dang-nhap-khong-dat-lai/rang/so-tay.mjs --root .: bo qua baseline: tep _acceptance/vai-dang-nhap-khong-dat-lai/rang/so-tay.mjs co o cay dang kiem nhung chua co o merge-base f74843abc133194bceee25e2c98825a155470e2b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 đến E7 đều đạt trên commit 3bdefd2a.
Round 2: E1, E5, E6, E7 chạy lại trên bf555f1c (E5 chạy qua tệp lệnh ghi hồ sơ, lời hồ sơ khớp bài kiểm); E2, E3, E4 mang sang từ round 1 vì thay đổi không chạm đường dẫn của chúng. Mọi eval đạt.
