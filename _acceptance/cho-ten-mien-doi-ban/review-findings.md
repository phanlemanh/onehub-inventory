# Review findings: cho-ten-mien-doi-ban (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hai biến cấu hình mới TEN_MIEN_LAN và TEN_MIEN_CHO_MS không có trong danh sách biến của lệnh lẫn .env.example**
  Người dùng thấy gì: Người trực đọc danh sách biến của lệnh đưa bản lên sẽ không thấy hai biến chỉnh thời gian chờ tên miền. Lệnh vẫn chạy đúng với giá trị mặc định.
  Căn cứ: Hậu quả nhẹ: chỉ là thiếu ghi chú cho người vận hành, không mất dữ liệu, không ảnh hưởng lượt đưa bản, và bổ sung một dòng sau này rất rẻ.
  file: `tools/deploy/len-ban.mjs`
  severity: low
  Đề xuất: known-limits

- **Chú thích của kiemNhanhTenMien hứa luôn trả lan và giay, nhưng hai nhánh đỏ ngay không trả**
  Người dùng thấy gì: Không có hậu quả nào cho người dùng hôm nay; lệnh đưa bản báo đúng ở mọi ca. Chỉ có nguy cơ nhầm cho người sửa mã sau này.
  Căn cứ: Người dùng không thấy gì khác đi, chưa hỏng gì, và nếu nhầm sau này thì lộ ra ngay khi sửa nên không đáng mở việc riêng.
  file: `tools/deploy/len-ban.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hết trần ở ca hai bản cùng commit: dòng đỏ khẳng định «tên miền chưa sang bản mới» dù chính bản mới đang trả lời và mất kết nối cơ sở dữ liệu**
  Người dùng thấy gì: Trong một ca hiếm, khi chính bản mới mất kết nối cơ sở dữ liệu, dòng báo đỏ vẫn nói tên miền chưa sang bản mới. Sổ tay vận hành khi đó dặn chạy lại ngay, nên người trực có thể không xem lỗi của bản mới.
  Căn cứ: Việc lùi bản và báo đỏ vẫn đúng, người trực chạy lại sẽ thấy lỗi lặp lại nên tự gỡ được; ca này hiếm nhưng chỉ dẫn sai có thể làm chậm tìm nguyên nhân một lượt.
  file: `tools/deploy/len-ban.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 — assert «chuỗi có mặt» thay cho quan hệ: số giây ở dòng đỏ hết trần chỉ được kiểm khuôn chữ, không so với giờ thật**
  Người dùng thấy gì: Nếu sau này có người sửa nhầm để dòng đỏ hết trần in số giây giả, bộ kiểm thử vẫn xanh. Hôm nay số giây in ra là đúng.
  Căn cứ: Không ảnh hưởng người dùng hiện tại; chỉ là bộ kiểm thử bắt lỗi kém hơn ở một dòng, và thêm phép so sánh sau này rẻ.
  file: `tools/deploy/deploy.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 — tuyên quét đủ ma trận nhưng không ghim số phần tử: E5 hứa «khẳng định bằng độ dài bảng ca» mà không có assert nào**
  Người dùng thấy gì: Nếu ai đó lỡ bớt một ca khỏi bộ kiểm thử, bộ vẫn xanh và không ai biết đã thiếu. Hôm nay đủ 12 ca.
  Căn cứ: Người dùng không bị ảnh hưởng; rủi ro chỉ là bộ kiểm thử âm thầm yếu đi về sau, và thêm một phép đếm rất rẻ.
  file: `tools/deploy/deploy.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
