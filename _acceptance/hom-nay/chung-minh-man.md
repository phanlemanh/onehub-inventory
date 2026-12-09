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
| home | màn mẫu mới | Chủ kho giữ họ trang thứ sáu «Trang chủ» ở Cổng Phạm vi (Hỏi-6, d4cabbed); Hôm nay là màn mẫu của họ. Lúc trình: đề xuất họ trang thứ sáu «Trang chủ» (khoá `home`, nhóm khuôn `design/patterns/trang-chu.md`), dựng từ khuôn `FramedList` của kho: Hôm nay là danh sách việc của một người, mỗi dòng có lý do và một việc mở ngăn kết quả, trên đó là một dòng kết quả; họ khai sẵn khe dải kết quả và nhiều khung việc cho các hàng sau — khác họ Danh sách khung (`list-frame`), nơi người quản trị chỉnh ngay trên dòng. Lập họ mới đổi luật C-7 của `design/ia.md` từ năm họ thành sáu. Họ là của chủ kho chọn ở Cổng Phạm vi (Hỏi-6); lối khác là xếp Hôm nay vào `list-frame` và đi lối theo mẫu |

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

### Ma trận trạng thái

Màn mẫu của họ «Trang chủ» (`design/patterns/trang-chu.md` ghi `Màn: today`). Bản mẫu mở bốn trạng thái bằng `?state=`
như Bảng hàng (`src/app/(app)/today/source.ts`, chỉ khi không có cơ sở dữ liệu và ngoài production).

| Trạng thái             | Kết quả  | Căn cứ                                                                                                  |
| ---------------------- | -------- | ------------------------------------------------------------------------------------------------------- |
| Chờ tải                | đạt      | tests/e2e/hom-nay.spec.ts (trang-thai-4-o: khung chờ cùng chỗ với khung việc); tests/hom-nay-man.test.tsx |
| Trống                  | đạt      | tests/e2e/hom-nay.spec.ts (trang-thai-4-o); tests/hom-nay-man.test.tsx (trong-khong-con-viec)           |
| Không có dòng nào khớp | không áp | Hôm nay không có ô tìm hay bộ lọc: danh sách là kết quả của một luật, không lọc được                    |
| Lỗi                    | đạt      | tests/e2e/hom-nay.spec.ts (trang-thai-4-o); tests/hom-nay-man.test.tsx (loi-thu-lai)                    |
| Một phần hỏng          | không áp | Một vùng, một lần đọc: đọc hỏng là cả danh sách hỏng, đã ở dòng Lỗi                                     |
| Chữ dài                | đạt      | tests/hom-nay-man.test.tsx (chu-dai-doc-du)                                                             |
| Không đủ quyền         | đạt      | tests/e2e/hom-nay.spec.ts (khong-dau-chu-man-3-o); tests/hom-nay-man.test.tsx (khong-dau-chu-khong-lo-can) |
| Xung đột khi lưu       | đạt      | tests/hom-nay-ngan.test.tsx (luu-bi-tu-choi-giu-ngan, ô conflict)                                       |
| Phiên hết hạn          | không áp | Của khung (App Shell): trang không có phiên chuyển sang đăng nhập rồi quay về `/`                        |
| Mất mạng khi lưu       | đạt      | tests/hom-nay-ngan.test.tsx (luu-bi-tu-choi-giu-ngan, ô offline)                                        |
| Link hết hạn           | không áp | Chỉ có ở trang khách                                                                                    |

### Khối

| Khối          | Bậc       | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách                                                          |
| ------------- | --------- | ------ | ----------------- | ----------------- | ------------------------------------------------------------- |
| FramedList    | trong-kho |        |                   |                   | khung «Gọi chỉnh giá» và khung chờ năm dòng                   |
| Badge         | trong-kho |        |                   |                   | lý do của dòng, biến thể `-light`                             |
| Empty         | trong-kho |        |                   |                   | «Hôm nay không còn việc» và «Hôm nay dành cho Đầu chủ»        |
| Skeleton      | trong-kho |        |                   |                   | khung chờ                                                     |
| Sheet         | trong-kho |        |                   |                   | ngăn kết quả cuộc gọi (`CallResultPanel` của module listings) |
| Button        | trong-kho |        |                   |                   | «Ghi cuộc gọi» và bốn lối của ngăn                            |

PageState là thành phần có trước hàng 1q (`tools/proof_gate/thanh-phan-co-truoc.yaml`), chưa thuộc kho theo quyết định 0023; hàng 14 dùng nguyên trạng cho lối lỗi đọc với «Thử lại», không sửa nó.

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

Đo trên khe «Ghi cuộc gọi» ở đáy hồ sơ và ngăn kết quả; các trạng thái của lưới là của hàng 10, không đổi.

| Trạng thái             | Kết quả  | Căn cứ                                                                       |
| ---------------------- | -------- | ---------------------------------------------------------------------------- |
| Chờ tải                | không áp | Khe vẽ cùng hồ sơ đã tải; không có lần đọc riêng                             |
| Trống                  | đạt      | tests/hom-nay-khe-day.test.tsx (khe-day-48-o: khe trống với 47 ô còn lại)    |
| Không có dòng nào khớp | không áp | Khe không có danh sách                                                       |
| Lỗi                    | đạt      | tests/hom-nay-ngan.test.tsx (luu-bi-tu-choi-giu-ngan, ô refused)             |
| Một phần hỏng          | không áp | Khe là một nút                                                               |
| Chữ dài                | không áp | Chữ của nút cố định; tên căn ở đầu ngăn, cắt một dòng như tiêu đề hồ sơ      |
| Không đủ quyền         | đạt      | tests/hom-nay-khe-day.test.tsx (khe-day-48-o: vai không có updateListing)    |
| Xung đột khi lưu       | đạt      | tests/hom-nay-ngan.test.tsx (luu-bi-tu-choi-giu-ngan, ô conflict)            |
| Phiên hết hạn          | không áp | Của khung (App Shell)                                                        |
| Mất mạng khi lưu       | đạt      | tests/hom-nay-ngan.test.tsx (luu-bi-tu-choi-giu-ngan, ô offline)             |
| Link hết hạn           | không áp | Chỉ có ở trang khách                                                         |

### Khối

| Khối   | Bậc       | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách                                         |
| ------ | --------- | ------ | ----------------- | ----------------- | -------------------------------------------- |
| Button | trong-kho |        |                   |                   | «Ghi cuộc gọi» ở khe `record-footer`         |
| Sheet  | trong-kho |        |                   |                   | ngăn kết quả cuộc gọi, cùng ngăn của Hôm nay |
