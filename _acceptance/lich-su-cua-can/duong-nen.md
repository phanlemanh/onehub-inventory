---
slug: lich-su-cua-can
at: 2026-11-29T08:33:44.498Z
sha: b44f6c3a0836eaa4314df7ca8df9ed3ae13a81f9
nen: xanh
cong_cu: xanh
suite: xanh
luoi: xanh
engine: xanh
---

## Dòng đỏ

- không có

## Dòng vàng

- không có

## Ghi chú: dẫn lượt dùng chung theo G-2911-65

Hàng này không tự đo (G-2911-65, G-2911-74). Tệp dẫn lượt đo DÙNG CHUNG của dãy K trên nhánh chính `f74843ab` (sau khi
#137 vào), ghi ở `_acceptance/khung-luoi-va-ngan-chi-tiet-2/duong-nen.md`, mục «Ghi chú của dãy K», nhánh
`claude/khung-luoi-va-ngan-chi-tiet-2-783ca9` @ `5e743c23`.

- Cây đo: `b44f6c3a` = `f74843ab` + chỉ tệp giấy của hàng khung-luoi-va-ngan-chi-tiet-2. Chạy 08:18:39Z → 08:33:44Z
  (15:18 → 15:33 giờ Việt Nam), 15 phút, Postgres dãy K, máy không dưới tải.
- Chân 1 `make check`: 186 tệp kiểm đơn vị, 2914 đạt, 2 bỏ qua. Đỏ duy nhất của lượt ấy (`design-assembly`,
  `pattern:ho-so-can`) thuộc chính hàng khung-luoi-va-ngan-chi-tiet-2, không thuộc nhánh chính, nên ghi xanh ở đây.
- Chân 3 `make e2e` bốn khổ: 1458 đạt, 1382 bỏ qua theo khổ, 0 đỏ, 0 chập chờn.
- Lưới trước gộp: 1 vi phạm, của chính hàng khung-luoi-va-ngan-chi-tiet-2; nhánh chính không nợ vi phạm nào.
- Nhánh hàng này lúc dẫn: `f74843ab` gộp vào ở `32d76ca3`, sau đó chỉ thêm tệp giấy (`_acceptance/lich-su-cua-can/**`,
  `docs/superpowers/plans/…`) — mã sản phẩm trùng cây đo. Gói phụ thuộc đã cài lại (`make setup`, G-2911-64).
- Bộ đo `duong-nen.mjs` của kit không có cờ dẫn lượt khác; tệp này viết tay theo khuôn
  `duong-nen-template.md` để thẻ cổng đọc được bốn chân.
