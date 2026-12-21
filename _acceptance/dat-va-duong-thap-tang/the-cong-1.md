# Nháp hợp đồng DT-8 · dat-va-duong-thap-tang

Nháp ngoài hồ sơ, dãy L soạn 18/12 trong lúc DT-7 chờ câu AC-8. Chưa commit, chưa phải `_acceptance/`. Khi hàng mở
(S0 qua kit), nội dung này chép vào `_acceptance/dat-va-duong-thap-tang/contract.md` và `evals.yaml` rồi trình Cổng
Phạm vi như thường lệ; ô quyết điền sẵn khuyến nghị theo luật thẻ DT (h-152).

## Căn cứ

- Hàng lộ trình `DT-8` (`docs/plan/lo-trinh.json`): câu giao «Đầu chủ nhập và xem diện tích đất, kích thước lô và đường
  trước nhà của căn thấp tầng»; hạng T3; dựng trên DT-7; mảnh `DD1`, `DD2`, `DD3` (`docs/plan/pham-vi-dung-thu-1512.md`
  dòng 46–48).
- `bat_khi`: tám trường của căn thấp tầng (diện tích đất, diện tích xây dựng, mặt tiền, chiều sâu, hình dạng lô, loại
  đường, độ rộng, số mặt thoáng) nhập và xem ở Thêm căn và hồ sơ; «Diện tích» giữ nghĩa cũ; giá trị riêng của tin kèm
  nguồn, đứng trên giá trị danh mục như các trường của hàng 3h; đường của dãy áp cho mọi căn trong dãy, căn chỉ ghi khi
  khác; căn hộ không đổi; bộ kiểm cách ly xanh.
- Đã có từ DT-4 (`055_dat_duong_danh_muc.sql`, `ontology/entities/Unit.yaml` dòng 37–59): mười cột đất và đường ở
  `catalog_units`, ba cột đường ở `catalog_buildings` (tên đường, loại đường, độ rộng). Mặt tiền, chiều sâu, độ rộng
  đường đang `display: none` — DT-4 ghi «show nothing until row DT-8 adds a length display kind».
- Đã có từ DT-7: hồ sơ và bản nháp vẽ bộ trường theo loại hình (`UNIT_FIELD_SETS`); bốn trường thấp tầng chỉ đọc.
- Nhãn đã đủ trong `ontology/labels.yaml` (LotSizeArea «Diện tích đất», BuildingAreaTotal «Diện tích sàn», LotWidth «Mặt
  tiền», LotDepth «Chiều sâu», LotShape «Hình dạng lô», RoadFrontageType «Loại đường», RoadWidth «Độ rộng đường»,
  OpenSides «Số mặt thoáng»). Lưu ý: `bat_khi` viết «diện tích xây dựng», nhãn DT-4 là «Diện tích sàn» — giữ nhãn đã duyệt
  ở DT-4, không đổi trong hàng này.

## Tiêu chí (nháp, 10)

- AC-1: Given lần chào của căn thấp tầng, When Đầu chủ mở hồ sơ, Then tám trường đất và đường hiện theo bộ trường của
  loại; mặt tiền, chiều sâu, độ rộng đường hiện bằng mét theo kiểu hiển thị độ dài mới (`5,5 m`), như diện tích hiện
  `72,5 m²`; căn hộ không có dòng nào trong tám dòng ấy.
- AC-2: Given bản nháp «Thêm căn» của căn thấp tầng (căn danh mục, căn chờ khớp, căn tạo tay chọn Nhà phố), When Đầu chủ
  gõ tám trường rồi «Lưu căn», Then lần chào giữ tám giá trị riêng nguồn «Sàn gõ»; danh mục chung không đổi dòng nào.
- AC-3: Given hồ sơ của lần chào thấp tầng, When Đầu chủ bấm sửa, đổi một trong tám trường, «Lưu», tải lại, Then giá
  trị mới hiện với nguồn «Sàn gõ»; «Lấy lại danh mục» đưa trường ấy về giá trị danh mục (hay trống khi danh mục trống).
- AC-4 (cross-layer): Given căn có giá trị danh mục, giá trị riêng của lần chào, hay cả hai, When hồ sơ đọc tám trường,
  Then thứ tự thắng là riêng «Sàn gõ» › riêng «Nhập từ tệp» › danh mục của căn, đọc ở một hàm thuần (luật của hàng 3h,
  `src/modules/listings/unit-attributes.ts`).
- AC-5 (cross-layer): Given dãy có loại đường và độ rộng đường ở danh mục (`catalog_buildings`), When căn trong dãy
  không có giá trị riêng và danh mục của căn để trống trường ấy, Then hồ sơ hiện giá trị của dãy; căn có giá trị riêng
  (hay danh mục căn khác dãy) thì giá trị của căn thắng. Số mặt thoáng chỉ ở mức căn.
- AC-6: «Diện tích» (`livingArea`) giữ nghĩa và mọi chỗ hiện của hôm nay ở mọi loại hình; diện tích đất và diện tích xây
  dựng là hai dòng riêng, không thay nó.
