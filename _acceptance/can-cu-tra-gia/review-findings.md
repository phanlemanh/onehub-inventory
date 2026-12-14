# Review findings: can-cu-tra-gia (vòng 5)

## Trong hợp đồng

- **The new overflow guard only measures the So giá tab, not the compact copy in Tính giá or the rest of the call panel** — `tests/can-cu-tra-gia-kho.ts:76` · medium · AC: AC-1
  `spills()` selects `[data-slot="call-so-gia"], [data-slot="call-so-gia"] *`, which is an exact attribute match. It does not cover the compact copy `[data-slot="call-so-gia-compact"]` (compare-compact.tsx:32), which is shown beside «Tính giá» at 1440 and renders `DiffBadge` twice (compare-compact.tsx:41, 56). The comment on `DiffBadge` in compare-parts.tsx names "the compact two" columns as one of the narrow cells this fix targets. The new E1U expected in evals.yaml:76 asks for the width measurement "trong ngăn gọi" (in the whole call panel) at every width and mode. Neither caller covers the compact copy. tests/e2e/can-cu-tra-gia.spec.ts:127 checks `spills` only on the So giá tab, and on Tính giá it checks only `sideways`, which the docstring of `spills` itself says misses this kind of overflow. tests/e2e-db/can-cu-tra-gia.spec.ts `khong-tran-o-1024` also measures only So giá. Rule 0056 says a repeated defect shape gets a sweep of the whole class, but the automated guard leaves one known member of that class (a one-line badge in a narrow cell) unchecked. Fix: widen the selector to the call panel (for example `[data-record-mode="call"]`), or run `spills` on Tính giá with the compact copy at 1440 as well.
- **New khong-tran-o width check can pass with no badge on the page: it never waits for the comparables read** — `tests/e2e/can-cu-tra-gia.spec.ts:127` · medium · AC: AC-1
  Both specs run `spills(page)` straight after clicking «So giá» and filling #call-floor-new: the sample spec at line 127, and the lane spec `khong-tran-o-1024` in tests/e2e-db/can-cu-tra-gia.spec.ts at lines 180-185. Neither waits for the comparables read to finish. Every DiffBadge depends on that read. `againstUnit(x, subjectNet)` returns null while `comparables.state` is "loading" because subjectNet is null, and compare-tab.tsx renders no middle badge while it loads. The lane spec only waits for `summary-floor` to show the floor amount, and that comes from the separate floor-prices read (compare-load.ts reads the two independently). If `spills` runs while comparables is still loading, or after it failed (error state, no badge), there is no badge in the DOM and the check returns `[]`, so it passes green without measuring anything. The round-4 overflow it is meant to catch was exactly such a badge (`overflow DD:căn này thấp hơn 16,4 %` in summary-middle, evidence/E1U-asserts-1024.txt). This round's e2e suite already hit a timeout under load, which makes the race more likely. Fix: before measuring, assert `[data-slot="compare-diff"]` is visible, at least one in the summary and one in call-floor-read.
