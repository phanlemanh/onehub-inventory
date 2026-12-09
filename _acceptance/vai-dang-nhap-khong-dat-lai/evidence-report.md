---
schema_version: 2
feature_slug: vai-dang-nhap-khong-dat-lai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: cc6560b981556b7e435ffec11e0e3826377c9631
human_signoff: Manh Phan 2026-11-29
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
  run_id: minted-vai-dang-nhap-khong-dat-lai-E1-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-11-29T10:09:05Z
  output: |
    cmd: npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    Các ca «E1 · …» xanh, lệnh kết thúc thành công.

- eval: E2
  run_id: minted-vai-dang-nhap-khong-dat-lai-E2-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-11-29T10:09:05Z
  output: |
    cmd: npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    Các ca «E2 · …» xanh, lệnh kết thúc thành công.

- eval: E3
  run_id: minted-vai-dang-nhap-khong-dat-lai-E3-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-11-29T10:09:05Z
  output: |
    cmd: npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    Các ca «E3 · …» xanh, lệnh kết thúc thành công.

- eval: E4
  run_id: minted-vai-dang-nhap-khong-dat-lai-E4-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.test.deploy_kiem
  verified_at: 2026-11-29T10:09:05Z
  output: |
    cmd: npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose
    Các ca «E4 · …» xanh, lệnh kết thúc thành công.

- eval: E5
  run_id: minted-vai-dang-nhap-khong-dat-lai-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/vai-dang-nhap-khong-dat-lai/rang/e5.sh
  verified_at: 2026-11-29T10:09:05Z
  output: |
    cmd: bash _acceptance/vai-dang-nhap-khong-dat-lai/rang/e5.sh
    Hai ca «E5 · …» xanh, lệnh kết thúc thành công.

- eval: E6
  run_id: minted-vai-dang-nhap-khong-dat-lai-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/vai-dang-nhap-khong-dat-lai/rang/so-tay.mjs
  verified_at: 2026-11-29T10:09:05Z
  output: |
    so-tay: hàng kiem-nhanh nói đọc lại, dặn đợi, chỉ lối xoay và trỏ trang sự cố; trang sự cố đủ bốn mục

- eval: E7
  run_id: minted-vai-dang-nhap-khong-dat-lai-E7-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.script.check
  verified_at: 2026-11-29T10:09:05Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-vai-dang-nhap-khong-dat-lai-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-11-29T10:09:05Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-vai-dang-nhap-khong-dat-lai-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-11-29T10:09:05Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh harness chứ không phải tính năng; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- npx vitest run tools/deploy --coverage.enabled=false --reporter=verbose — E1, E2, E3, E4
- make check — E7

Baseline không đo:
- bash _acceptance/vai-dang-nhap-khong-dat-lai/rang/e5.sh: bỏ qua baseline: tệp _acceptance/vai-dang-nhap-khong-dat-lai/rang/e5.sh có ở cây đang kiểm nhưng chưa có ở merge-base f74843abc133194bceee25e2c98825a155470e2b — eval mới, chạy trên code cũ không phân biệt gì
- node _acceptance/vai-dang-nhap-khong-dat-lai/rang/so-tay.mjs --root .: bỏ qua baseline: tệp _acceptance/vai-dang-nhap-khong-dat-lai/rang/so-tay.mjs có ở cây đang kiểm nhưng chưa có ở merge-base f74843abc133194bceee25e2c98825a155470e2b — eval mới, chạy trên code cũ không phân biệt gì

## Variance

none — every multi-run eval is uniform

## Iterations

Round 3: cả bảy eval và hai lệnh suite xanh; không có eval đỏ, không có mục chờ người chốt. Các round trước: xem lịch sử trong run-log.jsonl.

### Re-pin lần 1 — 2026-12-08, do hàng 22a đổi tools/deploy, docs/van-hanh/dua-ban-len.md và health.ts mà hồ sơ này đo
run_id: repin-20261208T170117Z-41254
sha: cc6560b981556b7e435ffec11e0e3826377c9631 · suites: 3 lệnh exit 0 · evals: 7/7 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
