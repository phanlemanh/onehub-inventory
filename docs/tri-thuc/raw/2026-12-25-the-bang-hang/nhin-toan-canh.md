# Nhìn toàn cảnh: đầu bảng và dáng của mọi màn có danh sách

Phiên thảo luận viết ngày 25/12/2026 theo lời chủ kho lúc 10:14 (`loi-chu-kho.md`). Đây là phân tích và đề xuất của phiên,
chủ kho **chốt hướng lúc 11:24
cùng ngày**: bốn màn giữ bảng, năm màn Cài đặt chuyển sang danh sách. Phạm vi từng hàng và mốc của phần ngoài thẻ loại nhà thì chưa. Đo trên mã của `98c51066e`, dữ liệu mẫu, khổ 1440 × 900 và 360 × 780.
Số đo: `do.json`. Ảnh hôm nay: `anh/dien-thoai-hom-nay.jpg`, `anh/may-tinh-hom-nay.jpg`. Bản bấm thử và đủ 24 ảnh gốc nằm ở ghi chú
của phiên (`bhh2-thao-luan/ban-bam/`, `bhh2-thao-luan/toan-canh/`), không nằm trong kho.

## Tên gọi

Vùng tìm, lọc, chỉnh cột nằm sát trên bảng gọi là **thanh công cụ của bảng** (tiếng Anh: toolbar). Trong kho: «dòng công cụ của
bảng» (`design/behaviors.md`), mã `region-toolbar`. Ảnh chủ kho gửi là khối ReUI `data-grid-advanced-3`, có năm phần:

1. Đầu khung: tên, dòng đếm, việc chính.
2. Hàng thẻ (tabs), bên phải là nhóm lọc nhanh theo tình trạng.
3. Thanh công cụ: ô tìm, Filters, Columns, Settings.
4. Hàng ô lọc dưới tên cột (column filter row).
5. Chân khung: số dòng, chia trang.

Trên Bảng hàng: phần 2 là thẻ loại nhà (chưa có) và nút «Trạng thái»; ô tìm là ô ⌘K ở thanh trên; phần 4 đã có; Columns và
Settings là «Hiển thị».

## Số đo hôm nay

Chín màn dùng chung khuôn bảng (`DataRegion`).

| Màn | Cột, kể cả # và Việc | Bên trái dòng công cụ, 1440 | Bảng rộng / khung rộng, 360 | Khuất trên điện thoại |
|---|---|---|---|---|
| Bảng hàng | 19 | «Trạng thái» | danh sách thẻ, 6 thẻ thấy trọn | — |
| Liên hệ | 9 | trống 1147 trên 1270 px (90 %) | 1175 / 326 px | số, căn, người phụ trách |
| Đã gửi | 7 | trống 90 % | 863 / 326 px | lượt mở, quan tâm |
| Nhãn riêng | 4 | trống 90 % | 458 / 326 px | một phần chữ của sàn |
| Trường riêng | 5 | trống 90 % | 550 / 326 px | lựa chọn |
| Từ điển giá trị | 5 | trống 90 % | 533 / 326 px | giá trị chuẩn |
| Căn chờ khớp | 5 | trống 90 % | 521 / 326 px | tình trạng |
| Mẫu nhập | 4 | trống 90 % | vừa khung | — |
| Dự án chờ khớp | 5 | trống 90 % | danh sách thẻ | — |

Khối ReUI trong ảnh, mở ở 375 × 812: dòng dữ liệu đầu tiên bắt đầu ở 413 px, tức nửa màn hình; bảng rộng 1087 px trong khung
341 px. Bảng hàng của kho trên điện thoại: thẻ đầu ở 205 px trên 780 px.

## Vì sao ra thế này

- 13/11 (hàng 2e): bỏ ô tìm ở mọi bảng vì **Bảng hàng** có hai chỗ gõ; việc tìm chuyển sang ⌘K. Nhưng ⌘K chỉ tìm căn, toà,
  phân khu (`searchSuggestions` trong `src/modules/listings/ui/inventory-rows.ts`). «Tìm liên hệ ở ô ⌘K» nằm ngoài phạm vi hàng 13a.
