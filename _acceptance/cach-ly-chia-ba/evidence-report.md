---
schema_version: 2
feature_slug: cach-ly-chia-ba
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ee994131d66338e3c2002bd9c079cf61f9cd2a6b
human_signoff: Phan Le Manh 2027-01-01
---

# Evidence Report: cach-ly-chia-ba

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-cach-ly-chia-ba-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-chia-ba/rang/chay.sh
  verified_at: 2026-12-31T17:35:09Z
  output: |
    E1: 5 expect calls before, the same after; three runs in three cases; limits as they were; 11 controls named; 18 files in the commits of this record

    __EXIT=0

- eval: E2
  run_id: minted-cach-ly-chia-ba-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-chia-ba/rang/chay.sh
  verified_at: 2026-12-31T17:35:09Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E3
  run_id: minted-cach-ly-chia-ba-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-chia-ba/rang/chay.sh
  verified_at: 2026-12-31T17:35:09Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E4
  run_id: r1-l4-1-20261231173509
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-chia-ba/rang/chay.sh
  verified_at: 2026-12-31T17:35:09Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E5
  run_id: minted-cach-ly-chia-ba-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cach-ly-chia-ba/rang/chay.sh
  verified_at: 2026-12-31T17:35:09Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cach-ly-chia-ba-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-31T17:35:09Z

- cmd: npm run build
  run_id: minted-cach-ly-chia-ba-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-31T17:35:09Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-cach-ly-chia-ba-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-31T17:35:09Z

## Known limits

## Ngoài hợp đồng

Tám lỗi nằm ngoài phạm vi đã duyệt, chưa qua bác bỏ đối kháng, chờ người quyết ở Gate 2. Đề xuất của cả tám là ghi thành hạn chế đã biết. Chi tiết ở review-findings.md.

- E2, E3, E4 khai `paths` thiếu tệp mà chính bài đo chạy.
- E5 không khai src/lib/format, nơi quyết định chữ ngày mà nó đo.
- Một nhánh gộp hai việc không liên quan (phần AC-5 chủ kho chưa duyệt).
- Phép kiểm của E1 không thấy commit không chạm thư mục hồ sơ.
- Hạn thực của mỗi ca mới là 280 giây, không phải 480 giây.
- E1 không kiểm mỗi lượt chạy và câu kiểm nằm đúng ca.
- E1 để lọt một số dạng nới lỏng câu kiểm.
- Lỗi cài của E5 không chạm trạng thái «người khác đã mời kết bạn».

## Analyst

none — không eval nào được ghi là xanh trên cả hai phía. Baseline của cả năm eval không đo được (n-a), nên báo cáo này không khẳng định eval nào đỏ trên code cũ hay có phân biệt theo phép so A/B.

Phần đuôi đầu ra máy ghi lại cho E2 tới E5 chỉ có dòng xuất xứ máy chạy và dấu kết thúc. Các dòng tổng kết mà `expected` nêu (số ca, số lỗi cài) không nằm trong báo cáo này; kết quả đạt của bốn eval ấy dựa trên mã kết thúc của lệnh.

Mốc `verified_at` của mọi khối lấy theo giờ nằm trong run_id của E4, đọc là UTC; các khối khác không có mốc giờ riêng.

### Baseline khong do

- bash _acceptance/cach-ly-chia-ba/rang/chay.sh E1: bo qua baseline: tep _acceptance/cach-ly-chia-ba/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f06082e15ca2a5f50819f70faf30368be7c554de — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-chia-ba/rang/chay.sh E2: bo qua baseline: tep _acceptance/cach-ly-chia-ba/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f06082e15ca2a5f50819f70faf30368be7c554de — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-chia-ba/rang/chay.sh E3: bo qua baseline: tep _acceptance/cach-ly-chia-ba/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f06082e15ca2a5f50819f70faf30368be7c554de — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-chia-ba/rang/chay.sh E4: bo qua baseline: tep _acceptance/cach-ly-chia-ba/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f06082e15ca2a5f50819f70faf30368be7c554de — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cach-ly-chia-ba/rang/chay.sh E5: bo qua baseline: tep _acceptance/cach-ly-chia-ba/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f06082e15ca2a5f50819f70faf30368be7c554de — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 tới E5 đạt; `make check`, `npm run build` và `DATABASE_URL= make e2e` đạt.
