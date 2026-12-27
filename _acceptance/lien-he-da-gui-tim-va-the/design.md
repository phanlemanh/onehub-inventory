# Thiết kế · lien-he-da-gui-tim-va-the (hàng BH-10)

Đọc cùng `contract.md`, `evals.yaml`, sổ `decisions.jsonl` và `design-pass.md`. Bản nháp chạy được dựng trên một bản chép của `03a43d565`, ngoài kho;
`src/` ở nhánh này chưa đổi dòng nào.

## 1. Việc của người dùng

Chủ nhà gọi tới, Đầu chủ cần biết đó là ai: gõ ba số cuối, hoặc dán cả số. Nhớ tên thì gõ vài chữ, không cần dấu. Trên điện thoại, đọc được ngay người
ấy làm chủ căn nào và ai trong sàn đang phụ trách.

## 2. Một câu đã hỏi chủ kho

Chủ kho nhận lối khuyên dưới đây lúc 21:31 ngày 25/12.

**Hỏi-1, phần Đã gửi làm khi nào.** Khuyên: một hàng nhỏ riêng, làm sau ZL-8 và sau 31/12; hàng này chỉ làm Liên hệ.

- Buổi sáng phiên đề xuất ba thẻ Tất cả, Đã mở, Chưa mở. Đề xuất ấy sai: quyết định 0078 (11/12) đã bỏ link gửi khách và lượt mở, nên không có
  dữ liệu mới cho hai thẻ sau. Mục Đã gửi cũng đã ra khỏi trình đơn.
- ZL-8 (nháp) dựng lại màn này từ các lần gửi thật qua Zalo, với cột Khách, Kết quả, Khách trả lời, Gửi lúc, Số căn, Người gửi. Thẻ có nghĩa khi ấy là
  «Tất cả, Đã trả lời, Chưa trả lời».
- Bản nháp của ZL-8 đã có dạng thẻ điện thoại cho màn này, nên phần còn lại chỉ là ba thẻ lọc.
- Lối thứ hai: cho ZL-8 làm luôn ba thẻ ấy. Có sớm hơn, nhưng thêm việc vào mốc 31/12, mà ZL-8 nằm ở chuỗi căng nhất của mốc. Chưa có ước giờ.
- Lối thứ ba: làm Đã gửi ngay trên màn cũ. Thẻ và dạng thẻ điện thoại sẽ gắn với những cột ZL-8 bỏ đi, nên phải làm lại; ước thêm 11 tới 23 giờ máy.

Nội dung đề nghị cho hàng nhỏ ấy: «Đầu dòng công cụ của Đã gửi có ba thẻ Tất cả, Đã trả lời, Chưa trả lời, cùng một trạng thái với ô lọc cột Khách trả lời.»

## 3. Đo và thử

Hôm nay, trên `03a43d565`, cột thứ hai đóng, sàn mẫu 50 liên hệ:

| Khổ | Dòng công cụ rộng | Trống bên trái | Trống khi mở hồ sơ |
| --- | --- | --- | --- |
| 1440 | 1.270 | 1.147 | 715 |
| 1280 | 1.110 | 987 | 555 |
| 1024 | 854 | 731 | 401 |
| 768 | 630 | 507 | 251 |
| 414 | 356 | 269 | không có |
| 360 | 302 | 215 | không có |

Các số trên đo khi cột thứ hai vắng: sàn mẫu chạy không đăng nhập nên khung ẩn mục Liên hệ và cột loại của nó. Chủ kho nhận ra ở ảnh (20:49). Đo lại với
vai Đầu chủ, cột mở; ô là bề rộng dòng công cụ, trong ngoặc là bề rộng ô tìm nếu chỉ co lại:

| Khổ | Cột 224, hồ sơ đóng | Cột 224, hồ sơ mở | Cột 320, hồ sơ mở |
| --- | --- | --- | --- |
| 1440 | 1.045 (288) | 562 (288) | 466 (288) |
| 1024 | 629 (288) | 248 (168) | 152 (72) |
| 768 | 405 (274) | 98 (18) | 2 (không còn chỗ, hôm nay cũng vậy) |

Vì vậy ô hẹp hơn 160 px thì thu thành nút kính lúp; bấm thì ô phủ cả dòng công cụ. Đã thử ở 98 và 152 px: ba nút không đè nhau (ở 98 px khoảng cách còn
2 px), gõ «031» còn 1 trên 50, Esc xoá chữ, Esc nữa thì thu lại, hồ sơ vẫn mở.

Bản nháp, 17 cảnh, chụp lại với cột mở:

- Máy tính: ô tìm rộng 288 px, còn 168 px ở 1024 có hồ sơ mở; dòng công cụ luôn một dòng cao 28 px; bảy tiêu đề cùng cao độ.
- Điện thoại: ô tìm 258 px ở 360 và 312 px ở 414, cao 44 px, chữ 16 px; thẻ cao 84 px; màn đầu thấy trọn 6 thẻ ở 360 × 800 và 7 thẻ ở 414 × 896; không
  kéo ngang; ô tìm dính ở trên khi cuộn.

