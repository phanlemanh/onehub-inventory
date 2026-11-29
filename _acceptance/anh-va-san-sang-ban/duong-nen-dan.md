# Đường nền dẫn — hàng 15

Dẫn lượt dùng chung theo G-2911-65 (số do G gửi ở G-2911-74); hàng này không tự đo.

- Nguồn: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/duong-nen.md`, mục «Ghi chú của dãy K», nhánh
  `claude/khung-luoi-va-ngan-chi-tiet-2-783ca9` @`5e743c23`.
- Cây đo: `b44f6c3a` = main `f74843ab` (sau khi #137 vào) + chỉ tệp giấy của dãy K.
- Giờ: 2026-11-29 08:18:39Z → 08:33:44Z (15:18 → 15:33 giờ Việt Nam), 15 phút, máy không dưới tải, Postgres dãy K (5564).
- `make check`: 2914 ca đơn vị đạt, 2 bỏ qua; đỏ duy nhất là của chính hàng K (bước `design-assembly`, họ màn
  `ho-so-can` chờ chủ kho giữ) — phần của nhánh chính xanh.
- `make e2e` bốn khổ: 1458 đạt, 0 đỏ, 0 chập chờn.
- Lưới trước gộp: 1 vi phạm, của chính hàng K.

Khác biệt với cây của hàng 15: nhánh này có thêm mã bản mẫu ngoài tệp giấy — `src/app/(app)/proto/[slug]/photos-copy.ts`,
`photos-showcase.tsx` và ba dòng ở `page.tsx` (trang thử `/proto/anh-va-san-sang-ban`, không có ở bản thật). Số dẫn trên
không phủ ba tệp ấy; chúng được kiểm bởi `make check` của chính hàng này ở lượt chấm.

Kit không có lối dẫn: `duong-nen.md` của kit chỉ do `feature-loop/scripts/duong-nen.mjs --root --slug` ghi cho chính hồ
sơ, nên hàng này không có tệp `duong-nen.md`; thẻ Cổng Bằng chứng đọc tệp này qua dòng sổ quyết định.

Đã thay bằng số đo thật (G-2911-76): `duong-nen.md`, lệnh của kit chạy trên chính nhánh @`456c8ff6` (main `af8632da` +
chặng A), 2026-11-29 15:30Z → 15:48Z: nền xanh, công cụ xanh, suite xanh (`make check` đạt; bài trình duyệt 1458 đạt),
lưới xanh (một vi phạm của chính vòng: hồ sơ còn `approved`), engine xanh, máy không dưới tải. Lượt đầu 14:55Z đỏ vì
bài của chính nhánh chưa chạy và vì sửa tệp trong lúc đo; đã sửa ở `9b148dd4`. Tệp này giữ làm lịch sử.
