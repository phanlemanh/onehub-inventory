---
schema_version: 2
feature_slug: do-dau-ra-trang-khach
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6b6d68c9714a7966143af64436973bd1dd322471
human_signoff: Manh Phan 2026-12-22
---

# Evidence Report: do-dau-ra-trang-khach

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env


Vòng 3 đạt. Bốn eval của hợp đồng và ba lệnh hồi quy đều đạt, và không còn mục nào trong hợp đồng đang mở. AC-4 được đọc trong giới hạn ghi ở mục Notes của hợp đồng (chủ kho chọn «Đổi cách đo» sau vòng 2). Các mục ngoài hợp đồng nằm ở `review-findings.md`.

Workflow không truyền giờ chạy của lượt này. Các dòng `verified_at` ghi giờ của bản được chấm (commit `6b6d68c9`), là mốc sớm nhất lượt chấm có thể chạy, không phải giờ đo được của từng lệnh.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-do-dau-ra-trang-khach-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-dau-ra-trang-khach/rang/chay.sh
  verified_at: 2026-12-22T08:11:47Z
  output: |
    bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E1
    __EXIT=0

- eval: E2
  run_id: minted-do-dau-ra-trang-khach-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-dau-ra-trang-khach/rang/chay.sh
  verified_at: 2026-12-22T08:11:47Z
  output: |
    bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E2
    __EXIT=0

- eval: E3
  run_id: minted-do-dau-ra-trang-khach-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-dau-ra-trang-khach/rang/chay.sh
  verified_at: 2026-12-22T08:11:47Z
  output: |
    bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E3
    __EXIT=0

- eval: E4
  run_id: minted-do-dau-ra-trang-khach-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-dau-ra-trang-khach/rang/chay.sh
  verified_at: 2026-12-22T08:11:47Z
  output: |
    bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E4
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-do-dau-ra-trang-khach-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-22T08:11:47Z

- cmd: npm run build
  run_id: minted-do-dau-ra-trang-khach-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-22T08:11:47Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-do-dau-ra-trang-khach-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-22T08:11:47Z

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

Round 2: E1–E4 và cả ba lệnh hồi quy đạt. Còn ba mục trong hợp đồng ở AC-4 (đọc trường riêng của sàn theo mã; số tầng thô ở nấc thấp hoặc cao). Trả về bước thực hiện; chủ kho chọn «Đổi cách đo».

Round 3: E1–E4 và cả ba lệnh hồi quy đạt; không còn mục trong hợp đồng.
