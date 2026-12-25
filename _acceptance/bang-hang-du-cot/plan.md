# Bảng hàng đủ cột (3i) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
> Steps use checkbox (`- [ ]`) syntax for tracking. Mỗi task: bài đỏ trước, chạy thấy đỏ, mã, chạy thấy xanh, một commit.

**Goal:** Bảng hàng có ba cột Loại hình, Tầng, Hướng đọc giá trị riêng của tin: lọc, sắp, sửa trên ô và dán từ Sheet được.

**Architecture:** Dữ liệu, cửa ghi và ô sửa của năm thông tin căn đã có từ hàng 3h; hàng này đưa ba thông tin còn lại lên lưới. Ô Loại
hình giữ mã chuẩn, chữ hiện qua `valueLabels` như cột Đầu chủ. Lưới chung nhận hai khai báo tuỳ chọn trên cột; cột không khai
thì chạy đúng đường cũ.

**Tech Stack:** TypeScript, Next.js 16, React 19, Vitest (jsdom), Playwright.

**Spec:** `contract.md` (AC-1…AC-9), `design.md`, `evals.yaml` (E1–E13), cùng thư mục. Chủ kho chọn ở Cổng Phạm vi 23/12: **lối B ·
cho dán · gõ khoảng**.

## Tóm tắt cho người duyệt

| Người dùng thấy gì khác | Đụng đâu | Phục vụ tiêu chí |
|---|---|---|
| Đầu chủ thấy Loại hình, Tầng, Hướng ngay sau Phòng ngủ, ẩn hiện được, có chấm khi khác danh mục | `inventory-rows.ts`, `attribute-cells.ts`, `inventory-grid.tsx`, `page.tsx` | AC-1 (ba cột đúng chỗ), AC-2 (đúng giá trị) |
| Người lọc gõ «10-20» ở Tầng, chọn trong danh sách ở Hướng và Loại hình | năm tệp lưới chung ở `src/components/candidate/` | AC-4 (lọc và sắp), AC-9 (lưới khác như cũ) |
| Góc nhìn và địa chỉ đã lưu vẫn đúng khi sàn đổi chữ của loại hình | `filter-address.ts` | AC-3 (lưu mã, không lưu chữ) |
| Đầu chủ sửa ba ô tại chỗ; ô Tầng của nhà phố, đất và căn chưa rõ loại nói vì sao không mở | `listing-cell-edit.tsx`, `use-listing-cell-edit.tsx`, `cell-edit-copy.ts` | AC-5 (sửa trên ô), AC-6 (Tầng theo loại) |
| Đầu chủ dán cả ba cột từ Sheet, xem trước rồi áp, hoàn tác một lần | `listing-paste.ts` | AC-7 (dán) |
| Bốn khổ màn, sáng và tối: chữ không bị cắt, thẻ điện thoại như cũ | bài trình duyệt | AC-8 (bốn khổ) |

## Điều kiện trước

