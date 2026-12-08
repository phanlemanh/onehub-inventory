# Chứng minh màn — them-can-tren-luoi

Lối «màn mẫu mới» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, chính màn này). Hàng 12b thêm một dòng trống
cuối lưới (khe dưới mọi nhóm toà của `DataRegion`) và một hộp xem trước dán thêm căn ghép từ bước xem trước của Nạp tệp.
Không thêm màn. Viết theo thẻ Cổng Phạm vi chủ kho đã duyệt (sổ quyết định -34); ma trận trạng thái và khối viết khi dựng (S3).

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/sua-tren-o-va-dan-excel.md | B5 dán một vùng từ Excel (Quỹ hàng chưa dựng); bàn phím như Sheet | dán khối qua bước xem trước; Enter ở ô mã, mũi tên, Esc như Sheet | dán tràn dưới đáy thành căn mới; sửa giá trị ngay trên bước xem trước | hàng 5 giữ phần tràn chỉ đếm (Hỏi-2); dán thêm căn đi đúng luật và bước xem trước của Nạp tệp (Hỏi-6), không luật mới |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | V2 thêm căn bằng gõ mã căn | gõ mã căn để thêm một căn, gợi ý từ danh mục | ghi vào danh mục chung; hàng mới lên thẳng Đang bán | dòng trống dùng lại cửa thêm và ô tìm mã của hàng 12; căn mới bắt đầu ở «Chưa đủ để rao» như hàng 12 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng 12b thêm một dòng cuối lưới và một hộp xem trước, không đổi bố cục lưới |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/them-can/evidence/reui/`, gốc
`_acceptance/sua-tren-o/evidence/reui/`), như hàng 12 đã làm. Dòng trống là một dòng của lưới; hộp xem trước dán thêm căn
ghép phần xem trước có sẵn của Nạp tệp trong một hộp thoại của kho — nhóm ứng viên cho các khối ấy viết khi dựng.

### Ma trận trạng thái

Đo trên dòng trống cuối Bảng hàng và hộp xem trước dán thêm căn: bài trình duyệt có phiên trên Postgres của dãy
(`tests/e2e-db/them-can-tren-luoi.spec.ts`), bài của phần (`tests/them-can-tren-luoi.test.ts`) và của cửa `/api/v1`
(`tests/db/them-can-tren-luoi.db.test.ts`). Các trạng thái của lưới (chờ tải, lỗi) giữ như hàng 10 và 4; dòng trống không vẽ ở
hai trạng thái ấy. Bảng dưới nói phần hàng 12b thêm.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/them-can-tren-luoi.test.ts (add row slot: không vẽ dòng trống khi lưới đang tải; ca phá «add row shown while loading»); tests/e2e-db/them-can-tren-luoi.spec.ts (dan vao dong trong: hộp nói «Đang xem trước khối dán…» tới khi máy chủ trả) |
| Trống | đạt | tests/e2e-db/them-can-tren-luoi.spec.ts (nhanh bien a: sàn chưa có tin, câu trống như cũ và dòng trống dưới nó; thêm một căn bằng Enter) |
| Không có dòng nào khớp | đạt | tests/e2e-db/them-can-tren-luoi.spec.ts (nhanh bien c: lọc chỉ còn Đang bán, căn vừa thêm bị lọc ẩn thì thông báo nói đã thêm và đang bị lọc ẩn); tests/them-can-tren-luoi.test.ts (add row slot: dòng trống vẽ cả khi lọc không ra dòng) |
| Lỗi | đạt | tests/e2e-db/them-can-tren-luoi.spec.ts (nhanh bien b: máy chủ không nhận, dòng trống nói chưa thêm được, mã giữ nguyên, Enter lại thì thêm); tests/them-can-tren-luoi.test.ts (add row: 500 giữ chữ đã gõ) |
| Một phần hỏng | đạt | tests/e2e-db/them-can-tren-luoi.spec.ts (dan vao dong trong: khối 7 dòng, 2 thêm, 1 tạo căn chờ, 4 dòng chặn mỗi dòng một lý do bằng chữ; ap huy hoan tac: áp chỉ ghi dòng không chặn) |
| Chữ dài | đạt | src/modules/imports/ui/paste-add-dialog.tsx giữ mỗi ô một dòng có dấu chấm lửng và danh sách cuộn trong hộp; tests/e2e-db/them-can-tren-luoi.spec.ts (nhanh bien d: khối 5005 dòng, hộp nói 5 dòng vượt trần, không vỡ bố cục) |
| Không đủ quyền | đạt | tests/e2e-db/them-can-tren-luoi.spec.ts (dong trong theo vai: Đầu khách và Quản trị sàn không có dòng trống; dan tran va vai khong quyen b: Đầu khách dán ở đáy không mở hộp thêm căn); tests/db/them-can-tren-luoi.db.test.ts (vai khong quyen: 403 ở cả hai cửa ghi) |
| Xung đột khi lưu | đạt | tests/e2e-db/them-can-tren-luoi.spec.ts (khong tao lang le c: căn đã có tin mở, dòng trống nói đã có trên Bảng hàng kèm liên kết hồ sơ); tests/them-can-tren-luoi.test.ts (add row: 409 có listingId) |
| Phiên hết hạn | không áp | Của khung (App Shell): lời gọi của dòng trống và của hộp xem trước đi qua các cửa `/api/v1` có sẵn, phiên hết thì khung mời đăng nhập như hàng 12 |
| Mất mạng khi lưu | đạt | tests/e2e-db/them-can-tren-luoi.spec.ts (nhanh bien b: cắt mạng lời thêm, câu «mất kết nối mạng», không tin nào được ghi); src/modules/imports/ui/paste-add-dialog.tsx dùng băng «Thử lại» của Nạp tệp khi áp mất mạng |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ và hàng 12b không thêm gì ra trang khách |

### Khối

Hàng 12b dựng từ khối có sẵn: dòng trống là một dòng của `DataRegion` (khe dưới mọi nhóm toà), ô mã là `Autocomplete` mà hồ
sơ `khuon-tao-moi-va-luat-truong` đã nhập kho, hộp xem trước dán thêm căn là `FormDialog` ghép phần xem trước của Nạp tệp
(`Badge` đếm dòng, `Select` chọn Đầu chủ), và thông báo kết quả đi qua `notifyResult`.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | |
| Autocomplete | trong-kho | | | | |
| FormDialog | trong-kho | | | | |
| Badge | trong-kho | | | | |
| Select | trong-kho | | | | |
| Button | trong-kho | | | | |
| Input | trong-kho | | | | |
