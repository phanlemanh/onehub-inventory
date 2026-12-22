---
schema_version: 2
feature_slug: nap-tep-boi-canh-va-bo-sung
verdict: BLOCKED
failed_evals: ["E14"]
reason: "E12, E16, E17 chưa chạy xong: cả ba vượt thời lượng khai (long_running), lệnh chờ trả __QUA_HAN và chưa có dòng __EXIT=. Lệnh: bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E12 | E16 | E17. Ngoài ra E14 đỏ."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8fbba2a59676f89ddaeee85a9e7f169206c8a93f
human_signoff:
---

# Evidence Report: nap-tep-boi-canh-va-bo-sung

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-3 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-6 | test | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-7 | test | PASS |
| E10 | AC-9 | test | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-2 | script | BLOCKED |
| E13 | AC-1 | ui-check | PASS |
| E14 | AC-1 | script | FAIL |
| E15 | AC-10 | script | PASS |
| E16 | AC-10 | script | BLOCKED |
| E17 | AC-6 | test | BLOCKED |

## Evidence

- eval: E1
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  output: |
       Duration  368ms (transform 54%, import 35%, tests 11%, worker 1%)

    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  output: |
       Duration  3.63s (tests 36%, transform 26%, import 24%, environment 13%)

    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  output: |
       Duration  14.80s (tests 96%, transform 2%, import 2%)

    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  output: |
       Duration  9.44s (tests 97%, import 2%, transform 1%)

    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  output: |
       Duration  6.28s (tests 96%, import 3%, transform 1%)

    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  output: |
       Duration  13.69s (tests 98%, import 1%, transform 1%)

    __EXIT=0

- eval: E7
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  output: |
       Duration  235ms (import 57%, transform 30%, tests 12%, worker 1%)

    __EXIT=0

- eval: E8
  run_id: r1-l8-1-20261222113203
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  output: |
       Duration  3.96s (tests 93%, import 5%, transform 2%)

    __EXIT=0

- eval: E9
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  output: |
       Duration  4.11s (tests 93%, import 5%, transform 2%)

    __EXIT=0

- eval: E10
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  output: |
    __EXIT=0

- eval: E11
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  output: |
    gop-db: danh sách 77 tệp; cộng hai lượt 1222 đạt, 0 bỏ qua, 0 đỏ

    __EXIT=0

- eval: E12
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E12-r1
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  note: vượt thời lượng khai (long_running) — lệnh chờ trả __QUA_HAN, chưa có dòng __EXIT= nên không ghi mã thoát của eval.
  output: |
    [__EXIT che]143

    __QUA_HAN

