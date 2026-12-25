# Thiết kế · the-loai-hinh-bang-hang (hàng BHH2)

Đọc cùng `contract.md`, `evals.yaml` và sổ `decisions.jsonl`. **Bản nháp, chưa có bản bấm được:** ảnh các lối của Hỏi-1 và Hỏi-2 làm
sau khi máy Studio khởi động lại, trước khi trình thẻ phạm vi.

## 1. Việc của người dùng

Đầu chủ giữ cả căn hộ và nhà phố. Khách hỏi nhà phố thì bấm Nhà phố, còn đúng nhà phố, không có cột Tầng trống. Chép địa chỉ gửi đồng
nghiệp thì người kia mở ra cùng thẻ ấy.

## 2. Điều chờ chủ kho

1. **Hỏi-1, bộ cột của từng thẻ.**

   | Thẻ | Lối A (khuyên): chỉ ẩn | Lối B: thêm cột thấp tầng như bản thử |
   | --- | --- | --- |
   | Tất cả | như hôm nay | như hôm nay |
   | Căn hộ | ẩn Loại hình | ẩn Loại hình |
   | Nhà phố, Biệt thự | ẩn Loại hình, Tầng | ẩn hai cột ấy, thêm Loại thấp tầng, Số tầng, Vị trí lô, Hoàn thiện |

   Lối A nhỏ và kịp mốc 31/12, nhưng hai thẻ thấp tầng chưa có thông tin riêng của nhà đất. Lối B giống bản thử chủ kho đã thấy, nhưng
   hôm nay tin rao chỉ tự giữ Số tầng; ba thông tin kia chỉ có ở căn đã khớp danh mục, nên cột sẽ trống ở căn nạp từ tệp chưa khớp. Góc
   nhìn đã lưu cũng không ghi «cột nào đã biết», nên bốn cột mới sẽ hiện ra trong mọi góc nhìn cũ nếu không đổi cách lưu. Vì vậy
   khuyên A bây giờ, và mở lối B thành một hàng riêng.

2. **Hỏi-2, thẻ đứng ở đâu.** Lối A (khuyên): cùng dòng công cụ, trước nút trạng thái; hẹp thì gọn thành một nút. Giữ lời chủ kho 16/12
   «làm thế nào nó ngắn tránh dài thành nhiều dòng». Lối B: một dòng riêng phía trên, lúc nào cũng thấy đủ bốn thẻ, nhưng lưới mất chỗ
   một dòng và trái lời «đúng một dòng» đã ký ở hàng BH-4.
3. **Hỏi-3, có ghi số căn trên thẻ không.** Lối A (khuyên): không; số căn ở chân bảng, và trong danh sách khi thẻ gọn thành nút, như nút
   trạng thái. Lối B: ghi trên từng thẻ như bản thử; nhìn là biết mỗi loại bao nhiêu, đổi lại dòng công cụ dài hơn và gọn thành nút sớm hơn.

Loại nào vào thẻ nào không hỏi lại: chủ kho duyệt năm tên thấp tầng ngày 10/12 và chốt luật ngày 23/12; mã đã theo đúng thế.

## 3. Chỗ đặt trong mã

| Phần | Tệp | Việc |
| --- | --- | --- |
| Luật thẻ (thuần) | `src/modules/listings/ui/type-scope.ts` (mới) | thẻ nào sáng theo bộ lọc, bộ lọc khi bấm thẻ, cột nào ẩn ở thẻ nào (đọc `fieldsFor`), số căn cho danh sách |
| Hình thẻ | `src/modules/listings/ui/type-tabs.tsx` (mới) | `Tabs` của kho khi đủ chỗ, nút kèm danh sách khi hẹp và ở điện thoại |
| Nối vào lưới | `src/modules/listings/ui/inventory-grid.tsx` | đặt cạnh nút trạng thái; nhớ bộ cột người dùng đã đổi của từng thẻ |
| Đổi lọc tại chỗ | `src/modules/listings/ui/use-geo-place.ts` | đường của nút trạng thái nhận thêm lọc loại hình |
| Phần chung | `src/components/candidate/data-region.tsx` | hai thay đổi nhỏ: `told` nhận nhiều cột (để chip Loại hình rời dải như chip Trạng thái); nhận bộ cột mới tại chỗ khi lọc đổi từ ô lọc, chip hay «Xoá tất cả» |

