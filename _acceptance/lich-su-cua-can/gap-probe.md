---
slug: lich-su-cua-can
at: 2026-11-29T03:55:48Z
verdict: findings
p0: 3
p1: 2
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Máy tự quyết lịch sử theo lần chào (d-7) trong khi câu giao nói «lịch sử của căn»; lối gộp theo căn không chết | Chủ kho duyệt không biết phạm vi thu lại; căn bán lại chỉ thấy «Tạo lần chào» | Dòng chỉ-người thay d-7 | fixed: dòng S1 supersedes d-7, theo căn (căn cứ câu giao «lịch sử của căn»); AC-7, E7 đổi theo |
| P0 | design | Chữ tự do (Pháp lý, Tài chính) giữ trong sổ không sửa được — lựa chọn dữ liệu cá nhân máy không ghi, trái AC-7, AC-10, chặn 18b | Bài đo đỏ oan hay xanh oan; 18b không xoá được tên trong sổ | Dòng chỉ-người + ca có «[Tên]» trong Pháp lý | fixed: dòng S1 supersedes d-5, chữ tự do không vào sổ (căn cứ câu giao hàng 18b); AC-5, AC-7 viết lại; E10 thêm ca 'phap-ly-co-ten-khong-ra' |
| P0 | design | Đổi phí xếp vào «Đổi giá» bằng nguồn một-lối, lối «Đổi thông tin» không chết | Chủ kho đòi tách sau khi dựng, sửa eventsOf và ma trận | Dòng chỉ-người thay d-6 | fixed: dòng S1 supersedes d-6, «Đổi giá» (căn cứ bảng thuật ngữ: điều kiện phí là thuộc tính của Giá chào) |
| P1 | evals | Ma trận đường ghi chỉ ba dòng cho mười trường; hằng 18 không bằng số trường × 2 | eventsOf bỏ sót một trường mà E5, E3u vẫn xanh | Mỗi trường một dòng, hằng bằng số ô, ca phá bỏ một trường | fixed: 16 đường ghi × 6 kết cục = 96 ô (duong-ghi-96-o); E3u 16 × 2 = 32 kèm danh sách ghim và chiều đỏ «eventsOf-ma-tran: thiếu <trường>» |
| P1 | design | Câu hỏi nhóm khuôn «màn mới ho-so-can» lệch design (không màn mới) và không có trong mục câu hỏi | Chủ kho tạo nhóm khuôn cho màn không có, hoặc câu treo | Dòng máy thay d-18 | fixed: dòng S1 supersedes d-18 (một-lối: mục trong màn inventory, không nhóm khuôn mới) |