- AC-7: Giá trị sai (số âm, chữ ở ô số, số mặt thoáng ngoài 1–3, giá trị liệt kê lạ) bị chặn ở cả bản nháp và cửa
  `/api/v1` với câu dưới ô; giá trị sai ở trường loại đang ẩn không chặn lưu (luật Hỏi-2 a của DT-7).
- AC-8 (cross-layer): Cột mới của `listings` thuộc sàn: cách ly theo dòng và luật `updateListing` như cột của 020; bộ kiểm
  cách ly xanh; sàn không ghi được `catalog_units` hay `catalog_buildings`.
- AC-9: Đổi loại hình (DT-7) không xoá giá trị riêng của tám trường ở cơ sở dữ liệu; chỉ không gửi khi lưu với loại ẩn
  chúng.
- AC-10: Các màn và đường đã có (Bảng hàng, dán từ Sheet, Nạp tệp, chép cho khách, chế độ Gọi) làm như trước; bài cũ của
  hàng 3h, 12, NT-G, DT-4, DT-7 xanh, mỗi chỗ đổi ghi ở Notes; axe không có lỗi nặng mới ở bốn khổ, sáng và tối; không
  nhãn viết cứng trong `src/`.

## Phép đo (nháp, mỗi tiêu chí ≥ 1 eval, mỗi eval một chiều đỏ có thông điệp ghim)

| Eval | Phủ | Người chấm | Đo gì | Chiều đỏ ghim |
| --- | --- | --- | --- | --- |
| E1 | AC-1 | test (jsdom) | hồ sơ từng loại: tám dòng có/không theo `UNIT_FIELD_SETS`; định dạng độ dài | 'lot width reads <x>, expected 5,5 m' |
| E2 | AC-1, AC-10 | test (e2e-db, 4 khổ) | hồ sơ nhà phố, biệt thự, căn hộ trên Postgres | 'condominium record shows lot field <f>' |
| E3 | AC-2 | test (db) | cửa thêm: tám giá trị riêng `Typed`, md5 `catalog_units` và `catalog_buildings` không đổi | 'catalog_buildings changed' |
| E4 | AC-3 | test (e2e-db, 1440·360) | sửa, tải lại, «Lấy lại danh mục» | 'lot shape source reads <x>, expected Typed' |
| E5 | AC-4, AC-5 | test (đơn vị) | ma trận viết trước: riêng Typed/File × căn × dãy × trống → giá trị và nguồn | 'building road shown over the unit's own' |
| E6 | AC-6 | test (jsdom) | «Diện tích» giữ nhãn và chỗ; hai dòng đất riêng | 'living area replaced by lot size' |
| E7 | AC-7 | test (đơn vị + db) | ma trận giá trị sai × bản nháp × cửa | 'open sides 4 accepted' |
| E8 | AC-8 | script (bộ cách ly) | `make cach-ly-dich` hay bộ cách ly của kho với cột mới | 'listings.lot_width readable across companies' |
| E9 | AC-9 | test (db) | Nhà phố → Căn hộ → Nhà phố: tám giá trị và nguồn bằng từng byte | 'own lot width cleared by a type change' |
| E10 | AC-10 | script | bài cũ + `doi-bai-cu.mjs` theo bảng Notes | 'an old test line changed outside the table' |
| E11 | AC-10 | ui-check | ảnh hồ sơ nhà phố và bản nháp ở 360/1440, sáng/tối | — |

Thêm theo kit: `config:executors.design.khuon` (nhóm `ho-so-can`), `config:executors.design.floor`,
`config:executors.script.e2e` với `long_running: 50`.

## Hỏi (một thẻ cho chủ kho)

Thẻ hàng DT điền sẵn khuyến nghị của máy vào mọi ô, kể cả chữ quyết (chủ kho trả lời h-152 «Thẻ DT -> Có», 18/12). Máy
khuyên (a) ở cả bốn câu: rẻ nhất, kịp mốc 21/12, không thêm bảng hay màn mới, và không làm tụt mức đủ của nhà phố khi danh
mục còn trống đất và đường. Chưa có gì được quyết cho tới khi anh gửi dòng trả lời.

Dòng trả lời điền sẵn: `/acceptance-gate:approve dat-va-duong-thap-tang Hỏi-1: a; Hỏi-2: a; Hỏi-3: a; Hỏi-4: a; duyệt hay sửa: duyệt`

- Hỏi-1 · Đường của dãy do ai ghi? (a) — khuyên — Chỉ từ danh mục chung (nạp sau, như NT-G); sàn ghi giá trị riêng ở
  từng lần chào khi khác. Rẻ: không bảng mới, kịp 21/12; giá: trước khi danh mục nạp đường, mỗi căn phải gõ riêng.
  (b) Sàn có lớp riêng cho dãy: ghi một lần áp mọi lần chào trong dãy. Giá: một bảng mới có cách ly, một màn hay một hộp
  thoại mới, thêm một ngày. Trả lời: Hỏi-1: a
