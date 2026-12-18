# Review findings: bang-hang-ma-can-tron (round 2)

## Trong hợp đồng

- **New per-unit company-code lookup has no index on unit_key, and the 5,000-unit speed check never adds any company code** — `src/modules/catalog/read-units.ts:52` · medium · AC: AC-8
  READ_UNITS now runs a correlated `array(select ca.value from company_catalog_aliases ca where ca.unit_key = u.unit_key and ca.kind = 'ma' and ca.retired_at is null order by ...)` for every catalog unit the inventory reads. The only index on company_catalog_aliases is the partial unique index on (company_id, kind, value) from db/migrations/007_danh_muc_nhu_invest.sql:122. No migration adds an index on unit_key. So each of the N units scans all of the company's active 'ma' aliases, which is O(units x aliases). Imports write one alias per unit through src/modules/catalog/company-alias.ts, so a company that imported 5,000 units with its own codes pays this cost in full. The AC-8 speed claim ("5,000-unit inventory still opens as fast as before", eval E2) rests on tests/db/bang-hang-that.db.test.ts:399-418. That case seeds 5,000 units with no company_catalog_aliases rows, so it measures the old cost and cannot go red here. readCatalogUnits also serves listings-http, send-check and add-listing, so every one of them pays the extra subqueries. Fix: add a new migration with an index on company_catalog_aliases (unit_key) where retired_at is null and kind = 'ma' (or (company_id, unit_key)). Also extend the 5,000-unit case to give every unit an active company code.
- **Shape 5, a class sweep built from point cases: the E3 matrix of «way of typing × place» leaves out the `filter=` address** — `tests/bang-hang-ma-can-tron.test.ts:106` · medium · AC: AC-4
  The comment above the matrix (lines 106-110) claims «every way of typing a code × every place it is typed». The `it` at lines 183-206 covers only five places: the Căn column filter (`filtered`), `inventoryOpeningFor` for `?unit=`, `storedView/gridView` for a saved view, `findByCode`, and `searchSuggestions`. The contract's coverage axis («Chỗ đọc hay gõ … đường dẫn `?unit=` | đường dẫn `filter=` | góc nhìn đã lưu») and the E3 `expected` («dựng lưới từ đường dẫn filter=unitNumber:0501 … → cùng 3 dòng») both list the `filter=` address separately. That address is read by `readFilterAddress` in src/modules/listings/ui/filter-address.ts, and neither the matrix nor any other test of this row calls it. A whole place is missing from the matrix that was supposed to be written in full ahead of time, so E3 never measures `filter=Listing.unitNumber:0501`.
- **Shape 5, a class sweep built from point cases: E10 promises every active code and every spelling through both findByCode and searchSuggestions, but `-t "cach viet"` runs only a few point cases** — `_acceptance/bang-hang-ma-can-tron/rang/chay.sh:43` · medium · AC: AC-10
  E10's `expected` says: «findByCode và searchSuggestions với từng mã đang hiệu lực, «S1.01 – 0501», «s1.01-0501», «501» → đúng căn». The command `vt tests/bang-hang-ma-can-tron.test.ts -t "cach viet"` runs only the `cach viet (E10)` describe (test lines 209-266). In that describe, the spellings go only through `findByCode` (line 211). «501» goes only through `findByCode` (line 220). Of r3's two active codes, only «A-0501» is checked, and only with `findByCode` (line 224); «S1.03-0501» is not checked there. No spelling or active code goes through `searchSuggestions`. The pairs that do cover this sit in `ma tran go x cho (E3)` (lines 183-206), which the `-t "cach viet"` filter does not match. So E10's evidence does not hold the full set of combinations its promise names.
- **Shape 1, measuring the instruction instead of the output: "cut with «…»" in E6 is judged from the CSS `text-overflow` property, not from an ellipsis on screen** — `tests/e2e-db/bang-hang-ma-can-tron.spec.ts:336` · medium · AC: AC-7
  `ellipsis: style.textOverflow === "ellipsis"` reads `getComputedStyle(leaf).textOverflow`, which is only the declared style. It does not check that `overflow` is hidden or clipped, the condition under which a browser actually draws «…». Every check of the promise «ô cắt bằng «…»» relies on this flag: `checkWidths` (line 368, `c.cut && !c.ellipsis`), line 438, line 449, and line 461 (`expect(narrow!.ellipsis …).toBe(true)`). Suppose a cell has `text-overflow: ellipsis` but `overflow: visible`. The text would spill past the cell (so `cut` is true) and no «…» would appear, yet the test still passes.
