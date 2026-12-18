---
slug: nap-tep-ai-gioi-han-goi
at: 2026-12-17T00:50:00Z
verdict: findings
p0: 0
p1: 6
p2: 2
claims_input: ok
---

# Gap-probe: nap-tep-ai-gioi-han-goi

Một tác tử mới đọc đúng sáu tệp (thiết kế, hợp đồng, eval, sổ quyết định, bài học từ hồ sơ trước, ô cơ hội), không đọc mã
và không thấy cuộc trao đổi.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals | Công thức của E1 phần (c) không nói có trừ cả cột đang được hỏi hay không; «còn chỗ» chưa định nghĩa; mốc 19 trường không có số trước khi sửa | Đọc theo nghĩa rộng thì bài xanh trên mã cũ và đỏ trên mã đã sửa | Công thức viết rõ, hai ca tính tay, bảng số ở đủ sáu mốc | fixed: AC-6 và E1 viết công thức; hai ca tính tay; đo lại trên mã hiện tại, bảng nằm trong thiết kế; mốc 19 ghi là đối chứng |
| P1 | contract | AC-7 hứa khoá tới bản chạy trong khi PR sửa deploy.yml nằm ngoài phạm vi; không nói ba biến không bí mật đặt ở đâu | Mọi eval xanh, chủ kho đặt khoá, AI vẫn tắt | AC-7 nói «khi nhận được giá trị»; PR deploy.yml là điều kiện trước khi bật AI | fixed: AC-7, E5, thiết kế và Out of scope nói rõ; PR deploy.yml vẫn là PR riêng theo lời giao của giám sát; lệnh in tên khoá bị bỏ qua nên chủ kho thấy |
| P1 | contract | Không nói một lượt là mấy yêu cầu; thư viện mặc định tự gửi lại hai lần | Nhà cung cấp lỗi, 50 lượt thành 150 yêu cầu mà E2 vẫn xanh | Khách thật với fetch giả, đếm đúng 1 | fixed: đã kiểm, mã hôm nay chưa tắt; AC-2, E1 phần (d), thiết kế và dòng sổ d-20261217T005000Z-19 |
| P1 | evals | «Sang ngày mới» không đo ranh giới nửa đêm giờ Việt Nam | Mã lấy ngày theo UTC vẫn xanh; sàn hết lượt buổi tối phải chờ tới 7 giờ sáng | Đồng hồ là tham số, đo ở 16:59:59Z và 17:00:00Z | fixed: E2 và thiết kế |
| P1 | contract | Thiếu ca biến trống mà Vercel còn giá trị cũ | Đặt 0 để tắt AI rồi xoá trống để bật lại: AI vẫn tắt; xoá khoá ở GitHub: khoá cũ vẫn chạy | Vercel giả có sẵn giá trị; dòng in có câu cố định | fixed: AC-7, trục Coverage, E5, thiết kế |
| P1 | contract | Câu hỏi về số lần gọi chỉ nêu 1 USD, giấu trần 7 USD; số 40 cột, việc thiếu khoá vẫn chạy và việc không báo hết lượt có căn cứ không quyết được lựa chọn [cho-ten-mien-doi-ban#F1] [cach-ly-don-nhan-dai#F1] | Chủ kho duyệt vì tưởng trần là 1 USD | Viết lại câu hỏi; đổi căn cứ | fixed: bốn dòng sổ mới d-20261217T005000Z-15 tới -18 thay bốn dòng cũ; câu hỏi nêu cả hai số tiền và cả 40 cột |
| P2 | evals | Chiều đỏ của E2 có thể đỏ vì trùng khoá; E3 không gieo dòng cho sàn B | Ca đọc chéo luôn ra 0 dòng nên luôn xanh | Gieo sẵn calls = 2 và rào chắn; gieo dòng cho cả hai sàn | fixed: E2, E3 |
| P2 | contract | AC-3, AC-5 thiếu nhãn xuyên lớp; trần 0 chưa đòi mã 200; dải báo lỗi chưa có đối chứng dương; thiếu ca dòng tiêu đề chưa chắc | Trần 0 trả 429 mà mọi bài vẫn xanh | Nhãn, mã 200, ca có dải lỗi thật | fixed: AC-2, AC-3, AC-5, E2, E4 |
