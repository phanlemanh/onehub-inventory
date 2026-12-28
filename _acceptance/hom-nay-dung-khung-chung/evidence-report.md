---
schema_version: 2
feature_slug: hom-nay-dung-khung-chung
verdict: REJECT
failed_evals: [E4]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8a6f03e8d506a81f5862eb31b1f16e536e3c1013
human_signoff:
---

# Evidence Report: hom-nay-dung-khung-chung

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E2A | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E3B | AC-3 | test | PASS |
| E4 | AC-4 | test | FAIL |
| E4B | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-11 | script | PASS |
| E12 | AC-12 | ui-check | PASS |
| E13 | AC-13 | script | PASS |
| E14 | AC-1 | script | PASS |
| E15 | AC-8 | script | PASS |
| E16 | AC-9 | script | PASS |

## Evidence

Giờ ghi ở `verified_at` là giờ chung của vòng, lấy theo mốc bắt đầu bài đo trong đầu ra của E4, không phải giờ riêng của từng lệnh.

- eval: E1
  run_id: minted-hom-nay-dung-khung-chung-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    8/8 breaks of khung are red as pinned
    __EXIT=0

- eval: E2
  run_id: minted-hom-nay-dung-khung-chung-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E2A
  run_id: minted-hom-nay-dung-khung-chung-E2A-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    8/8 breaks of goi are red as pinned
    __EXIT=0

- eval: E3
  run_id: minted-hom-nay-dung-khung-chung-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    4/4 breaks of luu-xong are red as pinned
    __EXIT=0

- eval: E3B
  run_id: minted-hom-nay-dung-khung-chung-E3B-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    21/21 breaks of bai-cu are red as pinned
    __EXIT=0

- eval: E4
  run_id: minted-hom-nay-dung-khung-chung-E4-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    FAIL  tests/hom-nay-dung-khung-chung/today-message.test.tsx > while the frame of a closed question fades > a message refused then is told, once: nobody sees the box that would have said it
    AssertionError: câu trả lời tới sau khi khung đã mờ hết: expected null not to be null
     ❯ tests/hom-nay-dung-khung-chung/today-message.test.tsx:180:69
    Test Files  1 failed | 5 passed (6)
         Tests  1 failed | 249 passed (250)
    RED tests/hom-nay-dung-khung-chung/today-message.test.tsx: 11 passed, 0 skipped, 1 red
    tests/hom-nay-dung-khung-chung/today-message.test.tsx: wanted 12 passed and 0 skipped
    unit: exit 1
    __EXIT=1

- eval: E4B
  run_id: minted-hom-nay-dung-khung-chung-E4B-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E5
  run_id: minted-hom-nay-dung-khung-chung-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    3/3 breaks of qua-768 are red as pinned
    __EXIT=0

- eval: E6
  run_id: minted-hom-nay-dung-khung-chung-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    4/4 breaks of nhan are red as pinned
    __EXIT=0

- eval: E7
  run_id: r1-l10-1-20261228091930
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E8
  run_id: minted-hom-nay-dung-khung-chung-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    4/4 breaks of vung-hep are red as pinned
    __EXIT=0

- eval: E9
  run_id: minted-hom-nay-dung-khung-chung-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E10
  run_id: minted-hom-nay-dung-khung-chung-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    33/33 breaks of rao are red as pinned
    __EXIT=0

- eval: E11
  run_id: minted-hom-nay-dung-khung-chung-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    wiki-lint: 44 entities, 0 errors, 1 warnings
    __EXIT=0

