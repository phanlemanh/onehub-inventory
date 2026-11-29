---
slug: anh-va-san-sang-ban
at: 2026-11-29T05:10:00Z
verdict: findings
p0: 2
p1: 3
p2: 0
claims_input: ok
---

# Phản biện context sạch — anh-va-san-sang-ban

Một tác tử tươi đọc design doc, contract, evals, sổ quyết định, bài học hồ sơ trước và ô cơ hội; không đọc mã.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design + sổ | Dòng sổ bốn điều kiện Sẵn sàng bán ghi máy quyết nhưng câu trích chỉ quyết hai điều; các số 2048 px, 30 ảnh, 60 giây không có dòng sổ [upgrade-design-assembly-0-69-0#F1] | Người duyệt chỉ thấy câu về ảnh, duyệt cả gói; căn thiếu điều kiện phí kẹt hoặc lên bán ngoài ý | Thành câu hỏi người; dòng sổ cho các số | fixed: Hỏi-2 mở rộng thành bốn điều + ảnh + luật khi đang bán; Hỏi-8 cho các số; dòng cũ bị thay (supersedes) |
| P0 | design + sổ + evals | Chuyển Nội bộ sang Gửi được không xác nhận; căn chưa ai giữ cho mọi Đầu chủ xem Nội bộ; bảng ca không có tình trạng giữ căn | Sổ đỏ ra link khách sau một lần bấm nhầm; Đầu chủ không liên quan đọc giấy tờ mà bài vẫn xanh | Xác nhận một chạm; căn chưa ai giữ chỉ Trưởng nhóm; bảng ca thêm tình trạng giữ | fixed: design mục 2–3, AC-4, AC-5, E5, E6 (120 ô) |
| P1 | evals | Không ca tải đồng thời, không ca hỏng giữa lô, không ca khớp căn chờ vào căn đã có bìa | Ba ảnh cùng lúc ra hai bìa hay 500 im lặng; 31 ảnh; lệnh khớp hỏng | Promise.all, route.abort/413/500, ca khớp P→B | fixed: E1, E2, E4; design mục 1 và 5 nói luật khoá trên căn và luật khớp |
| P1 | evals + design | Luật chỉ kiểm lúc vào Đang bán; phép quét chuỗi đếm lời gọi | Căn Đang bán bị xoá pháp lý vẫn bán; route mới bỏ kiểm mà bài vẫn xanh | Chặn xoá điều kiện khi đang bán; ma trận hành vi rút từ bảng nấc và danh sách route | fixed: AC-9, E11 viết lại theo hành vi; luật khi đang bán vào Hỏi-2 |
| P1 | contract + evals | Đường đo trỏ sai bài; kho ảnh thật không có bài; bìa đổi trên đầu ngăn và thẻ chỉ được nhìn | Mọi bài xanh mà cửa kho thật chưa chạy; xoá sót bản nhẹ trong kho | Sửa Đường đo; bài hợp đồng với kho giả; e2e khẳng định đầu ngăn, thẻ, tiêu điểm, vuốt | fixed: Đường đo, E14 mới, E2; «bản thật chưa đo» ghi rõ tới khi chủ kho đặt khoá |

Ghi kèm: E7 từng nêu bảng `unit_photo_events` mà design không có — đã bỏ khỏi E7 (dấu vết gỡ nằm trên dòng ảnh).
