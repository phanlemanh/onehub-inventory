---
schema_version: 2
feature_slug: bam-quay-lai-giu-bo-loc
verdict: REJECT
failed_evals: [E8]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2d246d0e650b1185c835417dadd34186b70cf16e
human_signoff:
---

# Evidence Report: bam-quay-lai-giu-bo-loc

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-3 | test | PASS |
| E3 | AC-5 | test | PASS |
| E4 | AC-6 | test | PASS |
| E5 | AC-7 | test | PASS |
| E6 | AC-8 | test | PASS |
| E7 | AC-9 | test | PASS |
| E8 | AC-9 | script | FAIL |
| E9 | AC-3 | ui-check | PASS |
| E10 | AC-3 | script | PASS |
| E11 | AC-3 | script | PASS |
| E12 | AC-10 | test | PASS |
| E13 | AC-10 | test | PASS |

Lượt này bị trả lại vì một mục: phép tự kiểm độ nhạy của các bài đo (E8, AC-9). Phép này cố ý làm hỏng sản phẩm hoặc bài đo trên một bản sao rồi đòi bài tương ứng phải đỏ đúng lý do. Kết quả là 121 trên 124 lỗi cài vào làm bài đỏ đúng, còn 3 lỗi thì không. Các eval máy còn lại và ba lệnh chung đều đạt.

Trong 3 lỗi ấy mới xác định được 1: dòng «Ngoài-4: một việc người dùng làm bị bỏ sót» vẫn đòi con số 16 ô, trong khi bài đo nay đếm 22 ô. Đây là lỗi của phép đo, không phải của sản phẩm. Đoạn đầu ra còn lưu không cho biết 2 lỗi còn lại là gì, nên sửa riêng con số này chưa chắc làm E8 đạt. Chi tiết nằm trong `review-findings.md`.

## Evidence

- eval: E1
  run_id: r4-l1-1-20261229131117
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-bam-quay-lai-giu-bo-loc-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-bam-quay-lai-giu-bo-loc-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  output: |
    gac-hydration: 0 canh bao

- eval: E4
  run_id: r4-l4-1-20261229131117
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: r4-l5-1-20261229131117
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-bam-quay-lai-giu-bo-loc-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  output: |
    (lệnh chạy xong, đoạn cuối đầu ra không có dòng nào ngoài mã kết thúc)

- eval: E7
  run_id: minted-bam-quay-lai-giu-bo-loc-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E8
  run_id: minted-bam-quay-lai-giu-bo-loc-E8-r4
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  output: |
    RED  | the page read again closes the open unit | Error: the open unit closed
    RED  | the page read again makes a step | Error: after «has the page read again»: step 2 for 1, list «Trạng thái · 60», address «», left with «», which lists «Trạng thái · 60»
    RED  | Ngoài-3: a double press saves the call | Error: saved: on «Lưu», 90 ms apart
    RED  | Ngoài-5: the watch looks at another door | Error: expect(received).toEqual(expected) // deep equality
    121 of 124 faults turn their case red

- eval: E9
  run_id: 20261229131117
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  screenshot: evidence/E9-step1.png
  observed: |
    Đã mở cả 12 ảnh bằng Read.
    step1 (Căn chờ khớp, 1440 sáng, vừa lọc): nút lọc "Chờ khớp"; 3 dòng [Mã] A-1, A-2, A-3, đều "Chờ khớp"; cuối bảng "3 / 4 dòng".
    step2 (đã quay lại): cùng nút "Chờ khớp", cùng 3 căn, "3 / 4 dòng". Chỉ khác nền hover ở biểu tượng Hôm nay trên thanh trái.
    step3 (360 tối, vừa lọc): nút "Chờ khớp", A-1, A-2, A-3, "3 / 4 dòng"; cột Dự án bị mép cột ghim che, bảng cuộn ngang.
    step4 (quay lại): giống step3; chỉ mục Hôm nay ở thanh đáy sáng hơn (hover). Không chữ cắt mới.
    step5 (Bảng hàng, 1440 sáng, vừa lọc): nút "Chưa đủ để rao"; Tất cả 8, Căn hộ 8; 8 căn S1.01-1202, S1.01-1604, S1.02-0602, S1.05-0606, S1.05-1602, E1-0504, E1-1003, C1-0802, đều "Chưa đủ để rao"; "8 / 60 dòng".
    step6 (quay lại): cùng nút, cùng 8 căn, cùng giá, "8 / 60 dòng". Chữ bị cắt (tên dự án "...", chip "Chưa" ở cột Trạng thái, cột Đầu chủ ở mép) giống hệt step5.
    step7 (Bảng hàng, 360 tối, vừa lọc): "8 / 60 dòng", danh sách S1.01-1202 đến E1-1003 kèm nhãn "Chưa đủ để rao". Tooltip "Nhóm theo Toà" đang che một phần nút lọc nên chỉ đọc được "Chưa đủ..." trên nút.
    step8 (quay lại): nút đọc trọn "Chưa đủ để rao", "8 / 60 dòng", cùng danh sách; không còn tooltip.
    step9 (góc nhìn đã lưu, 1440, vừa lọc): như step5, "Chưa đủ để rao", 8 căn, "8 / 60 dòng".
    step10 (mở góc nhìn rồi quay lại): như step9, cùng 8 căn; chỉ khác sắc nền nút "Chọn" ở cột Trạng thái (hover).
    step11 (góc nhìn, 360, vừa lọc): như step7, tooltip "Nhóm theo Toà" che một phần nút lọc.
    step12 (quay lại): nút trọn chữ "Chưa đủ để rao", "8 / 60 dòng", cùng danh sách; dòng đầu có nền hover.
    dia-chi.txt: cả hai ảnh của mỗi cặp cùng địa chỉ. Căn chờ khớp: /settings/pending-units?match=waiting. Bảng hàng và góc nhìn: /inventory?status=Incomplete (không kèm view= hay tham số khác).
    Không ảnh nào có khung trống, không có chữ bị cắt mới ở ảnh quay lại.
  network_observed: n-a (driver)

