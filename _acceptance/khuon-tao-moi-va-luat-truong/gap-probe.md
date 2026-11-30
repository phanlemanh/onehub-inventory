---
slug: khuon-tao-moi-va-luat-truong
at: 2026-11-30T02:48:00Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

# Phản biện context sạch — khuon-tao-moi-va-luat-truong

Một tác tử tươi đọc design.md, contract.md, evals.yaml, decisions.jsonl, nguon-chu-kho.md và tệp bài học của các hồ sơ trước.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Sửa tên căn bị cắt (đưa «Chép đường dẫn» vào «…» dưới 768 px) ghi «một lối» trong khi còn lối Ghim vào «…» hay Trước/Sau vào «…» | chủ kho thấy đầu ngăn điện thoại đổi lần đầu ở UAT | nêu vì sao hai lối kia chết, hay chuyển thành câu hỏi | fixed: dòng sổ mới thay d-…-7 — Ghim không có trên điện thoại nên không được px nào; Trước/Sau vào «…» bỏ lối đi lại một chạm chủ kho chốt 27/11; lên thẻ ở khối «máy đã quyết — phủ quyết» |
| P0 | design | `mine` bắt buộc dựa câu trích chỉ tả rủi ro; lối `?? false` chưa bị loại | bốn hàng phải sửa khi nhập main mà không ai cân lối mặc định an toàn | câu trích quyết lối, hay nguồn một-lối có lý do | fixed: dòng sổ mới thay d-…-8, nguồn một-lối — `?? false` giấu im lặng nút trên căn của chính người dùng, chỉ lộ bằng mắt; trường bắt buộc làm kiểm kiểu đỏ ở hàng quên; giám sát được báo trước khi viết mã (Notes của hợp đồng) |
| P1 | evals | E2, E3, E5, E6, E13 đo trên trang thử có mã đầu ngăn riêng | khung thật vẫn hiện Trước/Sau, lỗi chỉ lộ ở hàng 12 | khẳng định trang đo dựng ListingRecordDraft thật trong RecordPanel thật | fixed: E2 thêm khẳng định và ca đỏ 'draft head not drawn by frame'; design.md ghi mã đầu ngăn của bản mẫu chỉ sống tới Cổng Phạm vi |
| P1 | evals | E12 điều kiện (3) mâu thuẫn với khẳng định «phần rỗng không trong DOM» của E3 | E12 đỏ không gỡ được, hay bài bị làm yếu không ai duyệt | danh sách ca miễn, ca bỏ qua ngoài danh sách thì đỏ | fixed: E3 tách ca «nháp không vết khe đọc»; E12 khai danh sách miễn và đỏ 'skipped outside exemption list' |
| P1 | evals | E5, E6 đo trên ô do lát tự viết; T4 thiếu vế dương | hàng 12 điền khe bằng ô không bọc RecordField mà bài vẫn xanh | bài tĩnh trên record-parts/draft/**; ca Trưởng nhóm; ca luật trường trên nhánh hàng 12 | fixed: E5 thêm bài tĩnh 'field outside RecordField' và vế dương T4; E4 đòi cam-thu.md ghi một ca luật trường xanh trên khe thật của hàng 12 |
