---
schema_version: 2
feature_slug: nap-tep-giu-kin-chu-nha
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 16e8eaa320f396c4bd1ca11d9c0b8cbfebfd8521
human_signoff: Phan Le Manh 2026-12-26
---

# Evidence Report: nap-tep-giu-kin-chu-nha

Vòng 5: chín phép đo và ba lệnh suite đều đạt, bước soát không còn mục nào trong hợp đồng. Chờ chủ kho ký ở Cổng Bằng chứng.

Đọc trước khi ký:

- Có tám mục ngoài hợp đồng (4 mức vừa, 4 mức thấp) trong `review-findings.md`, chưa qua bác bỏ đối kháng.
- Một mục liên quan thông tin chủ nhà: ontology và wiki mô tả «HSĐT của chủ» là bị bỏ, nhưng bước soát chạy mã thì cột ấy vẫn vào sàn.
- Sáu mục nói bài đo canh hẹp hơn điều nó khai. Phép đo đạt không có nghĩa là các lớp ấy đã được đo hết.
- Mục ngoài hợp đồng của bốn vòng trước không tự mang sang; đã đối chiếu lại bằng tay ở cuối `review-findings.md`: 22 mục, 17 đã sửa, 4 lặp lại ở vòng này, 1 còn mở và nằm trong danh sách chờ quyết.

Hai điều về cách đọc bằng chứng:

- `verified_at` là một mốc chung: giờ commit của cây được kiểm. Đó không phải giờ chạy xong của từng lệnh.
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
  run_id: minted-nap-tep-giu-kin-chu-nha-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-26T00:01:21Z
  output: |
    E1: 34/34 new cases passed

- eval: E2
  run_id: minted-nap-tep-giu-kin-chu-nha-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-26T00:01:21Z
  output: |
    E2: 3/3 new cases passed

- eval: E3
  run_id: minted-nap-tep-giu-kin-chu-nha-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-26T00:01:21Z
  output: |
    E3: 4/4 new cases passed

- eval: E4
  run_id: minted-nap-tep-giu-kin-chu-nha-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-26T00:01:21Z
  output: |
    E4: 3/3 cases passed in tests/nhap-tep-ghep-cot-dap-an.test.ts

- eval: E5
  run_id: E5-76348
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-26T00:01:21Z
  output: |
    E5: 4/4 new cases passed

- eval: E6
  run_id: E6-82657
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-26T00:01:21Z
  output: |
    E6: 3/3 new cases passed

- eval: E7
  run_id: minted-nap-tep-giu-kin-chu-nha-E7-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-26T00:01:21Z
  output: |
    E7: 2/2 new cases passed

- eval: E8
  run_id: minted-nap-tep-giu-kin-chu-nha-E8-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-26T00:01:21Z
  output: |
    E8: 5/5 new cases passed

- eval: E9
  run_id: minted-nap-tep-giu-kin-chu-nha-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-26T00:01:21Z
  output: |
    E9: 8/8 cases passed in tests/nap-tep-ai-ro-ri.test.ts

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-26T00:01:21Z

- cmd: npm run build
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-26T00:01:21Z

- cmd: DATABASE_URL= make e2e
  run_id: r5-l12-1-20261226000121
  exit_code: 0
  verified_at: 2026-12-26T00:01:21Z

## Known limits

Các giới hạn đã khai của hàng nằm ở `_acceptance/nap-tep-giu-kin-chu-nha/gioi-han.md`, khoá bằng mã băm ghi trong hợp đồng; thêm hay sửa một dòng thì phải hỏi lại chủ kho. Những điểm người ký cần biết:

- Một số cách viết vẫn đưa cột có thể mang tên hay số của chủ nhà vào sàn, người trong sàn đọc được. Ví dụ «Stella · Người bán», «Hotel de nghi chu», «Hotel chủ đề nghị».
- Một số cột thường vẫn bị bỏ, người nạp phải đổi tên cột rồi nạp lại. Ví dụ «Montela · Ghi chú», «Viettel».
- AC-8 trừ các cách viết trong danh sách giới hạn (d-20261225T235221Z-58). Cột ấy gửi Claude vài ô mẫu đã qua phép che, và phép che chưa che con số từ 8 chữ số trở xuống. Theo hợp đồng, AI chưa bật cho tới khi hàng sửa việc này xong.
- Khi nhận vòng 4, chủ kho có điều kiện: chưa sàn nào nạp tệp thật trên bản chính thức cho tới khi hàng cột lạ cũng lên (d-20261225T134808Z-50).

## Ngoài hợp đồng

Tám mục của vòng 5 và một mục còn mở của vòng 3 chờ người quyết ở Gate 2, ghi ở `review-findings.md`: bảy mục đề xuất ghi thành hạn chế đã biết, hai mục đề xuất không sửa.

## Analyst

none — không eval nào được ghi nhận xanh trên cả HEAD lẫn baseline. Baseline không đo được ở cả chín eval, nên vòng này cũng chưa chứng minh được eval nào đỏ trên code cũ.

### Baseline khong do

- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: chín eval và ba lệnh suite đều đạt; REJECT vì một lỗi mức cao trong hợp đồng (AC-1) do bước soát tìm ra — tiêu đề chủ nhà viết dính với chữ mở đầu bằng nguyên âm hay chữ không phải âm tiết Việt không bị bỏ. Returned to implementation.

Round 2: chín eval và ba lệnh suite đều đạt, bước soát không còn mục trong hợp đồng; máy chấm PASS. Chủ kho chưa ký và chọn sửa lỗi bỏ nhầm cột thường rồi chấm vòng 3 (d-20261225T013519Z-34).

Round 3: chín eval và ba lệnh suite đều đạt; bước soát còn một mục trong hợp đồng (AC-1, mức vừa): tên dự án ở ô gộp quá dài làm cột chủ nhà bên dưới vào sàn; PENDING-JUDGMENT. Chủ kho chọn sửa rồi chấm vòng 4, vượt trần ba vòng (d-20261225T105756Z-43).

Round 4: chín eval và ba lệnh suite đều đạt; bước soát còn ba mục trong hợp đồng (hai mục AC-1 mức vừa, một mục AC-2 mức thấp); PENDING-JUDGMENT. Chủ kho lúc đầu nhận, đưa các cách viết còn lọt vào danh sách giới hạn (d-20261225T134808Z-49); sau khi biết thêm ca mất cột dưới ô gộp thì chọn sửa rồi chấm vòng 5 (d-20261225T143155Z-51).

Round 5: chín eval và ba lệnh suite đều đạt, bước soát không còn mục trong hợp đồng; tám mục ngoài hợp đồng; máy chấm PASS. Chờ chủ kho ký.
