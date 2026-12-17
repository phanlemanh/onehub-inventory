# Review findings: adopt-app-frame-and-plugs (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Trang khung app-frame mô tả `AppFrame` và khe `screens`, cả hai không có trong kho; khung đang chạy là `AppShell` với prop `nav`**
  Người dùng thấy gì: Trang hướng dẫn dựng màn nói về một khung tên khác với khung thật của sản phẩm. Người hoặc tác tử đọc trang này có thể tìm sai thành phần và dựng màn sai khung.
  Căn cứ: Hậu quả vừa: chỉ gây nhầm cho người dựng màn sau này, không ảnh hưởng người dùng cuối hay dữ liệu, và sửa trang là việc nhỏ nhưng cần một vòng riêng vì đụng đến phép đo khe.
  file: `design/patterns/app-frame.md`
  severity: medium
  Đề xuất: new-contract

- **Luật «a screen never links to another screen» trong trang khung trái với các màn đang chạy**
  Người dùng thấy gì: Trang hướng dẫn cấm màn dẫn sang màn khác, trong khi nhiều màn đang chạy có liên kết như vậy. Người soát màn theo trang này có thể gỡ nhầm các liên kết đang đúng.
  Căn cứ: Hậu quả vừa: màn hiện tại vẫn chạy đúng, chỉ có nguy cơ người sau làm theo luật sai và gỡ liên kết, nhưng việc đó thấy được khi soát và đảo lại được.
  file: `design/patterns/app-frame.md`
  severity: medium
  Đề xuất: new-contract

- **evals.yaml còn số và tên tệp cũ sau khi đổi số tệp trả lời và thêm ca thử**
  Người dùng thấy gì: Ghi chú trong hồ sơ nghiệm thu còn số bài và tên tệp cũ nên lệch với kết quả chạy thật. Người dùng sản phẩm không bị ảnh hưởng, chỉ người đọc hồ sơ có thể nhầm.
  Căn cứ: Hậu quả nhẹ: chỉ là chữ cũ trong tài liệu nội bộ, không mất dữ liệu, và sửa lại lúc nào cũng được.
  file: `_acceptance/adopt-app-frame-and-plugs/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Trang khung app-frame khai tên khuôn và khe không có trong AppShell, nên phép kiểm khuôn của nhóm này luôn xanh rỗng**
  Người dùng thấy gì: Phép kiểm tự động xem khung có đủ phần bắt buộc thực ra không kiểm gì, nên báo xanh dù chưa đo. Một lỗi về khung sau này có thể lọt qua mà không ai biết.
  Căn cứ: Hậu quả vừa: không ảnh hưởng người dùng hiện nay, chỉ làm mất một lớp bảo vệ về sau, và cần sửa cùng với trang khung nên nên làm trong một việc riêng.
  file: `design/patterns/app-frame.md`
  severity: medium
  Đề xuất: new-contract

- **Phần hướng dẫn của app-frame.md nêu thành phần AppFrame không tồn tại và một luật trái với màn đang chạy**
  Người dùng thấy gì: Trang hướng dẫn nêu một thành phần không có và một luật mà các màn đã duyệt đang vi phạm. Người làm theo có thể tìm sai chỗ hoặc gỡ liên kết đang đúng.
  Căn cứ: Hậu quả vừa: chỉ gây nhầm cho người dựng màn, không mất dữ liệu, thấy được khi soát và sửa gọn trong cùng việc với trang khung.
  file: `design/patterns/app-frame.md`
  severity: medium
  Đề xuất: new-contract

- **Kỳ vọng chiều đỏ của E2 ghim sai tên tệp trả lời sau khi đánh số lại**
  Người dùng thấy gì: Hồ sơ nghiệm thu nêu sai tên tệp trong thông báo lỗi mong đợi, nên người đối chiếu từng chữ sẽ thấy lệch. Sản phẩm không bị ảnh hưởng.
  Căn cứ: Hậu quả nhẹ: chỉ là tên tệp cũ trong tài liệu hồ sơ, người đọc tự nhận ra được và không mất gì.
  file: `_acceptance/adopt-app-frame-and-plugs/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): năm nhánh lỗi của kiem.mjs chưa từng thấy đỏ, trong đó bốn nhánh là vế của AC-2**
  Người dùng thấy gì: Một số phép kiểm của hồ sơ chưa được thử xem có báo đỏ khi sai, nên có thể xanh dù thiếu. Hôm nay nội dung vẫn đúng, nhưng lỗi sau này có thể lọt qua.
  Căn cứ: Hậu quả vừa nhưng chỉ ở tương lai: không ảnh hưởng người dùng hiện nay, và có thể bổ sung ca thử bất cứ lúc nào.
  file: `_acceptance/adopt-app-frame-and-plugs/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 6 (đo cây khác thay vì cây đang kiểm): E7/shape chỉ đọc hai commit ghim cứng, không đọc HEAD được giao**
  Người dùng thấy gì: Phép kiểm phạm vi thay đổi chỉ nhìn vào hai mốc cố định chứ không nhìn trạng thái hiện tại, nên thay đổi thêm về sau không bị phát hiện. Hôm nay kết quả vẫn đúng với những gì đã giao.
  Căn cứ: Hậu quả nhẹ đến vừa: giới hạn này đã được ghi công khai trong hợp đồng, không làm mất dữ liệu và có thể đo lại trên cây hiện tại khi cần.
  file: `_acceptance/adopt-app-frame-and-plugs/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi có mặt thay vì quan hệ): phép đo rules xanh cả khi gạch đầu dòng cấm dùng kỹ năng**
  Người dùng thấy gì: Phép kiểm chỉ xem tên kỹ năng có mặt trên dòng, chưa phân biệt câu bảo dùng với câu cấm dùng. Nếu ai đó viết ngược nghĩa thì kiểm vẫn xanh.
  Căn cứ: Hậu quả nhẹ: hôm nay câu chữ đúng, nguy cơ chỉ xảy ra nếu có người sửa ngược nghĩa về sau và người soát có thể thấy ngay.
  file: `_acceptance/adopt-app-frame-and-plugs/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): phép đo audit chỉ đòi dòng P3 KHÔNG chứa đường dẫn app-shell.tsx**
  Người dùng thấy gì: Phép kiểm chỉ xem một dòng báo cáo không còn nhắc đường dẫn khung, nên có thể xanh dù khung chưa thật sự được nhận, hoặc đỏ nhầm. Hôm nay kết quả vẫn phản ánh đúng.
  Căn cứ: Hậu quả nhẹ: không ảnh hưởng người dùng, chỉ làm phép kiểm kém tin cậy ở vài tình huống hiếm, và chưa dựng lại được lỗi đỏ nhầm.
  file: `_acceptance/adopt-app-frame-and-plugs/rang/kiem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (thông điệp ghim không đúng hoặc không đủ): expected của E2 nêu thông điệp không ca nào in, ca «old row changed» không ghim dòng nào đổi**
  Người dùng thấy gì: Hồ sơ nghiệm thu nêu một thông báo lỗi mà không ca thử nào in ra, và một ca thử chưa chỉ rõ dòng nào bị sửa. Chỉ ảnh hưởng người đọc hồ sơ, không ảnh hưởng người dùng sản phẩm.
  Căn cứ: Hậu quả nhẹ: chỉ là chữ lệch và độ chặt của ca thử trong tài liệu nội bộ, không mất dữ liệu, sửa sau rẻ.
  file: `_acceptance/adopt-app-frame-and-plugs/evals.yaml`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
