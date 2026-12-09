# Chứng minh màn — hom-nay

Hàng 14 dựng màn Hôm nay (`today`, đường `/`) — họ mới, vì `design/screens.yaml` ghi `family: null` — và thêm khe «Ghi
cuộc gọi» ở đáy hồ sơ căn của Bảng hàng (`inventory`, khe `record-footer` mà `design/patterns/ho-so-can.md` giữ cho hàng
14). Bản nháp cho Cổng Phạm vi: ba hướng vẽ tĩnh ở `proto/ba-huong.html`, ảnh chụp ở `evidence/`. Ma trận trạng thái,
bảng Khối và Vùng điền trước lượt chấm (từ `implemented`).

## Màn today

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/hom-nay.md | hàng đợi nhóm gập được theo `solution-agents-2`: năm nhóm (Lead mới > Nên gọi điều chỉnh giá > Cần gọi lại > Thiếu thông tin > Mới đổi), lưới bốn cột Việc · Vì sao hôm nay · Giá · Hành động, một nút viền mỗi dòng và menu ⋯; điện thoại là thẻ hai tầng có nút «Gọi» | lý do «Giá giữ N ngày» và «Chưa từng xác nhận giá», một nút mỗi dòng, thẻ hai tầng và «Gọi» một chạm trên điện thoại, ngăn kết quả bốn lối H · G · B · K | bốn nhóm còn lại, ô tìm, lọc «cần chú ý», chỉnh mật độ, menu ⋯ | ô cơ hội chỉ nhận một nhóm (sổ d-20261208T160205Z-6); một nhóm vài chục dòng không cần bộ máy lưới |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| rỗng | họ mới | Đề xuất họ trang thứ sáu «Trang chủ» (khoá `home`, nhóm khuôn `design/patterns/trang-chu.md`), dựng từ khuôn `FramedList` của kho: Hôm nay là danh sách việc của một người, mỗi dòng có lý do và một việc mở ngăn kết quả, trên đó là một dòng kết quả; họ khai sẵn khe dải kết quả và nhiều khung việc cho các hàng sau — khác họ Danh sách khung (`list-frame`), nơi người quản trị chỉnh ngay trên dòng. Lập họ mới đổi luật C-7 của `design/ia.md` từ năm họ thành sáu. Họ là của chủ kho chọn ở Cổng Phạm vi (Hỏi-6); lối khác là xếp Hôm nay vào `list-frame` và đi lối theo mẫu |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | x |
| màn | solution-agents-2 | evidence/reui/solution-agents-2.png | |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |

`solution-users-8` là khối gốc của `FramedList` đã nhập kho ở hàng 9c, nên hướng A đi bậc `trong-kho`; hai ứng viên kia
là hướng B và C.

### Hướng

| Hướng | Ảnh | Động cơ | Đánh đổi | Chọn |
| --- | --- | --- | --- | --- |
| A · Khung danh sách của kho: dòng kết quả «Hàng tươi» ở đầu, một khung «Gọi chỉnh giá», mỗi căn một dòng với lý do, giá và một nút «Ghi cuộc gọi», dòng đã mở số hôm nay mang dấu và xếp dưới; điện thoại là thẻ hai tầng với «Gọi» | evidence/today-huong-1.png | Dùng lại khuôn đã có trong kho, không nhập khối mới; một nhóm vài chục dòng đọc một mắt là thấy | Khi Hôm nay có thêm nhóm (L8, L2) phải thêm khung thứ hai, không gập được | x |
| B · Hàng đợi nhóm gập được theo ReUI `solution-agents-2`, như Quỹ hàng: lưới bốn cột, nhóm gập, ô tìm và menu ⋯ | evidence/today-huong-2.png | Giống Quỹ hàng nhất; sẵn chỗ cho nhiều nhóm khi các hàng sau mở thêm | Nhập một khối Pro mới, bỏ quá nửa vùng (tìm, lọc, mật độ, chủ sở hữu) cho một nhóm duy nhất | |
| C · Thẻ việc theo ReUI `data-grid-columns-3` chế độ thẻ: mỗi căn một thẻ có nút đặc | evidence/today-huong-3.png | Nút to, dễ bấm trên máy tính bảng | Ba thẻ một hàng tốn chỗ, so giá giữa các căn khó hơn đọc theo cột | |

Ảnh điện thoại của hướng A, ngăn kết quả mở sau «Gọi»: `evidence/today-huong-1-dien-thoai.png`.

### Khối

Điền từ `implemented`. Dự kiến cho hướng A: `FramedList` (`trong-kho`), ngăn kết quả dựng từ `Sheet` của nhà cung cấp
(`trong-kho`).

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/hom-nay.md | ngăn kết quả cuộc gọi mở từ dòng việc, bốn lối H · G · B · K, «Hạ giá» hiện «Hiểu là X · trước Y · −z%», «Đã cọc / bán» ba lối con 1–3 | cùng ngăn kết quả, mở từ khe «Ghi cuộc gọi» ở đáy hồ sơ căn cho người giữ căn | màn lúc gọi trên máy tính (ngăn hồ sơ mở rộng hai cột) | màn lúc gọi trên máy tính thuộc hàng 14a (sổ d-20261208T160205Z-7) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng 14 chỉ điền khe `record-footer` của hồ sơ căn, không thêm màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/lich-su-cua-can/evidence/reui/`).

### Ma trận trạng thái

Điền từ `implemented`, đo trên khe «Ghi cuộc gọi» và ngăn kết quả.

### Khối

Điền từ `implemented`.
