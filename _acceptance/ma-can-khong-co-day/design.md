# DT-9 `ma-can-khong-co-day` — thiết kế

Viết trên main `40202dc6`, dựa bản nháp của Mac Studio (22/12). Mọi nhận định về mã đã đọc lại trên commit này; chưa chạy
thử phần nào. Dữ liệu mẫu mang nhãn [MAU], mã dạng `MauThoiDai-LK-9M-101`.

## 1. Hôm nay

Đầu chủ có hàng ở dự án thấp tầng không chia dãy: mã căn gồm phân khu, loại nhà, mặt tiền và số. Danh mục chung chỉ nhận
căn có dãy, nên căn của dự án ấy không vào danh mục được, và căn chờ khớp của sàn nằm chờ mãi.

| Mã | Bộ đọc mã thấp tầng hôm nay | Ghi chú |
|---|---|---|
| `LK05-12`, `LK9M-101` | đọc ra dãy và số | giữ nguyên |
| `LK-101` | đọc thành dãy `LK`, số `101` | nhìn chữ không phân biệt được dãy với loại nhà |
| `MauThoiDai-LK-9M-101` | không đọc | ca của hàng này |
| `B12-07-08` | không đọc; bộ đọc căn hộ hiểu là toà `B12`, tầng 7 | ca giống mã căn hộ |

`LK-101` và `B12-07-08` là lý do máy không đoán từ hình dạng mã. Danh mục nói căn có dãy hay không.

Tra mã khi đã biết dự án không cần khuôn mới: bước tra mã gốc so cả mã, bất kể mấy phần (`src/modules/catalog/resolve.ts`).
Chỗ chặn là danh mục, và những chỗ đọc coi căn nào cũng có dãy:

| Chỗ | Điều xảy ra với căn không dãy |
|---|---|
| Bảng danh mục (`db/migrations/007`) | hai cột dãy bắt buộc, không ghi được |
| Tệp danh mục (`catalog-file.ts`) | chỉ có mục dãy (`rows`) |
| Cây nơi chốn (`geo-tree.ts`) | căn đếm ở dự án, phân khu không hiện; bộ lọc của nơi chỉ biết dự án và toà |
| Danh sách nơi (`inventory-view.ts`) | mọi căn không dãy của một dự án gộp làm một, mất phân khu |
| Nhóm theo Toà (`grid-view.ts`) | căn của mọi dự án dồn vào một nhóm «Chưa ghi» |
| Tóm tắt lần nạp, nhật ký quản trị (`unit-codes.ts`) | tên căn là chữ rỗng, vì ghép tên toà với số |
| Tin «báo sai căn» (`messages.ts`) | có dòng «Toà:» không có gì phía sau |
| Đoán loại hình (`field-set.ts`) | so tên toà của mọi căn trong dự án, gặp căn không toà thì hỏng |
| So giá (`compare-copy.ts`) | «Toà này chưa có căn cùng loại» dù căn không có toà |
| Căn chờ có dự án, mã giống căn hộ (`company-config/store.ts`) | không được tra lại trong dự án, nên không khớp |

## 2. Chỗ đứng của căn (Hỏi-1)

| | A. Căn đứng thẳng dưới phân khu, không có thì dưới dự án | B. Mỗi phân khu một dãy mặc định |
|---|---|---|
| Danh mục | hai cột dãy được để trống, thêm khoá giữ dự án và phân khu | không đổi bảng |
| Câu «xong khi» của lộ trình | đạt «không bịa ra cấp dãy» | trái câu ấy |
| Màn hình | sửa các chỗ ở bảng trên một lần | cây có thêm một mục «Không có dãy», hoặc mọi màn, tệp xuất phải nhớ giấu nó |
| Sau này | dự án chia dãy thì thêm dãy rồi gắn căn | phải tách dãy giả ra |

Hồ sơ viết theo A.

A chỉ nói về nhà trong dự án (chủ kho nêu và duyệt 22/12). Phần lớn nhà phố ngoài thị trường không có dự án lẫn dãy, và nhà nào
cũng có vị trí: tỉnh, phường, đường hay ngõ, số nhà, thửa đất. RESO xếp `SubdivisionName` ngang với số nhà và tên đường, không
đặt nhà dưới dự án. Nhà ngoài dự án là hàng riêng sau DT-9 và DT-6, dữ liệu của từng sàn. Hàng này không thêm chỗ nào
coi dự án là bắt buộc ngoài cột đã bắt buộc của bảng danh mục, và căn chưa có dự án vẫn chạy như hôm nay.

