# Chứng minh màn — luoi-mot-kieu-dong-cong-cu

Phần `approved` viết ở Cổng Phạm vi. Ma trận trạng thái, ảnh cạnh màn mẫu, mặt so và bảng khối viết trên mã thật, ảnh chụp
bằng bài «pictures» của `tests/e2e-db/luoi-mot-kieu.spec.ts` (`rang/chay.sh anh`), cùng một sàn thử cho mọi màn.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | Sheet lọc bằng cột, ẩn hiện cột trên dòng công cụ của bảng | dòng công cụ của BH-4: «Trạng thái» bên trái, Góc nhìn và «Hiển thị» rồi «Toàn màn hình» bên phải | không bỏ gì trên dòng công cụ; thêm «Thêm căn» khi toàn màn hình | chủ kho 19/12 «Thống nhất hết về một nguyên tắc và nằm bên phải»; Cổng Phạm vi ký 19/12 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này lấy dòng công cụ của nó làm kiểu chung, vùng lưới giữ nguyên khuôn |

### Ứng viên ReUI

Dùng lại ba khối Lưới đã soi ở hàng BH-4 (`bang-hang-mot-dong-cong-cu`), vì hàng này đem đúng dòng công cụ ấy sang các bảng
khác. `data-grid-columns-4` cùng hình (lọc trái, cách xem phải). Không khối nào được cài: dòng công cụ dựng bằng thành phần
đã có trong kho, hàng này không thêm khối mới.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |
| màn | data-grid-filtering-2 | evidence/reui/data-grid-filtering-2.png | |
| màn | data-grid-base-6 | evidence/reui/data-grid-base-6.png | |

### Ma trận trạng thái

Hàng này chỉ đổi dòng công cụ: nút việc chính rời dòng công cụ về đầu màn, «Hiển thị» thành nút có chữ đứng trước «Toàn
màn hình». Vùng lưới giữ mọi trạng thái của màn mẫu (`_acceptance/bang-hang-ban-doc/`, `_acceptance/bang-hang-mot-dong-cong-cu/`).
Dưới đây là trạng thái của dòng công cụ và nút việc chính, đo bằng bài của hàng.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai, khung chờ cùng bố cục); dòng công cụ không đọc dữ liệu riêng nên đứng yên khi lưới còn chờ |
| Trống | đạt | tests/e2e/screens/screens.spec.ts (công thức trong); tests/luoi-mot-kieu.test.tsx (DataRegion vẽ thật bốn cách, cùng một thứ tự nút) |
| Không có dòng nào khớp | đạt | tests/e2e-db/luoi-mot-kieu.spec.ts (AC-2: gõ ô lọc không khớp dòng nào thì «Hiển thị» vẫn còn trên dòng) |
| Lỗi | không áp | Dòng công cụ không đọc gì riêng: lỗi là của vùng lưới (màn mẫu) |
| Một phần hỏng | không áp | Dòng công cụ không đọc dòng nào; số dòng ở chân lưới là của vùng lưới |
| Chữ dài | đạt | tests/e2e-db/luoi-mot-kieu.spec.ts (AC-1 ở 1024: chữ «Hiển thị» ẩn ở Bảng hàng để dòng không gãy, tên đọc được vẫn đủ — AC-7) |
| Không đủ quyền | đạt | tests/e2e-db/luoi-mot-kieu.spec.ts (AC-5: từng vai thấy đúng tập nút việc chính như trước hàng này) |
| Xung đột khi lưu | không áp | Không lưu gì: ẩn hiện cột và bề rộng cột nằm trên máy |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng |
| Mất mạng khi lưu | không áp | Không lưu gì |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | một dòng công cụ cho mọi bảng: lọc bên trái, nhóm cách xem rồi «Toàn màn hình» bên phải, nút việc chính ở đầu màn |
| DisplayMenu | trong-kho | | | | «Hiển thị» có chữ, ô «Nhóm theo Toà» rồi «Hiện cột» |
| TouchTarget | trong-kho | | | | vùng chạm 44 px quanh nhóm cách xem trên điện thoại |
| ButtonGroup | trong-kho | | | | góc nhìn và «Hiển thị» chung một viền |

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | danh sách → chi tiết, lưới `solution-crm-3`, hồ sơ người `solution-crm-4` | danh sách → hồ sơ cạnh bảng; lọc theo loại liên hệ ở cột trái | nút «Cột» riêng ở bên trái dòng công cụ, dấu cộng trên «Thêm liên hệ» | chủ kho 19/12 «Thống nhất hết về một nguyên tắc và nằm bên phải»; Cổng Phạm vi ký 19/12 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | họ Lưới ghi màn mẫu là inventory (`design/patterns/luoi.md`); hàng này đưa dòng công cụ về đúng kiểu của màn mẫu, không đổi bố cục khác |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/sau/contacts-360.png | evidence/sau/inventory-360.png | sàn thử của tests/e2e-db/luoi-mot-kieu.spec.ts (bài pictures): cùng sàn, cùng vai Đầu chủ, mỗi bảng có dòng mẫu |
| 414 | evidence/sau/contacts-414.png | evidence/sau/inventory-414.png | sàn thử của tests/e2e-db/luoi-mot-kieu.spec.ts (bài pictures): cùng sàn, cùng vai Đầu chủ, mỗi bảng có dòng mẫu |
| 1024 | evidence/sau/contacts-1024.png | evidence/sau/inventory-1024.png | sàn thử của tests/e2e-db/luoi-mot-kieu.spec.ts (bài pictures): cùng sàn, cùng vai Đầu chủ, mỗi bảng có dòng mẫu |
| 1440 | evidence/sau/contacts-1440.png | evidence/sau/inventory-1440.png | sàn thử của tests/e2e-db/luoi-mot-kieu.spec.ts (bài pictures): cùng sàn, cùng vai Đầu chủ, mỗi bảng có dòng mẫu |

