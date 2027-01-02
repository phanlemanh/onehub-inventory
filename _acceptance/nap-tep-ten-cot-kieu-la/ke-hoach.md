# Kế hoạch: nap-tep-ten-cot-kieu-la

**Mục tiêu:** số liên hệ và email viết kiểu lạ trong tên cột đi là dấu che.

**Cách làm:** một tệp mới đưa chữ về dạng viết thường. `headerToSend` chạy luật che đang có trên cả hai dạng, và chỉ lấy dạng đã đổi khi nó để lộ ít chữ và số hơn.

## Ràng buộc

- Không đổi `redact.ts` và khe `NUMBER_GAP`: bài đã ký `tests/nap-tep-ai-siet-bai.test.ts` giữ chúng.
- Chỉ che thêm. Kết quả không được có chữ hay số nào mà luật trước không gửi.
- Không đổi `isHeaderRowSure` và `suggest.ts`: đổi thì tệp nào được hỏi cũng đổi.
- Số trong bài là số mẫu «0900 000 012», email là `mau@example.com`.

## Việc

1. Bài đỏ trước: bảng 140 kiểu × chín chỗ, đọc từ lời gọi thật (AC-1).
2. `odd-forms.ts`: xét cả dãy số một lần, chữ O, I lạ thành O, I Latin, chữ số Hán thành chữ số, chữ làm dấu thành dấu; email viết lạ về dạng thường.
3. `headerToSend`: so hai dạng, giữ chỗ cắt 60 ký tự (AC-2, AC-3).
4. Ghim kiểu còn hở, che thừa và giờ chạy (AC-4, AC-5).
5. Phép phá cho từng phép đo, rồi `make check` trọn, một dòng nhật ký wiki, một vòng chấm.
