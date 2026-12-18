---
slug: ghi-cuoc-goi-hien-ngay
at: 2026-12-18T01:36:59Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ d-…-4 ghi «một lối», nhưng ràng buộc nêu chỉ loại được lối tải lại toàn trang. Nó không loại lối làm mới dữ liệu trang mà không tải lại, cũng không loại lối sửa ở chỗ dựng dữ liệu trang hay ở luồng «Thêm căn». E3 đã kê hai tệp nằm ngoài vùng. | AC-3 đỏ vì căn mới không có trong dữ liệu trang. Dãy tự nới vùng sau Cổng Phạm vi, hoặc vá tạm ở chân hồ sơ rồi trượt nghiệm thu. | Tách d-…-4: ca căn có sẵn giữ một lối; ca căn vừa tạo kê đủ ba lối kèm vùng tệp của từng lối. | fixed: dòng d-20261218T013837Z-10 thay d-…-4. Chỗ sửa chỉ chọn sau khi bài kiểm đỏ chỉ ra gốc. Gốc ngoài hai tệp vùng thì xin giám sát nới vùng trước khi sửa, không vá tạm ở chân hồ sơ. Ghi cả ở Notes của hợp đồng. |
| P0 | design | Dòng sổ d-…-3 ghi «mục tiêu», nhưng câu trích chỉ quyết việc viết bài kiểm trước. Nó không quyết việc đóng #325 khi cả hai ca xanh trên dữ liệu mẫu. | Cả hai ca xanh trên dữ liệu mẫu «[Tên]», trong khi lỗi 15/12 đến từ một điều kiện dữ liệu mẫu không có. #325 đóng mà không sửa gì, và sàn ra mắt 21/12 vẫn gặp lỗi. | Tách d-…-3; câu đóng #325 thành câu hỏi, hoặc giữ #325 mở tới khi tái hiện được trên bản dùng thử. | fixed: dòng d-20261218T013837Z-9 thay d-…-3. #325 chỉ đóng sau phiên nghiệm thu trên bản dùng thử (hồ sơ có ô cơ hội), không đóng khi chỉ xanh trên dữ liệu mẫu. Hợp đồng sửa ở Context và Out of scope. |
| P1 | contract | Ngưỡng SỐNG đòi cùng bài kiểm cho căn vừa tạo, gồm cả lần ghi bằng phiên bản vừa lưu. Nhưng AC-2 và E2 chỉ đo căn có sẵn. | Với căn mới, nút hiện nhưng lần ghi mang phiên bản rỗng hoặc cũ và gặp xung đột. Lượt chấm vẫn xanh. | AC-2 cho cả hai ca: phien-ban-8-o. | fixed: AC-2 nói rõ cả hai ca; E2 đo tám ô phien-ban-8-o (hai ca × bốn khổ). |
| P1 | evals | Chiều đỏ của E4 chỉ đòi chuỗi thông điệp có mặt, không đếm từng ô. Phần nhãn «Đang bán» của căn vừa tạo không có cặp phá nào. | Cặp 1 chỉ làm đỏ ca căn có sẵn, thông điệp in một lần, E4 vẫn xanh. Phép đo nhãn không ai thấy đỏ. | E4 đếm số ô đỏ bằng số ô của ma trận; thêm một cặp phá nguồn nhãn của căn vừa tạo. | fixed: mỗi cặp in kết quả từng ô, và E4 đòi số ô đỏ đúng bằng số ô cặp nhắm. Cặp 3 phá nguồn nhãn của căn vừa tạo, thông điệp ghim riêng; chỗ phá chọn ở S3 khi đọc mã. |
| P1 | evals | Dòng «ListAgent không giữ căn: không có nút» của Vai × Màn không có eval đo, trong khi bản sửa cho AC-3 chạm điều kiện người giữ. | Bản sửa nới điều kiện người giữ, và người không giữ căn thấy nút gọi. Lỗi quyền đi qua mà không lượt chấm nào đỏ. | Thêm một ô e2e-db cho mỗi ca, có đối chứng dương và cặp phá bỏ điều kiện người giữ. | fixed: AC-1 thêm vế người không giữ căn không thấy nút. Thêm ma trận khong-giu-4-o (hai ca × 360, 1440), người giữ cùng lượt làm đối chứng dương. Cặp 4 bỏ điều kiện người giữ, thông điệp ghim riêng. Coverage thêm trục 3. |
