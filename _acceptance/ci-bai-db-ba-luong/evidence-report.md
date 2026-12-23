---
schema_version: 2
feature_slug: ci-bai-db-ba-luong
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 24b51e9addd24ec17794bdb653b5f744aae39683
human_signoff: Phan Le Manh 2026-12-24
---

# Evidence Report: ci-bai-db-ba-luong

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 3 chỉ chạy lại ba lệnh chung: `make check`, `npm run build` và `DATABASE_URL= make e2e`. Cả ba đạt, chạy trên Mini M6-01 (khe phu-2). Không eval nào chạy lại ở round này: E1, E2, E5, E7 mang sang từ round 1; E3, E4, E6, E8 mang sang từ round 2.

`verified_at` của ba lệnh chung là giờ phiên chấm nhận báo xong của lượt chạy nền `bg86865g9` (lượt `make e2e`). Hai lệnh còn lại không có giờ riêng trong dữ liệu được giao nên ghi cùng giờ ấy.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 1) |
| E2 | AC-2 | script | PASS (mang từ vòng 1) |
| E3 | AC-3 | script | PASS (mang từ vòng 2) |
| E4 | AC-4 | script | PASS (mang từ vòng 2) |
| E5 | AC-5 | script | PASS (mang từ vòng 1) |
| E6 | AC-6 | script | PASS (mang từ vòng 2) |
| E7 | AC-7 | script | PASS (mang từ vòng 1) |
| E8 | AC-8 | script | PASS (mang từ vòng 2) |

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
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E4
  run_id: minted-ci-bai-db-ba-luong-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ci-bai-db-ba-luong/rang/vitest.sh
  verified_at: 2026-12-23T18:19:59Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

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
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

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
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ci-bai-db-ba-luong-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-23T18:52:46Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

- cmd: npm run build
  run_id: minted-ci-bai-db-ba-luong-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-23T18:52:46Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

- cmd: DATABASE_URL= make e2e
  run_id: bg86865g9
  exit_code: 0
  verified_at: 2026-12-23T18:52:46Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

## Known limits

- Một PR chờ CI gần như không ngắn đi: sau hàng này phần lâu nhất vẫn là một phần cỡ 55 phút. Cái được là không còn hết giờ.
- Mỗi lượt CI dùng thêm một máy GitHub.
- Nếu cả hai nửa đều mất báo cáo mà vẫn xanh thì `dem` chỉ in một dòng, không đỏ, như hôm nay.

## Ngoài hợp đồng

- (r2) Chú thích đầu bai-do.sh còn nêu luật mã thoát cũ, trái với hành vi vừa sửa
- (r2) Chữ trên thẻ nêu 70,7 phút là của lượt CI cũ, không phải lượt đang lưu làm bằng chứng
- (r2) bai-do vẫn kết luận «khong co bai do» khi cả hai nửa bài cơ sở dữ liệu không để lại báo cáo đọc được
- (r2) khong-noi.mjs (E8) có ba nhánh đỏ của AC-8 không có đối chứng nào
- (r2) Đối chứng «puts an old line back» chỉ thử một trong ba dòng cũ của ci.yml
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
Round 2: bị từ chối vì lệnh chung `make check` không đạt ở bước `typecheck`; tám eval đều đạt. Rà soát không ghi lỗi trong hợp đồng, thêm năm mục ngoài hợp đồng.
Giữa round 2 và round 3: theo `evidence/vong-2-chay-lai-make-check.md`, nguyên nhân là thư mục `.next` còn sót từ bản build của PR #399 trên cùng máy, và một lần chạy lại `make check` tại 6e42d44b1 đã đạt. Tệp ấy ghi lượt chạy lại ba lệnh chung không tính là vòng chấm theo luật 48 của đợt; bộ công cụ đánh số nó là 3.
Round 3: ba lệnh chung đạt tại 24b51e9ad. Tám eval mang sang, không chạy lại.
