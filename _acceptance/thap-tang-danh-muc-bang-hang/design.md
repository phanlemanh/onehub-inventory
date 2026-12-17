# Thiết kế: danh mục thấp tầng, lọc Bảng hàng theo phân khu và dãy, căn chờ thấp tầng khớp vào danh mục

Hàng NT-G của lộ trình (`docs/plan/lo-trinh.json`, mã phạm vi TT1–TT3 ở `docs/plan/pham-vi-nap-tep-1.md`), quyết định
[0076](../../wiki/decisions/0076-thap-tang-vao-mvp.md). Giám sát đợt studio giao cho dãy U (G-1012-38).

## Vấn đề

Danh mục dùng chung hôm nay chỉ có căn hộ trong toà. Sàn bán liền kề, shophouse, biệt thự thì có ba chỗ hở:

1. **Không có lối nạp danh mục thật.** `catalogLoadStatements` (`src/modules/catalog/load-sql.ts`) chỉ nhận danh mục mẫu,
   và chỉ bài kiểm cùng lệnh nạp mẫu gọi nó. Danh mục của một dự án thấp tầng thật không có đường nào vào.
2. **Bảng hàng không lọc được theo dãy.** Căn thấp tầng không có trong danh mục, nên cây ở cột thứ hai không có phân
   khu hay dãy nào của thấp tầng.
3. **Căn chờ thấp tầng không bao giờ khớp.** Mã kiểu `LK1-05` không qua được bộ đọc toà-tầng-trục
   (`src/modules/catalog/unit-code.ts`). Nó chỉ khớp được qua mã gốc, mà danh mục chưa có mã gốc nào của thấp tầng.

## Điều kiện của lộ trình và chỗ giao

`bat_khi` của NT-G có năm điều kiện. Hàng này giao đủ cả năm mà không cần migration:

| Điều kiện trong `bat_khi` | Giao ở đâu | Bằng gì |
|---|---|---|
| Danh mục dùng chung có dãy và căn thấp tầng, mã dạng dãy-số, không có tầng | Hàng này (AC-1, AC-9) | Dãy lưu ở `catalog_buildings`. Căn lưu ở `catalog_units` với `floor` và `stack` trống, `property_sub_type` là `Townhouse` hoặc `Single Family Residence`. Mã gốc `<dự án>/<dãy-số>` lưu ở `catalog_aliases`. Mọi cột ấy đã có từ migration 007. |
| Bảng hàng lọc theo phân khu và dãy | Hàng này (AC-5) | Cây địa lý có sẵn (dự án › phân khu › toà) |
| Căn chờ thấp tầng khớp vào danh mục mà sàn không phải nhập lại | Hàng này (AC-6, AC-7) | Nút «Khớp với danh mục» có sẵn: sàn bấm một lần sau khi nạp (Hỏi-1) |
| Căn hộ đang có không đổi | Hàng này (AC-4) | Lệnh nạp chỉ thêm dòng, `on conflict do nothing` |
| Bộ kiểm cách ly vẫn xanh | Hàng này (AC-8 và `make check`) | Lệnh nạp chỉ ghi các bảng dùng chung |

Theo khuyến nghị Hỏi-4, các phần sau sang **hàng kế**, chạy sau khi #268 (NT-F) vào main:

- bốn thuộc tính thấp tầng của NT-F (số tầng, hoàn thiện, vị trí lô, loại thấp tầng);
- luật `low-rise-type-sub-type`;
- migration 033 (hàng kế giữ số này);
- phần mở rộng tương ứng của khuôn nguồn danh mục.

Các phần ấy không nằm trong `bat_khi` của NT-G. Hàng kế được thêm vào lộ trình bằng một PR riêng, sau khi chủ kho chọn.

## Cách làm

### Lệnh nạp danh mục thật

- **Tệp mới `db/scripts/nap-danh-muc.ts`.** Cách dùng: `npx tsx db/scripts/nap-danh-muc.ts <tệp.json> <cơ sở dữ liệu>`.
  - Lệnh đọc **một tệp theo khuôn nguồn danh mục v1** (`docs/contracts/catalog-source/v1.schema.json`, quyết định 0065).
    Khuôn ấy đã nhận căn không có `floor` và không có `stackKey`.
  - Lệnh nối bằng vai chủ bảng, như `db/scripts/nap-mau-dev.ts`.
