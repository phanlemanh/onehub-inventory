---
schema_version: 2
feature_slug: loi-dua-ban-noi-dung-loi-goc
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: bdd89dcc61ebe50d9e4b7e71d3024f4738db6d96
human_signoff: Manh Phan 2026-12-09
---

# Evidence Report: loi-dua-ban-noi-dung-loi-goc

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-loi-dua-ban-noi-dung-loi-goc-E1-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-08T16:27:57Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    bộ tools/deploy xanh (chạy một lần, không phương sai)

- eval: E2
  run_id: minted-loi-dua-ban-noi-dung-loi-goc-E2-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-08T16:27:57Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    bộ tools/deploy xanh (chạy một lần, không phương sai)

- eval: E3
  run_id: minted-loi-dua-ban-noi-dung-loi-goc-E3-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-08T16:27:57Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    bộ tools/deploy xanh (chạy một lần, không phương sai)

- eval: E4
  run_id: minted-loi-dua-ban-noi-dung-loi-goc-E4-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-08T16:27:57Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    bộ tools/deploy xanh (chạy một lần, không phương sai)

- eval: E5
  run_id: minted-loi-dua-ban-noi-dung-loi-goc-E5-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-08T16:27:57Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    bộ tools/deploy xanh (chạy một lần, không phương sai)

- eval: E6
  run_id: minted-loi-dua-ban-noi-dung-loi-goc-E6-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-08T16:27:57Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    bộ tools/deploy xanh (chạy một lần, không phương sai)

- eval: E7
  run_id: minted-loi-dua-ban-noi-dung-loi-goc-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/loi-dua-ban-noi-dung-loi-goc/rang/hai-chieu.mjs
  verified_at: 2026-12-08T16:27:57Z
  output: |
    E7 hai chiều: xanh trên vật, đỏ trên bản sao (health.ts đổi chữ hằng, len-ban.mjs giữ nguyên)

- eval: E8
  run_id: minted-loi-dua-ban-noi-dung-loi-goc-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/loi-dua-ban-noi-dung-loi-goc/rang/thu-that.mjs
  verified_at: 2026-12-08T16:27:57Z
  output: |
    E8: Postgres thật phân đúng mật khẩu sai, cổng đóng và hết giờ; bản sao phá bị bắt

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-loi-dua-ban-noi-dung-loi-goc-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-08T16:27:57Z

- cmd: npm run build
  run_id: minted-loi-dua-ban-noi-dung-loi-goc-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-08T16:27:57Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-loi-dua-ban-noi-dung-loi-goc-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-08T16:27:57Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả bản đang kiểm lẫn baseline), chứng minh bộ chạy chứ chưa chứng minh tính năng; cần viết lại để khẳng định hành vi mới, hoặc xác nhận là lưới hồi quy có chủ ý:

- npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose: E1, E2, E3, E4, E5, E6

Baseline khong do:

- node _acceptance/loi-dua-ban-noi-dung-loi-goc/rang/hai-chieu.mjs E7: bo qua baseline: tep _acceptance/loi-dua-ban-noi-dung-loi-goc/rang/hai-chieu.mjs co o cay dang kiem nhung chua co o merge-base 870dec6d8d456b818fdddc782d580b9fd62456a0 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-v} DB_PORT=${DB_PORT:-5593} node _acceptance/loi-dua-ban-noi-dung-loi-goc/rang/thu-that.mjs: bo qua baseline: tep _acceptance/loi-dua-ban-noi-dung-loi-goc/rang/thu-that.mjs co o cay dang kiem nhung chua co o merge-base 870dec6d8d456b818fdddc782d580b9fd62456a0 — eval moi, chay tren code cu khong phan biet gi

Không có mục judgment nào trong hợp đồng này (cả tám eval đều là test hoặc script), nên không có hội đồng chấm.

## Variance

none — mọi eval chạy một lần, xác định, không có phương sai.

## Iterations

Round 1: lịch sử round cũ nằm trong run-log của round trước; bước soạn này không nhận được chi tiết.
Round 2: E1–E8 xanh, ba lệnh suite xanh; còn 5 phát hiện ngoài hợp đồng ghi ở review-findings.md để người quyết ở Cổng 2.
