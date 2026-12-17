# Thiết kế: thấp tầng trong danh mục và Bảng hàng (NT-G)

Hàng NT-G của lộ trình, đợt `nap-tep-1`, mã `TT1`–`TT3`, mốc «Ra mắt 21/12». Quyết định 0076 đưa thấp tầng vào MVP; NT-F
(hồ sơ `nap-tep-khai-niem-moi`, đã ký) đã đặt khái niệm và bốn cột thấp tầng của `catalog_units` (migration
033). Hàng này làm cho dữ liệu thấp tầng thật sự vào danh mục, hiện và lọc được trên Bảng hàng, và cho căn chờ khớp của sàn
khớp vào đó.

## Hiện trạng (đọc ở `main` fbc8067d)

- Danh mục chung chỉ có một đường ghi: `src/modules/catalog/load-sql.ts` (`catalogLoadStatements`), chạy dưới vai chủ bảng.
  Mọi lời gọi hôm nay là bộ mẫu MAU cho dev và bài kiểm (`tests/db/can-mau.ts`, `db/scripts/nap-mau*.ts`). Câu lệnh chèn căn
  không ghi bốn cột thấp tầng của 033. Không có đường nạp danh mục thật.
- Dãy là cấp toà (`ontology/entities/Building.yaml`: «a row is a Building, and its houses are its units»; NT-F Hỏi-1).
  Không có cột phân biệt toà với dãy.
- Mã căn: `src/modules/catalog/unit-code.ts` chỉ đọc khuôn ba phần toà-tầng-trục. Mã `LK05-12` không khớp khuôn nào. Bộ
  tra `resolve.ts` đi theo thứ tự mã của sàn → mã gốc của danh mục (của MỌI dự án, so phần sau dấu `/`) → bộ đọc khuôn.
- Căn chờ khớp (`company_pending_units`, migration 010) chỉ giữ mã, chữ toà, chữ căn; không có dự án. Khớp chỉ khi người bấm
  «Khớp với danh mục» (`matchPendingUnits`, `company-config/store.ts:561`) và khi lần nhập tra mã; khớp bằng mã một mình.
- Bảng hàng có tám cột (`INVENTORY_FIELDS`): Căn, Toà, Dự án, Trạng thái, Giá, Diện tích, Phòng ngủ, Xác nhận. Không có cột
  Phân khu. Lọc bằng ô dưới tiêu đề cột (khuôn `luoi`); cây nơi chốn (`place=`) dựng dự án → phân khu → toà từ danh mục.
- NT-B lưu cột «Phân khu» và «Dãy» của tệp vào trường riêng của sàn «cho tới khi danh mục có thấp tầng (NT-G)».

## Cách làm

### 1. Nạp danh mục thấp tầng (TT1)

- Một khuôn tệp danh mục công khai trong kho, `db/danh-muc/<dự án>.json`: dự án, phân khu (có thể không có), dãy, và mỗi căn
  một dòng gồm số căn, loại thấp tầng, số tầng, hoàn thiện, vị trí lô, diện tích. Không cột nào về người. Theo NT-F Hỏi-2
  (chủ kho duyệt 10/12): tệp công khai trong kho, nạp bằng `load-sql.ts` qua bước triển khai.
- Lệnh `make nap-danh-muc` đọc mọi tệp của `db/danh-muc/` (và chỉ thư mục ấy), kiểm khuôn TRƯỚC khi nối cơ sở dữ liệu, rồi
  chạy một giao dịch dưới vai chủ bảng: dự án, phân khu, dãy (một `catalog_buildings` mỗi dãy), căn (`floor` và `stack` để
  trống, `unit_number` = số căn, bốn cột thấp tầng điền), `property_sub_type` lấy từ luật `low-rise-type-sub-type` của NT-F
  (liền kề, shophouse → `Townhouse`; song lập, tứ lập, đơn lập → `Single Family Residence`) ở MỘT chỗ, và mã gốc
  `<dự án>/<DÃY>-<SỐ>` vào `catalog_aliases`. Nạp lần hai không thêm gì (`on conflict do nothing` như bộ mẫu).
