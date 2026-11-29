---
type: decision
title: Ảnh của căn và một luật Sẵn sàng bán
links:
  [
    db/migrations/024_anh_cua_can.sql,
    architecture/modules.yaml,
    src/modules/listings/ready.ts,
    src/modules/listings/save-door.ts,
    src/modules/listings/photos/photos-http.ts,
    src/modules/listings/photos/storage-supabase.ts,
    src/modules/listings/photos/public-photos.ts,
    _acceptance/anh-va-san-sang-ban/contract.md,
  ]
sources:
  [
    _acceptance/anh-va-san-sang-ban/decisions.jsonl,
    docs/superpowers/specs/2026-11-29-anh-va-san-sang-ban-design.md,
  ]
---

# 0059 Ảnh của căn và một luật Sẵn sàng bán

## Status

Accepted, 2026-11-29, hàng 15 «Ảnh và Sẵn sàng bán». Chủ kho duyệt phạm vi (chín khuyến nghị Hỏi-1 đến Hỏi-9) và kế
hoạch thi công cùng ngày.

## Context

Ảnh căn và giấy tờ chủ nhà trước đây trôi trong Zalo; Đầu khách phải lục nhóm tìm ảnh. Hàng 16 sẽ gửi link khách, nên căn
Đang bán phải là căn gửi được, và giấy tờ Nội bộ không bao giờ được ra trang khách (SP-4). Quỹ hàng ADR-0014 đã chọn nơi
giữ ảnh và cách gỡ; Quỹ hàng chặn lên bán khi thiếu ảnh làm căn từ Sheet kẹt.

## Decision

- **Ảnh thuộc căn của sàn** (Hỏi-6), không thuộc lần chào: bảng `unit_photos` trỏ căn danh mục hay căn chờ khớp. Lệch
  RESO `Media` có chủ ý.
- **Nơi giữ byte** (Hỏi-1): bản thật dùng kho riêng tư `unit-photos` của Supabase Storage qua S3, link xem ký 60 giây; chỉ
  `storage-supabase.ts` đọc khoá. Máy dev, CI, lượt chấm giữ byte ở `unit_photo_files`, cùng luật theo dòng. Thiếu khoá
  thì báo «Kho ảnh chưa sẵn sàng», không ghi ảnh chỗ khác.
- **Ai thấy Nội bộ, ai sửa ảnh** do hai hàm cơ sở dữ liệu quyết (`app.can_see_unit_internal`, `app.can_change_unit_photos`),
  chạy bằng quyền người gọi; luật theo dòng của hai bảng dựa vào chúng. Bảng ca viết trước `bang-quyen-anh.json` kiểm cả
  hai hàm và bản TypeScript ẩn nút.
- **Gỡ là xoá hẳn** hai bản byte, giữ dòng ảnh với người và lúc gỡ (Hỏi-7). Byte xoá trước khi đánh dấu dòng; kho không
  xoá được một bản thì việc gỡ không được ghi.
- **Phụ thuộc mức cơ sở dữ liệu**: trigger `unit_photos_follow_match` của mô-đun lần chào đặt trên bảng
  `company_pending_units` của mô-đun cấu hình sàn, để ảnh căn chờ đi theo khi khớp. Không mã nào của cấu hình sàn gọi
  sang lần chào (`architecture/modules.yaml` ghi dòng này). Trigger chạy bằng quyền người gọi; người khớp có thể không
  thấy ngăn Nội bộ, nên trigger đặt cờ `app.photo_match` trong câu lệnh của nó và luật theo dòng chỉ mở thêm ảnh của đúng
  căn chờ đang khớp và căn đích.
- **Một luật Sẵn sàng bán** (Hỏi-2): `readyToList` đòi giá chào, điều kiện phí, pháp lý, tình trạng sử dụng; không đòi
  ảnh. Luật chạy trong `applyChange`, hàm mà PATCH, trình sửa ô, ô dán và cửa mẫu cùng gọi, và ở bước đánh dấu của nhập
  tệp. Đưa vào Đang bán thiếu điều kiện bị từ chối `not-ready` kèm danh sách thiếu; sửa căn Đang bán làm mất một điều kiện
  cũng bị từ chối; căn đã Đang bán từ trước mà thiếu sẵn không bị lùi.
- **Cửa trang khách** `publicPhotosOf` chỉ chọn ngăn Gửi được và ba trường `url`, `width`, `height`.
- **Lịch sử ảnh** chỉ ghi thay đổi ở ngăn Gửi được, qua điểm nối của hàng 3c (`photoEventDrafts`, `afterPhotoChange`);
  3c chưa vào bản chính nên điểm nối hôm nay rỗng, hàng vào sau làm nhát nối.

## Consequences

- Đọc mã khớp căn không thấy ảnh dời: dòng ở `modules.yaml` và trang này là chỗ nói.
- Ảnh thuộc căn, không thuộc tin: khi một tin rời căn chờ sang căn Danh mục mà căn chờ chưa khớp («Gắn sang căn khác» của
  hàng 12, căn chờ giữ nguyên, không đặt `matched_at`), ảnh ở lại căn chờ — hàng 12 quyết có dời hay không (G-2911-134).
  Hạn chế đã biết, có chủ: hàng 12 giữ nó bằng một bài canh.
- Cờ `app.photo_match`, đo ở `tests/db/anh-can-quyen.db.test.ts` (khối «app.photo_match», 29/11):
  - đặt bằng `set_config(..., true)` (cục bộ giao dịch) và trả về rỗng ngay sau câu lệnh của trigger; sau khi khớp xong,
    cùng giao dịch ấy, người khớp không có quyền Nội bộ đọc 0 ảnh Nội bộ;
  - người gọi tự đặt cờ bằng tay ngoài trigger, với mã một căn chờ của sàn mình: đọc được ảnh của đúng căn chờ ấy (đo: 1
    ảnh Nội bộ), không đọc được ảnh của căn nào khác (đo: 0), không sửa được dòng nào (đo: bị từ chối); căn chờ đã khớp thì
    cờ mở thêm ảnh của căn đích;
  - cờ đặt bằng mã căn chờ của sàn khác không mở gì (đo: 0), vì căn chờ ấy không hiện dưới luật theo sàn.
    Mô hình tin cậy: cờ cùng tầng với `app.user_id` và `app.company_id` — cài đặt phiên mà chỉ máy chủ của kho đặt, qua cửa
    `withCompany`; không lời nào từ trình duyệt tới được nó. Nó yếu hơn cờ sàn: tự đặt sai `app.company_id` mở dữ liệu của
    cả một sàn, tự đặt sai cờ này chỉ mở việc đọc ảnh của một căn chờ của chính sàn ấy.
- Người giữ căn mất vai Đầu chủ: căn vẫn tính là có người giữ cho tới khi Trưởng nhóm đổi người giữ; trong lúc ấy chỉ
  Trưởng nhóm sửa ảnh.
- Dùng kho ảnh thật cần lệnh đặt khoá, lệnh đưa bản và quy trình Deploy học bốn biến `PHOTO_S3_*`: một PR riêng có đổi
  tệp quy trình, chủ kho gộp (`docs/van-hanh/anh-can.md`).
- Hàng 18b (xoá dữ liệu cá nhân theo yêu cầu) phải xoá cả ảnh Nội bộ của căn liên quan.
