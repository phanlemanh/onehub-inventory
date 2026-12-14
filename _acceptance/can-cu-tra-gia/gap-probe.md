---
slug: can-cu-tra-gia
at: 2026-12-11T23:51:00Z
verdict: findings
p0: 3
p1: 2
p2: 0
---
# gap-probe — can-cu-tra-gia

Phản biện context sạch: một tác tử mới chỉ đọc bản thiết kế, `contract.md`, `evals.yaml`, `decisions.jsonl`,
`opportunity.md` và tệp bài học từ hồ sơ trước (12 dòng); không đọc mã, không đọc hội thoại.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design + contract | Dòng máy đã quyết d-5 «ngày nói = ngày cuộc gọi» ghi một-lối, nhưng lối ô ngày trong cùng lần lưu vẫn sống; câu «bật khi» viết «kèm ngày» — là câu chỉ chủ kho trả lời được [temp-dir-chi-trong-worker#F1] | Đầu chủ gọi lại để chốt giá chủ đã nhắn qua Zalo hôm trước, màn ghi «nói hôm nay»; Cổng Giá trị đọc «kèm ngày» là đạt dù ngày sai | Dòng S1 mới supersedes d-5 thành câu hỏi; AC-6 và E6 ghi «theo Hỏi-8»; chọn ô ngày thì thêm trục ngày vào ma trận | human-gate1: Hỏi-8 (sổ d-20261211T234930Z-29, supersedes d-5); AC-6, E6 và bản thiết kế ghi theo Hỏi-8 |
| P0 | design + contract | Dòng máy đã quyết d-8 «căn chưa có số phòng ngủ thì so cả toà có dải» lệch vế «cùng số phòng ngủ» của câu «bật khi»; còn hai lối sống (danh sách không dải, không so) | Căn 1PN chưa nhập số phòng ngủ, dải cả toà bị căn 3PN kéo, màn báo «thấp hơn giữa −35 %», Đầu chủ ép giá sai; E2 và E2U vẫn xanh | Dòng S1 mới supersedes d-8 nêu ba lối; AC-2, E2, E2U ghi theo câu hỏi | human-gate1: Hỏi-9 (sổ d-20261211T234930Z-30, supersedes d-8), khuyên danh sách không dải; AC-2, E2, E2U, bản thiết kế và bản bấm được đã theo khuyến nghị |
| P0 | design + contract | Lựa chọn chạm xoá dữ liệu không có dòng sổ, không `kho_dao`: khoá ngoài khi căn hay cuộc gọi bị xoá, và đường xoá giá đáy theo yêu cầu dữ liệu cá nhân [ghi-cuoc-goi#F2] | Gỡ một lần nhập xoá căn, giá đáy mất lặng lẽ (cascade) hoặc gỡ lần nhập vỡ (chặn); chủ nhà xin xoá mà không có đường | Hai dòng S1 `kho_dao: true` thành câu hỏi; AC-8 thêm vế; E8 thêm ca xoá căn có đối chứng và cặp phá thử | human-gate1: Hỏi-10 và Hỏi-11 (`kho_dao: true`); AC-8 thêm vế xoá theo căn; E8 thêm ca 'xoa-can-co-gia-day' có đối chứng và cặp pha-thu-xoa-can-mat-day-ngam |
| P1 | evals | Ma trận chọn căn so 30 ô chưa liệt từng ô; luật «giá trị riêng của sàn trước» chỉ thử trên dữ liệu viết tay theo hình bên đọc, E2b so với hàm thuần trên cùng đầu ra | Câu đọc lấy số phòng ngủ danh mục, căn sàn đã sửa thành 3PN vẫn vào dải 2PN, cả E2 lẫn E2b xanh | Liệt 30 ô; E2b thêm ca ghi qua cửa ghi thật, kỳ vọng ghim sẵn; thêm cặp phá thử | fixed: E2b thêm ca 'phong-ngu-rieng-truoc' ghi qua cửa ghi thật của hàng 3h với danh sách mã căn ghim sẵn, thêm cặp pha-thu-phong-ngu-danh-muc-truoc (hằng 21); deferred: liệt đủ 30 ô vào kế hoạch S2 trước khi viết mã |
| P1 | evals | E9b chỉ khẳng định vắng, không đối chứng dương trong cùng lượt, không ghim dạng số (thô hay đã định dạng); tab Lịch sử là chỗ dễ lọt | Lịch sử hiện «giá đáy 2,6 tỷ» mà bài tìm «2600000000» nên xanh; hoặc đọc giá đáy hỏng nên mọi kiểm vắng đều xanh | Khẳng định số hiện trên So giá trước, rồi tìm vắng cả hai dạng; thêm cặp phá thử | fixed: E9b mở mỗi ca bằng đối chứng dương trên tab So giá rồi tìm vắng cả dạng thô lẫn đã định dạng; thêm cặp pha-thu-day-trong-lich-su (hằng 21) |