- eval: E13
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-22T11:32:03Z
  screenshot: evidence/E13-step1.png
  observed: |
    Đã mở bằng Read cả 5 khung.
    step1 (boi-canh 1440 sáng): khối «Tệp này nói về đâu?» có bốn cột (Cần biết / Máy điền / Ví dụ trong tệp / Máy đoán thế nào), nhãn «Còn 1 câu». Đúng một dòng vàng, «Dự án = Khu đô thị Sông Mẫu», có «Cần người», «nguồn: tên tệp» và hai nút «Đúng», «Dự án khác». Phân khu «Theo cột Khu» (Máy sửa, chính tệp). Loại hình «Bỏ trống» (Giữ nguyên, ghi «Tệp không có», không có «nguồn:»). Đơn vị giá «Tỷ đồng» (Máy sửa, chính tệp). Chữ rõ, không đè nhau; trong khối không ô nào cắt chữ. Bảng «Đọc từ tệp» bên dưới cắt bằng dấu ba chấm ở ô A1 và A3.
    step2 (boi-canh 1024 tối): cùng nội dung, «Còn 1 câu» và một dòng vàng hai nút. Chữ đọc rõ trên nền tối, chữ trong khối xuống dòng, không cắt, không đè. Bảng «Đọc từ tệp» cuộn ngang (cột D, E khuất sau cột Tiêu đề, có thanh cuộn) và cũng cắt ô A1, A3.
    step3 (bo-sung 1440 sáng): khối «Tệp không có, máy bổ sung theo chuẩn» nằm dưới bảng ghép cột, bốn cột (Trường / Giá trị / Ô / Lấy từ đâu), «Còn 2 câu». Dự án Khu đô thị Sông Mẫu, 5 ô trống, Máy sửa (bối cảnh tệp). Loại hình Nhà phố, 3 ô trống, Máy sửa (chính tệp). Hai dòng vàng «Cần người»: Nhà phố «1 ô ghi «Biệt thự»» với «Giữ của sàn»/«Đổi thành Nhà phố», và Số tầng «4 · 5», 3 ô trống, với «Lấy»/«Bỏ trống». Chưa câu nào được trả lời.
    step4 (bo-sung 1024 tối): cùng bốn dòng, cùng số, «Còn 2 câu», mỗi dòng vàng hai nút (cặp nút xếp chồng ở dòng Loại hình). Chữ rõ, không đè, không cắt.
    step5 (ho-so 1440 sáng): hồ sơ căn LK01-01 có «Dự án: Khu đô thị Sông Mẫu», nhãn «Máy bổ sung» nằm cùng dòng ngay sau giá trị; «Phân khu: Khu Bến Thuyền — Nhập từ tệp». «Số tầng —» vì lượt chụp không trả lời câu Số tầng. Dòng Loại hình nằm ngoài phần đang cuộn nên không thấy.
    So với phac/b1-hoi, b2, b4: cùng dạng bảng, dòng vàng và hai nút; khác ở dữ liệu mẫu và câu chữ lý do. Dòng «Giữ nguyên» trong phác b2 cũng không có nguồn.
  network_observed: n-a (driver)

- eval: E14
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E14-r1
  exit_code: 1
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-22T11:32:03Z
  output: |
    bản đồ nhóm luong-nhieu-buoc đổi sau khi ghim — chấm theo bản ghim
    lệch: src/modules/imports/ui/file-context.tsx · khuôn ImportWizard · nhóm luong-nhieu-buoc
    lệch: src/modules/imports/ui/supplement.tsx · khuôn ImportWizard · nhóm luong-nhieu-buoc
    nợ cũ: src/modules/listings/ui/listing-record-full.tsx · khuôn RecordPanel
    không đo được: src/modules/imports/ui/import-wizard.tsx — nhập động
    2 tệp giao diện ngoài bản đồ

    __EXIT=1

- eval: E15
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-22T11:32:03Z
  output: |
    __EXIT=0

- eval: E16
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E16-r1
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  note: vượt thời lượng khai (long_running) — lệnh chờ trả __QUA_HAN, chưa có dòng __EXIT= nên không ghi mã thoát của eval.
  output: |
    [__EXIT che]143

    __QUA_HAN

- eval: E17
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E17-r1
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T11:32:03Z
  note: vượt thời lượng khai (long_running) — lệnh chờ trả __QUA_HAN, chưa có dòng __EXIT= nên không ghi mã thoát của eval.
  output: |
    [__EXIT che]143

    __QUA_HAN

Bộ test không chạy: eval đỏ E14 — `make check`, `npm run build`, `DATABASE_URL= make e2e` không chạy ở round này.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn baseline):

- E15 — bước chấm sàn thiết kế (không mã màu thô). Nó xanh cả khi chưa có tính năng, nên chỉ có giá trị như một lưới chống hồi quy; người duyệt xác nhận đó là chủ ý.

### Baseline không đo

- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E10: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E11: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E12: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E16: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E17: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d751a4f5bdfba9aaef12afc9074bbd361489b7e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần cho kết quả trộn.

## Iterations

Round 1: E14 đỏ (bước chấm khuôn in hai dòng «lệch:» cho file-context.tsx và supplement.tsx trong nhóm luong-nhieu-buoc); E12, E16, E17 chưa chạy xong vì vượt thời lượng khai. Bộ test không chạy vì eval đỏ E14.
