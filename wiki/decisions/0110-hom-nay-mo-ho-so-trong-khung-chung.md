---
type: decision
title: Hôm nay mở hồ sơ căn trong khung chung — thi hành 0024, và mọi cuộc gọi vào lịch sử của căn
links:
  [
    wiki/decisions/0024-ngan-noi-xem-chi-tiet.md,
    wiki/decisions/0051-khung-luoi-va-ngan-chi-tiet.md,
    wiki/decisions/0079-ghi-cuoc-goi-bang-rieng.md,
    wiki/decisions/0087-ket-qua-cuoc-goi-theo-trang-thai.md,
    wiki/decisions/0104-nhan-tu-hom-nay.md,
    wiki/entities/owner-call.md,
    design/patterns/trang-chu.md,
    design/patterns/ho-so-can.md,
  ]
sources:
  [
    "_acceptance/hom-nay-dung-khung-chung/contract.md",
    "_acceptance/hom-nay-dung-khung-chung/design.md",
    "_acceptance/hom-nay/decisions.jsonl (dòng d-20261209T052414Z-50, tin đợt G-0912-50, ngày 2026-12-09)",
    "user, 2026-12-27 23:34 («Soát và sửa gốc dọn dẹp tránh tái phát bỏ các quyết định đã lỗi thời.»)",
    "user, 2026-12-27 23:37, giám sát chuyển lại («các quyết định không có gì thay đổi, chỉ là điều chỉnh lại sai lệch về đúng»)",
  ]
---

# 0110 Hôm nay mở hồ sơ căn trong khung chung

## Status

Accepted, 2026-12-27. Trang này **thi hành quyết định [0024](0024-ngan-noi-xem-chi-tiet.md)** của chủ kho, không đặt hướng mới, và thay dòng
G-0912-50 trong sổ của hàng 14. Bằng chứng của hàng `hom-nay-dung-khung-chung` còn qua Cổng Bằng chứng như mọi hàng.

## Context

0024 (12/11/2026) chọn một khung hồ sơ cho cả ứng dụng: khung nổi bên phải, không lớp mờ, danh sách bên trái vẫn dùng được. Trang ấy nêu tên
màn Hôm nay và ghi «không màn nào dựng ngăn riêng».

Ngày 09/12, hàng 14 dựng Hôm nay với một ngăn trượt riêng từ phải, có lớp mờ. Lần giám sát duyệt thay (G-0912-50) không nhắc tới 0024. Tệp họ
Trang chủ chép ngăn ấy thành luật, và rào không thấy nó vì nó nằm trong khối dùng chung. Hàng 14a, DT-2, DT-3 và ZL-5 dựng tiếp lên đó. Cùng một
việc «ghi cuộc gọi» thành hai dáng, hai bộ kết quả và hai chỗ lưu; cuộc gọi ghi ở Hôm nay không vào lịch sử của căn.

Gốc là một chỗ thiếu: khung hồ sơ chỉ mở được qua lưới (`DataRegion`), còn Hôm nay là danh sách khung, và họ Trang chủ cấm lưới.

## Decision

1. **Mối nối.** Danh sách không phải lưới mở hồ sơ bằng `ListRecord` (`src/components/candidate/list-record.tsx`). Nó nối chính `RecordPanel`
   với danh sách và không vẽ khung nào của riêng nó. Hôm nay dùng bản có hồ sơ căn, `ListingListRecord`.
2. **Từ 768:** «Ghi cuộc gọi» mở hồ sơ của căn ở chế độ gọi, ngay trên Hôm nay; «Nhắn» đứng trong chính khung ấy. Mỗi lúc một thứ.
3. **Điện thoại** giữ ngăn đáy để ghi và để nhắn, như hàng 14, 14a và ZL-5 đã duyệt. Điều 5 của 0024 nói về xem chi tiết.
4. **Chế độ gọi mở trong khung ở mọi bề rộng từ 768**, không hẹp hơn 320. Câu này thay «chỉ mở từ vùng 800» của hàng 14a, vì dưới 800 hàng ấy
   mở một ngăn phải thứ hai.
5. **Mọi cuộc gọi là cuộc gọi của căn,** «Không nghe máy» cũng vậy: chọn, rồi lưu, và nó vào lịch sử. Trước đây một bấm là đóng ngăn, không ghi
   gì. Câu này thay dòng của [0087](0087-ket-qua-cuoc-goi-theo-trang-thai.md) nói Hôm nay giữ bốn lựa chọn riêng và ghi qua thay đổi của căn.
6. **Dòng G-0912-50 hết hiệu lực** ở phần cho ngăn đáy mở từ cạnh phải (dòng `d-20261209T052414Z-50` của sổ hàng 14); ngăn đáy chỉ còn một cạnh.
   Phần nới `FramedList` của dòng ấy, và ba dòng khác của cùng tin đợt (-47, -48, -49), vẫn đúng.
7. **Duyệt thay không mở ngoại lệ.** Một lần duyệt thay chỉ điền chỗ quyết định cũ để trống; việc đi khác một trang quyết định của chủ kho thì nêu
   số trang ấy và để chủ kho quyết.
8. **Rời trang khi còn chữ chưa lưu thì hỏi**, ở Hôm nay và Bảng hàng. Khung không chặn phần còn lại của trang, nên thanh bên, ô tìm và nút Lùi
   của trình duyệt vẫn bấm được; trước hàng này chúng mang chữ đang gõ đi, không hỏi. Nay mọi lối ấy qua cùng một câu hỏi của khung
   (`src/components/candidate/leave-page.ts`). Đóng thẻ và tải lại trang là việc của trình duyệt, không hỏi.
9. **Một tệp chạy trước cả trang**, `src/instrumentation-client.ts`. Bấm Lùi thì trình duyệt đổi địa chỉ trước, rồi báo lần lượt cho từng nơi nghe
   theo thứ tự đăng ký. Bộ định tuyến của Next đăng ký ngay khi trang bắt đầu chạy và vẽ lại trang liền; nghe sau nó thì chữ đã mất trước khi
   kịp hỏi. Tệp ấy là chỗ Next chạy trước bộ định tuyến. Nó chỉ đăng ký **một** nơi nghe (`page-moves.ts`) và không giữ luật nào. Trang không có
   hồ sơ đang mở thì nơi nghe ấy cho qua ngay, không giữ lại bước nào.

## Consequences

- Màn danh sách khung nào cần xem chi tiết (Đã gửi, Thành viên) thì dùng `ListRecord`.
- Rào `tests/behavior-guard.test.ts` nay đọc cả khối dùng chung và đỏ ở mọi ngăn mở từ mép phải ngoài khung hồ sơ. Chỗ được phép duy nhất là cột
  phụ của Hộp thư, chủ kho duyệt riêng ngày 24/12.
- Lịch sử cuộc gọi dày hơn vì có cả cuộc không ai nghe. Gỡ một lần nhập thì căn từng được gọi từ Hôm nay ở lại, theo luật có sẵn của hàng 14a.
- Trên máy tính, Enter trong ô giá không còn lưu: Ctrl hay ⌘ + Enter, như trong hồ sơ. Esc và «Thôi» đưa về hồ sơ; «Đóng» mới đóng khung.
- Hôm nay đọc hồ sơ qua đúng cửa của Bảng hàng, chỉ cho căn trong danh sách và căn trên địa chỉ. Không vai nào được xem thêm gì.
- Kết quả gọi mở sẵn từ một câu trả lời Zalo (hàng ZL-6) dùng khung này, không dựng ngăn mới.
