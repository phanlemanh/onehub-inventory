# Review findings: bang-hang-ma-can-tron (round 1)

## Trong hợp đồng

- **A pending unit matched to a catalog unit still shows the code the company typed, not the catalog unit's code** — `src/modules/listings/inventory-read.ts:211` · high · AC: AC-1
  In the pending-unit branch of readInventory, the shown code comes from `pendingCodeOf(r.pending_code)`, which always returns the raw code (`shown: rawCode, codes: []`). It does this even when `m` (the matched catalog unit from readCatalogUnitsByKey) is present. readCatalogUnitsByKey now returns `companyCodes` and `catalogCodes`, but nothing here reads them. As a result, a matched pending unit typed as «s1.01-0502» shows «s1.01-0502» instead of «S1.01-0502». This breaks AC-1 («mã của căn danh mục mà căn chờ đã khớp vào») and E1 in evals.yaml, which expects «căn chờ đã khớp vào S1.01-0502 mà sàn gõ «s1.01-0502» → «S1.01-0502»». It also breaks AC-2: the earlier listing on the matched pending unit and the new listing on the catalog unit show different strings. The matched row also has no `unitCodes`, so the company's own codes and the original codes of the unit it matched do not find it. The database test 'mot kieu' cannot catch this: it only compares earlier listings that share the same upi, so it never has a matched pending unit next to a catalog listing of the same unit.
- **Search suggestions for a low-rise code never show the project; two projects give two identical items with the same React key and cmdk value** — `src/modules/listings/ui/unit-jump.tsx:136` · high · AC: AC-10
  searchSuggestions now gives a low-rise code `buildings: []` and a separate `project`, and keeps one item per (code, project). unit-jump.tsx is not part of this diff and still renders `ENTRY_COPY.inBuildings(s.value, s.buildings)`, keyed and valued by `${s.kind}|${s.value}`. It never reads `s.project`. So when «LK01-04» exists in two projects, the palette shows «LK01-04» twice with nothing to tell them apart. That fails AC-10 («kèm tên dự án để phân biệt»). Both items also have the same React key and the same cmdk `value`, so React reports a duplicate key and cmdk highlights and selects them as one item. It is also a regression: a low-rise suggestion used to show its building («LK01-01 · LK01») and now shows only the bare code. Both items call `go('unit', 'LK01-04')`, which filters both projects and opens no record. The unit test only checks the `project` field of the suggestion objects, never what the palette renders.
- **Hình dạng 4 (âm tính một mình): ca «cach ly» không có đối chứng dương, không ghim thông điệp hứa** — `tests/db/bang-hang-ma-can-tron.db.test.ts:125` · high · AC: AC-8
  Ca này chỉ kiểm phủ định: `if (leaked || found) throw new Error("company code reached another company")`, so khớp tuyệt đối `unitNumber === "A-0501"` và `unitCodes?.includes`. E2 hứa thêm ba điều nhưng ca không kiểm điều nào: (a) đối chứng dương, sàn A đọc ra «A-0501» trong cùng ca; (b) sàn B đọc ra «S1.01-0501», tức B thật sự thấy căn ấy; (c) thông điệp ghim là 'company code leaked'. Nếu `ofB` rỗng, hoặc tính năng mã riêng không chạy, ca vẫn xanh. Nhật ký evidence/do-truoc-khi-sua.txt xác nhận điều này: ca ✓ ngay trên mã TRƯỚC khi sửa, nên ca không phân biệt được «đã cách ly» với «chưa có tính năng».
- **Hình dạng 5 (tuyên lớp, chỉ có điểm-case): ca «mot kieu» đúng sẵn do cách dựng và có thể không chạy vòng nào** — `tests/db/bang-hang-ma-can-tron.db.test.ts:118` · high · AC: AC-2
  `for (const l of read.earlier) expect(l.unitNumber).toBe(shownFor(read, upi))`. Lần chào cũ và lần chào hiện tại ở đây cùng một `upi`, và readInventory lấy unitNumber của cả hai từ cùng `unitByUpi`, nên hai giá trị bằng nhau là do cách dựng. Ca không dựng lần chào cũ nào; nếu sàn mẫu không có `earlier` thì vòng lặp chạy 0 lần và không có assert nào. E1 hứa một cặp cụ thể: lần chào cũ trên căn chờ ĐÃ KHỚP và lần chào mới trên chính căn danh mục ấy, tức hai upi khác nhau. Cặp ấy không được dựng. Nhật ký đỏ cho thấy ca này ✓ trước khi sửa.
