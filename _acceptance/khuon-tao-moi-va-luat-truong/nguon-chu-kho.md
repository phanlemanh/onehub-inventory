# Lời chủ kho làm nguồn cho lát VP10-4 — chép nguyên văn

Chép từ sổ đợt `dieu-phoi-nen` (`LUAT.md`) và bản tóm tắt của phiên tư vấn UX/UI ngày 29/11/2026. Phép E9 đặt luật của lát
cạnh tệp này. Lời ở Cổng Phạm vi của lát được thêm ở cuối khi có.

| Ngày | Mã sổ | Lời chủ kho (nguyên văn) | Bối cảnh |
| --- | --- | --- | --- |
| 2026-11-29 | G-2911-103 | «Đúng là tôi muốn tạo một khuôn nhất quán trong luồng "tạo mới": * Một Listing * Một contact (sau này) * Tạo mới bất kỳ — https://verve-crm.reui.io/contacts như cách tương tự ở reui. Chúng ta cũng có cách mở xem chi tiết một căn tương tự và bổ sung vào bản đồ khuôn và hệ thiết kế.» | phiên tư vấn |
| 2026-11-29 | G-2911-104 | «Dựng ảnh so» | phiên tư vấn |
| 2026-11-29 | G-2911-108 | «Đã thống nhất về lối A từ đầu nên không cần so lại …» kèm yêu cầu rà dùng chung khuôn và luật bố cục trường | phiên tư vấn |
| 2026-11-29 | G-2911-112 | «Nhận» — trả lời câu «Anh nhận khuôn bản nháp và luật trường này, kèm chỗ sửa dòng dưới trạng thái, hay muốn bàn thêm?» | nội dung được nhận: bản rà TV mục 1 (bản nháp là một trạng thái của khuôn hồ sơ căn), mục 2 (mười luật trường T1–T10), mục 4 (khe mới ở phần 8), mục 5 (T5 sửa: dòng dưới trạng thái là «dự án · loại hình», thuộc tính căn hiện thành dòng đọc của phần «Căn»); ảnh `tao-moi-a-so-*.png` @cb03cb1d |
| 2026-11-30 | G-3011-15 | «Mở VP10-4» | phiên giám sát |

## Mười luật trường đã nhận (bản rà TV mục 2c, T5 theo mục 5)

- T1 Nhãn ở đâu. Trong ngăn hồ sơ (đọc, bản nháp, sau này sửa tại chỗ): nhãn TRÁI, cột cố định 96 px dưới 768 px, 112 px từ 768 px — đúng cột của hồ sơ đọc. Trong hộp (FormDialog, «Sửa» của phần — 3g, 3h, 9): nhãn TRÊN, như đang làm.
- T2 Bề rộng ô. Ô chiếm hết cột giá trị; không ô nào tự đặt bề rộng riêng.
- T3 Chiều cao, khoảng cách. Một chiều cao ô cho mọi loại (Input, Select, ô có gợi ý); chạm 44 px dưới 768 px theo `TouchTarget`. Giữa trường: FieldGroup mặc định (20 px); giữa phần: khoảng cách phần của hồ sơ.
- T4 Trường chỉ đọc (khoá vì vai, hay máy đặt): hiện như chữ đọc của khung — không ô xám «tắt», không viền; nếu cần lý do thì một dòng `FieldDescription`. Vai sửa được (Trưởng nhóm) thấy ô chọn ở đúng dòng ấy.
- T5 Ô có gợi ý: trông y như ô nhập thường; danh sách gợi ý là lớp nổi bám ô, không nằm trong thân; chọn xong ô chỉ còn giá trị đã chọn, chi tiết của thứ đã chọn hiện ở các dòng đọc của chính phần chứa ô, như hồ sơ đọc. «Có phải căn này?» là một nhóm trong chính danh sách gợi ý, có tiêu đề nhóm.
- T6 Thứ tự. Theo thứ tự phần của khuôn hồ sơ; trong phần theo thứ tự dòng của hồ sơ đọc; không đẩy trường bắt buộc lên đầu.
- T7 Bắt buộc / không. Không đánh sao; trường không bắt buộc ghi «không bắt buộc» bằng `FieldDescription`.
- T8 Lỗi. Lỗi một trường: `FieldError` ngay dưới ô, thẳng cột giá trị, chữ đã gõ giữ nguyên. Lỗi cả lần gửi: một dòng ngay trên nút đáy (ngăn) hay trên chân hộp.
- T9 Khổ 360. Giữ nhãn trái 96 px; chữ gợi ý và lỗi xuống dòng trong cột giá trị, không tràn sang cột nhãn.
- T10 Số và đơn vị. Theo `Intl vi-VN` của design/language.md: «110,4 m²», không «110.4».

## Lời ở Cổng Phạm vi của lát

(chưa có — thêm nguyên văn khi chủ kho trả lời Hỏi-1, Hỏi-2)
