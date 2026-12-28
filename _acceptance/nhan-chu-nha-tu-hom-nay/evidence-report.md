---
schema_version: 2
feature_slug: nhan-chu-nha-tu-hom-nay
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 327a3082879a5e3ab08281a82841917d2b546588
human_signoff: Phan Le Manh 2026-12-28
---

# Evidence Report: nhan-chu-nha-tu-hom-nay

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-11 | script | PASS |
| E11U | AC-11 | ui-check | PASS |
| E12 | AC-12 | script | PASS |
| E13 | AC-11 | script | PASS (mang từ vòng 1) |
| E14 | AC-11 | script | PASS (mang từ vòng 1) |
| E15 | AC-11 | script | PASS |

## Evidence

- eval: E1
  run_id: r2-l1-1-20261228005908
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-28T00:59:08Z
  output: |
      1 passed (47.5s)

    __EXIT=0

- eval: E2
  run_id: minted-nhan-chu-nha-tu-hom-nay-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-28T00:59:08Z
  output: |
      2 passed (1.4m)

    __EXIT=0

- eval: E3
  run_id: r2-l3-1-20261228005908
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-28T00:59:08Z
  output: |
    2/2 breaks were seen

    __EXIT=0

- eval: E4
  run_id: b0bpk6pa9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-28T00:59:08Z
  output: |
      2 passed (1.2m)

    __EXIT=0

- eval: E5
  run_id: minted-nhan-chu-nha-tu-hom-nay-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-28T00:59:08Z
  output: |
      1 passed (58.7s)

    __EXIT=0

- eval: E6
  run_id: b1l95n66h
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-28T00:59:08Z
  output: |
      1 passed (1.9m)

    __EXIT=0

- eval: E7
  run_id: minted-nhan-chu-nha-tu-hom-nay-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-28T00:59:08Z
  output: |
      1 passed (1.4m)

    __EXIT=0

- eval: E8
  run_id: r2-l8-1-20261228005908
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-28T00:59:08Z
  output: |
      1 passed (38.6s)

    __EXIT=0

- eval: E9
  run_id: r2-l9-1-20261228005908
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-28T00:59:08Z
  output: |
      4 passed (2.8m)

    __EXIT=0

- eval: E10
  run_id: bqbz9yzgv
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-28T00:59:08Z
  output: |
      2 passed (1.6m)

    __EXIT=0

- eval: E11
  run_id: minted-nhan-chu-nha-tu-hom-nay-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-28T00:59:08Z
  output: |
    22/22 breaks were seen

    __EXIT=0

