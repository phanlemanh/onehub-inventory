# Review findings: loi-dua-ban-noi-dung-loi-goc (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New LOGIN_CHECK_TIMEOUT_MS skips the input check its sibling variables get, and the header does not list it**
  Người dùng thấy gì: Nếu người vận hành đặt giờ chờ đăng nhập thử là số âm, lệnh đưa bản lên có thể treo ở bước kiểm tra vai đăng nhập thay vì báo lỗi. Biến này cũng chưa được ghi trong phần liệt kê biến tuỳ chọn.
  Căn cứ: Chỉ xảy ra khi người vận hành tự gõ một giá trị sai, không mất dữ liệu và bỏ giá trị đó đi là chạy lại được; sửa sau rất rẻ.
  file: `tools/deploy/len-ban.mjs`
  severity: low
  Đề xuất: known-limits

- **New exported identifiers and file names are Vietnamese, against the AGENTS.md language rule**
  Người dùng thấy gì: Một số tên trong mã và tên tệp mới viết bằng tiếng Việt trong khi quy ước kho yêu cầu tiếng Anh. Người dùng cuối không thấy gì khác đi.
  Căn cứ: Không ảnh hưởng hành vi hay dữ liệu, thư mục này đã có sẵn thói quen đặt tên tương tự; đổi tên hàng loạt tốn công hơn nhiều so với lợi ích.
  file: `tools/deploy/so-tay.mjs`
  severity: low
  Đề xuất: wont-fix

- **so-tay reader matches some red lines of the vai-dang-nhap step to two runbook rows, which breaks its own exactly-one-row rule**
  Người dùng thấy gì: Với vài dòng lỗi ít gặp, sổ tay có thể khớp hai hàng cùng lúc nên người vận hành thấy hai lời dặn thay vì một. Các lỗi chính của đợt này vẫn khớp đúng một hàng.
  Căn cứ: Chỉ gây bối rối ở vài lỗi hiếm, lệnh vẫn đỏ và không có dữ liệu nào bị ảnh hưởng; sửa sau là chỉnh chữ sổ tay, rẻ.
  file: `tools/deploy/so-tay.mjs`
  severity: low
  Đề xuất: known-limits

- **evals.yaml lists red directions for E1 and E5 that nothing runs, and one of them cannot happen**
  Người dùng thấy gì: Bản mô tả các phép đo nói sẽ thử hai chiều nhiều hơn thực tế, nên người đọc có thể tưởng độ phủ cao hơn. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ là tài liệu mô tả đo đạc lệch với thực tế, không làm sai hành vi; sửa chữ là việc nhỏ và làm lúc nào cũng được.
  file: `_acceptance/loi-dua-ban-noi-dung-loi-goc/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (fixture written by hand to fit the reader): the E5 runbook match runs on a typed red line, not on the line make deploy prints**
  Người dùng thấy gì: Bài kiểm khớp dòng đỏ của bước vai đăng nhập với sổ tay dùng một dòng gõ tay, nên nếu lệnh đổi chữ dòng đỏ mà sổ tay không đổi theo thì bài kiểm vẫn xanh. Người vận hành có thể gặp dòng lỗi không còn khớp hàng sổ tay nào.
  Căn cứ: Rủi ro chỉ hiện khi sau này có người đổi chữ dòng đỏ, hậu quả là sổ tay lỗi thời chứ không mất dữ liệu; nối bài kiểm vào đầu ra thật là việc vừa phải nên đáng làm riêng.
  file: `tools/deploy/so-tay-loi-goc.test.ts`
  severity: medium
  Đề xuất: new-contract

⚠ Cụm ngoài vùng phủ: 3/5 lỗi rơi vào file không bộ đo nào phủ (tools/deploy/so-tay.mjs, _acceptance/loi-dua-ban-noi-dung-loi-goc/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
