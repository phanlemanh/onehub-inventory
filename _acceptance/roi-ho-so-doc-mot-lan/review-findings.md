# Review findings: roi-ho-so-doc-mot-lan (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): quet-lop.mjs bỏ sót các phép chờ gọi hàm nhập từ tệp khác và mọi lần `click`, trong khi hồ sơ tuyên «đã quét, không thấy»**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Câu «đã quét, không thấy chỗ nào tương tự» rộng hơn phạm vi đã quét thật, nên vẫn có thể còn bài kiểm khác thỉnh thoảng báo đỏ oan và phải chạy lại.
  Căn cứ: Không đụng tới dữ liệu hay màn hình người dùng và chưa chỗ sót nào được chứng là đang đỏ oan, nên chỉ cần ghi rõ lượt quét còn thiếu để người đọc không tin quá vào câu «không thấy».
  file: `_acceptance/roi-ho-so-doc-mot-lan/rang/quet-lop.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp nhưng chỉ có điểm-case): AC-3 hứa thân hàm «không có giờ chờ, không nuốt lỗi, không thử lại», kiem-ham.mjs chỉ dò năm chữ và chỉ một chữ có chiều đỏ**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Phép soi tự động có thể không nhận ra nếu sau này bài kiểm bị làm cho che lỗi hoặc đọc lặp, nên phần lời hứa đó còn phải dựa vào người đọc lại.
  Căn cứ: Đây là chỗ yếu của phép đo chứ không phải lỗi đã thấy trong bản đang chấm, không ảnh hưởng dữ liệu hay người dùng, nên ghi lại làm hạn chế đã biết là đủ.
  file: `_acceptance/roi-ho-so-doc-mot-lan/rang/kiem-ham.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