- Hỏi-2 · Mặt tiền và chiều sâu hiện thế nào? (a) — khuyên — Hai dòng riêng «Mặt tiền 5 m», «Chiều sâu 20 m», mỗi giá
  trị một nguồn, như mọi trường. (b) Một dòng «Kích thước lô 5 × 20 m», nhập hai ô cạnh nhau. Giá của (b): một khuôn dòng
  mới cho hồ sơ và bản nháp. Trả lời: Hỏi-2: a
- Hỏi-3 · Trường đất có đếm vào «Mức đủ thông tin» của nhà phố không? (a) — khuyên — Không trong hàng này: danh mục chưa
  có đất và đường, đếm thì mọi nhà phố tụt mức đủ ngay. (b) Đếm diện tích đất và mặt tiền. Trả lời: Hỏi-3: a
- Hỏi-4 · Nạp tệp có đọc cột đất và đường không? (a) — khuyên — Không trong hàng này; một hàng sau, vì `src/modules/imports`
  là vùng khác và tệp mẫu chưa có cột ấy. (b) Có, nguồn «Nhập từ tệp». Trả lời: Hỏi-4: a
- duyệt hay sửa: duyệt

## Ngoài phạm vi

- Tên đường, số nhà và cột Đường trên Bảng hàng (`BHH1`; luật address-is-a-name của DT-4).
- Đất nền và nhà phố lẻ ngoài dự án (`DTH2`, `DTH3`).
- Nạp danh mục bổ sung đất và đường (việc vận hành sau NT-G).
- Lọc và sắp Bảng hàng theo các trường mới.
- Đổi nhãn «Diện tích sàn» của DT-4.

## Vùng tệp (theo tên tệp, luật 28 của `docs/plan/dot-macbook/LUAT-rieng.md`)

- `ontology/entities/Unit.yaml`, `ontology/entities/Listing.yaml`, `tools/design_codegen.py` (kiểu hiển thị độ dài),
  `src/generated/display.ts`, `src/generated/ontology.ts` (sinh lại, không sửa tay)
- `db/migrations/059_dat_duong_tin_rao.sql`
- `src/lib/format/index.ts` (`formatLength`)
- `src/modules/listings/unit-attributes.ts`, `src/modules/listings/field-set.ts`, `src/modules/listings/record.ts`,
  `src/modules/listings/add-listing-body.ts`, `src/modules/listings/add-listing-attributes.ts`,
  `src/modules/listings/create.ts`, `src/modules/listings/save-door.ts`, `src/modules/listings/listings-http.ts`,
  `src/modules/listings/events.ts`
- `src/modules/catalog/read-units.ts` (đường của dãy)
- `src/modules/listings/ui/unit-fields.ts`, `src/modules/listings/ui/unit-attributes-edit.tsx`,
  `src/modules/listings/ui/unit-attribute-copy.ts`, `src/modules/listings/ui/draft-unit-fields.tsx`,
  `src/modules/listings/ui/draft-unit-values.ts`, `src/modules/listings/ui/listing-record-edit.tsx`,
  `src/modules/listings/ui/listing-record-full.tsx`, `src/modules/listings/ui/record-parts/draft-rules.ts`
- bài mới: `tests/dat-va-duong-thap-tang*.test.ts*`, `tests/db/dat-va-duong-thap-tang.db.test.ts`,
  `tests/e2e-db/dat-va-duong-thap-tang.spec.ts`

## Giám sát đã quyết (18/12)

1. **Số migration:** `059` → `db/migrations/059_dat_duong_tin_rao.sql` (Studio giữ 054 cho 18d, 056 DT-2, 057 DT-5, 058
   danh-muc-ma-can-lam-goc; MacBook từ 060).
2. **Bảng hàng ngoài phạm vi:** không chạm `src/modules/listings/inventory-read.ts`, không phiếu luật 23. Chủ kho muốn
   cột đất trên Bảng hàng thì mở hàng sau.
3. **Thứ tự:** mở sau khi DT-7 gộp.
4. **Nhãn:** giữ «Diện tích sàn» của DT-4. Thẻ Cổng Phạm vi phải nêu chỗ lệch: câu `bat_khi` viết «diện tích xây dựng»,
   nhãn đã duyệt ở DT-4 là «Diện tích sàn» (`ontology/labels.yaml`, BuildingAreaTotal).
5. Bốn câu Hỏi để chủ kho trả lời ở Cổng Phạm vi; sau h-152 các ô điền sẵn khuyến nghị (a) và chữ quyết «duyệt».

## Lời chủ kho ở Cổng Phạm vi (trên bản nháp)

2026-12-18T15:17:12Z — chủ kho gõ trong phiên dãy L, nguyên văn:

`DT-8: Hỏi-1 a; Hỏi-2 a; Hỏi-3 a; Hỏi-4 a; duyệt hay sửa: duyệt`

Khi hàng mở, hồ sơ chép nháp này trùng từng byte phần Tiêu chí, Phép đo, Hỏi, Ngoài phạm vi, rồi ghi lời trên thành dòng
sổ `gate1` (tiền lệ DT-7: dòng d-20261218T082922Z-11 và d-20261218T083146Z-13 của `bo-truong-theo-loai-hinh`).
Hạng T3: Cổng 1.5 (duyệt kế hoạch) vẫn còn.