## 3. Danh mục

**Bảng, migration `068_can_khong_co_day.sql`:**

- `catalog_units.building_key` và `building_name` cho phép trống, và chỉ trống cùng nhau.
- Căn hộ vẫn bắt buộc có toà. Trục chỉ có khi có toà.
- Hôm nay dự án và phân khu của căn đúng là nhờ khoá trỏ qua dãy; Postgres bỏ qua khoá ghép khi một cột trống. Thêm hai
  khoá trỏ thẳng: căn → dự án, và căn → phân khu thuộc đúng dự án ấy.
- Không đổi quyền hay luật theo dòng. Danh mục là dữ liệu chung, vai API chỉ đọc.

**Tệp danh mục** thêm mục `units` ở gốc, cạnh `rows`; tệp cũ không có mục này vẫn đọc như trước:

```json
{ "project": { "slug": "mau-thoi-dai", "name": "[MAU] Thời Đại" }, "complexes": [], "rows": [],
  "units": [{ "code": "MauThoiDai-LK-9M-101", "number": "101", "complex": "…", "type": "Attached", "stories": 4 }] }
```

- `code` giữ nguyên chữ; mã gốc lưu là `<dự án>/<code>`. Nhận chữ, số, dấu chấm, gạch nối; không nhận `/`.
- `number` ghi riêng và phải là phần cuối của `code`. Máy không tự cắt: `…-12-05` có thể là số `05` hay `12-05`.
- Hai mã chỉ khác hoa thường, hoặc một mã ở `units` trùng một căn ở `rows`, là trùng: từ chối cả tệp.
- Căn đã có mà tệp mới nói khác về dãy: giữ như cũ, báo là khác.

**Khoá tự nhiên của căn (UPI)** giữ công thức hôm nay, dự án nối mã bằng gạch. Với mã nhiều phần, hai dự án có thể ra cùng
một khoá: dự án `mau` mã `thoi-1-2` và dự án `mau-thoi` mã `1-2`. Lệnh nạp hôm nay sẽ coi căn của dự án kia là căn đã có.
Nên lệnh nạp so dự án của căn đã có, khác thì từ chối cả lần nạp và nêu hai dự án. Khoá viết chữ thường, nên tệp sau chỉ
khác hoa thường vẫn là căn đã có. Mã đã nạp thì không đổi được trong hàng này: nạp sai mã thật thì mỗi căn thành hai. Không đổi công thức vì khoá đã phát ra
thì không đổi.

## 4. Tra mã và khớp căn chờ

- Biết dự án: chuẩn hoá mã gõ (hoa thường, khoảng trắng quanh gạch, gạch dài) rồi tra theo thứ tự có sẵn, mã riêng của sàn
  trước, mã gốc sau. Ra đúng một căn của dự án ấy.
- Chưa biết dự án: không trả căn thấp tầng nào, như luật hiện có. Mã là mã gốc của căn thấp tầng thì trả lời «cần dự án».
- Chưa biết dự án mà mã vừa là căn hộ của một dự án, vừa là căn không dãy của dự án khác: trả lời «cần dự án», không tự lấy
  căn hộ. Màn xem trước của lần nạp hỏi người, không tự gắn, vì căn đã khớp nhầm thì không gỡ được. Mã chỉ là căn hộ thì như cũ.
  Phép tra nhiều mã trả «không rõ» cho mã ấy, và màn xem trước đã có sẵn câu hỏi cho trường hợp đó, nên không sửa phần nạp tệp.
- `UNIT_CODE_FORMS` và `LOW_RISE_CODE` không thêm khuôn nào.
- Căn chờ đã có dự án tự khớp ở ba lúc đã có: gán dự án, nạp tệp, sau lần nạp danh mục.
- Mã giống căn hộ của căn chờ đã có dự án: `lookupManyInCompany` tra lại trong dự án của căn chờ, thay điều kiện «mã hai
  phần» bằng «sàn có căn chờ đã gán dự án mang mã ấy». Phần này làm cuối, sau khi NT-D vào main.

## 5. Màn hình

