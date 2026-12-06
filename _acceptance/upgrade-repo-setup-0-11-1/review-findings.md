# Review findings: upgrade-repo-setup-0-11-1 (round 2)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **All workflows except the gate files are now low tier, which contradicts the standing permission that a code owner merges workflow changes**
  Người dùng thấy gì: Hướng dẫn cho tác tử tự mâu thuẫn về việc ai được gộp thay đổi quy trình CI. Tác tử có thể bật tự gộp cho thay đổi CI mà chủ kho muốn tự duyệt.
  Căn cứ: Chủ kho đã biết và chấp nhận ở cổng trước; hậu quả là một thay đổi CI có thể vào mà không có người xem, nhưng đảo lại được bằng một thay đổi riêng.
  file: `governance/autonomy.yaml`
  severity: medium
  Đề xuất: known-limits

- **The new autonomy text tells the agent to merge on a person's word, but the old line at the end of AGENTS.md still forbids any merge**
  Người dùng thấy gì: Tác tử đọc hai chỉ dẫn trái nhau về việc có được tự gộp PR bị giữ hay không. Kết quả thực tế là tác tử sẽ thận trọng hơn và ít gộp hơn.
  Căn cứ: Hậu quả nhẹ vì chỉ làm tác tử gộp ít đi, không mất dữ liệu, và chủ kho sửa được bằng một commit riêng bất cứ lúc nào.
  file: `AGENTS.md`
  severity: low
  Đề xuất: known-limits

- **The rule 'Never loosen an `agent:` setting' now appears twice in AGENTS.md**
  Người dùng thấy gì: Một luật được viết hai chỗ trong hướng dẫn cho tác tử, sau này có thể lệch nhau. Người dùng không thấy ảnh hưởng gì.
  Căn cứ: Chỉ là chuyện gọn gàng của tài liệu, không đổi hành vi, và dòng trùng đến từ bộ nâng chuẩn nên dọn riêng không đáng công.
  file: `AGENTS.md`
  severity: low
  Đề xuất: wont-fix

- **No decision page records the change to the governance policy**
  Người dùng thấy gì: Lý do đổi cách phân bậc ai duyệt chỉ nằm trong hồ sơ nghiệm thu, và trang quyết định cũ vẫn mô tả chính sách trước đây. Người đọc wiki sau này có thể hiểu sai luật hiện hành.
  Căn cứ: Không ảnh hưởng người dùng cuối hay dữ liệu, chỉ gây hiểu nhầm cho người đọc tài liệu, và viết thêm trang sau này rất rẻ.
  file: `governance/autonomy.yaml`
  severity: medium
  Đề xuất: known-limits

- **The CI and make check guard only notices removed lines, so one added line can switch off checks and still be ranked low**
  Người dùng thấy gì: Một dòng thêm vào có thể tắt bớt các kiểm tra tự động mà thay đổi vẫn được xếp mức thấp và tự gộp không cần người xem. Khi đó lỗi có thể lọt vào bản chính mà không ai chặn.
  Căn cứ: Hậu quả có thể nặng vì làm mất lớp bảo vệ chất lượng mà không ai hay, nhưng cần ý đồ cố tình và công cụ thuộc bộ chuẩn bên ngoài nên nên mở việc riêng để sửa đúng chỗ.
  file: `tools/autonomy.py`
  severity: high
  Đề xuất: new-contract

- **autonomy-gate.yml does not run again when auto-merge is turned on, so a medium or high PR whose check is already green merges at once**
  Người dùng thấy gì: Nếu tác tử bật tự gộp sau khi cổng đã chạy xong, một PR cần người duyệt có thể gộp ngay khi các check xanh. Chủ kho có thể mất cơ hội duyệt thay đổi quan trọng.
  Căn cứ: Khoảng hở có thật nhưng hợp đồng đã ghi nhận và chủ kho giữ quyết định thứ tự gộp; cần mở khoá thêm thao tác cố ý của tác tử, và sửa sau chỉ là thêm một loại sự kiện.
  file: `.github/workflows/autonomy-gate.yml`
  severity: medium
  Đề xuất: known-limits

