# Thiết kế — chuan-hoa-he-design-3 (VP11-3, lát 3: phần lọc)

Hàng VP11-3 của đợt `dieu-phoi-studio`, dãy U. Dựng phần 3 «Lọc (A)» chủ kho đã duyệt ngày 27/11/2026 («Duyệt cả ba lối
A») và các câu trả lời đã có ở Cổng Phạm vi lát 1 (`_acceptance/chuan-hoa-he-design/design.md`, mục «Mười bảy câu», L1–L6,
và Hỏi-3 chủ kho nhận ngày 28/11: `_acceptance/chuan-hoa-he-design/decisions.jsonl`, d-20261128T000657Z-48). Vòng này
KHÔNG hỏi lại điều đã quyết.

## Nguồn — lời chủ kho, nguyên văn

> **Lọc (A):** giữ hàng ô lọc dưới tiêu đề (2e); thêm dải «Đang lọc» bằng lời thường, có «Xoá tất cả»; tiêu đề cột đang
> lọc có dấu; mọi bộ lọc vào URL; lọc số đọc «Từ … đến …» có đơn vị; mọi ô lọc một chiều cao; câu «không có kết quả» nêu
> các bộ lọc đang bật; mục trạng thái ở cột thứ hai chỉ đổi cột của nó, giữ các lọc khác.

Sáu câu đã trả lời ở lát 1 (không hỏi lại):

| Mã | Câu | Trả lời đã chốt |
| -- | --- | --------------- |
| L1 | Tên người trong địa chỉ? | Lọc theo người dùng mã mờ, không dùng tên |
| L2 | Đường dẫn gửi người khác vai, có lọc cột họ không xem được? | Bỏ lọc ấy và hiện chip «không áp được» |
| L3 | ⌘K làm gì với lọc đang có? | Giữ luật đã ký: về Bảng hàng ở cách xem ban đầu, mã điền ở cột Căn |
| L4 | «Xoá tất cả» xoá gì? | Xoá ô lọc và trạng thái; giữ toà hay dự án đang chọn ở cột thứ hai và góc nhìn |
| L5 | Đơn vị khi thuê? | Đơn vị theo cột và loại tin (tỷ hay triệu); tính cả hai đầu |
| L6 | Lọc chữ: chứa hay bằng? | Chứa, không dấu; cột lựa chọn «là một trong» |
| Hỏi-3 | Dải «Đang lọc» trên điện thoại | Chữ thường như máy tính, mỗi chip bỏ được, thay dải chip chỉ ghi tên cột |

Ảnh điện thoại chủ kho đã duyệt: `_acceptance/chuan-hoa-he-design/cong-pham-vi/loc-dt-360-light-sau.jpg` (và 414, tối) —
«Đang lọc:» rồi chip «Trạng thái: Đang bán ✕», «Giá chào: đến 5 tỷ ✕», nút chữ «Xoá tất cả». Trang ảnh máy tính ngày
27/11 không còn ở máy này; máy tính dựng cùng lời và cùng khuôn chip như ảnh điện thoại (Hỏi-3: «như máy tính»).

## Hôm nay và sau vòng

