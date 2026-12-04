# Review findings: dung-he-theo-figma (round 6)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hồ sơ (check 11): quyết định 0011 bị đảo mà không có trang quyết định mới**
  Người dùng thấy gì: Trang quyết định cũ về quản trị tác tử vẫn ghi mức cao cho các bộ kiểm quan trọng, dù luật nay đã khác. Người đọc sau này có thể tin vào một luật không còn đúng.
  Căn cứ: Chỉ gây hiểu nhầm cho người đọc tài liệu, không ảnh hưởng người dùng cuối, không mất dữ liệu, và viết lại trang sau rất rẻ.
  file: `wiki/decisions/0011-agent-governance.md`
  severity: medium
  Đề xuất: known-limits

- **Luật sản phẩm SP-1 / phân quyền (check 6, 8): route đăng nhập và đổi sàn của phiên nay gộp được không người**
  Người dùng thấy gì: Một thay đổi sau này ở chỗ đăng nhập và chọn sàn có thể được thông qua mà không ai duyệt. Hôm nay mã vẫn chỉ gọi tiếp sang phần danh tính nên người dùng chưa gặp gì.
  Căn cứ: Chưa có hậu quả nào hôm nay, nhưng nếu xảy ra thì có thể lộ dữ liệu giữa các sàn, nên cần một việc riêng về luật duyệt thay vì sửa lẫn vào đợt này.
  file: `src/app/api/v1/auth/session/company/route.ts`
  severity: medium
  Đề xuất: new-contract

- **Quyền tác tử và bí mật (check 8): outside.py apply tự tạo khoá, ngược luật thường trực «không tạo khoá»**
  Người dùng thấy gì: Một tác tử có thể tự sinh khoá bí mật qua công cụ cấu hình ngoài, trái với luật chỉ chủ kho mới tạo khoá. Hôm nay chưa có dòng nào như vậy nên chưa có khoá nào bị tạo.
  Căn cứ: Chưa xảy ra và cần có người cố ý thêm dòng mới, nhưng liên quan đến bí mật nên nên xử lý trong một việc quản trị riêng.
  file: `tools/outside.py`
  severity: low
  Đề xuất: new-contract

- **Thiết kế CI (check 9): bước cache-restore của job e2e thành mã chết sau khi e2e chỉ chạy trên push**
  Người dùng thấy gì: Một bước trong quy trình kiểm tra tự động không bao giờ chạy nữa, có thể làm người đọc hiểu nhầm cách bỏ chạy lại. Người dùng không thấy gì.
  Căn cứ: Không ảnh hưởng người dùng, không mất dữ liệu, không lỗ an ninh; chi phí sửa qua PR của code owner vượt xa lợi ích.
  file: `.github/workflows/ci.yml`
  severity: low
  Đề xuất: wont-fix

- **Tiêu chí và bằng chứng (check 2): HEAD đang mang kết quả vòng 5 là REJECT, chữ ký Cổng 2 có trước bản sửa**
  Người dùng thấy gì: Bản mới nhất chưa được chấm lại sau lần bị bác, nên chưa có bằng chứng mới rằng mọi thứ đạt. Chữ ký của chủ kho có trước bản sửa.
  Căn cứ: Không có lỗi nhìn thấy được với người dùng, chỉ là thiếu một vòng chấm; chạy lại một vòng chấm là rẻ và không mất gì.
  file: `_acceptance/dung-he-theo-figma/evidence-report.md`
  severity: low
  Đề xuất: known-limits

- **The fix only moves E10's Playwright output; E14 (make e2e) still writes test-results/ at the repository root and races E7 and E17**
  Người dùng thấy gì: Lượt chấm tự động có thể báo đỏ nhầm vì hai bước cùng đụng một thư mục, dù màn hình không hỏng. Người dùng không thấy gì, nhưng người duyệt có thể bị chặn oan.
  Căn cứ: Chỉ gây đỏ giả và thử lại là qua, không mất dữ liệu; nên xử lý trong một việc riêng về độ ổn định của giàn chấm.
  file: `_acceptance/dung-he-theo-figma/rang/chay.sh`
  severity: medium
  Đề xuất: new-contract

