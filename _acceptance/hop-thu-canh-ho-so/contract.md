---
schema_version: 1
feature: Đang ghi cuộc gọi ở Hộp thư trên máy tính vẫn đọc được tin vừa trả lời
slug: hop-thu-canh-ho-so
owner: Phan Le Manh
risk_tier: T2
surfaces: [ui]
screens: [inbox]
design_doc: _acceptance/hop-thu-canh-ho-so/design.md
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-31
---

# Acceptance Contract: hop-thu-canh-ho-so

## Context

Chủ nhà nhắn một giá. Người giữ căn bấm «Sửa» dưới tin ấy để ghi cuộc gọi. Hồ sơ căn mở ra bên phải và lấy hết chỗ của cuộc trò chuyện: phải ghi giá mà
không đọc lại được tin. Bấm «Ghi kết quả» thì không bị, vì không mở hồ sơ.

Khung hồ sơ chừa cho phần bên trái 480 điểm, số đặt cho một bảng. Ở Hộp thư, phần ấy có danh sách cuộc (320), cuộc trò chuyện, và từ 1280 có thêm cột
«Căn của chủ nhà này» (320). Bề rộng còn lại của cuộc trò chuyện khi hồ sơ mở, đo trên trình duyệt ngày 31/12:

| Màn | Đầu chủ | Trưởng nhóm, cột nhóm cuộc mở |
| --- | --- | --- |
| 1024 | 144 | 63 |
| 1280, 1366, 1440 | 0 | 0 |
| 1680 | 176 | 0 |
| 1920 | 416 | 191 |

Chủ kho chọn: hồ sơ mở thì tạm cất danh sách cuộc và cột căn.

## Criteria

- AC-1: Given Đầu chủ, hoặc người kiêm Trưởng nhóm với cột nhóm cuộc mở hay đóng, đang mở một cuộc có gợi ý ở màn 1024, 1280, 1366, 1440, 1680 hay 1920, When bấm
  «Sửa», Then tin vừa trả lời nằm trọn trong màn, cuộc trò chuyện rộng ít nhất 360 điểm, trang không cuộn ngang; danh sách cuộc, cột căn và nút bật cột ấy không còn
  trên màn và phím Tab hay trình đọc cũng không tới; hồ sơ đang ghim cũng vậy, ở 1024 và 1440.
- AC-2: Given hồ sơ đang mở như ở AC-1, When đóng hồ sơ bằng «Thôi», «×», phím Esc hay nút Quay lại của trình duyệt, Then danh sách cuộc, chỗ đang cuộn của nó và cột căn về đúng như trước khi bấm «Sửa», kể cả khi người ấy đã đóng sẵn
  cột căn; con trỏ về nút «Sửa».
- AC-3: Given hồ sơ đang mở ở 1366, When lưu cuộc gọi, Then màn cũng về như trước khi bấm «Sửa», và con trỏ ở dòng «Đã ghi cho…».
- AC-4: Given điện thoại, hoặc máy tính khi không mở hồ sơ, hoặc hồ sơ mở ở Bảng hàng và Hôm nay, When dùng như hôm nay, Then bố cục và bề rộng hồ sơ không đổi.

## Vai × Màn

Hàng này không đổi vai nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inbox | được — «Sửa» mở hồ sơ cạnh cuộc trò chuyện (AC-1 tới AC-3) | được — vào màn như cũ, không có «Sửa» | được — như cũ; kiêm Đầu chủ thì có «Sửa» (AC-1) | được — vào màn như cũ, không có «Sửa» |

## Coverage

Kê tay, đọc từ mã: phần nào đứng cạnh cuộc trò chuyện × cỡ màn × vai × lối đóng hồ sơ.

- Phần đứng cạnh: danh sách cuộc, cột căn, dải căn trên đầu cuộc, nút bật cột căn, cột nhóm cuộc của Trưởng nhóm [thước CE: `inbox-screen.tsx`, `conversation-pane.tsx`] → AC-1, AC-2.
- Cỡ màn: sáu cỡ của thẻ → AC-1; 768 và 900 đo và ghi số, không hứa → OOS-1; dưới 768 → AC-4.
- Hồ sơ: nổi hay ghim → AC-1. Cột căn: đang mở hay đã đóng sẵn → AC-2.
- Lối đóng: «Thôi», «×», phím Esc, nút Quay lại → AC-2; «Lưu cuộc gọi» → AC-3.