| Điều đã duyệt | Hôm nay | Sau | Chỗ làm |
| ------------- | ------- | --- | ------- |
| Dải «Đang lọc» bằng lời thường | máy tính: không có dải, chỉ nút «Xoá lọc» trên thanh công cụ và số «12 / 60 dòng»; điện thoại: chip chỉ ghi tên cột | một dải dưới thanh công cụ ở mọi khổ: «Đang lọc:» rồi mỗi bộ lọc một chip «<Tên cột>: <lời>», mỗi chip có nút bỏ riêng; không lọc thì không có dải | `filter-words.ts` (mới, lời), `filter-strip.tsx` (mới), `data-region.tsx`, `phone-list.tsx` |
| «Xoá tất cả» (L4) | «Xoá lọc» xoá mọi ô lọc, kể cả lọc Dự án, Toà do chọn nơi ở cột thứ hai | «Xoá tất cả» ở cuối dải: xoá ô lọc và trạng thái; giữ nơi đang chọn ở cột thứ hai (danh sách tên khớp trọn của Dự án, Toà), góc nhìn đang mở, sắp xếp, nhóm, cột ẩn | `grid-view.ts` (`clearedFilters`), `data-region.tsx` |
| Lọc số đọc «từ … đến …» có đơn vị (L5) | ô số chỉ có chữ gõ («<=5», «2-5»); giá luôn so theo tỷ, kể cả tin thuê | chip và câu không có kết quả đọc luật thành lời: «từ 2 đến 5 tỷ», «đến 5 tỷ», «trên 70 m²», «hơn 14 ngày trước»; giá so theo tỷ với tin bán, theo triệu với tin thuê, tính cả hai đầu; luật chưa đọc được: chip nói «chưa đọc được», không lọc gì | `filter-words.ts`, `grid-view.ts` (`columnMatches`) |
| Tiêu đề cột đang lọc có dấu | không có dấu; phải nhìn xuống ô lọc | một dấu nhỏ màu chính sau tên cột — hình theo câu Hỏi-1 (khuyến nghị: phễu lọc, cùng hình bộ kit dùng cho việc lọc và khác chấm trong ô của hàng 3h; lối khác: chấm) — kèm chữ «đang lọc» cho trình đọc màn hình; hết lọc thì hết dấu | `data-region.tsx` (ô tiêu đề) |
| Mọi ô lọc một chiều cao | ô chữ và ô số 28 px (đã sửa 27/11), nút «Chọn» của cột lựa chọn do ReUI vẽ; chưa có bài đo giữ | mọi ô của hàng ô lọc cùng một chiều cao ở 768, 1024, 1440; mọi ô trong ngăn Lọc của điện thoại cùng một chiều cao; có bài đo, đỏ khi một ô lệch | `column-filter-cell.tsx`, bài mới |
| Mọi bộ lọc vào đường dẫn | chỉ `?status=`, `?place=`, và ba từ tìm của ⌘K; gõ ở ô lọc không đổi địa chỉ, tải lại là mất | mỗi lần lọc đổi, địa chỉ đổi tại chỗ (không thêm bước lịch sử): trạng thái ở `status=`, cột khác ở `filter=<trường>:<giá trị>` (lặp lại cho nhiều giá trị); tải lại hay mở đường dẫn ở thẻ khác ra đúng bộ lọc, đúng dải | `query-words.ts`, `filter-address.ts` (mới, thuần), `use-filter-address.ts` (mới), `inventory-grid.tsx`, `inventory/page.tsx` |
| Tên người không vào đường dẫn (L1) | Bảng hàng chưa có cột kiểu người | bộ ghi địa chỉ không bao giờ ghi lọc của cột kiểu người; bài đơn vị giữ điều ấy trên một cột người giả lập | `filter-address.ts` |
| Lọc không áp được (L2) | — | địa chỉ nêu một cột người xem không có trên lưới: bỏ lọc ấy, dải hiện chip «1 bộ lọc trong đường dẫn không áp được ở đây», bỏ được | `filter-address.ts`, `filter-strip.tsx` |
| Câu không có kết quả nêu bộ lọc đang bật | «Chữ bạn gõ ở ô lọc đầu cột không có trong dòng nào của vùng này.» | «Không có dòng nào khớp» + «Đang lọc: <các bộ lọc bằng lời>. Bạn bỏ bớt một bộ lọc hoặc bấm «Xoá lọc».»; lối thoát của khung giữ tên «Xoá lọc» theo bảng trạng thái đã ký, chạy cùng luật xoá với «Xoá tất cả»; lúc ấy dải chỉ còn chip (một nút xoá, không hai) | `region-state.tsx`, `grid-copy.ts` |
| Mục trạng thái ở cột thứ hai chỉ đổi cột của nó | bấm «Đang bán» mở `/inventory?status=Active`: lưới mở lại, mọi lọc khác mất | bấm một mục trạng thái chỉ thay lọc cột Trạng thái; lọc khác, sắp xếp, nhóm giữ nguyên; địa chỉ có `status=` cùng các `filter=` còn lại; mục sáng theo luật một mục sáng của 2d (có nơi đang chọn thì mục của nơi sáng) | `use-filter-address.ts` (qua `usePlaceChange().setPick`, như chọn nơi của 2d) |

