---
type: entity
title: Unit (Căn)
links: [ontology/entities/Unit.yaml, wiki/decisions/0088-can-khong-co-day.md]
sources: [onehub-quy-hang/CONTEXT.md, "https://dd.reso.org/DD2.1/Property/"]
summary: căn trong danh mục dùng chung
---

# Unit (Căn)

## Definition

Vật thể trong danh mục dùng chung: dự án → phân khu → toà → trục → căn, khoá `unt_`; tầng là chữ theo RESO `UnitFloorLocation`. Danh mục dùng chung mọi sàn nên căn không có `company_id`.
Trường theo RESO `Property`; RESO không có tài nguyên riêng cho căn.
Luật đã chốt ngày 23/12/2026 ([0097](../decisions/0097-luat-xep-cap-du-an.md)): căn là đơn vị bán riêng hoặc cho thuê riêng được, nên căn chỉ cho thuê cũng là căn.

## Rules

Dự án, phân khu, dãy là các cấp quy hoạch, có thì ghi (luật `unit-without-row`, hàng DT-9). Căn thấp tầng hay đất có thể
không thuộc dãy nào; khi ấy `buildingKey` và `buildingName` cùng trống và căn đứng ở cấp sâu nhất đã biết: phân khu, không
có thì dự án. Căn hộ luôn có toà. Danh mục chung hôm nay chỉ giữ nhà trong dự án; nhà ngoài dự án nhận biết bằng địa chỉ và
là việc của hàng riêng. Vì sao: [quyết định 0088](../decisions/0088-can-khong-co-day.md).

Loại hình chỉ gồm bốn cặp `PropertyType` / `PropertySubType` đã chốt. Khi chuyển mô-đun danh mục cần chốt: toà có ánh xạ
tài nguyên `Building` mới ở DD 2.1 không, và căn cho thuê có dùng `Residential Lease` không.

**Luật loại hình đã chốt ngày 23/12/2026, phần mềm còn ô Đất chưa theo** ([0098](../decisions/0098-luat-loai-hinh-nha.md), câu 1, 2 và 4): loại chuẩn lấy đúng từ RESO, tên Việt Nam mà RESO
không có nằm ở tầng dưới. Đất nhận bằng nhóm `Land`, loại con để trống; `Unimproved Land` của RESO chỉ dành cho đất thương mại. Bốn cặp ở
trên và loại con `Land` ở dưới còn dùng `Unimproved Land` cho đất nền tới khi hàng `DTH6` được dựng.

Căn thấp tầng (hàng NT-F) là cả ngôi nhà: `stories` là số tầng của chính căn (RESO `Stories`, không phải `StoriesTotal` của
toà); `finishLevel` là mức hoàn thiện khi bàn giao (thô, hoàn thiện ngoài, hoàn thiện cơ bản, hoàn thiện đầy đủ);
`lotPosition` là vị trí lô (lô góc, lô giữa, đầu dãy — một giá trị); `lowRiseType` là loại thấp tầng (liền kề, song
lập, tứ lập, shophouse, đơn lập). Ba khái niệm sau là của ta: RESO `Furnished`, `PropertyCondition`, `Duplex`,
`Quadruplex` mang nghĩa khác. Luật `low-rise-type-sub-type`: liền kề và shophouse đi với `PropertySubType` Townhouse,
ba loại còn lại với Single Family Residence; bộ nạp danh mục của hàng NT-G áp luật này. Cả bốn thuộc tính không bắt
buộc.

Đất, đường và số nhà (hàng DT-4), đều không bắt buộc: `lotSizeArea` (diện tích đất, RESO `LotSizeArea`),
`buildingAreaTotal` (diện tích sàn, RESO `BuildingAreaTotal`), `lotWidth` và `lotDepth` (mặt tiền và chiều sâu, mét,
của ta; khi xuất ghép thành `LotSizeDimensions`), `lotShape` (hình dạng lô: vuông vức, nở hậu, tóp hậu, méo; của ta),
`streetName` (RESO `StreetName`), `roadFrontageType` (loại đường, RESO `RoadFrontageType`: mặt phố, đường nội khu theo
RESO, ngõ ô tô, ngõ xe máy thêm cho Việt Nam; một giá trị), `roadWidth` (độ rộng đường, mét, của ta), `openSides` (số
mặt thoáng, 1 tới 3, của ta) và `streetNumber` (số nhà, RESO `StreetNumber`). Đường ghi trên dãy, căn chỉ ghi khi khác
dãy (luật `street-of-row` của `Building`). Hồ sơ và bản nháp «Thêm căn» hiện tám trường đất và đường, độ dài viết bằng
mét (`5,5 m`); lần chào có giá trị riêng thì giá trị ấy thắng danh mục (hàng DT-8).