- **Hình dạng 5 (thiếu ma trận viết trước): E1 hứa bảng 6 dòng, bài chỉ đo một căn** — `tests/db/bang-hang-ma-can-tron.db.test.ts:66` · high · AC: AC-1
  E1 hứa «viết trước bảng kết cục đủ 6 dòng và so từng dòng»: S1.01-0501; toà «[MAU] Toà E1» → «E1-0101»; LK01-01; căn chờ chưa khớp «Z9-77»; căn chờ đã khớp gõ «s1.01-0502» → «S1.01-0502»; A-0501 mang theo S1.03-0501. E1 hứa thêm đối chứng «dòng không mã riêng không mang mã gốc thứ hai», và số trần 0501/0101/01. Ca «ma tron (E1)» chỉ lấy `firstUnit` (căn danh mục đầu tiên tìm thấy) rồi kiểm `bareNumber` khớp `/^\d+$/`. Không có bảng, không có toà mang tên, căn thấp tầng, căn chờ hay căn chờ đã khớp. Số assert khác hẳn số phần tử đã hứa.
- **Hình dạng 5 (thiếu ma trận thứ gõ × chỗ): E3 hứa đủ mọi cặp, bài chỉ có vài điểm** — `tests/bang-hang-ma-can-tron.test.ts:81` · high · AC: AC-4
  E3 hứa «ma trận viết trước đủ mọi cặp (thứ gõ × chỗ)», cộng lối vào từ đường dẫn `filter=unitNumber:0501` và từ góc nhìn đã lưu lọc «0501». Bài chỉ có các điểm rời: filterRows với 5 chuỗi; findByCode với 3 chuỗi; searchSuggestions với 3 chuỗi. Hai lối vào đường dẫn và góc nhìn đã lưu không có ca nào, và diff không thêm ca vào tests/inventory.test.tsx. Các ô bỏ trống che một khác biệt thật: filterRows chỉ so ô đang hiện (`cellText` của cột), còn findByCode đọc cả `findBy.codes`. Gõ «S1.03-0501» hay «501» ở ô lọc Căn có thể cho kết quả khác ⌘K, nhưng không ô nào của ma trận đo điều đó. Ca «01» chỉ so `wide.length !== rows.length` (đếm số dòng), không so danh sách id.
- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): mã gốc bị thôi và thứ tự mã gốc chỉ được kiểm bằng regex trên câu SQL** — `src/modules/catalog/read-units.test.ts:92` · high · AC: AC-10
  `expect(text).toMatch(/catalog_aliases a[\s\S]*kind = 'ma_goc' and a\.retired_at is null[\s\S]*order by a\.first_seen/)` kiểm chữ của câu truy vấn. Client giả trả đúng mảng đã cho sẵn, nên không có đầu ra nào bị lọc hay sắp lại. Trên Postgres thật, ca «nhieu ma» chỉ thôi một mã RIÊNG của sàn. Không ca nào dựng hai mã gốc từ hai nguồn hoặc thôi một mã gốc, dù E10 hứa «hai mã gốc hai nguồn». Vì vậy lời hứa «mã gốc đang hiệu lực, cái thấy sớm nhất trước» chỉ được đo trên chỉ dẫn, chưa được đo trên kết quả đọc.
- **Hình dạng 3 (kiểm có mặt thay vì quan hệ): /inventory?unit=0501 chỉ kiểm hai dòng có mặt, không kiểm lưới đã lọc** — `tests/e2e-db/bang-hang-ma-can-tron.spec.ts:280` · high · AC: AC-5
  `expect.poll(() => shownIds(page)).toEqual(expect.arrayContaining([w.ids[APT.plain]!, w.ids[APT.company]!]))` cùng `expect(panel(page)).toHaveCount(0)`. E5 hứa «mở /inventory?unit=0501 → lưới lọc», tức tập dòng hiện ra phải là đúng các căn 0501. Nếu tham số `unit` bị bỏ qua hoàn toàn, lưới hiện mọi dòng, vẫn chứa hai id ấy, hồ sơ vẫn không mở, và bài vẫn xanh. Bài không có assert nào rằng một dòng không phải 0501 (ví dụ `w.ids[LOW.code]`) đã biến mất.
- **Hình dạng 4 (âm tính một mình): thẻ 360 chỉ kiểm «không chứa LK01» ở dòng nơi chốn** — `tests/e2e-db/bang-hang-ma-can-tron.spec.ts:257` · medium · AC: AC-6
  `if (place.includes(LOW.row)) throw new Error(REPEAT_PIN)` là assert duy nhất trên `listing-card-place`. Không có đối chứng dương rằng dòng ấy vẫn đọc tên dự án. Nếu dòng ấy rỗng hoặc mất dự án, bài vẫn xanh. Phần tựa hồ sơ ở dòng 274-275 có kèm `toContain(LOW.code)`, nhưng nhánh thẻ thì không có gì tương tự.
