---
schema_version: 2
feature_slug: nap-tep-giu-kin-chu-nha
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 320f64d97f4a2de04f26c2f22cf4e01316acc9da
human_signoff:
---

# Evidence Report: nap-tep-giu-kin-chu-nha

còn 3 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng


Vòng 4: chín phép đo và ba lệnh suite đều đạt. Chưa phải PASS, chờ người quyết.

Bước soát còn ba mục nằm trong hợp đồng:

- AC-1, mức vừa: «chủ đề nghị», «chủ đề xuất» viết có dấu bị đọc thành «chủ đề», nên cột như «Hotel chủ đề nghị» vẫn vào sàn.
- AC-1, mức vừa: phép loại «ghi chú» khớp cả đuôi của «nghi», nên «Hotel de nghi owner» vẫn vào sàn.
- AC-2, mức thấp: tiêu đề dạng tách dấu (NFD) có ký tự vô hình nằm trước dấu vẫn lọt.

Ở hai mục AC-1, bước soát còn thấy giá trị trong ô của một số tên như vậy được gửi cho Claude.

Ngoài ra có bốn mục mới ngoài hợp đồng (2 mức vừa, 2 mức thấp). Mười hai mục của các vòng trước được mang sang và không chấm lại. Đọc `review-findings.md` trước khi ký.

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
  run_id: minted-nap-tep-giu-kin-chu-nha-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T11:45:16Z
  output: |
    E1: 12/12 new cases passed

- eval: E2
  run_id: minted-nap-tep-giu-kin-chu-nha-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T11:45:16Z
  output: |
    E2: 3/3 new cases passed

- eval: E3
  run_id: minted-nap-tep-giu-kin-chu-nha-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T11:45:16Z
  output: |
    E3: 3/3 new cases passed

- eval: E4
  run_id: minted-nap-tep-giu-kin-chu-nha-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T11:45:16Z
  output: |
    Tests  13 passed (13)

- eval: E5
  run_id: minted-nap-tep-giu-kin-chu-nha-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T11:45:16Z
  output: |
    E5: 4/4 new cases passed

- eval: E6
  run_id: minted-nap-tep-giu-kin-chu-nha-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T11:45:16Z
  output: |
    E6: 3/3 new cases passed

- eval: E7
  run_id: minted-nap-tep-giu-kin-chu-nha-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T11:45:16Z
  output: |
    E7: 2/2 new cases passed

- eval: E8
  run_id: minted-nap-tep-giu-kin-chu-nha-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T11:45:16Z
  output: |
    E8: 5/5 new cases passed

- eval: E9
  run_id: E9-58437
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh
  verified_at: 2026-12-25T11:45:16Z
  output: |
    E9: 8/8 cases passed in tests/nap-tep-ai-ro-ri.test.ts

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-25T11:45:16Z

- cmd: npm run build
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-25T11:45:16Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-giu-kin-chu-nha-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-25T11:45:16Z

## Known limits

Các giới hạn đã khai của hàng nằm ở `_acceptance/nap-tep-giu-kin-chu-nha/gioi-han.md`, khoá bằng mã băm ghi trong hợp đồng; thêm hay sửa một dòng thì phải hỏi lại chủ kho. Theo bước soát, ba mục trong hợp đồng ở trên chưa được kê là giới hạn.

Chủ kho đã miễn lời hứa chặn cột chỉ gồm chữ chỉ người dưới tên dự án không có đuôi «tel», như «Stella · Người bán», «Stella · Bên A» (d-20261225T105756Z-44). Cột ấy có thể mang tên chủ nhà và người trong sàn đọc được.

## Ngoài hợp đồng

Bốn mục mới của vòng 4 và mười hai mục mang sang từ các vòng trước chờ người quyết ở Gate 2, ghi ở `review-findings.md`. Mục mang nhãn vòng cũ là lời của vòng ấy và chưa được chấm lại. Mã đã đổi sau các vòng ấy, nên đừng đọc chúng như hiện trạng.

## Analyst

none — không eval nào được ghi nhận xanh trên cả HEAD lẫn baseline. Baseline không đo được ở cả chín eval, nên vòng này cũng chưa chứng minh được eval nào đỏ trên code cũ.

### Baseline khong do

- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi
- DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT:-5581} bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-giu-kin-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2493d1062fa261710a44abfdd6264bdae51e3e0c — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: chín eval và ba lệnh suite đều đạt; REJECT vì một lỗi mức cao trong hợp đồng (AC-1) do bước soát tìm ra — tiêu đề chủ nhà viết dính với chữ mở đầu bằng nguyên âm hay chữ không phải âm tiết Việt không bị bỏ. Returned to implementation.

Round 2: chín eval và ba lệnh suite đều đạt, bước soát không còn mục trong hợp đồng; máy chấm PASS. Chủ kho chưa ký và chọn sửa lỗi bỏ nhầm cột thường rồi chấm vòng 3 (d-20261225T013519Z-34).

Round 3: chín eval và ba lệnh suite đều đạt; bước soát còn một mục trong hợp đồng (AC-1, mức vừa): tên dự án ở ô gộp quá dài làm cột chủ nhà bên dưới vào sàn; PENDING-JUDGMENT. Chủ kho chọn sửa rồi chấm vòng 4, vượt trần ba vòng (d-20261225T105756Z-43).

Round 4: chín eval và ba lệnh suite đều đạt; bước soát còn ba mục trong hợp đồng (hai mục AC-1 mức vừa, một mục AC-2 mức thấp); PENDING-JUDGMENT. Vòng này đã vượt trần, nên muốn chấm thêm phải có lời của chủ kho.
