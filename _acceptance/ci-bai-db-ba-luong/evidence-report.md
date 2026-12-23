---
schema_version: 2
feature_slug: ci-bai-db-ba-luong
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6e42d44b175d1617732603f755df5f35356d7218
human_signoff:
---

# Evidence Report: ci-bai-db-ba-luong

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 2 bị từ chối vì lệnh chung `make check` không đạt. Lệnh này không gắn eval nào, nên `failed_evals` để trống. Tám eval đều đạt: bốn eval chạy lại ở round này (E3, E4, E6, E8), bốn eval mang sang từ round 1 (E1, E2, E5, E7).

`make check` dừng ở bước `typecheck`, chạy trên Mini M6-01 (khe phu-2). Lỗi nằm trong `.next/types/validator.ts`, tệp này trỏ tới trang `settings/zalo` và các route `api/v1/messaging`. Cây đang chấm không có các tệp ấy. Nhiều khả năng đó là phần sinh ra còn sót trong bản checkout của máy phụ từ một cây khác; điều này chưa được kiểm trên máy ấy. Các bước đứng sau `typecheck` trong lệnh này chưa có kết quả ở round này.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 1) |
| E2 | AC-2 | script | PASS (mang từ vòng 1) |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS (mang từ vòng 1) |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS (mang từ vòng 1) |
| E8 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ci-bai-db-ba-luong-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T16:05:04Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E2
  run_id: minted-ci-bai-db-ba-luong-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T16:05:04Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E3
  run_id: minted-ci-bai-db-ba-luong-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T18:19:59Z
  output: |
    vitest.sh: HP-3 ok (tests/ci-yml-patch.test.ts: 5 passed | 99 skipped (104), exit 0)

- eval: E4
  run_id: minted-ci-bai-db-ba-luong-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T18:19:59Z
  output: |
    vitest.sh: HP-4 ok (tests/dem-giao-nhan.test.ts: 9 passed | 21 skipped (30), exit 0; tests/bai-do.test.ts: 11 passed | 7 skipped (18), exit 0)

- eval: E5
  run_id: minted-ci-bai-db-ba-luong-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T16:05:04Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E6
  run_id: 51389707778
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/luot-ci.mjs
  verified_at: 2026-12-23T18:19:59Z
  output: |
    luot-ci: ok

- eval: E7
  run_id: minted-ci-bai-db-ba-luong-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T16:05:04Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E8
  run_id: minted-ci-bai-db-ba-luong-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/khong-noi.mjs
  verified_at: 2026-12-23T18:19:59Z
  output: |
    khong-noi: ok, 43 files changed, nothing loosened

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ci-bai-db-ba-luong-SUITE-make_check-r2
  exit_code: 2
  verified_at: 2026-12-23T18:19:59Z
  output: |
    .next/types/validator.ts(347,39): error TS2307: Cannot find module '../../src/app/(app)/settings/zalo/page.js' or its corresponding type declarations.
    .next/types/validator.ts(355,69): error TS2344: Type '__InvalidParamMatchingKeys' does not satisfy the constraint 'never'.
    .next/types/validator.ts(841,39): error TS2307: Cannot find module '../../src/app/api/v1/messaging/channel/code/route.js' or its corresponding type declarations.
    .next/types/validator.ts(881,39): error TS2307: Cannot find module '../../src/app/api/v1/messaging/service/route.js' or its corresponding type declarations.
    make: *** [typecheck] Error 2
    may-phu-xuat-xu: Mini M6-01 phu-2

- cmd: npm run build
  run_id: minted-ci-bai-db-ba-luong-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-23T18:19:59Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ci-bai-db-ba-luong-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-23T18:19:59Z

## Known limits

- Một PR chờ CI gần như không ngắn đi: sau hàng này phần lâu nhất vẫn là một phần cỡ 55 phút. Cái được là không còn hết giờ.
- Mỗi lượt CI dùng thêm một máy GitHub.
- Nếu cả hai nửa đều mất báo cáo mà vẫn xanh thì `dem` chỉ in một dòng, không đỏ, như hôm nay.

## Ngoài hợp đồng

- Chú thích đầu bai-do.sh còn nêu luật mã thoát cũ, trái với hành vi vừa sửa
- Chữ trên thẻ nêu 70,7 phút là của lượt CI cũ, không phải lượt đang lưu làm bằng chứng
- bai-do vẫn kết luận «khong co bai do» khi cả hai nửa bài cơ sở dữ liệu không để lại báo cáo đọc được
- khong-noi.mjs (E8) có ba nhánh đỏ của AC-8 không có đối chứng nào
- Đối chứng «puts an old line back» chỉ thử một trong ba dòng cũ của ci.yml
- (r1) Phép đo E8 (khong-noi.mjs) đỏ oan trên mọi nhánh mở sau khi hàng này vào main
- (r1) E6 bỏ qua số lần chạy: lượt CI đã lưu là lần 2, sau khi bai-db-1 đỏ ở lần 1
- (r1) PR chia CI kèm một sửa đổi không liên quan ở bài trình duyệt của DT-9
- (r1) Import trùng cùng một module trong hai tệp bài
- (r1) Đối chứng của E6 không phân biệt hai nửa
- (r1) Ba nhánh đỏ của judge() trong E6 không có đối chứng
- (r1) Cảnh báo «thieu bao cao» của bai-do không được kiểm khi đủ cả hai nửa
- (r1) Báo cáo nửa «xanh» trong một ca của bai-do viết tay
- (r1) Ca «đúng 65 phút thì không cảnh báo» chỉ có khẳng định âm tính

## Analyst

carried từ round 1 — baseline không đo lại round này

Không eval nào được ghi là xanh trên cả hai phía. Mọi eval có baseline n-a, nên chưa đo được eval nào phân biệt so với mã cũ.

Baseline không đo: ở round 1, các tệp lệnh của cả tám eval chưa có trên merge-base fc61af88654a9b7d658828f801fdb96072f2aa57. Đây là eval mới, chạy trên mã cũ không phân biệt được gì.

## Variance

none — không eval nào chạy nhiều lần với kết quả lẫn lộn.

## Iterations

Round 1: không eval nào trượt. Rà soát ghi một lỗi trong hợp đồng (AC-4) và chín mục ngoài hợp đồng.
Round 2: tám eval đạt (bốn chạy lại, bốn mang sang). `make check` không đạt ở bước `typecheck` vì `.next/types` trỏ tới tệp không có trong cây. Rà soát không ghi lỗi trong hợp đồng, thêm năm mục ngoài hợp đồng.
