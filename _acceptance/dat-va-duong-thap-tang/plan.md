# DT-8 · dat-va-duong-thap-tang — kế hoạch thi công (nháp S2)

> Nháp ngoài hồ sơ, dãy L soạn 19/12 trong lúc DT-7 chờ khoá s4. Khi hàng mở (S0 qua kit, sau khi DT-7 gộp), tệp này chép
> vào `docs/superpowers/plans/2026-12-19-dat-va-duong-thap-tang.md` trên nhánh của hàng. Hạng T3: Cổng 1.5 duyệt kế hoạch
> này trước S3 (thẻ: `the-cong-1-5-nhap.md` cùng thư mục).

**Goal:** Đầu chủ nhập và xem tám trường đất và đường của căn thấp tầng ở «Thêm căn» và hồ sơ, giá trị riêng của tin
đứng trên giá trị danh mục, đường của dãy áp cho căn khi căn không có giá trị.

**Architecture:** Tám trường là một nhóm «giá trị riêng» thứ hai, cùng máy của hàng 3h (giá trị + nguồn trên `listings`,
đọc theo thứ tự riêng › danh mục), nhưng là một danh sách riêng `LAND_ROAD_FIELDS`, không nối vào `UNIT_ATTRIBUTE_FIELDS`.
Danh sách năm trường cũ còn lái Bảng hàng, dán từ Sheet và Nạp tệp (`attribute-cells.ts`, `listing-paste.ts`,
`listing-cell-edit.tsx`, `imports/targets.ts`); nối vào đó là đổi chính những màn AC-10 hứa giữ nguyên. Hồ sơ và bản nháp
vẽ tám dòng theo bộ trường của loại (DT-7, `UNIT_FIELD_SETS`), nên không thêm chỗ vẽ nào.

**Tech Stack:** TypeScript, Next.js 16, Postgres (migration 059), Vitest, Playwright.

**Spec:** `nhap-dt8/hop-dong-nhap.md` (Cổng Phạm vi đã duyệt 18/12 15:17Z, Hỏi-1…4 a).

## Global Constraints

- Migration đúng một tệp `db/migrations/059_dat_duong_tin_rao.sql` (giám sát giữ số 059); qua skill `/new-migration`.
- Cột mới của `listings` thuộc sàn: cách ly theo dòng, quyền như cột của 020; sàn không ghi `catalog_units`,
  `catalog_buildings` (AC-8).
- Nhãn chỉ từ `ontology/labels.yaml`; giữ «Diện tích sàn» của DT-4 (giám sát quyết 4).
- Không chạm `src/modules/listings/inventory-read.ts`, `src/modules/imports/**`, các tệp lưới (giám sát quyết 2, Hỏi-4 a).
- Tám trường không đếm vào «Mức đủ thông tin» (Hỏi-3 a): `UNIT_COMPLETENESS_FIELDS` không đổi.
- Mặt tiền và chiều sâu là hai dòng riêng (Hỏi-2 a). Đường của dãy chỉ đọc từ danh mục (Hỏi-1 a).
- Độ dài hiện `5,5 m` (kiểu hiển thị mới `length`), diện tích `72,5 m²` như hôm nay.

## Review Focus

1. Căn thấp tầng có giá trị riêng «Nhập từ tệp» ở năm trường cũ: tám trường mới không đụng nguồn của năm trường ấy.
2. Đổi loại Nhà phố → Căn hộ → Nhà phố trong chế độ sửa: tám giá trị riêng còn nguyên ở cơ sở dữ liệu (AC-9), và bản
   sửa không gửi trường loại đang ẩn (luật Hỏi-2 a của DT-7).
3. Dãy có đường ở danh mục, căn có đường riêng ở danh mục căn: căn thắng; căn trống, tin trống: dãy hiện, nguồn danh mục.
4. Số mặt thoáng 0 hoặc 4, độ dài âm hay quá cột numeric: chặn dưới ô ở bản nháp, hồ sơ và cửa `/api/v1`, không lưu im
   (lớp lỗi «lưu mà không nói gì» của DT-7, 0056 L3).