- **Phần thuần của lệnh nằm ở `src/modules/catalog/`.**
  - Một hàm đọc tệp, kiểm khuôn bằng `zod`, và từ chối khi có bất kỳ lỗi nào. Lỗi nêu chỉ số mục và trường. Kiểm thêm
    các ràng buộc liên mục: mọi `parentSlug`, `nodeSlug`, `buildingKey` và `objectKey` đều phải trỏ tới một mục có trong
    tệp hoặc đã có trong danh mục.
  - Một hàm chuyển lô thành dữ liệu mà `catalogLoadStatements` nhận. Kiểu vào của `catalogLoadStatements` mở từ
    `SampleCatalog` ra một kiểu chung mà danh mục mẫu vẫn thoả, nên lệnh nạp mẫu không đổi.
- **Chỉ thêm, không sửa.** Mục trùng khoá với dòng đã có mà khác giá trị, hay mục mang trạng thái khác `active`, làm lệnh
  từ chối cả tệp và nêu khoá. Lệnh không bỏ qua im lặng và không sửa dòng có sẵn (sổ, dòng chỉ-thêm).
- **Nối bằng vai chủ bảng** như `nap-mau-dev.ts`, vì vai API chỉ đọc danh mục. Việc này khớp dấu hiệu của SP-1, nên
  thành câu Hỏi-5. Lệnh chỉ ghi năm bảng danh mục không có `company_id`, AC-8 giữ.
- **Cả tệp ghi trong một giao dịch.** Một câu lỗi thì không dòng nào vào bảng. Chạy lại cùng tệp thì không thêm gì,
  vì mọi câu đã là `on conflict do nothing` hoặc `where not exists`.
- **Lệnh in số nút, số dãy, số căn và số mã gốc mới thêm.** Mỗi số nằm trên một dòng riêng: `nút: <n>`, `dãy: <n>`,
  `căn: <n>`, `mã gốc: <n>`. Lệnh không in nội dung căn.
- **Suy các giá trị khuôn không chở.**
  - `property_type` là `Residential`, hoặc `Land` khi `propertySubType` là `Unimproved Land`.
  - `subdivision_key` và `complex_key` của toà và căn suy từ `nodeSlug` của toà.
  - `upi` của căn suy từ `upi` của toà và `subId`, theo cách migration 007 ghi cho căn mẫu.

### Dãy là toà

Dãy lưu như một toà dưới phân khu, theo cách NT-F định nghĩa dãy. Không có bảng mới hay cấp nút mới. Cây của Bảng hàng
(`src/modules/listings/ui/geo-tree.ts`) xếp toà dưới phân khu và lọc toà theo tên trong ô lọc Toà, nên **không tệp nào
ở `src/modules/listings/**` phải sửa** để lọc theo phân khu và dãy. Nếu khi làm (S3) đo ra phải sửa một tệp ở đó, máy
xin G mở vùng trước khi viết (luật 31).

### Khớp căn chờ

Mã căn thấp tầng khớp qua mã gốc mà lệnh nạp ghi. Phép so hiện có của `resolve.ts` đã nối mã trần với mã gốc có tiền tố
dự án — `upper(value) = $1 or upper(split_part(value, '/', 2)) = $1` — sau khi cắt khoảng trắng và đổi chữ hoa. Vì vậy
`LK1-05` gặp `<dự án>/LK1-05` mà **không sửa `resolve.ts`**. Không thêm khuôn đọc dãy-số: «A1-12» đọc được thành hai
nghĩa.

Mã có ở hai dự án trả hai căn, nên căn chờ vẫn chờ. Đó là luật có sẵn của `matchPendingUnits`.

Căn chờ đã khớp hiện ở Bảng hàng dưới dự án và phân khu của căn danh mục nhờ hàng `can-cho-khop-muon-du-an` của dãy C.
Hàng ấy đã thông máy, chưa vào main. AC-6 đo phần Bảng hàng sau khi nó vào main.

## Tệp sẽ chạm

- Thêm: `db/scripts/nap-danh-muc.ts`, `tests/db/thap-tang-danh-muc-bang-hang.db.test.ts`,
  `tests/e2e-db/thap-tang-danh-muc-bang-hang.spec.ts`. G đã duyệt ba tệp này ở U-9.
