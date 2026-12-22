---
schema_version: 2
feature_slug: do-che-du-lieu-khi-nap
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: be24658da522e9d4b4f881662180282d48c9d891
human_signoff: Phan Le Manh 2026-12-23
---

# Evidence Report: do-che-du-lieu-khi-nap

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-do-che-du-lieu-khi-nap-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh
  verified_at: 2026-12-22T17:19:26Z
  output: |
    dem-ca: 1 ca đạt

    __EXIT=0

- eval: E2
  run_id: minted-do-che-du-lieu-khi-nap-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh
  verified_at: 2026-12-22T17:19:26Z
  output: |
    dem-ca: 1 ca đạt

    __EXIT=0

- eval: E3
  run_id: minted-do-che-du-lieu-khi-nap-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh
  verified_at: 2026-12-22T17:19:26Z
  output: |
    dem-ca: 1 ca đạt

    __EXIT=0

- eval: E4
  run_id: minted-do-che-du-lieu-khi-nap-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh
  verified_at: 2026-12-22T17:19:26Z
  output: |
    dem-ca: 6 ca đạt

    __EXIT=0

- eval: E5
  run_id: minted-do-che-du-lieu-khi-nap-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh
  verified_at: 2026-12-22T17:19:26Z
  output: |
    vung: 17 tệp đổi

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-do-che-du-lieu-khi-nap-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-22T17:19:26Z

- cmd: npm run build
  run_id: minted-do-che-du-lieu-khi-nap-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-22T17:19:26Z

- cmd: DATABASE_URL= make e2e
  run_id: r1-l8-1-20261222171926
  exit_code: 0
  verified_at: 2026-12-22T17:19:26Z

## Known limits

## Ngoài hợp đồng

Chín mục chờ người quyết ở Cổng Bằng chứng, chi tiết trong `review-findings.md`. Máy đề xuất `known-limits` cho cả chín. Các mục này chưa qua bác bỏ đối kháng.

- E4 mô tả lệnh `chay.sh E4-tu-kiem` không tồn tại (medium). Phần "Its own two directions" trong `expected` của E4 không chạy được như đã viết; kết quả đạt của E4 ở trên là của lệnh `chay.sh E4`.
- `evals.yaml` E4 dẫn lệnh tự kiểm không tồn tại và mô tả sai cách tự kiểm (low, trùng chủ đề với mục trên).
- `paths` của E3 và E4 thiếu `src/modules/imports/**` (medium).
- AC-5 không chừa chỗ cho mục sổ wiki mà AGENTS.md đòi (low).
- E5 có thể bỏ sót tệp `src/` bị chuyển vào vùng của hàng (low).
- Tự kiểm của E4 không đi qua tệp kết quả vitest (medium).
- Ca đếm cách viết riêng của công ty vẫn xanh khi bộ đếm bằng 0 (medium).
- Tự kiểm của bộ đếm chỉ phủ hai trong các trường hợp đỏ của AC-4 (low).
- Chiều đỏ "origin/main cũ hơn nhánh" của E5 chỉ thử bằng giá trị gõ tay (low).

## Analyst

none — không eval nào được ghi nhận xanh trên cả hai phía. Vòng này cũng không đo được baseline của eval nào (cả năm là n-a), nên so A/B chưa chứng được các eval có phân biệt code cũ và code mới.

Baseline không đo:

- bash _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh E1: bo qua baseline: tep _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh E2: bo qua baseline: tep _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh E3: bo qua baseline: tep _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh E4: bo qua baseline: tep _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh E5: bo qua baseline: tep _acceptance/do-che-du-lieu-khi-nap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi

Ghi chú về giờ: `verified_at` của mọi khối lấy từ dấu giờ trong mã lần chạy `make e2e` (`r1-l8-1-20261222171926`), không phải giờ đo riêng của từng lệnh.

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: E1–E5 đạt; ba lệnh suite (`make check`, `npm run build`, `make e2e`) đạt. Còn chín mục ngoài hợp đồng chờ người quyết.