Bản nháp, 11 thao tác: ba số cuối ra 1 trên 50; số đủ có dấu cách và dạng +84 ra 1 trên 50, không có gì trong địa chỉ và bộ nhớ trình duyệt; tìm cộng
với lọc loại; «Xoá tất cả» xoá cả hai; chữ đang gõ trong hồ sơ còn nguyên; toàn màn hình; trên điện thoại mở hồ sơ rồi lùi thì chữ còn; ngăn «Lọc» còn năm
cột. axe, sáng và tối: ở 1440 còn một lỗi `landmark-unique` mà màn hôm nay đã có; ở 360 không còn lỗi nào.

Chưa thử được: dòng chờ xoá, cột Zalo, lúc đang tra và lúc tra hỏng (sàn mẫu không có), điện thoại thật.

## 4. Luật khớp

Chữ gõ bỏ khoảng trắng hai đầu. Một dòng ở lại khi đúng **một trong** các điều:

1. Tên, bỏ dấu và hoa thường, chứa chữ vừa gõ. Dùng hàm gấp chữ đã có của lưới.
2. Chữ gõ chỉ gồm chữ số, dấu cách và dấu chấm, có một tới ba chữ số, và đuôi số đang hiện kết thúc bằng chúng. Không khớp vào phần che hay vào «+1».
3. Chữ gõ là số đủ và lệnh tra trả về đúng người ấy.

Số dở không khớp theo số, vì máy khách chỉ có ba số cuối; nói rõ điều ấy thay vì ra bảng trống. Điều 1 vẫn xét, vì tên có thể có chữ số.

| Cảnh không khớp | Câu |
| --- | --- |
| chữ | Không có tên nào chứa «zzz». |
| số dở | Chưa đúng một số điện thoại. Gõ ba số cuối, hoặc cả mười số. |
| một tới ba chữ số | Không có số nào đuôi «999», cũng không có tên nào chứa «999». |
| đang tra | Đang tìm số này. |
| không ai mang số | Không tìm thấy ai mang số này. |
| có, mà bộ lọc hay loại đang mở ẩn đi | Có người mang số này, nhưng bộ lọc đang ẩn. Kèm «Bỏ lọc, giữ số». |
| có, mà màn chưa có người ấy | Có người mang số này, nhưng danh sách trên màn chưa có. Tải lại trang để thấy. |
| tra hỏng | Chưa tìm được số này, kèm lý do hôm nay đã có và «Thử lại». |

Có thêm bộ lọc khác thì câu về chữ thêm «trong phần đang lọc», danh sách bộ lọc đi sau, như hôm nay. Hai câu «có người mang số này» là để không ai thêm
trùng một người đã có: lệnh tra chỉ trả mã của người ấy, nên màn phải tự so mã với danh sách nó đang giữ. Còn dòng chờ xoá ở trên thì câu nằm dưới dòng ấy;
hôm nay bảng có dòng ấy thì không hiện câu nào, nên đây là việc mới của khung chung. Danh sách tải thiếu thì mọi câu
«không có» thêm: «Danh sách đang thiếu, có thể còn người chưa hiện.»

## 5. Chỗ đặt trong mã

| Phần | Tệp | Việc |
| --- | --- | --- |
| Luật khớp và câu không khớp (thuần) | `src/modules/contacts/ui/contact-search.ts` (mới) | §4 |
| Ô tìm | `src/components/candidate/region-search.tsx` (mới) | `InputGroup` với `SearchIcon`, đúng cách ghép của ô tìm trong Hộp thư |
| Thẻ người | `src/modules/contacts/ui/contact-card.tsx` (mới) | nội dung cho `RegionPhoneList.card` |
| Nối vào lưới | `src/modules/contacts/ui/contacts-grid.tsx`, `contacts-copy.ts` | khai `search` và `phoneList`; lệnh tra đọc chữ từ ô tìm thay vì ô lọc cột Số; hai câu nêu «ô lọc Số liên hệ» đổi sang ô tìm |
| Khung chung | `src/components/candidate/data-region.tsx`, `phone-list.tsx`, `region-state.tsx` | khai báo tuỳ chọn `search`: nhãn, các cột nó thay ô lọc, luật khớp, câu không khớp |

Chỗ dễ sai:

- **Chữ tìm không đi vào `filters`.** Bộ lọc của vùng được ghi vào địa chỉ và góc nhìn. Chữ tìm giữ riêng trong vùng, không đi qua đường ấy (AC-5).
- **Dòng đang sửa.** Lọc mà dòng đang sửa ô rời bảng thì khung sửa trôi lên góc trái trên, câu «Cần tên liên hệ.» đứng đó không gắn với ai. Bản nháp đã gặp
  đúng cảnh này; cho dòng ấy ở lại bảng là hết (AC-6).
