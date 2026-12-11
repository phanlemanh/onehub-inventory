# Đường nền dẫn — hàng 12

Dẫn lượt dùng chung theo G-2911-65 (số do G gửi ở G-2911-74); hàng này không tự đo. Đây KHÔNG phải số liệu nền của nhánh
này: số liệu nền thật đo bằng lệnh của kit một lần khi hàng bắt đầu dựng (sau khi chủ kho ký), lúc G báo máy rảnh
(G-2911-76).

- Nguồn: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/duong-nen.md`, mục «Ghi chú của dãy K», nhánh
  `claude/khung-luoi-va-ngan-chi-tiet-2-783ca9` @`5e743c23`.
- Cây đo: `b44f6c3a` = main `f74843ab` (sau khi #137 vào) + chỉ tệp giấy của dãy K.
- Giờ: 2026-11-29 08:18:39Z → 08:33:44Z (15:18 → 15:33 giờ Việt Nam), 15 phút, máy không dưới tải, Postgres dãy K (5564).
- `make check`: 2914 ca đơn vị đạt, 2 bỏ qua; đỏ duy nhất là của chính hàng K (bước `design-assembly`, họ màn
  `ho-so-can` chờ chủ kho giữ) — phần của nhánh chính xanh.
- `make e2e` bốn khổ: 1458 đạt, 0 đỏ, 0 chập chờn.
- Lưới trước gộp: 1 vi phạm, của chính hàng K.

Khác biệt với cây của hàng 12: nhánh này có thêm mã bản mẫu ngoài tệp giấy — `src/app/(app)/proto/[slug]/them-can-showcase.tsx`
và vài dòng ở `page.tsx` (trang thử `/proto/them-can`, không có ở bản thật). Số dẫn trên không phủ các tệp ấy.

Kit không có lối dẫn: `duong-nen.md` chỉ do `feature-loop/scripts/duong-nen.mjs --root --slug` ghi cho chính hồ sơ, nên
hàng này chưa có tệp `duong-nen.md` và thẻ giữ cờ «chưa có số liệu nền».