- Tệp sai (loại thấp tầng lạ, mã trùng, dãy không có dự án, căn thấp tầng có tầng, cột lạ như số điện thoại) bị từ chối
  cả tệp, kèm dòng và lý do; không ghi byte nào.
- `load-sql.ts` thêm bốn cột thấp tầng vào câu chèn căn. Bộ mẫu căn hộ giữ nguyên từng căn.
- Bộ mẫu MAU thấp tầng nằm ở `tests/fixtures/danh-muc/mau-thap-tang.json`, ngoài `db/danh-muc/`, và chỉ bộ nạp mẫu của dev
  và bài kiểm đọc nó: đường nạp của triển khai không bao giờ tạo dự án MAU.
- Lệnh nạp có chạy ở bước triển khai (`make deploy`) và trên bản thật hay không: Hỏi-7.
- Dữ liệu thật của dự án sàn đầu tiên: Hỏi-2.

### 2. Mã căn dãy-số (TT1)

- `unit-code.ts` thêm khuôn thấp tầng hai phần `<DÃY>-<SỐ>` (dãy bắt đầu bằng chữ, số không có tầng). Khuôn ba phần của toà
  căn hộ không đổi; bảng ca cũ của `unit-code.test.ts` giữ nguyên kết cục.
- Luật mới: căn thấp tầng (căn danh mục có `floor` trống) chỉ được tra trong một dự án đã biết. Mã gốc
  `<dự án>/<mã>` và khuôn dãy-số đều lọc theo dự án. Không biết dự án thì mã thấp tầng không khớp căn nào — vì mọi dự án
  thấp tầng đều có `LK01-01`, khớp bằng mã một mình sẽ gắn căn của sàn vào dự án khác mà không ai thấy. Căn hộ giữ thứ tự tra
  cũ.

### 3. Bảng hàng lọc theo phân khu và dãy (TT2)

- Thêm cột «Phân khu» (`Listing.complexName`, RESO `ComplexName`, nhãn `Complex` đã có) vào Bảng hàng, ngay sau cột Xác
  nhận lúc, cột chuẩn cuối (chủ kho 17/12: «Dời cột»), để khối chép theo thứ tự cột cũ vẫn vào đúng cột. Hồ sơ căn giữ
  Phân khu cạnh Dự án. Ô lọc dưới tiêu đề như mọi cột (khuôn `luoi`). Giá trị lấy từ căn danh mục, hay từ căn danh mục mà
  căn chờ khớp đã khớp (đường mượn của hàng `can-cho-khop-muon-du-an`).
- Dãy đi trong cột Toà: ô lọc của cột ấy lọc được dãy. Chữ đầu cột: Hỏi-5. Có thêm cột Phân khu hay chỉ lọc qua cây nơi chốn: Hỏi-4.
- Dưới 768 px: ngăn Lọc có thêm Phân khu, lọc đang chạy là chip, như các cột khác.
- Cây nơi chốn (`place=`) đã dựng dự án → phân khu → toà từ danh mục; thấp tầng vào đó không cần mã mới, chỉ cần bài kiểm.

### 4. Căn chờ khớp thấp tầng tự khớp (TT3)

- Căn chờ khớp có thêm dự án (`company_pending_units.subdivision_key`, không bắt buộc, khoá sàn như bảng). Migration mới
  (số do giám sát cấp: 046).
- Phần «Căn chờ khớp» của màn Tuỳ chỉnh của sàn: cột Dự án, chọn nhiều dòng rồi «Gán dự án». Ghi qua `/api/v1`, trong
  `withCompany`. NT-D về sau điền sẵn dự án từ «Tệp này nói về đâu?».
