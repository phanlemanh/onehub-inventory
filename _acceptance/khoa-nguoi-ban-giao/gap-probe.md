---
slug: khoa-nguoi-ban-giao
at: 2026-12-13T20:34:00Z
verdict: findings
p0: 0
p1: 5
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract | Câu Then của AC-8 đọc thẳng thì 2 căn ở lại người nhận, ngược với E11, E12 và design (căn chưa đổi trở về người cũ) | Chủ kho duyệt theo câu chữ AC-8; ở Cổng Bằng chứng người chấm thấy AC-8 và E11 trái nhau, vòng đỏ hoặc phải đoán nghĩa | Viết lại AC-8 cho rõ 2 căn trở về [Tên], căn đã sang [Tên C] giữ nguyên | fixed: AC-8 viết lại «2 căn vẫn đứng tên [Tên A] lúc hoàn tác trở về [Tên] (người giữ và tên người giữ)» |
| P1 | evals | E4 chỉ đo giá trị app.allowed, trong khi AC-3 hứa mọi cửa thật đều chặn | Một luật đọc RLS hay một hàm security definer cũ chỉ xét company_id, người bị khoá vẫn đọc được căn và khách mà E4 vẫn xanh | Thêm chiều cửa thật vào ma trận viết trước, select thẳng trên ba bảng, ca phá thử bỏ điều kiện ở một luật đọc | fixed: E4 thêm chiều cửa thật hai phía với đối chứng dương, ca phá thử pha-thu-luat-doc-bo-khoa với thông điệp ghim, paths mở ra mọi migration |
| P1 | design | Dòng sổ -12 máy quyết bỏ design-pass bằng tiền lệ của một màn khác, trong khi màn Bàn giao là màn mới | Chủ kho duyệt màn chưa từng có chỉ qua chữ; bố cục hộp Bàn giao lộ ở ảnh Cổng Bằng chứng, thêm một vòng chấm | Đổi thành câu hỏi người, hoặc trình bản bấm được trước khi viết mã | fixed: dòng -18 thay -12 thành Hỏi-5, khuyên dựng bản bấm được ở đầu S2 và trình cùng Gate 1.5 |
| P1 | contract | Đường đo trỏ sai mã eval (E6, E10), và các vế ngưỡng thuộc 18c không có mục bỏ qua có tên; không eval nào giữ lối cho hàng 18c | Cổng Giá trị chấm CHẾT vì ngưỡng còn đòi nhận căn và gỡ; hoặc ba việc thêm rơi khỏi lộ trình mà không ai thấy | Sửa mã, thêm mục bỏ qua có tên, thêm eval kiểm hàng 18c và ba ô vòng đời | fixed: Đường đo trỏ E8 và E14, thêm mục bỏ đo có tên cho các vế của 18c, thêm E19 kiểm hàng 18c và ô vòng đời; ngưỡng của opportunity.md sửa ở S3 nếu Hỏi-1 được duyệt |
| P1 | evals | AC-4, AC-5, AC-7 đi từ màn xuống máy chủ mà thiếu tag (cross-layer) và chỉ có eval lớp cơ sở dữ liệu | Route mở khoá thiếu hay nút gọi nhầm cửa, ô chọn lọc ở trình duyệt bỏ sót người khoá, hộp hiện mã lỗi thô — các eval cơ sở dữ liệu vẫn xanh | Gắn tag và thêm ca trình duyệt mo-khoa-tren-man, o-chon-bo-nguoi-khoa, loi-khoa-tren-hop | fixed: ba AC gắn (cross-layer); thêm E7b (mo-khoa-tren-man), E10b (o-chon-bo-nguoi-khoa), ca loi-khoa-tren-hop vào E6; E7 thêm src/app/api/v1/members/** |
