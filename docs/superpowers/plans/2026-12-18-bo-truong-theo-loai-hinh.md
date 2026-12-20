# DT-7 — Bộ trường theo loại hình: kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bản nháp «Thêm căn» và hồ sơ căn đọc cùng một bộ trường theo loại hình mà DT-4 khai một lần trong mô hình,
máy điền loại hình khi biết dãy hay dự án, và «Mức đủ thông tin» đếm theo bộ của loại ấy.

**Architecture:** Một module thuần `src/modules/listings/field-set.ts` là chỗ duy nhất trả lời «căn này thuộc loại nào,
hiện trường nào, đếm trường nào, loại hình máy đoán là gì»; nó chỉ đọc hằng sinh từ `ontology/` (`UNIT_FIELD_SETS` của
DT-4, `UNIT_COMPLETENESS_FIELDS` của hàng này). Hai màn và hàm `completeness` gọi module ấy; máy chủ đoán loại hình lúc
đọc màn qua cửa đọc đã có. Không migration, không cửa ghi mới, không bảng mới.

**Tech Stack:** TypeScript, Next.js 16, React 19, Vitest, Playwright, Postgres của dãy; `make gen` sinh từ `ontology/`.

**Spec:** `_acceptance/bo-truong-theo-loai-hinh/contract.md` (đã duyệt 18/12, `approved_by` Phan Le Manh) ·
`the-cong-1.md` (bảy Hỏi, chủ kho chọn (a) cả bảy) · `evals.yaml` (E1–E16).

## Global Constraints

- Tên trường lấy từ DT-4 ở commit `b058c35f6` của `origin/claude/dt-4-khai-niem-dat-duong`, chưa vào nhánh chính:
  - `Apartment`: buildingName, unitNumber, propertyType, propertySubType, livingArea, directionFaces, floor, stack,
    bedroomsTotal;
  - `LowRise`: phần chung + stories, finishLevel, lotPosition, lowRiseType, bedroomsTotal, lotSizeArea,
    buildingAreaTotal, lotWidth, lotDepth, lotShape, streetName, roadFrontageType, roadWidth, openSides, streetNumber;
  - `Land`: phần chung + lotPosition, lotSizeArea, lotWidth, lotDepth, lotShape, streetName, roadFrontageType, roadWidth,
    openSides, streetNumber;
  - phần chung = buildingName, unitNumber, propertyType, propertySubType, livingArea, directionFaces.
    Mã KHÔNG chép danh sách này: chỉ đọc `UNIT_FIELD_SETS` từ `src/generated/display.ts`.
- Luật loại con của DT-4: `Apartment` ⇔ propertySubType «Condominium»; `LowRise` ⇔ «Townhouse» hay «Single Family
  Residence»; `Land` ⇔ «Unimproved Land»; giá trị khác hay trống → chưa rõ, chỉ phần chung (Hỏi-3 a).
- Không gộp nhánh DT-4 vào nhánh này. S3 chỉ bắt đầu sau khi DT-4 vào nhánh chính (Task 0).
- Không migration (Notes của hợp đồng). Trường đất và đường (OOS-1) chỉ đọc từ danh mục và chỉ hiện khi có giá trị.
- Bốn trường thấp tầng (Số tầng, Hoàn thiện, Vị trí lô, Loại thấp tầng) chỉ đọc từ danh mục (Hỏi-5 a, OOS-4).
- Nhãn chỉ từ `ontology/labels.yaml` qua `label()`; nhãn mới ≤ 17 ký tự; không chữ nhãn trong chú thích `src/` hay tên
  bài kiểm (`make check`).
- Dữ liệu mẫu chỉ `[Tên]`, `0900 000 0xx`.
- Mọi ghi đi qua `/api/v1` (cửa thêm `POST /api/v1/listings`, cửa sửa lần chào đã có), dưới `withCompany`.
- Lệnh chấm: `bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh <E>`; gốc kho suy từ vị trí tệp, không ghi cứng.

## Review Focus

1. Lần chào cũ (trước hàng này) có `propertySubType` trống hay mang giá trị RESO ngoài bốn giá trị: hồ sơ mở không lỗi,
   hiện phần chung, ô Loại hình trống — Task 2 (`subtypeOf` với giá trị lạ) và Task 6 (E8).
2. Dự án lẫn căn hộ và nhà phố, dãy chưa rõ: máy KHÔNG điền (Hỏi-4 a) — Task 2 ca «lẫn loại».
3. Đổi loại hình trong hồ sơ của lần chào đã có giá trị riêng ở trường bị ẩn: không xoá giá trị riêng trong cơ sở dữ liệu —
   Task 5 (E7, đọc lại bằng SQL).
