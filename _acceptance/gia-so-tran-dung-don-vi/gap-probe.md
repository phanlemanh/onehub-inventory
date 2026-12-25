---
slug: gia-so-tran-dung-don-vi
at: 2026-12-23T22:59:47Z
verdict: findings
p0: 5
p1: 3
p2: 4
claims_input: ok
---

# Phản biện context sạch — gia-so-tran-dung-don-vi

Người phản biện chỉ đọc bản thiết kế, hợp đồng, bộ đo, sổ quyết định, luật sản phẩm và bài học hồ sơ trước. Không đọc mã.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract, evals | Tiêu đề giá thuê có chữ «nghìn» rơi vào luật nhân 1.000 | «Giá thuê (nghìn đồng)», ô 25.000.000: hôm nay 25 triệu, sau hàng này 25 tỷ, không hỏi | Mọi chữ thuê × cách viết «nghìn» | fixed: AC-2 loại tiêu đề thuê; E1b thêm ca và chiều đỏ; ca không có chữ thuê nêu ở Hỏi-1 |
| P0 | contract, decisions | Chọn «Đồng» ở cột mỗi m² với ô tự ghi đơn vị: AC-3 và AC-6 cho hai đáp án, sổ ghi máy quyết | Cột «Giá/m2», ô «75 triệu», người chọn «Đồng»: 75 triệu thành giá cả căn | Ca chọn «Đồng» × «Giá/m2» × «75 triệu» | fixed: AC-3 thắng, thành một vế của Hỏi-2; E1f thêm ca |
| P0 | decisions, contract | Mốc 100 triệu ghi là máy suy ra, nhưng câu trích chỉ đỡ phép nhân ở cột nghìn | Cột tiền thuế ô 232.500.000 thành giá căn; «Giá thuê (triệu)» ô 25.000.000 đang đúng thành câu hỏi | Ca tiền thuế lớn; ca thuê ghi triệu | fixed: hai mốc thành Hỏi-3; AC-5 hỏi mọi số trần; AC-4 giữ giá thuê như hôm nay |
| P1 | contract, evals | Không ghi luật nào thắng khi một ô khớp hai tiêu chí | Người chọn «Tỷ», cột «Giá (nghìn đồng)», ô 4.650.000: AC-1 đòi hỏi, AC-2 đòi 4,65 tỷ | Bảng chéo người chọn × tiêu đề × ô | fixed: câu thứ tự ở Context, luật 0–6 ở thiết kế; E1 thêm bảng chéo và chiều đỏ |
| P1 | evals | Chiều đỏ của E4 có thể không đỏ khi mọi lượt cùng một kiểu viết | Bản tính theo từng lượt vẫn ghi 4,65 tỷ ở cả hai lượt, E4 xanh trên bản hỏng | Tệp có một số lớn chỉ ở lượt cuối | fixed: E4 thêm tệp B, bản phá chạy trên tệp B |
| P0 | evals, contract | Lượt ba: E6 đòi ảnh Xem trước ở khổ 390, mà khung nạp tệp chỉ vẽ từ 768 px | Ảnh 390 của màn thật chỉ có «Màn này dùng trên máy tính.» | Khổ nhỏ nhất màn mở | fixed: đổi 390 thành 768 ở E6 và bản phác; Notes nói rõ điện thoại không mở màn này |
| P0 | contract, design | Lượt ba: AC-5 đòi hỏi mọi số trần ở cột thuế, luật 1 cho người chọn «Tỷ» thắng | Cột «Số tiền thuế đã gồm phí», ô 2, người chọn «Tỷ»: AC-5 nói hỏi, luật 1 ra 2 tỷ | Ca thuế × người chọn «Tỷ» | fixed: AC-5 chỉ áp khi chưa ai chọn đơn vị, theo câu đã ký 22/12; thành giới hạn đã ghi; E1e thêm ca |
| P1 | evals | Lượt ba: chiều đỏ tệp 200 dòng của E4 có thể vẫn xanh | Bỏ cột đã ghim thì mã tính lại trên cùng 200 dòng, ra giống hệt | Bản phá gửi cột đã ghim mà bỏ dữ kiện giá | fixed: E4 định nghĩa lại bản phá |
| P2 | contract | Lượt ba: AC-2 không nói ô «xa các giá khác» vẫn bị hỏi | Cột quanh 4,65 tỷ, ô 60.000.000: AC-2 đòi 60 tỷ, luật sẵn có hỏi | Câu trừ ở AC-2 | fixed: AC-2 nói rõ |
| P2 | contract | Lượt ba: «làm tròn tới triệu đồng» sai dưới 1 tỷ | 850.250.000 hiện «850,3 triệu» | Câu chữ AC-9 | fixed: AC-9 nói đúng cách viết |
| P2 | contract, evals | Lượt ba: chưa nói ô số trần đã trả lời có dòng «đọc là» không | Ô 650.000 trả lời «650 triệu» | Ca ở E5 | fixed: AC-9 và E5 nói có |
| P2 | evals | Lượt ba: E5b thiếu hai tệp nguồn trong paths | Sửa table.ts mà E5b không chạy lại | paths của E5b | fixed: thêm cell-value.ts và table.ts |
