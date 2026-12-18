# Bản thiết kế: khai-niem-dat-duong-dia-chi (DT-4)


## 1. Việc và ranh giới

Hàng nền, theo nếp NT-F. Hàng chỉ khai khái niệm: từ điển, nhãn, thực thể, loại con, kiểu sinh và trang thực thể. Không
có màn, cửa ghi hay hành vi người dùng thấy. Bảng chỉ đổi khi Hỏi-4 chọn (a).

Hàng sau đọc từ đây:
- DT-5: dự án chờ khớp.
- DT-7: bộ trường theo loại hình.
- DT-8: đất và đường trên tin, kèm nguồn.
- BHH1, BHH2: tên đường, cột Đường.
- 3i: cột Loại hình.

## 2. Bảng đối chiếu RESO DD 2.1

Ngày 18/12 người phản biện đã đọc trên dd.reso.org bốn trường: `RoadFrontageType`, `BuildingAreaTotal`, `CrossStreet`,
`RoadSurfaceType`. Sáu tên còn lại (`StreetName`, `StreetNumber`, `LotSizeArea`, `LotSizeDimensions`, `FrontageLength`,
`FrontageType`) đã đọc trên dd.reso.org ngày 18/12, khi kiểm mã căn và dãy cho chủ kho (`nhap-dt4/kiem-ma-can-day.md`), cùng `UnparsedAddress`.

| Khái niệm | Tên mã | Cấp | RESO | Không nhầm với |
|---|---|---|---|---|
| Dự án chờ khớp | `PendingSubdivision` | thực thể của sàn | của ta | `SubdivisionName` (tên dự án trong danh mục chung) |
| Diện tích đất | `lotSizeArea` | căn | `LotSizeArea` | `LivingArea` (diện tích ở, ô «Diện tích» hiện có) |
| Diện tích sàn | `buildingAreaTotal` | căn | `BuildingAreaTotal` | `LivingArea`; diện tích chiếm đất của nhà |
| Mặt tiền | `lotWidth` | căn | của ta; khi xuất ghép `LotSizeDimensions` | `FrontageLength` (trong RESO là chữ mô tả) |
| Chiều sâu | `lotDepth` | căn | của ta; khi xuất ghép `LotSizeDimensions` | `LotSizeDimensions` (chuỗi tự do) |
| Hình dạng lô | `lotShape` | căn | của ta | `LotFeatures` (danh sách đặc điểm) |
| Tên đường | `streetName` | dãy, căn ghi đè | `StreetName` | `CrossStreet` (đường cắt gần nhất, để chỉ lối) |
| Loại đường | `roadFrontageType` | dãy, căn ghi đè | `RoadFrontageType` (một giá trị; hai giá trị RESO, hai giá trị địa phương) | `FrontageType` (loại mặt tiền giáp nước), `RoadSurfaceType` (chất mặt đường) |
| Độ rộng đường | `roadWidth` | dãy, căn ghi đè | của ta | lộ giới pháp lý |
| Số mặt thoáng | `openSides` | căn | của ta | vị trí lô của ta (`lotPosition`, NT-F); RESO không có trường số mặt thoáng |
| Số nhà | `streetNumber` | căn | `StreetNumber` | `UnitNumber` (số căn trong toà, mã lô) |
| Địa chỉ của căn | `UnparsedAddress` | khái niệm từ điển | `UnparsedAddress` (ta ghép từ số nhà và tên đường, không lưu riêng) | một trường địa chỉ lưu riêng; khoá của căn (`unitKey`) |
| Thấp tầng; Căn hộ và Đất nền không là khái niệm mới | loại con `LowRise` (khái niệm mới, có mục glossary); `Apartment` và `Land` dùng lại khái niệm có sẵn `SubTypeCondominium` («Căn hộ») và `SubTypeLand` («Đất»), không thêm mục glossary | căn | ghép từ `PropertySubType` | `PropertyType` (Residential, Land) |

## 3. Mô hình

### Dự án chờ khớp