- eval: E11U
  run_id: minted-nhan-chu-nha-tu-hom-nay-E11U-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-28T00:59:08Z
  screenshot: evidence/E11U-list-360.png
  observed: |
    Đã mở bằng Read cả 52 khung và 8 ảnh lối A (a-danh-sach và a-soan, 360/1440, sáng/tối). Tên khung dưới đây bỏ tiền tố E11U-; "4 khung" là -360.png, -360-dark.png, -1440.png, -1440-dark.png.

    TỪNG NHÓM KHUNG
    - list (4): Hôm nay có khung «Gọi chỉnh giá» (S4 09.09, SA5 12.08, S2 03.11) và «Hỏi lại hàng chờ» (S3 07.02). Chưa việc nào có dấu nhắn. Ở 360 mỗi dòng là «Gọi», «Nhắn»; ở 1440 là «Nhắn», «Ghi cuộc gọi». Vị trí trùng a-danh-sach. Sáng và tối đều đọc được.
    - waiting (4): dòng SA5 12.08 có «Đã nhắn 08:00 · chờ chủ nhà» và xếp dưới các việc chưa nhắn. Ở 360, hàng nút của S3 07.02 nằm dưới thanh đáy vì trang cuộn.
    - answered (4): thấy cùng lúc bốn trạng thái: S4 09.09 không có dòng dấu, S2 03.11 «Chưa đi» (đỏ), SA5 12.08 «chờ chủ nhà», S3 07.02 «Chủ nhà đã trả lời · Tháng sau chị bán lại, vẫn gi...». Tin rút trên một dòng đúng AC-6.
    - compose (4): ngăn «SA5 12.08 · [Tên] An», «Giá giữ 20 ngày», tin cũ, ô viết có câu điền sẵn đúng căn và giá 3,25 tỷ, câu «Gửi từ Zalo của sàn...», một nút chính «Gửi», «Đóng» viền. 360 là tấm trượt đáy, 1440 là ngăn phải.
    - answered-drawer (4): «S3 07.02 · [Tên] Vân», «Tạm ngừng 40 ngày», tin đã gửi «Đã chuyển», câu trả lời đầy đủ, câu điền sẵn hỏi bán lại, một nút chính «Gửi». Ở 360 mốc giờ trên cùng bị cuộn khuất.
    - not-sent-drawer (4): «S2 03.11 · [Tên] Bình», «Chưa đi: Zalo từ chối tin này.», chữ còn nguyên, một nút chính «Gửi lại»; «Kết bạn» và «Tìm trên Zalo» là nút phụ.
    - not-friend (4): «S4 09.09 · [Tên] Dũng», «Chưa kết bạn với Zalo của sàn.», «Kết bạn», «Tìm trên Zalo», «Đóng». Đều là nút phụ, không có ô viết và không có nút chính (đúng bảng AC-2).
    - lost (4): ngăn SA5 12.08 giữ chữ; chỗ nút «Gửi» là câu «Zalo của sàn mất kết nối từ 08:01, đang tự nối lại.» (đúng AC-7). Không có nút chính.
    - inbox (4): ba cuộc [Tên] Bình, [Tên] Vân, [Tên] An với nhãn việc kế «Gọi chỉnh giá · S2 03.11», «Hỏi lại hàng chờ · S3 07.02», «Gọi chỉnh giá · SA5 12.08». Tên chủ nhà và tab «Chờ trả lời» hiện trọn. Dòng xem trước tin rút bằng «...».
    - inbox-filter (4): menu «Lọc» mở với «Việc kế»: Tất cả, Gọi chỉnh giá, Hỏi lại hàng chờ. Hai mục sau xuống hai dòng nhưng không mất chữ. Menu đang mở che tạm một phần tab «Chờ trả lời» và dòng đầu; đây là menu bật, không phải nhãn việc kế.
    - inbox-task (4): mở cuộc của [Tên] An. 1440 có cột «Căn của chủ nhà này» với «Việc kế: Gọi chỉnh giá» trọn chữ, nhãn ở danh sách không che tên. 360 là màn đọc cuộc với chip căn «SA5 12.08 3,25 tỷ · Đang bán», không có dòng việc kế trên màn này.
    - record-unit (4): hồ sơ SA5 12.08, «Mở Hộp thư» là nút viền (phụ), «Ghi cuộc gọi» là nút chính, số che «•••• ••• 001». Đầu hồ sơ 360 cắt «SA5 12....» (giới hạn ghi trong hợp đồng). Riêng record-unit-360.png (sáng) để trống chỗ dòng «Đã thấy trên Zalo...» và «Kết bạn», còn record-unit-360-dark.png và hai khung 1440 có dòng ấy. Suy đoán: khung sáng được chụp trước khi trạng thái tải xong; chưa kiểm lại.
    - record-contact (4): hồ sơ [Tên] An, «Mở Hộp thư» là nút phụ, số che, không chữ nào bị cắt.

    TRẢ LỜI
    1. «Nhắn» và nút đang có đúng chỗ lối A: CÓ (list, waiting, answered, 4 khung mỗi loại).
    2. Phân biệt bằng chữ chưa nhắn / chờ chủ nhà / đã trả lời / chưa đi: CÓ (list, waiting, answered).
    3. Ngăn cho biết nhắn ai, căn nào: CÓ (compose, answered-drawer, not-sent-drawer, not-friend, lost).
    4. Chỉ một nút chính trong ngăn (không quá một): CÓ (compose, answered-drawer, not-sent-drawer có đúng một; not-friend, lost không có).
    5. Không số điện thoại đầy đủ: CÓ, không khung nào hiện (đã xem cả 52).
    6. Việc kế ở Hộp thư không che hay cắt tên chủ nhà và «Chờ trả lời»: CÓ (inbox, inbox-task, inbox-filter với ghi chú menu bật).
    7. «Mở Hộp thư» ở hai hồ sơ là nút phụ: CÓ (record-unit, record-contact).
    8. Chữ của Hôm nay, ngăn, việc kế, nút «Mở Hộp thư» không bị cắt: CÓ (ngoài tin trả lời rút một dòng theo AC-6 và mã căn đầu hồ sơ 360 đã loại trừ).

    KHÁC ẢNH LỐI A (không nằm trong câu hỏi, không tính trượt): ngăn thật không có số che «••• 001» ở dòng phụ, không có bộ đếm ký tự, «Đóng» ở đáy thay vì góc trên phải.
  network_observed: n-a (driver)
  output: |
    FILE (đều trong /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/zl5-vong-1/_acceptance/nhan-chu-nha-tu-hom-nay/evidence/)
    E11U-{list,waiting,answered,compose,answered-drawer,not-sent-drawer,not-friend,lost,inbox,inbox-filter,inbox-task,record-unit,record-contact}-{360,360-dark,1440,1440-dark}.png (52 file), E11U-anh.log, E11U-network.txt

