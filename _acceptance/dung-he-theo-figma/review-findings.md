## Trong hợp đồng

- **Criteria and tests (AC-6): the check for the second set is looser than the amended AC-6** — `_acceptance/dung-he-theo-figma/rang/contrast-holds.mjs:41` · medium · AC: AC-6
  The amended AC-6 (commit 11b5e83b) says that for figma-contrast-holds-2 each held spot gets its own ledger row that names the Figma colour it replaced and the contrast ratio. The check does not test that for the second set. In HOLDS2 (rang/matrix.mjs:86-91), 'secondary-foreground:light' and 'secondary-foreground:dark' both point to the same row, figma-hold-secondary-foreground (design/decisions.yaml:72), so two spots share one row. The check also accepts any text shaped like N.N:1 (/\d\.\d+:1/), unlike the first set, which must name the exact ratio pair.ratio.toFixed(2). The dark secondary-foreground hold has no ratio of its own. The row only says '#a7c4fd (dark) would turn every dark column header blue, kept with its light pair', and the 4.2:1 that makes it pass belongs to the light mode. That is a look reason, not a contrast reason, yet src/styles/dark.css and AC-6 count it as a hold kept for contrast. Impact: E-checks for AC-6 can pass while the AC-6 text is not met for one of the four spots, and a later edit that removes the dark reason would not turn the check red. Fix: either give the dark secondary-foreground spot its own ledger row with its ratio (or state plainly in the row and in AC-6 that this spot is held to keep the pair together, not for contrast), and make the second-set check require the specific ratio for each spot, as the first set does.
- **Shape 3 (a string is present, but the promise is a link between values): the second set of held colours still accepts any ratio in the row, and the dark secondary text borrows the light one** — `_acceptance/dung-he-theo-figma/rang/contrast-holds.mjs:41` · medium · AC: AC-6
  Round 2 flagged this. Commit 47823968 fixed only the colour half. Line 41 now pins the Figma value with `rows[0].includes(figma)`, but the ratio half is still `!/\d\.\d+:1/.test(rows[0])`. That test passes on any ratio-looking string anywhere in the row. AC-6 promises that each held spot has a ledger row naming the Figma colour it replaced and that colour's ratio. That is a link between the role, the mode, the Figma value and its ratio. The first set does check this link, at line 26, with `rows[0].includes(`${pair.ratio.toFixed(2)}:1`)`. The second set does not. Concrete case: HOLDS2 sends both `secondary-foreground:light` and `secondary-foreground:dark` to the one row `figma-hold-secondary-foreground` (design/decisions.yaml line 76). For the dark key, that row names `#a7c4fd` ("would turn every dark column header blue") but gives no ratio for it. The regex still passes because the row carries the light mode's `4.2:1` for `#0246ff`. So the dark secondary text passes the "names its ratio" check with a number that belongs to another mode and another colour. Line 47 still prints "each with a ledger row naming its ratio", which is more than was measured. The new red case `contrast-holds-2-value` in two-way.mjs (lines 78-82) breaks only the colour (`#292b30` to `#2a2b30`). No red case breaks or swaps the ratio, so this gap has no red direction either.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Records: the owner's decision line is invalid JSON and has an impossible time**
  Người dùng thấy gì: The record of the owner's approval to keep the second set of colours and amend two criteria may be skipped silently by tools that read the ledger. The decision itself is still stated in the chat and the waiting sheet.
  Căn cứ: The product itself is unaffected and the record can be repaired later by hand, but a skipped approval line could confuse a later audit.
  file: `_acceptance/dung-he-theo-figma/decisions.jsonl`
  severity: medium
  Đề xuất: known-limits

- **Records: the PR's 'Chờ chủ kho' section is no longer true**
  Người dùng thấy gì: The pull request text still says one question is waiting for the owner when it has been answered, so a reader may think more decisions are open than there are.
  Căn cứ: No user sees this and it is fixed by editing the description in a minute, so the cost of leaving it is low.
  file: `_acceptance/dung-he-theo-figma/contract.md`
  severity: low
  Đề xuất: known-limits

- **CI and agent privileges: unreachable step left in the e2e job**
  Người dùng thấy gì: A leftover step in the automatic browser-test job never runs. It does not weaken any check, but it may suggest that browser tests can be skipped.
  Căn cứ: Nothing changes for users, all checks still run in full on main, and editing the workflow file needs a code owner anyway.
  file: `.github/workflows/ci.yml`
  severity: low
  Đề xuất: wont-fix

