---
slug: ledger-checks-0412
at: 2026-12-04T00:17:00Z
verdict: findings
p0: 2
p1: 1
p2: 2
---

# Phản biện context sạch — ledger-checks-0412

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design + evals | form-field-layout trỏ bài trình duyệt, dòng d-4 nói bài trình duyệt chỉ được «claimed»; AC-4 chỉ cấm «recorded»/«not held», không ghim trạng thái dương | Dòng hiện «claimed», không phép đo nào đỏ, Cổng 1 duyệt «tám dòng được giữ» | Ghim trạng thái dương của tám dòng ở AC-4 và E7 | fixed: tiền đề sai đã sửa — bản kiểm 0.112.0 đếm mọi bài test: lẫn e2e: là «claimed» (lệnh đọc --json ngày 04/12: chỉ luật lint nó chạy lại mới «held»), nên bài đơn vị cho form-field-layout không đổi trạng thái; d-4 được thay bằng dòng mang lý do đúng; AC-4 và E7 nay ghim cả tám dòng «claimed» bằng đúng bài ô check nêu |
| P0 | decisions.jsonl | d-3 ghi «một lối» trong khi lối mở khoá ghim vẫn sống và là việc của chủ kho | Cổng Phạm vi đọc d-3 như việc đã xong, chủ kho không được hỏi | Dòng S1 mới thay d-3, nguồn chỉ-người, lên thẻ | human-gate1: dòng mới thay d-3 là câu hỏi chỉ-người (loại chon-cach-lam, khuyên giữ ghim và thêm bài đơn vị); trợ lý quyết định giữ nó cho người vì hợp đồng khai bề mặt tests ngoài danh sách backend của kit — lên thẻ thành Hỏi-1 |
| P1 | evals | E4 không phá autocomplete hay inputmode; thông điệp ghim của dan-paste chỉ là tiền tố; E3 chỉ đếm số ca xanh | Bài có thể không kiểm hai thuộc tính hoặc đỏ vì lỗi khác mà E4 vẫn xanh | Thêm ca phá cho từng thuộc tính, ghim thông điệp đủ, E3 in từng ca | fixed: thêm dan-autocomplete và dan-inputmode, dan-paste ghim «dan-ma: «123 456» pasted into the code field», E3 in tên từng ca và đòi đúng 3 ca |
| P2 | contract | Coverage không kê bên đọc khác của bảy tệp bài có sẵn (bảng băm, phép đo tìm câu chú thích cũ) | Đổi chú thích làm hồ sơ đã ký đỏ khi chạy lại | Tìm băm và câu «ledger row» của bảy tệp | fixed: đã tìm băm sha256 của bảy tệp trong tests, tools và _acceptance — không bên nào ghim; câu «ledger row <id>» chỉ có trong chú thích của các tệp bài, không phép đo nào đọc nó; Coverage ghi lại kết quả |
| P2 | evals | E10 không có phép phá cho ô source | Lỡ đổi source mà E9 vẫn xanh | Thêm ca nguyen-source | fixed: thêm nguyen-source, ghim «paste-login-code: source changed» |