5. Căn chờ đã khớp danh mục: tám trường đọc giá trị của căn danh mục ở hồ sơ và bản nháp (lớp lỗi AC-2 của DT-7 lượt 3).

---

### Task 1: Kiểu hiển thị độ dài và mô hình

**Files:** `design/column-types.json` (kiểu `length`), `tools/design_codegen.py`, `src/lib/format/index.ts`
(`formatLength`, nhánh `length` của `formatByKind`), `ontology/entities/Unit.yaml` (lotWidth, lotDepth, roadWidth:
`display: length`), `ontology/entities/Listing.yaml` (tám trường + tám `…Source`), `make gen`.

**Produces:** `formatLength(value: number | null | undefined): string` («5,5 m», «—»); kiểu `DisplayKind` có `"length"`.

- [ ] Bài đỏ `src/lib/format/index.test.ts`: `formatLength(5.5) === "5,5 m"`, `formatLength(20) === "20 m"`,
      `formatLength(null) === "—"`; `formatByKind("length", 5.5) === "5,5 m"`.
- [ ] Thêm kiểu, sinh lại (`make gen`), bài xanh; `make ontology` xanh.
- [ ] Commit `feat: a length display kind for lot width, lot depth and road width`.

### Task 2: Migration 059

**Files:** `db/migrations/059_dat_duong_tin_rao.sql`, bộ cách ly (`tests/db/…cach-ly…`), `tests/db/dat-va-duong-thap-tang.db.test.ts`.

Mười sáu cột trên `listings`: `lot_size_area`, `building_area_total`, `lot_width`, `lot_depth`, `lot_shape`,
`road_frontage_type`, `road_width`, `open_sides`, mỗi cột một `…_source` (`Typed`, `File`); ràng buộc khớp Unit.yaml
(min 0, open_sides 1–3, enum như 055) và cặp «có giá trị ⇔ có nguồn» như 020.

- [ ] Bài đỏ (E8): công ty B không đọc được `lot_width` của công ty A; vai sàn không `update catalog_buildings`.
- [ ] Viết migration theo `/new-migration`; bài xanh; `make db-up` lane trống chạy từ đầu.
- [ ] Commit `feat(db): the listing's own land and road values (059)`.

### Task 3: Luật thuần của tám trường

**Files:** `src/modules/listings/land-road.ts` (mới), `src/modules/listings/unit-attributes.ts` (chỉ xuất lại kiểu dùng
chung), `src/modules/listings/field-set.ts`.

**Produces:**
- `LAND_ROAD_FIELDS` (tám tên, thứ tự của Unit.yaml), `LAND_SOURCE_OF`, `type LandRoadField`.
- `readLandRoad(field, raw): AttributeRead<number | string>` (độ dài và diện tích như `readLivingArea`; mặt thoáng số
  nguyên 1–3; enum từ danh sách của Unit.yaml) — bộ đọc và `landRoadFits` cùng giới hạn, để không có giá trị «đọc được
  mà cửa từ chối».
- `effectiveLandRoad(own, unit, building): Record<LandRoadField, { value; source: EffectiveSource | null }>`: riêng Typed ›
  riêng File › căn danh mục › dãy (chỉ `roadFrontageType`, `roadWidth`) › trống.

- [ ] Bài đỏ E5: ma trận viết trước (riêng Typed/File/không) × (căn có/không) × (dãy có/không) cho hai trường đường và
      một trường đất, mong đợi giá trị và nguồn từng ô; chiều đỏ ghim 'building road shown over the unit's own'.
- [ ] Bài đỏ E7 phần đơn vị: ma trận giá trị sai × trường; chiều đỏ 'open sides 4 accepted'.
- [ ] Viết `land-road.ts`; bài xanh.
- [ ] Commit `feat: land and road values of a low-rise unit, own over catalog over row`.

