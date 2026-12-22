# Review findings: loi-luat-zalo-cua-san (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Quyết định 0066 vẫn ghi Accepted và «SP-3 nay là …» dù 0096 đã thay câu ấy**
  Người dùng thấy gì: Trang quyết định cũ về luật bấm gửi vẫn tự ghi là đang hiệu lực. Ai đọc trang ấy trước có thể tưởng Quản trị sàn chưa được nối Zalo của sàn.
  Căn cứ: Chỉ gây nhầm cho người đọc tài liệu nội bộ, không lộ hay mất dữ liệu và không đổi gì trên sản phẩm; hợp đồng đã chủ ý để yên trang cũ, và đánh dấu đã bị thay về sau rất rẻ.
  file: `wiki/decisions/0096-loi-luat-zalo-cua-san.md`
  severity: low
  Đề xuất: known-limits

- **E1, E2, E3, E5 đọc decisions.jsonl nhưng `paths` không khai tệp ấy**
  Người dùng thấy gì: Nếu sau này sổ ghi lời chủ kho có thêm câu trả lời mới, hệ thống nghiệm thu không tự nhắc đo lại lời luật. Kết quả đạt cũ có thể vẫn hiện như còn đúng.
  Căn cứ: Người dùng sản phẩm không bị ảnh hưởng và không lộ hay mất dữ liệu; rủi ro chỉ xảy ra khi sổ được ghi thêm, và bổ sung khai báo về sau rất rẻ.
  file: `_acceptance/loi-luat-zalo-cua-san/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **do.mjs thoát 0 mà không đo gì khi được gọi qua đường dẫn có symlink**
  Người dùng thấy gì: Nếu ai đó chạy phép đo lời luật qua một lối tắt tới thư mục, nó im lặng và trông như đã đạt dù chưa đo gì. Cách chạy đang dùng trong nghiệm thu không gặp chuyện này.
  Căn cứ: Hậu quả nhẹ vì chỉ xảy ra với cách gọi không dùng trong nghiệm thu, người chạy thấy được là không có dòng kết quả nào, không chạm dữ liệu người dùng và sửa về sau rất rẻ.
  file: `_acceptance/loi-luat-zalo-cua-san/rang/do.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
