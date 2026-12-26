---
slug: go-chu-khong-chon-nham
at: 2026-12-25T21:00:00Z
verdict: findings
p0: 1
p1: 8
p2: 3
---

# Phản biện context sạch — go-chu-khong-chon-nham

Người phản biện chỉ đọc năm tệp của hồ sơ, không mở mã, không chạy bài nào. Bản được đọc là bản trước các chỗ sửa ghi dưới đây.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | sổ, contract | Câu hỏi về Enter ghi giá sai: một bước mũi tên xuống là dòng hai, không phải dòng đầu | Chủ kho duyệt với cái giá không đúng | Sửa giá; thử gõ chữ, mũi tên lên, Enter | fixed: giá ghi «chuột, hoặc mũi tên lên rồi Enter»; câu này thôi là câu hỏi, giám sát đã giao sẵn; E1 có ca ấy |
| P1 | contract AC-4 | Lời giao chỉ cho phím cách chọn khi chưa gõ chữ nào; bản nháp cho chọn lại sau khi đi | Gõ «Tam», mũi tên, phím cách: ghi một giá trị | Ca gõ, đi, phím cách | fixed: đã gõ thì phím cách không chọn tới lần mở sau; E1, E2 phép 16. Chỗ khác với luật phím cách ghi ở thiết kế |
| P1 | contract, tiêu đề | Câu tên hàng nói chỉ Enter và chuột, trái AC-4 | Chủ kho tin phím cách không bao giờ chọn | Viết lại câu | fixed |
| P1 | sổ | Câu hỏi không nói chọn lối kia thì tiêu chí nào đổi, và không nói mũi tên là phím mới | Trả lời «Không» thì AC-4 sai ngay sau khi duyệt | Thêm một dòng cho mỗi lối | fixed: Hỏi-1 ghi cả hai |
| P1 | contract AC-4 | Không tiêu chí nào nói Tab | Gõ, Tab, Enter: không biết ghi hay không là đúng | Ca Tab | fixed: AC-4; E1 ca Tab. Tab ở hai đầu giữ như hôm nay |
| P1 | evals | Số ca và phép phá không kê tên; chuột không có chiều đỏ | Bộ bài thiếu ca vẫn đủ số | Kê từng ca, thêm phép phá | fixed: E1 tới E4 kê ca; E2 phép 18 cho chuột. Esc không do hàng này sửa, giữ bằng bài cũ ở E5 |
| P1 | contract AC-1 | Trình duyệt thật chỉ đo đủ bốn lối mở ở hai ô | Loại khác lỗi mà vòng chấm vẫn xanh | Nói rõ phần nào đo ở đâu | fixed: Coverage nói rõ; phí và cách viết khác đo trên Postgres bằng hai lối; năm chỗ dựng cùng một hàm và E2 gỡ từng chỗ |
| P1 | contract, thiết kế | Số đo gõ không dấu; chưa thử với bộ gõ tiếng Việt | Chủ kho tưởng đã đo chữ có dấu | Nói ở hợp đồng; ca có Backspace | fixed: Notes, thẻ; E1 có Backspace và mã phím của bộ gõ. Thử tay còn thiếu, nói thẳng |
| P1 | contract | Không nói mở lại thì có bắt đầu lại không | Gõ, Esc, mở lại, Enter không chọn | Câu định nghĩa | fixed: «mỗi lần mở là bắt đầu lại từ đầu»; E4 mở lại sau Esc rồi Enter |
| P2 | contract | «Chữ» không định nghĩa; phím tắt | Đi tới dòng ba, Cmd+C, Enter im lặng | Ca phím tắt | fixed: Context; E1, E2 phép 17 |
| P2 | evals E5 | Không có bài Liên hệ, không so tệp bài cũ với nền | Bài cũ bị nới mà không ai thấy | So với nền | một phần: danh sách ở Liên hệ không dùng hàm này; phần so tệp do người soát đọc diff |
| P2 | Vai × Màn | Cùng cảnh chỉ xem mà hai ô ghi hai kiểu | Đọc «chặn» là không vào được màn | Một cách ghi | fixed |

## Phiên soát đọc mã và hồ sơ

Phiên soát của đợt đọc bản nháp lúc 04:02, tự viết chín ca thử: 0 nặng, 2 vừa, 2 nhẹ. Cả bốn đã sửa trong hồ sơ: phím cách viết đúng theo mã
(đã gõ thì không chọn tới lần mở sau); ngăn trạng thái ở điện thoại nằm trong phạm vi, có trong `paths` và hai bài đã ký của nó chạy ở E5; mũi tên
lên ở dòng đầu ghi là đã đi; cơ sở dữ liệu của hồ sơ có tên làn riêng. Bảng vai, chỗ dựng danh sách và hàm phím: đọc thấy đúng.

Lượt đọc thứ hai của phiên soát (sau 04:40, bấm thật trong trình duyệt): 0 nặng, 2 vừa, cả hai có sẵn trên `main`. (1) Ở Cấu hình, bấm ra ngoài
không đóng danh sách «cách viết khác»; nó nhảy sang ô vừa bấm và ghi vào dòng cũ. Đã thêm thành AC-6, có bài đỏ trước và phép phá 19. (2) Hộp
«Đổi sang Đã bán» nhận Enter thứ hai: để ở `cham-hai-lan-khong-doi-gia`, ghi ở ngoài phạm vi.
