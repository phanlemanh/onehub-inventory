---
schema_version: 2
feature_slug: cho-ngan-mo-xong-that
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8deb1f3162f9e7c58c30915c8922bef8e0fadf69
human_signoff: Phan Le Manh 2026-12-22
---

# Evidence Report: cho-ngan-mo-xong-that

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env


Vòng 3 đạt. Ba lệnh suite chạy lại trong vòng này đều xanh. Tám eval E1–E8 mang sang từ vòng 2, không chạy lại, vì phần thay đổi sau vòng 2 không chạm đường dẫn của các eval ấy.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 2) |
| E2 | AC-2 | test | PASS (mang từ vòng 2) |
| E3 | AC-3 | test | PASS (mang từ vòng 2) |
| E4 | AC-4 | test | PASS (mang từ vòng 2) |
| E5 | AC-5 | test | PASS (mang từ vòng 2) |
| E6 | AC-6 | script | PASS (mang từ vòng 2) |
| E7 | AC-7 | test | PASS (mang từ vòng 2) |
| E8 | AC-8 | script | PASS (mang từ vòng 2) |

## Evidence

- eval: E1
  run_id: minted-cho-ngan-mo-xong-that-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E2
  run_id: minted-cho-ngan-mo-xong-that-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E3
  run_id: minted-cho-ngan-mo-xong-that-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E4
  run_id: minted-cho-ngan-mo-xong-that-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E5
  run_id: minted-cho-ngan-mo-xong-that-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E6
  run_id: minted-cho-ngan-mo-xong-that-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E7
  run_id: minted-cho-ngan-mo-xong-that-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E8
  run_id: minted-cho-ngan-mo-xong-that-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cho-ngan-mo-xong-that/rang/chay.sh
  verified_at: 2026-12-22T08:50:36Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cho-ngan-mo-xong-that-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-22T11:06:00Z

- cmd: npm run build
  run_id: minted-cho-ngan-mo-xong-that-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-22T11:06:00Z

- cmd: DATABASE_URL= make e2e
  run_id: r3-l3-1-20261222110600
  exit_code: 0
  verified_at: 2026-12-22T11:06:00Z

Cả ba lệnh chạy một lần trên Mini M6-01 phu-2. Kết quả máy trả về không kèm số bài qua, đỏ hay bỏ qua. Giờ verified_at của ba khối này lấy từ mốc giờ trong mã lượt chạy e2e của vòng 3.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay

Danh sách eval không phân biệt (xanh trên cả nhánh lẫn baseline) để trống. Trống ở đây không có nghĩa là các eval đã được chứng minh phân biệt code mới với code cũ: baseline không đo được eval nào, mọi eval ghi n-a.

Baseline khong do

- E1–E8: từ vòng 2, tệp `_acceptance/cho-ngan-mo-xong-that/rang/chay.sh` mà lệnh eval trỏ tới chưa có ở merge-base 40202dc63ef2c74af7bd7c5343820362ecff7bde. Đây là eval mới, chạy trên code cũ không phân biệt được gì.

## Variance

none — không eval nào có pass_rate lẫn.

## Iterations

Round 1: E2, E3, E8 failed. E2: ca đối chứng hàm cũ «ngan mo khi khung tre» khổ 1440 không trả về sớm. E3: ca đối chứng hàm cũ «ngan bam tre» khổ 360 đếm 3 lần bấm thay vì 2. E8: một bài đỏ, tests/e2e/sua-tren-o.spec.ts «phim-giu-nguyen» khổ 1440, chưa xác định nguyên nhân.

Round 2: E1–E8 đều đạt. Lệnh suite `DATABASE_URL= make e2e` đỏ một bài, tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts «AC-9 · phone and keys» khổ 1440, chưa xác định nguyên nhân.

Round 3: `make check`, `npm run build` và `DATABASE_URL= make e2e` đều xanh. E1–E8 mang sang từ vòng 2. Lượt e2e xanh này không giải thích được vì sao bài ở vòng 2 đỏ.

### Re-pin lần 1 — 2026-12-22, do gộp đầu của #411 vào nhánh sau chữ ký
run_id: repin-20261222T131054Z-55951
sha: 8deb1f3162f9e7c58c30915c8922bef8e0fadf69 · suites: 3 lệnh exit 0 · evals: 8/8 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/cho-ngan-mo-xong-that/rang/tron-bo.sh), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/cho-ngan-mo-xong-that/rang/tron-bo.sh), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/cho-ngan-mo-xong-that/rang/tron-bo.sh), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/cho-ngan-mo-xong-that/rang/tron-bo.sh), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/cho-ngan-mo-xong-that/rang/tron-bo.sh), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/cho-ngan-mo-xong-that/rang/tron-bo.sh), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/cho-ngan-mo-xong-that/rang/tron-bo.sh), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/cho-ngan-mo-xong-that/rang/tron-bo.sh)
