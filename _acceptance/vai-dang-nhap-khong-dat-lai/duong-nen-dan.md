# Đường nền — ghi dẫn (không phải đầu ra của lệnh kit)

`duong-nen.md` bên cạnh là đầu ra nguyên văn của `duong-nen.mjs`, đo ngày 28/11 trên cây `5521c08f` của nhánh này. Tệp này
chỉ ghi dẫn hai điều, theo giám sát (G-2811-131, G-2911-76, G-2911-77).

## Ca đỏ của lượt 28/11 đã có tên

Đường nền đỏ đúng một ca của bộ bài kiểm dùng chung: `make e2e` khổ 360, `tools/e2e_templates/suite.ts:121` (màn Nạp tệp,
«pha khung tieu-de: doi chu h1»). Đây là lỗi của bộ bài kiểm đã biết từ tối 28/11 (G-2811-106): `pageReady` ở
`tests/e2e/sua-trang.ts:29` đọc `document.documentElement` đúng lúc trang đang đổi tài liệu. Không phải lỗi màn và không do
hàng này. Bản sửa (dãy R, `d6029955`) vào nhánh chính sáng 29/11 cùng hàng «Chuẩn hoá hệ design»; nhánh này đã gộp nhánh
chính có bản sửa ấy.

## Số của lượt đo chung trên nhánh chính

Giám sát dẫn lượt đo chung của dãy K trên cây `b44f6c3a` (bằng nhánh chính `f74843ab`), 29/11 15:18–15:33: bộ kiểm đầy
đủ 2914 ca đạt, bộ trình duyệt 1458 ca đạt, 0 đỏ.

Giới hạn: mã của hàng này viết trước Cổng Phạm vi, nên không có số đường nền của chính nhánh trước khi viết mã; số trên là
của nhánh chính.