### Task 4: Hai cửa lưu

**Files:** `add-listing-body.ts`, `add-listing-attributes.ts`, `create.ts` (chỉ cột mới khi thêm qua cửa), `save-door.ts`,
`listings-http.ts`, `events.ts`, `record.ts`.

**Consumes:** `LAND_ROAD_FIELDS`, `readLandRoad`, `landRoadFits`, `keepOnSave` (DT-7).

- [ ] Bài đỏ E3 (db): thêm căn nhà phố với tám giá trị → tám cột nguồn `Typed`; md5 `catalog_units` và
      `catalog_buildings` không đổi; chiều đỏ 'catalog_buildings changed'.
- [ ] Bài đỏ E9 (db): Nhà phố → Căn hộ → Nhà phố qua cửa sửa, tám giá trị và nguồn bằng từng byte; chiều đỏ 'own lot width
      cleared by a type change'.
- [ ] Bài đỏ E7 phần cửa: giá trị sai trả 400 với tên trường, không ghi.
- [ ] Mở rộng hai cửa và sự kiện; bài xanh; bài cũ của 3h, 12, NT-G, DT-7 xanh.
- [ ] Commit `feat: the add and save doors take the land and road values`.

### Task 5: Đọc đường của dãy

**Files:** `src/modules/catalog/read-units.ts` (đọc `catalog_buildings.road_frontage_type`, `road_width` theo dãy của căn,
một lần cho cả danh sách, không vòng truy vấn), kiểu đọc căn.

- [ ] Bài đỏ (db): căn trống đường, dãy có → đọc ra đường của dãy kèm đánh dấu nguồn dãy; căn có → căn thắng.
- [ ] Viết; bài xanh; bài cũ của `read-units.test.ts` xanh.
- [ ] Commit `feat(catalog): a unit reads its row's road when it has none`.

### Task 6: Hồ sơ và bản nháp

**Files:** `ui/unit-fields.ts`, `ui/unit-attributes-edit.tsx`, `ui/unit-attribute-copy.ts`, `ui/draft-unit-fields.tsx`,
`ui/draft-unit-values.ts`, `ui/listing-record-edit.tsx`, `ui/listing-record-full.tsx`, `ui/record-parts/draft-rules.ts`.

- [ ] Bài đỏ E1 (jsdom): hồ sơ từng loại, tám dòng có/không theo `UNIT_FIELD_SETS`; độ dài «5,5 m»; chiều đỏ 'lot width
      reads <x>, expected 5,5 m'.
- [ ] Bài đỏ E6 (jsdom): «Diện tích» giữ nhãn và chỗ; «Diện tích đất», «Diện tích sàn» là hai dòng riêng; chiều đỏ 'living
      area replaced by lot size'.
- [ ] Bài đỏ E7 phần màn: giá trị sai nêu dưới ô ở bản nháp và hồ sơ (không lưu im).
- [ ] Tám dòng có ô nhập ở trạng thái sửa và bản nháp, đánh dấu «khác danh mục» và «Lấy lại danh mục» như năm trường cũ.
- [ ] Bài xanh; commit `feat: the record and the draft take the land and road values`.

### Task 7: Trình duyệt, bài cũ và ảnh

**Files:** `tests/e2e-db/dat-va-duong-thap-tang.spec.ts`, bảng Notes của hợp đồng, `rang/doi-bai-cu.mjs` (chép từ DT-7).

- [ ] E2 (e2e-db, bốn khổ): hồ sơ nhà phố, biệt thự, căn hộ; chiều đỏ 'condominium record shows lot field <f>'.
- [ ] E4 (e2e-db, 1440 và 360): sửa, tải lại, «Lấy lại danh mục»; chiều đỏ 'lot shape source reads <x>, expected Typed'.
- [ ] E10: bài cũ của 3h, 12, NT-G, DT-4, DT-7 xanh; mỗi dòng đổi có cặp cũ→mới ở Notes; `doi-bai-cu.mjs` không thấy dòng
      mất ngoài bảng.
