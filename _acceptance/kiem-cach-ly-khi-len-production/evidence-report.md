---
schema_version: 2
feature_slug: kiem-cach-ly-khi-len-production
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 68c316abfdededf94dad75b4c424fd1bd53a7dd0
human_signoff: Phan Le Manh 2026-12-18
---

# Evidence Report: kiem-cach-ly-khi-len-production

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E5b | AC-5 | script | PASS |
| E6 | AC-6 | test | PASS |
| E8 | AC-8 | script | PASS |
| E7 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-kiem-cach-ly-khi-len-production-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-18T08:35:38Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    ca «E1 · thứ tự khai» pass

- eval: E2
  run_id: minted-kiem-cach-ly-khi-len-production-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-18T08:35:38Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    hai ca «xanh qua make» và hai ca «bộ kiểm cách ly chạy trên chính cơ sở dữ liệu đích» pass

- eval: E3
  run_id: minted-kiem-cach-ly-khi-len-production-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-18T08:35:38Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    ca «production · cach-ly · bộ kiểm cách ly đỏ» pass

- eval: E4
  run_id: minted-kiem-cach-ly-khi-len-production-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-18T08:35:38Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    ma trận bước đỏ và nhóm lùi sau gắn tên miền pass ở hai môi trường

- eval: E5
  run_id: minted-kiem-cach-ly-khi-len-production-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-18T08:35:38Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    ca «E4 · sổ tay kể đúng thứ tự bước» và ca chiều đỏ pass

- eval: E5b
  run_id: minted-kiem-cach-ly-khi-len-production-E5b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/kiem-cach-ly-khi-len-production/rang/so-tay-cach-ly.sh
  verified_at: 2026-12-18T08:35:38Z
  output: |
    so-tay: hàng cach-ly chỉ dự án môi trường đỏ

- eval: E6
  run_id: minted-kiem-cach-ly-khi-len-production-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-12-18T08:35:38Z
  output: |
    npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    hai ca «E6 · <env>: bộ kiểm in lại hai chuỗi kết nối rồi đỏ» pass

- eval: E8
  run_id: minted-kiem-cach-ly-khi-len-production-E8-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.script.cach_ly_dich
  verified_at: 2026-12-18T08:35:38Z
  output: |
    npx vitest run -c vitest.db.config.ts tests/db/cach-ly-dich.db.test.ts --reporter=verbose
    mọi ca cách ly đích pass trên Postgres của làn

- eval: E7
  run_id: minted-kiem-cach-ly-khi-len-production-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-18T08:35:38Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-kiem-cach-ly-khi-len-production-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-18T08:35:38Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-kiem-cach-ly-khi-len-production-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-18T08:35:38Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline): E8 (`DB_LANE=${DB_LANE:-k} DB_PORT=${DB_PORT:-5564} npx vitest run -c vitest.db.config.ts tests/db/cach-ly-dich.db.test.ts --reporter=verbose`). Đây là phép đo dùng lại nguyên của hàng 22, đóng vai regression-guard có chủ ý, không đo hành vi mới.

Baseline không đo:
- npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- bash _acceptance/kiem-cach-ly-khi-len-production/rang/so-tay-cach-ly.sh: bo qua baseline: tep _acceptance/kiem-cach-ly-khi-len-production/rang/so-tay-cach-ly.sh co o cay dang kiem nhung chua co o merge-base 68062996683cf8c9848e8ada2892d128ecfab7b1 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval xanh, không eval nào đỏ; verdict PASS.

### Re-pin lần 1 — 2026-12-18, do gộp main 584c7dce7 sau chữ ký
run_id: repin-20261218T105941Z-36205
sha: 68c316abfdededf94dad75b4c424fd1bd53a7dd0 · suites: 3 lệnh exit 0 · evals: 9/9 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (vùng bị chạm: tools/deploy/deploy.test.ts), E2 (vùng bị chạm: tools/deploy/deploy.test.ts), E3 (vùng bị chạm: tools/deploy/deploy.test.ts), E4 (vùng bị chạm: tools/deploy/deploy.test.ts), E5 (vùng bị chạm: docs/van-hanh/dua-ban-len.md), E5b (vùng bị chạm: docs/van-hanh/dua-ban-len.md), E6 (vùng bị chạm: tools/deploy/deploy.test.ts), E8 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E7 (lệnh trùng một suite chung — suite luôn chạy)
