---
slug: hom-nay
at: 2026-12-08T16:16:05Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

# Phản biện context sạch — hom-nay

Một phiên đọc riêng, chỉ đọc bản thiết kế, hợp đồng, tiêu chí, sổ quyết định, bài học từ hồ sơ trước và ô cơ hội.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract | Dòng sổ «mốc đếm ngày là lần muộn hơn giữa lúc đặt giá và lúc xác nhận» ghi một-lối, nhưng lối «chỉ lúc xác nhận» vẫn sống; hai lối khác nhau ở giá đổi không qua cuộc gọi | Nhập tệp đổi giá hôm qua, chủ nhà 40 ngày chưa được gọi: căn rời Hôm nay dù chưa ai xác nhận; chủ kho ký mà tưởng lối kia đã chết | Dòng sổ mới chỉ-người thay dòng cũ; ma trận E1 ghim ô «đặt giá muộn hơn» theo lối chủ kho chọn | human-gate1: thành Hỏi-7, ô «đặt giá muộn hơn» của E1 ghim theo lối được chọn |
| P0 | contract | Dòng sổ ba lối «Đã cọc / bán» ghi mục-tiêu, nhưng câu trích chỉ nêu bốn kết quả, không quyết trạng thái đích; nhãn «Ngừng bán» sai bảng nhãn | Ghép Đã cọc sang Đang giao dịch mà nghề coi đã cọc vẫn nhận khách dự phòng: căn biến khỏi Bảng hàng sai lúc | Dòng sổ mới chỉ-người; một nhãn theo ontology/labels.yaml | human-gate1: thành Hỏi-8; nhãn sửa thành «Ngừng hẳn» trong hợp đồng |
| P1 | evals | Ma trận E1 thiếu ô một mốc rỗng (chỉ đặt giá, chỉ xác nhận) | Mã coi một mốc rỗng là chưa xác nhận: căn cũ có giá 3 ngày vẫn vào danh sách, E1 vẫn xanh | Thêm 6 ô, hằng 46, phá thử pha-thu-null-mot-phia | fixed: E1 thành luat-vao-46-o, thêm pha-thu-null-mot-phia |
| P1 | evals | AC-8 định nghĩa «căn đang mở» bằng loại trừ, bản thiết kế nói «đang mở bán»; E8 gộp trạng thái thành hai giá trị | Căn Đang giao dịch hiện nút, «Đã cọc» gửi Pending sang Pending; E8 vẫn xanh | E8 quét 4 vai × giữ/không giữ × 6 trạng thái = 48 ô | fixed: AC-8 chỉ «Đang bán», E8 thành khe-day-48-o, thêm pha-thu-khe-moi-trang-thai, dòng sổ mới |
| P1 | design | Giữ ngăn trong sessionStorage mà không nói giữ gì; luật kho cấm bản sao dữ liệu công ty trên máy | Số chủ nhà nằm lại trong phiên điện thoại ngoài cửa mở số có ghi vết; E7 vẫn xanh | Dòng sổ chỉ giữ mã căn và lối; ô E7 đọc sessionStorage; phá thử lưu số | fixed: dòng sổ mới, E7 thêm goi-luu-phien-chi-id và pha-thu-luu-so |
