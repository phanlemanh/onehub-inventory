---
slug: nap-tep-boi-canh-va-bo-sung
at: 2026-12-22T02:13:53Z
verdict: findings
p0: 3
p1: 2
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract AC-3, OOS-6; design mục 7; evals E4 | Vùng làm việc: chọn khác là thêm dòng chứ không đổi; một dự án nhiều phân khu bị tính là nhiều vùng; hoàn tác gỡ vùng mà lần khác còn dùng. | Sàn chỉ bán một dự án, tệp có ba phân khu: lần sau máy vẫn hỏi dự án. Sàn chuyển sang dự án B bị hỏi mãi. | E4 thêm ba ca và ba chiều đỏ. | fixed: đoán theo từng điều, nhiều dự án thì điền dự án gần nhất và hỏi; hoàn tác chỉ quên điều không lần nào còn nói; giá phải trả ghi ở OOS-6 và sổ. |
| P0 | contract AC-1, AC-3, AC-5, AC-8; design mục 2; evals E1, E6 | Ba tiêu chí nói ba thứ tự khác nhau khi các nguồn trái nhau; dòng sổ ghi một lối trong khi lối điền sẵn và hỏi còn sống. | Tệp tên A có hai trang A và B: theo phép đo thì trang B để trống, theo tiêu chí thì phải là B. | Một bảng ưu tiên, mọi phép đo đọc chung. | fixed: bảng «Đoán» trong thiết kế; AC-1, AC-5, AC-8, E1, E6 theo bảng; dòng sổ mới thay dòng cũ. |
| P0 | design mục 5; contract AC-7, AC-9; sổ | Máy tự quyết giá trị danh mục là mượn hay chép, và danh mục hay máy bổ sung thắng. | Bấm «Lấy» 5 tầng, danh mục ghi 4, hồ sơ đổi thành 4 dù người đã xác nhận. | E9 thêm ca «Lấy» rồi khớp danh mục và ca ô trống có giá trị danh mục. | human-gate1: Hỏi-4, danh mục hay máy bổ sung thắng. Phần mượn: fixed, ghi sổ theo luật 27/11; điều người trả lời riêng đứng trên danh mục. |
| P1 | contract AC-4; design mục 3; evals E5 | Hai dòng nhóm lồng nhau và dòng ghi chú một ô chưa có luật. | «Dự án A» rồi «Khu Bến Thuyền» rồi 50 căn: các căn mất dự án A. | E5 thêm ca lồng nhau, ghi chú giữa nhóm. | fixed: dòng nhóm chỉ thay điều nó ghi; chữ lạ không cắt nhóm; một câu hỏi chung cho cả tệp. |
| P1 | contract AC-6; evals E7, E3 | Đơn vị giá quyết số tiền ghi vào mà không phép đo nào đọc giá đã ghi. | Đổi sang triệu, xem trước đúng, nhưng lượt ghi thứ hai vẫn theo tỷ: giá sai nghìn lần. | Phép đo đọc giá bằng SQL ở cả ba lượt ghi. | fixed: AC-6 mang nhãn xuyên lớp, thêm E17. |