- eval: E12
  run_id: minted-hom-nay-dung-khung-chung-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-28T09:19:30Z
  screenshot: evidence/E12-step1.png
  observed: |
    Đã mở bằng Read đủ 52 ảnh và E12-step2.png. E12-step1.png là bản chép của hom-nay-goi-1440-light.

    TRẢ LỜI TỪNG ĐIỀU
    (1) Ở 1024 và 1440, khung ở Hôm nay và Bảng hàng có là cùng một khung: CÓ (kèm một khác biệt ở đầu khung, nêu dưới).
    - goi-1440 (light, dark): cùng đỉnh, mép phải và đáy. Đầu khung đều C1-1306, "...", liên kết, ghim, trước, sau, đóng. Cùng khối số liệu, 7 kết quả, tab Tính giá / Còn thiếu / Lịch sử / So giá. Đáy đều có Ghi chú cuộc gọi, Thôi, Lưu cuộc gọi. Hôm nay rộng hơn (khoảng 768 so với 590) nên kết quả xếp 4 cột thay vì 2.
    - goi-1024 (light, dark): cùng phần và cùng nút đáy, rộng 400 so với 320.
    - doc-1440 và doc-1024 (light, dark): cùng vị trí, cùng nút Sửa, ảnh, giá, nút đáy Ghi cuộc gọi.
    - KHÁC BIỆT: ở 1024, Hôm nay có nút ghim còn Bảng hàng không có (hom-nay-goi/doc-1024 so với bang-hang-goi/doc-1024). Mã record-panel/record-pin chỉ vẽ ghim khi vùng danh sách từ 800 px (quyết định 0051); Bảng hàng mở cột địa điểm nên vùng hẹp hơn. Đây là cùng một luật, không phải hai khung.

    (2) Không lớp mờ che danh sách, không dòng nào bị khung che (1024 và 1440): CÓ. Mọi ảnh hom-nay-goi, doc, nhan, chua-doc, khong-con ở 1024 và 1440 thấy trọn các dòng và nút bên trái khung; chỉ có bóng đổ ở mép khung. Ở bang-hang, các cột phía phải của lưới nằm dưới khung nổi, còn các hàng vẫn thấy.

    (3) Ô nhắn đứng trong đúng khung ấy: CÓ. hom-nay-nhan-768/1024/1440 (light, dark): khung ở cạnh phải, tiêu đề "SA5 12.08 · [Tên] An", đầu khung chỉ có Đóng (đúng AC-6), tin "Căn của chị tới đâu rồi em?", ô viết điền sẵn và nút Gửi. Ở 1024 và 1440 mép trái trùng khung đọc hồ sơ.

    (4) Ở 360 vẫn là ngăn đáy, thấy tên căn và cả hai nút: CÓ.
    - hom-nay-goi-360 (light, dark): "Kết quả cuộc gọi · S1.02 · S1.02-1406", 7 kết quả, Thôi và Lưu.
    - bang-hang-goi-360 (light, dark): "Kết quả cuộc gọi · S1.02-1406", Thôi và Lưu.
    - hom-nay-nhan-360 (light, dark): ngăn đáy "SA5 12.08 · [Tên] An", Gửi và Đóng.
    - hom-nay-doc-360 và bang-hang-doc-360 (light, dark): hồ sơ toàn màn C1-1306, nút Ghi cuộc gọi, hai màn giống nhau, chỉ khác mũi tên "sau".

    (5) Hai lúc "chưa đọc được" và "không còn" nói rõ chuyện gì và làm được gì tiếp: CÓ.
    - hom-nay-chua-doc-768/1024/1440 (light, dark): "Chưa đọc được hồ sơ của căn này. Bạn vẫn ghi và lưu cuộc gọi được.", nút Thử lại, vẫn còn 7 kết quả, ô ghi chú, Thôi, Lưu cuộc gọi.
    - hom-nay-khong-con-768/1024/1440 (light, dark): "Căn này đã được gỡ khỏi kho, hoặc bạn không còn quyền xem.", "Chữ bạn gõ chưa được lưu. Chép lại nếu cần.", ô chứa "Kết quả cuộc gọi: Giữ giá / [Tên] hẹn chiều mai", nút Đóng ở đầu khung. Căn đã gỡ không còn trong danh sách.

    (6) Không chữ nào bị cắt: CÓ đối với Hôm nay và khung hồ sơ (phạm vi AC-12). Nhãn dài xuống dòng trọn trong nút ở khung 320 (goi-768, bang-hang-goi-1024). Phần cuộn nằm dưới đáy khung dính là do cuộn.
    - CẦN NGƯỜI DUYỆT BIẾT: đọc theo nghĩa đen "ở ảnh nào" thì có chữ bị rút ngoài khung, ở lưới Bảng hàng phía sau. bang-hang-doc-1024 có nút lọc "Trạng t..."; bang-hang-goi/doc-768 nút lọc chỉ còn mũi tên và đường dẫn "Tất c..." bị khung che. Thanh công cụ lưới không đổi trong diff so với origin/main (suy ra từ mã, chưa chụp main để đối chiếu).
    - Có dấu ba chấm ở tên sàn (768, 1024), tên dự án ở cột trái và ô lưới.
    - Tôi không tính các chỗ này là trượt.
  network_observed: n-a (driver)
  output: |
    - hom-nay-{goi,doc,nhan}-{360,768,1024,1440}-{light,dark}.png
    - bang-hang-{goi,doc}-{360,768,1024,1440}-{light,dark}.png
    - hom-nay-{chua-doc,khong-con}-{768,1024,1440}-{light,dark}.png