## Out of scope

- OOS-1 — Màn 768 tới 1023, như máy tính bảng cầm dọc: đo ở 768 và 900, không hứa đọc được. Số ghi ở Notes.
- OOS-2 — Đang ghi cuộc gọi thì không bấm sang cuộc khác được; phải đóng hồ sơ trước. Đây là giá của cách chủ kho chọn.
- OOS-3 — Tin rất dài, dài hơn chỗ của cuộc trò chuyện: vẫn phải cuộn.
- OOS-4 — Bề rộng hồ sơ ở khung chung; Hộp thư trên điện thoại.
- OOS-5 — Dải căn trên đầu cuộc trò chuyện ở màn dưới 1280: vẫn đứng và mở ngăn riêng như hôm nay, kể cả khi hồ sơ đang mở.
- OOS-6 — Người kiêm Trưởng nhóm đã kéo cột nhóm cuộc rộng hết cỡ (320), ở màn 1024: cuộc trò chuyện còn 287 điểm, phải cuộn mới thấy tin. Từ 1280 vẫn
  đọc trọn.

## Notes

- Bỏ đo giá trị: sửa một lỗi bố cục, không có ngưỡng nào để đọc sau khi lên bản.
- AC-4 giữ bằng mã và bằng bộ kiểm chung: hai tệp của khung hồ sơ không đổi; lớp cất chỉ có hiệu lực từ 768 và chỉ khi hồ sơ đang đứng cạnh.
- Số đo ở OOS-1, bề rộng cuộc trò chuyện khi hồ sơ mở, 31/12. Đầu chủ: 768 từ 32 lên 352, 900 từ 144 lên 464, đều thấy tin. Trưởng nhóm mở cột
  nhóm cuộc: 768 là 127 và không thấy tin, 900 là 259 và thấy tin. Trưởng nhóm đóng cột: bằng Đầu chủ.
- «×» làm rơi con trỏ là lỗi có từ trước hàng này, đo trên `514cce87d`; AC-2 đòi con trỏ về «Sửa» nên chữa ở đây.
- Không có đường nền: hàng viết ngay trên `514cce87d`, commit đã qua đủ CI.
- Known limits — chọn ở Cổng Bằng chứng 2027-01-01:
  - Ngoài-1: ai sửa cách đo sau này thì máy không tự chạy lại phép đo, nên kết quả đạt cũ có thể được giữ.
  - Ngoài-2: tài liệu thiết kế viết từ màn 768 đọc trọn được tin, rộng hơn thực tế ở OOS-1.
  - Ngoài-3: phép chấm khuôn không xem tệp nào của Hộp thư, nên không chứng minh gì cho AC-4.
  - Ngoài-4: bài kiểm phím Tab có thể vẫn đạt dù con trỏ vào một nút của danh sách đã cất.
- Ngoài-1 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Người dùng chưa gặp gì trên màn hình. Nếu sau này cách đo bị sửa, kết quả đạt cũ vẫn có thể được giữ lại mà không đo lại. — `_acceptance/hop-thu-canh-ho-so/evals.yaml`
- Ngoài-2 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Tài liệu thiết kế nói từ màn cỡ máy tính bảng cầm dọc đã đọc trọn được tin, trong khi có trường hợp ở cỡ ấy không thấy tin. Người làm các màn sau có thể tin vào một lời hứa rộng hơn thực tế. — `design/patterns/hop-thu.md`
- Ngoài-3 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Một bước kiểm tra khuôn màn hình báo đạt nhưng thật ra không xem tệp giao diện nào của Hộp thư. Vì vậy không nên coi nó là bằng chứng rằng những chỗ khác vẫn như cũ. — `_acceptance/hop-thu-canh-ho-so/evals.yaml`
- Ngoài-4 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Bài kiểm tra phím Tab có thể vẫn báo đạt dù con trỏ dừng vào một nút của danh sách đã cất. Người dùng bàn phím chỉ bị ảnh hưởng nếu lỗi ấy thật sự xảy ra, và phát hiện này chưa cho thấy điều đó. — `tests/e2e-db/hop-thu-canh-ho-so.spec.ts`
