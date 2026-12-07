# Chứng minh màn — them-can

Lối «màn mẫu mới» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, chính màn này). Hàng 12 thêm nút «Thêm căn»
ở đầu Bảng hàng, mở ngăn hồ sơ ở dạng bản nháp (trạng thái do lát chuẩn hoá «Tạo mới» dựng); «Gắn sang căn khác»
là một việc trong «…» ở đầu hồ sơ căn, theo khuôn hồ sơ căn chủ kho duyệt 29/11. Không thêm màn. Viết theo đúng thẻ Cổng
Phạm vi đang trình; mục đòi từ `implemented` (ma trận trạng thái, khối, vùng) viết khi dựng.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | V2 thêm căn bằng gõ mã căn; V3 tạo căn tay khi danh mục chưa có (Quỹ hàng chưa dựng V3) | gõ mã căn để thêm một căn; tạo căn tay khi danh mục chưa có | ghi vào danh mục chung; hàng mới lên thẳng Đang bán | phạm vi MVP đợt 1 giữ V2 và V3; căn tạo tay là căn chờ khớp của sàn, danh mục dùng chung không đổi; lần chào mới bắt đầu ở «Chưa đủ để rao» (AC-1, AC-4 của thẻ) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng 12 thêm một nút ở đầu màn và dùng trạng thái bản nháp của ngăn hồ sơ, không đổi lưới |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/sua-tren-o/evidence/reui/`),
như hàng 3h đã làm. Khung «Thêm căn» là ngăn hồ sơ của kho ở trạng thái bản nháp; khung ấy và ô có gợi ý là phần của
lát chuẩn hoá «Tạo mới», nên hàng 12 không có nhóm ứng viên cho chúng.

Ô có gợi ý cho mã căn và trạng thái bản nháp của ngăn hồ sơ là của lát chuẩn hoá «khuôn Tạo mới và luật trường»
(chủ kho «Nhận» 29/11, LUAT G-2911-112): việc chọn giữa ReUI Autocomplete và Combobox chuyển sang lát ấy, nên hàng 12 không
có nhóm ứng viên cho khối này; hai thành phần ứng viên còn trong bản mẫu tới khi lát ấy chọn.

### Ma trận trạng thái

Đo trên bản nháp «Thêm căn» và hộp «Gắn sang căn khác» của ngăn hồ sơ trên Bảng hàng: bài trình duyệt có phiên ở bốn khổ trên
Postgres của dãy, bài kiểm của phần và của cửa `/api/v1`. Các trạng thái của lưới và khung ngăn giữ như hàng 10 và 3h đã
chứng minh; bảng dưới nói phần hàng 12 thêm.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/them-can.spec.ts (chup them can: tìm mã bị giữ thì «Đang tìm…» sau 1 giây, chữ đã gõ còn; lưu bị giữ thì «Đang lưu…», các ô khoá) |
| Trống | đạt | tests/e2e-db/them-can.spec.ts (bản nháp mới: ô mã trống có chữ gợi ý, trạng thái «Chưa đủ để rao»); src/modules/listings/ui/record-parts/draft-suggest.test.ts (không thấy căn: nói danh mục không có căn ấy và đưa lối tạo căn tay) |
| Không có dòng nào khớp | không áp | Bản nháp không có ô lọc; lọc của lưới giữ như hàng 10. Mã không khớp căn nào thì danh sách gợi ý đưa lối tạo căn tay (src/modules/listings/ui/record-parts/draft-suggest.test.ts) |
| Lỗi | đạt | src/modules/listings/ui/record-parts/draft-submit.test.ts (500: một dòng có «Thử lại», giữ chữ đã gõ); src/modules/listings/ui/record-parts/draft-suggest.test.ts (tìm hỏng: dòng riêng của ô tìm có «Thử lại»; câu trả lời không phải kết quả tìm thì đọc là tìm hỏng); tests/e2e-db/them-can.spec.ts (loi va mat mang) |
| Một phần hỏng | đạt | src/modules/listings/ui/record-parts/draft-suggest.test.ts (tìm mã hỏng nói trên dòng riêng của ô tìm, có «Thử lại», không thay cả bản nháp); tests/e2e/screens/screens.spec.ts (mot-phan-hong, không đổi từ hàng 10) |
| Chữ dài | đạt | tests/e2e/them-can-ho-so.spec.ts (ten can 360: tên căn ở đầu hồ sơ đủ chữ cạnh «…» ở 414, 1024, 1440; ở 360 tên bị cắt bằng dấu chấm lửng trên một dòng, bố cục không vỡ — đầu hồ sơ là của khung, giám sát giao lát «Tạo mới» sửa, ảnh 360 trình ở Cổng Bằng chứng, dòng -53 của sổ quyết định hồ sơ này); tests/e2e-db/them-can.spec.ts (toà nhà đọc đủ ở dòng của hồ sơ); src/modules/listings/unit-search.test.ts (mã quá 80 ký tự bị từ chối 400) |
| Không đủ quyền | đạt | tests/e2e-db/them-can.spec.ts (nut theo vai: Đầu khách và Quản trị sàn không có «Thêm căn»); src/modules/listings/add-listing.test.ts (403); tests/db/them-can.db.test.ts (vai va san: bốn vai × bốn lệnh, sàn B không chạm sàn A) |
| Xung đột khi lưu | đạt | src/modules/listings/ui/record-parts/draft-submit.test.ts (409 cùng lúc: câu dưới ô mã và hồ sơ của tin đã thắng); tests/db/them-can.db.test.ts (da co tin: hai lần thêm cùng lúc ra một tin và một 409; căn chờ đã ghép tính chung với căn danh mục); src/modules/listings/ui/record-parts/draft-move.test.ts (đổi trong lúc ấy) |
| Phiên hết hạn | đạt | src/modules/listings/ui/record-parts/draft-submit.test.ts (401: mời đăng nhập lại rồi «Thử lại», giữ chữ đã gõ); src/modules/listings/ui/record-parts/draft-move.test.ts (phiên hết: một dòng, thử lại) |
| Mất mạng khi lưu | đạt | src/modules/listings/ui/record-parts/draft-submit.test.ts (mất mạng: không gửi gì, giữ mọi chữ); tests/e2e-db/them-can.spec.ts (loi va mat mang: ngắt mạng thì câu «Cần mạng để thêm căn», có mạng lại thì câu mất) |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ và hàng 12 không thêm gì ra trang khách (tests/them-can-canh-trang-khach.test.ts) |

### Khối

Hàng 12 dựng từ khối có sẵn: bản nháp là `RecordPanel` ở dạng nháp với các dòng `RecordField`, ô mã căn là `Autocomplete` mà
hồ sơ `khuon-tao-moi-va-luat-truong` đã nhập kho, «Gắn sang căn khác» là một việc của `RowActions` mở `FormDialog`, nút
«Thêm căn» ở đầu Bảng hàng nằm trong `PageHeader`, và «Lấy lại thông tin lần chào trước» là một `Checkbox`.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| RecordPanel | trong-kho | | | | |
| RecordField | trong-kho | | | | |
| RowActions | trong-kho | | | | |
| FormDialog | trong-kho | | | | |
| Autocomplete | trong-kho | | | | |
| PageHeader | trong-kho | | | | |
| DataRegion | trong-kho | | | | |
| Button | trong-kho | | | | |
| Input | trong-kho | | | | |
| Checkbox | trong-kho | | | | |
| Badge | trong-kho | | | | |
