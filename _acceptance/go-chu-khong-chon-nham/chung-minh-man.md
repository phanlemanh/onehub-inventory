# Chứng minh màn — go-chu-khong-chon-nham

Hàng này không đổi hình nào: cùng khung, cùng danh sách, cùng chữ. Chỉ đổi phím nào chọn một dòng của danh sách mở trong ô, và của ngăn đổi trạng thái ở điện thoại.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/sua-tren-o-va-dan-excel.md | sửa ngay trên ô, chọn trạng thái trong danh sách ở ô | chọn là ghi ngay, có «Hoàn tác» | không bỏ gì | lỗi nằm ở phím, không ở cách chọn |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này không đổi lưới |

### Ứng viên ReUI

Không chọn lại khối của màn: ứng viên và lựa chọn là của hàng 4.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |

### Ma trận trạng thái

Ma trận của cả màn là của hồ sơ hàng 4. Bảng này nói về danh sách mở trong một ô, và ngăn đổi trạng thái ở điện thoại.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | không áp | danh sách có sẵn trong mã hay trong dòng đang mở, không đọc gì thêm |
| Trống | không áp | một ô không có dòng nào để chọn thì khoá, không mở danh sách |
| Không có dòng nào khớp | không áp | danh sách không lọc theo chữ gõ; gõ chữ thì mọi dòng còn nguyên |
| Lỗi | đạt | src/modules/listings/ui/listing-cell-edit.test.tsx (lượt ghi hỏng thì ô trả lại giá trị và nói vì sao); hàng này không đổi lối ghi |
| Một phần hỏng | không áp | mỗi lần chọn chỉ ghi một ô |
| Chữ dài | đạt | tests/e2e/go-chu-khong-chon-nham.spec.ts (cụm nhiều chữ: ô, trang và bảng đứng yên ở 1024 và 1440, ngăn điện thoại ở 360) |
| Không đủ quyền | đạt | tests/e2e/sua-tren-o.spec.ts (vai không sửa được thì ô không mở danh sách) |
| Xung đột khi lưu | đạt | tests/e2e-db/bang-hang-that.spec.ts (hai phiên sửa một căn: phiên sau thấy xung đột ngay ở ô) |
| Phiên hết hạn | không áp | của khung (App Shell), không của danh sách |
| Mất mạng khi lưu | đạt | src/modules/listings/ui/listing-cell-edit.test.tsx (ghi không tới thì trả lại giá trị cũ) |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | |
| Button | trong-kho | | | | |
| Badge | trong-kho | | | | |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | mỗi mục một khung | mỗi phần là một vùng Lưới, sửa trong ô như Bảng hàng | không bỏ gì | hàng này không đổi khung |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | mỗi phần của Tuỳ chỉnh là một vùng Lưới, sửa trong ô theo đúng luật của Bảng hàng (hồ sơ `chuan-hoa-he-design-2`) |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-columns-5 | evidence/reui/data-grid-columns-5.png | |
| màn | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |

