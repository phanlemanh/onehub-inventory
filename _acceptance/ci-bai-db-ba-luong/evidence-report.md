---
schema_version: 2
feature_slug: ci-bai-db-ba-luong
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b86804b5e4b263d973872ec68dab062fe3a36600
human_signoff:
---

# Evidence Report: ci-bai-db-ba-luong

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |

Các eval máy đều đạt. Rà soát còn một lỗi trong hợp đồng (AC-4, mức low: `make bai-do` vẫn kết luận đạt trọn khi một nửa không có báo cáo) và chín mục ngoài hợp đồng, ghi đầy đủ ở `review-findings.md`.

## Evidence

- eval: E1
  run_id: minted-ci-bai-db-ba-luong-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T16:05:04Z
  output: |
    vitest.sh: HP-1 ok (tests/ci-db.test.ts: 12 passed | 25 skipped (37), exit 0)

- eval: E2
  run_id: minted-ci-bai-db-ba-luong-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T16:05:04Z
  output: |
    vitest.sh: HP-2 ok (tests/ci-db.test.ts: 9 passed | 28 skipped (37), exit 0)

- eval: E3
  run_id: minted-ci-bai-db-ba-luong-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T16:05:04Z
  output: |
    vitest.sh: HP-3 ok (tests/ci-yml-patch.test.ts: 5 passed | 99 skipped (104), exit 0)

- eval: E4
  run_id: minted-ci-bai-db-ba-luong-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T16:05:04Z
  output: |
    vitest.sh: HP-4 ok (tests/dem-giao-nhan.test.ts: 9 passed | 21 skipped (30), exit 0; tests/bai-do.test.ts: 5 passed | 7 skipped (12), exit 0)

- eval: E5
  run_id: minted-ci-bai-db-ba-luong-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T16:05:04Z
  output: |
    vitest.sh: HP-5 ok (tests/ci-db-chia-phan.test.ts: 8 passed | 54 skipped (62), exit 0)

- eval: E6
  run_id: 51326068555
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/luot-ci.mjs
  verified_at: 2026-12-23T16:05:04Z
  output: |
    luot-ci: ok

- eval: E7
  run_id: minted-ci-bai-db-ba-luong-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T16:05:04Z
  output: |
    vitest.sh: HP-7 ok (tests/dem-giao-nhan.test.ts: 5 passed | 25 skipped (30), exit 0)

- eval: E8
  run_id: minted-ci-bai-db-ba-luong-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/khong-noi.mjs
  verified_at: 2026-12-23T16:05:04Z
  output: |
    khong-noi: ok, 38 files changed, nothing loosened

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ci-bai-db-ba-luong-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-23T16:05:04Z

- cmd: npm run build
  run_id: minted-ci-bai-db-ba-luong-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-23T16:05:04Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ci-bai-db-ba-luong-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-23T16:05:04Z

## Known limits

- Một PR chờ CI gần như không ngắn đi: sau hàng này phần lâu nhất vẫn là một phần cỡ 55 phút. Cái được là không còn hết giờ.
- Mỗi lượt CI dùng thêm một máy GitHub.
- Nếu cả hai nửa đều mất báo cáo mà vẫn xanh thì `dem` chỉ in một dòng, không đỏ, như hôm nay.

## Ngoài hợp đồng

- Phép đo E8 (khong-noi.mjs) đỏ oan trên mọi nhánh mở sau khi hàng này vào main
- E6 bỏ qua số lần chạy: lượt CI đã lưu là lần 2, sau khi bai-db-1 đỏ ở lần 1
- PR chia CI kèm một sửa đổi không liên quan ở bài trình duyệt của DT-9
- Import trùng cùng một module trong hai tệp bài
- Đối chứng của E6 không phân biệt hai nửa
- Ba nhánh đỏ của judge() trong E6 không có đối chứng
- Cảnh báo «thieu bao cao» của bai-do không được kiểm khi đủ cả hai nửa
- Báo cáo nửa «xanh» trong một ca của bai-do viết tay
- Ca «đúng 65 phút thì không cảnh báo» chỉ có khẳng định âm tính

## Analyst

none — không eval nào được ghi là xanh trên cả hai phía. Mọi eval có baseline n-a, nên lượt này chưa đo được eval nào phân biệt so với mã cũ.

Baseline khong do

- bash _acceptance/ci-bai-db-ba-luong/rang/vitest.sh HP-1: bo qua baseline: tep _acceptance/ci-bai-db-ba-luong/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base fc61af88654a9b7d658828f801fdb96072f2aa57 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-bai-db-ba-luong/rang/vitest.sh HP-2: bo qua baseline: tep _acceptance/ci-bai-db-ba-luong/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base fc61af88654a9b7d658828f801fdb96072f2aa57 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-bai-db-ba-luong/rang/vitest.sh HP-3: bo qua baseline: tep _acceptance/ci-bai-db-ba-luong/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base fc61af88654a9b7d658828f801fdb96072f2aa57 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-bai-db-ba-luong/rang/vitest.sh HP-4: bo qua baseline: tep _acceptance/ci-bai-db-ba-luong/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base fc61af88654a9b7d658828f801fdb96072f2aa57 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-bai-db-ba-luong/rang/vitest.sh HP-5: bo qua baseline: tep _acceptance/ci-bai-db-ba-luong/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base fc61af88654a9b7d658828f801fdb96072f2aa57 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ci-bai-db-ba-luong/rang/luot-ci.mjs: bo qua baseline: tep _acceptance/ci-bai-db-ba-luong/rang/luot-ci.mjs co o cay dang kiem nhung chua co o merge-base fc61af88654a9b7d658828f801fdb96072f2aa57 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ci-bai-db-ba-luong/rang/vitest.sh HP-7: bo qua baseline: tep _acceptance/ci-bai-db-ba-luong/rang/vitest.sh co o cay dang kiem nhung chua co o merge-base fc61af88654a9b7d658828f801fdb96072f2aa57 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ci-bai-db-ba-luong/rang/khong-noi.mjs: bo qua baseline: tep _acceptance/ci-bai-db-ba-luong/rang/khong-noi.mjs co o cay dang kiem nhung chua co o merge-base fc61af88654a9b7d658828f801fdb96072f2aa57 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần với kết quả lẫn lộn.

## Iterations

Round 1: không eval nào trượt. Rà soát ghi một lỗi trong hợp đồng (AC-4) và chín mục ngoài hợp đồng.