- **Bảng hàng:** căn hiện mã trọn; cột Phân khu và Dự án có giá trị; ô Toà trống.
- **Cây nơi chốn:** căn đếm ở phân khu, không có phân khu thì ở dự án. Phân khu có cả căn có dãy và căn không dãy thì mở ra
  đủ cả hai. Bộ lọc của nơi, phép nhận lại nơi từ bộ lọc, và địa chỉ của nơi cùng biết thêm cột Phân khu.
- **Nhóm theo Toà (Hỏi-3):** căn không có toà vào nhóm mang tên phân khu, không có thì tên dự án. Lưới nhận thêm một tuỳ
  chọn «tên nhóm khi ô trống»; lưới khác không truyền thì như cũ. Hai dự án có phân khu cùng tên thì tên nhóm kèm dự án.
  Cột Toà hẹp nên tên bị cắt: nút gập và «—» ở cột Toà, còn tên nhóm đứng cùng số dòng ở cột kế. Nhóm có toà giữ như cũ.
  Căn chờ khớp đã có dự án mà chưa ghi toà, căn hộ cũng vậy, sang nhóm tên dự án; chưa có dự án thì vẫn ở «Chưa ghi».
- **Hồ sơ căn:** đủ trường thấp tầng, không có dòng Dãy. So giá nói «Căn này không thuộc dãy nào nên chưa có căn để so».
- **Tìm:** gõ mã trọn, hoặc số trần, ra căn như luật hiện có.
- **Tin báo sai căn:** không có toà thì bỏ dòng Toà.
- **Phần gửi cho khách:** toà trống thì bỏ, không gạch thừa; mã căn vẫn không ra (SP-4). Kho chưa có trang khách; khi có, trang
  dùng cùng cửa dữ liệu công khai này.

## 6. Đường của căn (Hỏi-2)

Mỗi căn trong danh mục đã có cột tên đường, loại đường, bề rộng (DT-4). Căn không dãy đọc giá trị của chính nó, không có thì
trống. Không thêm cột, và tệp danh mục chưa nhận tên đường (OOS-4). Ô tên đường vì vậy
trống tới khi có hàng cho danh mục nhận nó. Loại đường và bề rộng thì Đầu chủ đã tự ghi được ở hồ sơ căn (DT-8).

## 7. Đổi ontology

- `Unit.buildingKey`, `Unit.buildingName` hết bắt buộc. `src/generated` sinh lại bằng `make gen`.
- Thêm luật `unit-without-row`: dự án, phân khu, dãy là các cấp quy hoạch, có thì ghi. Căn thấp tầng hay đất có thể không
  thuộc dãy nào; khi ấy nó đứng ở cấp sâu nhất đã biết. Căn hộ luôn có toà. Danh mục chung hôm nay chỉ giữ nhà trong dự án;
  nhà ngoài dự án nhận biết bằng địa chỉ và là việc của hàng riêng.
