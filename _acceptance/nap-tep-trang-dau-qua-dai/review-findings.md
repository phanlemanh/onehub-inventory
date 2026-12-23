# Review findings: nap-tep-trang-dau-qua-dai (round 4)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Chú thích của EARLY_ROW_LIMIT nói ngược hành vi mới (r3)**
  Người dùng thấy gì: Người dùng không thấy khác gì. Một ghi chú dành cho người làm phần mềm vẫn tả luật cũ, tức cả tệp bị từ chối khi có trang quá dài.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, và đã được chọn ghi là hạn chế đã biết ở Cổng Bằng chứng ngày 23/12.
  file: `src/modules/imports/read-file.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích bài kiểm tả trạng thái tạm đã qua; countValueRows không còn nơi gọi nào trong mã sản phẩm (r3)**
  Người dùng thấy gì: Người dùng không thấy khác gì. Một ghi chú trong phần kiểm thử còn tả trạng thái tạm đã qua, có thể khiến người làm sau tưởng đang đối chiếu hai cách đếm.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, và đã được ghi là hạn chế đã biết.
  file: `src/modules/imports/sheet-rows.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình, không đối chứng dương): ca «no name is borrowed» xanh dù trang dài không bị loại (r3)**
  Người dùng thấy gì: Người dùng chưa thấy lỗi nào. Bài kiểm cho việc không lấy tên cột từ trang quá dài vẫn đạt dù không thử được điều đó, nên lỗi về sau ở chỗ này dễ lọt.
  Căn cứ: Chưa thấy hại cho người dùng hay dữ liệu; rủi ro chỉ là một lỗi tương lai ở trường hợp hẹp không bị bài kiểm bắt.
  file: `tests/nap-tep-trang-dau.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): E6 đòi «không in dòng lệch:» trong khi phép chấm không đo được tệp nào của hàng (r3)**
  Người dùng thấy gì: Người dùng chưa thấy lỗi nào. Bước kiểm bố cục màn đạt mà không thật sự đo được tệp giao diện nào của phần này, nên không nên coi nó là bằng chứng rằng bố cục đúng khuôn.
  Căn cứ: Không đụng tới dữ liệu, và giới hạn nằm ở công cụ chấm chứ không ở màn người dùng thấy.
  file: `_acceptance/nap-tep-trang-dau-qua-dai/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (thiếu đối chứng dương): ca E1 (8) «gói mà phép đếm không đọc được» vẫn xanh khi phép đếm đọc được gói (r3)**
  Người dùng thấy gì: Người dùng chưa thấy lỗi nào. Bài kiểm cho tệp mà máy không đếm trước được vẫn đạt dù tệp thử đếm được, nên lỗi về sau ở loại tệp hiếm này dễ lọt.
  Căn cứ: Chỉ ảnh hưởng loại tệp hiếm, không lộ hay mất dữ liệu, và đã được ghi là hạn chế đã biết.
  file: `tests/nap-tep-trang-dau.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng danh sách dò chỉ phủ một phần): E5 bỏ sót bài đơn vị nằm cạnh mã của module imports (r3)**
  Người dùng thấy gì: Người dùng chưa thấy lỗi nào. Lượt nghiệm thu không chạy lại một số bài kiểm cũ của Nạp tệp, nên riêng lượt này không phát hiện nếu phần đó hỏng.
  Căn cứ: Bộ kiểm chung của kho vẫn chạy các bài ấy, và hạn chế này đã được ghi nhận ở Cổng Bằng chứng.
  file: `_acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