- Tên `PendingSubdivision`, không phải `PendingComplex`. Ở kho này `Subdivision` là dự án và `Complex` là phân khu
  (`ontology/entities/Subdivision.yaml`, `Complex.yaml`). Giám sát đã khai vùng `PendingComplex.yaml`, nên phải đổi tên
  khi mở hàng.
- Thuộc tính: `id`, `companyId` (bắt buộc), `name` (bắt buộc, chữ sàn gõ, tối đa 120), `subdivisionKey` (trỏ
  `Subdivision`, đặt khi khớp), `matchedAt`, `createdAt`, `retiredAt`.
- `PendingUnit` không đổi ở hàng này. Liên kết căn chờ với dự án chờ là một cột trên bảng của sàn
  `company_pending_units`, và `tests/lop-rieng-ontology.test.ts` (chạy trong `make test`) đòi tập cột bằng tập thuộc
  tính. Vì vậy DT-5 thêm cả thuộc tính lẫn cột, cùng chỗ với luật theo dòng (SP-1). DT-5 cần được mở
  `ontology/entities/PendingUnit.yaml`.
- Luật `pending-subdivision-one-spelling` nói hai điều:
  - một sàn có một dự án chờ khớp cho một cách viết đã chuẩn hoá (bỏ dấu, gộp khoảng trắng, chữ thường);
  - khớp một lần thì mọi căn chờ trỏ nó mang dự án danh mục.
- Chữ của sàn ở lại trên chính dòng đã khớp làm tên gọi riêng của sàn cho dự án ấy, nên `CompanyCatalogAlias` không đổi.
  Thêm `subdivisionKey` vào bảng ấy sẽ thêm một cột nữa cho bài E13.
- Vòng đời: `later: "Roadmap row DT-5"` cho thêm, xem, sửa, gỡ.
- Quan hệ: `Company holds_pending_subdivisions`; `PendingSubdivision matched_to Subdivision`. Quan hệ với căn chờ đến ở
  DT-5.
- Module chủ: `company-config`, như `PendingUnit`. Nếu `architecture/modules.yaml` cần dòng thực thể thì xin thêm vùng.

### Đất, đường, số nhà

- Thuộc tính và cấp theo bảng §2. Mọi thuộc tính không bắt buộc. Cột số có `min: 0`; `openSides` có `min: 1, max: 3`.
- Mặt tiền, chiều sâu và độ rộng đường đo bằng mét. Ở hàng này chúng khai `display: none`. Không kiểu sẵn có nào hiện đúng:
  - `area` in «m²», sai đơn vị;
  - `count` làm tròn 5,5 thành 6;
  - `text` mất thứ tự sắp xếp.
- Kiểu mét (`length`) để DT-8 thêm, vì nó chạm nhiều tệp:
  - `design/column-types.json`;
  - `formatByKind`, `editModeFor`, `filterModeFor`;
  - `filter-words.ts`;
  - bảng `EDIT_MATRIX` của `tests/behavior.test.tsx`.

  DT-8 là màn đầu tiên hiện ba trường này, nên việc ấy không nằm trên đường găng DT-4 → DT-5 → DT-6.
- Luật `street-of-row`: đường của dãy (tên, loại, độ rộng) áp cho mọi căn trong dãy; căn chỉ ghi khi khác dãy. Màn đọc giá
  trị của căn trước, của dãy sau (DT-8).

### Địa chỉ

- Không lưu trường địa chỉ. Địa chỉ của căn ghép từ số nhà của căn và tên đường (của căn, không có thì của dãy). Phường, xã
  và tỉnh, thành của dự án là bước sau (DTH1).
- Luật `address-is-a-name`: địa chỉ là một tên gọi, có thể đổi (đánh lại số nhà, đổi tên đường, sáp nhập hành chính).
  Khoá của căn không bao giờ đổi theo địa chỉ.