## Lời của một bộ lọc (một nguồn: `filter-words.ts`)

Chip = «<Tên cột>: <lời>». Dải, câu không có kết quả, chip điện thoại cùng gọi một hàm thuần.

| Kiểu cột | Người gõ / chọn | Lời |
| -------- | --------------- | --- |
| chữ | `park` | «chứa “park”» |
| lựa chọn, trạng thái, có/không | một giá trị | nhãn của giá trị («Đang bán») |
| lựa chọn | nhiều giá trị | các nhãn nối bằng « hoặc » |
| số | `2-5`, `2..5`, `2 đến 5` | «từ 2 đến 5 <đơn vị>» |
| số | `<=5` / `<5` / `>=5` / `>5` | «đến 5» / «dưới 5» / «từ 5» / «trên 5» + đơn vị |
| số | `5`, `=5` / `!=5` | «bằng 5» / «khác 5» + đơn vị |
| số | nối bằng `và`, `hoặc` | các vế nối bằng « và », « hoặc » |
| ngày (số ngày đã qua) | `>14` / `<=7` / `2-5` | «hơn 14 ngày trước» / «trong 7 ngày qua» / «từ 2 đến 5 ngày trước» |
| số, ngày | luật chưa đọc được | «chưa đọc được “…”» (không lọc gì, như ô lọc hôm nay) |

Đơn vị: giá «tỷ»; khi vùng có tin thuê thì «tỷ (tin thuê: triệu)»; diện tích «m²»; số đếm không đơn vị. Số viết kiểu
Việt (dấu phẩy thập phân).

## Đường dẫn (một nguồn: `filter-address.ts`)

- `status=<A>,<B>`: lọc cột Trạng thái, giữ đúng từ và cách đọc của hàng 2a; ghi theo thứ tự nhãn.
- `filter=<trường>:<giá trị>`: mọi cột khác; cột lựa chọn lặp một tham số cho mỗi giá trị; cột chữ và số một tham số.
  Tên trường là tên của từ điển (`Listing.listPrice`, `custom.<mã>`); đổi tên về sau thì thêm một dòng vào bảng dịch
  đường dẫn cũ như `OLD_LINK_WORD` của hàng 1v.
- Một `filter=` trong địa chỉ thuộc đúng một trong sáu lớp (bài E8 đếm đúng sáu dòng này):

  | Lớp | Bộ ghi có ghi | Bộ đọc có áp | Đếm vào chip «không áp được» |
  |---|---|---|---|
  | trường lạ (không cột nào của sản phẩm) | không | không | có |
  | cột người xem không có trên lưới của mình | có, ở người có cột ấy | không | có |
  | thiếu dấu hai chấm | không | không | có |
  | giá trị rỗng | không | không | không |
  | luật số chưa đọc được do người gõ | có, đúng chữ đã gõ | đặt lại vào ô, ô và dải báo «chưa đọc được» như lúc gõ | không |
  | `status=` lạ | không | không (luật đã ký của 2a: bỏ, lưới không lọc) | không |

  «Lưới của người xem» là đúng bộ cột trang đưa cho lưới của người ấy, không phải danh sách cột của cả sản phẩm.
- Ba từ tìm của ⌘K (`unit`, `building`, `subdivision`) giữ nguyên nghĩa đã ký khi mở (L3). Từ lần ghi đầu tiên (bất kỳ
  bộ lọc nào đổi, khi không mở góc nhìn đã lưu), địa chỉ bỏ cả ba từ và mang đúng các bộ lọc đang bật: cột của chúng đi
  qua `filter=` hay `place=` như mọi cột, mỗi cột đúng một nguồn; xoá ô ấy thì địa chỉ không còn gì của cột ấy.