Địa chỉ của căn (RESO `UnparsedAddress`) không lưu riêng: luật `address-is-a-name` nói nó là tên gọi ghép từ số nhà và
tên đường, đổi được, không bao giờ là khoá. Luật `street-number-internal`: trang khách không hiện số nhà
(`src/modules/sharing/public-unit.ts`).

Mã căn (hàng BH-2). Luật `unit-code-shown`: mỗi căn hiện một mã trọn cho từng sàn — mã riêng đang dùng mới nhất của sàn
ấy, không có thì mã gốc đầu tiên còn hiệu lực của danh mục, không có nữa thì số căn đã lưu; luôn là mã có người lưu, không
bao giờ ghép từ toà và số. Căn chờ khớp hiện mã sàn gõ khi còn chờ, và mã của căn danh mục khi đã khớp. Mã riêng của một
sàn không bao giờ tới sàn khác (cách ly theo sàn). Luật `unit-code-finds`: mọi mã đang dùng của căn — mã riêng và mã gốc —
đều tìm ra căn, gõ hoa hay thường, có khoảng trắng hay gạch dài; mã đã thôi thì không ra. Số căn trần, có hay không số 0
đầu, ra mọi căn mang số ấy; chỉ mở hồ sơ khi đúng một căn mang số ấy. Hạn chế đã biết: chỗ tra mã phía máy chủ chưa đọc gạch dài như ô tìm,
và lời báo lỗi khi chuyển căn còn gọi căn bằng số trần.

Ba loại con (hàng DT-4): `Apartment` (căn hộ, `Condominium`), `LowRise` (thấp tầng, `Townhouse` hay `Single Family
Residence`) và `Land` (đất nền, `Unimproved Land`). Mỗi loại khai luật trên `propertySubType` và danh sách trường
(`fields`) một lần trong mô hình; sàn không tự viết bộ trường (ADR-0018).

Chữ dựng cho khách không mang số điện thoại, dãy từ 9 chữ số hay email (luật `no-contact-in-customer-text`,
[0117](../decisions/0117-chu-gui-khach-hoi-luat-nhan-so.md)): ô có một thứ ấy bị bỏ cả ô khỏi chữ, giá trị lưu không đổi.

## Where in the code

`src/modules/catalog/`, bảng `catalog_units` (`db/migrations/007_danh_muc_nhu_invest.sql`; bốn cột thấp tầng ở
`db/migrations/033_can_thap_tang.sql`; mười cột đất và đường ở `db/migrations/055_dat_duong_danh_muc.sql`; căn trống toà và hai khoá trỏ thẳng tới dự án,
phân khu ở `db/migrations/068_can_khong_co_day.sql`). Bộ trường
của ba loại con sinh thành `UNIT_FIELD_SETS` ở `src/generated/display.ts` (`tools/design_codegen.py`), hàm `isApartment`,
`isLowRise`, `isLand` ở `src/generated/ontology.ts`. Mã căn hiện ra: `unitCodeOf` và `pendingCodeOf` ở `src/modules/listings/inventory-data.ts`; tìm theo
mã: `findByCode` và `searchSuggestions` ở `src/modules/listings/ui/inventory-rows.ts`.

## History

Lấy từ từ vựng của Quỹ hàng khi dựng kho, 09/11/2026. Hàng 7d (12/11/2026): thêm khoá `unt_`, trục, phân khu; tầng đổi sang chữ. Hàng NT-F (10/12/2026): thêm bốn thuộc tính
thấp tầng và luật ghép loại thấp tầng với loại nhà RESO, cùng bốn cột không bắt buộc của chúng trong `catalog_units` (chủ kho chọn
11/12); lần nạp danh mục điền chúng ở NT-G. Hàng DT-4 (18/12/2026): thêm đất, đường, số nhà, khái niệm địa chỉ
và ba loại con kèm bộ trường, cùng mười cột không bắt buộc của chúng trong `catalog_units`. Hàng BH-2 (19/12/2026): ghi hai luật
mã căn `unit-code-shown` và `unit-code-finds`; thêm chỉ mục mã riêng theo căn (`db/migrations/060_chi_muc_ma_rieng_theo_can.sql`). Hàng DT-9 (22/12/2026):
căn thấp tầng và đất được trống dãy, luật `unit-without-row`. Hàng chep-1-o-gui-khach (01/01/2027): thêm luật
`no-contact-in-customer-text`.

Luật, 23/12/2026: ghi luật loại hình nhà ([0098](../decisions/0098-luat-loai-hinh-nha.md)) và câu «căn là gì» ([0097](../decisions/0097-luat-xep-cap-du-an.md)) vào trang này. Mô hình và mã chưa đổi.
