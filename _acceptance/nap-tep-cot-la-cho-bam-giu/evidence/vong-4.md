# Vòng bốn: dừng giữa chừng vì một lỗi nặng trong hợp đồng

- Commit chấm: `fa1ca3ffa173cd0b25073371ccf6722aae5ee6b0`, bản kit 3.12.0, máy M6-01. Mở 15:11, dừng 15:19 ngày 01/01/2027 theo lệnh giám sát.
- Không có phán quyết của kit và không có dòng nào trong `run-log.jsonl`. Vẫn tính là một vòng đã dùng: lời chủ kho lúc 12:03:30 là đúng một vòng, còn lỗi nặng thì dừng.
- Mã 0: bài luật, bài màn, tệp mẫu, lời luật, hai phép khuôn thiết kế, `npm run build`, E17.
- `make check` mã 2: bốn lỗi TS2307, chỉ trong `.next/types/validator.ts`. Đó là bản dựng cũ của hàng khác còn trên máy chấm; chưa bài nào chạy. Sơ suất của dãy C: chưa dựng lại sau khi đổi mã trên máy ấy.
- `make e2e` dừng giữa chừng. Chưa chạy: bài Postgres, trình duyệt, hai bộ phép phá, lượt phản bác.

## Mười ba mục của người đọc

| Mục | Xếp | Xử lý |
|---|---|---|
| Cột tiền từ 100.000.000 mất danh sách lựa chọn khi giữ | Trong hợp đồng, AC-2, nặng | Đã chữa |
| Hàng tên cột dài làm hỏng đợt ghi cuối | Trong hợp đồng, AC-2, nặng nhưng hiếm | Đã chữa |
| Sàn đủ 20 trường mà vẫn có nút giữ ở cột hỏi riêng và nhóm một cột | Trong hợp đồng, AC-2, nhẹ | Đã chữa |
| `paths` của E2, E3, E5, E15 thiếu tệp luật | Hồ sơ | Đã chữa |
| `paths` của E16, E20 thiếu tệp luật | Hồ sơ | Ghi lên thẻ |
| Tài liệu `ImportTemplate` chưa nói ba điều mới | Tài liệu | Ghi lên thẻ, làm ngay sau khi vào main |
| Cửa thêm mẫu không nhận dạng `auto` mà cửa đọc trả ra | Ngoài hợp đồng; không màn nào gọi | Ghi lên thẻ |
| Hàm chưa ai gọi trong `personal-cell.ts` | Ngoài hợp đồng; của NT-C4 | Ghi lên thẻ |
| `mark.ts`, `column-mapping.tsx` quá 800 dòng | Quy ước | Ghi lên thẻ |
| Bài nạp lại dùng bản chép tay của phần ghi | Thước đo | Ghi lên thẻ |
| Giá trị so theo tập, không theo căn | Thước đo; đã đo riêng ở vòng ba, 0 ô sai chỗ | Ghi lên thẻ |
| Câu kiểm «cột đã bỏ không để lại ô» không thể đỏ | Thước đo | Ghi lên thẻ |
| Câu kiểm «điện thoại không hiện chữ của tệp» không thể đỏ | Thước đo | Ghi lên thẻ |

## Lỗi cùng dạng

Người tìm lỗi nêu một dạng ô. Quét 552 cách ghi ô và các cột trộn, so với đáp án của main, thì ra bốn lỗi cùng gốc: máy coi mọi dãy từ chín chữ số là số của người. Lưới ấy nay là một phép đo của hàng, `tests/nap-tep-cot-la-kieu-main.test.ts`. Bài Postgres của tên cột dài đỏ trên mã của vòng này: 200 cột tên 30 chữ trả 500 `server-error`.