- `place=`: vẫn do `use-geo-place.ts` ghi; danh sách tên khớp trọn của Dự án, Toà không ghi vào `filter=`.
- Cột kiểu người: không bao giờ ghi (L1). Bảng hàng hôm nay không có cột kiểu người, nên chưa có mã mờ nào để ghi; cột
  người đầu tiên vào Bảng hàng mang theo mã mờ của nó (giới hạn đã biết, ghi ở hợp đồng).
- Đang mở một góc nhìn đã lưu (`view=`): không ghi lọc vào địa chỉ, như `place=` hôm nay; góc nhìn mở lại đúng như đã
  lưu, đổi chưa lưu hiện «đã đổi» (luật 2c, Hỏi-5). Hai lối khác — ghi `filter=` cạnh `view=`, hay đổi lọc thì rời góc
  nhìn — đều phải viết lại tiêu chí đã ký của 2c (AC-2, AC-4), nên vòng này bỏ có tên (OOS-7 của hợp đồng).
- Ghi bằng thay địa chỉ tại chỗ: nút «Lùi» không đi qua từng chữ đã gõ.

## Các hồ sơ đã ký có bài đổi kỳ vọng (dự kiến, S3 xác định danh sách đúng)

Nút «Xoá lọc» trên thanh công cụ rời đi (thành «Xoá tất cả» ở dải; lối thoát «Xoá lọc» của khung không có kết quả giữ
nguyên tên, nên công thức bài màn ở `tools/` không đổi) và chip điện thoại đổi chữ: 2a
`bang-hang-dung-tay-nhu-sheet`, 2b `bang-hang-the-dien-thoai`, 2c `luu-goc-nhin-cot-hai`, 2d `bang-hang-theo-dia-ly`, 2e
(ô lọc luôn hiện). Giữ nguyên `data-slot` (`clear-filters`, `phone-filter-chips`) và tên đọc «Bỏ lọc <cột>» để số bài
đổi ít nhất. Mỗi hồ sơ đổi bài: một dòng «sửa sau ký» và ghim lại một làn trước khi gộp, như lát 1.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Bảng hàng → gõ «<=5» ở ô lọc Giá chào → dải «Đang lọc: Giá chào: đến 5 tỷ» hiện, tiêu đề Giá chào có dấu,
  địa chỉ có `filter=` → chọn «Đang bán» ở cột thứ hai → dải thêm «Trạng thái: Đang bán», lọc giá giữ → chép địa chỉ gửi
  người khác → người ấy mở ra đúng hai bộ lọc (điểm ra: cùng tập dòng).
- Biên: không lọc nào (không có dải); đang mở góc nhìn đã lưu (dải vẫn hiện, địa chỉ chỉ có `view=`); đường dẫn nêu cột
  người xem không có (chip «không áp được»); luật số chưa đọc được (chip «chưa đọc được», ô báo như cũ).
- Lỗi & quay lại: lọc không còn dòng nào → câu không có kết quả nêu các bộ lọc → bỏ một chip, hay «Xoá lọc» của khung →
  lưới về; nơi ở cột thứ hai giữ.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ xem, lọc và sửa nhanh hàng của sàn trên lưới | thanh bên, cột thứ hai, ⌘K, đường dẫn được gửi / ngăn hồ sơ |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | khung chờ của lưới như hôm nay; chưa có dải «Đang lọc» | chờ / Huỷ |
