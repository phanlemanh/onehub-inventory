---
slug: noi-zalo-cua-san
at: 2026-12-22T02:10:00Z
verdict: findings
p0: 3
p1: 16
p2: 7
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | «Trên bản thử» không có phép đo | Hàng ký xong mà dịch vụ chưa từng nối với bản thử | Đường đo: quét lại trên bản thử trong một tuần, chưa có thì chưa kết luận SỐNG | sửa trong bộ hồ sơ trước khi trình |
| P0 | evals | Lần thử thật kết luận điều nhật ký không chứa | Dải báo hỏng mà E12 vẫn xanh | E12 đọc bước lấy từ chữ trên màn, nút «đã nhắn», trường adapter và env; paths đủ cửa API, migration, màn | sửa trong bộ hồ sơ trước khi trình |
| P0 | design | Báo cáo muộn, dịch vụ mất đường tới sản phẩm, hai bản cùng mở | Kênh đã ngắt hiện lại «Đã nối»; màn ghi «Đã ngắt» mà vẫn nghe tin | Số lần nối, lần thuê 90 giây, tự đóng ở 75 giây; ca mới ở E4, E6 | sửa trong bộ hồ sơ trước khi trình |
| P1 | design | Khởi động lại nhanh bị coi là bản thứ hai | Dừng 5 giây rồi chạy lại thì đứng yên mãi | Tên bản nằm trong thư mục dữ liệu; ca 5 giây ở E4 | sửa trong bộ hồ sơ trước khi trình |
| P1 | design | Nhiều cặp trạng thái và sự kiện chưa nói kết quả | Hết phiên rồi khởi động lại thì tự giành số | Bảng trạng thái × sự kiện; ca ở E5, E6 | sửa trong bộ hồ sơ trước khi trình |
| P1 | contract | Hai người chung một mã, một người đóng hộp | Người kia quét mã đang hiện mà không nối được | Chỉ huỷ khi không còn ai mở; ca ở E2 | sửa trong bộ hồ sơ trước khi trình |
| P1 | contract | Ảnh mã còn lại khi dịch vụ chết | Ảnh mã nằm lại trong bảng, nhật ký | AC-2 đếm 0 dòng còn ảnh; E8 tìm ảnh mã | sửa trong bộ hồ sơ trước khi trình |
| P1 | contract | Khoá dịch vụ không được tìm; biến chưa đặt | So rỗng với rỗng cho qua cửa | AC-7, AC-8, E7, E8 thêm hai ca | sửa trong bộ hồ sơ trước khi trình |
| P1 | contract | Chìa phiên của lần quét đã bỏ | Tệp chìa đang tốt bị ghi đè | Chỉ ghi tệp sau khi sản phẩm nhận; E2 so băm tệp | sửa trong bộ hồ sơ trước khi trình |
| P1 | contract | Quét bằng số khác không có tiêu chí | Quét nhầm Zalo cá nhân mà không ai biết | AC-1 thêm ca; bước «Đã quét» hiện tên; dòng sổ | sửa trong bộ hồ sơ trước khi trình |
| P1 | decisions | Mất phiên khi mở Zalo ở máy tính là máy tự quyết | Chủ kho duyệt mà không biết giới hạn hằng ngày | Thành Hỏi-5 | sửa trong bộ hồ sơ trước khi trình |
| P1 | design | Mất kết nối dài không ai được báo | Máy tắt hai ngày, sàn mất tin | Lời báo sau 10 phút mất kết nối; hai câu chữ; Hỏi-3 nói rõ | sửa trong bộ hồ sơ trước khi trình |
| P1 | contract | Tiêu chí chỉ đúng với lối A | Chọn lối khác thì E2, E5 đỏ dù làm đúng | Notes ghi chỗ phải sửa theo từng lối | sửa trong bộ hồ sơ trước khi trình |
| P1 | decisions | Sửa SP-3 quá muộn | Xây xong mới dừng ở cổng cuối | Hỏi-4 khuyên sửa cùng lúc duyệt, kèm câu chữ | sửa trong bộ hồ sơ trước khi trình |
| P1 | decisions | Thiếu dòng descope, nhất là không đăng xuất phía Zalo | Người bấm «Ngắt» tưởng Zalo đã gỡ thiết bị | Ba dòng descope; hộp «Ngắt» nói cách gỡ | sửa trong bộ hồ sơ trước khi trình |
| P1 | design | Thiếu trạng thái bị từ chối và tải màn | E10 bỏ qua hai trạng thái | Thêm hai dòng vào bảng và sổ màn | sửa trong bộ hồ sơ trước khi trình |
| P1 | evals | E10U hỏi chế độ tối mà không có ảnh tối | Trả lời «có» không căn cứ | Thêm ảnh tối | sửa trong bộ hồ sơ trước khi trình |
| P1 | contract | Ngưỡng 2 phút sát tổng 90 + 30 giây | Bản làm đúng vẫn trượt | 150 giây, đo bằng đồng hồ thật | sửa trong bộ hồ sơ trước khi trình |
| P1 | opportunity | Timebox trống | Không có ngày kết luận CHẾT | Đề xuất một tuần sau khi gộp; Cổng Đáng trên cùng thẻ | sửa trong bộ hồ sơ trước khi trình |
| P2 | contract | «Sau 20 giây» và «≤20 giây» | Báo ở giây 20,5 thì đỏ | Khoảng 20–25 giây ở cả hai | sửa trong bộ hồ sơ trước khi trình |
| P2 | evals | Chiều đỏ không phá mã sản phẩm | Bài không chứng minh bắt được lỗi | Mỗi ca một bản phá ở E1, E2, E6 | sửa trong bộ hồ sơ trước khi trình |
| P2 | evals | E3 không đọc màn | Giờ trên màn không vẽ lại mà vẫn xanh | E3 đọc chữ trên màn | sửa trong bộ hồ sơ trước khi trình |
| P2 | contract | Gửi tin bằng lời gọi mạng thẳng | Không qua thư viện nên E9 xanh | Bản phá thứ tư ở E9 | sửa trong bộ hồ sơ trước khi trình |
| P2 | contract | Tên người giữ số có thể vào nhật ký | Dữ liệu cá nhân nằm lại | E8 tìm tên; ngắt thì xoá tên; E12 chặn trường thừa | sửa trong bộ hồ sơ trước khi trình |
| P2 | contract | Giờ mất nhảy liên tục khi chỉ rớt mạng | Màn ghi giờ sai | Hai nguồn giờ, E4 đo cả hai | sửa trong bộ hồ sơ trước khi trình |
| P2 | decisions | Không ghi Nhật ký quản trị là máy tự quyết | Không tra được ai đổi số trước lần gần nhất | Nêu ở mục «sẽ không làm» của thẻ cho chủ kho thấy | sửa trong bộ hồ sơ trước khi trình |