- 13/11 (hàng 7e, Hỏi-3): năm phần của lớp riêng thành năm bảng theo khuyến nghị của máy; lối kia là một trang danh sách gọn.
- 19/12 (BH-7, luật «một khối, một kiểu»): ký rằng bên trái dòng công cụ của mọi bảng ngoài Bảng hàng là **trống**.
- Dạng thẻ điện thoại của Liên hệ nằm ngoài phạm vi hàng 13a; màn chưa khai thẻ giữ bảng ở mọi khổ (`design/patterns/luoi.md`).
- Sổ bối cảnh: việc chính ở Liên hệ là «tìm theo tên hay số, lọc theo loại, mở hồ sơ»; Cài đặt sàn ở Quỹ hàng là khung `settings-3`,
  không phải bảng; trên điện thoại chỉ bốn việc: gọi lại, đổi giá nhanh, tra căn, gửi khách.

## Khung vấn đề

Bảng hàng đang làm khuôn cho những màn có việc khác hẳn. Đồng nhất nên nằm ở **luật chọn dáng**, không ở hình: cùng việc thì
cùng dáng. Ba câu hỏi chọn dáng: danh sách dài tới đâu; người dùng so nhiều cột giữa các dòng hay đọc từng dòng rồi làm một việc;
có dùng ngoài đường bằng điện thoại không.

## Đánh giá từng màn

Cột «Dài tới đâu» là ước của phiên, trừ hai trần có trong mã.

| Màn | Dài tới đâu | Việc chính | Dáng đề xuất |
|---|---|---|---|
| Bảng hàng | hàng trăm, hàng nghìn | so, lọc, sửa nhiều cột | giữ bảng; thẻ loại nhà ở đầu dòng công cụ |
| Liên hệ | hàng trăm | tìm một người theo tên hay số | giữ bảng, thêm ô tìm; điện thoại dạng thẻ. Loại liên hệ đã có ở cột thứ hai (`nav.ts`) |
| Đã gửi | hàng chục, hàng trăm | xem khách nào đã mở | giữ bảng, thêm thẻ Tất cả, Đã mở, Chưa mở; điện thoại dạng thẻ |
| Căn chờ khớp | có thể rất dài sau một lần nạp tệp | chọn nhiều dòng gán dự án | giữ bảng; nút lọc tình trạng đã có trong phạm vi NQ-C |
| Nhãn riêng | tối đa 11 (`LABELABLE_CONCEPTS`) | đổi một chữ | trang cài đặt: đủ 11 tên chuẩn, mỗi tên một hàng |
| Trường riêng | tối đa 20 (`FIELD_LIMIT`) | thêm, sửa | danh sách |
| Từ điển giá trị | không có trần, thường vài chục | đọc cặp «chữ sàn viết → giá trị chuẩn» | danh sách, nhóm theo trường |
| Mẫu nhập | vài mẫu | đổi tên, ngừng dùng | danh sách |
| Dự án chờ khớp | ít | khớp từng dự án với danh mục | danh sách |

Thành viên, Bàn giao, Thuế phí, Bảng quyền, Nhật ký, Hồ sơ, Giao diện, Các sàn, Zalo đã là danh sách hay trang cài đặt: giữ.

Bảng hàng trên điện thoại hôm nay có hai dòng nút, trong đó ba nút chỉ có hình; mỗi thẻ căn bốn dòng chữ. Đề xuất: dòng một là
thẻ loại nhà kèm số căn (thay cho «60 dòng»), dòng hai là «Trạng thái», «Lọc», «Hiển thị» (gộp ba nút chỉ có hình); thẻ căn còn
ba dòng chữ.

## Luật đề xuất