- **Hình dạng 5 (tuyên «mọi ô» nhưng chỉ đo cửa sổ đang vẽ): E6 đo các ô của bảng ảo hoá** — `tests/e2e-db/bang-hang-ma-can-tron.spec.ts:294` · medium · AC: AC-7
  E6 hứa «với mọi ô của cột Căn … đo từng ô, không lấy một ô đại diện». `unitCells` chỉ đọc `tbody td` đang có trong DOM. Bảng chỉ vẽ các dòng trong khung nhìn (chú thích của `reach` ghi «the table drawing only the rows in view»). `checkWidths` được gọi ở ba vị trí: đầu bảng, quanh LONG_CODE và quanh OVERLONG_CODE. Các dòng của sàn mẫu nằm ngoài ba cửa sổ ấy không bao giờ được đo. Bài không cuộn qua toàn bộ bảng, cũng không đếm số ô đã đo so với số dòng.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New business rules for unit codes are not recorded in ontology/**
  Người dùng thấy gì: Cách chọn mã hiện cho một căn và cách tìm căn bằng mã chưa được ghi vào tài liệu nghiệp vụ. Người dùng không thấy khác biệt, nhưng người làm sau dễ hiểu sai.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, bổ sung tài liệu sau rẻ và không rủi ro.
  file: `src/modules/listings/inventory-data.ts`
  severity: medium
  Đề xuất: known-limits

- **The rule for which code a unit shows is in listings, not catalog, so other screens still name the unit by its bare number**
  Người dùng thấy gì: Thông báo xung đột hay khoá của một căn vẫn gọi căn bằng số trần như «0501», trong khi bảng hàng hiện mã trọn. Hai chỗ gọi khác nhau có thể gây nhầm lẫn nhẹ.
  Căn cứ: Chỉ là chữ trong thông báo, không mất dữ liệu, và hợp đồng đã hẹn làm ở hàng khác.
  file: `src/modules/listings/inventory-read.ts`
  severity: medium
  Đề xuất: known-limits

- **A second `foldCode` with different rules from catalog's `foldCode`**
  Người dùng thấy gì: Cảnh báo mã gần giống và ô tìm căn coi hai cách viết mã khác nhau, nên có lúc cảnh báo bắt được mà ô tìm thì không.
  Căn cứ: Chỉ lệch nhẹ ở trường hợp hiếm, người dùng gõ lại là ra, và gộp hai hàm là việc dọn mã riêng.
  file: `src/components/candidate/grid-view.ts`
  severity: medium
  Đề xuất: known-limits

- **The same module is imported twice in listing-record.tsx**
  Người dùng thấy gì: Không có ảnh hưởng nào người dùng thấy được.
  Căn cứ: Thuần là chuyện trình bày mã, sửa không đem lại lợi ích cho người dùng.
  file: `src/modules/listings/ui/listing-record.tsx`
  severity: low
  Đề xuất: wont-fix

- **Opening by another active code finds the unit, but the column filter set to that code hides its row**
  Người dùng thấy gì: Mở một đường dẫn cũ mang mã trước đây của căn thì hồ sơ mở ra nhưng lưới phía sau báo không có dòng nào khớp.
  Căn cứ: Chỉ gặp với đường dẫn cũ, hồ sơ vẫn mở đúng và người dùng xoá lọc là thấy lại lưới.
  file: `src/modules/listings/ui/inventory-rows.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (đáp án dựng theo đúng khuôn bên đọc): mã gốc kỳ vọng tính bằng chính SQL của reader**
  Người dùng thấy gì: Bài kiểm mã gốc dùng cùng công thức với phần đọc, nên nếu công thức sai cả hai thì vẫn xanh. Người dùng có thể thấy mã gốc sai mà bài kiểm không báo.
  Căn cứ: Rủi ro chỉ khi công thức sai, các bài kiểm khác đã phủ mã gốc và củng cố bài này rẻ nhưng không gấp.
  file: `tests/db/bang-hang-ma-can-tron.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bộ dòng của bài đơn vị viết tay `findBy`, không lấy từ readInventory**
  Người dùng thấy gì: Bài kiểm tìm căn dùng dòng mẫu viết tay nên có thể lệch khỏi dòng thật trong một số loại căn.
  Căn cứ: Các bài kiểm trên dữ liệu thật phủ phần chính, phần còn lại là độ chắc của bằng chứng chứ không phải lỗi người dùng thấy.
  file: `tests/bang-hang-ma-can-tron.test.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