- **The owner's gate-1 decision line in decisions.jsonl is invalid JSON (extra closing brace)**
  Người dùng thấy gì: The line recording the owner's ruling on keeping the second set of colours is malformed, so tools that read the ledger may drop it without any warning and the approval looks missing.
  Căn cứ: Users see no difference in the product, and the fix is deleting one character, but the approval could vanish from cards and reports until it is fixed.
  file: `_acceptance/dung-he-theo-figma/decisions.jsonl`
  severity: high
  Đề xuất: known-limits

- **Evidence: HEAD is not graded, the last round was REJECT, and CI is not green (r2 · tệp đã đổi)**
  Người dùng thấy gì: Bản mới nhất chưa được chấm lại sau lần bị bác, nên chưa có bằng chứng rằng màu mới đọc được rõ ở cả hai chế độ sáng và tối.
  Căn cứ: Nhẹ với người dùng vì chưa phát hành, và chạy lại vòng chấm là xong trước khi ký, không mất dữ liệu.
  file: `_acceptance/dung-he-theo-figma/evidence-report.md`
  severity: medium
  Đề xuất: known-limits

- **Records: PR #161 description is stale and leaves out an open owner decision (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phần tóm tắt của thay đổi nói chưa đổi giá trị nào trong khi thực tế đã đổi màu, độ đậm chữ và bo góc, và thiếu một câu hỏi còn chờ chủ kho. Người ký có thể quyết định dựa trên bản tóm tắt sai.
  Căn cứ: Người dùng cuối không thấy gì; sửa lại phần tóm tắt rất rẻ và làm bất cứ lúc nào trước khi gộp.
  file: `_acceptance/dung-he-theo-figma/contract.md`
  severity: medium
  Đề xuất: known-limits

- **Records: wiki log entry miscounts the contrast holds (r2)**
  Người dùng thấy gì: Nhật ký ghi ba chỗ giữ màu vì tương phản trong khi thực tế là sáu chỗ. Người đọc sau này hiểu sai phạm vi thay đổi.
  Căn cứ: Không ảnh hưởng màn hình người dùng; chỉ là ghi chép sai, sửa một dòng bất cứ lúc nào.
  file: `wiki/log/2026-12-02-02-h-thi-t-k-theo-figma-onehub-m-u-x-m-ba-t.md`
  severity: low
  Đề xuất: known-limits

- **Records: significant governance and CI choices have no decision page, and decision 0011 is contradicted (r2)**
  Người dùng thấy gì: Các thay đổi về mức tự gộp và việc chạy bài kiểm tra trình duyệt chưa có trang quyết định, và trái với quyết định cũ còn ghi là đang hiệu lực. Người sau khó biết vì sao luật đổi.
  Căn cứ: Không ảnh hưởng người dùng cuối; chủ kho đã chọn mở hợp đồng riêng nên để việc đó xử lý.
  file: `wiki/decisions/0011-agent-governance.md`
  severity: low
  Đề xuất: new-contract