### Mặt so

Hàng này chỉ đổi dòng công cụ và nút việc chính; các mặt khác giữ như các hàng trước đã so.

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, đầu màn có tiêu đề và nút việc chính bên phải, vùng lưới chiếm phần còn lại như Bảng hàng (contacts) |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: cột thứ hai lọc theo loại liên hệ, không có góc nhìn lưu như Bảng hàng |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440 và ảnh 1024: bên trái trống, bên phải «Hiển thị» có chữ rồi nút toàn màn hình, cùng chỗ như Bảng hàng; ô lọc dưới mỗi tiêu đề |
| Bảng | giống | ảnh 1440: cột số dòng, kẻ ô, đường kẻ trên lưới, chân đếm dòng như Bảng hàng |
| Mở chi tiết cạnh bảng | giống | ảnh 1440 (evidence/sau/contacts-1440-mo.png khi mở «Hiển thị»): hồ sơ mở cạnh bảng như Bảng hàng; dòng công cụ thu nút về biểu tượng, không nút nào bị ngăn che (AC-6) |
| Trạng thái tải, trống, lỗi | giống | ảnh 1024: tải, trống và lỗi là của vùng dùng chung; dòng công cụ không đổi theo trạng thái |
| Ghi và báo đã lưu | khác — có lý do | `src/components/candidate/data-region.tsx`: hàng này không đổi cách ghi; ẩn hiện cột và bề rộng cột nhớ trên máy, không có báo đã lưu |
| Phím tắt | giống | ảnh 1440: «Hiển thị» mở bằng Enter hay Space, mũi tên đi qua ô tích, Escape trả tiêu điểm về nút (tests/e2e-db/luoi-mot-kieu.spec.ts, AC-7) |
| Điện thoại | khác — có lý do | `design/patterns/luoi.md`: chỉ Bảng hàng đã khai thẻ trên điện thoại; Liên hệ giữ thân vùng là bảng, «Hiển thị» còn chữ ở ảnh 360 |
| Tốc độ mở màn | giống | ảnh 1024: dòng công cụ không đọc thêm gì từ máy chủ, màn mở bằng đúng lần đọc như trước |
| Chữ và nhãn | giống | ảnh 1440: «Hiển thị», «Hiện cột» và «Thêm liên hệ» lấy từ chữ dùng chung của lưới và `ontology/labels.yaml` |
| Quyền theo vai | giống | ảnh 1440: vai Đầu chủ thấy «Thêm liên hệ» ở đầu màn như trước hàng này (tests/e2e-db/luoi-mot-kieu.spec.ts, AC-5) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | dòng công cụ chung của bảng Liên hệ |
| DisplayMenu | trong-kho | | | | «Hiển thị» thay nút «Cột» cũ |
| TouchTarget | trong-kho | | | | vùng chạm 44 px trên điện thoại |
| RecordPanel | trong-kho | | | | hồ sơ liên hệ cạnh bảng |

