# Điều khẳng định đổi theo cách vẽ mới của bước Chọn tệp (E5)

Mỗi dòng một điều khẳng định cũ của các bài Nạp tệp đã có, đổi vì hàng NT-P vẽ lại bước 1. Không điều khẳng định nào bị
xoá mà không có dòng thay.

| Bài | Dòng cũ | Dòng mới | Vì sao |
| --- | --- | --- | --- |
| `tests/nhap-tep-hinh-dang-man.test.tsx` (`previewRows`) | các dòng xem nhanh là `listitem` trong `role=list` tên «Mười dòng đầu của trang» | các dòng là `row` của bảng trong `role=region` cùng tên; dấu của dòng (`data-dong`, `data-tieu-de`) nằm ở ô số dòng | AC-4 |
| `tests/nhap-tep-hinh-dang-man.test.tsx` (dòng tiêu đề có huy hiệu, không nút) | `within(rows[2])` — mục danh sách | `within(previewRowOf(rows[2]))` — hàng bảng chứa ô số dòng | AC-4, AC-5 |
| `tests/nhap-tep-hinh-dang-man.test.tsx` (hai lần bấm trang) | chờ có `listitem` trong khối | chờ có dòng xem nhanh (`previewRows()`) | AC-4 |
| `tests/nhap-tep-qua-nhieu-dong-man.test.tsx` (`says`) | khung thả mang chữ «Kéo tệp vào đây hoặc bấm để chọn» | khung chọn tệp `[data-slot=file-pick][data-state=chua-chon]` hiện lại | AC-1, AC-3 |
| `tests/e2e-db/nhap-excel.spec.ts` (ST-nhap-tep-mac-dinh) | thấy chữ «Kéo tệp vào đây hoặc bấm để chọn» | thấy nút «Chọn tệp» | AC-1 |
| `tests/e2e-db/nhap-excel.spec.ts` (`saysTooMany`) | chữ khung thả hiện lại | nút «Chọn tệp» hiện lại | AC-3 |
| `tests/e2e-db/nhap-excel.spec.ts` (`previewRow`) | phần tử mang `data-dong` là cả dòng (huy hiệu và nút ở trong) | `previewRow` là hàng bảng chứa `[data-dong]`; `previewMark` là ô số dòng mang `data-tieu-de` | AC-4 |
| `tests/e2e-db/nhap-excel.spec.ts` (`offLine`) | huy hiệu hay nút không rơi xuống dưới chữ của mục danh sách | không dòng nào của bảng cao hơn dòng thấp nhất quá 1 px (ô dài cắt gọn, không xuống dòng) | AC-4 |
| `tests/e2e-db/vp13.spec.ts` (ô tệp) | khung `[data-slot=file-drop]` mang chữ «Kéo tệp vào đây hoặc bấm để chọn»; Tab tới ô input; vòng tiêu điểm trên khung | khung `[data-slot=file-pick]` mang «Kéo tệp vào đây»; Tab tới nút «Chọn tệp»; vòng tiêu điểm trên nút | AC-1 |

Ô input ẩn giữ tên «Kéo tệp vào đây hoặc bấm để chọn», nên các bài tìm nó bằng nhãn để nạp tệp không đổi.
