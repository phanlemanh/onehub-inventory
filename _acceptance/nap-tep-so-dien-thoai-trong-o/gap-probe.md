---
slug: nap-tep-so-dien-thoai-trong-o
at: 2026-12-18T08:24:17Z
verdict: findings
p0: 1
p1: 3
p2: 1
---
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ địa chỉ (d-…-8) ghi máy quyết lối mot-loi nhưng còn hai lối sống không nhắc: đòi số nhà kèm chữ loại, hoặc ô địa chỉ không chắc vào nhóm hỏi người hai nút; không eval đo tỉ lệ ô địa chỉ bị chặn oan trên tệp mẫu | Ghi chú «Nhà mặt tiền đường [Tên], kinh doanh tốt» thành address-in-cell, cả ô không vào hàng; E1–E3 vẫn xanh vì lớp ngược chỉ sinh ghi chú không có tên riêng | Tách thành câu Hỏi cho chủ kho nêu đủ lối; AC-6 thêm ví dụ mặt tiền đường + tên riêng không số nhà; E2 in và assert tỉ lệ ô cột chữ bị chặn vì địa chỉ trên mọi tệp mẫu | human-gate1 — hàng đỗ sau DT-7 (giám sát 18/12); định đoạt khi quay lại, trước khi trình thẻ |
| P1 | evals | Fixture chỉ có đầu 09 và mã vùng 024; luật Hỏi-1 dựa vào chữ số đầu sau khi mất số 0 (3, 5, 7, 8, 9) | Bộ dò chỉ nhận 9 và 02x; «0368 000 012» hay «368000012» ở cột phòng ngủ lọt mà E1–E5 xanh | Thêm trục đầu số 03, 05, 07, 08, 09 và mã vùng ba, bốn chữ số vào E1–E3, phần thuê bao theo khuôn giả, assert bằng tích; nếu luật số giả của kho cấm thì thành câu hỏi | deferred: sửa evals khi hàng quay lại |
| P1 | evals | Ma trận E5 thiếu «đổi đích cột sau câu trả lời» và «căn chờ khớp mới»; E4 không khẳng định có dòng căn chờ mới | Bấm đưa vào ở cột Ghi chú, đổi cột sang Giá, Áp trên dòng không thành hàng → keptCell đọc theo đích mới, lộ số; hoặc căn chờ mới mang số; E4, E5 xanh | Thêm hai trục vào E5, assert bằng tích mới; E4 đối chứng dương có ít nhất một căn chờ mới trước khi quét | deferred: sửa evals khi hàng quay lại |
| P1 | evals | AC-3 «bỏ qua ở mã căn, cột chọn, giá trị rỗng» và «không nhớ cho lần sau» chỉ đo ở mức hàm | Store ghi câu trả lời đưa vào của ô phone-maybe vào từ điển khi nhận remember true; lần nạp sau ô vào hàng không ai hỏi; E4 không bắt | E4 thêm ba lời gọi qua cửa thật: remember true rồi nạp lại; đưa vào ở mã căn và cột chọn; value rỗng — mỗi vế thông điệp ghim và đối chứng dương | deferred: sửa evals khi hàng quay lại |
| P2 | evals | E8 không mở nhãn Listing hay đáp án Hỏi-2 để so chữ nút; không ảnh nào của bước Xem trước | Người chấm đoán chữ đúng theo trí nhớ; dòng tổng Xem trước bị cắt ở 1024 tối mà không ai thấy | Steps E8 ghi chữ mong đợi theo đáp án Hỏi-2; chay.sh anh chụp thêm Xem trước 1440 sáng, 1024 tối | deferred: sửa evals khi hàng quay lại |
