# Review findings: xlsx-sinh-lenh-con-treo (round 1)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **deflateInChild's doc comment still says a temporary directory is removed, but the code writes and removes a single file**
  Người dùng thấy gì: Một dòng ghi chú trong mã còn nói «thư mục tạm» trong khi thực tế là «tệp tạm». Người dùng sản phẩm không thấy gì, chỉ người đọc mã có thể hiểu nhầm đôi chút.
  Căn cứ: Chỉ là chữ trong ghi chú, không ảnh hưởng người dùng và không làm mất dữ liệu; sửa thì rẻ nhưng không đáng mở việc riêng.
  file: `tests/fixtures/nhap-excel/xlsx-sinh.ts`
  severity: low
  Đề xuất: wont-fix

- **A failure to write the temporary file is reported as a failed child deflate with 'signal unknown'**
  Người dùng thấy gì: Khi không ghi được tệp tạm (ví dụ hết chỗ trống), thông báo lỗi của bài kiểm nói sai nguyên nhân là lệnh con bị ngắt. Người chạy bài kiểm sẽ mất thêm thời gian tìm đúng lỗi, nhưng lỗi vẫn hiện ra và không bị nuốt.
  Căn cứ: Chỉ làm thông báo lỗi dễ gây hiểu nhầm trong tình huống hiếm; không mất dữ liệu, người chạy tự đọc phần nguyên nhân phía sau là biết.
  file: `tests/fixtures/nhap-excel/xlsx-sinh.ts`
  severity: low
  Đề xuất: known-limits

- **e5.mjs leaves its .acceptance-runs folder behind when the vitest report cannot be read**
  Người dùng thấy gì: Khi bước chấm đỏ vì không đọc được báo cáo, một thư mục tạm trong vùng chạy thử bị bỏ lại trên máy. Người dùng sản phẩm không bị ảnh hưởng, chỉ tốn chút chỗ trên máy chấm.
  Căn cứ: Chỉ để lại rác nhỏ ở thư mục đã bị git bỏ qua, chỉ khi lượt chấm đã đỏ; tự xoá tay được và không mất dữ liệu.
  file: `_acceptance/xlsx-sinh-lenh-con-treo/rang/e5.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (the pinned message is not really pinned): chieu-do.mjs finds the message in the source line vitest echoes back, not in the failure**
  Người dùng thấy gì: Phép thử «bản hỏng phải đỏ đúng lý do» có thể xanh nhầm khi ca đỏ vì một lý do lân cận. Hậu quả là bộ chấm có thể tin quá mức rằng thông điệp lỗi đúng như hứa.
  Căn cứ: Chỉ làm lỏng độ chặt của phép chứng minh trong bộ chấm, không ảnh hưởng người dùng sản phẩm; thực tế ca vẫn đỏ ở chính chỗ được ghim nên rủi ro thấp.
  file: `_acceptance/xlsx-sinh-lenh-con-treo/rang/chieu-do.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion with no positive control): isAlive(timeout.pid) === false in AC-1 can never go red**
  Người dùng thấy gì: Một dòng kiểm tra rằng tiến trình con đã chết luôn xanh nên không bắt thêm được lỗi nào. Người dùng không bị ảnh hưởng; bài kiểm chỉ thừa một phép đo vô hại.
  Căn cứ: Điều khẳng định vẫn đúng nên không có hại cho người dùng; phép kiểm thừa không gây mất dữ liệu và sửa không đem lại bảo vệ thêm đáng kể.
  file: `tests/xlsx-sinh-gioi-han.test.ts`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

(không có)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
