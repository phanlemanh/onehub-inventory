---
slug: luoi-mot-kieu-dong-cong-cu
at: 2026-12-19T14:53:55Z
verdict: findings
p0: 0
p1: 7
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | design | bảng bài cũ sai ở Liên hệ và thiếu một bài kiểm quyền của nút | ở 360 bài báo thừa nút 28 px; phép «không quyền thì không có nút» xanh rỗng | chạy riêng hai bài trên mã mới | đã sửa: thêm bài vào bảng, dạy phép đo đọc vùng chạm tràn, kèm chiều đỏ |
| P1 | evals | E9 đòi 0 dòng đọc «Cột» nên đỏ trên cây đúng | bài khẳng định nút vắng mặt phải đọc tên ấy | quét trên cây xong, 0 dòng thừa | đã sửa: danh sách miễn ghi theo tệp và nguyên văn dòng |
| P1 | evals | E8 trái với khung hiện có và không bắt nút «Cột» tự viết | màn mới tự đặt nút «Cột» qua cửa nút việc mà E8 xanh | chiều đỏ nút tự viết | đã sửa: quét cả tên nút, bỏ hai cửa kiểu cũ, miễn một tệp có tên |
| P1 | contract | toàn màn hình ở Đã gửi và Bảng hàng mất nút việc chính | bấm «Toàn màn hình», «Gửi căn» biến mất | đếm đúng một nút ở từng bảng | đã sửa: AC-6 phủ mọi bảng có việc chính, E6 đo bốn màn |
| P1 | contract | AC-10 trỏ sang tiêu chí BH-5 chưa ký | chủ kho chọn nhớ trong góc nhìn thì bảy bảng không làm được | E10 có số riêng | đã sửa: AC-10 đứng một mình, nhớ trên máy; BH-5 nay đã duyệt đúng cách ấy |
| P1 | ledger | Hỏi-1 thiếu lối làm dòng công cụ trước, kéo cột sau | chủ kho chọn «sau» vì tưởng phải chờ kéo cột | ba lối có giá | đã sửa: lối ấy được nêu cùng lý do không rẻ hơn |
| P1 | design | không gọi tên hồ sơ đã ký bị đổi lời | người ghim lại sau đọc lời cũ thấy trái | quét «Cột» trong mọi hợp đồng | đã sửa: bảng sáu dòng |
| P2 | contract | vài lời sai: khung chờ Nạp tệp, màn trống Liên hệ, đếm nút, sổ màn; E4, E5 đo thiếu | dòng công cụ cao thêm mà E4 xanh | số của main cho tám bảng | đã sửa cả |