- DT-6 (#423) và NT-I đã vào `main`, giám sát nhắn sha (G-1912-523). Trước đó không sửa tệp nào dưới `src/`, `tests/`.
- Đã gộp `origin/main` `03521dded` ngày 24/12 (`dde33efa4`). Trong các tệp kế hoạch này sửa, `main` chỉ đổi `page.tsx` (quyền thêm
  căn của DT-6). NT-S #417 không sửa tệp nào ở đây. Ba chỗ lệch đã sửa dưới đây: tệp quan sát lưới đã có sẵn từ BH-6, cột Hướng giữ
  kiểu chữ của mô hình, và bài của BH-6 cần bỏ khai báo mới khỏi phần quan sát.
- Việc cần cơ sở dữ liệu, trình duyệt hay `make check`: xin lượt `s4`, chờ, chạy, nhả. Cổng 3492, `DB_LANE=b DB_PORT=5592`.

## Global Constraints

- Thứ tự cột: … Về tay, Đầu chủ, Diện tích, Phòng ngủ, **Loại hình, Tầng, Hướng**, rồi các cột cũ. Đủ 18 cột.
- Nhãn chỉ từ `label()`; không nhãn mới, không đổi `ontology/`, không migration, không cửa ghi mới.
- Góc nhìn và địa chỉ mang mã chuẩn (`Single Family Residence`), không mang chữ («Biệt thự»).
- Tầng chỉ thuộc căn hộ. Nguồn duy nhất: `fieldsFor(subtypeOf(code)).includes("floor")` ở `field-set.ts`; không viết danh sách loại.
- Đổi loại không bao giờ xoá giá trị Tầng đã lưu; chỉ ô ngừng hiện.
- Hai câu khoá: «Nhà phố không có Tầng.» và «Chọn Loại hình trước.», chữ khái niệm lấy từ bảng nhãn.
- Mỗi ca bài mang đúng tên ở `rang/chay.sh`, tự chạy bản phá và ghim câu đỏ ghi ở `evals.yaml`.
- Kỳ vọng cũ chỉ đổi trong tám tệp ở Notes của hợp đồng, ghi từng dòng vào `rang/mien-ky-vong.json` **trước** khi sửa bài. Bài
  nào khác đỏ thì dừng, hỏi giám sát.
- Không commit khi `make check` đang chạy. Chạy `/verify` ngay trước commit mã.

## Review Focus

1. Bỏ tích dòng Loại hình trong hộp xem trước mà vẫn tích dòng Tầng đi cùng: không được ghi tầng vào nhà phố (Task 4).
2. Lưu Loại hình hỏng sau khi ô Tầng đã trống: ô Tầng hiện lại giá trị cũ, không trống luôn (Task 3).
3. Gõ «8A» vào ô lọc Tầng: ô báo chưa đọc được như mọi ô số, bảng không lọc, không hiện 0 căn (Task 1).
4. Danh mục ghi hướng hay loại hình ngoài danh sách chuẩn: Hướng vẫn hiện nguyên chữ, đứng cuối danh sách lọc; Loại hình coi như
   chưa rõ, không hiện mã (Task 2).
5. Hai loại hình mang cùng một chữ: dán chữ ấy thì bỏ kèm lý do, không đoán (Task 4).

---

### Task 1: Hai khai báo tuỳ chọn trên cột của lưới chung

Phục vụ E4, E11, một phần E8 · `independent: false`

**Files:** Modify `src/components/candidate/{column-kind.ts,grid-view.ts,filter-words.ts,column-filter-cell.tsx,data-region.tsx}` ·
Create `tests/bang-hang-du-cot.test.ts`, `tests/bang-hang-du-cot.test.tsx` · Dùng lại, không sửa: `tests/support/luoi-khac-quan-sat.ts`
và bảng chụp `tests/support/luoi-khac-goc.json` của BH-6

**Produces:**

```ts
// column-kind.ts, on TypedColumn — both optional; absent = today's behaviour
/** How the column's values are read when filtered: a choice listed in this order, or the number its text starts with. */
filterBy?: { as: "choice"; order: readonly string[] } | { as: "leading-number" };
/** Room in ch kept after the value for a mark; the column then fits its content, whatever its kind. */
markRoomCh?: number;

// grid-view.ts
export function filterModeOf(column: TypedColumn): FilterMode; // filterBy first, else filterModeFor(column.kind)
export function leadingNumber(value: unknown): number | null;  // "15A" → 15, "8" → 8, "" / null / "B1" → null
```

- [ ] **Chụp trước khi sửa mã:** bảng chụp của BH-6 đã giữ đúng các điều này (chữ ô, danh sách lọc, thứ tự xếp, nhóm, bề rộng, chữ
  chip, địa chỉ) cho 15 cột cũ của Bảng hàng trừ Đầu chủ, bảy cột Liên hệ, sáu cột Đã gửi và năm kiểu trường riêng, và bài của BH-6
  xanh trên `main` hiện tại. Ca `cot-cu-giu-nguyen` so các cột ấy với bảng, trừ ba cột mới, đếm đủ cột; xanh ngay vì chưa sửa gì.
- [ ] Bài đỏ `loc-khoang-tang`, `loc-dung-gia-tri`, `sap-tang` trên cột dựng tay, tầng 2, 8, 8A, 9, 10, 12A, 15A, 20, 21 (bản trên lưới thật thêm ở Task 2):

  | Gõ | Ra |
  |---|---|
  | `10-20` | 10, 12A, 15A, 20 |
  | `8` | 8, 8A |
  | `<=9` | 2, 8, 8A, 9 |
  | `>=15` | 15A, 20, 21 |
  | `10-`, `8A` | chưa đọc được: đủ chín căn, ô được đánh dấu |

  Chip của `10-20` là «Tầng: từ 10 đến 20». Bản phá: so tầng theo chữ → «loc-khoang-tang: 10-20 mất tầng 15A».
- [ ] `filterModeOf` thay `filterModeFor(column.kind)` ở mọi nơi có cột trong tay: `filterIsInvalid`, `columnMatches`,
  `clearedFilters`, `filterWords`, `ColumnFilterCell`, `filterOptions`, `floorCh`. Nhánh số của `columnMatches` đọc
  `leadingNumber(value)` khi cột khai `leading-number`; ô trống không khớp luật nào.
- [ ] `filterOptions`: cột khai `choice` xếp theo `order`, giá trị ngoài `order` đứng cuối theo thứ tự gặp.
- [ ] Không sửa `sortKey`: phép so chữ hiện nay đã ra 2, 8, 8A, 10, 12A. `sap-tang` giữ điều đó; ô trống cuối cả hai chiều. Sắp Hướng
  và Loại hình theo chữ đang hiện, như cột Đầu chủ.
- [ ] `fittedWidthCh`, `fullWidthCh`: cột khai `markRoomCh` co theo chữ rồi cộng chỗ ấy. `ColumnFilterCell` dùng dạng gọn cho cả cột
  khai `markRoomCh`, vì cột hẹp. Bản phá: mọi cột chừa chỗ → «cot-cu-giu-nguyen: <lưới> › <cột> đổi bề rộng».
- [ ] `npx vitest run tests/bang-hang-du-cot.test.ts tests/bang-hang-du-cot.test.tsx src/components/candidate --coverage.enabled=false`
  xanh. Commit `feat(grid): a column can say how its values are filtered and keep room for a mark`.

### Task 2: Ba cột trên Bảng hàng, bỏ lối thử

Phục vụ E1, E2, E3 (phần đơn vị), E4 (lưới thật), E10, E12 · `independent: false`

**Files:** Modify `src/modules/listings/ui/{inventory-rows.ts,attribute-cells.ts,inventory-grid.tsx,filter-address.ts,query-words.ts}`,
`src/app/(app)/inventory/page.tsx` · Delete `src/app/(app)/inventory/columns-proto.ts` · Test hai tệp của Task 1,
`tests/loc-loi-thuong.test.ts`

**Consumes:** `filterBy`, `markRoomCh`, `filterModeOf`. **Produces:**

```ts
// attribute-cells.ts
export const floorFits = (subType: string | null | undefined): boolean; // fieldsFor(subtypeOf(subType)).includes("floor")
export function attributeCells(own, catalog): Partial<GridRow>; // sub type as its CODE; floor null when !floorFits(code)
// inventory-rows.ts — the 5th parameter of inventoryColumns, in place of moreAttributes
export interface AttributeHeaders { propertySubType: string; floor: string; directionFaces: string }
```

- [ ] Bài đỏ:
  - `thu-tu-cot`: 18 tiêu đề bằng danh sách viết trước; bỏ ba cột mới còn đúng 15 cột cũ theo thứ tự cũ.
  - `ten-cot-theo-san`: sàn đặt chữ «Tầng số» cho khái niệm Tầng thì tiêu đề là «Tầng số».
  - `goc-nhin-cu`: góc nhìn ghi trước khi có ba cột, mở lại thấy ba cột và vẫn ẩn cột đã ẩn.
  - `gia-tri-o`: 3 cột × 5 nguồn, so với giá trị hồ sơ căn đọc từ cùng tin; thêm Hướng «Đông - Nam» từ danh mục vẫn hiện nguyên.
  - `tang-theo-loai`: năm loại × có và không có tầng; chỉ căn hộ hiện tầng và chấm.
  - `doi-chu-giu-loc`, `ma-la`: như `evals.yaml` E3.
- [ ] `inventoryColumns` chèn ba cột ngay sau `Unit.bedroomsTotal`, trước bốn cột chi tiết, khi được trao `AttributeHeaders`; không
  trao thì như cũ (bài ghim tám cột không đổi). Loại hình: `valueColumn` kiểu `select`, `valueLabels` = `words.subTypes`,
  `filterBy` theo `PROPERTY_SUB_TYPES`. Hướng: giữ kiểu `text` của mô hình, `filterBy` theo `DIRECTION_VALUES`, **không**
  `valueLabels` (chữ lạ của danh mục sẽ thành ô trống). Tầng: kiểu `text`, `leading-number`, canh trái.
- [ ] `withMarkRoom` khai `markRoomCh` cho ba cột mới và giữ nguyên cách cộng `widthCh` của Diện tích, Phòng ngủ.
- [ ] Ô giữ mã: sửa **cả bốn** chỗ đang so với chữ — `attributeCells`, `attributeCellFields` (lựa chọn là mã), `attributeChange`
  (gửi thẳng mã, mã lạ bị từ chối chứ không thành `null`), và `subTypeOf` (bỏ hàm, nơi gọi dùng mã). Một danh sách năm thuộc tính
  thay `GRID_ATTRIBUTES`, `MORE_ATTRIBUTES`.
- [ ] `differsOf` không vẽ chấm ở ô Tầng khi `!floorFits`. `filter-address.ts` đổi sang `filterModeOf`.
- [ ] `page.tsx`: ba tiêu đề qua `label(…, overrides)` như Diện tích. Xoá `columns-proto.ts`, `more`, `?columns=` và từ `columns` trong
  `QUERY_WORD`.
- [ ] Đổi kỳ vọng ở `tests/loc-loi-thuong.test.ts`, ghi miễn trước: danh sách cột đầy đủ và bảng ghim địa chỉ thêm ba dòng; dòng
  `columns: "kept"` của bảng từ địa chỉ bỏ đi vì từ ấy không còn (AC-9). Ca «cột người đọc không có» dựng người đọc bằng
  `inventoryColumns` không trao `AttributeHeaders`.
- [ ] Bài `luoi-khac-giu-nguyen` của BH-6 quan sát cả ba cột này như cột không khai gì. Sửa một chỗ ở
  `tests/support/luoi-khac-quan-sat.ts`: bỏ khai báo mới khỏi ba cột trước khi quan sát. Bảng chụp, số cột 36 và bài giữ nguyên. Tệp
  này ngoài tám tệp ở Notes: chờ giám sát cho phép rồi mới sửa.
- [ ] `chay.sh` E1, E2, E4, E11 và `npx tsc --noEmit` xanh; `grep -rn "columns=five\|columnsProto" src` rỗng. Commit
  `feat(listings): property type, floor and direction are columns of the inventory grid`.

### Task 3: Sửa trên ô, và ô Tầng theo loại hình

Phục vụ E5, E6 · `independent: false`

**Files:** Modify `src/modules/listings/ui/{listing-cell-edit.tsx,use-listing-cell-edit.tsx,cell-edit-copy.ts,attribute-cells.ts}` ·
Test `tests/bang-hang-du-cot.test.tsx`

**Consumes:** `floorFits`, `attributeCells`. **Produces:**

```ts
// attribute-cells.ts: the five cells once `changes` are taken (null = the catalog again)
export function cellsAfter(own, catalog, changes: Partial<Record<UnitAttributeField, string | number | null>>): Partial<GridRow>;
// listing-cell-edit.tsx: `attributes` present only on a grid with the floor column
export function lockedReasons(row, customFields?, attributes?: { subTypes; typeHeader: string; floorHeader: string });
// CustomCellField gains: labels?: Readonly<Record<string, string>>  — the word of each option; the option itself when absent
```

- [ ] Bài đỏ trên lưới thật (jsdom), ngoài các ca có cơ sở dữ liệu ở Task 5:
  - ô Tầng của nhà phố, biệt thự, đất, chưa rõ loại: khoá, đúng câu; căn hộ mở được;
  - nhà phố đã bán: câu «đã bán», không phải câu loại hình;
  - đổi A sang Nhà phố: ô Tầng trống và khoá ngay; Hoàn tác: hiện lại 12;
  - cửa ghi trả lỗi khi đổi loại: Loại hình **và** Tầng về như cũ;
  - chọn «theo danh mục» ở Loại hình: ô Tầng theo loại của danh mục.
- [ ] `lockedReasons` xét Tầng sau lý do trạng thái, đọc mã loại hình ngay trong dòng, nên mọi `patch` tự khoá lại đúng.
- [ ] `saveAttribute`: ô hiện ngay bằng `cellsAfter`; `before` giữ cả năm ô, nên lỗi và Hoàn tác trả lại đủ. Câu báo lấy chữ của
  mã qua `attributeText`.
- [ ] `CustomChoiceEditor` hiện `labels[o] ?? o`, lưu `o`. Trường riêng của sàn không khai `labels` nên không đổi.
- [ ] `npx vitest run tests/bang-hang-du-cot.test.tsx tests/tin-rao-giu-gia-tri-rieng.test.tsx src/modules/listings/ui
  --coverage.enabled=false` xanh. Commit `feat(listings): edit type, floor and direction on the cell, floor by property type`.

### Task 4: Dán từ Sheet

Phục vụ E7 · `independent: false`

**Files:** Modify `src/modules/listings/ui/{listing-paste.ts,use-listing-cell-edit.tsx,attribute-cells.ts}` ·
Test `tests/bang-hang-du-cot.test.ts`

**Consumes:** `floorFits`, `cellsAfter`, hai câu khoá của Task 3. **Produces:**

```ts
// attribute-cells.ts: by the shown word, folded; two types with one word → not-an-option
export function readSubType(raw: string, words: UnitAttributeWords): AttributeRead<ListingPropertySubType>;
// PasteWrite gains: needs?: string — the line id this write depends on
```

- [ ] Bài đỏ `doc-o-dan` (tám chữ dán × ba cột) và `dan-loai-va-tang`:

  | Dòng đang là | Dán | Tầng |
  |---|---|---|
  | căn hộ | Nhà phố + 12 | bỏ, «Nhà phố không có Tầng.» |
  | nhà phố | Căn hộ + 12 | nhận, `needs` = dòng Loại hình |
  | chưa rõ | 12 | bỏ, «Chọn Loại hình trước.» |
  | chưa rõ | «xyz» + 12 | bỏ, «Chọn Loại hình trước.» |
  | căn hộ | «xyz» + 12 | nhận |

  Thêm: bỏ tích dòng Loại hình thì dòng Tầng có `needs` không được ghi; hai loại cùng chữ thì bỏ.
- [ ] `planPaste` đọc ô Loại hình của mỗi dòng trước rồi mới xét ô Tầng, không phụ thuộc thứ tự cột. Bỏ `PASTE_ATTRIBUTES`: nhận
  thuộc tính nào lưới có ô sửa (`attributes.fields`), nên lưới chỉ khai hai ô vẫn bỏ ba thông tin kia như cũ.
- [ ] Dòng Loại hình ghi trước dòng Tầng cùng căn. `applyPaste` bỏ qua dòng có `needs` không được tích, và số ô ở câu báo là số ô thật
  sự ghi.
- [ ] Sau mỗi lần ghi, hoàn tác hay lỗi, năm ô của dòng vẽ lại từ `currentOf` bằng `attributeCells`.
- [ ] Dòng thêm căn không đổi mã: ca `dan-dong-them-can` ở Task 5 giữ rằng ba cột vẫn bị bỏ và được gọi tên.
- [ ] `npx vitest run tests/bang-hang-du-cot.test.ts src/modules/listings/ui/listing-paste.test.ts tests/tin-rao-gia-tri-rieng.test.ts
  --coverage.enabled=false` xanh. Commit `feat(listings): a paste takes property type, floor and direction`.

### Task 5: Bài trình duyệt, và kỳ vọng cũ

Phục vụ E3, E5, E6, E7, E8, E13 · `independent: false` · cần lượt `s4`

**Files:** Create `tests/e2e/bang-hang-du-cot.spec.ts`, `tests/e2e-db/bang-hang-du-cot.spec.ts` · Modify bảy tệp bài trình duyệt ở Notes
của hợp đồng, `rang/mien-ky-vong.json`

- [ ] Bảng mẫu: `bon-kho-sang-toi`, `axe (light)`, `axe (dark)` ở bốn khổ; `the-can-giu-nguyen` ở 360, 414; `cot-hai-khong-so` ở 1024,
  1440. Đo hộp chữ và hộp chấm trên ô có chấm của cả ba cột; Tầng đo chấm đứng gần chữ.
- [ ] Có cơ sở dữ liệu: `goc-nhin-luu-that`, `sua-tren-o`, `o-khoa`, `ho-so-khop-bang`, `doi-loai-giu-tang`, `o-tang-khoa-theo-loai`,
  `dan-mot-lan`, `dan-khoi-cu`, `dan-dong-them-can`, `di-bang-ban-phim`. Dữ liệu tạo qua cửa thật; tên người là `[Tên]`.
- [ ] Bài cũ: số cột 15 thành 18, danh sách tiêu đề, số ô lọc. `tests/e2e/loc-loi-thuong.spec.ts` dựng «cột người xem không có» bằng cột
  Về tay hay Đầu chủ mà vai ấy không thấy; bảng mẫu không có cột như vậy thì hỏi giám sát trước khi đổi điều được đo.
- [ ] `chay.sh` E3, E5, E6, E7, E8, E13 xanh; mở từng ảnh của E13 mà nhìn. Commit
  `test(listings): browser checks of the three new inventory columns`.

### Task 6: Hồ sơ và kiểm trước lượt chấm

Phục vụ E9, E10, E12 · `independent: false`

- [ ] `chung-minh-man.md` đủ phần của trạng thái `implemented` (ảnh cạnh màn mẫu, bảng so); `wiki/entities/listing.md` nói ba cột và luật ô
  Tầng; `make log`.
- [ ] Chạy sàn thiết kế cuối S3 (khối `DESIGN-FLOOR-S3` của feature-loop).
- [ ] Gộp `origin/main` lần cuối, rồi trong một lượt `s4`: `make check`, `npm run build`, `chay.sh` E1–E13, trọn `make e2e`.
- [ ] Đẩy nhánh, mở PR nháp, không bật tự gộp. Hợp đồng sang `implemented`, vào lượt chấm.

## Tự soát

- Phủ tiêu chí: AC-1 → Task 2 · AC-2 → 2 · AC-3 → 2, 5 · AC-4 → 1, 2 · AC-5 → 3, 5 · AC-6 → 2, 3, 5 · AC-7 → 4, 5 · AC-8 → 1, 5 ·
  AC-9 → 1, 2, 5, 6.
- Các task nối nhau qua cùng tệp nên làm tuần tự, không chia nhánh song song.
- Rủi ro lớn nhất: ô Loại hình đổi từ chữ sang mã ở bốn chỗ. Sót một chỗ thì sửa Loại hình thành «theo danh mục» mà không báo gì.
  Ca `sua-tren-o` đọc lại từ cơ sở dữ liệu để bắt đúng lỗi này.