- **Shape 4, a negative assertion with no positive control: the first `cach ly` case only checks that company B does not see A's code** — `tests/db/bang-hang-ma-can-tron.db.test.ts:371` · low · AC: AC-8
  `company B never sees a code company A gave the same unit` throws only when `leaked || found`. It never checks that company A's own read actually shows «A-0501». It also uses `firstUnit` of A without making sure B offers the same unit, so B may simply never read that unit. The red-side log evidence/do-truoc-khi-sua.txt shows this case was green (✓) on the code before the fix, when the reader did not read company codes at all, so on its own it measures nothing. The second case (lines 385-395) has a proper positive control. This one should either gain a positive control or be removed, so it no longer counts toward the E2 result.
- **Shape 4, a negative assertion with no positive control: E2's SP-1 grep passes silently if the file is gone or the pattern goes stale** — `_acceptance/bang-hang-ma-can-tron/rang/chay.sh:33` · low · AC: AC-8
  `if grep -nE 'new (pg\.)?(Pool|Client)\(' src/modules/listings/inventory-read.ts; then … exit 1; fi` fails only when grep finds a match. If the file is renamed or moved, grep returns exit 2 and the `if` treats that as false, so the check passes. There is also no control showing the pattern can catch a known instance. E2 promises «grep src/modules/listings/inventory-read.ts không có Pool hay Client mới (SP-1)», but this measure cannot tell "no new connection" apart from "the file was not read".

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New business rules for unit codes ship without ontology or wiki entries**
  Người dùng thấy gì: Cách chọn mã hiện cho một căn chưa được ghi vào tài liệu nghiệp vụ, nên người sau khó biết vì sao căn hiện mã này mà không phải mã khác.
  Căn cứ: Không ảnh hưởng người dùng đang dùng, chỉ làm người bảo trì khó hiểu về sau, và bổ sung tài liệu sau này rẻ.
  file: `src/modules/listings/inventory-data.ts`
  severity: medium
  Đề xuất: known-limits

- **The shown-code rule is applied only in the inventory read, so other paths still name a unit by its stored number**
  Người dùng thấy gì: Một số thông báo lỗi, như khi chuyển căn bị vướng, vẫn gọi căn bằng số trần «0501» trong khi lưới hiện «S1.01-0501». Người dùng thấy hai cách gọi khác nhau cho cùng một căn.
  Căn cứ: Chỉ là chữ trong thông báo, không mất hay lộ dữ liệu, người dùng vẫn nhận ra căn, nhưng sửa phải chạm phần của nhóm khác nên đắt hơn.
  file: `src/modules/listings/listings-http.ts`
  severity: medium
  Đề xuất: known-limits

- **Second import from the same module in listing-record.tsx**
  Người dùng thấy gì: Không ảnh hưởng gì người dùng, chỉ là cách sắp xếp dòng nhập trong mã.
  Căn cứ: Không có hậu quả nào với người dùng và công sửa không đáng kể so với lợi ích.
  file: `src/modules/listings/ui/listing-record.tsx`
  severity: low
  Đề xuất: wont-fix

- **Shape 1 and shape 2: the new read-units case checks SQL text with hand-written rows from a fake client**
  Người dùng thấy gì: Một bài kiểm tra phụ chỉ soi cách viết câu truy vấn chứ không soi kết quả, nên có thể không bắt được lỗi. Người dùng không thấy gì khác đi.
  Căn cứ: Các ca trên cơ sở dữ liệu thật đã đo đúng hành vi này, nên bài phụ này thừa chứ không thiếu, và sửa không đáng công.
  file: `src/modules/catalog/read-units.test.ts`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 3/10 lỗi rơi vào file không bộ đo nào phủ (_acceptance/bang-hang-ma-can-tron/rang/chay.sh, src/modules/catalog/read-units.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
