---
slug: anh-va-san-sang-ban
context: standalone
reaction: nac-0
proto: http://127.0.0.1:3485/proto/anh-va-san-sang-ban
---

# Design-pass — Ảnh và Sẵn sàng bán

Bản bấm được dựng riêng (`/proto/anh-va-san-sang-ban`, dev dãy N cổng 3485), không chạm mã của mô-đun Tin rao. Ảnh là khối
màu giữ chỗ; tệp chọn thật chỉ hiện từ bộ nhớ trình duyệt, không ghi gì. Tham số: `?photos=0..8`, `&viewer=other`
(người không giữ căn).

## Ma trận chụp

| Trạng thái | 1440 sáng | 1440 tối | 360 |
|---|---|---|---|
| 6 ảnh, người giữ căn | design-pass/6anh-keeper-1440-light.png | design-pass/6anh-keeper-1440-dark.png | design-pass/6anh-keeper-360-light.png |
| 0 ảnh, người giữ căn | design-pass/0anh-keeper-1440-light.png | — | design-pass/0anh-keeper-360-dark.png |
| 6 ảnh, người không giữ căn | design-pass/6anh-other-1440-light.png | — | — |

Đã bấm thử trên bản chạy: «Sẵn sàng bán» khi thiếu Pháp lý hiện khung «Còn thiếu»; điền rồi bấm lại thì thành Đang bán;
«…» trên ảnh có Đặt làm ảnh bìa, Chuyển ngăn (sang Gửi được hỏi xác nhận), Gỡ ảnh (hỏi xác nhận); xem ảnh lớn có ảnh
trước/sau và phím mũi tên.

## Findings

1. Ảnh bìa ở bản mẫu rộng hơn ngăn hồ sơ thật (ngăn thật ~38% màn): khi dựng vào ngăn thật, ảnh bìa theo bề rộng ngăn,
   tỉ lệ 16:9.
2. Ở bản mẫu chỉ nút «Xem ảnh lớn» mở lớp phủ; bản dựng thật cho bấm thẳng vào ảnh bìa và ảnh nhỏ (nút ảnh của bộ linh
   kiện), như AC-10.
3. Thanh tải ảnh lấy dáng một dòng của ReUI `c-file-upload-3` (hợp ngăn hẹp); lưới ảnh 3 cột lấy vùng lưới của
   `c-file-upload-4`. Ứng viên còn lại `c-file-upload-7` (dải ảnh trên ô thả lớn) chiếm chỗ dọc nhiều hơn.
