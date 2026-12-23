---
schema_version: 2
feature_slug: nap-tep-trang-thai-da-giao-dich
verdict: REJECT
failed_evals: [E10]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 98516741531d4041fb0a26d4cd21fc727850a272
human_signoff:
---

# Evidence Report: nap-tep-trang-thai-da-giao-dich

`verified_at` trong báo cáo này là mốc đóng dấu chung của vòng 1 (theo mã chạy của vòng), không phải giờ riêng của từng lệnh.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-3 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-3 | script | PASS |
| E9 | AC-1 | script | PASS |
| E10 | AC-2 | ui-check | FAIL |
| E11 | AC-6 | script | PASS |
| E12 | AC-6 | script | PASS |
| E13 | AC-7 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-22T23:45:17Z
  output: |
    Duration  6.53s (tests 38%, import 27%, transform 27%, environment 7%)

    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-22T23:45:17Z
  output: |
    Duration  31.80s (tests 84%, transform 10%, import 6%)

    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-22T23:45:17Z
  output: |
    Duration  5.39s (transform 37%, tests 28%, import 25%, environment 11%)

    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-22T23:45:17Z
  output: |
    Duration  50.18s (tests 89%, transform 8%, import 2%)

    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-22T23:45:17Z
  output: |
    Duration  41.60s (tests 89%, transform 7%, import 4%)

    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-22T23:45:17Z
  output: |
    Duration  40.89s (tests 88%, transform 8%, import 4%)

    __EXIT=0

- eval: E7
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-22T23:45:17Z
  output: |
    45 passed (4.1m)

    __EXIT=0

- eval: E8
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-22T23:45:17Z
  output: |
    1 passed (48.1s)

    __EXIT=0

- eval: E9
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-22T23:45:17Z
  output: |
    1 off (unknown-value)

    __EXIT=0

- eval: E10
  run_id: 20261222234517
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-22T23:45:17Z
  screenshot: evidence/E10-step1.png
  observed: |
    Đã mở cả 16 frame, chụp mới ở HEAD 985167415.
    step1/2 (nhom-da-ban 1024, sáng/tối): hộp «Đã bán» ở cột Trạng thái · 2 ô; câu «Căn mới nạp chưa đặt được trạng thái này. Chọn trạng thái khác; chưa chọn thì căn ở «Chưa đủ để rao».» đọc trọn trên 2 dòng; có 5 nút (4 trạng thái và Giữ chữ gốc). Hộp «Đã cọc» · 1 ô; dòng đếm «1 ô ghi đã cọc — giữ nguyên chữ, không thành đề xuất.»; không cắt chữ.
    step3/4 (1440, sáng/tối): cùng nội dung, câu nằm trên 1 dòng, đọc trọn.
    step5/6 (ly-do 1024, sáng/tối): «Ngừng hẳn» được tô nền (xanh nhạt / xanh đậm). Dưới là hộp «Đã bán» · 2 ô, câu «Cần lý do ngừng...», 3 nút lý do và 3 nút trạng thái (xuống 2 hàng), «Trả lời từng dòng» đang đóng; không cắt chữ.
    step7/8 (ly-do 1440, sáng/tối): như trên, nút trên 1 hàng; «Ngừng hẳn» tô nền.
    step9/10 (ly-do-da-chon 1024, sáng/tối): «Chủ bán nơi khác» và «Ngừng hẳn» chỉ khác các nút kia ở màu nền tô và việc mất viền mờ. Không có dấu tích, độ đậm chữ, gạch chân hay viền dày. «Đang bán» có nền mờ do con trỏ đang đè (hover), ở bản tối trông gần giống một nút tô. Phần từng dòng mở với Dòng 1 và Dòng 2, mỗi dòng «Ngừng hẳn»; phần dưới nằm ngoài khung cuộn, không phải bị cắt.
    step11/12 (ly-do-da-chon 1440, sáng/tối): như trên; nút đang chọn chỉ khác ở màu nền.
    step13/14 (lich-su-co-chu 390, sáng/tối): hồ sơ C1-1306, «Ngừng hẳn»; dòng «Tạo lần chào / Trạng thái gốc: «Đã bán» / Bạn · 06:47 23/12/2026» đọc trọn.
    step15/16 (1440, sáng/tối): cùng dòng lịch sử trong ngăn bên phải Bảng hàng, đọc trọn.
    Mâu thuẫn với Expected: «nút đang chọn phân biệt được không chỉ bằng màu» KHÔNG đạt.
  network_observed: n-a (driver)
  output: |
    E10 FAIL ở đúng 1 assertion: nút đang chọn chỉ phân biệt bằng màu.
    Cách chạy: `bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh anh` trên bản sao APFS của worktree (HEAD 985167415), Postgres thật lane c:5581. Kết quả «1 passed (30.6s)», «16 frames», __EXIT=0.
    PASS: đủ 16 ảnh, đúng kích thước 1024/1440 và 390/1440.
    PASS: lệnh chụp đỏ khi thiếu ảnh (thử với npx giả không chụp gì: liệt kê đủ 16 «missing frames», exit 5).
    PASS: câu của nhóm «Đã bán», hộp lý do và dòng «Trạng thái gốc: «Đã bán»» ở 390 đọc trọn; số ô hiện cạnh chữ.
    FAIL: src/modules/imports/ui/value-questions.tsx (ReasonBox và ValueBox) chỉ đổi variant «secondary»/«outline»; không có biểu tượng, độ đậm chữ hay nét viền thêm. Tương phản nền nút đã chọn so với nút chưa chọn: sáng 1.13 và 1.19, tối 1.11 (đều dưới 3:1). Có aria-pressed cho trình đọc màn hình. Nếu người chấm coi «nền tô so với viền» là dấu không phải màu thì kết luận của mục này sẽ khác.
    Ghi chú ngoài Expected: ở trạng thái ly-do có hai hộp cùng tiêu đề «Đã bán» ở cột Trạng thái · 2 ô.
    Frame: evidence/E10-step1..16; log chạy: evidence/E10-anh-run.log.

- eval: E11
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-22T23:45:17Z
  output: |
    3 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E12
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E12-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-22T23:45:17Z
  output: |
    __EXIT=0

- eval: E13
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-22T23:45:17Z
  output: |
    Duration  20.62s (tests 70%, transform 20%, import 10%)

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-trang-thai-da-giao-dich-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-22T23:45:17Z

- cmd: npm run build
  run_id: minted-nap-tep-trang-thai-da-giao-dich-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-22T23:45:17Z

- cmd: DATABASE_URL= make e2e
  run_id: r1-l15-1-20261222234517
  exit_code: 0
  verified_at: 2026-12-22T23:45:17Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn baseline):

- E11 — bước chấm khuôn thiết kế; chứng minh không lệch khuôn, không chứng minh tính năng.
- E12 — bước chấm sàn thiết kế (hex thô); cùng tính chất.

Baseline khong do:

- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E13: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform (vòng này không eval nào chạy nhiều lần).

## Iterations

Round 1: E10 failed — nút đang chọn chỉ phân biệt với nút chưa chọn bằng màu nền và viền. Returned to implementation.