1. Cùng việc thì cùng dáng: danh sách dài, so nhiều cột thì dùng bảng; danh sách ngắn, làm từng dòng thì dùng danh sách.
2. Dòng công cụ: trái là tìm và lọc, phải là cách xem, như hôm nay. Bảng nào không có gì để đặt bên trái thì xem lại màn ấy có
   cần là bảng không.
3. Mỗi thứ một chỗ tìm: căn ở ⌘K, người ở ô tìm của Liên hệ. Ô tìm thay hai ô lọc dưới cột Tên và Số, để không có hai chỗ gõ,
   và giữ đủ ba cách tìm của hàng 13a: tên không dấu, ba số cuối, số đủ (tra bằng lệnh riêng, số không vào địa chỉ).
4. Bảng nào người ta dùng ngoài đường thì trên điện thoại là thẻ, không phải bảng thu nhỏ.

## Cái giá

- Cài đặt đổi sang danh sách thì mất: bấm đúp sửa trên ô (VP11-2), kéo và ẩn cột, lọc từng cột, toàn màn hình. Sửa đi qua «Sửa».

## Lời cũ mà đề xuất đổi

| Lời cũ của chủ kho | Đề xuất đổi gì | Hàng đã ký bị chạm |
|---|---|---|
| 13/11, hàng 2e: «box search hiện nay chỉ gây confuse cho người dùng là khi nào dùng box search và khi nào gõ trên cột?», chốt bỏ ô tìm ở mọi màn họ Lưới | Riêng Liên hệ có lại ô tìm. Lý do cũ vẫn giữ: ô tìm thay hai ô lọc dưới Tên và Số nên chỉ một chỗ gõ. Bảng hàng không đổi | 2e `bo-o-tim-cua-vung` (lưới chung không nhận ô tìm); 13a `lien-he-tren-luoi` AC-1 («vùng không có ô tìm riêng») và AC-11 (gõ số đủ ở ô lọc dưới Số) |
| 19/12, hàng BH-7: «Thống nhất hết về một nguyên tắc và nằm bên phải.» | «Hiển thị» vẫn nằm bên phải ở mọi bảng. Đổi hai điều: bên trái của Liên hệ và Đã gửi không còn trống; năm màn Cài đặt không còn là bảng | BH-7 `luoi-mot-kieu-dong-cong-cu` AC-1 («bảng khác: trống»); `da-gui-tren-luoi` |
| 13/11, hàng 7e, lối A của Hỏi-3: mỗi phần của lớp riêng là một vùng Lưới | Các phần ấy thành danh sách, riêng Căn chờ khớp giữ bảng. Chủ kho đã nhờ xem lại đúng chỗ này lúc 10:14 ngày 25/12, chưa chốt | 7e `lop-rieng-cua-san`; VP11-2 `chuan-hoa-he-design-2` AC-8 (sửa trong ô); DT-11 `danh-muc-du-an-vnre` (màn Dự án chờ khớp); họ của màn `company-layer` trong `design/screens.yaml` |

Hồ sơ nào bị chạm thì phần giao diện của nó phải đo lại, và chỉ đổi khi chủ kho nói rõ.

## Bộ cột từng thẻ của Bảng hàng (đề xuất, chờ chủ kho chọn)

Ảnh: `anh/bo-cot-tung-the.jpg`, dữ liệu mẫu.

| Thẻ | Ẩn | Vì sao |
| --- | --- | --- |
| Tất cả | không ẩn cột nào | như hôm nay |
| Căn hộ | Loại hình | dòng nào cũng là căn hộ |
| Nhà phố, Biệt thự | Loại hình, Tầng | dòng nào cũng một loại; nhà đất không nằm ở tầng mấy |

