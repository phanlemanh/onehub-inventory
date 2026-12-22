# Kế hoạch thi công — don-bai-chap-chon (CM-6)

Hạng T2, nên không có Cổng 1.5. Mọi bước chỉ đụng `tests/` và hồ sơ này.

| Bước | Việc | Chứng |
|---|---|---|
| 1 | `tests/cong-chay.test.ts` giữ cổng trong thư mục tạm riêng; `chay-lai-ci` và `thu-muc-ket-qua` đặt sẵn hai cổng cho cả tệp | E1 |
| 2 | `test.setTimeout(90_000)` ở đầu thân 13 ca của 9 tệp `tests/e2e` | E5 |
| 3 | Đọc nhật ký CI thành số đo (`rang/doc-log.mjs`), đọc hạn riêng bằng cú pháp (`rang/doc-ma.mjs`) | E4, E5 |
| 4 | Ca E8: 20 lượt liền, rồi thử với lịch sử về chậm | E2, E3 |
| 5 | Soi phạm vi thay đổi, kèm 16 chiều đỏ | E6 |
| 6 | #400 vào main: gộp main vào nhánh, thêm ít nhất hai lượt CI có mã của #400, trong đó một lượt trên máy chậm | E4 |
| 7 | Chạy thử trọn trên mini, rồi xin lượt chấm | mọi eval |

Điều có thể chặn: sau #400 chưa có lượt CI nào rơi vào máy chậm (tệp mốc từ 200 giây). Ba trong 14 lượt đã đo là máy chậm, nên dự kiến
cần khoảng năm lượt. Quá 12:00 ngày 23/12 mà chưa có thì hỏi chủ kho, không tự bỏ điều kiện.
