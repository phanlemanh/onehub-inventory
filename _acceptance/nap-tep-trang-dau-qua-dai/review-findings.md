# Review findings: nap-tep-trang-dau-qua-dai (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Chú thích của EARLY_ROW_LIMIT nói ngược hành vi mới (r1)**
  Người dùng thấy gì: Người dùng không thấy khác gì. Chỉ lời ghi chú cho người làm phần mềm về sau còn tả luật cũ, tức cả tệp bị từ chối khi có trang quá dài.
  Căn cứ: Không ảnh hưởng người dùng và không mất hay lộ dữ liệu, sửa sau rất rẻ, rủi ro duy nhất là người sau hiểu nhầm luật.
  file: `src/modules/imports/read-file.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích bài kiểm mô tả trạng thái tạm đã qua («until this row is wired in») (r1)**
  Người dùng thấy gì: Người dùng không thấy khác gì. Một ghi chú trong phần kiểm thử còn tả trạng thái tạm đã qua, khiến người làm sau có thể tưởng có hai cách đếm đang được đối chiếu.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, sửa sau rẻ và không cần làm gấp.
  file: `src/modules/imports/sheet-rows.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng danh sách dò chỉ phủ một phần): E5 bỏ sót các bài đơn vị nằm cạnh mã của module imports (r1)**
  Người dùng thấy gì: Người dùng chưa thấy lỗi nào. Lượt nghiệm thu không chạy lại một số bài kiểm cũ của Nạp tệp, nên nếu phần đó hỏng thì riêng lượt này không phát hiện.
  Căn cứ: Đây là lỗ hổng của bằng chứng chứ chưa phải lỗi thấy được, không mất hay lộ dữ liệu; nên ghi rõ để người ký biết phạm vi thật đã đo.
  file: `_acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (thiếu đối chứng dương): ca E1 (8) «gói mà phép đếm không đọc được» vẫn xanh khi phép đếm đọc được gói (r1)**
  Người dùng thấy gì: Người dùng chưa thấy lỗi nào. Bài kiểm cho trường hợp tệp không đếm trước được có thể vẫn đạt dù không còn thử đúng trường hợp đó, nên lỗi về sau ở đường này dễ lọt.
  Căn cứ: Chỉ làm yếu khả năng phát hiện lỗi sau này ở một loại tệp hiếm, không mất hay lộ dữ liệu, bổ sung sau rẻ.
  file: `tests/nap-tep-trang-dau.test.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