4. Trường thấp tầng của danh mục có giá trị null: không hiện dòng rỗng, không đếm sai mức đủ — Task 3 và Task 4.
5. Đầu khách và Quản trị sàn: thấy cùng bộ trường, không có nút sửa, kể cả nút đổi loại hình — Task 4 (E12).

---

### Task 0: Gộp nhánh chính sau khi DT-4 vào, rồi đối lại tên trường

**Phục vụ:** — (điều kiện mở S3) · verify: lệnh diff ở bước 3 · independent: false

**Files:** không tệp mã; `_acceptance/bo-truong-theo-loai-hinh/decisions.jsonl`.

- [ ] Chờ DT-4 (`khai-niem-dat-duong-dia-chi`) gộp vào `origin/main`. Trước đó không bắt đầu Task 1.
- [ ] `git fetch origin && git merge origin/main` vào nhánh này.
- [ ] Đối `UNIT_FIELD_SETS` trên nhánh chính với `git show b058c35f6:src/generated/display.ts`:
      `diff <(git show b058c35f6:src/generated/display.ts | sed -n '/UNIT_FIELD_SETS/,/as const/p') <(sed -n '/UNIT_FIELD_SETS/,/as const/p' src/generated/display.ts)`.
- [ ] Khác ở danh sách trường → ghi MỘT dòng sổ `revisit` stage `S3` (tên cũ → tên mới, commit DT-4 đã gộp), sửa Global
      Constraints của kế hoạch này; không trình lại thẻ. Khác ở cách khai (không còn `subtypes`, hằng đổi tên hay đổi hình,
      luật loại con khác) → DỪNG, trình lại Cổng Phạm vi theo Hỏi-7 (a).
- [ ] Chạy `make gen && make ontology` xanh trên nhánh đã gộp.

### Task 1: Mô hình — phần được đếm và luật máy đoán loại hình (T3)

**Phục vụ:** E1, E9 · verify: `make gen && make ontology && npx vitest run tests/design-check.test.ts` · independent: false

**Files:**

- Modify: `ontology/entities/Unit.yaml` (thêm `counts` dưới từng `subtypes.<Loại>`; thêm luật `unit-subtype-guess`)
- Modify: `ontology/glossary/Completeness.md` (nghĩa mới), rồi `make derived` vẽ lại `ontology/glossary.md`
- Modify: `tools/design_codegen.py` (sinh `UNIT_COMPLETENESS_FIELDS`, dừng khi một trường của `counts` không nằm trong
  `fields` của loại ấy)
- Generated: `src/generated/display.ts`
- Test: `tests/design-check.test.ts`

**Interfaces:**

- Produces: `UNIT_COMPLETENESS_FIELDS: { Apartment: readonly UnitField[]; LowRise: …; Land: … }` trong
  `src/generated/display.ts`.

- [ ] Bài đỏ trước: `tests/design-check.test.ts` thêm hai ca — `UNIT_COMPLETENESS_FIELDS[k]` là tập con của
      `UNIT_FIELD_SETS[k]` với mọi k; một `counts` chứa trường ngoài `fields` làm `design_codegen` thoát khác 0 với thông
      điệp `count field not in set`.
- [ ] `counts` của mỗi loại (Hỏi-1 a — trường của căn mà bộ đánh dấu là cần): `Apartment`: livingArea, directionFaces,
      floor, bedroomsTotal; `LowRise`: livingArea, directionFaces, stories, bedroomsTotal; `Land`: lotSizeArea,
      directionFaces. Trường đất và đường khác KHÔNG đếm (OOS-1: chưa sửa được ở hàng này).
- [ ] Luật `unit-subtype-guess` (Hỏi-4 a): loại hình của căn danh mục là của chính nó; căn chờ khớp lấy loại hình chung
      của mọi căn danh mục trong dãy đã biết; dãy chưa rõ hay không chung một loại thì xét mọi căn của dự án; vẫn không chung
      một loại thì không điền.
- [ ] `Completeness.md`: năm phần của lần chào cộng các trường `counts` của loại hình căn; căn chưa rõ loại hình chỉ năm
      phần và nêu «Loại hình» là phần thiếu.
- [ ] `make gen && make ontology && npx vitest run tests/design-check.test.ts` xanh. Commit
      `feat(ontology): count fields and subtype guess for unit field sets (DT-7)`.

### Task 2: Module thuần `field-set.ts`

**Phục vụ:** E1, E3, E6 · verify: `npx vitest run tests/bo-truong-theo-loai-hinh.test.ts` · independent: false

**Files:**

