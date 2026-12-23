# Thiết kế · bang-hang-du-cot (hàng 3i)

Đọc cùng `contract.md`, `evals.yaml` và sổ `decisions.jsonl`. Ảnh các lối: `evidence/design-pass/`, trang `cong-pham-vi.html`.

## 1. Việc của người dùng

Đầu chủ quét danh sách để trả lời khách: «căn nào hướng Đông Nam, tầng 10 tới 20». Hôm nay phải mở từng hồ sơ mới biết. Nạp tệp xong
thì phải soát ba thông tin ấy của cả trăm căn. Sau hàng này, ba thông tin nằm trên bảng, lọc được và sửa được tại chỗ.

## 2. Ba chỗ chờ chủ kho

1. **Hỏi-1, thứ tự cột sau Đầu chủ.**
   - Lối B (khuyên): Diện tích, Phòng ngủ, **Loại hình**, **Tầng**, **Hướng**, rồi các cột cũ.
   - Lối A: **Loại hình**, Diện tích, Phòng ngủ, **Tầng**, **Hướng**.
   - Đo trên bản bấm được ở 1440, cột trái gập, khung lưới 1294 px: lối B giữ Diện tích trong màn đầu như hôm nay; lối A thay
     Diện tích bằng Loại hình. Cột trái mở thì hai lối như nhau: màn đầu dừng ở Đầu chủ. Lối B vẫn để Loại hình sát Tầng, nên
     thấy ngay vì sao ô Tầng trống. Dán khối Sheet cũ: B lệch từ sau Phòng ngủ, A lệch từ Diện tích.
2. **Hỏi-2, dán từ Sheet vào ba cột.** Khuyên cho dán, như Diện tích và Phòng ngủ.
3. **Hỏi-3, lọc Tầng.** Khuyên ô khoảng, dùng lại ô của Diện tích và Phòng ngủ. Lối kia là danh sách chọn: lọc riêng được tầng 8A,
   nhưng «tầng 10 tới 20» phải tích từng tầng. Giá của ô khoảng: sửa thêm ba tệp chung (`grid-view.ts`, `filter-words.ts`,
   `column-filter-cell.tsx`), vì ô phải hiện «15A» mà lọc theo số 15.

Bản bấm được: `?columns=type-near` (lối B), `?columns=type-first` (lối A), `?columns=floor-range` và `floor-list` (Hỏi-3), chỉ ngoài
bản chính thức. Bề rộng cột Tầng ở ảnh (174 px) còn thừa, bản dựng thu lại theo chữ.

## 3. Chỗ đặt trong mã

| Phần | Tệp | Việc |
| --- | --- | --- |
| Thứ tự, kiểu cột | `src/modules/listings/ui/inventory-rows.ts` | `inventoryColumns` thêm ba cột theo Hỏi-1; Loại hình mang `valueLabels` (mã → chữ); Hướng, Loại hình kiểu chọn giá trị theo thứ tự danh mục; Tầng lọc theo khoảng trên phần số (Hỏi-3), ô vẫn hiện nguyên chữ |
| Giá trị ô | `attribute-cells.ts` | ô Loại hình giữ mã; ô Tầng trống khi loại hình hiệu lực không có trường Tầng (`subtypeOf`, `fieldsFor`); một danh sách năm thuộc tính, bỏ `GRID_ATTRIBUTES`/`MORE_ATTRIBUTES` |
| Lưới | `inventory-grid.tsx` | bỏ nhánh `more` và `columns-proto.ts`; chấm không vẽ ở ô Tầng bị ẩn theo loại |
| Khoá, ô sửa | `listing-cell-edit.tsx`, `use-listing-cell-edit.tsx` | thêm lý do khoá của ô Tầng theo loại hình, đứng sau lý do «đã bán»; ô chọn nhận mã và chữ |
| Dán | `listing-paste.ts` | theo Hỏi-2: đọc bằng `readFloor`, `readDirection`, và chữ loại hình đang hiện; Tầng xét theo loại hình sau khi dán |
| Trang | `src/app/(app)/inventory/page.tsx`, `query-words.ts` | tên cột theo chữ riêng của sàn; bỏ `?columns=five` |
| Phần chung | `src/components/candidate/column-kind.ts`, `data-region.tsx`; thêm ba tệp ở mục 2 nếu Hỏi-3 chọn khoảng | hai khai báo tuỳ chọn trên cột: cách đọc giá trị khi xếp và lọc, chỗ cho chấm ở cột vừa chữ. Cột không khai thì y như cũ |
| Chữ | `cell-edit-copy.ts` | hai câu lý do của ô Tầng; tên khái niệm lấy từ `ontology/labels.yaml`, không nhãn mới |