Không đổi `src/app/(app)/inventory/page.tsx`, `filter-address.ts`, `saved-view.ts`, `ontology/`, `db/`.

Bốn chỗ dễ sai:

- **Hai việc khác nhau cùng ẩn cột.** Thẻ ẩn, và người dùng ẩn. Trộn làm một thì về Tất cả sẽ mất cột người dùng vẫn muốn thấy, hay
  hiện lại cột họ đã tắt.
- **Góc nhìn cũ.** Mở góc nhìn đang lọc Nhà phố mà áp thêm bộ cột của thẻ thì góc nhìn báo «đã đổi» ngay khi mở. Góc nhìn thắng.
- **Cột biến mất dưới tay.** Tích «Nhà phố» ở ô lọc cột Loại hình làm thẻ sáng; ẩn cột ngay lúc ấy thì danh sách đang mở mất chỗ đứng.
- **1024 khi hồ sơ mở cạnh lưới.** Hàng BH-4 đo dòng công cụ còn 248 px và năm nút cũ cần 282 px. Thêm một nút nữa là chỗ chật nhất của hàng
  này. Nút loại hình phải chỉ còn biểu tượng ở mức ấy, tên đọc được vẫn đủ. Phải thử trên bản bấm được trước khi trình thẻ; không vừa
  thì Hỏi-2 đổi lối khuyên.

## 4. Tệp chung với hàng khác

- #438 (NQ-B) đang sửa `src/components/candidate/data-region.tsx`, `design/behaviors.md`, `design/decisions.yaml`,
  `design/release-notes.md`. Hàng này cần cả bốn, nên viết mã sau khi #438 vào `main`.
- Không chạm `record-panel.tsx`, `late-answer.ts`, `add-row.tsx`, `listing-record-*`, `record-parts/**`.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->
### 1. Luồng

- Suôn sẻ: mở Bảng hàng → bấm Nhà phố → còn nhà phố, bộ cột của nhà phố → chép địa chỉ gửi đồng nghiệp (điểm ra: vẫn ở bảng)
- Biên: căn chưa rõ loại hình và căn đất chỉ ở Tất cả; lọc hai loại thì không thẻ nào sáng, dải «Đang lọc» nói rõ
- Lỗi & quay lại: thẻ không có căn → câu «không khớp» của lưới và lối bỏ lọc; địa chỉ có mã lạ → Tất cả và lời «không áp được»

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Xem, lọc và sửa nhanh mọi căn đang chào | từ thanh bên, góc nhìn đã lưu, địa chỉ có lọc / tới hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | khung chờ của lưới, chưa có thẻ, như nút trạng thái hôm nay | chờ |
| ST-inventory-empty | inventory | câu trống của Bảng hàng, không đổi | thêm căn hoặc nạp tệp |
| ST-inventory-error | inventory | câu lỗi của lưới, không đổi | «Thử lại» |
| ST-inventory-no-results | inventory | thẻ đang sáng không có căn nào: câu chung của lưới | bỏ lọc hoặc bấm Tất cả |
| ST-inventory-dang-loc | inventory | một loại: thẻ nói, dải không lặp; Đất hay nhiều loại: chip ở dải | bỏ chip, bấm thẻ |
| ST-inventory-loc-khong-ap-duoc | inventory | mã loại hình lạ trên địa chỉ: Tất cả sáng, dải nói «không áp được» | bỏ lời nhắc |
| ST-inventory-dien-thoai | inventory | nút loại hình cạnh nút trạng thái; thẻ căn không đổi | chọn loại |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Bấm thẻ chỉ đổi lọc Loại hình, như nút trạng thái chỉ đổi lọc Trạng thái. Tiêu điểm ở lại thẻ.
- Bộ cột đổi khi bấm thẻ, khi mở trang, và khi lọc về Tất cả. «Hiển thị» đổi bộ cột của thẻ đang sáng.
- Dưới 768 px không có cột, nên chỉ lọc đổi.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Tabs | dùng | kho đã có, bản thử cũng dùng |
| DropdownMenu kèm nút | ghép | cùng hình với nút trạng thái khi hẹp |
| DataRegion | mở rộng | hai khai báo tuỳ chọn; lưới khác không khai thì y như cũ |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: màn đã có, là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng này thêm một lọc nhanh, không đổi khuôn.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Xem, lọc và sửa danh sách hàng thay cho bảng tính |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
