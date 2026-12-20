# Review findings: ngan-goi-hoi-truoc-khi-bo (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The call sheet focuses the missing field but never marks it aria-invalid, unlike the repo's other write forms**
  Người dùng thấy gì: Khi bấm Lưu mà thiếu giá hay ngày, ngăn vẫn nói thiếu gì và đưa con trỏ về ô thiếu, nhưng ô đó không viền đỏ. Khi có hai ô cạnh nhau thì chỉ nhìn con trỏ mới biết ô nào sai.
  Căn cứ: Hậu quả nhẹ: câu báo và con trỏ đã chỉ đúng chỗ, không mất dữ liệu, người dùng tự sửa được ngay; chỉ lệch kiểu với các biểu mẫu khác.
  file: `src/modules/listings/ui/record-parts/call-result.tsx`
  severity: low
  Đề xuất: known-limits

- **Shared call sentences are now taken from call-mode-copy.ts, against that file's stated «one place each» rule**
  Người dùng thấy gì: Hiện người dùng không thấy gì sai. Về sau nếu ai sửa một bản câu chữ mà quên bản kia, chữ nhắc và chữ báo lỗi trong cùng ngăn có thể lệch nhau.
  Căn cứ: Không có hậu quả cho người dùng hôm nay, hai câu đang giống hệt nhau; rủi ro chỉ ở lần sửa chữ sau và dọn lúc đó rẻ.
  file: `src/modules/listings/ui/record-parts/call-result.tsx`
  severity: low
  Đề xuất: wont-fix

- **Câu trả lời lưu về muộn của căn A làm tiêu điểm về sai dòng khi đóng ngăn của căn B ở Hôm nay**
  Người dùng thấy gì: Nếu người dùng rời ngăn căn A lúc đang lưu, mở căn B rồi đóng B trước khi A lưu xong, con trỏ nhảy sang một dòng khác. Người dùng bàn phím hay bộ đọc màn hình bấm Enter tiếp có thể mở nhầm căn để ghi cuộc gọi.
  Căn cứ: Chỉ xảy ra khi thao tác nhanh đúng lúc lưu chưa xong, không mất dữ liệu và người dùng thấy ngăn nhầm nên đóng lại được; sửa cần chạm màn Hôm nay nên tốn hơn mức hại.
  file: `src/modules/listings/ui/record-parts/call-result.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): ca «the rule takes the red button and no other look of the button» không đọc luật CSS nó tuyên bố canh**
  Người dùng thấy gì: Màu chữ nút đỏ hiện đúng, nhưng phép kiểm tự động không bắt được trường hợp ai đó lỡ nới luật màu cho cả các nút khác. Nếu xảy ra, nút thường có thể đổi màu mà không có gì báo đỏ.
  Căn cứ: Hiện chưa có lỗi nào cho người dùng, chỉ thiếu lưới bảo vệ cho lần sửa giao diện sau; nếu lỡ nới thì người dùng chỉ thấy màu nút lệch, không mất dữ liệu.
  file: `tests/nut-do-du-tuong-phan.test.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
