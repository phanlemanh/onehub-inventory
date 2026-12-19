# Thiết kế — bang-hang-ma-can-tron (BH-2)

Hàng BH-2 của lộ trình, đợt `bo-cuc-bang-hang`, mốc «Ra mắt 21/12». Chủ kho 16/12 lúc 17:24 chốt «cột Căn hiện trọn mã
(ví dụ LK05-12)», rồi «Chốt như bản thử» (commit `93fea9bc`, `54234499` của nhánh `claude/ban-thu-bo-cuc-bang-hang`).
NT-G đo cùng ngày: gõ mã đầy đủ («LK01-01», «S1.01-0501») ở ô lọc Căn hay ô tìm thì không ra căn gắn thẳng vào danh
mục, vì căn danh mục chỉ mang số căn («01», «0501») còn căn chờ khớp mang mã của sàn («LK01-03»). Đầu bài:
`docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/dau-bai.md` mục 3b-1.

## Phạm vi

Làm: MC1–MC4 của trang đợt — cột Căn hiện trọn mã với bốn loại căn; ô lọc Căn, ô tìm thanh trên, đường dẫn và góc nhìn
cũ nhận mã trọn lẫn số căn trần; thẻ điện thoại và đầu hồ sơ không lặp toà; hai lần chào của cùng một căn hiện một mã;
ở 1440 mã trọn đọc trọn và cột Về tay vẫn trong khung nhìn đầu.

Không làm: cột Đường (BHH1, chờ dữ liệu; khái niệm ở hàng DT-4), ô tìm tìm thêm phân khu (việc chờ sau BH-1), thẻ loại
hình và bộ cột theo loại (BHH2), mọi phần `TRIAL` của bản thử.

## Cách làm

**Một mã cho một căn.** Mã trọn là dữ kiện của căn, không của lần chào:

| Căn | Mã hiện ở cột Căn | Nguồn |
| --- | --- | --- |
| Căn danh mục | mã riêng của sàn → mã gốc của danh mục (phần sau «/») → toà ghép số căn | danh mục, cùng thứ tự với lệnh tra mã `resolveUnitCode` |
| Căn chờ đã khớp | mã của căn danh mục nó khớp, như dòng trên | danh mục |
| Căn chờ chưa khớp | mã sàn đã gõ khi nhập hay thêm căn | `company_pending_units.raw_code` |