- Create: `src/modules/listings/field-set.ts`, xuất qua `src/modules/listings/index.ts`
- Test: `tests/bo-truong-theo-loai-hinh.test.ts`

**Interfaces:**

- Produces:
  - `type UnitSubtype = keyof typeof UNIT_FIELD_SETS`
  - `subtypeOf(propertySubType: string | null | undefined): UnitSubtype | null`
  - `fieldsFor(subtype: UnitSubtype | null): readonly UnitField[]` — `null` → phần chung (giao của ba bộ, giữ thứ tự)
  - `countedFor(subtype: UnitSubtype | null): readonly UnitField[]`
  - `guessSubType(input: { own: string | null; stack: readonly (string | null)[]; project: readonly (string | null)[] }): { value: string; from: "catalog" | "stack" | "project" } | null`
  - `keepOnSave(values: Partial<Record<UnitField, unknown>>, subtype: UnitSubtype | null): Partial<Record<UnitField, unknown>>` (Hỏi-2 a)

- [ ] Bài đỏ trước (E1, E3 phần hàm): ma trận viết trước bốn giá trị `PropertySubType` + trống + một giá trị RESO lạ ×
      `subtypeOf`/`fieldsFor`, so với `UNIT_FIELD_SETS` đọc trong bài (không chép tay); `guessSubType` với ca dãy chung một
      loại, dãy lẫn loại → dự án chung, dự án lẫn → `null`, căn danh mục thắng dãy; `keepOnSave` bỏ trường ngoài bộ. Chiều
      đỏ: thêm một trường vào `UNIT_FIELD_SETS` trong bản sao → bài đếm số ô báo `field set drift`.
- [ ] Viết hàm cho xanh; không danh sách trường nào trong tệp.
- [ ] `npx vitest run tests/bo-truong-theo-loai-hinh.test.ts` xanh. Commit.

### Task 3: «Mức đủ thông tin» theo loại hình

**Phục vụ:** E9, E12 · verify: `npx vitest run tests/bo-truong-theo-loai-hinh-du.test.ts tests/ho-so-du-thong-tin.test.ts` · independent: false

**Files:**

- Modify: `src/modules/listings/record.ts` (`completeness`)
- Modify: `src/modules/listings/ui/record-parts/call-mode-rules.ts`, `ready.tsx`, `order.ts` (chỗ đếm và nhảy tới trường)
- Test: `tests/bo-truong-theo-loai-hinh-du.test.ts`; đổi đáp án ở `tests/ho-so-du-thong-tin.test.ts(x)` (ghi Notes)

**Interfaces:**

- Consumes: `countedFor`, `subtypeOf` (Task 2).
- Produces: `completeness(listing, unit: { propertySubType?: string | null } & Partial<Record<UnitField, unknown>>): Completeness`
  với `missing: (CompletenessPart | UnitField | "propertySubType")[]`.

- [ ] Bài đỏ trước (E9): ma trận viết trước loại × «phần đã có / phần cần», in số ca và assert bằng tích; chưa rõ loại →
      `need` 5 + 1 (Loại hình); một luật cho hồ sơ và chế độ Gọi (gọi cùng hàm, bài so hai chỗ cho cùng đầu vào).
- [ ] Sửa `completeness` và hai chỗ gọi; bấm một phần thiếu tới đúng `id` ô của trường ấy.
- [ ] Đổi đáp án «/5» của bài cũ chỉ ở chỗ đếm; liệt từng bài đổi vào Notes của hợp đồng (AC-8). Commit.

### Task 4: Hồ sơ căn đọc và sửa theo bộ trường

**Phục vụ:** E1, E2, E6, E10, E12 · verify: `npx vitest run tests/bo-truong-theo-loai-hinh-man.test.tsx` · independent: false

**Files:**

- Modify: `src/modules/listings/ui/listing-record-full.tsx`, `src/modules/listings/ui/listing-record-edit.tsx`
  (bỏ danh sách `unitAttributes` viết tay ở dòng ~105, đọc `fieldsFor`)
- Modify: `src/app/(app)/inventory-view.ts`, `src/modules/catalog/read-units.ts` (đưa trường thấp tầng và đất của danh
  mục lên màn; tính `guessSubType` lúc đọc)
- Test: `tests/bo-truong-theo-loai-hinh-man.test.tsx`

**Interfaces:**

- Consumes: `fieldsFor`, `subtypeOf`, `guessSubType`, `completeness`.

