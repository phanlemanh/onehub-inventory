# Thiết kế: đọc hồ sơ trong một lần hỏi

## Nguyên nhân, đọc từ vết của lượt đỏ

Vết: `make e2e` vòng 4 của hàng `can-moi-nap-tu-khop`, 24/12, ca «Đóng» ở 360. Mốc tính từ lệnh đầu của vết:

| Mốc (ms) | Bài hỏi | Trang trả lời |
|---|---|---|
| 4 121 | bấm Đóng | xong |
| 4 254 | hộp «Bỏ thay đổi?» có hiện không | không |
| 4 268 | có mấy khung hồ sơ | 1 |
| 4 273 | khung có bị ẩn không | không |
| 4 358 | mã căn của khung | không trả lời; dừng ở 5 giây, khi phép chờ hết hạn |

Khung mất trong khoảng 4 273–4 358. `count()` và `isHidden()` trả lời ngay; `getAttribute()` của Playwright thì chờ khung
xuất hiện, và không khung nào xuất hiện nữa.

Vì sao trước đây không ai bắt được: ngày 05/12 đã có người chạy lặp ca này 20, 20 rồi 110 lượt đều xanh và phải bỏ (sổ
`chuan-hoa-he-design-2`, d-20261205T093913Z-37). Khoảng hở chỉ vài chục mili giây, nên chạy lặp không chứng được gì. Bằng
chứng chính của hàng này vì thế là một trang tự gỡ khung đúng khoảng ấy, lần nào cũng đỏ với hàm cũ.

## Cách sửa

`leftEdit` đọc cả bốn điều (hộp có hỏi, khung có hiện, mã căn, chân sửa có hiện) trong một `page.evaluate`. Trang không làm
gì khác trong lúc ấy, nên bốn điều cùng một thời điểm. «Hiện» theo đúng nghĩa của Playwright: có bề rộng, có bề cao,
không `visibility: hidden`. Trang có hai khung thì hàm ném lỗi, như phép đọc nghiêm của Playwright trong hàm cũ. Khung vừa mất thì lần đọc sau của phép chờ trả lời «đã rời».

Không chọn:

- Nới giờ chờ: `getAttribute` vẫn chờ tới hết hạn, chỉ đỏ muộn hơn.
- Đặt hạn riêng cho `getAttribute` rồi nuốt lỗi: chữa được, nhưng bài phải nuốt lỗi của chính nó.
- Chờ khung biến mất trước rồi mới đọc: sai với bốn lối rời giữ khung mở (Trước, Sau, mã căn, Thôi).

## Cả lớp lỗi

Quét mọi `expect.poll` và `toPass` trong `tests/e2e`, `tests/e2e-db`, `tools/e2e_templates` ở `09a07a378`: chỗ nào hỏi trang
từ hai lần trở lên và có lần hỏi biết chờ. Máy quét là `rang/quet-lop.mjs`; chạy nó trên tệp cũ thì nó gọi đúng dòng 432, chỗ dùng hàm cũ. Còn 13 chỗ ở 8 tệp: `ap-0312` (1), `danh-muc-du-an-vnre-chu`
(1), `danh-muc-du-an-vnre` (2), `thue-phi` (2), `app-shell` (1), `khung-luoi-nut` (1), `sua-nhanh-tren-dien-thoai` (4),
`sua-tren-o` (1). Đọc từng chỗ: chỗ nào cũng chờ một thứ hiện ra hay ở lại, không chỗ nào chờ nó biến mất, nên lần hỏi biết
chờ là đúng ý. Không sửa chỗ nào.

## Giới hạn

- Bàn đo của AC-1 dựng trang riêng với đúng ba phần tử mà hàm nhìn tới. Nếu sản phẩm đổi tên các phần tử ấy, phần chạy trên
  màn thật (160 lượt, và chiều đỏ của AC-2) sẽ báo, bàn đo thì không.
- 160 lượt trên màn thật không chứng được lỗi cũ đã hết; việc ấy do trang tất định làm. Chúng chứng bản mới không làm hỏng gì.
