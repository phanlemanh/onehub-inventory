# Review findings: nap-tep-ai-de-xuat (round 1)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **src/ai redefines the five custom field kinds instead of having them passed in**
  Người dùng thấy gì: Nếu sau này thêm kiểu trường riêng thứ sáu, máy đoán sẽ chưa biết đề xuất kiểu đó cho tới khi ai đó sửa thêm một chỗ nữa. Hiện nay người dùng không thấy khác biệt nào.
  Căn cứ: Nhẹ: chỉ xảy ra khi có kiểu trường mới, không mất hay lộ dữ liệu, và kiểu cũ vẫn chạy đúng.
  file: `src/ai/column-meaning.ts`
  severity: low
  Đề xuất: known-limits

- **The product system prompt for Claude is written in Vietnamese, against the repo's language rule for AI instructions**
  Người dùng thấy gì: Người dùng không thấy gì khác: câu lý do vẫn hiện bằng tiếng Việt như đã hứa. Chỉ là quy ước viết hướng dẫn cho AI của kho chưa được theo.
  Căn cứ: Không ảnh hưởng người dùng, không mất dữ liệu, chỉ là quy ước nội bộ; sửa được bất cứ lúc nào mà không để lại hậu quả.
  file: `src/ai/column-meaning.ts`
  severity: low
  Đề xuất: wont-fix

- **The account-number mask also hides VND prices and date-times, so the model sees price columns as account numbers**
  Người dùng thấy gì: Cột giá hoặc ngày giờ viết bằng số liền mà ba tầng chưa chắc có thể bị máy đoán nhầm là số tài khoản, nên đề xuất cho những cột này sai hoặc trống. Người dùng chỉ thấy máy không đề xuất gì và vẫn tự chọn được.
  Căn cứ: Vừa: làm giảm ích lợi của máy đoán đúng ở cột giá, nhưng không lộ dữ liệu, không ghi gì khi chưa bấm, và người dùng tự ghép cột được; sửa cần đổi luật che đã ký nên nên làm thành việc riêng.
  file: `src/modules/imports/redact.ts`
  severity: medium
  Đề xuất: new-contract

- **A bug in the guard returns a 500 that the screen drops silently, with only the error name in the log**
  Người dùng thấy gì: Nếu phần kiểm tra đề xuất của máy chủ có lỗi lập trình, màn sẽ lặng lẽ không hiện đề xuất nào và người vận hành khó biết vì sao. Người dùng vẫn đi hết các bước bằng kết quả của ba tầng.
  Căn cứ: Nhẹ với người dùng vì màn vẫn chạy và không mất dữ liệu; chỉ khó chẩn đoán cho người vận hành, và chỉ xảy ra khi có lỗi mã hiếm.
  file: `src/modules/imports/imports-http.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 3: the masking matrix checks that the mark is present, but the promise is that the original text is gone**
  Người dùng thấy gì: Bài kiểm tra che tên và thư điện tử có thể bỏ sót trường hợp chỉ che được một phần, nên một lần sửa sau này có thể làm lộ nửa tên mà bài kiểm tra vẫn xanh.
  Căn cứ: Vừa: không ảnh hưởng người dùng hôm nay, nhưng là lưới an toàn yếu cho dữ liệu người; bổ sung rẻ và tự làm được sau.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: the E1 red check has no pinned message ('leaked: <dạng>', 'unchecked suggestion') and no red run in the log**
  Người dùng thấy gì: Chưa có bằng chứng đã thử tắt phần che dữ liệu hay phần kiểm tra để xem bài kiểm tra có đỏ thật không. Người dùng không thấy gì, nhưng độ tin cậy của lưới an toàn chưa được đo.
  Căn cứ: Vừa: không ảnh hưởng người dùng hôm nay, chỉ là chưa chứng minh được bài kiểm tra bắt lỗi; làm bù sau không tốn nhiều.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: the no-key test asserts only that nothing happened, with no check that this input would cause a call**
  Người dùng thấy gì: Bài kiểm tra trường hợp thiếu khoá có thể xanh mà không thử đúng nhánh thiếu khoá. Người dùng không bị ảnh hưởng.
  Căn cứ: Nhẹ: chỉ là bài kiểm tra chưa chặt, hành vi thật không sai và không có dữ liệu bị đụng tới.
  file: `tests/nap-tep-ai-mot-cua.test.ts`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

(không có)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
