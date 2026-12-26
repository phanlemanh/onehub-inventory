# Chứng minh màn — phi-va-truong-rieng-khong-de-len-nhau

Hàng này thêm một câu báo và hai nút «Dùng bản mới», «Giữ bản của tôi» vào phần Thuế phí và chỗ sửa Trường riêng của màn Tuỳ
chỉnh sàn; không thêm màn. Bản phác trên màn thật mà chủ kho duyệt ngày 2026-12-25 ở `evidence/phac/` (360 và 1440, sáng và
tối). Ảnh câu báo trên mã sẽ chấm: `evidence/phi-*.png`, `evidence/truong-*.png`, chụp bằng `rang/chay.sh anh`. Một chỗ khác bản phác:
câu báo của hộp «Sửa» đứng ở đầu hộp, không ở chân; vì sao ghi ở sổ, dòng 12.

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | phần cài đặt sàn đã dùng cho hàng 19b | trọn màn như hôm nay | không bỏ gì | Hàng này chữa việc hai lần lưu đè nhau, không đổi cách bày màn |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn đứng trong họ Lưới, màn mẫu là inventory (`design/patterns/luoi.md`); hai nút lấy đúng chữ và thứ tự của màn khách (`lien-he-tren-luoi`, đã ký) |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/company-layer-360.png | evidence/inventory-360.png | sàn mẫu «cm360» của tests/e2e-db/lich-su-muc-thue-phi.spec.ts (anh-chung-minh), chạy trên mã của hàng này: ba mức, 60 lần chào mẫu |
| 414 | evidence/company-layer-414.png | evidence/inventory-414.png | sàn mẫu «cm414» của tests/e2e-db/lich-su-muc-thue-phi.spec.ts (anh-chung-minh), chạy trên mã của hàng này: ba mức, 60 lần chào mẫu |
| 1024 | evidence/company-layer-1024.png | evidence/inventory-1024.png | sàn mẫu «cm1024» của tests/e2e-db/lich-su-muc-thue-phi.spec.ts (anh-chung-minh), chạy trên mã của hàng này: ba mức, 60 lần chào mẫu |
| 1440 | evidence/company-layer-1440.png | evidence/inventory-1440.png | sàn mẫu «cm1440» của tests/e2e-db/lich-su-muc-thue-phi.spec.ts (anh-chung-minh), chạy trên mã của hàng này: ba mức, 60 lần chào mẫu |

Bốn cặp ảnh chụp ở `b16403952`; sau đó chỉ câu báo đổi (tự cuộn vào tầm nhìn), và câu báo không có trong bốn cặp này. Tám ảnh
câu báo chụp lại sau lần đổi ấy, ở `776864928`.

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai liệt các phần; câu báo đứng trong khung Thuế phí, trên nút «Lưu» |
| Cột chính và góc nhìn | khác — có lý do | `design/patterns/danh-sach-khung.md`: phần Thuế phí là danh sách khung vài dòng, không phải lưới; hàng này không đổi |
| Thanh công cụ, lọc, tìm, sắp xếp | khác — có lý do | `design/patterns/danh-sach-khung.md`: danh sách khung không có thanh công cụ; hàng này không đổi |
| Bảng | khác — có lý do | `src/components/candidate/framed-list.tsx`: mỗi khoản một dòng của khung chung; bảng Trường riêng giữ nguyên lưới của họ |
| Mở chi tiết cạnh bảng | khác — có lý do | `src/modules/company-config/ui/layer-dialogs.tsx`: Trường riêng sửa trong hộp «Sửa» như trước, câu báo nằm trong hộp ấy |
| Trạng thái tải, trống, lỗi | giống | ảnh 1440: tải, trống và lỗi giữ như trước (src/modules/company-config/ui/fee-part.test.tsx) |
| Ghi và báo đã lưu | khác — có lý do | `src/modules/company-config/ui/conflict-note.tsx`: người khác vừa sửa thì không ghi, hiện câu báo và hai nút của màn khách; lưu được thì báo như trước |
| Phím tắt | giống | ảnh 1440: không thêm phím; hai nút đi bằng Tab, bấm xong con trỏ về «Lưu» |
| Điện thoại | giống | ảnh 360: trang không cuộn ngang; câu báo tự cuộn lên trên thanh dưới (tests/e2e-db/phi-truong-khong-de.spec.ts, many fees) |
| Tốc độ mở màn | giống | ảnh 1024: vẫn một lần đọc khi mở màn |
| Chữ và nhãn | giống | ảnh 1440: hai nút đúng chữ màn khách, «Dùng bản mới» và «Giữ bản của tôi» (src/modules/company-config/ui/copy.ts) |
| Quyền theo vai | giống | ảnh 1440: vẫn chỉ Quản trị sàn sửa được; `tests/db/bang-quyen-api.db.test.ts` |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| FramedList | trong-kho | | | | |
| FormDialog | trong-kho | | | | |
| Button | trong-kho | | | | |
| Input | trong-kho | | | | |
| Textarea | trong-kho | | | | |