Danh mục trả thêm trường `code` cho mỗi căn đọc ra (`readCatalogUnits`, `readCatalogUnitsByKey` — tệp của Mac Studio,
phiếu #351; chỉ thêm trường, không đổi trường cũ, không migration). `readInventory` đặt mã ấy vào trường số căn của lần
chào (`Listing.unitNumber`, như căn chờ khớp đã làm từ hàng 11) và giữ số căn trần riêng cho việc tìm. Không ghép tên
toà ở phía Bảng hàng: tên toà có thể khác mã toà («[MAU] Toà E1» với mã E1).

**Tìm và lọc.**

- Ô lọc cột Căn giữ luật chung của mọi lưới: chữ chứa, không dấu (`design/behaviors.md` «Lọc từng cột»). «0501» nằm
  trong «S1.01-0501», nên đường dẫn `filter=unitNumber:0501` và góc nhìn đã lưu với lọc ấy vẫn ra căn.
- Ô tìm thanh trên (`searchSuggestions`): gợi ý mã trọn bắt đầu bằng chữ gõ, hoặc có số căn trần bắt đầu bằng chữ gõ,
  hoặc có mã gốc (khi khác mã riêng) bắt đầu bằng chữ gõ; mã gõ trọn đứng đầu. Mỗi mã trọn một gợi ý, kèm toà.
- Mở căn từ đường dẫn (`findByCode`, `?unit=`): khớp trọn mã, hoặc số căn trần, hoặc mã gốc; một căn thì mở hồ sơ, nhiều
  căn thì chỉ lọc (như khi một mã ở nhiều toà, hàng 3f).

**Không lặp toà** (MC3). Một hàm thuần trong `inventory-rows.ts` trả phần nơi chốn nên hiện cạnh mã, MỘT luật cho mọi loại
căn: chỉ bỏ toà khi mã hiện trong ô bắt đầu bằng mã toà hoặc tên toà (gập chữ: không dấu, không phân biệt hoa thường).
Mã riêng của sàn không dựng trên mã toà («A-0501» ở toà S1.01) và số trần («1009» nếu Hỏi-2 chọn lối bản thử) thì giữ
toà. Luật này đúng với mọi câu trả lời của Hỏi-1 và Hỏi-2. Thẻ điện thoại («toà · dự án» → «dự án») và tựa hồ sơ («LK01-01 · LK01» → «LK01-01») gọi hàm
ấy — hai chỗ gọi nằm ở `listing-record.tsx`, `listing-record-full.tsx` (Mac Studio, phiếu #352).

**Khác bản thử.** Bản thử thay toà bằng tên đường ở thẻ và đầu hồ sơ căn thấp tầng; hàng này không có tên đường nên bỏ
toà lặp, không thêm gì. Thẻ Cổng Phạm vi đặt ảnh hai bản cạnh nhau. Bản thử nới cột đầu thêm 2 ký tự cho chữ mở của mã
dài (`data-region.tsx`); hàng này đo ở 1440 trước, chỉ nới khi mã trọn dài nhất bị cắt (đã báo G, tệp trong danh sách
luật 28).

**Hai lối khi Mac Studio chưa nhường.** #351 không nhường → phía Bảng hàng không có nguồn mã đúng cho căn danh
mục: tách MC1 và MC4 của căn danh mục ra giới hạn có tên, giữ phần tìm bằng số trần. #352 không nhường → tách MC3 ra giới hạn có tên. Cả hai lối đều trình
ở Cổng Phạm vi.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->

### 1. Luồng

- Suôn sẻ: Đầu chủ mở Bảng hàng → đọc cột Căn «S1.01-0501», «LK01-01» → gõ mã ấy ở ô lọc Căn hoặc ⌘K → ra đúng căn,
  ⌘K chọn gợi ý thì mở hồ sơ (điểm ra: hồ sơ căn).
- Biên: gõ số căn trần ở ⌘K khi số ấy có ở nhiều toà → mỗi mã trọn một gợi ý; đường dẫn cũ `?unit=0501` ở nhiều toà →
  lưới lọc, không mở hồ sơ; căn chờ chưa khớp → mã sàn gõ.
- Lỗi & quay lại: gõ mã không có → lưới báo không có dòng khớp, «Xoá lọc».

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ đọc và gõ trọn mã một căn để tới đúng căn ấy | thanh biểu tượng, ⌘K, đường dẫn, góc nhìn / hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | Khung chờ của lưới như cũ; cột Căn rộng theo mã trọn dài nhất | chờ |
| ST-inventory-empty | inventory | Lưới trống như cũ, không đổi | nạp tệp hay thêm căn |
| ST-inventory-error | inventory | Màn lỗi chung của lưới như cũ | «Thử lại» |
| ST-inventory-no-results | inventory | Gõ mã không có ở ô lọc Căn: lưới báo không có dòng khớp | «Xoá lọc» |
| ST-inventory-dang-loc | inventory | Ô lọc Căn mang mã đã gõ, dải «Đang lọc» có chip «Căn: <mã>», chỉ dòng của căn ấy | bỏ lọc hay mở hồ sơ |
| ST-inventory-dien-thoai | inventory | Thẻ điện thoại: dòng một mã trọn, dòng hai «dự án» (không lặp toà) | chạm thẻ mở hồ sơ |
| ST-inventory-ho-so-dang-tai | inventory | Đầu hồ sơ đọc mã trọn, không « · toà» lặp | đọc, sửa |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- So chữ theo luật gập chung của lưới (`foldText`): bỏ dấu, «đ» như «d», không phân biệt hoa thường, bỏ khoảng ở hai đầu.
- Mã trọn là chữ mở trong ô (hành vi «Chữ mở trong ô»), không đổi phím, không đổi thứ Tab.
- Từ 1440: cột Căn rộng theo mã dài nhất của các dòng vùng đang giữ, trần 14 ký tự (vừa «S1.01-0501» và mã thấp tầng
  dài nhất của danh mục cộng chỗ dư); cột Về tay vẫn trong khung nhìn đầu. Mã sàn gõ dài quá trần cắt bằng «…» theo luật
  «Chữ dài» của `design/states.md`, đọc trọn khi rê chuột và trong tựa hồ sơ.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| DataRegion (cột Căn, ô lọc, chip) | dùng | Không đổi khuôn; chỉ đổi chữ trong ô |
| Ô tìm ⌘K (`unit-jump.tsx`) | dùng | Đổi luật gợi ý trong `inventory-rows.ts`, không đổi khối |
| Thẻ điện thoại, đầu hồ sơ | dùng | Chỉ đổi chữ nơi chốn qua một hàm thuần |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: Bảng hàng là lưới với hồ sơ cạnh bảng (nhóm `luoi` của bản đồ khuôn); hàng này chỉ đổi chữ của mã, không đổi khuôn — luồng hiển nhiên, không tra thêm.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Đọc và gõ trọn mã một căn để tới đúng căn ấy trên Bảng hàng |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
