# Review findings: upgrade-repo-setup-0-11-0 (round 1)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Rule 8, CI and agent privileges: the new autonomy-change skill tells the agent to edit governance/, which AGENTS.md forbids**
  Người dùng thấy gì: Một hướng dẫn mới cho trợ lý bảo nó tự sửa luật phân quyền của kho, trong khi luật của chủ kho cấm việc đó. Trợ lý có thể bị kéo vào việc đáng lẽ chỉ chủ kho được làm.
  Căn cứ: Hậu quả có thể nặng vì chạm vào luật quyền hạn, nhưng hướng dẫn này chưa được dùng và chủ kho vẫn gộp mọi thay đổi ở thư mục đó; gỡ hoặc sửa sau rẻ.
  file: `.claude/skills/autonomy-change/SKILL.md`
  severity: high
  Đề xuất: new-contract

- **Rule 8, CI and agent privileges: outside.py apply generates keys itself, against the AGENTS.md rule never to create a key**
  Người dùng thấy gì: Công cụ việc ngoài kho có lệnh tự tạo khoá bí mật, trái với luật là chỉ chủ kho được tạo khoá. Hiện công cụ chưa có danh mục lệnh nên chưa chạy được.
  Căn cứ: Chưa gây hại vì công cụ chưa được kích hoạt; chỉ cần ghi lại để khi chủ kho thêm danh mục lệnh thì biết điều này, sửa lúc đó rẻ.
  file: `tools/outside.py`
  severity: low
  Đề xuất: known-limits

- **Rule 8: github_setup.py drops code owner review on high paths when owners.high names one account**
  Người dùng thấy gì: Lần chủ kho áp dụng cài đặt GitHub kế tiếp sẽ không còn đòi người có quyền duyệt các thay đổi nhạy cảm. Thực tế hiện nay kho cũng đã không đòi.
  Căn cứ: Không đổi gì so với hiện tại và chỉ xảy ra khi chủ kho tự chạy lệnh áp dụng; đã được ghi trong hồ sơ nên chỉ cần nhắc lại.
  file: `tools/github_setup.py`
  severity: low
  Đề xuất: known-limits

- **wiki_lint now silently accepts a broken or malformed ontology/relations.yaml, because the checker it relies on is never called**
  Người dùng thấy gì: Nếu tệp quan hệ của mô hình nghiệp vụ bị hỏng, bộ kiểm tra wiki không còn báo lỗi nên kiểm tra tổng vẫn xanh. Lỗi sẽ lọt qua mà không ai thấy.
  Căn cứ: Chỉ lộ ra khi có người làm hỏng tệp ấy và lỗi không mất dữ liệu; tải lại hoặc sửa tệp là xong, nhưng nên sửa sớm vì rẻ.
  file: `tools/wiki_lint.py`
  severity: high
  Đề xuất: known-limits

- **The new autonomy-change skill tells agents to edit governance/, which the kept AGENTS.md forbids and the kept settings.json denies**
  Người dùng thấy gì: Hướng dẫn mới bảo trợ lý sửa luật phân quyền, nhưng cài đặt của kho chặn việc đó nên hoặc nó hỏng hoặc trợ lý tìm đường vòng. Người dùng nhờ đổi người quyết định sẽ gặp hành vi khó đoán.
  Căn cứ: Gây nhầm lẫn và có nguy cơ đi vòng luật, nhưng không mất dữ liệu và gỡ hay viết lại hướng dẫn này sau rất rẻ.
  file: `.claude/skills/autonomy-change/SKILL.md`
  severity: medium
  Đề xuất: new-contract

- **Any ImportError while loading ledgers_glossary silently removes the glossary check and the glossary draw**
  Người dùng thấy gì: Nếu tệp xử lý thuật ngữ bị lỗi khi nạp, kiểm tra và vẽ lại sổ thuật ngữ bị bỏ qua mà vẫn báo xanh. Thuật ngữ sai có thể lọt mà không ai biết.
  Căn cứ: Chỉ xảy ra khi chính tệp đó bị hỏng, ít khả năng, và lỗi không mất dữ liệu; đây là mã nguyên bản của bộ công cụ nên tự sửa tốn kém hơn hậu quả.
  file: `tools/ledgers.py`
  severity: low
  Đề xuất: wont-fix

- **Shape 5 (claims to sweep a whole class but checks only a few cases): the kept probe says nothing calls ontology_checks, but its pattern misses the forms this repo really uses**
  Người dùng thấy gì: Phép đo khẳng định không có gì gọi bộ kiểm mô hình mới, nhưng chỉ dò vài cách gọi nên có thể bỏ sót. Chưa thấy chỗ nào gọi thật.
  Căn cứ: Chỉ làm kết luận kém chắc chứ không gây lỗi cho người dùng; sửa phép đo sau rẻ.
  file: `_acceptance/upgrade-repo-setup-0-11-0/rang/kept.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 6 (measures the local checkout instead of the tree under test): several probes compare against working-tree files but report the result as HEAD's**
  Người dùng thấy gì: Vài phép đo đọc tệp đang để trên máy chứ không phải bản đã commit, nên nếu có sửa chưa commit thì kết quả có thể sai. Hiện cây sạch nên không ảnh hưởng.
  Căn cứ: Chỉ sai khi người chấm để lại sửa dở trên máy, không ảnh hưởng người dùng; chạy lại trên bản sạch là tự gỡ được.
  file: `_acceptance/upgrade-repo-setup-0-11-0/rang/apply-again.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture shaped for the reader, not taken from the real producer): change-set's --files fixture writes 'M\t' for every file, and the measure turns off the new-entries-only rule for wiki/log in that mode**
  Người dùng thấy gì: Bài thử giả lập thay đổi không kiểm được việc sửa một mục nhật ký wiki có sẵn, nên kiểu sai đó sẽ không bị bắt ở chế độ thử. Thay đổi thật vẫn được đo bằng git thật.
  Căn cứ: Chỉ là một khoảng trống trong bài thử, không tác động người dùng; bổ sung bài thử sau rẻ.
  file: `_acceptance/upgrade-repo-setup-0-11-0/rang/change-set.mjs`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