| ST-inventory-empty | inventory | trạng thái trống của lưới như hôm nay; không ô lọc, không dải | Thêm căn / Nạp tệp |
| ST-inventory-error | inventory | lỗi của lưới như hôm nay; không dải | Thử lại |
| ST-inventory-no-results | inventory | hàng ô lọc và dải ở nguyên chỗ; thân lưới: «Không có dòng nào khớp», câu nêu các bộ lọc đang bật, «Xoá lọc» | bỏ một chip, «Xoá lọc», sửa luật ở ô |
| ST-inventory-dang-loc | inventory | dải «Đang lọc:» với chip bằng lời và «Xoá tất cả»; dấu ở tiêu đề cột đang lọc; «12 / 60 dòng»; dưới 768 dải chip nằm dưới hàng công cụ; luật số chưa đọc được: chip «chưa đọc được “…”» | bỏ một chip, «Xoá tất cả», lọc thêm |
| ST-inventory-loc-khong-ap-duoc | inventory | chip «1 bộ lọc trong đường dẫn không áp được ở đây» trong dải | bỏ chip |
| ST-inventory-ho-so-dang-tai | inventory | như hôm nay | — |
| ST-inventory-ho-so-khe-rong | inventory | như hôm nay | — |
| ST-inventory-ho-so-khe-da-dien | inventory | như hôm nay | — |
| ST-inventory-ho-so-loi | inventory | như hôm nay | — |
| ST-inventory-ho-so-khong-quyen | inventory | như hôm nay | — |
| ST-inventory-ho-so-khoa | inventory | như hôm nay | — |
| ST-inventory-ho-so-hai-nut-dien-thoai | inventory | như hôm nay | — |
| ST-inventory-ho-so-ban-nhap | inventory | như hôm nay | — |
| ST-inventory-ho-so-bo-ban-nhap | inventory | như hôm nay | — |
| ST-inventory-ho-so-dang-sua | inventory | như hôm nay | — |
| ST-inventory-ho-so-sua-loi | inventory | như hôm nay | — |
| ST-inventory-ho-so-bo-thay-doi | inventory | như hôm nay | — |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Dải chỉ hiện khi có ít nhất một chip; thứ tự chip theo thứ tự cột; chip dài xuống hàng, không cắt chữ.
- Nút bỏ của chip: tên đọc «Bỏ lọc <cột>»; vùng bấm 24 px từ 768, 44 px dưới 768 (luật vùng chạm của kho). Bỏ chip trả
  tiêu điểm cho chip kế, hết chip thì về ô lọc của cột vừa bỏ.
- «Xoá tất cả» là nút chữ (ghost), cuối dải; sau khi bấm tiêu điểm về ô lọc đầu tiên.
- Gõ ở ô lọc: lưới lọc ngay như hôm nay; địa chỉ đổi tại chỗ.
- Không chuyển động mới.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `DataRegion` | mở rộng | thêm dải, dấu tiêu đề, câu không có kết quả mang lời bộ lọc |
| `PhoneList` | mở rộng | chip điện thoại đọc cùng lời với máy tính |
| `RegionNoMatch` | mở rộng | nhận danh sách lời bộ lọc |
| `ColumnFilterCell` | mở rộng | một chiều cao cho mọi kiểu ô |
| `FilterStrip` | tạo (ghép `Badge`, `Button` của bộ kit) | chưa có dải lời bộ lọc nào ở kho; ghép từ phần có sẵn, không sửa tệp bộ kit |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail), nhóm khuôn `luoi` (`design/patterns/luoi.md`).
Căn cứ: Bảng hàng đã dựng theo khuôn Lưới (quyết định 0024); vòng này không đổi bố cục, chỉ thêm một dải dưới thanh công
cụ và lời cho bộ lọc.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ, Đầu khách, Trưởng nhóm |
| Việc chính | Đầu chủ xem, lọc và sửa danh sách hàng thay cho bảng tính |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | máy tính, điện thoại |
<!-- UX-SPEC-TEMPLATE>>> -->

## Luật sản phẩm chạm tới

Không chạm SP-1 (không truy vấn mới: lọc chạy trên các dòng lưới đã có), SP-3 (không gửi gì), SP-4 (không đụng trang
khách). Luật riêng tư của kho (không dữ liệu cá nhân trong tham số địa chỉ) giữ bằng AC về cột kiểu người.

## Ngoài vòng này

- Mã mờ cho lọc theo người: chờ cột người đầu tiên của Bảng hàng (hàng 13 `so-chu-nha` hay hàng sau).
- Dải thẻ trạng thái trên bảng và việc dời trạng thái khỏi cột thứ hai: hàng IA-3 (`cot-thu-hai-chi-noi-chon`).
- Lưu bộ lọc thành góc nhìn: đã có ở 2c, không đổi.
- Lọc vào đường dẫn cho màn Đã gửi và các màn Lưới khác: màn ấy tự nối khi cần; dải, dấu, lời dùng chung đã có sẵn.
