---
slug: lien-he-tren-luoi
at: 2026-12-07T03:20:00Z
verdict: findings
p0: 2
p1: 3
p2: 0
claims_input: ok
---

# Gap-probe: lien-he-tren-luoi

Phản biện context sạch, đọc bốn tệp (thiết kế, hợp đồng, evals, sổ) cùng ảnh của design-pass. Một lượt, không chạy lại
sau khi sửa.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Lối R1 của Hỏi-2 cho người tạo thấy số đủ của liên hệ mình tạo, không có chốt khi liên hệ ấy về sau thành chủ nhà của một căn. | Đầu khách tạo [Tên] Khách 01 là người mua; hồ sơ căn ghi người ấy là chủ nhà; Đầu khách bấm «Hiện số» ở màn Liên hệ và đọc số chủ, trái lời chủ kho ở Cổng Phạm vi 1t. | Thêm chốt vào R1; AC-2 và E2 có người K (Đầu khách, liên hệ đã thành chủ nhà) bị từ chối. | human-gate1: Hỏi-2 viết lại, R1 có chốt «liên hệ thành chủ nhà căn người tạo không được xem số chủ thì người tạo thôi thấy, thôi sửa số và tên»; dòng sổ d-20 thay d-10. AC-2 và E2 thêm người K. |
| P0 | ledger | d-17 ghi «Sửa hiện số trước» là việc máy tự quyết, mà lối «sửa không gửi số» vẫn còn sống và đổi ai thấy số. | Máy tự chọn ai thấy số đủ khi sửa, việc của chủ kho. | Gom vào câu chỉ người biết. | fixed: d-19 rồi d-21 rút d-17 về Hỏi-2; R2 nêu rõ «Sửa không mở ô số». PATCH không mang `phones` thì số giữ nguyên (AC-4, E4). |
| P1 | evals | E3 và E5 còn đòi chữ «Hoàn tác» sau khi thêm và xoá, mà luật chung là xoá qua hộp xác nhận, không hoàn tác. | E3, E5 đỏ oan khi bản dựng làm đúng luật. | Sửa chuỗi đợi trong E3, E5. | fixed: E3 đợi «Đã thêm [Tên] Khách 01.», E5 đợi hộp xác nhận rồi «Đã xoá …»; AC-3, AC-5 bỏ «Hoàn tác» (d-16). |
| P1 | design | 409 khi hai người sửa cùng liên hệ không nói ai vừa sửa. | Người sửa sau thấy «có người vừa sửa» mà không biết hỏi ai. | 409 mang tên người sửa cuối; E4 đo cả hai phiên thật. | fixed: bảng API thêm tên người sửa vào 409; E4 chép ca 409 từ bài HTTP và thêm một lượt hai phiên trên cơ sở dữ liệu thử. |
| P1 | design | GET không nói dòng nào được «Hiện số»; người R (được xem số chủ, không tạo liên hệ) không có ca. | Màn hiện «Hiện số» cho người không được xem, hoặc giấu với người được xem. | GET trả `canReveal`, `canEdit`; AC-2 thêm người R. | fixed: thiết kế thêm hai cờ; AC-2 và E2 có người R thấy số chủ, không sửa được. |
