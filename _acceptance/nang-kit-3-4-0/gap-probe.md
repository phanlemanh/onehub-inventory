---
slug: nang-kit-3-4-0
at: 2026-12-02T04:40:00Z
verdict: findings
p0: 1
p1: 2
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Ba dòng sổ máy quyết (ghim theo thẻ, chép năm tệp đạt bằng đổi KIT_TAG, AC-7 trên cây cố định) ghi căn cứ mục-tiêu trích sổ của nang-kit-3-3-0, chỉ quyết cho vòng ấy [upgrade-design-assembly-0-109-0#F1] | Cổng Phạm vi duyệt ba lựa chọn như thể chủ kho đã chốt cho vòng 3.4.0; riêng lời dặn chép năm tệp đổi so với 3.3.0 vì thêm so-khoa.cjs | Mỗi dòng thay bằng dòng mới có căn cứ của chính vòng hoặc lối chết thật | fixed: ba dòng S1 mới mang supersedes, căn cứ một-lối — ghi chú phát hành 3.4.0 tính mốc theo thẻ; bản chép trong kho không bên nào chạy vì việc gate chạy bản kéo; Hỏi-4 nhận một danh sách cố định nên chỉ cây cố định giữ được nó |
| P1 | evals | CARD_FRAMES rút từ chính đầu ra so thẻ, E7 chỉ đo thẻ đổi đúng danh sách đã chép, không đo quan hệ có khung thì đổi | Kit thêm dòng khung nhầm hồ sơ hay bỏ sót, E7 vẫn xanh | E7 tự tính tập hồ sơ có khung từ cây, không đọc thẻ, so với CARD_FRAMES; thêm bài đỏ | fixed: framedRecords của signed-cards.mjs tính lại từ cây theo luật khung của kit (khối bằng chứng cuối, exit_code 0, screenshot, ảnh <id>-… dưới evidence/) — ra đúng 35 hồ sơ; E7 thêm bài đỏ (e); AC-7 thêm vế |
| P1 | contract | Dòng Coverage DP9 nói gói đợt kế không có dãy G, nhưng gói đợt kế chưa có | Cổng Phạm vi duyệt bỏ DP9 trên một số đo không có | Sửa dòng Coverage cho đúng hiện trạng hoặc thêm phép đo | fixed: dòng Coverage nói gói đợt kế chưa có, tránh mã G nằm ở việc sau gộp của design doc |
| P2 | evals | E12 không có bài đỏ canh số cờ vàng | Lệnh kiểm bỏ hay lặp cờ vàng mà E12 vẫn xanh | Thêm bài đỏ trên đầu ra thật | fixed: keys-kiem đòi đúng ba cờ vàng tổng; E12 thêm bài (d) bỏ cờ, lặp cờ, cờ cho khoá khác; E10 lên 40 bài |