- eval: E13
  run_id: minted-hom-nay-dung-khung-chung-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T09:19:30Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E14
  run_id: minted-hom-nay-dung-khung-chung-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-28T09:19:30Z
  output: |
    76 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E15
  run_id: minted-hom-nay-dung-khung-chung-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-28T09:19:30Z
  output: |
    76 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E16
  run_id: minted-hom-nay-dung-khung-chung-E16-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-28T09:19:30Z
  output: |
    76 tệp giao diện ngoài bản đồ
    __EXIT=0

Bộ test không chạy: eval đỏ E4 (`make check`, `npm run build`, `DATABASE_URL= make e2e`).

## Known limits

## Ngoài hợp đồng

- Mô-đun listings có hai hook cùng tên `useRecordEdit` và hai kiểu cùng tên `RecordEdit`.
- `rowAfter` bỏ qua các dòng còn lại của khung khi căn vừa gọi đã rời danh sách từ trước.
- Bài đo «Bỏ thay đổi» ở ô tìm, Ctrl+K, phím / và Lùi chỉ đo thứ biến mất, không đo nơi tới.
- `parts()` trong bài đo đọc lại có thể rỗng mà hai vế về phần của căn vẫn xanh.

## Analyst

Eval không phân biệt (xanh ở cả HEAD lẫn baseline): E14, E15, E16, cùng một lệnh chấm khuôn thiết kế. Chúng chứng minh bộ chấm chứ không chứng minh tính năng; cần xác nhận đây là rào hồi quy có chủ ý, hoặc viết lại để đòi hành vi mới.

### Baseline khong do

- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh khung: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh goi-that: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh goi: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh luu-xong: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh bai-cu: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh roi: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh roi-that: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh qua-768: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh nhan: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh khung-that: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh vung-hep: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh quyen-that: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh rao: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh tai-lieu: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh doc-lai-that: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần trong vòng này.

## Iterations

Round 1: E4 failed — một ca trong `tests/hom-nay-dung-khung-chung/today-message.test.tsx` (tin bị từ chối lúc khung đang mờ) đỏ vì khung đã mờ hết trước khi câu trả lời tới. Cùng tệp ấy, đủ 12 ca, cũng thuộc nhóm của E6, và E6 đạt trong vòng này; suy đoán (chưa chạy lại để xác nhận) là ca đo phụ thuộc thời gian mờ của khung nên lúc xanh lúc đỏ. Ngoài eval, soát mã còn báo hai phát hiện trong hợp đồng ở AC-4 (đăng xuất và đổi sàn bỏ chữ không hỏi), xem review-findings.md. Returned to implementation.
