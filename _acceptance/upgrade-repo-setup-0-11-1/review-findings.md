# Review findings: upgrade-repo-setup-0-11-1

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Đổi workflow CI/deploy giờ là bậc low và tự gộp, trái với quyền thường trực trong AGENTS.md vẫn đòi chủ mã gộp**
  Người dùng thấy gì: Sau nâng cấp, một thay đổi chỉ thêm bước vào quy trình triển khai có thể tự gộp mà không ai duyệt, trong khi chỉ dẫn vẫn nói chủ kho phải gộp. Chỉ dẫn cho tác tử tự mâu thuẫn nên có thể dẫn tới việc gộp ngoài ý chủ kho.
  Căn cứ: Hậu quả có thể nặng vì quy trình triển khai chạm khoá của môi trường thử, nhưng chủ kho đã chọn hướng này một cách có chủ đích và có thể chốt lại bằng một thay đổi riêng, nên nên đăng việc riêng để chủ kho quyết.
  file: `governance/autonomy.yaml`
  severity: high
  Đề xuất: new-contract

- **AGENTS.md nói đổi chỉ dẫn cho máy là `high`, nhưng policy để skills, rules, commands, agents dưới .claude/ ở `low`**
  Người dùng thấy gì: Chỉ dẫn nói đổi hướng dẫn cho máy là việc nặng, nhưng cổng thực tế coi sửa kỹ năng là việc nhẹ. Tác tử có thể tách riêng và chờ người không cần thiết, hoặc ngược lại.
  Căn cứ: Hậu quả nhẹ, chỉ gây lúng túng về quy trình chứ không mất hay lộ dữ liệu, và sửa lời văn sau này rẻ.
  file: `AGENTS.md`
  severity: medium
  Đề xuất: known-limits

- **The autonomy gate does not re-run when auto-merge is turned on later, so a high or medium PR can merge with nobody deciding**
  Người dùng thấy gì: Nếu tác tử bật tự gộp sau khi cổng đã chạy xong, một thay đổi nặng có thể được gộp mà không ai quyết. Rủi ro này đã được báo cho chủ kho và chỉ còn khi quy trình bị làm lệch thứ tự.
  Căn cứ: Hậu quả có thể nặng nhưng cần đúng chuỗi thao tác hiếm, hợp đồng đã ghi nhận và hướng dẫn chủ kho cách tránh, còn sửa nằm ở bộ công cụ gốc nên không thuộc vòng này.
  file: `.github/workflows/autonomy-gate.yml`
  severity: high
  Đề xuất: known-limits

- **The CI-loosening rule misses a CI skip list grown by adding a line: ci.yml's E2E_DB_NOT_INPUTS can be widened at tier low**
  Người dùng thấy gì: Một thay đổi lén thu hẹp phần kiểm tra tự động có thể bị coi là việc nhẹ và tự gộp. Khi đó một số kiểm tra có thể bị bỏ qua mà không ai để ý.
  Căn cứ: Hậu quả vừa phải vì chỉ làm kiểm tra yếu đi chứ không làm mất dữ liệu, cần một thay đổi cố ý, và lỗi nằm trong bộ công cụ gốc nên nên ghi lại và báo lên nơi đó.
  file: `tools/autonomy.py`
  severity: medium
  Đề xuất: known-limits

- **AGENTS.md now has the agent turn auto-merge on for ci.yml/deploy.yml PRs, while the standing permission still says a code owner merges workflow changes and the machine never merges them**
  Người dùng thấy gì: Chỉ dẫn cho tác tử vừa cấm gộp thay đổi quy trình vừa bảo bật tự gộp cho mọi thay đổi. Một thay đổi chỉ thêm bước có thể tự gộp mà không chủ mã nào xem.
  Căn cứ: Cùng gốc với việc đưa CI ra khỏi mức cần người duyệt mà chủ kho đã chọn, hậu quả chủ yếu là chỉ dẫn mâu thuẫn và chủ kho có thể chỉnh lại bằng một thay đổi riêng.
  file: `AGENTS.md`
  severity: medium
  Đề xuất: known-limits

- **autonomy_card crashes into 'policy cannot be read' when ci_guard_removals_raise_to is low**
  Người dùng thấy gì: Nếu chủ kho hạ mức bảo vệ CI xuống thấp, bảng tóm tắt chính sách sẽ báo không đọc được thay vì hiện đúng. Hiện tại không ai gặp vì giá trị đang đặt chưa kích hoạt lỗi.
  Căn cứ: Lỗi chỉ nằm im, không ảnh hưởng người dùng hay dữ liệu và chỉ hiện khi đổi một thiết lập hiếm, nên chấp nhận và ghi vết.
  file: `tools/autonomy_card.py`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (a negative assertion standing alone): live-gate's 'auto-merge is off' has no positive control and no pinned red message**
  Người dùng thấy gì: Phép kiểm xác nhận tự gộp đang tắt chưa từng được chứng minh là sẽ báo đỏ khi nó bật. Nếu đọc sai trường dữ liệu, nó vẫn xanh dù tự gộp đã bật.
  Căn cứ: Chỉ làm bằng chứng yếu hơn trong một lượt chấm, không ảnh hưởng người dùng, và kết quả thực của #189 có thể kiểm lại bằng tay.
  file: `_acceptance/upgrade-repo-setup-0-11-1/rang/live-gate.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (a negative assertion standing alone): 'CODEOWNERS is what the policy renders' in tiers.mjs rests only on exit 0 of --check-codeowners, with no red counterpart**
  Người dùng thấy gì: Phép kiểm xác nhận danh sách chủ mã khớp chính sách chưa từng được thử xem có báo đỏ khi hai bên lệch hay không. Nếu nó hỏng âm thầm, một lệch thật có thể lọt.
  Căn cứ: Chỉ làm yếu bằng chứng của bộ nghiệm thu, không chạm người dùng, và danh sách chủ mã hiện đã khớp nên rủi ro thực rất thấp.
  file: `_acceptance/upgrade-repo-setup-0-11-1/rang/tiers.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