- Máy tự khớp — không cần ai bấm «Khớp với danh mục» — ở ba lúc: khi sàn gán dự án; khi một lần nhập sau mang lại mã của căn chờ đã có dự án
  (tra mã qua `lookupManyInCompany` của `company-config`, không sửa module nhập); và sau mỗi lần nạp danh mục (lệnh nạp chạy lượt khớp cho từng sàn, mỗi sàn trong `withCompany` của sàn ấy, dưới vai ứng dụng).
  Khớp chỉ khi đúng một căn trong dự án ấy; không ra hay ra nhiều thì căn vẫn chờ. Khớp chỉ ghi khoá căn vào dòng của sàn;
  danh mục không đổi. Căn chờ chưa có dự án không bao giờ tự khớp, kể cả khi mã chỉ có ở một dự án của danh mục. Lần
  nhập đầu của một mã thấp tầng tạo căn chờ chưa có dự án như hôm nay. Phương án và giá: Hỏi-3; lượt khớp sau nạp trên
  bản thật: Hỏi-7.
- Sau khi khớp, dòng của căn ấy trên Bảng hàng mượn dự án, phân khu, dãy của danh mục (đường mượn đã có), nên ô lọc Phân
  khu và Toà bắt được nó.

### 5. Ontology, wiki

- `/ontology-add`: `PendingUnit.subdivisionKey` (ref Subdivision, không bắt buộc), `Listing.complexName` (RESO
  `ComplexName`, hiển thị chữ). Luật `pending-unit-matches-once` nói thêm: căn thấp tầng chỉ khớp trong dự án đã biết.
- Trang `wiki/entities/pending-unit.md`, `building.md`; một dòng nhật ký wiki.

## Phương án đã loại

- Dãy thành thực thể riêng: NT-F Hỏi-1 đã chốt dãy là cấp toà.
- Màn quản trị nạp danh mục: NT-F Hỏi-2 đã chọn tệp trong kho qua bước triển khai.
- Dựng danh mục từ tệp của sàn (đẩy căn chờ khớp lên danh mục): trái luật «không sàn nào sửa danh mục» (hàng 7e).
- Khớp thấp tầng bằng mã một mình trên cả danh mục: lối B của Hỏi-3.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Đầu chủ mở Bảng hàng → gõ tên một phân khu ở ô lọc cột Phân khu → gõ «LK05» ở ô lọc cột Toà → lưới còn các căn dãy LK05
  của phân khu ấy (điểm ra: mở hồ sơ một căn).
- Suôn sẻ (căn chờ): Đầu chủ, Trưởng nhóm hay Quản trị sàn mở Tuỳ chỉnh của sàn › Căn chờ khớp → chọn các căn → «Gán dự án» → chọn dự án → các căn
  có trong danh mục đổi sang «Đã khớp» với tên dự án và ở lại lưới (Hỏi-8, Cổng 1 ngày 15/12), đếm «đã khớp N, còn chờ M».
- Biên: căn chờ chưa khớp có ô Phân khu trống; lọc theo phân khu không bắt nó. Dự án chưa có trong danh mục: gán được, căn
  vẫn chờ, khớp sau lần nạp danh mục kế.
