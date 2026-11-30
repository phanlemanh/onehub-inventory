# Chứng minh màn — lich-su-muc-thue-phi

Hàng 19b thêm khung chỉ đọc «Các mức đã áp» dưới khung các khoản ở phần Thuế phí của màn «Tuỳ chỉnh của sàn», dựng bằng
khối chung `FramedList` của họ danh sách khung (hàng 9c), và một dòng «Về tay … · theo mức từ <ngày>» ở phần 3 của hồ sơ
căn trên Bảng hàng, ngay dưới phần tóm tắt giá, không có nút (khuôn hồ sơ căn chủ kho duyệt 29/11). Không thêm màn. Ảnh
bản mẫu ở `cong/`, trang cổng `cong-pham-vi.html`; các mục của bản dựng (Khối, Vùng, Ma trận trạng thái, ảnh) điền trước
lượt chấm.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | mỗi giá bao phí mang kèm định nghĩa bao phí của sàn lúc tính; đổi tỉ lệ chỉ áp cho lần tính mới (bảng `listing_price_fee_basis`, migration 050) | Về tay của giá đã đặt không đổi khi đổi mức; giá đặt sau tính theo mức mới | chép mức vào từng giá | Inventory giữ các mức có thời hạn ở company-config và lúc đặt giá trên tin, để hai mô-đun nói chuyện qua cửa công khai (Hỏi-2 đã ký: giữ mức, không giữ con số) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này thêm một dòng phụ trong hồ sơ căn, không đổi khuôn của lưới |

### Ứng viên ReUI

Không chọn khối nào: dòng Về tay là một dòng chữ trong khe phần 3 của khuôn hồ sơ căn, cột Về tay giữ cột có kiểu của lưới
trong kho (`DataRegion`), như hàng 19.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-columns-5 | evidence/reui/data-grid-columns-5.png | |
| màn | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |

### Ma trận trạng thái

Bảng hàng vẫn là màn mẫu của họ Lưới; hàng 19b chỉ đổi số trong cột Về tay và thêm một dòng chữ ở phần 3 của hồ sơ căn.
Các trạng thái của vùng giữ bài của các hàng trước; dòng mới có ba trạng thái của riêng nó.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | không đổi từ hàng 10: tests/e2e/screens/screens.spec.ts (cho-tai) |
| Trống | đạt | không đổi từ hàng 10: tests/e2e/screens/screens.spec.ts (trong); dòng Về tay không để lại dấu khi tin không có giá: src/modules/listings/ui/net-to-seller-line.test.tsx |
| Không có dòng nào khớp | đạt | không đổi từ hàng 10: tests/e2e/screens/screens.spec.ts (khong-khop) |
| Lỗi | đạt | không đọc được mức thì cột và dòng Về tay để trống, không lấy số của sàn khác: tests/lich-su-muc-thue-phi-cot.test.ts |
| Một phần hỏng | đạt | không đổi từ hàng 10: tests/e2e/screens/screens.spec.ts (mot-phan-hong) |
| Chữ dài | đạt | dòng Về tay xuống hàng ở 360, không cắt chữ: tests/e2e-db/lich-su-muc-thue-phi.spec.ts (dong-ve-tay-tren-db) |
| Không đủ quyền | đạt | sàn khác không đọc được mức và lúc đặt giá: tests/db/lich-su-muc-thue-phi.db.test.ts (vai-16-o); ca cách ly muc-thue-phi của bộ kiểm cách ly |
| Xung đột khi lưu | đạt | không đổi từ hàng 4: src/modules/listings/save-door.test.ts (cong-luu: conflict) |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng; dòng Về tay chỉ đọc |
| Mất mạng khi lưu | không áp | Dòng Về tay chỉ đọc, không lưu gì |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

