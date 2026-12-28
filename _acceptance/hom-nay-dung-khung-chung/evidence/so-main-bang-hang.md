# Bảng hàng phía sau hồ sơ đang mở: bản chính và khung chung

Đo sau vòng hai, ngày 29/12/2026, 01:32. Cùng một bài, cùng một căn (C1-1306, dữ liệu mẫu), mở bằng `/inventory?record=<căn>` ở bản chính
`bcce9bece` và ở bản đã chấm `30298e1d1`. Đây là phép so thêm, không phải lượt chấm lại E12. Ảnh ghép: `so-main-bang-hang.png`. Đơn vị là
điểm ảnh; hàng «đang đọc» ở 768 và 1024 có ảnh cả trang trùng từng byte ở hai bản.

| Cỡ, lúc | Bản | Dòng công cụ | Nút «Trạng thái» | Chữ «Trạng thái» thấy được | Nút khác đè lên nút ấy | «Tất cả hàng» thấy được | «Toàn màn hình» bị khung che |
|---|---|---|---|---|---|---|---|
| 768, đang đọc | bản chính | 98 | 22 | 0 / 61 | 7 | 31 / 79 | 27 / 28 |
| 768, đang đọc | khung chung | 98 | 22 | 0 / 61 | 7 | 31 / 79 | 27 / 28 |
| 768, đang gọi | bản chính | 98 | 22 | 0 / 61 | 7 | 31 / 79 | 27 / 28 |
| 768, đang gọi | khung chung | 98 | 22 | 0 / 61 | 7 | 31 / 79 | 27 / 28 |
| 1024, đang đọc | bản chính | 248 | 98 | 58 / 61 | 0 | đủ | 0 |
| 1024, đang đọc | khung chung | 248 | 98 | 58 / 61 | 0 | đủ | 0 |
| 1024, đang gọi | bản chính | 248 | 98 | 58 / 61 | 0 | đủ | 0 |
| 1024, đang gọi | khung chung | 338 | 101 | đủ | 0 | đủ | 0 |

- Hai chỗ cắt mà E12 bắt ở vòng hai đã có sẵn ở bản chính. Khung chung không làm chỗ nào hẹp hơn hay bị che hơn.
- Lúc gọi, bản chính phủ mờ cả danh sách và mở một ngăn đè lên, nên số của bản chính là số của lớp nằm dưới lớp mờ. Khung chung bỏ lớp mờ,
  nên ở 768 chỗ cắt ấy nay nhìn thấy được cả lúc gọi. Ở 1024 khung lúc gọi hẹp hơn (319 thay vì 409) và chữ hiện đủ.
- Ở 1024, chữ được cắt gọn là lựa chọn đã ghi ở `_acceptance/bang-hang-mot-dong-cong-cu/decisions.jsonl`, dòng `d-20261219T072413Z-22`. Ở 768
  chưa có quyết định nào nhận chỗ này.