- Luật `street-number-internal` (Hỏi-5): trang khách không hiện số nhà; tên đường được hiện. Luật ẩn của trang khách áp nó
  khi một hàng đưa địa chỉ ra trang khách. Hàng này chỉ khai.

## 4. Bộ trường theo loại hình

Khai bằng `subtypes` của `Unit`, như khuôn `_template.yaml`. Mỗi loại con có `rule` (bộ sinh đã ra hàm `is<Loại>`, chạy thử
18/12) và `fields`. Bộ sinh kiểu `tools/ontology_codegen.py` do repo-setup cấp và không đổi. Hằng `UNIT_FIELD_SETS` do
`tools/design_codegen.py` sinh vào `src/generated/display.ts`. Đây là bộ sinh của kho, và nó đã đọc khoá hiển thị của
mọi thuộc tính. Nó dừng với `<Loại>: unknown field <tên>` khi một trường không là thuộc tính, giống như đang dừng với kiểu
hiển thị lạ. `make check` chạy nó qua `design-check`. DT-7 đọc hằng ấy, không đọc YAML.

Trường chung của mọi loại: `buildingName`, `unitNumber`, `propertyType`, `propertySubType`, `livingArea`,
`directionFaces`. Khuyến nghị Hỏi-2:

| Loại con | Luật | Trường riêng |
|---|---|---|
| Căn hộ `Apartment` | `propertySubType == "Condominium"` | `floor`, `stack`, `bedroomsTotal` |
| Thấp tầng `LowRise` | `Townhouse` hoặc `Single Family Residence` | `stories`, `finishLevel`, `lotPosition`, `lowRiseType`, `bedroomsTotal`, `lotSizeArea`, `buildingAreaTotal`, `lotWidth`, `lotDepth`, `lotShape`, `streetName`, `roadFrontageType`, `roadWidth`, `openSides`, `streetNumber` |
| Đất nền `Land` | `propertySubType == "Unimproved Land"` | `lotPosition`, `lotSizeArea`, `lotWidth`, `lotDepth`, `lotShape`, `streetName`, `roadFrontageType`, `roadWidth`, `openSides`, `streetNumber` |

- Căn chưa rõ loại con không thuộc loại nào và chỉ có trường chung. Hiện `propertySubType` bắt buộc, nên trường hợp này chỉ
  có khi DT-7 cho thêm căn chưa rõ loại.
- Rào ADR-0018: bộ trường nằm trong mô hình, sàn không tự viết hay sửa.

## 5. Nhãn đề xuất (Hỏi-1)

Mỗi nhãn không quá 17 ký tự. Đơn vị nằm trong kiểu hiển thị, không nằm trong nhãn. Không `pref` nào trùng nhãn đã có (bài
`tests/language.test.ts`).

«Diện tích xây dựng» trong `bat_khi` có thể là diện tích chiếm đất hoặc tổng diện tích sàn. Issue #327 ghép nó với
`BuildingAreaTotal`, tức tổng sàn. Khuyến nghị dùng nhãn «Diện tích sàn». Nếu chủ kho muốn diện tích chiếm đất thì đó là
khái niệm của ta, không mang RESO.

| Khoá nhãn | pref | en |
|---|---|---|
| PendingSubdivision | Dự án chờ khớp | Pending project |
| LotSizeArea | Diện tích đất | Lot size area |
| BuildingAreaTotal | Diện tích sàn | Total floor area |
| LotWidth | Mặt tiền | Lot width |
| LotDepth | Chiều sâu | Lot depth |
| LotShape | Hình dạng lô | Lot shape |
| LotShapeRegular · WidensToBack · NarrowsToBack · Irregular | Vuông vức · Nở hậu · Tóp hậu · Méo | Regular · Widens to back · Narrows to back · Irregular |
| StreetName | Tên đường | Street name |
| RoadFrontageType | Loại đường | Road frontage type |
| RoadFrontageCityStreet · PrivateRoad (RESO) · CarAlley · MotorbikeAlley (của ta) | Mặt phố · Đường nội khu · Ngõ ô tô · Ngõ xe máy | City street · Private road · Car alley · Motorbike alley |
| RoadWidth | Độ rộng đường | Road width |
| OpenSides | Số mặt thoáng | Open sides |
| StreetNumber | Số nhà | Street number |
| UnparsedAddress | Địa chỉ căn | Address |
| LowRise | Thấp tầng | Low-rise |
| Apartment, Land | dùng lại «Căn hộ» (`SubTypeCondominium`) và «Đất» (`SubTypeLand`), không thêm mục | — |