Dòng Về tay là chữ trong khe phần 3 của khuôn hồ sơ căn (VP10 lát 2), dấu «mức cũ» là huy hiệu của kho.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | |
| RecordPanel | trong-kho | | | | |
| Badge | trong-kho | | | | |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | định nghĩa bao phí của sàn chụp vào từng giá lúc tính, không có danh sách mức cũ | mức cũ được giữ, không sửa, không xoá | chụp định nghĩa vào từng giá | câu giao của hàng đòi mức cũ được giữ cùng khoảng thời gian nó áp; khung «Các mức đã áp» cho Quản trị sàn và ba vai đọc thấy danh sách ấy |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn đứng trong họ Lưới, màn mẫu là inventory (`design/patterns/luoi.md`); khung mới dựng bằng `FramedList` của họ danh sách khung, cùng dáng khung các khoản ngay trên (bản đồ khuôn, `design/patterns/danh-sach-khung.md`) |

### Ứng viên ReUI

Ở Cổng Phạm vi máy chọn danh sách khung (khối trong kho), chủ kho giữ khi ký 29/11; lối kia là dòng thời gian ReUI. Không
chọn ứng viên ReUI nào.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | c-timeline-6 | evidence/reui/c-timeline-6.png | |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/company-layer-360.png | evidence/inventory-360.png | sàn mẫu «cm360» của tests/e2e-db/lich-su-muc-thue-phi.spec.ts (anh-chung-minh): ba mức, 60 lần chào mẫu |
| 414 | evidence/company-layer-414.png | evidence/inventory-414.png | sàn mẫu «cm414» của tests/e2e-db/lich-su-muc-thue-phi.spec.ts (anh-chung-minh): ba mức, 60 lần chào mẫu |
| 1024 | evidence/company-layer-1024.png | evidence/inventory-1024.png | sàn mẫu «cm1024» của tests/e2e-db/lich-su-muc-thue-phi.spec.ts (anh-chung-minh): ba mức, 60 lần chào mẫu |
| 1440 | evidence/company-layer-1440.png | evidence/inventory-1440.png | sàn mẫu «cm1440» của tests/e2e-db/lich-su-muc-thue-phi.spec.ts (anh-chung-minh): ba mức, 60 lần chào mẫu |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai liệt các phần, khung «Các mức đã áp» cùng dáng khung các khoản ngay trên |
| Cột chính và góc nhìn | khác — có lý do | `design/patterns/danh-sach-khung.md`: khung các mức là danh sách khung vài dòng, không phải lưới, nên không có cột và góc nhìn |
| Thanh công cụ, lọc, tìm, sắp xếp | khác — có lý do | `design/patterns/danh-sach-khung.md`: danh sách khung không có thanh công cụ; mười mức đầu rồi «Xem thêm» |
| Bảng | khác — có lý do | `src/components/candidate/framed-list.tsx`: mỗi mức một dòng của khung chung, đường kẻ giữa dòng như khung các khoản |
| Mở chi tiết cạnh bảng | khác — có lý do | `src/modules/company-config/ui/fee-versions-part.tsx`: mọi thứ của một mức đã ở trên dòng (khoảng ngày, người đổi, các khoản), không có ngăn chi tiết |
| Trạng thái tải, trống, lỗi | giống | ảnh 1440: tải và lỗi dùng chung của phần Thuế phí; sàn chưa đổi mức có một dòng «Sàn chưa đổi mức lần nào» (src/modules/company-config/ui/fee-versions-part.test.tsx) |
| Ghi và báo đã lưu | khác — có lý do | `wiki/decisions/0058-lich-su-muc-thue-phi.md`: khung chỉ đọc; mức mới thêm qua nút Lưu của khung các khoản |
| Phím tắt | khác — có lý do | `design/patterns/danh-sach-khung.md`: không có bảng nên không có phím của lưới; «Xem thêm» đi bằng Tab |
| Điện thoại | giống | ảnh 360: mỗi mức xếp khoảng ngày, các khoản và «Đang áp» chồng dọc, trang không cuộn ngang |
| Tốc độ mở màn | giống | ảnh 1024: các mức đến cùng một lần đọc `/api/v1/company/fee-schedule` |
| Chữ và nhãn | giống | ảnh 1440: tên khoản lấy từ `ontology/labels.yaml`; câu ở `src/modules/company-config/ui/fee-copy.ts` |
| Quyền theo vai | giống | ảnh 1440: khung chỉ đọc cho cả bốn vai; `tests/e2e-db/lich-su-muc-thue-phi.spec.ts` (cac-muc-tren-man) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| FramedList | trong-kho | | | | |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