## Màn sent

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md | thẻ `wishlist-4`; MVP đã đổi có chủ ý sang cùng Lưới với Bảng hàng | danh sách link trên Lưới chung, mở chi tiết cạnh bảng | nút «Cột» riêng ở bên trái dòng công cụ; cỡ lớn của «Gửi căn» | chủ kho 19/12 «Thống nhất hết về một nguyên tắc và nằm bên phải»; Cổng Phạm vi ký 19/12 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | họ Lưới ghi màn mẫu là inventory (`design/patterns/luoi.md`); hàng này đưa dòng công cụ về đúng kiểu của màn mẫu, không đổi bố cục khác |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/sau/sent-360.png | evidence/sau/inventory-360.png | sàn thử của tests/e2e-db/luoi-mot-kieu.spec.ts (bài pictures): cùng sàn, cùng vai Đầu chủ, mỗi bảng có dòng mẫu |
| 414 | evidence/sau/sent-414.png | evidence/sau/inventory-414.png | sàn thử của tests/e2e-db/luoi-mot-kieu.spec.ts (bài pictures): cùng sàn, cùng vai Đầu chủ, mỗi bảng có dòng mẫu |
| 1024 | evidence/sau/sent-1024.png | evidence/sau/inventory-1024.png | sàn thử của tests/e2e-db/luoi-mot-kieu.spec.ts (bài pictures): cùng sàn, cùng vai Đầu chủ, mỗi bảng có dòng mẫu |
| 1440 | evidence/sau/sent-1440.png | evidence/sau/inventory-1440.png | sàn thử của tests/e2e-db/luoi-mot-kieu.spec.ts (bài pictures): cùng sàn, cùng vai Đầu chủ, mỗi bảng có dòng mẫu |

### Mặt so

