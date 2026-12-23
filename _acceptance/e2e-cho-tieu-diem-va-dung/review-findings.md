# Review findings: e2e-cho-tieu-diem-va-dung (round 2)

## Trong hợp đồng

- **The new whole-statement check strips spaces inside string literals, so a different CSS selector still counts as the pinned one** — `_acceptance/e2e-cho-tieu-diem-va-dung/rang/kiem-lop.mjs:70` · low · AC: AC-4
  `bare()` removes all white space (`t.replace(/\s+/g, "")`), including inside quoted selectors, although its comment says it only absorbs Prettier's line breaks. In CSS a space is the descendant combinator. So `[data-slot="data-region-scroll-content"] [tabindex="0"]` (a child holding the keys) and `[data-slot="data-region-scroll-content"][tabindex="0"]` (the container itself) become the same text. AC-2 and design.md require `toBeFocused()` on exactly the element the grid focuses, and this round's change was made to tie the signal to its target. Confirmed by calling `sweep()` on an in-memory copy of sua-tren-o.spec.ts with that one space removed from gridHasKeys: it returned `red: []`. None of the 19 `--thu` breaks covers this. Impact is limited: the browser evals E1 and E7 run the real wait and should fail if the altered selector matches nothing, so only the static check (E2/E4) is blind. Fix direction: fold white space only outside string literals, and add a break that changes the selector.
- **bare() strips white space inside string literals, so the wait-body check now accepts gridHasKeys on a different selector (compound instead of descendant)** — `_acceptance/e2e-cho-tieu-diem-va-dung/rang/kiem-lop.mjs:70` · low · AC: AC-4
  Introduced this round. `bare = (t) => t.replace(/\s+/g, "")...` runs on the whole statement, including its quoted selector. In CSS the space in `[data-slot="data-region-scroll-content"] [tabindex="0"]` is the descendant combinator; without it the selector means one element that carries both attributes, which is not the grid that closeEditor focuses. Checked in memory by calling the exported sweep() on HEAD sources with only `"] [` changed to `"][` inside gridHasKeys: sweep returns red = [] (green). The round 1 check compared the quoted selector literally with text.includes and would have named this edit, so the new whole-statement compare loses a case the old one caught. No --thu break covers it, although AC-2 and design.md say the static check pins the exact element. Impact is limited: the E1 green side in the browser would fail on such a selector, and the current gridHasKeys is correct. Fix: fold white space only outside string literals.
