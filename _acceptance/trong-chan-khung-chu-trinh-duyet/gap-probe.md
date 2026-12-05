---
slug: trong-chan-khung-chu-trinh-duyet
at: 2026-12-04T23:20:00Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

# Phản biện context sạch — VP13

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Sổ ghi máy quyết vùng trống không có nút, trong khi sổ thiết kế để người xét câu trống và một nút thêm trong vùng cũng «làm đầy danh sách ngay ở đó» | Cổng Phạm vi duyệt câu trống mà chủ kho chưa từng thấy lối có nút trong vùng; lật sau khi viết mã | Dòng sổ chi-nguoi với hai lối và ảnh cạnh nhau | human-gate1: dòng d-20261204T233040Z-16 (rồi -17) thay d-3 thành Hỏi-4, ảnh `figures/hoi-4-vung-trong.png`, khuyên lối A |
| P0 | design | Dòng sổ về vùng chạm 44 px ghi nguồn một-lối, trong khi lựa chọn được quyết bởi luật đã ký ở VP12 | Căn cứ máy trỏ sai nguồn; thẻ trình như lựa chọn máy tự quyết | Dòng sổ muc-tieu trích nguyên văn luật VP12 | fixed: dòng d-20261204T233040Z-15 thay d-6, trích `tests/e2e/nut-cho-luat.ts` AC-5; AC-7 nói rõ phép đo vùng chạm của VP12 |
| P1 | design | Câu trống của năm phần chưa viết nguyên văn, AC-1 chỉ tả ý | Mã viết câu khác ý chủ kho duyệt; E1 xanh trên câu bất kỳ có tên nút | E1 so nguyên văn mười ô bảng | fixed: bảng «Câu trống của năm phần» trong design.md; AC-1 và E1 so nguyên văn, có chiều đỏ đổi một chữ |
| P1 | evals | E5 chỉ đo câu lỗi ở bài đơn vị, không đo trên màn thật rằng trình duyệt không chen bong bóng kiểm tra | Thêm `required` vào ô Email thì bong bóng trình duyệt thay câu «Chưa gõ email»; bài đơn vị vẫn xanh | E5 phần e2e ở 1024 và 360, validationMessage rỗng | fixed: AC-5 và E5 thêm bước trên màn thật và chiều đỏ «browser validation bubble replaces Chưa gõ email» |
| P1 | design | Câu trống của Căn chờ khớp và Mẫu nhập mời mọi vai vào Nạp tệp, trong khi Quản trị sàn không nạp được tệp | Quản trị sàn đọc «vào Nạp tệp» rồi không thấy màn ấy | E1 kiểm không câu nào chứa «Nạp tệp», hai vai | fixed: câu chỉ nói mục sinh ra khi nhập bảng hàng; câu gọi tên nút chỉ cho vai có `addCompanyLayer`; E1 chạy hai vai |
