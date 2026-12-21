---
schema_version: 1
feature: Đầu chủ nhập và xem diện tích đất, kích thước lô và đường trước nhà của căn thấp tầng
slug: dat-va-duong-thap-tang
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: [inventory]
status: signed-off
design_doc: _acceptance/dat-va-duong-thap-tang/the-cong-1.md
approved_by: Phan Le Manh
approved_at: 2026-12-18
---

# Acceptance Contract: dat-va-duong-thap-tang

## Context

Issue #327 mục 4 (chủ kho, 15/12): nhà thấp tầng là nhà liền thổ, gắn với đường, hình dạng và diện tích đất, nhưng mọi căn
chỉ có một ô «Diện tích». Hàng `DT-8` của `docs/plan/lo-trinh.json` (mảnh DD1, DD2, DD3) cho Đầu chủ nhập và xem tám
trường đất và đường của căn thấp tầng ở «Thêm căn» và hồ sơ, dựng trên DT-4 (cột danh mục) và DT-7 (bộ trường theo loại).

Source input: `_acceptance/dat-va-duong-thap-tang/the-cong-1.md` — bản nháp chủ kho duyệt ở Cổng Phạm vi
2026-12-18T15:17:12Z; phần Tiêu chí, Phép đo, Hỏi, Ngoài phạm vi dưới đây chép trùng từng chữ bản ấy, trừ một
dòng thêm ngày 20/12 ở Ngoài phạm vi (đường của dãy ở bản nháp «Thêm căn»), chờ chủ kho xem ở Cổng Bằng chứng.

## Criteria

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

## Phép đo đã duyệt ở Cổng Phạm vi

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

## Hỏi đã trả lời ở Cổng Phạm vi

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

## Vai × Màn

Hàng này không đổi vai nào vào màn nào và không thêm quyền: tám trường đất và đường đi theo quyền `updateListing` như
các trường riêng của DT-7. Khối ghi ai gặp phần đổi trên màn mà hợp đồng chạm.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — xem, nhập và sửa tám trường ở «Thêm căn» và hồ sơ, «Lấy lại danh mục» (AC-1…4, AC-9) | được — xem tám dòng ở hồ sơ, sửa như quyền `updateListing` hôm nay (AC-1, AC-3) | được — như Đầu chủ (AC-1…4, AC-9) | được — xem như Đầu khách khi vai mở Bảng hàng (AC-1) |

## Coverage

Bỏ quét hình thái (sổ: dòng `descope` «bỏ coverage-scan»): phạm vi là câu `bat_khi` của hàng lộ trình, đã cắt sẵn thành
tám trường × hai màn (Thêm căn, hồ sơ) × thứ tự nguồn (riêng › danh mục › dãy) × loại hình; mỗi vế có một AC ở trên và
bảng Phép đo phủ mọi AC bằng ít nhất một eval có chiều đỏ ghim.

- Trường: tám trường đất và đường → AC-1, AC-2, AC-3, AC-7.
- Màn: Thêm căn · hồ sơ đọc · hồ sơ sửa · màn cũ (Bảng hàng, dán từ Sheet, Nạp tệp, chép cho khách, Gọi) → AC-1…3, AC-10.
- Nguồn: riêng Sàn gõ · riêng Nhập từ tệp · danh mục căn · dãy · trống → AC-4, AC-5.
- Loại hình: Căn hộ · Nhà phố · Biệt thự · chưa rõ, và đổi loại → AC-1, AC-6, AC-9.
- Ranh giới: cách ly sàn, danh mục chung chỉ đọc → AC-8.

## Đường đo

Ngưỡng sống của `opportunity.md` là chính câu `bat_khi`; mỗi vế một bài đỏ khi phá:

- Thước: tám trường nhập và xem ở Thêm căn và hồ sơ · số từ: E1, E2, E3, E4 · bảo đảm bởi: AC-1, AC-2, AC-3
- Thước: «Diện tích» giữ nghĩa cũ · số từ: E6 · bảo đảm bởi: AC-6
- Thước: giá trị riêng kèm nguồn đứng trên danh mục; đường của dãy áp khi căn trống · số từ: E5 · bảo đảm bởi: AC-4, AC-5 ·
  trừ bản nháp «Thêm căn»: ở đó đường của dãy chưa hiện (Out of scope, dòng cuối)
- Thước: căn hộ không đổi · số từ: E1, E2 · bảo đảm bởi: AC-1
- Thước: bộ kiểm cách ly xanh · số từ: E8 · bảo đảm bởi: AC-8
- bỏ đường-đo phần UAT — UAT một lần khi hết lộ trình MVP, như các hàng BH và DT khác (sổ: dòng `descope` «bỏ đường-đo»)

## Out of scope

