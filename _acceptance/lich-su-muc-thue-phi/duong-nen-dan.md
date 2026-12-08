# Số nền dẫn từ lượt dùng chung — lich-su-muc-thue-phi

Đây KHÔNG phải đầu ra của `duong-nen.mjs`. Nhánh này chưa đo nền; số thật của nhánh chạy đúng lệnh của kit một lần khi
bắt đầu dựng (sau chữ ký Cổng Phạm vi), lúc G báo máy rảnh. Thẻ Cổng Phạm vi giữ cờ «chưa có số liệu nền» là đúng
(G-2911-76).

Dẫn lượt dùng chung theo G-2911-65, số G gửi ở G-2911-74:

- Nguồn: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/duong-nen.md`, mục «Ghi chú của dãy K», nhánh
  `claude/khung-luoi-va-ngan-chi-tiet-2-783ca9` @5e743c23.
- Cây đo: `b44f6c3a` = nhánh chính `f74843ab` + chỉ tệp giấy của hàng khung-luoi-va-ngan-chi-tiet-2. 08:18:39Z → 08:33:44Z
  (15:18 → 15:33 giờ Việt Nam), 15 phút, máy không dưới tải.
- `make check`: 2914 ca đơn vị đạt, 2 bỏ qua; đỏ duy nhất và vi phạm lưới duy nhất là của chính hàng ấy, phần của nhánh
  chính xanh.
- `make e2e` bốn khổ: 1458 đạt, 1382 bỏ qua theo khổ, 0 đỏ, 0 chập chờn.
- Nhánh 19b đã gộp đúng `f74843ab` (@ea403906).
