# DT-10 · do-dau-ra-trang-khach — kế hoạch thi công

**Goal:** Trường nội bộ nào tới được khách thì bộ kiểm đỏ và gọi đúng tên trường, đúng lớp.

**Architecture:** `PUBLIC_UNIT_FIELDS` điều khiển `publicUnit` qua một bảng hàm đọc. Phép đo dựng phần khách nhận hai lần từ
cùng một căn, chỉ khác một trường nội bộ, rồi so năm lớp. Cùng hàm đo ấy chạy trên bản chép đã phá của mã nguồn để chứng chiều đỏ.

**Tech Stack:** TypeScript, Vitest. Không migration, không ontology, không giao diện.

**Spec:** `docs/superpowers/specs/2026-12-22-do-dau-ra-trang-khach-design.md`; tiêu chí và phép đo ở `_acceptance/do-dau-ra-trang-khach/`
(Cổng Phạm vi duyệt 22/12).

## Ràng buộc chung

- Chữ khách đọc không đổi một ký tự; vẫn đúng chín trường công khai.
- Giữ tên và dạng chữ `PUBLIC_UNIT_FIELDS = [ ... ]`: phép đo đã ký của DT-4 đọc nó bằng biểu thức chính quy.
- Không sửa `customer-copy.ts`, `tests/chep-cho-khach-luat-an.test.ts`, `tests/support/send-units.ts`, `src/modules/sharing/ui/`.
- Dữ liệu thử chỉ `[Tên]` và `0900 000 0xx`. Thư mục tạm chỉ qua `tests/support/temp-dir.ts`.
- Lệnh chạy cả bộ kiểm chỉ chạy khi giám sát đã cấp lượt máy.

## Việc 1 — Danh sách điều khiển hàm dựng

Files: `src/modules/sharing/public-unit.ts`, `tests/do-dau-ra-trang-khach.test.ts` (mới) · phục vụ E1 · `independent: false`

1. Viết nhóm ca «một chỗ» trước: khoá của dữ liệu bằng danh sách và bằng chín tên viết trước; bản chép bỏ `price` khỏi danh sách; bản
   chép thêm hàm đọc `streetNumber` ngoài danh sách; bản chép gắn thêm khoá sau khi dựng. Chạy, thấy đỏ ở hai ca giữa.
2. Thay thân `publicUnit` bằng bảng hàm đọc, kiểu suy từ bảng:

   ```ts
   type Source = { listing: Listing; effective: ReturnType<typeof effectiveAttributes> };

   /** How each public field is read. A reader missing for a listed field, or one for a field not listed, fails the type check. */
   const READERS = {
     propertySubType: ({ effective }) => effective.propertySubType.value,
     bedrooms: ({ effective }) => num(effective.bedroomsTotal.value),
     building: ({ listing }) => text(listing.buildingName),
     project: ({ listing }) => text(listing.subdivisionName),
     livingArea: ({ effective }) => num(effective.livingArea.value),
     directionFaces: ({ effective }) => text(effective.directionFaces.value),
     furnished: ({ listing }) => listing.furnished ?? null,
     floorBand: ({ effective }) => floorBand(effective.floor.value),
     price: ({ listing }) => num(listing.listPrice),
   } satisfies { [K in PublicUnitField]: (from: Source) => unknown };

   export type PublicUnit = { [K in PublicUnitField]: ReturnType<(typeof READERS)[K]> };

   export function publicUnit(
     listing: Listing,
     catalogUnit?: CatalogAttributes | null,
   ): PublicUnit {
     const from: Source = { listing, effective: effectiveAttributes(listing, catalogUnit) };
     return Object.fromEntries(PUBLIC_UNIT_FIELDS.map((f) => [f, READERS[f](from)])) as PublicUnit;
   }
   ```

   `text` và `num` chuyển lên trên bảng. `PublicUnit` không được rộng ra: kiểm kiểu của `publicUnitText` giữ nguyên.

3. Verify: `bash _acceptance/do-dau-ra-trang-khach/rang/chay.sh E1` xanh (gồm bài đã ký của 16a); `npx tsc --noEmit` xanh.

## Việc 2 — Hàm đo, lớp dữ liệu và lớp chữ

Files: `tests/support/customer-output.ts` (mới), `tests/do-dau-ra-trang-khach.test.ts` · phục vụ E2 · `independent: false` (cần việc 1)

`customer-output.ts` cho ra:

- `fieldsOf(source, "Listing" | "Unit")`: tên và kiểu từng khoá, đọc từ chữ của `src/generated/ontology.ts`.
- `twoValues(source, entity, field, type)`: hai giá trị khác nhau đúng kiểu; kiểu lạ thì ném `no two values for <Thực thể>.<trường>`.
- `PUBLIC_INPUTS`: chín trường tin rao và năm trường danh mục, viết một lần.
- `BASES`: căn đủ và căn trống.
- `leaks(doors, source, layers)`: trả `{ found, compared }`, mỗi dòng `internal field reached the customer: <lớp> <Thực thể>.<trường>`.
  `doors` mang năm hàm của đường dữ liệu, nên mã thật và bản chép đã phá đi chung một hàm đo.

Ca «dữ liệu và chữ» theo E2: số khoá bằng số khoá của hai kiểu trừ đầu vào công khai, sáu trường gọi tên có mặt, tầng cùng nấc,
đối chứng dương từng đầu vào công khai, căn trống ra toàn null trừ toà và giá.

Verify: `chay.sh E2`.

## Việc 3 — Lớp bản chép, màn và «Chép tất cả»

Files: cùng hai tệp của việc 2 · phục vụ E3 · `independent: false` (cần việc 2)

Dựng `InventoryData` một căn, rồi đi đúng đường của trang Bảng hàng: `rowsOf` → `catalogAttributesOf` → `inventorySendInput` →
`copyAllText`. Mỗi lần so dựng lại từ đầu. Không có bản chép thì ném `no copy was built for <khoá>`. Trừ đúng `Listing.standardStatus`,
và có ca khẳng định đổi nó thì căn không còn bản chép.

Verify: `chay.sh E3`.

## Việc 4 — Chiều đỏ

Files: cùng hai tệp của việc 2 · phục vụ E4 · `independent: false` (cần việc 3)

`brokenDoors(edits)` chép bốn tệp nguồn vào `tempDir`, đổi đường import để các bản chép đọc nhau (tệp không chép thì trỏ mã thật), áp chỗ
phá, khẳng định bản chép khác bản gốc, rồi import động. Mười lần phá và danh sách lỗi viết trước theo E4; thêm một ca bộ chép không phá →
rỗng.

Verify: `chay.sh E4`, rồi cả tệp bài; tệp bài phải xong dưới 30 giây.

## Việc 5 — Khép hàng

Files: một mục `wiki/log/` (`make log`) · phục vụ mọi eval · `independent: false`

1. `make log`, `make format`.
2. Xin lượt máy của đợt: `make check`, rồi lượt chấm. Mỗi commit có mã đều sau khi `make test` xanh.
3. Trước khi xin lượt ghim lại: chạy lưới trước-gộp, chỉ ghim những hồ sơ lưới báo cũ, gom với BH-7 theo giám sát.

## Rủi ro

- `public-unit.ts` nằm trong vùng đo của nhiều hồ sơ đã ký → ghim lại khi gộp. Đây là phần tốn máy nhất của hàng.
- Bản chép đã phá phụ thuộc chuỗi thay thế: mã nguồn đổi chữ thì ca đỏ ngay với «the edit changed nothing», không xanh giả.