## 6. Cột danh mục (Hỏi-4)

Chạy thử ngày 18/12 (`nhap-dt4/thu-cot/thu.mjs`). Hai hàm của E13 được chép nguyên văn và chạy trên bản sao `Unit.yaml`,
`Building.yaml` đã thêm thuộc tính, không cần cơ sở dữ liệu:
- 13 lỗi «thuộc tính … không có cột»: 10 ở `catalog_units`, 3 ở `catalog_buildings`;
- bản gốc so với bản gốc: xanh.

Bài đọc mọi thuộc tính của khối `properties`, nên kho không có cách đánh dấu «trường chưa có cột».

Lượt thật trên mini, Bàn M6, 18/12 00:54Z, mỗi lượt một Postgres mới đã áp mọi migration. Lệnh:
`DATABASE_URL= DB_LANE=<lane> DB_PORT=<port> npx vitest run -c vitest.db.config.ts tests/db/danh-muc.db.test.ts -t "E13"`.
- Nhánh `40b7a75f6` cộng các thuộc tính mới: thoát 1, hai bài đỏ.
  - Bài «sáu bảng»: đúng 13 dòng như chạy thử.
  - Bài đối chứng «đỏ: ontology thêm thuộc tính không có cột…» (dòng 411): nhận 11 dòng thay vì đúng một dòng `view_ho`.
    Một thuộc tính chưa có cột làm đỏ cả bài đối chứng, nên lối «khai trước, cột sau» không qua được nếu không sửa bài kiểm.
- Cùng nhánh cộng migration 055: thoát 0, E13 xanh cả hai bài.
- Nhật ký trên mini: `~/dev/worktrees.noindex/ban-m6-logs/dt4-e13/luot-1.log`, `luot-2.log`.

- Lối (a), migration 055 (nháp ở `mig-055-nhap.sql`):
  - thêm 13 cột không bắt buộc, có kiểm tập giá trị và số không âm, theo nếp 033;
  - không thêm quyền, vì vai API đọc cả bảng nhờ 007;
  - thêm 13 tên vào danh sách cột vai API đọc của bài danh mục.
- Lối (b): `Unit` và `Building` không có thuộc tính đất và đường ở hàng này, chỉ có từ điển và nhãn. DT-8 thêm thuộc tính
  cùng migration của nó, và phải được mở vùng `ontology/**`.

## 7. Vùng tệp

Đã khai: `ontology/**`, `wiki/entities/**`. Xin thêm khi mở hàng:
- `ontology/entities/PendingSubdivision.yaml` (thay `PendingComplex.yaml`);
- `tools/design_codegen.py`, `tests/design-check.test.ts`;
- `wiki/log/*-dt-4-*.md` (`make log` mở đầu câu bằng «dt-4 …»);
- của lối (a): `db/migrations/055_*.sql`, `tests/db/danh-muc.db.test.ts`.

Không đổi: `tools/ontology_codegen.py`, `tools/wiki_lint.py` (repo-setup cấp). `src/generated/**` chỉ sinh lại sau khi gộp
main, không khai.

Hàng sau cần mở thêm vùng:
- DT-5: `ontology/entities/PendingUnit.yaml`.
- DT-8: `ontology/entities/Listing.yaml`, `ontology/entities/Unit.yaml` (đổi `display` sang `length`),
  `design/column-types.json`, `src/lib/format/`, `src/components/candidate/` (ba tệp kiểu cột), `tests/behavior.test.tsx`,
  `src/modules/listings/events.ts`.
