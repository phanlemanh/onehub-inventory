## Trong hợp đồng

- **SP-1 / AC-4: kiem-nhanh đọc lại cả khi cửa từ chối vai vì lỗi cách ly, không chỉ khi vai chưa nối được** — `tools/deploy/len-ban.mjs:493` · medium · AC: AC-4
  Regex VAI_CHUA_NOI = /^(sức khoẻ ok khác true \(vai: (?!dat\))|vai nối chưa đạt)/ khớp với MỌI giá trị vai khác «dat». Giá trị vai trong health (src/modules/identity/health.ts) có thể là LoginRoleError.message «cửa từ chối vai nối <vai>: <lý do> — nối bằng quy_hang_login». Đây là lời từ chối của chính cửa SP-1, ví dụ DATABASE_URL trỏ vào vai chủ bảng. Nó cũng có thể là «không đọc được cấu hình» hay «chưa cấu hình cơ sở dữ liệu». Những lý do này là cố định, nhưng kiemNhanhBanMoi vẫn đọc lại 16 lần trong khoảng 4 phút rồi mới đỏ. Vậy là trái AC-4 của card («mọi lỗi khác vẫn dừng ngay ở lần đọc đầu») và trái gap-probe i=4 («chỉ đọc lại khi lỗi thật sự là vai»). Cổng vẫn đỏ, tên miền không đổi, nên SP-1 không bị mở. Nhưng một lỗi cách ly bị xếp vào nhóm «chờ bộ gom kết nối». Sửa: chỉ đọc lại khi vai đúng bằng «không nối được cơ sở dữ liệu», tức ca của sự cố. Thêm một ca «lý do khác» vào mảng `final` trong tools/deploy/deploy.test.ts với vai «cửa từ chối vai nối postgres: …», đòi đỏ ngay và đúng 1 lần đọc. Hiện không ca nào canh lý do này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Sổ tay: hàng kiem-nhanh gộp lời từ chối SP-1 vào lối «đợi 5 phút rồi xoay mật khẩu»**
  Người dùng thấy gì: Khi bản mới bị từ chối vì lỗi cách ly giữa các sàn, sổ tay vẫn khuyên người vận hành đợi rồi xoay mật khẩu, trong khi đúng ra phải báo người giữ kho mã. Người vận hành có thể làm sai bước xử lý lỗi này.
  Căn cứ: Chỉ là lời dặn trong sổ tay, không mất hay lộ dữ liệu, xoay mật khẩu nhầm không phá gì và cổng vẫn đỏ nên bản lỗi không lên được; sửa sau rất rẻ.
  file: `docs/van-hanh/dua-ban-len.md`
  severity: medium
  Đề xuất: known-limits

- **Sổ tay: hàng cach-ly «vai đăng nhập không nối được» còn mô tả hành vi cũ**
  Người dùng thấy gì: Một câu giải thích trong sổ tay về lỗi ở bước kiểm cách ly còn mô tả cách làm cũ. Người đọc có thể hiểu sai vì sao lỗi này xảy ra.
  Căn cứ: Chỉ là lời giải thích sai trong tài liệu, không ảnh hưởng hành vi lệnh hay dữ liệu, và sửa lại sau chỉ mất vài phút.
  file: `docs/van-hanh/dua-ban-len.md`
  severity: low
  Đề xuất: known-limits

- **Thiết kế: chú thích JSDoc của setLoginRolePassword bị tách khỏi hàm của nó**
  Người dùng thấy gì: Một ghi chú về cam kết giữ kín mật khẩu nằm sai chỗ trong mã, nên người đọc mã sau này có thể không thấy ngay. Người dùng cuối không thấy gì khác.
  Căn cứ: Chỉ ảnh hưởng người đọc mã, hành vi giữ kín mật khẩu vẫn đúng và không có dữ liệu nào bị mất hay lộ; chấp nhận và ghi vết là đủ.
  file: `tools/deploy/len-ban.mjs`
  severity: low
  Đề xuất: wont-fix

- **SP-1 / SP-3 / SP-4 product invariants: no violation found (r1)**
  Người dùng thấy gì: Không có lỗi: phép thử đăng nhập mới không đụng dữ liệu công ty và không nới lỏng cách ly giữa các công ty. Không cần làm gì thêm.
  Căn cứ: Đây chỉ là ghi nhận không phát hiện vi phạm, nên không có hậu quả nào cho người dùng để sửa.
  file: `tools/deploy/len-ban.mjs`
  severity: low
  Đề xuất: wont-fix