- Thêm trong `src/modules/catalog/`: `catalog-source.ts` (đọc, kiểm khuôn, chuyển lô) cùng bài kiểm đơn vị của nó.
- Sửa trong `src/modules/catalog/`: `load-sql.ts` (kiểu vào chung), `server.ts` (mở cửa lệnh nạp nếu cần), `index.ts`
  (xuất kiểu).
- Không chạm: `src/modules/listings/**`, `db/migrations/**`, `db/tests/cach-ly.sql`, `ontology/**`, `wiki/entities/**`.
  Hai trang wiki `unit.md` và `building.md` sửa sau khi #268 vào main (G, U-9).

## Đặc tả UX

Hàng không thêm màn, nút hay chữ nào. Hai bề mặt sẵn có nhận dữ liệu mới.

- **Bảng hàng, cột thứ hai (cây nơi chọn).**
  - Dự án thấp tầng hiện như mọi dự án. Dưới nó là phân khu, dưới phân khu là các dãy.
  - Bấm phân khu thì lưới chỉ còn tin của các dãy trong phân khu ấy. Bấm dãy thì lưới chỉ còn tin của dãy ấy.
  - Trạng thái rỗng, đang tải và lỗi theo `design/states.md` như hiện nay. Một dãy không có tin nào thì không hiện,
    vì cây dựng từ các dòng đã đọc (SP-1).
- **Ô lọc Toà của lưới** liệt kê tên dãy cạnh tên toà. Tiêu đề cột vẫn là «Toà». Sàn chọn nhãn «Dãy» qua nhãn khác mà
  NT-F thêm, không qua hàng này.
- **Màn Tuỳ chỉnh của sàn, thẻ căn chờ khớp.** Nút «Khớp với danh mục» như cũ. Sau khi danh mục có căn thấp tầng, một
  lần bấm khớp các căn chờ có mã trùng mã gốc.

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ xem và lọc hàng của sàn; nay gồm cả căn thấp tầng theo phân khu và dãy | Từ App Shell, hay một đường dẫn mang `place=` của một dãy / tới hồ sơ căn |

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | Như hiện nay; cây và lưới chờ lời đọc | Chờ |
| ST-inventory-empty | inventory | Sàn chưa có tin nào: không cây thấp tầng | Nhập tệp hay thêm căn |
| ST-inventory-error | inventory | Như hiện nay | Tải lại |
| ST-inventory-no-results | inventory | Một dãy đã chọn mà bộ lọc khác loại hết tin của nó: lưới rỗng có lời gỡ lọc | Bỏ bớt bộ lọc |
| ST-inventory-dang-loc | inventory | Dải lọc nêu phân khu hay dãy đang chọn; dãy sáng trong cột thứ hai | Chọn dãy khác hay «Tất cả hàng» |
| ST-inventory-loc-khong-ap-duoc | inventory | Đường dẫn mang `place=` của dãy không còn tin: như nơi lạ hiện nay | Chọn nơi khác |
<!-- UX-STATE-TABLE>>> -->

Các trạng thái khác của màn (hồ sơ, sửa nhanh, bản nháp) không đổi theo hàng này.

Bước thiết kế giao diện (S1-D) bỏ qua: hàng không vẽ bề mặt mới (dòng sổ `descope`).

## Không gian phủ (morphological-scan)

Chân sản phẩm: đào kho, gồm 0076, `pham-vi-nap-tep-1.md`, migration 007 và 010, `resolve.ts`, `geo-tree.ts`.

Chân ngành:

- `[NGÀNH: RESO Data Dictionary 2.1]`: BuildingName, PropertySubType Townhouse và Single Family Residence, ComplexName.
- Sản phẩm cận kề: bài của Sapo về phần mềm quản lý bất động sản lọc theo khu vực, loại hình và trạng thái.

Lượt tìm sản phẩm quản lý bảng hàng có lọc theo dãy không ra tên nào đúng loại. Vì thế cấp «dãy» là
`[GIẢ ĐỊNH: chưa có chuẩn ngành đúng loại]` và chờ chủ kho gạch.

Trục:

- **A. Lô nạp:** mới · nạp lại · sai khuôn · trỏ tới nút hay toà không có · trạng thái merged/split/retired.
- **B. Mã căn của sàn so với mã gốc:** trùng · khác chữ hoa hay khoảng trắng · khác số 0 đầu (`LK1-5`) · có ở hai dự
  án · không có.
- **C. Bề mặt:** bảng danh mục · lệnh nạp · cây cột thứ hai · ô lọc Toà · nút Khớp · dữ liệu của sàn.
- **D. Loại căn:** căn hộ đang có · liền kề và shophouse (`Townhouse`) · song lập, tứ lập, đơn lập
  (`Single Family Residence`) · lô đất (`Unimproved Land`).

Core (vào hợp đồng):

- A-mới × D-thấp tầng: AC-1
- A-nạp lại: AC-2
- A-sai khuôn, trỏ hỏng, trùng khoá khác giá trị, trạng thái khác active: AC-3
- D-căn hộ không đổi: AC-4
- C-cây và ô lọc: AC-5
- B-trùng, qua nút Khớp: AC-6
- B-khác chữ hoa, có ở hai dự án, không có: AC-7
- C-dữ liệu của sàn không bị ghi: AC-8
- tệp thật: AC-9

Later:

- B-khác số 0 đầu;
- bốn thuộc tính NT-F (hàng kế).

Never:

- khuôn đọc dãy-số: đọc được hai nghĩa;
- tự khớp khi mở Bảng hàng: ghi ngầm khi đọc, Hỏi-4 của hàng 7e.

## Cách đo

- **E1 (AC-1, AC-2, AC-3, AC-4, AC-8): bài DB.** Gọi lệnh nạp thật (hàm của `catalog-source.ts` cùng
  `catalogLoadStatements`) trên một lô viết sẵn trong bài. Lô có một dự án, hai phân khu, ba dãy và chín căn thấp tầng
  thuộc đủ ba loại. Bài đo trên Postgres của dãy U.
- **E2 (AC-3): chạy chính lệnh `db/scripts/nap-danh-muc.ts`.**
  - Lô tốt: thoát 0.
  - Bảy lô hỏng, mỗi lớp lỗi một lô: thoát khác 0, và không bảng danh mục nào thêm dòng.
- **E3 (AC-6, AC-7): bài DB.** Căn chờ nhập qua `/api/v1/imports` thật. Khớp bằng `matchPendingUnits` thật. Đọc bằng
  `readInventory` thật.
- **E4 (AC-5, AC-6): bài trình duyệt** `tests/e2e-db/thap-tang-danh-muc-bang-hang.spec.ts`, bốn khổ. Căn chờ của bài
  nhập qua handler `/api/v1/imports` thật rồi khớp bằng `matchPendingUnits` thật, không chèn tay. Lệnh `anh` chụp ảnh
  cho `ui-check` E5.
- **E6 (AC-9): lệnh nạp chạy trên tệp danh mục thật** chủ kho đưa, trên cơ sở dữ liệu thử dùng một lần. Tệp không vào
  kho, nên CI không chạy được E6 (`status: not-run`). Lượt chấm S4 chạy E6 bằng tay và so ba số: số dãy, số căn
  mà chủ kho nêu cho nguồn gốc · đếm trên tệp khuôn v1 · lệnh in ra. Bằng chứng chỉ ghi các con số, không ghi nội dung căn.

## Ràng buộc của đợt

- Vùng: `_acceptance/thap-tang-danh-muc-bang-hang/**`, `src/modules/catalog/**`, `db/migrations/033_*`, cùng ba tệp G
  duyệt ở U-9.
- Mã chạm khái niệm của NT-F chờ #268. Hàng này, nếu chủ kho theo khuyến nghị Hỏi-4, không chạm khái niệm nào của NT-F.
- Ngày 14/12 không nằm trong mốc «Bỏ Sheet» của lộ trình. Phần giao ở bảng trên kịp 14/12 khi:
  - Cổng Phạm vi duyệt trong hôm nay;
  - hàng của dãy C vào main trước lượt chấm S4;
  - chủ kho đưa tệp danh mục thật trước S4.

  Ghi danh mục vào staging và production là bước riêng sau khi gộp, theo lời chủ kho.