- **spills() only measures the So giá tab, not the compact view beside Tính giá where the same badge sits in a narrow 2-column cell** — `tests/can-cu-tra-gia-kho.ts:80` · low · AC: AC-1
  `spills` selects `[data-slot="call-so-gia"], [data-slot="call-so-gia"] *`. Attribute equality does not match `call-so-gia-compact`, and CompareCompact renders in its own subtree beside «Tính giá» (call-mode.tsx:513), not inside call-so-gia. The fix comment in compare-parts.tsx names "the compact two" columns as one of the narrow cells the badge must wrap in. The E1U expected result in evals.yaml says the width measure in the call panel must be empty at each width and scheme. Neither spec runs `spills` on the Tính giá tab: `khong-cuon-ngang` only calls `sideways` there, and `ban-gon-hai-cot` at 1440 folded only checks `sideways`. As a result, an overflowing DiffBadge in compact-floor or compact-middle (overflow visible, so it never moves the panel's scrollWidth) would not be caught by the new guard.
- **Hình dạng 4 (phép đo âm tính đứng một mình): khong-tran-o-1024 không chứng minh huy hiệu từng tràn có mặt trên trang** — `tests/e2e-db/can-cu-tra-gia.spec.ts:184` · medium · AC: AC-1
  Ca mới `khong-tran-o-1024` chỉ kiểm `expect(await spills(page)).toEqual([])`. Phép đối chứng dương duy nhất của nó là `expect(page.locator('[data-slot="summary-floor"]')).toContainText(formatMoney(FLOOR))`, tức là chỉ ghim con số giá đáy. Ca này không kiểm rằng có phần tử `[data-slot="compare-diff"]` nào được vẽ. Theo compare-parts.tsx:19-28, `DiffBadge` trả về null khi `percentOff` ra null, ví dụ khi `subjectNet` là null hoặc khi chưa có dải cùng loại. Như vậy nếu không có huy hiệu nào thì `spills()` vẫn trả `[]` và ca vẫn xanh. Vết của vòng 4 (evidence/E1U-asserts-1024.txt, dòng SO-GIA) cho thấy phần tử tràn là `summary-middle` / `DD: căn này thấp hơn 16,4 %`, tức huy hiệu `againstMiddle`. Huy hiệu này cần dữ liệu comparables đã tải xong và tạo được dải, không cần giá đáy đã lưu. Ca test không chờ và không ghim `summary-middle` có huy hiệu. `page.evaluate` trong `spills` chạy một lần ngay sau `fill`, không thử lại, nên nếu comparables còn đang tải (ô hiện `Waiting`) thì danh sách rỗng mà không đo được gì. Câu "red on the old badge" trong commit 30e8f1298 là một lần chạy tay, không có trong repo, và cũng không có ca đối chứng nào cho `spills` như `axe-doi-chung` đã làm cho axe (chèn một phần tử nowrap rồi đòi `spills` báo ra nó). Cần thêm hai việc: kiểm `[data-slot=summary-middle] [data-slot=compare-diff]` (cùng ô của giá đáy) thấy được trước khi đo, và có một ca đối chứng dương cho chính phép đo.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The e2e-db spec header still says every case runs at 1440, but the new case runs at 1024**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng gì. Chỉ là chú thích đầu một tệp kiểm thử nói chưa đúng về khổ màn hình mà ca kiểm mới chạy.
  Căn cứ: Không ảnh hưởng người dùng và không làm mất dữ liệu; người đọc mã tự hiểu được, sửa rất rẻ nhưng không đáng mở việc riêng.
  file: `tests/e2e-db/can-cu-tra-gia.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (phép đo âm tính đứng một mình): spills ở mẫu không có phần tử nào có thể tràn**
  Người dùng thấy gì: Một dòng kiểm thử ở công ty mẫu luôn cho kết quả rỗng nên tạo cảm giác đã kiểm đủ khổ màn hình, nhưng người dùng thật không bị ảnh hưởng gì.
  Căn cứ: Chỉ gây hiểu nhầm về độ phủ của bài kiểm; trạng thái có dữ liệu đã được đo ở nơi khác, nên sửa không đem lại lợi ích cho người dùng.
  file: `tests/e2e/can-cu-tra-gia.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 5 (claims a class sweep but has only point cases): hang-tab-8-o in the rule test names 8 cells but only 2 are actually measured (r4)**
  Người dùng thấy gì: Bộ kiểm thử khai tám ô nhưng chỉ đo thật hai kiểu căn, nên con số tám làm bằng chứng trông đầy hơn thực tế. Người dùng không gặp lỗi nào; hàng tab vẫn đúng và đã được đo ở lớp màn.
  Căn cứ: Hành vi trên màn vẫn đúng và được một bài kiểm thử khác đo thật, nên nhẹ với người dùng; sửa chỉ làm đẹp con số đếm nên không đáng mở việc.
  file: `tests/can-cu-tra-gia-luat.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 5 (missing pre-written full matrix): chon-can-so-30-o has no building axis and pins no constant 30; dai-12-o and the db cases with 10 and 18 cells pin no constant either (r4)**
  Người dùng thấy gì: Bộ kiểm thử không đếm đủ số ô đã hứa và thiếu trục cùng toà ở lớp luật, nên nếu ai đó lỡ bỏ bớt một ca thì không có gì báo đỏ. Người dùng hiện vẫn thấy đúng các căn cùng toà và cùng số phòng ngủ.
  Căn cứ: Hiện chưa có sai lệch nào nhìn thấy được với người dùng, chỉ là lưới an toàn về sau lỏng hơn dự định; có thể ghi lại và vá khi chạm vào phần này.
  file: `tests/can-cu-tra-gia-luat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 1 (measures the source text instead of the output) plus Shape 4 (on-screen negative with no positive control): the break pair pha-thu-goi-y-gia only adds an unrendered export, and the screen check khong-goi-y is never shown to go red (r4)**
  Người dùng thấy gì: Nếu sau này có người thêm một nút gợi ý mức giá với chữ khác thường, bộ kiểm thử hiện tại có thể không bắt được. Hôm nay màn không có gợi ý nào nên người dùng chưa gặp vấn đề.
  Căn cứ: Không có hậu quả ngay với người dùng, rủi ro chỉ xuất hiện khi mã đổi về sau và người xem lại vẫn có thể thấy; ghi lại là đủ.
  file: `_acceptance/can-cu-tra-gia/rang/pha-thu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 1 (measures imports instead of output): the red direction of khong-o-xem is satisfied by a direct-import name filter, not by the Lịch sử/Xem screens (r4)**
  Người dùng thấy gì: Một lần sửa sau này có thể làm giá đáy lộ ra ở tab Lịch sử hay trạng thái Xem qua đường khác mà phép kiểm tra nhập tệp không thấy. Hôm nay giá đáy không hiện ở hai chỗ đó.
  Căn cứ: Giá đáy là thông tin nhạy cảm nên hậu quả có thể nặng nếu lộ, nhưng hiện chưa lộ và còn phép thử trên màn; ghi lại làm giới hạn đã biết là hợp lý.
  file: `tests/can-cu-tra-gia-ra-ngoai.test.ts`
  severity: medium
  Đề xuất: known-limits

- **can-so-api's 403 check uses a stubbed door, not a real person without viewListings (r2)**
  Người dùng thấy gì: The refusal for a person without permission to view listings was only measured with a stand-in, not with a real member. In practice every role already holds that permission, so no real person can be turned away today.
  Căn cứ: Low consequence: no user can reach the refused state today, nothing is lost or exposed, and the note is cheap to record.
  file: `tests/db/can-cu-tra-gia.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **can-so-api: the 403 case for 'a person without viewListings' uses a stub door that refuses every action, so it cannot catch a handler that asks the wrong action (r2)**
  Người dùng thấy gì: If the same-building comparison list asked for the wrong permission, the existing check would not notice. Today every role holds the permission, so users would see no difference.
  Căn cứ: Users would see no effect now because every role has the permission; the gap only matters if roles change later, and it can be closed cheaply then.
  file: `tests/db/can-cu-tra-gia.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (hand-written input in the reader's shape): the 403 of can-so-api comes from a stubbed door, not a person without viewListings (r2)**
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

- **can-so-api's 403 check uses a stubbed door, not a real person without viewListings (r2)**
  Người dùng thấy gì: The refusal for a person without permission to view listings was only measured with a stand-in, not with a real member. In practice every role already holds that permission, so no real person can be turned away today.
  Căn cứ: Low consequence: no user can reach the refused state today, nothing is lost or exposed, and the note is cheap to record.
  file: `tests/db/can-cu-tra-gia.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **can-so-api: the 403 case for 'a person without viewListings' uses a stub door that refuses every action, so it cannot catch a handler that asks the wrong action (r2)**
  Người dùng thấy gì: If the same-building comparison list asked for the wrong permission, the existing check would not notice. Today every role holds the permission, so users would see no difference.
  Căn cứ: Users would see no effect now because every role has the permission; the gap only matters if roles change later, and it can be closed cheaply then.
  file: `tests/db/can-cu-tra-gia.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 2 (hand-written input in the reader's shape): the 403 of can-so-api comes from a stubbed door, not a person without viewListings (r2)**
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
