---
schema_version: 2
feature_slug: nap-tep-giu-kin-chu-nha
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ff97365c638ec8ca20d263316d719f60d86d6530
human_signoff:
---

# Evidence Report: nap-tep-giu-kin-chu-nha

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

Vòng 3: chín phép đo và ba lệnh suite đều đạt. Chưa phải PASS, chờ người quyết.

Bước soát còn một mục nằm trong hợp đồng (AC-1, mức vừa). Ở ô gộp dài hơn khoảng 60 ký tự, chữ chỉ chủ nằm xa không được tính, nên cột chủ nhà có thể vẫn vào sàn. Các phép đo chỉ dùng tên dự án ngắn nên không thấy ca này.

Ngoài ra có bốn mục mới ngoài hợp đồng (2 mức vừa, 2 mức thấp). Tám mục của vòng 2 được mang sang và không chấm lại. Đọc `review-findings.md` trước khi ký.

Ba điều về cách đọc bằng chứng:

- Đoạn đầu ra ghi lại của E6 và E7 chỉ có dòng nêu máy chạy (Mini M6 phu), không có dòng đếm ca. Hai phép này ở đây dựa vào kết quả lệnh.
- `verified_at` là một mốc chung: lúc cây được kiểm được đặt vào thư mục làm việc. Đó không phải giờ chạy xong của từng lệnh.
- Phép đo trên code cũ không chạy được ở cả chín eval (xem mục Analyst).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-7 | test | PASS |
| E9 | AC-8 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-giu-kin-chu-nha-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T04:46:12Z
  output: |
    E1: 11/11 new cases passed

- eval: E2
  run_id: minted-nap-tep-giu-kin-chu-nha-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T04:46:12Z
  output: |
    E2: 3/3 new cases passed

- eval: E3
  run_id: minted-nap-tep-giu-kin-chu-nha-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T04:46:12Z
  output: |
    E3: 2/2 new cases passed

- eval: E4
  run_id: minted-nap-tep-giu-kin-chu-nha-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T04:46:12Z
  output: |
    E4: 3/3 cases passed in tests/nhap-tep-ghep-cot-dap-an.test.ts

- eval: E5
  run_id: minted-nap-tep-giu-kin-chu-nha-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T04:46:12Z
  output: |
    E5: 4/4 new cases passed

- eval: E6
  run_id: minted-nap-tep-giu-kin-chu-nha-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T04:46:12Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

- eval: E7
  run_id: minted-nap-tep-giu-kin-chu-nha-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T04:46:12Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

- eval: E8
  run_id: minted-nap-tep-giu-kin-chu-nha-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T04:46:12Z
  output: |
    E8: 5/5 new cases passed

- eval: E9
  run_id: E9-4867
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T04:46:12Z
  output: |
    E9: 8/8 cases passed in tests/nap-tep-ai-ro-ri.test.ts

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-25T04:46:12Z

- cmd: npm run build
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-25T04:46:12Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-25T04:46:12Z

## Known limits

Các giới hạn đã khai của hàng nằm ở `_acceptance/nap-tep-giu-kin-chu-nha/gioi-han.md`. File ấy không nêu giới hạn khoảng 60 ký tự của mục trong hợp đồng ở trên.

## Ngoài hợp đồng

Bốn mục mới của vòng 3 và tám mục mang sang từ vòng 2 chờ người quyết ở Gate 2, ghi ở `review-findings.md`. Mục mang nhãn (r2) là lời của vòng 2 và chưa được chấm lại. Sau vòng 2 mã đã sửa một phần các mục ấy (`decisions.jsonl`, từ d-20261225T013519Z-34 tới d-20261225T024321Z-42), nên đừng đọc chúng như hiện trạng.

## Analyst

none — không eval nào được ghi nhận xanh trên cả HEAD lẫn baseline. Baseline không đo được ở cả chín eval, nên vòng này cũng chưa chứng minh được eval nào đỏ trên code cũ.

### Baseline khong do

- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7c6e063d96f34f6ab45fe041388bf09b5480f777 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7c6e063d96f34f6ab45fe041388bf09b5480f777 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7c6e063d96f34f6ab45fe041388bf09b5480f777 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7c6e063d96f34f6ab45fe041388bf09b5480f777 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7c6e063d96f34f6ab45fe041388bf09b5480f777 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7c6e063d96f34f6ab45fe041388bf09b5480f777 — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7c6e063d96f34f6ab45fe041388bf09b5480f777 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7c6e063d96f34f6ab45fe041388bf09b5480f777 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7c6e063d96f34f6ab45fe041388bf09b5480f777 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: chín eval và ba lệnh suite đều đạt; REJECT vì một lỗi mức cao trong hợp đồng (AC-1) do bước soát tìm ra — tiêu đề chủ nhà viết dính với chữ mở đầu bằng nguyên âm hay chữ không phải âm tiết Việt không bị bỏ. Returned to implementation.

Round 2: chín eval và ba lệnh suite đều đạt, bước soát không còn mục trong hợp đồng; máy chấm PASS. Chủ kho chưa ký và chọn sửa lỗi bỏ nhầm cột thường rồi chấm vòng 3 (d-20261225T013519Z-34).

Round 3: chín eval và ba lệnh suite đều đạt; bước soát còn một mục trong hợp đồng (AC-1, mức vừa); PENDING-JUDGMENT. Đây là vòng cuối trong trần ba vòng, nên muốn chấm thêm phải có lời của chủ kho.
