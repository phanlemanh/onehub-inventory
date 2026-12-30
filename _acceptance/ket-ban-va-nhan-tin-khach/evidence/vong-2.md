# Vòng chấm hai: `df6e0e00a`, máy ghi TRƯỢT vì một lệnh đỏ do tệp dựng cũ trên máy phụ

Giờ Việt Nam, ngày 30/12/2026.

## Diễn biến

| Giờ | Việc |
| --- | --- |
| 14:47 | Mở lượt trên `d79fc6eed`; 14:48 dừng theo lệnh giám sát để ghép nhánh chính. Mới xong E11, mã 0. Không phải một vòng, không có kết luận. |
| 14:56 | Mở vòng hai trên `df6e0e00a`, chạy lại trọn, không mang gì từ vòng một. |
| 15:07:52 | Một phiên khác lấy nhánh chính mới về Studio: `origin/main` từ `9f1141ce3` sang `8782e7c2d`. Cây chấm và nền so sánh `489baef78` không đổi. |
| 15:14:50 | Mất điện, ba máy khởi động lại. Đã xong E3, E4, E10U, E11, E13, E14, E16, đối chứng nền và ba người soát. |
| 16:48 | Nối lại đúng lượt ấy, cùng commit. Kết quả đã xong được giữ; chín phép dở chạy lại từ đầu. |
| 17:49 | `make check` đỏ, mã 2, ở Mini M6. |
| 18:44 | `make e2e`: 3.564 bài đạt, 0 đỏ. |
| 18:52 | Vòng xong. Máy ghi trượt. |

## Kết quả

- 17 phép E1 tới E16 và E10U: mã 0. `npm run build`, `make e2e`: mã 0.
- `make check`: mã 2, ở bước kiểm kiểu. Bốn lỗi TS2307, cả bốn trong `.next/types/validator.ts`, trỏ tới `messaging/buyers`, `messaging/conversations/[id]/listings`, `messaging/sent/[entry]`, `messaging/sent`. Bốn đường ấy không có ở `df6e0e00a`; `messaging/sent` có ở `262e0da77` của hàng khác. Các bước sau kiểm kiểu chưa chạy.
- Lần dựng của chính vòng này sinh lại tệp ấy lúc 17:49:46. Soi lại: 111 đường dẫn, 0 đường không có tệp.

## Chạy lại thế nào

Chủ kho gõ ngày 21/12/2026: «Luật 48 mục 3 áp cho đỏ do hạ tầng». Mục ấy cho chạy lại phép đo đỏ vì lỗi hạ tầng, có nêu «.next cũ», không tính vòng. Bộ công cụ không chạy lẻ được một bộ chung, nên lượt kế chạy trọn ba bộ chung và ba người soát, giữ kết quả các phép đã đạt. Sổ máy đánh số lượt ấy là 3; nó không tính vào trần ba vòng.

## Hai điểm trong hợp đồng, kiểm chéo giữ

Bộ công cụ không mang điểm trong hợp đồng sang lượt sau, nên ghi ở đây. Người kiểm chéo là tác tử độc lập, đọc mã, không chạy lại trên cơ sở dữ liệu.

| Điểm | Tiêu chí | Mức | Người kiểm chéo nói |
| --- | --- | --- | --- |
| Người vừa là Đầu chủ vừa là Đầu khách nhắn trước cho người vừa mua vừa có căn, cuộc mới chỉ có dòng họ viết và chưa gắn phía: bấm «Xong» bị từ chối, màn báo sai là khách vừa nhắn thêm | AC-8 | vừa | không bác được; phạm vi hẹp, không lộ dữ liệu. Người soát đã chạy lại trên Postgres riêng |
| Trưởng nhóm gắn nhầm phía rồi mở lại cuộc thì có thể không thấy trình đơn sửa, khi khách từng là chủ nhà qua hai lần gộp | AC-12 | vừa; người kiểm chéo cho là thấp | không bác được; ca biên, chỉ thiếu trình đơn, không lộ dữ liệu |

Cả hai chưa sửa. Giám sát chọn ghi thành hạn chế để chủ kho quyết ở Cổng Bằng chứng.

## Lượt chạy lại, số 3 trong sổ máy: `27ce00dd6`, ĐẠT

- Trước khi mở: dựng lại một lần ở Mini M6 trên đúng `27ce00dd6`; 111 đường dẫn trong `.next/types/validator.ts`, 0 đường không có tệp.
- Mở 18:58, xong 20:04. `27ce00dd6` chỉ thêm tệp hồ sơ so với `df6e0e00a`; mã, bài kiểm và phép đo y nguyên.
- 17 phép giữ kết quả của vòng hai. Chạy lại: `make check` mã 0 (19:08), `npm run build` mã 0, `make e2e` mã 0 (20:02; 3.564 bài đạt, 0 đỏ, 0 lần tải tệp hỏng).
- Ba người soát không nêu điểm nào, nhưng ở lượt này họ chỉ xem tệp đổi từ `df6e0e00a`, tức tệp hồ sơ. Lần đọc trọn mã là ở vòng hai.
- `make check` xanh lại trên cùng mã khớp với nguyên nhân đã ghi: tệp dựng cũ, không phải mã.