- eval: E12
  run_id: minted-nhan-chu-nha-tu-hom-nay-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh
  verified_at: 2026-12-28T00:59:08Z
  output: |
    a file changed since: red with «changed since the trial: services/zalo/src/main.ts»

    __EXIT=0

- eval: E13
  run_id: minted-nhan-chu-nha-tu-hom-nay-E13-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T17:10:05Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E14
  run_id: minted-nhan-chu-nha-tu-hom-nay-E14-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T17:10:05Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E15
  run_id: minted-nhan-chu-nha-tu-hom-nay-E15-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-28T00:59:08Z
  output: |
    47 tệp giao diện ngoài bản đồ

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nhan-chu-nha-tu-hom-nay-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-28T00:59:08Z

- cmd: npm run build
  run_id: minted-nhan-chu-nha-tu-hom-nay-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-28T00:59:08Z

- cmd: DATABASE_URL= make e2e
  run_id: bc6gh1u6z
  exit_code: 0
  verified_at: 2026-12-28T00:59:08Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên nhánh lẫn trên baseline): E15. Eval này chứng minh bộ đo, chưa chứng minh tính năng; cần xác nhận là chốt chống hồi quy có chủ ý. E13 và E14 dùng cùng lệnh chấm khuôn, được mang sang từ round 1, và ở round đó cũng xanh cả hai phía.

Baseline không đo:

- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E1: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6efad42fc2974831dd5913cc69023488724cafb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E2: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6efad42fc2974831dd5913cc69023488724cafb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E3: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6efad42fc2974831dd5913cc69023488724cafb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E4: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6efad42fc2974831dd5913cc69023488724cafb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E5: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6efad42fc2974831dd5913cc69023488724cafb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E6: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6efad42fc2974831dd5913cc69023488724cafb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E7: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6efad42fc2974831dd5913cc69023488724cafb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E8: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6efad42fc2974831dd5913cc69023488724cafb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E9: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6efad42fc2974831dd5913cc69023488724cafb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E10: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6efad42fc2974831dd5913cc69023488724cafb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E11: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6efad42fc2974831dd5913cc69023488724cafb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E12: bo qua baseline: tep _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6efad42fc2974831dd5913cc69023488724cafb — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E11 failed — 9 bài trình duyệt đỏ; cả 9 tệp error-context cho thấy màn in «Zalo của sàn mất kết nối từ 23:37 (hoặc 23:38) ngày 27/12/2026, đang tự nối lại.», còn mẫu bài đo chờ chỉ nhận giờ, hoặc ngày dạng dd/mm đứng trước giờ. Suy đoán ghi ở round đó (chưa chạy lại để xác nhận): mốc mất kết nối rơi vào ngày hôm trước vì lượt chạy vừa qua nửa đêm; khi ấy chưa xác định bên sai là bài đo hay câu trên màn. Returned to implementation.

Round 2: không eval nào đỏ. E1 đến E12, E11U và E15 chạy lại; E13, E14 mang sang từ round 1. Ba lệnh suite (`make check`, `npm run build`, `DATABASE_URL= make e2e`) đều xanh.
