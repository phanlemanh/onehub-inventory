# Đường nền dẫn — lượt dùng chung trên nhánh chính

Hàng này dẫn lượt đo dùng chung theo G-2911-65 và G-2911-74, không tự đo lúc này. Đây KHÔNG phải đầu ra của
`duong-nen.mjs`: số đo thật của nhánh chạy đúng lệnh của kit một lần khi bắt đầu việc 1, lúc G báo máy rảnh (G-2911-76).

Nguồn: `_acceptance/khung-luoi-va-ngan-chi-tiet-2/duong-nen.md`, mục «Ghi chú của dãy K», nhánh
`claude/khung-luoi-va-ngan-chi-tiet-2-783ca9` @ `5e743c23`.

- Cây đo: `b44f6c3a` = nhánh chính `f74843ab` (sau khi #137 vào) + chỉ tệp giấy của hàng khung-luoi-va-ngan-chi-tiet-2.
- Giờ: 08:18:39Z → 08:33:44Z (15:18 → 15:33 giờ Việt Nam), 15 phút, Postgres dãy K, máy không dưới tải.
- `make check`: 186 tệp kiểm đơn vị, 2914 đạt, 2 bỏ qua; đỏ duy nhất (`design-assembly`, `pattern:ho-so-can`) thuộc chính
  hàng của dãy K, không thuộc nhánh chính.
- `make e2e` bốn khổ: 1458 đạt, 1382 bỏ qua theo khổ, 0 đỏ, 0 chập chờn.
- Lưới trước gộp: 1 vi phạm, của chính hàng của dãy K.
- Nhánh hàng này lúc dẫn: `f74843ab` gộp vào ở `32d76ca3`, sau đó chỉ thêm tệp giấy; gói phụ thuộc đã cài lại
  (`make setup`, G-2911-64).
