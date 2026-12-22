---
slug: nap-tep-chon-tep-ro
at: 2026-12-21T04:26:00Z
verdict: findings
p0: 1
p1: 2
p2: 2
---

# Phản biện context sạch — nap-tep-chon-tep-ro

Người phản biện đọc đúng sáu tệp: design doc, contract, evals, sổ quyết định, bài học hồ sơ trước (claim-scan), ô cơ hội.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Câu trích của dòng sổ về câu giải thích ô lỗi nói về màn xem trước, không quyết điều lần Áp ghi; E6 không có hợp đồng NT-A trong inputs | Đầu chủ hiểu sai giá đang có bị xoá hay giữ; mọi bài vẫn xanh | Trích đúng vế Áp của NT-A, sửa câu; thêm hợp đồng NT-A vào inputs của E6 | fixed: dòng sổ mới thay dòng 4 trích vế Áp của AC-7 NT-A; đối chiếu mã (lần nạp chỉ tạo hàng mới, căn có tin mở không bị ghi đè); câu chung, AC-7 và design doc sửa theo; E6 thêm hợp đồng NT-A vào inputs |
| P1 | contract | AC-6, AC-1 và E3, E2, E4 chỉ viết cho lối khuyên của Hỏi-3, Hỏi-2 | Chủ kho chọn lối B thì nửa phép đo chết hoặc dãy tự viết lại AC sau khi ký | Ghi nhánh còn lại vào Notes [ten-du-an-can-cho-ra-mat#F1] | fixed: Notes của contract ghi AC-6 và AC-1 theo lối B của từng câu |
| P1 | contract | Dời CF1 theo lời giám sát là cắt ngưỡng SỐNG của ô cơ hội | Hàng đóng mà lời phàn nàn «không thấy nút» chưa sửa | Dời chỉ khi chủ kho nói tại cổng và sửa ngưỡng cùng lúc | fixed: Notes ghi điều kiện dời; Hỏi-1 vẫn là câu của chủ kho trên thẻ |
| P2 | evals | Tên mượn chỉ đo bằng chính hàm borrowHeaders | Bước 1 nói tên mượn mà bước 2 hiện «Cột N» | Ca màn so ghi chú với nhãn cột bước 2, cả gộp và chưa gộp | fixed: E2 thêm ca (11) với chiều đỏ ghim thông điệp |
| P2 | evals | E5 không phủ bài trình duyệt cũ của Nạp tệp | Bài trình duyệt cũ đỏ lúc gộp, ngoài vòng chấm | Đọc bài trình duyệt cũ từ CI trên PR | fixed: E5 thêm bài trình duyệt cũ đọc từ lượt CI của PR, paths mở rộng |
