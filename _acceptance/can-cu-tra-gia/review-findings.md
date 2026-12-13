# Review findings: can-cu-tra-gia (round 2)

## Trong hợp đồng

- **khong-luu-tren-may never checks browser storage after a floor is read from the server, which E9b promises** — `tests/e2e/can-cu-tra-gia.spec.ts:254` · medium · AC: AC-9
  E9b's expected text (evals.yaml, E9b) says the khong-luu-tren-may case checks localStorage, sessionStorage, IndexedDB and Cache Storage 'sau khi tab So giá đọc giá đáy và sau khi lưu cuộc gọi'. The new case runs on the sample company. The spec's own comment says that company reads no server (readsHistory off), so the only floor in the browser is the one the test typed into #call-floor-new. The path where the tab reads a floor through GET /api/v1/listings/{id}/floor-prices (compare-load.ts) and renders it never runs while the storage reading is taken. The comment hands that path to tests/e2e-db/can-cu-tra-gia.spec.ts (ghi-roi-doc-lai-gia-day), but that test only checks khong-o-xem (Lịch sử and Xem). It never calls a storage reading. So a regression that saved a server-read floor in localStorage or IndexedDB would pass both specs. The Cache-Control check here also hits the door with no session and no database, so it only sees the error branch's no-store. The 200 branch is covered by the DB test (floorDoor, line ~528), so that part is fine. To match the eval, run the same `stored()` reading after the read-back step in the e2e-db test.
- **Shape 4 (negative assertion alone): the e2e case khong-o-xem searches a Lịch sử panel that has no data on the sample company** — `tests/e2e/can-cu-tra-gia.spec.ts:286` · medium · AC: AC-9
  Lines 286-293 run `expect(history, ...).not.toContain(form)` on the «Lịch sử» tabpanel, and after saveCall run `expect(xem, ...).not.toContain(form)` on `[data-slot="record-panel"]`. The spec's own comment says the sample screen has readsHistory off. In that case call-mode.tsx:142 sets `load = NO_HISTORY`, and NO_HISTORY (call-mode.tsx:57-60) is `{ events: [], calls: [] }`. So the history panel renders empty whatever happens to the floor. The panel is also read before saveCall, when nothing has been saved, so a leak through saved history cannot appear there. The only positive control is the number seen on the «So giá» tab in typeFloor, which is a different surface. Nothing checks that the Lịch sử panel or Xem shows anything about this call, for example the «Giữ giá» outcome just saved. The panels never had a source that could hold the floor, so the absence check passes by construction. The pinned message names the case, but no break pair can turn this e2e red: pha-thu-day-trong-lich-su belongs to the ra-ngoai group (a static import test). The case that measures this is the one in tests/e2e-db/can-cu-tra-gia.spec.ts, where the floor is read back first.
