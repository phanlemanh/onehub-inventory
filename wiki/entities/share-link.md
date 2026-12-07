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

Người nhận hiện chỉ là tên hiển thị, đánh dấu dữ liệu cá nhân; nối hay không sang [Contact](contact.md) do hàng 18 (lưu
khách) quyết.

Từ hàng 16: người gửi luôn là người đang đăng nhập. Một link gồm 1–30 căn của sàn, mỗi căn đang bán và Sẵn sàng bán lúc
tạo, giữ đúng thứ tự người gửi chọn. Mã link dài 22 ký tự, lấy từ 16 byte ngẫu nhiên, không suy từ mã nào khác. Lời nhắn đi
kèm link trong bảng chia sẻ của máy không gửi lên máy chủ và không lưu. Quyền: tạo link là của Đầu khách, Đầu chủ và Trưởng
nhóm, mỗi người cho link của mình; xem link đã gửi thì Trưởng nhóm thấy cả sàn, hai vai kia thấy của mình, Quản trị sàn
không có cả hai (quyết định [0072](../decisions/0072-goi-dua-vao-quyen-va-tin-can.md)). Hạn link và bản che của trang
khách là của hàng 17, 18.

## Where in the code

- `db/migrations/029_lan_gui.sql` — hai bảng `share_link`, `share_link_listing`, ép cách ly theo dòng và luật đọc theo người gửi.
- `src/modules/sharing/send.ts` — giới hạn một lần gửi và lời nhắn mặc định; `src/modules/sharing/code.ts` — mã link.
- `src/modules/sharing/pick.ts` — luật chọn căn trên Bảng hàng: thứ tự tích, căn không gửi được kèm lý do, trần 30 căn.
- `src/modules/sharing/create-share-link.ts`, `src/modules/sharing/list-share-links.ts` — cửa ghi và cửa đọc
  (`/api/v1/share-links`), nối ở `src/modules/sharing/server.ts`.
- `src/modules/sharing/ui/send-panel.tsx`, `src/modules/sharing/ui/send-flow.ts` — ngăn «Gửi cho khách»: tạo link một lần,
  mở bảng chia sẻ của máy ngay trong lần bấm.
- `src/modules/sharing/sample.ts` — dữ liệu mẫu và bộ kiểm luật; `src/modules/sharing/ui/` — màn Đã gửi trên Lưới.

## History

Thêm cùng màn Đã gửi trên Lưới với dữ liệu mẫu, 13/11/2026 (hàng lộ trình 6, `_acceptance/da-gui-tren-luoi/`), giám sát
đợt duyệt mở ranh giới, chủ kho soi ở Cổng Phạm vi.

Hàng 16 (`_acceptance/gui-link/`, 08/12/2026): link thành dữ liệu thật — bảng, quyền, cửa ghi và cửa đọc; Đã gửi đọc link
thật trong phạm vi của người xem; ngăn «Gửi cho khách». Chủ kho duyệt Cổng Phạm vi và kế hoạch; chọn căn trên Bảng hàng
làm sau khi lưới nhận luật ghim mới.