Không migration, không đổi `ontology/`, không đổi cửa ghi.

Hai chỗ dễ sai:

- Cột có bảng chữ co theo chữ dài nhất và không chừa chỗ cho chấm (`fittedWidthCh`). Không thêm khai báo thì chấm đè lên chữ.
- Bản dựng sẵn so giá trị ô với **chữ** ở bốn hàm (`attributeCells`, `attributeCellFields`, `attributeChange`, `subTypeOf`). Đổi thiếu
  một hàm thì sửa Loại hình ghi rỗng, tức là vô tình lấy lại danh mục.

## 4. Tệp chung với hàng khác

- DT-6 (#423): `src/app/(app)/inventory/page.tsx`, `design/screens/inventory.yaml` và trang `proto`. Không chung tệp lưới, ô, dán.
- DT-11 (#403; #420 đã đóng), ZL-1 (#399), NT-H (#407): không chung tệp nào của mục 3. ZL-1 sửa `ontology/labels.yaml`, hàng này không sửa.
- NT-S (#417): chung `attribute-cells.ts`. Hàng này viết mã sau khi DT-6 và NT-I vào main (lịch đợt, G-1912-515); lúc ấy đọc lại tệp.
- Trong `src/components/candidate/`: luôn cần `column-kind.ts` và `data-region.tsx`; chọn khoảng ở Hỏi-3 thì thêm `grid-view.ts`,
  `filter-words.ts`, `column-filter-cell.tsx`. Không PR đang mở nào sửa năm tệp ấy;
  #399 sửa tệp khác trong cùng thư mục (G-1912-523).

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->
### 1. Luồng

- Suôn sẻ: mở Bảng hàng → lọc Hướng, Tầng → sửa ô sai ngay tại chỗ → «Đã lưu» kèm Hoàn tác (điểm ra: vẫn ở bảng)
- Biên: căn không phải căn hộ thì ô Tầng trống; căn chưa rõ loại hình thì chọn Loại hình trước
- Lỗi & quay lại: gõ tầng sai khuôn → ô nói lỗi, chưa ghi; lưu hỏng → ô trả giá trị cũ kèm «Thử lại» như ô Diện tích

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Xem, lọc và sửa nhanh mọi căn đang chào | từ thanh bên, góc nhìn đã lưu, địa chỉ có lọc / tới hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | khung chờ của lưới, có đủ chỗ ba cột | chờ |
| ST-inventory-empty | inventory | câu trống của Bảng hàng, không đổi | thêm căn hoặc nạp tệp |
| ST-inventory-error | inventory | câu lỗi của lưới, không đổi | «Thử lại» |
| ST-inventory-no-results | inventory | lọc Hướng hay Tầng không còn căn nào: câu chung của lưới | bỏ lọc |
| ST-inventory-dang-loc | inventory | dải «Đang lọc» ghi «Loại hình: Biệt thự», «Hướng: Đông» | bỏ từng lọc |
| ST-inventory-loc-khong-ap-duoc | inventory | mã loại hình lạ trên địa chỉ: «không áp được», không hiện mã | bỏ chip |
| ST-inventory-xem-truoc-dan | inventory | ba cột có trong danh sách sẽ đổi; ô bị bỏ kèm lý do | áp hoặc huỷ |
| ST-inventory-dien-thoai | inventory | thẻ căn như cũ; ba cột nằm trong ngăn Lọc | mở căn để xem, sửa |
| ST-inventory-ho-so-dang-sua | inventory | Loại hình, Tầng, Hướng sửa trong hồ sơ như hôm nay | lưu |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Bấm ô là chọn ô; mở sửa bằng đúng phím và thao tác của ô Diện tích.
- Loại hình, Hướng: danh sách chọn, dòng đầu là «theo danh mục». Tầng: gõ chữ, nhận 7, 15A.
- Ô Tầng khoá theo loại: «Nhà phố không có Tầng.» hoặc «Chọn Loại hình trước.» Câu hiện ở chỗ lý do khoá của ô hôm nay.
- Dưới 768 px không có lưới, nên không có sửa trên ô.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| DataRegion | mở rộng | hai khai báo tuỳ chọn trên cột |
| CustomChoiceEditor, ô gõ chữ của lưới | dùng | đã dùng cho cột riêng của sàn và Diện tích |
| AttributeDiffersMark | dùng | cùng chấm với Diện tích, Phòng ngủ |
| PastePreview | dùng | cùng hộp xem trước |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: màn đã có, là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng này chỉ thêm cột, không đổi khuôn.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Xem, lọc và sửa danh sách hàng thay cho bảng tính |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