- **AGENTS.md now tells the agent to auto-merge PRs that change workflows, while the unchanged standing-permission rules still forbid it**
  Người dùng thấy gì: Hướng dẫn bảo tác tử bật tự gộp trong khi luật quyền thường trực cấm gộp thay đổi quy trình CI. Một thay đổi triển khai có thể vào mà không có người xem.
  Căn cứ: Chủ kho đã biết mâu thuẫn này và chọn ship như hiện tại; hậu quả vừa phải và đảo được bằng một thay đổi chính sách sau.
  file: `AGENTS.md`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): nhánh NOT_GATED của gate-still chỉ kiểm thông điệp T3 vắng mặt, không ghim mã thoát, không bài phá đỏ**
  Người dùng thấy gì: Phép đo kiểm tra đường tài liệu có thể vẫn xanh dù bước kiểm bị hỏng giữa chừng. Người dùng sản phẩm không bị ảnh hưởng, chỉ độ chắc của bài đo hơi thấp hơn.
  Căn cứ: Chỉ là độ chặt của công cụ nghiệm thu nội bộ, không đụng dữ liệu hay người dùng, và vòng trước đã chọn chấp nhận.
  file: `_acceptance/upgrade-repo-setup-0-11-1/rang/gate-still.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm tính một mình): 'auto-merge is off' của live-gate không có đối chứng dương và không có bài phá ghim thông điệp**
  Người dùng thấy gì: Phép đo xác nhận tự gộp đang tắt chưa từng được chứng minh là có thể báo đỏ. Nếu nguồn dữ liệu đổi, phép đo có thể xanh sai.
  Căn cứ: Chỉ ảnh hưởng độ tin cậy của công cụ đo nội bộ; kết quả thật trên GitHub đã được đo riêng nên không đáng sửa.
  file: `_acceptance/upgrade-repo-setup-0-11-1/rang/live-gate.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm tính một mình): 'CODEOWNERS is what the policy renders' trong tiers.mjs chỉ dựa vào exit 0 của --check-codeowners, không có bài phá đỏ tương ứng**
  Người dùng thấy gì: Phép đo về danh sách người duyệt chưa được chứng minh là biết báo đỏ khi lệch. Người dùng sản phẩm không thấy ảnh hưởng.
  Căn cứ: Công cụ kiểm của chính kho đã tự bắt lệch này, nên rủi ro thật thấp và sửa chỉ làm đẹp bài đo.
  file: `_acceptance/upgrade-repo-setup-0-11-1/rang/tiers.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 6 (đo checkout thay vì cây đang kiểm): change-set chạy autonomy.py của nền nhưng đọc chính sách HEAD từ cây làm việc**
  Người dùng thấy gì: Phép đo xác nhận PR này cần người duyệt kết hợp công cụ cũ với chính sách mới, nên kết quả xanh chưa chứng minh trọn điều CI làm thật. Kết quả thật trên GitHub đã đo riêng.
  Căn cứ: Chủ kho đã biết và chọn chấp nhận; hậu quả chỉ là bằng chứng gián tiếp yếu hơn, có bằng chứng thật bù lại.
  file: `_acceptance/upgrade-repo-setup-0-11-1/rang/change-set.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): change-set --files tự dựng dòng name-status theo đúng luật mà chính nó kiểm**
  Người dùng thấy gì: Hai bài phá của phép đo tập thay đổi dùng dữ liệu dựng tay thay vì commit thật. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ là độ chân thực của bài thử nội bộ; phép đo trên cây thật vẫn chạy bằng git thật, nên sửa tốn công mà ít thêm tin cậy.
  file: `_acceptance/upgrade-repo-setup-0-11-1/rang/change-set.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