- Tên đường, số nhà và cột Đường trên Bảng hàng (`BHH1`; luật address-is-a-name của DT-4).
- Đất nền và nhà phố lẻ ngoài dự án (`DTH2`, `DTH3`).
- Nạp danh mục bổ sung đất và đường (việc vận hành sau NT-G).
- Lọc và sắp Bảng hàng theo các trường mới.
- Đổi nhãn «Diện tích sàn» của DT-4.
- Đường của dãy ở bản nháp «Thêm căn»: căn tìm được trong danh mục không mang đường của dãy; hồ sơ đã hiện (G quyết
  20/12 04:58Z, để sau — xem Notes).

## Notes

- Sửa sau duyệt (luật 44, không cần thẻ mới): G gỡ quyết định 2 của bản nháp — vùng thêm
  `src/modules/listings/inventory-read.ts` và `src/app/(app)/inventory-view.ts`, chỉ ba chỗ trong inventory-read.ts,
  không đổi `READ_LISTINGS` và cột lưới; bài đỏ trước: PATCH sửa trường khác thì 16 giá trị giữ nguyên, lưới không thêm
  cột. Kế hoạch ghi ở mục «Sửa sau duyệt» của `plan.md`.
- Nới vùng (G, luật 31), một dòng trên thẻ Cổng Bằng chứng: (1) `design/column-types.json`; (2) `tests/behavior.test.tsx`,
  `tests/grid.test.tsx`, `tests/loc-loi-thuong.test.ts`; (3) `src/modules/listings/inventory-read.ts`,
  `src/app/(app)/inventory-view.ts`; (4) `src/components/candidate/grid-view.ts`; (5)
  `tests/db/lich-su-muc-thue-phi.db.test.ts`; (6) `tests/fixtures/danh-muc/mau-thap-tang.json` và `tests/db/can-mau.ts`,
  chỉ thêm — kế hoạch thiếu phần dữ liệu đất của danh mục mẫu, phát hiện ở Task 7.
  (7) `src/modules/listings/index.ts`, `src/modules/listings/inventory-data.ts`, `src/modules/listings/ui/attribute-cells.ts`
  — cửa công khai của module, trường kiểu đường của dãy, hoàn tác của hồ sơ cho tám trường.
- Known limits — chọn ở giám sát 2026-12-20 (04:58Z), trình lại ở Cổng Bằng chứng:
  - Đường của dãy ở bản nháp «Thêm căn»: căn tìm được không mang đường của dãy, nên bản nháp không hiện loại đường và độ
    rộng của dãy; hồ sơ sau khi lưu thì hiện. Hệ quả: người thêm căn có thể gõ tay đường đã có ở dãy; giá trị gõ thành
    giá trị riêng, nên lần danh mục sửa đường của dãy sau này không tới căn ấy.

- Chữ máy tự chọn, chờ chủ kho xem ở Cổng Bằng chứng: nhà phố chưa có dữ liệu đất và đường thì hồ sơ giữ đủ tám dòng,
  mỗi dòng «—». Bảng đã duyệt không nói dòng trống hiện ra sao.

- Known limits — chọn ở Cổng Bằng chứng 2026-12-21:
  - E10 (AC-10): phép đo của hàng không chạy bốn tệp bài trình duyệt cũ của 3h, 12, NT-G, DT-4, DT-7; bốn tệp ấy đã chạy
    xanh trên GitHub ở cùng mã sản phẩm, 28 ca đo, mỗi ca ở những khổ màn mà bài khai.
  - Ngoài-5: cửa sửa từ chối giá trị sai của tám trường, nhưng bài chỉ thử chiều nhận giá trị đúng với số mặt thoáng.
  - Ngoài-6: phép quét lời hứa tìm chữ của thông điệp trong mã bài, không đọc đầu ra khi bài chạy.
  - Ngoài-7: lần lưu ở Căn hộ chỉ được thử với mặt tiền; bảy trường đất và đường còn lại không có ca riêng.
  - Ngoài-18: như mục E10 ở trên — bài cũ trình duyệt của các hàng liên quan chạy trên GitHub, không trong phép đo.

### Bài cũ đổi — cặp cũ→mới (E10, `rang/doi-bai-cu.mjs`)

