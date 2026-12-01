# Review findings: autonomy-defaults (round 1)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **AGENTS.md and CLAUDE.md drop from high to low while the gate treats them as T1, so the only rule that holds the high tier can be removed with no person and no machine**
  Người dùng thấy gì: Một thay đổi chỉ sửa file lời dặn cho tác tử, kể cả bỏ câu cấm tự gộp, có thể tự gộp khi kiểm tra xanh mà không ai duyệt. Khi đó không còn gì giữ nhóm thay đổi cần người quyết.
  Căn cứ: Hậu quả nặng về quyền hạn nhưng chủ kho đã thấy và chấp nhận trước khi ký, không mất dữ liệu, và sửa lại bằng cách đưa hai file về nhóm cần người duyệt là rẻ.
  file: `governance/autonomy.yaml`
  severity: high
  Đề xuất: known-limits

- **Accepted decision 0011 (high tier for migrations and data-layer rules) is reversed with no new decision page**
  Người dùng thấy gì: Tài liệu quyết định cũ vẫn nói migration và luật dữ liệu cần người duyệt kỹ, trong khi thực tế đã đổi. Người đọc sau này có thể hiểu sai luật đang chạy.
  Căn cứ: Chỉ gây hiểu nhầm khi đọc tài liệu, không ảnh hưởng người dùng cuối hay dữ liệu, và bổ sung trang quyết định sau vẫn rẻ và an toàn.
  file: `wiki/decisions/0011-agent-governance.md`
  severity: medium
  Đề xuất: new-contract

- **An agent co-authored the edit to governance/autonomy.yaml, so the AGENTS.md exception holds only if the owner merges PR 157 himself**
  Người dùng thấy gì: Thay đổi hạ mức duyệt có dấu đồng tác giả của tác tử, nên ngoại lệ cho phép chỉ đúng nếu chính chủ kho bấm gộp. Gộp bằng đường khác thì vi phạm lời cam kết quyền.
  Căn cứ: Rủi ro chỉ xảy ra nếu ai đó gộp sai đường, không mất dữ liệu, và chủ kho tự kiểm soát được bằng cách tự gộp.
  file: `governance/autonomy.yaml`
  severity: medium
  Đề xuất: known-limits

- **Agent-config files fall out of high: only `.claude/settings*` is kept, and `.mcp.json` becomes low and T2**
  Người dùng thấy gì: Thêm công cụ ngoài cho tác tử hoặc đổi quy tắc tác tử nay có thể gộp mà không cần người duyệt. Tác tử có thể tự có thêm khả năng.
  Căn cứ: Hậu quả vừa, vẫn còn bước kiểm hồ sơ T2, chủ kho đã thấy trước, và nâng lại các file này lên nhóm cần người duyệt là sửa rẻ.
  file: `governance/autonomy.yaml`
  severity: low
  Đề xuất: known-limits

- **Rule that raises deleted tests to medium no longer applies to test files that just left the high tier (db/tests/*.sql, tools/**/*.test.mjs)**
  Người dùng thấy gì: Xoá bài kiểm cô lập dữ liệu giữa các công ty không còn bị nâng lên mức cần người xem ở bước xếp bậc. Một bài bảo vệ dữ liệu có thể biến mất mà ít bị chú ý.
  Căn cứ: Hậu quả có thể ảnh hưởng an toàn dữ liệu, nhưng các đường này vẫn đòi chữ ký ở bước nghiệm thu nên có lớp chặn thứ hai, và sửa cần một tính năng riêng.
  file: `governance/autonomy.yaml`
  severity: medium
  Đề xuất: new-contract

- **Contract says CI ranks PRs with the base branch's autonomy.py, but no workflow runs autonomy.py**
  Người dùng thấy gì: Lời hứa rằng bộ xếp bậc của nhánh nền luôn được dùng không có quy trình CI nào thực hiện. PR sửa chính bộ xếp bậc có thể bị xếp bậc bằng bản đã sửa.
  Căn cứ: Là lệch giữa lời ghi và thực tế, không mất dữ liệu, bước nghiệm thu vẫn đòi chữ ký cho đường công cụ, nên ghi lại là đủ.
  file: `_acceptance/autonomy-defaults/contract.md`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2: fixture viết tay đúng khuôn bên đọc. Phép đo quyền tác tử trong ontology không round-trip qua định dạng ontology thật**
  Người dùng thấy gì: Nới quyền tác tử trong file hành động thật của sản phẩm có thể không bị nâng lên mức cần người duyệt, dù phép đo báo xanh. Tác tử có thể được mở thêm quyền mà không ai thấy.
  Căn cứ: Có thể mở quyền tác tử lặng lẽ và phép đo cho cảm giác an toàn giả, nhưng cần dựng lại phép đo trên dữ liệu thật nên nên làm thành việc riêng.
  file: `_acceptance/autonomy-defaults/rang/tiers.mjs`
  severity: high
  Đề xuất: new-contract

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
