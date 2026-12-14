---
slug: ci-db-chia-phan-tren-may
at: 2026-12-13T08:10:00Z
verdict: findings
p0: 1
p1: 3
p2: 1
---

# Phản biện context sạch — ci-db-chia-phan-tren-may

Đầu vào: design.md · contract.md · evals.yaml · decisions.jsonl · bài học từ hồ sơ trước (claim-scan) · opportunity.md.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | decisions | Dòng d-20261213T080437Z-8 ghi `mot-loi` nhưng lối khác còn sống: bên chấm chạy lượt chia phần một lần ở S4 rồi so với lượt nối đuôi đã lưu. Cùng mẫu [ghi-cuoc-goi#F1] [e2e-main-het-gio#F2]. | Thợ đo trên cây bẩn hay với mức đặt tay, chép báo cáo vào do/ và ghi commit; E7 chỉ so commit nên xanh, Cổng Bằng chứng ký phép so không bên độc lập nào thấy chạy. | Thành câu hỏi lên thẻ; lệnh tự in commit, cờ cây, mức ở dòng đầu; E7, E8 đọc từ đó; lượt phá cây bẩn đỏ có thông điệp ghim. | human-gate1: dòng d-20261213T081039Z-18 thay -8 (qua -15), thành Hỏi-1 (khuyên: thợ đo một lần ở S3). Sửa luôn theo thước đo: AC-4 thêm dòng đầu (commit, cờ cây, mức, thư mục) và `1Z-4 HONG: header`; AC-7 đọc commit và cờ cây từ dòng đầu, thêm `1Z-7 HONG: dirty tree`. |
| P1 | contract | AC-1 đòi «cùng bước với ma trận» mà AC-4 cấm `chuan-bi` trong bể; không có luật quy đổi bước, lượt phá chỉ đổi tên phần. | CI thêm một bước vào BUOC của một phần, lệnh trên máy không theo, E1 vẫn xanh. | Ghi luật quy đổi; lượt phá chỉ đổi BUOC một phần, đỏ `1Z-1 HONG: steps differ`. | fixed: AC-1 và E1 có luật quy đổi (bỏ chuan-bi ở chín phần trình duyệt, giữ nguyên cach-ly-bai-db) và lượt phá `1Z-1 HONG: steps differ`; design.md mục Phần chạy theo. |
| P1 | evals | E7 nhận bất kỳ số bài lệch đã chạy riêng; E8 không có đối chứng âm cho nhánh «đỏ hơn thì hạ xuống 2». | Ở mức 2 vẫn còn bài chỉ đỏ ở lượt chia phần, E7 và E8 vẫn xanh, lệnh làm đỏ bài vốn xanh. | E7 so ở mức mặc định cuối, bài chỉ đỏ ở lượt chia phần là đỏ; lượt phá E8 «not lowered». | fixed: AC-7, E7 so ở mức mặc định cuối, `1Z-7 HONG: chia-phan-only:`; AC-8, E8 thêm `1Z-8 HONG: not lowered`. Mức 2 vẫn còn bài như vậy thì lượt chấm đỏ và chủ kho quyết ở Cổng Bằng chứng (design.md, Lượt đo). |
| P1 | contract | Đường đo «nhanh hơn 71 phút» trỏ AC-8 mà AC-8 chỉ ghi số phút, không so. | Lượt chia phần mất 78 phút, E8 vẫn xanh. | E8 so phút chia phần nhỏ hơn nối đuôi; lượt phá «slower». | fixed: AC-8, E8 đòi lượt chia phần ít phút hơn lượt nối đuôi cùng commit, `1Z-8 HONG: slower`; Đường đo nói rõ so lớn nhỏ. |
| P2 | contract | Coverage bỏ «thiếu docker» mà không dòng bỏ; không AC nói lệnh làm gì khi Postgres 2 không dựng được hay không sẵn sàng. | Trên máy chấm phụ thiếu docker hay kéo ảnh lỗi, lệnh chờ mãi, lượt đo treo, trễ hạn 21/12. | Hai ca trong AC-3: docker thoát khác 0, container không sẵn sàng; HỎNG, bể và dem vẫn chạy, thoát 1 trong thời gian ghim. | fixed: AC-3 và E3 thêm hai ca (`CHIA_PHAN_PG2_CHO`, mặc định 60 giây; thử với 2 giây, thoát dưới 30 giây); Coverage trục Kết cục thêm hai giá trị. |
