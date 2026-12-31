# Thứ tự chữa 41 lỗi giao diện của tháng 12: lời chủ kho đã gõ

Lời chủ kho ngày 31/12/2026, chép nguyên văn từ bản bàn giao của phiên phân tích. Ba hàng liên quan ở `docs/plan/lo-trinh.json`:
`NQ-D`, `NQ-K` và mục chờ `NQH1`.

| Lúc | Câu hỏi hay bối cảnh | Lời chủ kho (nguyên văn) |
| --- | --- | --- |
| 31/12, giữa 15:48 và 15:55 | «Duyệt thứ tự: bản đang dựng, khối chung tự giữ luật, luật kê chỗ, rồi so các màn?» | «Duyệt thứ tự» |
| 31/12 | Cách hỏi khi một màn mở thiết lập cho riêng mình: nhánh đỏ tới khi có lời chủ kho, câu hỏi là một dòng trên thẻ vốn phải ký | «Chốt luồng này» |
| 31/12 | Tệp ngoài khuôn chỉ bị hỏi ở trang kiểu đã khai khuôn quyết gì | «Chỉ trang đã khai» |

## «Duyệt thứ tự» gồm gì

Bài trình nêu các điều này ngay trên câu hỏi: thứ tự bốn việc; thêm hàng «khối dùng chung tự giữ luật»; và nhận không canh rộng
hơn ba lỗi hiếm đã sửa.

Không gồm: phạm vi và chữ ký của từng hàng, ngày của mốc kế, việc gộp hay đẩy ở kho nào.

## Ba lỗi nhận không canh rộng hơn

Mỗi lỗi đã sửa và chỗ đã sửa có bài kiểm; chưa thấy lặp ở màn khác.

| Mã | Lỗi | Bài giữ chỗ đã sửa |
| --- | --- | --- |
| C2 | Phần «Các lần chào» của hồ sơ căn lệch dòng ở 414 | `tests/e2e/khung-luoi-3.spec.ts` |
| C8 | Nhãn vai của thành viên tô màu như nhãn trạng thái | `tests/e2e-db/chuan-hoa-vai.spec.ts` |
| C10 | Ô Email để trống mà báo sai khuôn | `tests/vp13-moi-nguoi.test.tsx` |