- [ ] Bài đỏ trước (E1, E2 phần jsdom, E6): dựng hồ sơ thật cho căn mỗi loại và căn chưa rõ; thứ tự trường bằng
      `fieldsFor`; căn hộ không có ô thấp tầng, thấp tầng không có Tầng, Trục; trường null không hiện; chữ «Dãy» cho
      `LowRise`, «Toà» cho `Apartment` (Hỏi-6 a, nhãn qua `label`); đổi loại hình trong trạng thái sửa → bộ đổi ngay, giá trị
      đã gõ của trường ẩn còn khi đổi về. Đầu khách, Quản trị sàn: không nút sửa nào, kể cả Loại hình.
- [ ] Dòng nguồn của Loại hình theo Hỏi-4 a (nhãn nguồn đã có «Theo danh mục»; không nhãn mới nếu đủ).
- [ ] `grep` trong bài: `src/modules/listings/ui/**` không còn mảng chuỗi tên trường của bộ (bài E1 đọc tệp).
- [ ] Commit.

### Task 5: Bản nháp «Thêm căn» và thân cửa thêm

**Phục vụ:** E4, E5, E7, E8, E11, E13 · verify: `bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E5` (Postgres của dãy) · independent: false

**Files:**

- Modify: `src/modules/listings/ui/listing-record-draft.tsx`, `src/modules/listings/ui/record-parts/order.ts`
  (`RECORD_DRAFT_PARTS`)
- Modify: `src/modules/listings/add-listing-body.ts` (`AddListingBodySchema` nhận `unitAttributes` của bộ, Hỏi-5 a),
  `src/modules/listings/add-listing.ts` (ghi cùng giao dịch, nguồn «Sàn gõ»)
- Test: `tests/db/bo-truong-theo-loai-hinh.db.test.ts`, `tests/e2e-db/bo-truong-theo-loai-hinh.spec.ts`

**Interfaces:**

- Consumes: `fieldsFor`, `keepOnSave`, `guessSubType`.
- Produces: `AddListingBody.unitAttributes?: Partial<Record<UnitField, unknown>>` (chỉ trường lần chào lưu được hôm nay).

- [ ] Bài đỏ trước (E5, E7, E8 trên Postgres của dãy, qua `/api/v1` dưới vai không sở hữu bảng): thêm căn với loại hình
      máy điền rồi đổi → lần chào mang giá trị riêng nguồn «Sàn gõ», danh mục không đổi dòng nào (đếm trước/sau);
      «Lấy lại danh mục» đưa về loại máy điền; đổi loại trong hồ sơ của lần chào có giá trị riêng ở trường bị ẩn → đọc lại
      bằng SQL không mất giá trị; lưu không loại hình → lần chào «Chưa đủ để rao», hồ sơ mở, Bảng hàng có dòng. Đối chứng
      dương mỗi vế âm cùng lô.
- [ ] `keepOnSave` chạy ở khách VÀ máy chủ kiểm lại: thân mang trường ngoài bộ thì bỏ qua, không lỗi.
- [ ] Commit.

### Task 6: Bộ chấm, bài cũ và màn ở bốn khổ

**Phục vụ:** E12–E16 · verify: `bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E12` rồi lượt `s4` · independent: false

**Files:**

- Create: `_acceptance/bo-truong-theo-loai-hinh/rang/chay.sh` (một nhánh cho mỗi `E<n>` của `evals.yaml`, gốc kho suy từ
  `$(dirname "$0")/../../..`, `chay.sh anh` chụp hồ sơ hai loại ở 1440 sáng, 1024 tối)
- Modify: `tests/e2e-db/bo-truong-theo-loai-hinh.spec.ts` (360, 414, 1024, 1440 × sáng, tối; axe)
- Modify: `tests/e2e/` bài axe nếu màn mới có trạng thái mới

- [ ] Chạy E1–E9, E12 trên Studio từng tệp (hẹp); E11, E13, E16 (e2e) qua lượt `s4` hoặc trên mini, không trên Studio khi
      dãy khác giữ `s4`.
- [ ] Bài cũ của 3b, 3h, 12, 12b, NT-G xanh; bài đổi ghi Notes.
- [ ] `make check` xanh (qua lượt), rồi `contract status: implemented`, commit, vào S4.

## Ghi chú cho người duyệt kế hoạch

- Mọi task tuần tự (`independent: false`): cùng `src/modules/listings/**` và cùng hằng sinh.

- Phần thay đổi nghĩa nghiệp vụ (T3) nằm trọn ở Task 1: danh sách trường được đếm của từng loại, và luật máy đoán loại
  hình. Danh sách `counts` ở Task 1 là khuyến nghị của máy theo Hỏi-1 (a); Cổng 1.5 là chỗ chủ kho sửa nó.
- Thứ tự gộp: sau DT-4; không song song với DT-6, BH-1, BH-2, BH-4, BH-5, 18d (cùng `src/modules/listings/**`).