Hàng này chỉ đổi dòng công cụ và nút việc chính; các mặt khác giữ như các hàng trước đã so.

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, đầu màn có tiêu đề và nút việc chính bên phải, vùng lưới chiếm phần còn lại như Bảng hàng (sent) |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/sharing/ui/sent-grid.tsx`: danh sách link không có cột thứ hai và không có góc nhìn lưu |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440 và ảnh 1024: bên trái trống, bên phải «Hiển thị» có chữ rồi nút toàn màn hình, cùng chỗ như Bảng hàng; ô lọc dưới mỗi tiêu đề |
| Bảng | giống | ảnh 1440: cột số dòng, kẻ ô, đường kẻ trên lưới, chân đếm dòng như Bảng hàng |
| Mở chi tiết cạnh bảng | khác — có lý do | `_acceptance/luoi-mot-kieu-dong-cong-cu/contract.md` (AC-6): ngăn hồ sơ nổi che đầu màn như trước hàng này, nên «Gửi căn» ở đầu màn khuất sau ngăn; các nút của dòng công cụ đều thấy và bấm được (_acceptance/luoi-mot-kieu-dong-cong-cu/evidence/sau/sent-1440-ho-so.png) |
| Trạng thái tải, trống, lỗi | giống | ảnh 1024: tải, trống và lỗi là của vùng dùng chung; dòng công cụ không đổi theo trạng thái |
| Ghi và báo đã lưu | khác — có lý do | `src/components/candidate/data-region.tsx`: hàng này không đổi cách ghi; ẩn hiện cột và bề rộng cột nhớ trên máy, không có báo đã lưu |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím; «Hiển thị» đi bằng bàn phím như Bảng hàng (tests/e2e-db/luoi-mot-kieu.spec.ts, AC-7) |
| Điện thoại | khác — có lý do | `design/patterns/luoi.md`: chỉ Bảng hàng đã khai thẻ trên điện thoại; Đã gửi giữ thân vùng là bảng, «Hiển thị» còn chữ ở ảnh 360 |
| Tốc độ mở màn | giống | ảnh 1024: dòng công cụ không đọc thêm gì từ máy chủ, màn mở bằng đúng lần đọc như trước |
| Chữ và nhãn | giống | ảnh 1440: «Gửi căn» không còn cỡ lớn, cùng cỡ với nút việc chính của các màn khác; chữ từ `ontology/labels.yaml` |
| Quyền theo vai | giống | ảnh 1440: vai được gửi thấy «Gửi căn» ở đầu màn, vai không được gửi không thấy (tests/e2e-db/luoi-mot-kieu.spec.ts, AC-5 và AC-6) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | dòng công cụ chung của bảng Đã gửi |
| DisplayMenu | trong-kho | | | | «Hiển thị» thay nút «Cột» cũ |
| TouchTarget | trong-kho | | | | vùng chạm 44 px trên điện thoại |
| RecordPanel | trong-kho | | | | hồ sơ link cạnh bảng |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | mỗi mục một khung, khối settings-3 | mỗi phần của Cài đặt là một vùng Lưới, như các hàng trước đã chọn | nút «Cột» riêng ở bên trái dòng công cụ của cả năm phần | chủ kho 19/12 «Thống nhất hết về một nguyên tắc và nằm bên phải»; Cổng Phạm vi ký 19/12 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | họ Lưới ghi màn mẫu là inventory (`design/patterns/luoi.md`); hàng này đưa dòng công cụ về đúng kiểu của màn mẫu, không đổi bố cục khác |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/sau/labels-360.png | evidence/sau/inventory-360.png | sàn thử của tests/e2e-db/luoi-mot-kieu.spec.ts (bài pictures): cùng sàn, cùng vai Đầu chủ, mỗi bảng có dòng mẫu |
| 414 | evidence/sau/labels-414.png | evidence/sau/inventory-414.png | sàn thử của tests/e2e-db/luoi-mot-kieu.spec.ts (bài pictures): cùng sàn, cùng vai Đầu chủ, mỗi bảng có dòng mẫu |
| 1024 | evidence/sau/labels-1024.png | evidence/sau/inventory-1024.png | sàn thử của tests/e2e-db/luoi-mot-kieu.spec.ts (bài pictures): cùng sàn, cùng vai Đầu chủ, mỗi bảng có dòng mẫu |
| 1440 | evidence/sau/labels-1440.png | evidence/sau/inventory-1440.png | sàn thử của tests/e2e-db/luoi-mot-kieu.spec.ts (bài pictures): cùng sàn, cùng vai Đầu chủ, mỗi bảng có dòng mẫu |

### Mặt so

Hàng này chỉ đổi dòng công cụ và nút việc chính; các mặt khác giữ như các hàng trước đã so.

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, đầu màn có tiêu đề và nút việc chính bên phải, vùng lưới chiếm phần còn lại như Bảng hàng (labels) |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: mỗi phần của Cài đặt là một lưới riêng, cột thứ hai liệt các phần, không có góc nhìn lưu |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440 và ảnh 1024: bên trái trống, bên phải «Hiển thị» có chữ rồi nút toàn màn hình, cùng chỗ như Bảng hàng; ô lọc dưới mỗi tiêu đề |
| Bảng | giống | ảnh 1440: cột số dòng, kẻ ô, đường kẻ trên lưới, chân đếm dòng như Bảng hàng |
| Mở chi tiết cạnh bảng | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: phần Cài đặt không có hồ sơ cạnh bảng; việc trên dòng mở hộp thoại của phần |
| Trạng thái tải, trống, lỗi | giống | ảnh 1024: tải, trống và lỗi là của vùng dùng chung; dòng công cụ không đổi theo trạng thái |
| Ghi và báo đã lưu | khác — có lý do | `src/components/candidate/data-region.tsx`: hàng này không đổi cách ghi; ẩn hiện cột và bề rộng cột nhớ trên máy, không có báo đã lưu |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím; «Hiển thị» đi bằng bàn phím như Bảng hàng (tests/e2e-db/luoi-mot-kieu.spec.ts, AC-7 trên cả năm phần) |
| Điện thoại | khác — có lý do | `design/patterns/luoi.md`: chỉ Bảng hàng đã khai thẻ trên điện thoại; các phần Cài đặt giữ thân vùng là bảng, «Hiển thị» còn chữ ở ảnh 360 |
| Tốc độ mở màn | giống | ảnh 1024: dòng công cụ không đọc thêm gì từ máy chủ, màn mở bằng đúng lần đọc như trước |
| Chữ và nhãn | giống | ảnh 1440: tiêu đề cột và nút từ `ontology/labels.yaml`; «Hiển thị» cùng chữ như Bảng hàng |
| Quyền theo vai | giống | ảnh 1440: vai quản trị sàn thấy nút việc chính của từng phần ở đầu màn, giữ khi toàn màn hình (tests/e2e-db/luoi-mot-kieu.spec.ts, AC-6) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | dòng công cụ chung của năm phần Cài đặt |
| DisplayMenu | trong-kho | | | | «Hiển thị» thay nút «Cột» cũ |
| TouchTarget | trong-kho | | | | vùng chạm 44 px trên điện thoại |