| Tệp | Dòng cũ | Cũ | Mới |
| --- | --- | --- | --- |
| `tests/behavior.test.tsx` | 357–358 | tên ca «follows the written matrix of 11 kinds», `toHaveLength(11)` | «… of 12 kinds», `toHaveLength(12)`; thêm `length: "panel"` vào bảng viết trước — kiểu `length` mới |
| `tests/grid.test.tsx` | 78–79, 158, 160–161 | chú thích «11 kinds × … = 24 cells», `CELLS_EXPECTED = 24`; tên ca «aligns money, area and count right…»; `KINDS.length` 11, canh phải `["money", "area", "count"]` | «12 kinds × … = 26 cells», 26; «aligns money, area, length and count right…»; 12, `["money", "area", "length", "count"]`; thêm dòng mẫu của `length` |
| `tests/loc-loi-thuong.test.ts` | — | — | chỉ thêm: ca lọc cột độ dài «4-6» như mọi kiểu số |
| `tests/column-resize-cell.test.tsx` | — | — | chỉ thêm: dòng mẫu `["length", 12.5]` trong `CELLS` — kiểu `length` mới (bài của BH-5 vào main sau khi hàng này mở) |
| `src/modules/listings/unit-attributes.test.ts` | 17 | `import { UNIT_ATTRIBUTE_COPY } from …` | `import { UNIT_ATTRIBUTE_COPY, attributeInput } from …` — thêm một tên nhập; không kỳ vọng nào đổi; còn lại chỉ thêm: hai ca «Diện tích» đọc «1.250», gõ lại chữ của chính nó, và từ chối dấu chấm từ 10.000 m² (sau lượt chấm 1) |
| `tests/tin-rao-gia-tri-rieng.test.ts` | — | — | chỉ thêm: ca dán «Diện tích» ở các giá trị biên của dấu chấm (sau lượt chấm 1) |
| `src/modules/listings/listings-http.test.ts` | 125 | hàm phụ `written`: `slice(14)` | `slice(14, 24)` — giữ nghĩa «10 tham số của 5 giá trị riêng»; 16 tham số đất và đường đi sau; không kỳ vọng nào đổi |
| `tests/db/lich-su-muc-thue-phi.db.test.ts` | — | — | chỉ thêm: khối 16 cột của 059 (null trên dòng cũ), theo tiền lệ 044; chốt canh giữ nguyên |
| `tests/db/can-mau.ts` | 113–117, 132 | `readCatalogFile(JSON.parse(readFileSync(LOW_RISE_SAMPLE_FILE, "utf8")), …)`; `return writeCatalog(owner, lowRiseSampleCatalog());` | `readCatalogFile(withoutLand(lowRiseSampleFile()), …)` — bỏ khoá `land` trước bộ đọc; ghi danh mục rồi ghi giá trị đất vào cột của migration 055, trả kết quả ghi như cũ |
| `tests/fixtures/danh-muc/mau-thap-tang.json` | — | `"area": 75` / `"area": 75` / `"area": 180` | thêm dấu phẩy và khối `land` (LK01-02, LK01-03, BT01-01); giá trị cũ giữ nguyên (tệp dữ liệu, `doi-bai-cu.mjs` không xét) |

Số dòng là số dòng ở gốc so (merge-base với main 0c9e523afc7f, 20/12); `rang/doi-bai-cu.mjs` đọc cột «Dòng cũ».

### Phá thử đã chạy ở S3

- E1: phá định dạng độ dài (mặt tiền 5 m thay 5,5 m) → bài đỏ.
- E6: phá dòng «Diện tích» → bài đỏ.
- Thông điệp ghim từng chiều đỏ được chạy lại và chép nguyên văn ở Task 7 (`rang/chay.sh`).
- E9 (màn sửa): gửi phần đất không qua `keepOnSave` → đỏ «hidden field lotWidth sent on save»; gỡ phá → xanh.
- Bảng hàng: bỏ `...landRoadOf(r)` khỏi phần đọc → «keeps all sixteen» đỏ «wrote over a land value»; thêm
  "Unit.lotWidth" vào `INVENTORY_FIELDS` → cả hai bài lưới đỏ.
- Kiểu độ dài: `sortKey` trả chữ → ca «sorts 9 before 10 and 2,25 before 2,3» đỏ: [2.3, 2.25, …] ≠ [2.25, 2.3, …].

### Sửa sau lượt chấm 1

- Căn chờ đã khớp mang đường của dãy (AC-5); ca đỏ trước: «matched pending unit lost rowRoad».
- Diện tích đất và diện tích sàn đọc dấu chấm hàng nghìn; mười một ca của E7 đỏ trước.
- Bảng quét cả lớp và phần siết phép đo: `quet-phep-do.md`.
- «Diện tích» của căn (hàng 3h) đọc cùng luật: một hàm chung cho ô hồ sơ, ô trên lưới và dán từ Sheet. Dấu chấm nhóm ba
  số ra dưới 10.000 m² là hàng nghìn («1.250», «9.999»); từ 10.000 m² trở lên thì từ chối và có câu dưới ô, vì «72.125»
  có hai cách hiểu (G-1912-248). Trước đây ô «Diện tích» nhận «72.125» là 72,125; nay người gõ dùng dấu phẩy.
- Cách đọc AC-7 về trường đang ẩn, nêu trên thẻ: người dùng không bị chặn vì bản nháp và hồ sơ không gửi trường ẩn, kể cả
  khi ô ấy còn giữ giá trị sai (hai ca E7 «a wrong width the chosen kind hides…»); cửa `/api/v1` vẫn trả 400 nếu ai gửi
  thẳng một giá trị sai, theo thiết kế DT-7.
- Nới vùng lần thứ tám (G-1912-246): `design/behaviors.md`, một chữ ở dòng «Canh cột»; ba dòng mô tả trong ontology và
  ba trang wiki của căn, lần chào, lịch sử.