- [ ] E11 (ui-check): ảnh hồ sơ nhà phố và bản nháp ở 360/1440, sáng/tối; axe không lỗi nặng mới.
- [ ] `make check`, `make e2e`; commit `test: DT-8 browser cases and pictures`.

## Thứ tự và giờ

Task 1 → 2 → 3 → 4 → 5 → 6 → 7, mỗi task một commit. Task 3 và 5 không phụ thuộc nhau sau Task 2. Ước: S3 khoảng 6–7
giờ máy, chạy thử trên mini khoảng 1 giờ, mỗi lượt chấm khoảng 55′.

## Rủi ro đã thấy

- `ontology/entities/Listing.yaml` đã khai `stories…lowRiseTypeSource` (NT-F) mà không migration nào thêm cột cho
  `listings`: DT-8 không sửa nợ ấy, ghi ở Notes để `/wiki-health` thấy.
- `numeric` không có trần: bộ đọc độ dài phải từ chối số không hữu hạn (cùng lớp lỗi «số quá lớn» của DT-7 lượt 2).

## Lời chủ kho ở Cổng Kế hoạch (trên bản nháp)

2026-12-19T05:29:11Z — chủ kho gõ trong phiên dãy L, nguyên văn:

`Cổng Kế hoạch dat-va-duong-thap-tang: duyệt hay sửa: duyệt`

Khi hàng mở, kế hoạch chép vào nhánh trùng từng byte phần trên dòng này, rồi ghi lời trên thành dòng sổ duyệt kế hoạch
(Cổng 1.5) của hồ sơ `dat-va-duong-thap-tang`, như lời Cổng Phạm vi ngày 18/12.

## Sửa sau duyệt (luật 44, ghi lúc mở hồ sơ 20/12)

Phần trên dòng này trùng từng byte bản chủ kho duyệt ở Cổng Kế hoạch 2026-12-19T05:29:11Z. Kế hoạch ấy định chép vào
`docs/superpowers/plans/2026-12-19-dat-va-duong-thap-tang.md`; hồ sơ giữ nó ở `_acceptance/dat-va-duong-thap-tang/plan.md`
để không mở thêm vùng ngoài thư mục hồ sơ. Các chỗ làm khác kế hoạch ở S3, mỗi chỗ G duyệt theo luật 31 hay 44:

- Gỡ «Không chạm `src/modules/listings/inventory-read.ts` … các tệp lưới» (giám sát quyết 2): vùng thêm
  `inventory-read.ts` và `src/app/(app)/inventory-view.ts`, chỉ ba chỗ trong inventory-read.ts, không đổi `READ_LISTINGS`
  và cột lưới; bài đỏ trước: PATCH sửa trường khác thì 16 giá trị giữ nguyên, lưới Bảng hàng không thêm cột.
- Kiểu hiển thị `length` vào `design/column-types.json`; ba bài cũ đếm kiểu (`tests/behavior.test.tsx`,
  `tests/grid.test.tsx`, `tests/loc-loi-thuong.test.ts`) mở rộng phủ; `src/components/candidate/grid-view.ts` dòng 32 cho
  cột độ dài lọc như số (không chạm `filter-words.ts`).
- `tests/db/lich-su-muc-thue-phi.db.test.ts` thêm 16 tên cột của 059, theo tiền lệ 044.
- `tests/fixtures/danh-muc/mau-thap-tang.json` và `tests/db/can-mau.ts`, chỉ thêm: danh mục mẫu có giá trị đất cho
  LK01-02, LK01-03, BT01-01 — kế hoạch thiếu phần này, phát hiện ở Task 7.
- Đường của dãy ở bản nháp «Thêm căn»: để sau (G 20/12 04:58Z), ghi Known limits; không nới vùng sang phần tìm căn của
  danh mục.
