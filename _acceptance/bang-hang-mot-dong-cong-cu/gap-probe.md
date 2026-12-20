---
slug: bang-hang-mot-dong-cong-cu
at: 2026-12-19T00:20:00Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals | E8 không đỏ được với điều AC-8 hứa: sai số ±2 px lớn hơn đường kẻ 1 px, số của main ghi cứng, không ca dương | đường kẻ ngoài hộp đẩy dòng đầu 1 px mà E8 vẫn xanh | ca dương bề dày ≥ 1 px; đo trước/sau trong cùng lần chạy bằng style tắt đường kẻ, chênh 0 px | fixed: E8 viết lại — ca dương, đo hai lần trong một lần chạy, bỏ số ghi cứng, chiều đỏ 'first row moved by 1 px' |
| P1 | contract | sáu hồ sơ đã ký đổi lời mà chỉ hai có bài canh; không có bài quét họ | bài cũ còn đọc dải trạng thái đỏ ở CI sát mốc, hay ngưỡng chiều cao bị nới | quét họ đòi 0 tệp; đếm expect trước/sau không giảm | fixed: thêm AC-10 và E12 (quét họ, đếm expect, cấm nới ngưỡng chiều cao) |
| P1 | contract | AC-1/E1 chỉ đo ca ngắn nhất của dòng công cụ | lọc «Đang giao dịch» + nút lưu + ngăn hồ sơ mở làm dòng xuống hai dòng mà E1 xanh | ca rộng nhất ở 1024/1440 có và không ngăn hồ sơ, đo bằng getBoundingClientRect | fixed: AC-1, E1 và trục Coverage «Khổ» thêm ca rộng nhất |
| P1 | design | dòng sổ cách đếm số căn ghi «mục tiêu» mà câu trích không quyết; chữ mới không có dòng sổ | chủ kho ký mà không thấy nghĩa con số; chữ mới không ai chọn | chuyển thành câu chờ người; nạp luật chữ; gói chữ vào Hỏi-1 | fixed: cách đếm thành Hỏi-2, gói chữ vào Hỏi-1, dòng nạp language.md + labels.yaml; bỏ tên «Cách xem bảng» khỏi E1 |
| P2 | evals | E10 so «giống bản thử» mà không có ảnh bản thử cùng khung | người chấm phán theo trí nhớ | chụp bản thử cùng khung vào evidence/ban-thu/ | deferred: S3 chụp bản thử (nhánh claude/ban-thu-bo-cuc-bang-hang) ở cùng khung rồi đổi steps của E10 |

Ghi chú ngoài năm mục: AC-7 thêm nhãn (cross-layer) — fixed; ca mọi số bằng 0 vẫn chọn được — fixed vào AC-2.