- Cột Toà giữ ở mọi thẻ: danh mục ghi tên dãy của nhà đất vào đó (`catalog-file.ts`).
- Chỉ ẩn thì hai thẻ nhà đất bớt cột thừa nhưng chưa có cột riêng, khác bản thử 16/12.
- Cách còn lại: thêm Diện tích đất, Mặt tiền, Số tầng. Hôm nay hai cột đầu chỉ có số khi có người gõ tay (`kiem-ke.md`, chỗ chưa ổn
  số 6), và góc nhìn đã lưu từ trước sẽ hiện thêm cả ba, như AC-1 của `bang-hang-du-cot`.
- Khuyên: chỉ ẩn cho mốc 31/12. Ba cột nhà đất thành hàng riêng, làm cùng việc cho tệp nạp nhận diện tích đất và mặt tiền.

## Cách chia hàng (đề xuất)

1. **BHH2**, mốc 31/12 chủ kho đã xếp: thẻ loại nhà trên Bảng hàng. Trên điện thoại chỉ có phần chọn loại nhà.
2. Hàng mới: điện thoại của Bảng hàng, gộp ba nút chỉ có hình vào «Hiển thị».
3. Hàng mới: Liên hệ và Đã gửi (ô tìm, thẻ lọc, thẻ trên điện thoại). Khe `toolbarFilter` và `phoneList` của khung bảng đã có.
4. Hàng mới: năm màn Cài đặt từ bảng sang danh sách. Sổ màn đang khai sáu phần chung một màn `company-layer`, một họ `grid`; Căn chờ
   khớp giữ bảng thì phải tách thành màn riêng trong sổ.

Mốc của ba hàng mới do chủ kho chọn.

## Ước giờ máy

Số đo là dòng `gio-may` mới nhất trong `run-log.jsonl` của từng hồ sơ: giờ làm việc của phiên và tác tử, kể cả chấm, không kể giờ chờ.

| Hàng đã xong, gần giống | Hạng | Lượt chấm | Giờ máy |
| --- | --- | --- | --- |
| `bang-hang-cot-trai-gap` | T2 | 3 | 13,6 |
| `bang-hang-the-dien-thoai` | T2 | 2 | 22,7 |
| `lop-rieng-cua-san` | T3 | 2 | 24,1 |
| `luoi-mot-kieu-dong-cong-cu` | T2 | 4 | 47,8 |
| `bang-hang-du-cot` (thêm ba cột) | T3 | 3 | 50,2 |

Cả kho: 36 hàng T2 có màn, giữa 13,5 giờ, một nửa nằm trong 4,0 tới 28,7. 62 hàng T3 có màn, giữa 19,1, một nửa nằm trong 8,6 tới 48,9.

Suy từ hàng gần giống, chưa phải lời hứa: BHH2 14 tới 23 giờ (nháp của dãy U ước 5 tới 7); gộp nút trên điện thoại 14 tới 23; Liên hệ và
Đã gửi 23 tới 48; năm màn Cài đặt 24 tới 48; ba cột nhà đất, nếu thêm, cỡ 50.

## Đính chính, 25/12 lúc 17:57: hai thẻ của Đã gửi

Dòng «Đã gửi» ở các bảng trên đề xuất thẻ Tất cả, Đã mở, Chưa mở. Đề xuất ấy dựa trên một dữ liệu sẽ không còn:

- Quyết định 0078 (11/12) đã bỏ trang khách và lượt mở link, nên không khách mới nào có lượt mở.
- Đã gửi đã ra khỏi trình đơn từ hàng 16a (`src/components/templates/nav.ts`); chỉ còn mở được bằng địa chỉ, để đọc.
- Bản nháp hàng ZL-8 (AC-7) dựng lại màn này từ các lần gửi thật qua Zalo, với sáu cột khác: Khách, Kết quả, Khách trả lời, Gửi lúc, Số căn,
  Người gửi.

Lúc đề xuất buổi sáng, phiên đọc màn đang chạy mà chưa đối chiếu ba điều ấy. Phần Đã gửi vì vậy thành câu Hỏi-1 trên thẻ phạm vi của hàng BH-10
(`_acceptance/lien-he-da-gui-tim-va-the/`). Các phần khác của đề xuất giữ nguyên.