- **Row 10 of E4 stays green when toastSettled never runs, and E4 is the only guard left for that wait** — `_acceptance/e2e-cho-tieu-diem-va-dung/rang/kiem-lop.mjs:146` · low · AC: AC-4
  waitsC finds the final-state wait with the unanchored regex `/await toastSettled\(toast\);$/`, so any condition in front of the call is accepted. Checked in memory by calling sweep() on HEAD sources: replacing `if (s.state !== "hop-chua-ro") await toastSettled(toast);` with `if (false) await toastSettled(toast);`, or inverting the condition to `===`, both return red = []. Decision d-20261222T001945Z-13 withdrew the browser red run for this wait because the variant without toastSettled (moi-bo-toast) stays green under SLOW_TOAST, and says row 10 of E4 guards it statically. The log .acceptance-runs/e2e-cho-tieu-diem-va-dung/log/toast-bo-toast.log confirms that variant passed. So a toastSettled call that is disabled by its condition would pass both E4 and E5. The current spec is correct; the gap is in the measure. Fix: match the whole statement including its exact condition, and add a --thu break for a changed condition.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 4 (assertion âm tính không có đối chứng): vế cấm ngủ `SLEEP.test(text)` của kiem-lop.mjs không được phép bẻ nào chứng minh, gỡ hẳn đi thì --thu vẫn xanh 19/19**
  Người dùng thấy gì: Người dùng sản phẩm không thấy gì khác. Nếu sau này phần cấm bài kiểm ngủ chờ bị hỏng thì sẽ không có phép thử nào báo cho đội làm.
  Căn cứ: Hậu quả nhẹ: phần cấm ngủ chờ hiện vẫn chạy đúng, không đụng dữ liệu người dùng, và bổ sung sau này không tốn nhiều.
  file: `_acceptance/e2e-cho-tieu-diem-va-dung/rang/kiem-lop.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): E4 tuyên bẻ «each of the ten rows» và «a rule finds no place», còn BREAKS chỉ có chín dòng và một luật**
  Người dùng thấy gì: Người dùng sản phẩm không thấy gì khác. Hồ sơ nghiệm thu mô tả phần tự thử của phép kiểm rộng hơn những gì thực sự được thử.
  Căn cứ: Hậu quả nhẹ: theo người phát hiện thì đây là lỗ hổng trong phần tự thử chứ không che kết quả sai nào, không đụng dữ liệu, và ghi lại là đủ để người đọc hồ sơ không hiểu quá.
  file: `_acceptance/e2e-cho-tieu-diem-va-dung/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Đầu evals.yaml còn ghi dãy Postgres cũ (q/5617), còn chay.sh đã đổi mặc định sang ntg/5640 (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Người chấm lại hàng này có thể chuẩn bị nhầm cơ sở dữ liệu thử của dãy khác vì ghi chú còn ghi dãy cũ.
  Căn cứ: Chỉ lệch một dòng ghi chú nội bộ, lệnh chạy thật vẫn đúng, không lộ hay mất dữ liệu người dùng, sửa rất rẻ khi có dịp.
  file: `_acceptance/e2e-cho-tieu-diem-va-dung/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **design.md tả openStatusListByKey có đưa tiêu điểm vào nút trạng thái, nhưng hàm thật không làm bước ấy (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Người sửa bài kiểm sau này đọc bản thiết kế có thể tưởng bước đặt con trỏ bàn phím vào nút đã có sẵn, trong khi không có.
  Căn cứ: Chỉ là tài liệu thiết kế lệch với bài kiểm, không chạm sản phẩm hay dữ liệu, chỉnh một câu là xong.
  file: `_acceptance/e2e-cho-tieu-diem-va-dung/design.md`
  severity: low
  Đề xuất: known-limits

- **doi-chieu.mjs ghi cấu hình đo vào gốc kho, ngoài .gitignore, và chỉ dọn trong finally (r1)**
  Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Nếu một lượt đo bị dừng giữa chừng, một tệp tạm chứa đường dẫn của máy có thể nằm lại và bị vô tình đưa vào kho.
  Căn cứ: Chỉ xảy ra khi lượt đo bị cắt ngang, không lộ dữ liệu khách hàng, người làm thấy và xoá tay được.
  file: `_acceptance/e2e-cho-tieu-diem-va-dung/rang/doi-chieu.mjs`
  severity: low
  Đề xuất: known-limits

- **evals.yaml still names lane q's database (DB_LANE q, DB_PORT 5617) after chay.sh switched the default to lane U (ntg, 5640) (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Người chấm làm theo ghi chú có thể chạy bài kiểm trên cơ sở dữ liệu thử mà dãy khác đang dùng.
  Căn cứ: Ghi chú nội bộ lệch với lệnh thật, chỉ chạm dữ liệu thử chứ không phải dữ liệu người dùng, sửa rất rẻ khi có dịp.
  file: `_acceptance/e2e-cho-tieu-diem-va-dung/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Shape 3 (counts a total, while the promise is a relation): E7 accepts a skip at any project and never checks it is the case's own skip on width (r1)**
  Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Phép đếm kết quả không tự xác nhận rằng mỗi lần bài kiểm bị bỏ qua đúng là ở cỡ màn hình mà bài đã khai bỏ.
  Căn cứ: Đợt này không được phép thêm lệnh bỏ qua mới nên rủi ro thấp, không chạm dữ liệu hay hành vi sản phẩm.
  file: `_acceptance/e2e-cho-tieu-diem-va-dung/rang/ket.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