- **CI and agent privileges: the test-deletion raise rule misses db/tests/*.sql, including the SP-1 isolation test (r2)**
  Người dùng thấy gì: Xoá bài kiểm tra cách ly dữ liệu giữa các công ty không còn bị nâng mức duyệt tự động, dù cổng nghiệm thu vẫn gọi người ký. Rủi ro là một bài bảo vệ dữ liệu công ty bị bỏ mà ít người để ý.
  Căn cứ: Hậu quả có thể nặng nếu xảy ra, nhưng còn một lớp chặn khác gọi người ký, và chủ kho đã chọn mở hợp đồng riêng.
  file: `governance/autonomy.yaml`
  severity: low
  Đề xuất: new-contract

- **Records: START-HERE still describes PRODUCT-MAP.md and LO-TRINH.html as tracked files (r2)**
  Người dùng thấy gì: Tài liệu khởi đầu vẫn nói bản đồ sản phẩm và lộ trình nằm trong kho, trong khi giờ chúng được vẽ cục bộ. Người mới có thể tìm sai chỗ.
  Căn cứ: Nhẹ, chỉ gây bối rối cho người mới và sửa hai dòng tài liệu là xong.
  file: `docs/START-HERE.md`
  severity: low
  Đề xuất: known-limits

- **The new check on the second set of held colours passes any ledger row that contains any ratio, and the dark secondary text has no ratio of its own (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm cho ba chỗ giữ màu mới chỉ cần có một tỉ lệ nào đó trong sổ, nên một ghi chú sai số vẫn qua. Màu hiển thị cho người dùng không bị ảnh hưởng.
  Căn cứ: Không đổi gì trên màn hình; chỉ làm kiểm tra lỏng hơn và có thể siết lại sau khi chủ kho trả lời câu còn chờ.
  file: `_acceptance/dung-he-theo-figma/rang/contrast-holds.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 3: checks that a ratio string is present when the promise is a link between values (second hold set) (r2 · tệp đã đổi)**
  Người dùng thấy gì: Một ghi chú tương phản có số sai vẫn qua phép kiểm của nhóm giữ màu mới. Người dùng không thấy khác biệt trên màn hình.
  Căn cứ: Hậu quả chỉ là sổ ghi chú có thể sai số mà không bị phát hiện; sửa sau rẻ và không mất dữ liệu.
  file: `_acceptance/dung-he-theo-figma/rang/contrast-holds.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 2: hand-typed HOLDS2 list instead of one derived from the axe run, and the header now says the list is not typed (r2)**
  Người dùng thấy gì: Danh sách chỗ giữ màu mới được gõ tay, nên nếu có thêm một chỗ thiếu tương phản thì phép đo vẫn xanh. Có thể có chữ khó đọc lọt qua mà không ai báo.
  Căn cứ: Rủi ro vừa phải vì bài kiểm tra trình duyệt vẫn quét tương phản thật; sửa sau không đắt.
  file: `_acceptance/dung-he-theo-figma/rang/matrix.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5: the second hold set has no red case in two-way (r2 · tệp đã đổi)**
  Người dùng thấy gì: Các phép kiểm mới cho ba chỗ giữ màu chưa từng được thử cho thấy chúng báo đỏ khi sai. Màu hiển thị không bị ảnh hưởng.
  Căn cứ: Chỉ là độ tin cậy của công cụ kiểm; không ảnh hưởng người dùng nên chấp nhận và ghi vết là đủ.
  file: `_acceptance/dung-he-theo-figma/rang/two-way.mjs`
  severity: low
  Đề xuất: wont-fix

- **Check 10 (Tier): xoá bộ kiểm cách ly SP-1 không còn bị nâng bậc (r1)**
  Người dùng thấy gì: Xoá hoặc sửa bài kiểm cách ly dữ liệu giữa các sàn có thể được xếp vào mức không cần người duyệt kỹ. Hiện vẫn có một bước chữ ký chặn lại nên chưa lọt thật.
  Căn cứ: Hậu quả có thể nặng vì liên quan cách ly dữ liệu giữa các sàn, nhưng hiện còn người chặn và sửa sau không đắt, nên đáng đăng thành việc riêng.
  file: `tools/autonomy.py`
  severity: medium
  Đề xuất: new-contract

- **Check 11 (Records): mô tả PR #161 không khớp HEAD (r1 · tệp đã đổi)**
  Người dùng thấy gì: Mô tả PR nói chưa đổi giá trị nào và còn 13 câu chờ, trong khi thực tế màu và bo góc đã đổi và chủ kho đã trả lời. Người duyệt có thể hiểu sai phạm vi thay đổi.
  Căn cứ: Chỉ gây hiểu nhầm cho người đọc, không ảnh hưởng người dùng cuối, và viết lại mô tả là việc nhanh, rẻ.
  file: `_acceptance/dung-he-theo-figma/contract.md`
  severity: medium
  Đề xuất: known-limits

- **Check 11 (Records): đổi luật tự chủ mà không có trang quyết định (r1)**
  Người dùng thấy gì: Trang quyết định cũ về quản trị tác tử còn ghi mức cao cho các bộ kiểm quan trọng, nay đã sai. Người đọc sau này có thể tin vào luật không còn đúng.
  Căn cứ: Không ảnh hưởng người dùng cuối và dễ bổ sung sau bằng một trang ghi chép.
  file: `wiki/log/2026-12-01-03-autonomy-defaults-follow-the-proposed-st.md`
  severity: low
  Đề xuất: known-limits

- **Check 9 (Design / AGENTS.md): «bậc low tự gộp» không còn đúng (r1)**
  Người dùng thấy gì: Tài liệu hướng dẫn tác tử vẫn nói PR bậc thấp tự gộp, nhưng thực tế không có gì tự gộp. Tác tử có thể chờ một việc không bao giờ xảy ra.
  Căn cứ: Chỉ làm tác tử chờ nhầm, không mất dữ liệu, và sửa hai câu là xong.
  file: `AGENTS.md`
  severity: low
  Đề xuất: known-limits

- **Check 8 (CI): bước khôi phục bộ nhớ đệm của job e2e không bao giờ chạy (r1)**
  Người dùng thấy gì: Một bước trong quy trình kiểm tự động không bao giờ chạy. Không ảnh hưởng người dùng và không gây lỗi an toàn.
  Căn cứ: Chỉ là mã thừa, không hại gì, và tệp quy trình do chủ mã gộp nên không đáng mở việc riêng.
  file: `.github/workflows/ci.yml`
  severity: low
  Đề xuất: wont-fix

- **Evidence: CI của PR #161 chưa xanh (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm tự động của PR còn đỏ vì lượt chấm chưa viết báo cáo bằng chứng. Chưa thể coi PR là đã đạt.
  Căn cứ: Đây là trạng thái tạm thời, tự hết khi báo cáo được viết và chạy lại.
  file: `_acceptance/dung-he-theo-figma/contract.md`
  severity: low
  Đề xuất: known-limits

- **Shape 1 (measures the instruction, not the output): the acceptance-gate tier is worked out from config.yaml with autonomy.py's glob rule instead of taken from the gate (r1)**
  Người dùng thấy gì: Phép đo bậc duyệt tự tính lại thay vì chạy cổng thật, nên có thể báo đúng trong khi cổng thật phân loại khác. Người duyệt có thể tin một kết quả chưa được đo thật.
  Căn cứ: Chỉ làm giảm độ tin cậy của một phép đo nội bộ, không ảnh hưởng người dùng, và sửa cần việc riêng.
  file: `_acceptance/autonomy-defaults/rang/lib.mjs`
  severity: medium
  Đề xuất: new-contract

- **Shape 3 (asserts presence when the promise is a relation): 'every difference has a question' is checked only by the question file existing (r1)**
  Người dùng thấy gì: Phép đo chỉ kiểm có tệp câu hỏi, không kiểm câu hỏi có thật sự nhắc đến vai màu. Một vai có thể lọt mà không ai hỏi chủ kho.
  Căn cứ: Rủi ro nhẹ vì chủ kho còn xem phiếu khi ký, và phép đo có thể siết sau mà không ảnh hưởng người dùng.
  file: `_acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims to cover a whole class but checks a hand-picked list): the colour-role matrix leaves out 2 of the 40 roles in design/tokens.json and nothing checks that it is complete (r1)**
  Người dùng thấy gì: Hai màu nghịch đảo của hệ không nằm trong bảng so với Figma, nên nếu chúng lệch cũng không ai biết.
  Căn cứ: Chỉ hai màu trong bốn mươi, ít dùng, nếu lệch thì nhìn ra và sửa dễ.
  file: `_acceptance/dung-he-theo-figma/rang/matrix.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 1 (measures the instruction, not the output): the screen check reads CSS variables through a probe element, not the colours real surfaces paint (r1)**
  Người dùng thấy gì: Phép đo màu trên màn chỉ đọc giá trị khai báo, không đọc màu thật mà nền và chữ hiển thị. Một chỗ dùng sai màu vẫn có thể qua.
  Căn cứ: Nhẹ vì bài axe tương phản và việc xem màn của chủ kho vẫn bắt được lỗi hiển thị, và tự sửa được.
  file: `_acceptance/dung-he-theo-figma/rang/man-mau.pw.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shapes 4/5 (no matching filter alone counts as proof; a fixed keyword list stands for 'no filter'): the whole-suite claim rests on a short keyword list (r1)**
  Người dùng thấy gì: Phép kiểm xác nhận chạy đủ bộ bài trình duyệt chỉ dò vài từ khoá nên có thể bỏ sót cách thu hẹp khác. Không ảnh hưởng trực tiếp người dùng.
  Căn cứ: Rủi ro thấp vì chưa có dấu hiệu bộ bài bị thu hẹp, và cách sửa tốn nhiều hơn hậu quả.
  file: `_acceptance/e2e-main-only/rang/suite.py`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