- eval: E10
  run_id: minted-bam-quay-lai-giu-bo-loc-E10-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-29T13:11:17Z
  output: |
    (lệnh chạy xong, đoạn cuối đầu ra không có dòng nào ngoài mã kết thúc)

- eval: E11
  run_id: minted-bam-quay-lai-giu-bo-loc-E11-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-29T13:11:17Z
  output: |
    15 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-bam-quay-lai-giu-bo-loc-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  output: |
    gac-hydration: 0 canh bao

- eval: E13
  run_id: minted-bam-quay-lai-giu-bo-loc-E13-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh
  verified_at: 2026-12-29T13:11:17Z
  output: |
    gac-hydration: 0 canh bao

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bam-quay-lai-giu-bo-loc-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-29T13:11:17Z

- cmd: npm run build
  run_id: minted-bam-quay-lai-giu-bo-loc-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-29T13:11:17Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bam-quay-lai-giu-bo-loc-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-29T13:11:17Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn mã nền, chứng minh lưới chung chứ không chứng minh tính năng): E10, E11. Cả hai là lưới giữ hồi quy về thiết kế, không phải bằng chứng riêng cho AC-3.

### Baseline khong do

- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh pending: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9f1e990d3fd6e7fc534c9d161558b23e2693610 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh inventory: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9f1e990d3fd6e7fc534c9d161558b23e2693610 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh kinds: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9f1e990d3fd6e7fc534c9d161558b23e2693610 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh same-screen: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9f1e990d3fd6e7fc534c9d161558b23e2693610 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh ways-on: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9f1e990d3fd6e7fc534c9d161558b23e2693610 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh first-read: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9f1e990d3fd6e7fc534c9d161558b23e2693610 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh tightened: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9f1e990d3fd6e7fc534c9d161558b23e2693610 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh faults: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9f1e990d3fd6e7fc534c9d161558b23e2693610 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh nav-entry: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9f1e990d3fd6e7fc534c9d161558b23e2693610 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh walks: bo qua baseline: tep _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9f1e990d3fd6e7fc534c9d161558b23e2693610 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: E3 failed — 12 ca đều qua nhưng phép canh hydration ghi 1 cảnh báo ở ca «three kinds» khổ 1440; địa chỉ của nút «Thêm căn» khác thứ tự bộ lọc giữa bản vẽ máy chủ và trình duyệt. Returned to implementation.

Round 2: mọi eval đạt (E11 mang sang từ lượt 1), ba lệnh chung xanh. Soát mã còn hai mục mức vừa trong hợp đồng ở AC-10; chờ người quyết.

Round 3: chấm lại trên mã đã đổi, mọi eval đạt (có thêm E13; E11 chạy lại), ba lệnh chung xanh. Soát mã còn một mục mức vừa trong hợp đồng ở AC-9; chờ người quyết.

Round 4: E8 failed — 3 trong 124 lỗi cài vào không làm bài đỏ đúng lý do; một trong số đó đã xác định là dòng «Ngoài-4» còn ghim số ô cũ (16 thay vì 22) sau khi ghép khung hồ sơ mới. Đã quá mức 3 lượt của khuôn hồ sơ, nên việc đi tiếp cần đưa lên người quyết.