- **CI and agent privileges (check 8): AGENTS.md, CLAUDE.md, .mcp.json and .claude/skills/** no longer need a person to merge (r5)**
  Người dùng thấy gì: Tác tử có thể tự sửa các tệp hướng dẫn và danh sách quyền của chính mình rồi tự gộp mà không cần chủ kho ký. Chủ kho có thể không biết quyền của tác tử đã được nới.
  Căn cứ: Hậu quả nặng vì liên quan đến quyền hạn của tác tử, người dùng khó tự phát hiện, và đây là việc quản trị riêng cần một hợp đồng riêng chứ không thuộc đợt đổi màu này.
  file: `governance/autonomy.yaml`
  severity: medium
  Đề xuất: new-contract

- **Tier (check 10): test deletions rise to medium, but nothing enforces medium (r5)**
  Người dùng thấy gì: Khi một thay đổi xoá hoặc viết lại bài kiểm, luật bắt người gộp chỉ được giữ bằng lời, không có gì chặn. Người dùng cuối không thấy ảnh hưởng trực tiếp.
  Căn cứ: Nhẹ với người dùng cuối, lần này không có vi phạm thật, và chỉ cần ghi rõ giới hạn là đủ.
  file: `governance/autonomy.yaml`
  severity: low
  Đề xuất: known-limits

- **chay.sh only re-runs the same commands, so E7, E9 and E10 now name a verifier that checks none of their expected results (r5 · tệp đã đổi)**
  Người dùng thấy gì: Một số kết quả mong đợi của hồ sơ chấm không được máy so sánh thật, nên nếu số ca kiểm bị bớt đi thì vẫn báo đạt. Người dùng không thấy khác biệt trên màn hình.
  Căn cứ: Nhẹ với người dùng, không mất dữ liệu, các bài kiểm chính vẫn chạy; chỉ làm lưới an toàn lỏng hơn và có thể bổ sung sau.
  file: `_acceptance/dung-he-theo-figma/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Three Known limits in the contract describe ledger damage that is no longer in the branch (r5)**
  Người dùng thấy gì: Hợp đồng còn ghi ba hạn chế về sổ quyết định đã được sửa xong, nên người đọc sau này có thể tưởng sổ vẫn hỏng. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Rất nhẹ, chỉ là ghi chú lỗi thời, người đọc tự đối chiếu được, và sửa lại hợp đồng đã ký không đáng công.
  file: `_acceptance/dung-he-theo-figma/contract.md`
  severity: low
  Đề xuất: wont-fix

- **Design (9): bản xuất hệ thiết kế vẫn ghi bo góc gốc 10px trong khi kho đã đổi sang 8px (r4)**
  Người dùng thấy gì: Màn hình đã dùng bo góc 8px đúng lời chủ kho, nhưng tài liệu hệ thiết kế xuất ra vẫn ghi 10px. Ai đọc tài liệu đó sẽ hiểu sai bo góc.
  Căn cứ: Người dùng cuối không thấy gì sai; chỉ tài liệu tham khảo lệch, tạo lại tài liệu sau này là sửa được và rẻ.
  file: `DESIGN.md`
  severity: medium
  Đề xuất: known-limits

- **Records (11): mô tả PR #161 cũ so với bản sửa AC-6 của vòng này (r4)**
  Người dùng thấy gì: Mô tả trên PR còn nói sai số chỗ giữ và nói một mục còn mở trong khi đã sửa xong. Người duyệt có thể hiểu nhầm phần mình cần quyết.
  Căn cứ: Không ảnh hưởng sản phẩm, chỉ gây hiểu nhầm cho người đọc PR; viết lại mô tả là xong ngay.
  file: `PR phanlemanh/onehub-inventory#161 (description)`
  severity: medium
  Đề xuất: known-limits

- **Criteria and tests (2): bộ giữ thứ hai không có phép kiểm nào chạy trước khi gộp (r4)**
  Người dùng thấy gì: Nếu sau này có người đổi màu thẻ tối hoặc chữ phụ, lỗi khó đọc chỉ bị phát hiện sau khi đã gộp vào bản chính. Người dùng có thể thấy chữ mờ trong một thời gian ngắn.
  Căn cứ: Lỗi chỉ hiện khi có thay đổi sau này và vẫn bị bắt ở bản chính, người dùng tự khỏi khi bản sửa ra; thêm phép kiểm trước khi gộp là việc riêng.
  file: `design/decisions.yaml`
  severity: medium
  Đề xuất: known-limits

- **Records (11): tỉ lệ tương phản trong sổ và trên phiếu tính trên nền tối của main, không phải nền đang chạy (r4)**
  Người dùng thấy gì: Sổ ghi tỉ lệ độ rõ chữ hơi khác số thực trên nền đang dùng, nhưng cả hai đều đủ rõ. Người dùng không thấy khác biệt.
  Căn cứ: Chữ vẫn đọc tốt, chỉ con số trong sổ lệch nhẹ; sửa ghi chú rất rẻ.
  file: `design/decisions.yaml`
  severity: low
  Đề xuất: known-limits

- **Records (11): câu figma-contrast-holds-2 coi cả bốn chỗ là «dưới ngưỡng», kể cả chữ phụ chế độ tối (r4)**
  Người dùng thấy gì: Câu hỏi chủ kho đã trả lời nói chữ phụ chế độ tối dưới ngưỡng, thật ra vẫn đạt. Chủ kho có thể đã quyết dựa trên thông tin hơi sai ở chỗ này.
  Căn cứ: Không ảnh hưởng người dùng; phiếu đã trả lời không sửa lại, chỉ cần ghi đính chính khi trình ký.
  file: `design/waiting/figma-contrast-holds-2.json`
  severity: low
  Đề xuất: wont-fix

- **Records (11): dòng sổ color-palette còn ghi nguồn là bảng màu Tailwind (r4)**
  Người dùng thấy gì: Sổ vẫn ghi bảng màu lấy từ Tailwind dù phần lớn đã lấy từ hệ thiết kế OneHub. Chỉ gây nhầm cho người đọc sổ.
  Căn cứ: Không ảnh hưởng gì tới màn hình, và sửa một dòng chữ bất cứ lúc nào cũng được.
  file: `design/decisions.yaml`
  severity: low
  Đề xuất: wont-fix

- **Design (9): màu gốc khai trong onehub.css mà không vai nào dùng (r4)**
  Người dùng thấy gì: Có vài màu được khai mà không màn nào dùng. Người dùng không thấy gì, chỉ làm bảng màu rối hơn.
  Căn cứ: Không có hậu quả với người dùng; dọn dẹp có thể làm sau.
  file: `src/styles/onehub.css`
  severity: low
  Đề xuất: wont-fix

- **The 'repair' of the decisions ledger broke the first 12 lines (S1 decisions), so the Gate 2 card quietly leaves them out (r4 · tệp đã đổi)**
  Người dùng thấy gì: Thẻ Cổng 2 gửi chủ kho thiếu các quyết định phạm vi đã duyệt ở Cổng 1 và chỉ báo có 12 dòng hỏng. Chủ kho có thể ký mà không thấy những điều mình đã duyệt, nên cần sửa hồ sơ trước khi ký.
  Căn cứ: Không mất dữ liệu của người dùng nhưng làm thẻ ký thiếu thông tin; thêm lại một ký tự đóng vào mỗi dòng là sửa rẻ.
  file: `_acceptance/dung-he-theo-figma/decisions.jsonl`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 + 3: tỉ lệ của thẻ tối và lớp nổi tối là hằng số viết tay, phép đo chỉ dò xem sổ có chép đúng chuỗi đó không (r4)**
  Người dùng thấy gì: Phép kiểm chỉ so chuỗi chữ nên nếu màu thẻ tối đổi sau này, nó không báo đỏ. Người dùng có thể gặp chữ khó đọc hơn mà không ai hay.
  Căn cứ: Hiện chữ vẫn đủ rõ; rủi ro chỉ xảy ra khi có đổi màu sau này và bài kiểm trên màn vẫn bắt được.
  file: `_acceptance/dung-he-theo-figma/rang/matrix.mjs`
  severity: medium
  Đề xuất: known-limits

- **Records: the owner's decision line is invalid JSON and has an impossible time (r3 · tệp đã đổi)**
  Người dùng thấy gì: The record of the owner's approval to keep the second set of colours and amend two criteria may be skipped silently by tools that read the ledger. The decision itself is still stated in the chat and the waiting sheet.
  Căn cứ: The product itself is unaffected and the record can be repaired later by hand, but a skipped approval line could confuse a later audit.
  file: `_acceptance/dung-he-theo-figma/decisions.jsonl`
  severity: medium
  Đề xuất: known-limits

- **Records: the PR's 'Chờ chủ kho' section is no longer true (r3)**
  Người dùng thấy gì: The pull request text still says one question is waiting for the owner when it has been answered, so a reader may think more decisions are open than there are.
  Căn cứ: No user sees this and it is fixed by editing the description in a minute, so the cost of leaving it is low.
  file: `_acceptance/dung-he-theo-figma/contract.md`
  severity: low
  Đề xuất: known-limits

- **CI and agent privileges: unreachable step left in the e2e job (r3)**
  Người dùng thấy gì: A leftover step in the automatic browser-test job never runs. It does not weaken any check, but it may suggest that browser tests can be skipped.
  Căn cứ: Nothing changes for users, all checks still run in full on main, and editing the workflow file needs a code owner anyway.
  file: `.github/workflows/ci.yml`
  severity: low
  Đề xuất: wont-fix

- **The owner's gate-1 decision line in decisions.jsonl is invalid JSON (extra closing brace) (r3 · tệp đã đổi)**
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

- **Records: PR #161 description is stale and leaves out an open owner decision (r2)**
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

- **The new check on the second set of held colours passes any ledger row that contains any ratio, and the dark secondary text has no ratio of its own (r2)**
  Người dùng thấy gì: Phép kiểm cho ba chỗ giữ màu mới chỉ cần có một tỉ lệ nào đó trong sổ, nên một ghi chú sai số vẫn qua. Màu hiển thị cho người dùng không bị ảnh hưởng.
  Căn cứ: Không đổi gì trên màn hình; chỉ làm kiểm tra lỏng hơn và có thể siết lại sau khi chủ kho trả lời câu còn chờ.
  file: `_acceptance/dung-he-theo-figma/rang/contrast-holds.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 3: checks that a ratio string is present when the promise is a link between values (second hold set) (r2)**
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

- **Shape 5: the second hold set has no red case in two-way (r2)**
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

- **Check 11 (Records): mô tả PR #161 không khớp HEAD (r1)**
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

- **Evidence: CI của PR #161 chưa xanh (r1)**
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
