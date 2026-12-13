## Trong hợp đồng

- **At 1024 the So giá summary badge spills past the grey band, and E1U was marked PASS anyway** — `src/modules/listings/ui/record-parts/compare-tab.tsx:91` · medium · AC: AC-1
  Summary lays out three Fact cells with `grid grid-cols-3` (compare-tab.tsx:46). Fact (compare-parts.tsx:63) is `min-w-0`, but the DiffBadge inside it uses the ReUI Badge, which is `shrink-0 whitespace-nowrap` (src/components/reui/badge.tsx:9). A badge like «căn này thấp hơn 16,4 %» cannot wrap or shrink, so in the 367px panel at 1024 it overflows its column and the grey band. Evidence from this round confirms it: E1U-asserts-1024.txt has, for SO-GIA 1024-light-gap and 1024-dark-gap, a non-empty overflow list (`overflow DD:căn này thấp hơn 16,4 %`, then summary-middle, call-so-gia-summary, call-so-gia, tabs-content, call-tabs and call-mode), and E1U-so-gia-1024-light-gap.png shows the pill reaching about x=1010, past the band's right edge (about 1000). The floor cell uses the same DiffBadge (compare-tab.tsx:80) with a longer text («thấp hơn căn này …%»), so once an owner floor exists it should overflow at least as much; no 1024 frame with a saved floor was captured. E1U expects no sideways scroll and no cut text in the call panel. evidence-report.md line 69 records this overflow only as an observation and still gives E1U PASS, so the layout defect passes acceptance silently. Fix: let the badge wrap or shrink in the summary (for example `whitespace-normal`/`shrink` on the summary DiffBadge, or move the sub line under the strip at narrow widths). Then re-capture E1U at 1024 with a saved floor.
- **Shape 3 (presence check where the promise is a relation): E1U is graded PASS on 'no scrollbar visible / text whole' while its own width probe fails at 1024** — `_acceptance/can-cu-tra-gia/evidence/E1U-asserts-1024.txt:5` · high · AC: AC-1
  evals.yaml:76 promises «không cuộn ngang» in the call panel in all four light and dark frames. That is a relation between widths: content width must be no more than the panel width. The round-4 probe measures exactly that relation, and at 1024 it fails in both themes. In E1U-asserts-1024.txt, lines 5 (SO-GIA 1024-light-gap) and 10 (SO-GIA 1024-dark-gap) both record a non-empty "hs" list with 7 entries: "overflow call-mode", "overflow call-tabs", "overflow tabs-content", "overflow call-so-gia", "overflow call-so-gia-summary", "overflow summary-middle" and "overflow DD:căn này thấp hơn 16,4 %". So the overflow reaches the call-mode container itself, not just the pill. At 1440, every "hs" is []. The screenshot E1U-so-gia-1024-light-gap.png shows the pill «căn này thấp hơn 16,4 %» past the right edge of the grey three-number band. Even so, evidence-report.md (E1U, observed) concludes "no horizontal scroll ... all measurable points hold" and E1U is PASS (run-log round 4 bang-dieu-kien, E1U dat). The verdict swaps the measured relation for visual presence checks (no scrollbar drawn, pill text whole) and moves the failing measurement into a note ("flagged as an observation"). Nothing in the evidence reads "hs" as a pass/fail condition, so the eval's real measurement of «không cuộn ngang» is red while the eval is reported green.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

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

- **Shape 1 + shape 5: E9b 'khong-o-xem' / 'khong-luu-tren-may' — the e2e group E9b runs has neither case, the red direction only measures an import line, and only 2 of 4 storage kinds are checked (r1)**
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