Không chọn khối nào, như hồ sơ `lop-rieng-cua-san`: vùng dựng bằng khối `DataRegion` trong kho.

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/mau/cach-viet-khac-360.png | evidence/mau/inventory-360.png | sàn thử «[Sàn thử chuẩn hoá lát 2]» của tests/e2e-db/chuan-hoa-san.ts, 60 lần chào mẫu và một cách viết khác: màn này vai Quản trị sàn, màn mẫu vai Đầu chủ (Quản trị sàn không sửa được ô trạng thái) |
| 414 | evidence/mau/cach-viet-khac-414.png | evidence/mau/inventory-414.png | sàn thử «[Sàn thử chuẩn hoá lát 2]» của tests/e2e-db/chuan-hoa-san.ts, 60 lần chào mẫu và một cách viết khác: màn này vai Quản trị sàn, màn mẫu vai Đầu chủ (Quản trị sàn không sửa được ô trạng thái) |
| 1024 | evidence/mau/cach-viet-khac-1024.png | evidence/mau/inventory-1024.png | sàn thử «[Sàn thử chuẩn hoá lát 2]» của tests/e2e-db/chuan-hoa-san.ts, 60 lần chào mẫu và một cách viết khác: màn này vai Quản trị sàn, màn mẫu vai Đầu chủ (Quản trị sàn không sửa được ô trạng thái) |
| 1440 | evidence/mau/cach-viet-khac-1440.png | evidence/mau/inventory-1440.png | sàn thử «[Sàn thử chuẩn hoá lát 2]» của tests/e2e-db/chuan-hoa-san.ts, 60 lần chào mẫu và một cách viết khác: màn này vai Quản trị sàn, màn mẫu vai Đầu chủ (Quản trị sàn không sửa được ô trạng thái) |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai liệt các phần, đầu màn có nút ở bên phải, khung vùng có tên, thanh công cụ, lưới, chân bảng ở cùng chỗ như Bảng hàng |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: mỗi phần một lưới riêng chọn ở cột thứ hai, không có góc nhìn đã lưu vì mỗi phần chỉ vài chục dòng (hồ sơ `lop-rieng-cua-san`) |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: «Hiển thị» và nút toàn màn hình ở bên phải; ô lọc dưới tiêu đề và mũi tên sắp xếp ở mọi đầu cột như Bảng hàng |
| Bảng | giống | ảnh 1440: cột số dòng, kẻ dọc giữa cột; danh sách mở ngay tại ô, cùng viền, dòng đầu có tiêu điểm. Dòng ở màn này cao hơn vì cùng một luật mật độ: ba cột vừa bề ngang thì dùng dòng thường, Bảng hàng nhiều cột hơn bề ngang thì dùng dòng gọn |
| Mở chi tiết cạnh bảng | khác — có lý do | `src/modules/company-config/ui/layer-screen.tsx`: mỗi dòng chỉ hai, ba ô nên không mở ngăn chi tiết; ô chữ sửa ngay trong ô |
| Trạng thái tải, trống, lỗi | giống | ảnh 1440: cùng khung vùng của Bảng hàng; câu trống và lỗi riêng từng phần ở `src/modules/company-config/ui/copy.ts`, không đổi ở hàng này |
| Ghi và báo đã lưu | khác — có lý do | `src/modules/company-config/ui/layer-cell-edit.tsx`: ô chữ sửa trong ô như Bảng hàng; «cách viết khác» chọn trong danh sách ở ô, ghi ngay, báo «Đã lưu» và không có «Hoàn tác» như trước hàng này |
| Phím tắt | giống | ảnh 1440: danh sách ở ô dùng cùng một hàm phím với Bảng hàng (`useChoiceKeys`), như bảng phím ở bản thiết kế; `tests/go-chu-khong-chon-nham.test.tsx` chạy cùng một bộ ca cho danh sách của cả hai màn |
| Điện thoại | giống | ảnh 360: các phần trong ngăn trượt của App Shell, lưới cuộn ngang trong vùng, trang không cuộn ngang; Bảng hàng ở 360 là thẻ vì đã khai thẻ, màn này chưa khai nên giữ bảng (`design/patterns/luoi.md`) |
| Tốc độ mở màn | giống | ảnh 1024: một lần đọc cho cả các phần, vài dòng mỗi phần |
| Chữ và nhãn | giống | ảnh 1440: tên màn, tên phần, nút đầu vùng lấy từ `ontology/labels.yaml`; chữ gợi ý bút chì là `GRID_COPY.editHint` chung với Bảng hàng |
| Quyền theo vai | giống | ảnh 1440: ô mở sửa theo quyền như Bảng hàng; hàng này không đổi quyền, `tests/e2e-db/chuan-hoa-tuy-chinh.spec.ts` giữ phần vai |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | |
| Button | trong-kho | | | | |