- **Records: evals.yaml E1 expects the wrong number of sign-in checks (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bảng đo ghi sai số lần kiểm đăng nhập sau hai lần đưa bản liền. Người dùng cuối không thấy gì; chỉ người đọc hồ sơ có thể hiểu nhầm.
  Căn cứ: Chỉ là con số ghi sai trong tài liệu, không mất dữ liệu, không ảnh hưởng bản chạy, sửa sau rất rẻ.
  file: `_acceptance/vai-dang-nhap-khong-dat-lai/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Records: evals.yaml header names the wrong E5 test file and the wrong number of broken copies (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phần đầu của bảng đo chỉ nhầm tên một bài thử và một con số. Người vận hành có thể tìm nhầm tệp, bản chạy không bị ảnh hưởng.
  Căn cứ: Lỗi chú thích, người đọc tự phát hiện được và không gây hại gì cho người dùng.
  file: `_acceptance/vai-dang-nhap-khong-dat-lai/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Records: red-run counts disagree between evals.yaml and the incident page (r1 · tệp đã đổi)**
  Người dùng thấy gì: Trang sự cố và bảng đo nêu hai số khác nhau về số bài thử chạy đỏ khi trả mã cũ. Chỉ gây bối rối khi đọc lại hồ sơ.
  Căn cứ: Là số liệu lịch sử trong tài liệu, không ảnh hưởng người dùng và có thể đo lại, sửa sau rất rẻ.
  file: `wiki/incidents/2026-11-28-ban-that-tu-choi-vai-dang-nhap-sau-dat-lai-mat-khau.md`
  severity: low
  Đề xuất: known-limits

- **Design: a doc comment is now attached to the wrong function (r1)**
  Người dùng thấy gì: Một lời giải thích trong mã nằm nhầm chỗ, nên hàm đặt mật khẩu mất chú thích. Người dùng không thấy gì.
  Căn cứ: Chỉ ảnh hưởng người đọc mã, không gây lỗi chạy, sửa rất nhanh khi tiện.
  file: `tools/deploy/len-ban.mjs`
  severity: low
  Đề xuất: known-limits

- **Tier: high (tools/deploy is a protected path) (r1)**
  Người dùng thấy gì: Thay đổi này đụng vùng được bảo vệ nên phải do chủ mã duyệt gộp, không tự gộp được. Đây là quy trình, không phải sự cố.
  Căn cứ: Là ghi nhận về quy trình duyệt, không có hậu quả nào cho người dùng cần sửa.
  file: `tools/deploy/len-ban.mjs`
  severity: low
  Đề xuất: wont-fix

- **The sign-in check throws away every error, so a deploy can re-set the password, or fail after about four minutes, without saying why (r1)**
  Người dùng thấy gì: Khi kiểm đăng nhập gặp lỗi mạng hay lỗi khác, bước đưa bản có thể đặt lại mật khẩu hoặc dừng sau khoảng bốn phút mà không nói vì sao. Người vận hành khó biết nên làm gì.
  Căn cứ: Không mất dữ liệu và bản vẫn chạy đúng thiết kế, nhưng người vận hành mất thời gian dò lỗi khi sự cố; đáng làm thành việc riêng.
  file: `tools/deploy/len-ban.mjs`
  severity: medium
  Đề xuất: new-contract

- **The E1 expected result in evals.yaml says 2 sign-in checks after two deploys, but the test (and the code) give 3 (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bảng đo nói hai lần kiểm đăng nhập trong khi thực tế là ba. Người dùng không bị ảnh hưởng; chỉ hồ sơ cần chỉnh.
  Căn cứ: Lỗi ghi chép trong tài liệu, không ảnh hưởng bản chạy, sửa sau rất rẻ.
  file: `_acceptance/vai-dang-nhap-khong-dat-lai/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 — assert «chuỗi có mặt» cho lời hứa «khoảng bốn phút», trong khi lời hứa là quan hệ giữa trần mặc định trong mã và lời của sổ tay (r1)**
  Người dùng thấy gì: Không bài thử nào đo thời gian chờ mặc định thật, nên nếu ai đổi con số mà quên sửa sổ tay thì sổ tay vẫn nói bốn phút. Người vận hành có thể chờ không đúng như được dặn.
  Căn cứ: Chỉ sai khi có người đổi số chờ sau này, không mất dữ liệu, và bài thử bổ sung được bất kỳ lúc nào.
  file: `_acceptance/vai-dang-nhap-khong-dat-lai/rang/so-tay.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 — lớp lý do «chỉ vai chưa nối» có hai nhánh, ma trận chỉ đo một (r1)**
  Người dùng thấy gì: Một trong hai trường hợp bản mới chỉ chưa nối được cơ sở dữ liệu chưa có bài thử riêng. Nếu về sau ai làm hỏng nhánh ấy thì sẽ không bị phát hiện ngay.
  Căn cứ: Hành vi hiện đúng và không mất dữ liệu; rủi ro chỉ ở việc phát hiện hồi quy sau này, thêm ca thử sau rẻ.
  file: `tools/deploy/deploy.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 / 5 — rằng so-tay tuyên đo hai chiều, nhưng nhiều điều kiện chỉ có một chiều (r1)**
  Người dùng thấy gì: Một số điều kiện kiểm sổ tay chưa được chứng minh là báo đỏ khi sai. Nếu sổ tay bị sửa nhầm, bài kiểm có thể bỏ sót.
  Căn cứ: Chỉ làm bài kiểm sổ tay kém nhạy, không ảnh hưởng bản chạy hay dữ liệu, dễ tự phát hiện khi đọc lại tài liệu.
  file: `_acceptance/vai-dang-nhap-khong-dat-lai/rang/so-tay.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
