---
schema_version: 2
feature_slug: do-dau-ra-trang-khach
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 70412b99f8083fc645194a4eb26315b2e70e5562
human_signoff:
---

# Evidence Report: do-dau-ra-trang-khach

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env


Vòng 2 bị trả lại. Bốn eval của hợp đồng và ba lệnh hồi quy đều đạt, nên `failed_evals` để rỗng. Phần còn mở là ba mục trong hợp đồng ở AC-4: có những cách làm lộ trường nội bộ hoặc số tầng thô mà phép đo vẫn xanh. Chi tiết ở `review-findings.md`. Theo cả ba mục, mã sản phẩm hôm nay không có kiểu lộ ấy.

Workflow không truyền giờ chạy của lượt này. Các dòng `verified_at` ghi giờ của bản được chấm (commit `70412b99`), là mốc sớm nhất lượt chấm có thể chạy, không phải giờ đo được của từng lệnh.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-do-dau-ra-trang-khach-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-dau-ra-trang-khach/rang/chay.sh
  verified_at: 2026-12-22T06:34:33Z
  output: |
    bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E1
    __EXIT=0

- eval: E2
  run_id: minted-do-dau-ra-trang-khach-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-dau-ra-trang-khach/rang/chay.sh
  verified_at: 2026-12-22T06:34:33Z
  output: |
    bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E2
    __EXIT=0

- eval: E3
  run_id: minted-do-dau-ra-trang-khach-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-dau-ra-trang-khach/rang/chay.sh
  verified_at: 2026-12-22T06:34:33Z
  output: |
    bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E3
    __EXIT=0

- eval: E4
  run_id: minted-do-dau-ra-trang-khach-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-dau-ra-trang-khach/rang/chay.sh
  verified_at: 2026-12-22T06:34:33Z
  output: |
    bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E4
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-do-dau-ra-trang-khach-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-22T06:34:33Z

- cmd: npm run build
  run_id: minted-do-dau-ra-trang-khach-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-22T06:34:33Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-do-dau-ra-trang-khach-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-22T06:34:33Z

Dòng tổng của `make check`: `make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance`. Đuôi đầu ra của `make e2e`: `gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai`.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Danh sách eval không phân biệt được ghi nhận: rỗng. Cả bốn eval đều có baseline n-a, nên chưa có phép đo nào chứng minh chúng đỏ trên mã cũ.

### Baseline khong do

- E1, E2, E3, E4: `evals.yaml` không đổi từ lần đối chứng ở round 1. Ở round 1, đối chứng bị bỏ qua vì tệp `_acceptance/do-dau-ra-trang-khach/rang/chay.sh` chưa có ở merge-base `40202dc63ef2c74af7bd7c5343820362ecff7bde` (eval mới, chạy trên mã cũ không phân biệt được gì).

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: E1–E4, `make check` và `npm run build` đạt; `DATABASE_URL= make e2e` đỏ 3 ca ở khổ 1440, nguyên nhân chưa xác định; còn hai mục trong hợp đồng ở AC-4. Trả về bước thực hiện.

Round 2: E1–E4 và cả ba lệnh hồi quy đạt, kể cả `DATABASE_URL= make e2e` (nguyên nhân của lần đỏ ở round 1 vẫn chưa xác định). Còn ba mục trong hợp đồng ở AC-4: đọc trường riêng của sàn theo mã (mức vừa), và số tầng thô ở nấc thấp hoặc cao (hai mục cùng một khoảng hở, mức thấp và nặng). Mục mức nặng thuộc cùng họ «Hình dạng 5» đã gặp ở round 1. Trả về bước thực hiện.
