# Review findings: gia-chua-ro-don-vi (round 4)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Câu riêng của một giá báo «Chưa đọc ra số tiền» dù giá đã được trả lời, khi ô đầu tiên mang chữ ấy nằm ở dòng bị bỏ ra hoặc dòng của căn đã có tin**
  Người dùng thấy gì: Khi nạp tệp, sau khi đã trả lời câu chung, câu hỏi riêng của một giá vẫn có thể báo «Chưa đọc ra số tiền» nếu dòng đầu mang giá ấy bị bỏ ra hoặc là căn đã có tin. Máy vẫn ghi đúng giá theo câu trả lời, nhưng người nạp có thể tưởng chưa xong và gõ lại.
  Căn cứ: Không ghi sai giá và không mất hay lộ dữ liệu, chỉ là dòng chữ gây hiểu lầm ở một trường hợp hẹp, nên ghi thành hạn chế đã biết.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 — Tuyên quét LỚP nhưng chỉ có điểm-case: bảng «Every order…» của giá chào, «thực nhận» và phí môi giới thiếu nhánh phí ngoài khoảng khi chưa ai gõ giá và ở các kết quả cuộc gọi khác; gỡ luật chặn ở đó mà mọi bài vẫn xanh**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì: phí môi giới ngoài khoảng vẫn bị chặn gửi và có báo. Nhưng nếu sau này luật chặn ấy bị hỏng ở vài trường hợp, bài kiểm không phát hiện, và cuộc gọi có thể được gửi mà bỏ mất giá thực nhận vừa gõ.
  Căn cứ: Sản phẩm đang chạy đúng và không mất dữ liệu nào lúc này, chỉ thiếu lưới bắt lỗi cho lần sửa sau, nên ghi lại là đủ để ship.
  file: `tests/gia-chua-ro-don-vi-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