- Không thêm khái niệm hay nhãn. `Listing.buildingName` giữ nguyên: căn chờ không toà hôm nay đã mang chữ rỗng ở đó.
- Trang `wiki/entities/unit.md` và quyết định `wiki/decisions/0088-can-khong-co-day.md`.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Đầu chủ mở Bảng hàng → mở phân khu ở cây nơi chốn → chỉ còn căn của phân khu ấy → bấm mã → hồ sơ căn mở (điểm ra: hồ sơ căn)
- Biên: dự án không có phân khu; phân khu có cả căn có dãy và căn không dãy; căn chờ chưa có dự án
- Lỗi & quay lại: gõ mã không có trong danh mục → «không thấy» như hôm nay; mã thấp tầng chưa rõ dự án → chọn dự án rồi khớp

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Xem, tìm và mở căn không thuộc dãy nào như mọi căn thấp tầng | App Shell, ô ⌘K / hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | Khung lưới đang tải, như hôm nay | Chờ |
| ST-inventory-empty | inventory | Câu mời nạp tệp, như hôm nay | Nạp tệp hoặc thêm căn |
| ST-inventory-error | inventory | Câu lỗi và nút tải lại, như hôm nay | Tải lại |
| ST-inventory-no-results | inventory | Không dòng nào khớp bộ lọc, kèm chip đang lọc | Bỏ bớt lọc |
| ST-inventory-dang-loc | inventory | Mở phân khu không có dãy: chip Dự án và Phân khu, chỉ căn của phân khu ấy | Đọc, bỏ chip, mở nơi khác |
| ST-inventory-ho-so-khe-da-dien | inventory | Hồ sơ căn không dãy: mã ở tựa (trên điện thoại một dòng, cắt «…» khi dài), đủ trường thấp tầng, không dòng Dãy | Đọc, sửa, gọi chủ |
| ST-inventory-ho-so-goi-so-gia-trong | inventory | «Căn này không thuộc dãy nào nên chưa có căn để so» | Ghi giá đáy như thường |
| ST-inventory-dien-thoai | inventory | Thẻ căn: mã trọn, dưới là phân khu hoặc dự án, không gạch thừa | Bấm thẻ mở hồ sơ |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Nhóm theo Toà: thứ tự nhóm theo chữ như hôm nay, nhóm «Chưa ghi» ở cuối.
- Địa chỉ của nơi đã lưu trước đây vẫn mở đúng nơi ấy.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| DataRegion | mở rộng | Thêm một tuỳ chọn «tên nhóm khi ô trống»; mặc định không đổi |
| Cây nơi chốn của App Shell | dùng | Phân khu là một mục như mọi mục khác, không số |
| Hồ sơ căn | dùng | Khuôn đã bỏ dòng không có giá trị |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: Màn Bảng hàng đang chạy, nhóm khuôn «luoi»; hàng này không thêm màn nên không tra mẫu ngoài.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Xem, lọc và mở căn của dự án thấp tầng không chia dãy |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## 8. Tệp sẽ chạm

- `ontology/entities/Unit.yaml`, `src/generated/**` (sinh)
- `db/migrations/068_can_khong_co_day.sql`, `db/scripts/nap-danh-muc.ts`
- `src/modules/catalog/`: `catalog-file.ts`, `load-sql.ts`, `resolve.ts`, `unit-code.ts`, `read-units.ts`, `sample.ts`
- `src/modules/listings/`: `unit-codes.ts`, `field-set.ts`, `inventory-read.ts`, `messages.ts`, `ui/geo-tree.ts`,
  `ui/filter-address.ts`, `ui/inventory-rows.ts`, `ui/inventory-grid.tsx`, `ui/record-parts/compare-tab.tsx`,
  `ui/record-parts/compare-copy.ts`
- `src/components/candidate/`: `data-region.tsx`, `grid-view.ts`
- `src/app/(app)/inventory-view.ts`
- `src/modules/company-config/store.ts` — làm cuối, sau NT-D
- `tests/ma-can-khong-co-day*.test.ts`, `tests/db/ma-can-khong-co-day.db.test.ts`, `tests/e2e-db/ma-can-khong-co-day.spec.ts`,
  `tests/fixtures/danh-muc/khong-co-day*.json`
- `wiki/entities/unit.md`, `wiki/decisions/0088-can-khong-co-day.md`, `wiki/log/*-dt-9-*.md`

## 9. Thứ tự và rủi ro

- Thứ tự trên từng tệp, hai máy đã thống nhất 22/12:
  - `listings/inventory-read.ts`, `company-config/store.ts`, `src/generated/**`: NT-D → DT-9 → DT-11. Các tệp này làm cuối.
  - `catalog/load-sql.ts`, `db/scripts/nap-danh-muc.ts`: DT-9 → DT-11.
  - `candidate/data-region.tsx`: `tra-tieu-diem-khi-dong-o` → DT-9.
  - `listings/messages.ts` và phần chung với DT-6: DT-9 trước.
- Vì vậy hàng này vào bản chính sớm nhất sau NT-D, khoảng 23–24/12.
- Mã chỉ viết sau khi duyệt và sau khi BH-7 vào main. Hàng vào sau lấy main
  về và xử căn không có toà ở phần của mình.
- Chưa có danh mục thật của dự án nào như vậy: ba tệp ở `db/danh-muc/` chưa có căn nào. Chủ kho chỉ thấy kết quả trên hàng
  thật khi có tệp thật (Hỏi-4).
- Nới một cột bắt buộc: bộ kiểm kiểu bắt chỗ đọc qua kiểu sinh, câu SQL thì không. E4 dò câu SQL nối bắt buộc vào bảng dãy.