- **Shape 2 (hand-written fixture in the reader's shape): can-so-api compares the door with the pure rule on made-up candidates, not on the same data** — `tests/db/can-cu-tra-gia.db.test.ts:466` · medium · AC: AC-2
  E2b promises «trả đúng tập của chính sàn như hàm thuần trên cùng dữ liệu». At lines 453-468 the test builds the ComparableCandidate[] for pickComparables by hand: `feeInclusion: "Excluded"` for every row, though the subject was offered with `feeInclusion: "Included"`; `ownBedrooms: null, catalogBedrooms: 2` typed in; `net: null`, `unitCode: ""`; and B's two listings left out by hand. None of these rows comes from what the server read from Postgres, so the reader's mapping (bedrooms own/catalog, status, transaction, fee, company scope) is never checked against the pure rule. `expect([...got].sort()).toEqual([...pure].sort())` only restates «a1 and a2, not the subject», which the next line already pins as a literal set. The claim «same as the pure rule on the same data» is not measured: it would need the candidates the comparables reader itself hands in (a round trip), including B's rows of the same building.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **can-so-api's 403 check uses a stubbed door, not a real person without viewListings**
  Người dùng thấy gì: The refusal for a person without permission to view listings was only measured with a stand-in, not with a real member. In practice every role already holds that permission, so no real person can be turned away today.
  Căn cứ: Low consequence: no user can reach the refused state today, nothing is lost or exposed, and the note is cheap to record.
  file: `tests/db/can-cu-tra-gia.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **can-so-api: the 403 case for 'a person without viewListings' uses a stub door that refuses every action, so it cannot catch a handler that asks the wrong action**
  Người dùng thấy gì: If the same-building comparison list asked for the wrong permission, the existing check would not notice. Today every role holds the permission, so users would see no difference.
  Căn cứ: Users would see no effect now because every role has the permission; the gap only matters if roles change later, and it can be closed cheaply then.
  file: `tests/db/can-cu-tra-gia.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (hand-written input in the reader's shape): the 403 of can-so-api comes from a stubbed door, not a person without viewListings**
  Người dùng thấy gì: The refusal was shown with a stand-in rather than a real member without permission. No real member can lack that permission today, so users are not affected.
  Căn cứ: No user can hit this today, nothing leaks, and recording it as a known limit costs nothing.
  file: `tests/db/can-cu-tra-gia.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **The same-building comparables query has no limit and no status filter (r1)**
  Người dùng thấy gì: Trong toà có nhiều căn đã đóng hoặc đã rút, tab So giá vẫn đưa kết quả đúng nhưng có thể mở chậm dần theo năm tháng.
  Căn cứ: Kết quả người dùng thấy vẫn đúng, chỉ chậm khi toà tích nhiều căn cũ, và sửa sau không mất dữ liệu nào.
  file: `src/modules/listings/comparables-read.ts`
  severity: medium
  Đề xuất: known-limits

- **The OwnerCall to OwnerFloorPrice relation says one-to-one, but the database allows many (r1)**
  Người dùng thấy gì: Cơ sở dữ liệu chưa tự chặn việc một cuộc gọi mang hai giá đáy; hiện chỉ đường lưu của ứng dụng giữ đúng một giá.
  Căn cứ: Người dùng không gặp lỗi nào hôm nay vì chỉ có một đường ghi, rủi ro chỉ có khi sau này thêm đường ghi khác.
  file: `db/migrations/036_gia_day_chu_noi.sql`
  severity: low
  Đề xuất: known-limits

- **FloorPricesBody is declared twice, so the client and server copies can drift (r1)**
  Người dùng thấy gì: Hai nơi trong mã cùng mô tả dạng dữ liệu giá đáy, sau này nếu sửa một nơi quên nơi kia thì màn có thể đọc sai; người dùng chưa thấy gì.
  Căn cứ: Không ảnh hưởng người dùng hiện tại và các phép kiểm kiểu sẽ báo nếu hai bản lệch nhau, nên chi phí sửa không đáng.
  file: `src/modules/listings/ui/record-parts/compare-load.ts`
  severity: low
  Đề xuất: wont-fix

- **A failed comparables read shows the unit's net as «chưa tính» (not computed), the same word used when fee conditions are missing (r1)**
  Người dùng thấy gì: Khi tải căn so bị lỗi, số đầu tiên của dải ghi «chưa tính», dễ khiến Đầu chủ tưởng căn thiếu điều kiện phí dù thật ra chỉ là mạng lỗi.
  Căn cứ: Khối bên dưới đã báo lỗi và có nút Thử lại, tải lại là số hiện đúng, nên chỉ gây hiểu nhầm nhẹ trong chốc lát.
  file: `src/modules/listings/ui/record-parts/compare-tab.tsx`
  severity: low
  Đề xuất: known-limits

- **The tab's summary still shows the «Giá đáy chủ nói» slot with «—» after the floor door answers 403 (r1)**
  Người dùng thấy gì: Người không được xem số chủ nhà có thể thấy ô «Giá đáy chủ nói» trống với dấu «—», trông như chủ chưa nói giá.
  Căn cứ: Không lộ giá trị nào và người mở được trạng thái Gọi hầu như đều có quyền xem, nên hiếm khi gặp và sửa lúc nào cũng rẻ.
  file: `src/modules/listings/ui/record-parts/compare-tab.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture in the reader's shape): the bedroom rule fixture is written straight in SQL, though E2b says it goes through row 3h's real write door (r1)**
  Người dùng thấy gì: Phép thử về số phòng ngủ chưa chứng minh được rằng số phòng ngủ do người dùng nhập thật sự được tab So giá đọc đúng; nếu hai bên lệch nhau thì phép thử vẫn xanh.
  Căn cứ: Chưa thấy lỗi nào với người dùng, nhưng nếu có lệch thì căn so có thể bị chọn sai âm thầm, và bổ sung phép thử sau này không đụng dữ liệu.
  file: `tests/db/can-cu-tra-gia-world.ts`
  severity: high
  Đề xuất: known-limits

- **Shape 1 (measuring the instruction, not the output): the red direction of 'khong-goi-y' greps export names in source, while E4 promises nothing on screen suggests a price (r1)**
  Người dùng thấy gì: Phép thử «không gợi ý giá» kiểm chủ yếu chữ trong mã chứ chưa thử trên màn thật, nên nếu sau này có câu gợi ý hiện ra bằng cách khác thì có thể lọt.
  Căn cứ: Màn hiện tại không gợi ý giá, rủi ro chỉ nằm ở lần sửa sau, và người dùng không mất dữ liệu.
  file: `tests/can-cu-tra-gia-luat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 1 + shape 5: E9b 'khong-o-xem' / 'khong-luu-tren-may' — the e2e group E9b runs has neither case, the red direction only measures an import line, and only 2 of 4 storage kinds are checked (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa có phép thử tự động nào chắc chắn rằng giá đáy không rơi vào bộ nhớ IndexedDB hay bộ nhớ đệm của trình duyệt, hay không hiện ở màn Xem.
  Căn cứ: Hiện chưa thấy chỗ nào ghi như vậy, nhưng nếu về sau có thì giá đáy của chủ nhà nằm lại trên máy mà không ai hay, và bổ sung phép thử không đụng người dùng.
  file: `_acceptance/can-cu-tra-gia/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a full matrix but has point cases): the luat file's 'hang-tab-8-o' has 8 cells but the width and moment axes are never used (r1)**
  Người dùng thấy gì: Một phép thử về thứ tự tab được đếm là 8 ca nhưng thực chất chỉ có 2 ca khác nhau, nên độ phủ ghi trên giấy cao hơn thật.
  Căn cứ: Thứ tự tab đã có phép thử thật ở nơi khác, người dùng không bị ảnh hưởng, và chi phí chỉnh chỉ là việc dọn tên và số đếm.
  file: `tests/can-cu-tra-gia-luat.test.ts`
  severity: medium
  Đề xuất: wont-fix

- **Shape 5 (claims a full matrix but has point cases): 'chon-can-so-30-o' has no same/other building axis, though the written-first matrix names it (r1)**
  Người dùng thấy gì: Phép thử chọn căn so chỉ thử vài ca cho trục cùng toà và khác toà thay vì mọi tổ hợp, nên một lỗi chỉ xảy ra ở tổ hợp hiếm có thể lọt.
  Căn cứ: Các ca chính về toà đã có và đúng, nguy cơ chỉ ở tổ hợp hiếm, và thêm ca sau không ảnh hưởng người dùng.
  file: `tests/can-cu-tra-gia-luat.test.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
