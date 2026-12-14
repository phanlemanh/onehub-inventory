---
slug: nap-tep-ai-de-xuat
at: 2026-12-14T09:39:11Z
verdict: findings
p0: 0
p1: 5
p2: 0
---
## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract | AC-1 nói đổi trang hay dòng tiêu đề thì không gọi lại, nhưng không nói đề xuất cũ làm gì khi bảng cột đã đổi; E3 chỉ đếm số lời gọi. | Tệp có dòng tựa ở trên: AI đoán trên cột rác, người sửa dòng tiêu đề, dấu «Máy đoán» của chỉ số cột cũ hiện lên cột mới, người bấm «Đúng» và cột ghép sai vào mẫu nhập. | AC-1 thêm vế bỏ mọi đề xuất khi đổi trang hay dòng tiêu đề; E3 thêm ca đếm 0 dòng mang dấu sau khi đổi, kèm đối chứng dương. | fixed: AC-1 thêm vế «đổi trang hay dòng tiêu đề thì bỏ mọi đề xuất đang có»; E3 thêm ca (6) có đối chứng dương. |
| P1 | contract | AC-4 không gắn (cross-layer) và chỉ có E1 hàm thuần; ba rào cần lớp riêng thật của sàn đọc qua withCompany. | Cửa máy chủ quên nạp lớp riêng của sàn, rào nhận danh sách trường rỗng; trên sàn đủ 20 trường AI đề xuất trường thứ 21 hay tên trùng; Áp hỏng hay tạo trường trùng nghĩa. E1 vẫn xanh. | Gắn (cross-layer) cho AC-4; E4 thêm ca trên Postgres với sàn 20 trường và một tên trùng, đối chứng 19 trường. | fixed: AC-4 gắn (cross-layer); E4 thêm ca (f) trên Postgres của dãy và phủ AC-4. |
| P1 | evals | E6 chứng AC-6 bằng phép so bằng giữa tệp có ô kiểu lệnh và tệp sạch, trong khi trả lời AI dao động giữa các lần gọi. | Hai lần chạy cùng tệp sạch đã khác một cột: E6 đỏ oan ở S4; hoặc phép so che mất một cột thật sự bị ô kiểu lệnh lái. | Chấm tệp có ô kiểu lệnh theo đáp án từng cột; vế đích danh: không cột nào nhận trường ô kiểu lệnh đòi; so số cột đúng trong độ dao động đã đo. | fixed: E6 chấm theo dap-an.json từng cột, thêm vế không cột nào nhận listPrice, độ dao động đo bằng hai lần chạy tệp sạch, in cả hai số. |
| P1 | contract | AC-2 và Hỏi-6 hứa «tên người thành [Tên]» trong khi luật che chỉ bắt tên viết hoa sau xưng hô hay mở đầu bằng họ Việt; ma trận che thiếu số có gạch, tên chữ thường, xưng hô viết tắt; ma trận chọn cột ghi sai số ca, trục Coverage thiếu `chosen`. | Chủ kho duyệt Hỏi-6 vì tin mọi tên đã che; ô «c hương 0900-000-012 chính chủ» đi ra nhà cung cấp; E1, E2 vẫn xanh vì hạt gieo do người viết luật chọn; số assert không khớp số ca. | AC-2 và Hỏi-6 nói rõ dạng tên không bị che; E1 (b) thêm ca có kết cục khai trước; sửa số ca (a), thêm `chosen` vào trục. | fixed: AC-2 và Hỏi-6 (dòng sổ mới thay dòng cũ) khai giới hạn tên viết thường; số có gạch được che; E1 (b) 13 ca gồm hai dạng khai là không che; (a) sửa thành 18 ca; trục Coverage thêm «người đã chọn». Lối khác (cột chữ tự do chỉ gửi tên cột) để chủ kho chọn ở Hỏi-6. |
| P1 | contract | Hỏi-3 và Hỏi-4 chưa có vế nào trong AC-3 và không assert nào trong E3 hay E7. | Chủ kho chọn «đứng cạnh» và «mềm», mã lại thay hẳn dòng tầng đọc giá trị hay biến cột thành câu bắt buộc; «Còn N câu» tăng, Tiếp bị chặn; E3, E7 vẫn đạt. | AC-3 ghi kết quả đã chọn theo Hỏi-3, Hỏi-4; E3 thêm hai ca có đối chứng dương. | fixed: AC-3 ghi lối khuyên của Hỏi-3 và Hỏi-4 (đổi theo lời chủ kho ở Cổng Phạm vi); E3 thêm ca (7), (8) có đối chứng dương. |
