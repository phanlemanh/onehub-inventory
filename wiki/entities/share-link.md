---
type: entity
title: ShareLink (Link đã gửi)
links: [ontology/entities/ShareLink.yaml]
sources:
  [docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md, "https://dd.reso.org/DD2.1/ContactListings/"]
summary: link đã gửi cho một người nhận, gói nhiều lần chào
---

# ShareLink (Link đã gửi)

## Definition

Một link một thành viên của sàn gửi cho một người nhận, gói một hay nhiều lần chào; khách mở link không cần đăng nhập.
Khái niệm riêng của kho: `ContactListings` của RESO là từng lần chào gửi cho từng liên hệ, còn link gói nhiều lần chào
trong một lần gửi, nên không mượn tên ấy.

## Rules

Sàn giữ link của mình (`companyId` bắt buộc); không sàn nào khác thấy.

Số căn (`listingCount`) suy từ quan hệ «link gồm lần chào», không ai gõ. Khách đánh dấu quan tâm nhiều nhất một lần mỗi
căn của một link, nên số quan tâm không vượt số căn. Link chưa mở lần nào không có lúc mở gần nhất; link đã mở thì lúc mở
không sớm hơn lúc gửi.

Người nhận chỉ là tên hiển thị, đánh dấu dữ liệu cá nhân, và không nối sang [Contact](contact.md). Hàng ZL-8 đã quyết: thứ gửi
cho một liên hệ là một tin có căn, không phải link (quyết định [0108](../decisions/0108-gui-can-cho-khach-qua-zalo-cua-san.md)).

Từ hàng 16a (quyết định 0078): sản phẩm không tạo link mới nữa; gửi cho khách là chép phần công khai của căn, hoặc trên
điện thoại mở bảng chia sẻ kèm ảnh «Gửi được». Link đã gửi giữ nguyên như lịch sử: không gì tắt chúng, vì chúng không còn
mở ra trang nào. Cửa ghi vẫn còn nhưng sản phẩm không gọi.

Từ hàng ZL-8: Đã gửi không hiện link nữa mà hiện các tin có căn, và trở lại trình đơn. Bảng link giữ nguyên; căn nằm trong một
link cũ vẫn không xoá được.

Từ hàng 16: người gửi luôn là người đang đăng nhập. Một link gồm 1–30 căn của sàn, mỗi căn đang bán và Sẵn sàng bán lúc
tạo, giữ đúng thứ tự người gửi chọn. Mã link dài 22 ký tự, lấy từ 16 byte ngẫu nhiên, không suy từ mã nào khác. Lời nhắn đi
kèm link trong bảng chia sẻ của máy không gửi lên máy chủ và không lưu. Quyền: tạo link là của Đầu khách, Đầu chủ và Trưởng
nhóm, mỗi người cho link của mình; xem link đã gửi thì Trưởng nhóm thấy cả sàn, hai vai kia thấy của mình, Quản trị sàn
không có cả hai (quyết định [0072](../decisions/0072-goi-dua-vao-quyen-va-tin-can.md)). Hạn link và bản che của trang
khách từng là của hàng 17, 18; cả hai hàng đã bỏ (quyết định 0078).

## Where in the code

- `db/migrations/029_lan_gui.sql` — hai bảng `share_link`, `share_link_listing`, ép cách ly theo dòng và luật đọc theo người gửi.
- `src/modules/sharing/send.ts` — giới hạn một lần gửi và lời nhắn mặc định; `src/modules/sharing/code.ts` — mã link.
- `src/modules/sharing/pick.ts` — luật chọn căn trên Bảng hàng: thứ tự tích, căn không gửi được kèm lý do, trần 30 căn.
- `src/modules/sharing/create-share-link.ts`, `src/modules/sharing/list-share-links.ts` — cửa ghi và cửa đọc
  (`/api/v1/share-links`), nối ở `src/modules/sharing/server.ts`.
- `src/modules/sharing/public-unit.ts`, `src/modules/sharing/customer-copy.ts` — luật ẩn và cửa chép của hàng 16a: phần
  công khai của căn dựng ở máy chủ; `src/modules/sharing/ui/copy-panel.tsx` — ngăn «Gửi cho khách» lối B′, không link.
- `src/modules/sharing/sample.ts` — dữ liệu mẫu và bộ kiểm luật; `src/modules/sharing/ui/` — màn Đã gửi trên Lưới.

## History

Thêm cùng màn Đã gửi trên Lưới với dữ liệu mẫu, 13/11/2026 (hàng lộ trình 6, `_acceptance/da-gui-tren-luoi/`), giám sát
đợt duyệt mở ranh giới, chủ kho soi ở Cổng Phạm vi.

Hàng 16 (`_acceptance/gui-link/`, 08/12/2026): link thành dữ liệu thật — bảng, quyền, cửa ghi và cửa đọc; Đã gửi đọc link
thật trong phạm vi của người xem; ngăn «Gửi cho khách». Chủ kho duyệt Cổng Phạm vi và kế hoạch; chọn căn trên Bảng hàng
làm sau khi lưới nhận luật ghim mới.

Hàng 16a (`_acceptance/chep-cho-khach/`, 11/12/2026): bỏ tạo link; ô «gỡ» của vòng đời thành «không có» theo Hỏi-2 ở Cổng
Phạm vi (link cũ giữ làm lịch sử), hàng 18 rời lộ trình, màn Đã gửi rời trình đơn.

Hàng ZL-8 (`_acceptance/gui-can-qua-zalo-cua-san/`, duyệt 25/12/2026): Đã gửi thôi đọc link (Hỏi-4), quyết định 0108.
