---
slug: nang-kit-3-12-0
at: 2026-12-31T09:12:49Z
verdict: findings
p0: 1
p1: 4
p2: 0
---

# Gap-probe — nang-kit-3-12-0

Một tác tử đọc tươi soi `contract.md`, `evals.yaml`, `decisions.jsonl` và bản thiết kế ở trạng thái nháp đầu. Cả năm mục đã xử lý
trong hồ sơ trước Cổng Phạm vi; không mục nào còn mở.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | decisions.jsonl (dòng 4, 7) | Một lần duyệt cho cả v3.12.0 lẫn v3.11.0 mà không nói v3.11.0 có thể đánh rơi lỗi đã tìm ra. | Quá 19:00 máy đổi sang v3.11.0; chủ kho đã duyệt bật khoá mới mà không biết rủi ro ấy. | Hỏi chủ kho, hoặc tách theo đích. | fixed: hợp đồng chỉ còn v3.12.0; lỡ hạn thì soạn lại và trình lại (dòng 15). |
| P1 | contract AC-8, evals E8 | Đòi hai kit cùng mốc so trong khi bản mới đổi cách chọn mốc. | Bản clone có nhánh main cục bộ chậm thì E8 đỏ trên kit đúng; hai nhánh trùng thì thay đổi không được đo. | Hai bản clone: main bằng và main chậm một commit. | fixed: AC-8 và E8 đo cả hai trường hợp, có chiều đỏ. |
| P1 | decisions.jsonl (dòng 6, 7) | Lối khác của hai câu hỏi không nói phải sửa tiêu chí nào. | Chủ kho chọn tắt khoá thì E6 đỏ; chọn áp bản vá muộn thì E3, E9 đỏ ở lượt chấm. | Ghi vào giá của từng lối. | fixed: dòng 17, 18 và bản thiết kế nêu tiêu chí phải sửa. |
| P1 | contract Known limit (2) | Nói «chỉ chạy từ lượt hai» trong khi đối chứng, bộ đọc paths và mẫu báo cáo chạy từ lượt đầu. | Phần ấy hỏng thì lộ ngay lượt đầu của đợt mới, người duyệt tưởng chưa chạy tới. | Tách phần chạy từ lượt đầu. | fixed: Known limit (2) tách hai phần và nói lượt chấm của hồ sơ này chạy bằng kit cũ trên máy; dòng 19 đưa chủ kho quyết. |
| P1 | evals E11 | Bài đếm theo thông điệp, mà hai ca của E3 chung một thông điệp; ca «lượt CI chưa xong» không có bài. | Bộ bài đủ vẫn đỏ, hoặc một ca ghim mà không ai chạy. | Đếm theo cặp phép đo và tên ca. | fixed: đếm theo cặp, E3 có thông điệp riêng, E10 thêm một bài, tổng 50. |

Ngoài bảng: AC-7 ghi rõ trạng thái hồ sơ lúc dựng thẻ, và Notes ghi thứ tự «áp bản vá, mở PR, CI xong, rồi chấm».