- **Hai tiêu đề không còn ô lọc** thấp hơn năm tiêu đề kia 2 tới 4 px nếu không chừa chỗ. Chừa đúng chiều cao của ô lọc.
- **Đổi loại ở cột thứ hai** dựng lại cả màn (`key` ở `src/app/(app)/contacts/page.tsx`), nên chữ tìm mất. Giữ như vậy; đừng cất chữ vào địa chỉ để giữ nó.
- **«Bỏ lọc, giữ số»** bỏ ô lọc của mọi cột, gồm cả loại đang mở, ngay trong vùng, không đổi địa chỉ, để màn không dựng lại; dựng lại thì số vừa gõ mất.
  Riêng cảnh ấy có nút này; mọi cảnh khác dùng «Xoá lọc», xoá cả chữ.
- **Số dòng trên điện thoại** đứng ở hàng dưới ô tìm nhưng vẫn trong phần tử `data-slot="phone-toolbar"`. Bản nháp để nó ngoài phần tử ấy; bản thật thì không,
  vì hàng `khung-luoi-va-ngan-chi-tiet-3` đã ký số dòng nằm trong thanh.
- **Câu trả lời muộn.** Gõ A rồi B thì chỉ nhận trả lời của B. Hôm nay lệnh tra đã làm vậy; giữ nguyên khi đổi nguồn chữ.
- **Dòng chờ xoá** không qua bộ lọc hôm nay, và cũng không qua ô tìm. Danh sách thẻ chung chưa có dáng mờ, phải thêm.
- **Bộ bài chung của họ Lưới** (`tools/e2e_templates/recipes.ts`) cấm ô tìm ở mọi màn Lưới và gõ thử vào ô lọc của cột đầu. Cho qua đúng Liên hệ, theo tên.
- **Cột Zalo của ZL-4** cho mượn chữ theo từng người, đứng ngay sau số. Thẻ vẽ nó trên hàng số khi có, và không vẽ gì khi không có.

## 6. Chữ mới đề nghị cho tài liệu

- `design/patterns/luoi.md`, sau câu về ô ⌘K: «Riêng Liên hệ có một ô tìm người ở đầu dòng công cụ, vì ô ⌘K chỉ tìm căn (chủ kho chốt hướng 25/12/2026).»
- `design/behaviors.md`, mục thanh công cụ: «Riêng Liên hệ có ô tìm tên hoặc số, thay ô lọc của hai cột ấy; chữ tìm không vào địa chỉ và mất khi tải lại.»
- `design/behaviors.md`, mục thẻ điện thoại: thêm ba dòng của thẻ người.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->
### 1. Luồng

- Suôn sẻ: mở Liên hệ → gõ «031» → còn một người → bấm mở hồ sơ → «Hiện số» → gọi (điểm ra: hồ sơ)
- Biên: gõ số đủ thì máy tra; nhiều người cùng đuôi số thì ra cả nhóm; đang lọc một loại thì chỉ tìm trong loại ấy
- Lỗi & quay lại: không ai khớp → câu nói vì sao và «Xoá lọc»; tra hỏng → «Thử lại»; Esc xoá chữ

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Contacts (contacts) | Tìm một người và biết người ấy là ai | từ thanh bên, cột thứ hai theo loại / tới hồ sơ liên hệ |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-contacts-loading | contacts | khung chờ của lưới, chưa có ô tìm | chờ |
| ST-contacts-empty | contacts | câu trống của Liên hệ, không có ô tìm | thêm liên hệ |
| ST-contacts-error | contacts | câu lỗi của lưới, không có ô tìm | «Thử lại» |
| ST-contacts-no-results | contacts | câu nói vì sao không khớp (§4) | sửa chữ hoặc «Xoá lọc» |
| ST-contacts-dang-tim | contacts | số dòng còn lại trên tổng, chữ còn trong ô | mở một người, Esc |
| ST-contacts-dang-tra | contacts | «Đang tìm số này» | chờ |
| ST-contacts-tra-hong | contacts | «Chưa tìm được số này» kèm lý do | «Thử lại» |
| ST-contacts-dien-thoai | contacts | ô tìm và «Lọc» chung hàng, danh sách thẻ | bấm thẻ |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Bảng lọc ngay khi gõ. Lệnh tra chỉ gửi khi chữ gõ là số đủ, mỗi số một lần.
- Chữ trong ô tìm không hiện thêm ở dải «Đang lọc», vì ô đã nói rồi.
- Mở và đóng hồ sơ, sắp xếp, đổi bộ lọc khác: chữ còn. Tải lại trang: ô trống.
- Dưới 768 px sửa tên trong hồ sơ; từ 768 px sửa tên ngay trên ô như hôm nay.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| InputGroup | ghép | cùng cách ghép với ô tìm của Hộp thư |
| PhoneList | dùng | danh sách thẻ của Bảng hàng, đã trong sổ kho |
| Badge | dùng | loại liên hệ, như ô Loại hôm nay |
| DataRegion | mở rộng | khai báo tuỳ chọn; lưới khác không khai thì y như cũ |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: màn đã có, thuộc họ Lưới (`design/patterns/luoi.md`); hàng này đổi chỗ gõ tìm và dáng trên điện thoại, không đổi khuôn.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Xem, lọc và sửa danh sách hàng thay cho bảng tính |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
