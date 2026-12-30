---
slug: ci-e2e-db-muoi-lam-phan
at: 2026-12-30T04:46:00Z
verdict: findings
p0: 1
p1: 5
p2: 3
---

## Findings

Một tác tử mới đọc hợp đồng, thiết kế, phép đo và sổ, đối chiếu với mã. Phát hiện 1 và 3 đã được kiểm lại với mã.

| Sev | Artifact | Thiếu gì | Kịch bản fail | Xử lý |
| --- | --- | --- | --- | --- |
| P0 | contract AC-8, evals E8 | Có phần đỏ thì CI bỏ qua bước đếm | Lượt nghiệm thu đỏ sẵn ở main, không ai đếm mà E8 xanh | fixed: E8 tự chạy bước đếm trên báo cáo thật; thêm giới hạn |
| P1 | evals E8 | Khoá so bài không gồm khổ, không xét bài bị bỏ qua | Bài mất hay bị bỏ qua nhầm ở 1440 vẫn xanh | fixed: khoá project + tệp + tên; so bài bỏ qua với main |
| P1 | contract AC-4 | Mất cả bốn báo cáo bai-db thì bước đếm xanh | Đường ghi báo cáo sai, không bài nào được đếm | fixed: AC-4 và E4 đòi đủ bốn khi bài trình duyệt về theo phần |
| P1 | contract AC-8 | Danh sách bài đỏ sẵn do người làm hàng tự viết | Bài mới đỏ được thêm vào danh sách | fixed: đọc từ một lượt main đã lưu, có mã lượt |
| P1 | contract | Bảng lời đã ký thiếu AC-1, AC-2, AC-4, AC-7 và phép đo đi kèm | Chủ kho duyệt mà không biết chúng đổi | fixed: hai bảng |
| P1 | evals E9 | Không canh việc bớt ca hay expect ở năm tệp bài canh | Một ca phá cũ bị xoá, mọi thứ vẫn xanh | fixed: AC-9, E9 |
| P2 | contract, design | Cảnh báo 65 phút không còn hợp trần 150 | Cả bốn phần đều cảnh báo | fixed: mốc 120, nêu trong bảng lời đã ký |
| P2 | contract, sổ | Hai câu dễ hiểu lầm về số lần cắt và số phút | Chủ kho hiểu sai mức độ | fixed: viết lại |
| P2 | design | Bản vá tính trên PR 472 mà nhánh chưa có | Phép so đỏ oan | fixed: chỉ áp sau khi PR 472 vào main |
