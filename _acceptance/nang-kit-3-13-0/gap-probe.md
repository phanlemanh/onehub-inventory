---
slug: nang-kit-3-13-0
at: 2027-01-01T15:27:46Z
verdict: findings
p0: 0
p1: 5
p2: 5
---

# Gap-probe — nang-kit-3-13-0

Một tác tử đọc tươi soi bản thiết kế, `contract.md`, `evals.yaml` và `decisions.jsonl`. Chín mục đã sửa trong hồ sơ, một mục giữ nguyên có lý do.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | contract AC-5, AC-6 | Cổng trước-gộp không được chạy trên danh sách vượt mức. | Cổng cũng đọc danh sách qua chỗ chứa 1 MiB thì CI của mọi PR dừng, mà chủ kho tưởng lỗi đã hết. | Chạy cổng bản mới trên danh sách dài. | fixed: E6 chạy cổng với mọi hồ sơ trên hai danh sách; lúc soạn 281 dòng như nhau. |
| P1 | design Hỏi-1, evals | Giá của lối áp muộn ghi thiếu. | Chủ kho chọn áp sau khi chấm thì ba phép đo về CI không đạt. | Ghi đủ giá ở câu hỏi. | fixed: Hỏi-1 và đầu evals.yaml. |
| P1 | contract Known limit (3) | Danh sách có thể vượt mức ngay trong vòng này, khi máy còn chạy bản cũ. | Bước kiểm trước thẻ của chính vòng này dừng mà không có lối xử. | Ghi sẵn lối xử. | fixed: Notes ghi chạy đúng bước ấy từ bản kéo v3.13.0. |
| P1 | evals E7 | Sau chữ ký, phép đo vẫn đòi có dòng chặn. | Ghim lại sau khi ký thì đỏ dù nhánh lành. | Phép đo tự đọc chữ ký. | fixed: gate-branch đọc human_signoff; thêm ca after-signature. |
| P1 | contract Notes | Ba trong bốn bước sau gộp không có cách kiểm. | Bộ phát lịch chỉ được nối lại thì lõi cũ vẫn chạy mà không ai thấy. | Mỗi bước một dấu kiểm. | fixed: Notes ghi cách kiểm cho cả bốn bước. |
| P2 | evals E5 | `paths` không phủ chỗ bản chép có thể nằm. | Nhánh chính mang vào một bản chép mà bằng chứng vẫn đứng. | Mở paths. | fixed: thêm lib, scripts, skills ở gốc kho. |
| P2 | contract Coverage | Bảng nói AC-6 phủ 14 tệp lệnh, thật ra chỉ một. | Lệnh khác hỏng trên danh sách dài mà người duyệt tưởng đã đo. | Sửa bảng, khai giới hạn. | fixed: hàng Coverage và Known limit (5). |
| P2 | contract AC-8 | Chưa tách «đỏ» với «chưa đo được». | Người chấm bác AC-8 vì hai ca thoát 2. | Ghi rõ hai loại. | fixed: AC-8. |
| P2 | contract, design Hỏi-1 | Lệnh áp bản vá không bị buộc chờ thẻ. | Áp khi chưa có thẻ thì việc gate kéo thẻ không tồn tại. | Ghi điều kiện. | fixed: thẻ có từ 22:36, trước khi trình cổng; Context ghi rõ thứ tự. |
| P2 | design, câu hỏi cho chủ kho | Hai lần cắt phạm vi không nằm trong mục câu hỏi. | Chủ kho ký mà không thấy giá của hai lần cắt. | Trình ở cổng. | không đổi: thẻ in cả hai kèm lối khác và cách phủ quyết, ở khối «Đã đi theo khuyến nghị». |