- Lỗi & quay lại: gán dự án lỗi mạng → dòng giữ nguyên, thông báo lỗi, bấm lại.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ xem và lọc hàng theo phân khu và dãy như bảng tính | Thanh bên «Bảng hàng» / hồ sơ căn |
| Company layer (company-layer) | Người giữ hàng gán dự án cho căn chờ khớp để máy khớp vào danh mục | Thanh bên «Tuỳ chỉnh của sàn» / Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-dang-loc | inventory | Ô lọc Phân khu và Toà có chữ, đầu cột đánh dấu đang lọc, đếm dòng còn lại | Thêm ô lọc, xoá lọc |
| ST-inventory-no-results | inventory | Lọc Phân khu × Toà không còn dòng: lời «Không có căn khớp bộ lọc» và nút xoá lọc | Xoá lọc |
| ST-inventory-loc-khong-ap-duoc | inventory | Đường dẫn mang phân khu không có trong hàng của sàn: giữ ô lọc, báo không áp được | Sửa hay xoá ô lọc |
| ST-inventory-dien-thoai | inventory | Dưới 768 px: ngăn Lọc có Phân khu; lọc đang chạy là chip | Bỏ chip |
| ST-inventory-nhieu-toa | inventory | Nhiều dãy của một phân khu trên một lưới, cột Toà mang mã dãy | Lọc theo dãy |
| ST-inventory-loading | inventory | Như cũ; cột Phân khu hiện khung chờ như các cột khác | Chờ |
| ST-inventory-empty | inventory | Như cũ (sàn chưa có căn); cột Phân khu có mặt, không ô lọc nào áp | Thêm căn hay nhập tệp |
| ST-inventory-error | inventory | Như cũ; ô lọc giữ chữ để thử lại | Tải lại |
| ST-company-layer-loading | company-layer | Như cũ; phần Căn chờ khớp hiện khung chờ, nút «Gán dự án» tắt | Chờ |
| ST-company-layer-empty | company-layer | Phần Căn chờ khớp không còn căn chờ: lời như cũ, không có thanh chọn | Mở Bảng hàng |
| ST-company-layer-error | company-layer | Gán dự án lỗi: các dòng giữ nguyên và đang chọn, lời báo lỗi, nút «Gán dự án» bấm lại được | Bấm lại |
| ST-company-layer-no-results | company-layer | Như cũ (tìm trong phần không ra căn) | Xoá ô tìm |
| ST-company-layer-chon-nhieu | company-layer | Phần Căn chờ khớp có dòng được chọn: ô chọn hiện ở mọi dòng, thanh chọn dưới thanh công cụ đếm «N căn đã chọn», nút «Gán dự án» và «Bỏ chọn» | Bấm «Gán dự án», chọn dự án, Lưu; hay Bỏ chọn |
| ST-company-layer-vua-khop | company-layer | Sau khi gán: dòng báo «Đã khớp N căn, còn chờ M», ô chọn bỏ hết, thanh chọn tắt, lưới đọc lại: căn khớp đổi sang «Đã khớp», cột Dự án có tên dự án | Mở Bảng hàng, hay gán tiếp các căn còn chờ |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- So chữ ở ô lọc: bỏ dấu, «đ» như «d» (khuôn `luoi`). Ô lọc cộng dồn với ô lọc cột khác và với `place=`.
- Bộ lọc giữ trong đường dẫn (`filter=Listing.complexName:<giá trị>`) và trong góc nhìn đã lưu.
- «Gán dự án» theo đúng quyền của «Khớp với danh mục» (`matchPendingUnits`: Đầu chủ, Trưởng nhóm, Quản trị sàn); Đầu khách chỉ xem. Lệnh mới `assignPendingUnitProject` khai trong `ontology/actions.yaml`.
- Phần Căn chờ khớp có thêm cột Dự án (trống hay tên dự án), ô chọn từng dòng và nút «Gán dự án» trên thanh chọn khi có
  dòng được chọn; sau khi gán, dòng báo «Đã khớp N căn, còn chờ M» và các căn khớp ở lại lưới với «Đã khớp» và tên dự án (Hỏi-8). Hai trạng thái này
  (chọn nhiều dòng, vừa khớp) chưa có trong sổ màn `design/screens/company-layer.yaml`: S3 thêm chúng vào sổ, sau khi giám
  sát đợt cho mở vùng `design/screens/`; khi ấy bảng trạng thái ở trên thêm hai hàng tương ứng.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Cột và ô lọc của lưới Bảng hàng | dùng | Cột Phân khu là một cột nữa của `INVENTORY_FIELDS` |
| Ngăn Lọc điện thoại | dùng | Đọc cùng danh sách cột lọc được |
| Bảng phần Căn chờ khớp + nút hàng loạt | ghép | Cột Dự án và nút theo khuôn nút của phần ấy (`MatchButton`) |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: luồng hiển nhiên — Bảng hàng là màn mẫu của khuôn `luoi` (lưới bên trái, hồ sơ căn bên phải); hàng này chỉ thêm một
cột lọc và một thao tác hàng loạt ở phần đã có, không đổi bố cục.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ (lọc, gán dự án); Trưởng nhóm, Quản trị sàn (gán dự án) |
| Việc chính | Xem và lọc hàng thấp tầng theo phân khu và dãy thay cho bảng tính |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
