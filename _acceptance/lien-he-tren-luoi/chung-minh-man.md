# Chứng minh màn — lien-he-tren-luoi

Lối «theo mẫu» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, màn khác màn này). Hàng 13a thêm màn Liên hệ:
một lưới chung cho mọi liên hệ của sàn, hồ sơ liên hệ trong ngăn cạnh bảng, thêm ở hồ sơ nháp, sửa trong ngăn bằng một
«Sửa», gỡ và gộp ở «…». Bảng ảnh cạnh màn mẫu, mặt so, khối và vùng điền ở lượt dựng (trước Cổng Bằng chứng).

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | nhà Liên hệ danh sách → chi tiết (lưới `solution-crm-3`, hồ sơ người `solution-crm-4`); số che ba số cuối, «Hiện số» mỗi lần một sự kiện, không lưu trên máy, không vào địa chỉ (ADR-0021 của Quỹ hàng) | danh sách → hồ sơ cạnh bảng; số che ba số cuối; «Hiện số» để một dấu; số đủ không vào địa chỉ hay bộ nhớ máy; nhiều loại và nhiều số trên một người | hai khối CRM riêng của Quỹ hàng; Đầu khách không đọc liên hệ; Cơ hội và Dòng thời gian trong hồ sơ người | kho này đã có họ Lưới và hồ sơ trong ngăn (luoi.md), dùng lại thay khối CRM; ô quyền là Hỏi-6 của hàng 9e (cả ba vai xem cả sàn); Cơ hội, lead và dòng thời gian không có trong MVP |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | chủ nhà là liên hệ gắn với căn | cột «Chủ nhà của» liệt căn; liên hệ còn là chủ nhà thì không xoá được (Hỏi-4 lối C) | sửa chủ nhà từ màn Liên hệ | ghi và gỡ chủ nhà ở hồ sơ căn là của hàng 13; màn này chỉ đọc |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | danh sách nhiều bản ghi đọc như Sheet, mở hồ sơ cạnh bảng: đúng «Dùng khi» của `design/patterns/luoi.md`; Bảng hàng là màn mẫu để so cạnh |
