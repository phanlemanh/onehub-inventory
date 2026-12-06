## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **e6.sh moves to the root of whatever repo it is called from, not its own repo, and still exits 0 when that lookup fails**
  Người dùng thấy gì: Nếu ai đó chạy bước kiểm bài ghim từ một thư mục khác kho này, nó có thể báo xanh trong khi thật ra đã kiểm nhầm bản khác. Chạy đúng từ kho này thì kết quả vẫn đúng.
  Căn cứ: Hậu quả nhẹ vì chỉ xảy ra khi chạy sai chỗ, không làm mất hay lộ dữ liệu, người chạy tự tránh được bằng cách chạy từ đúng kho, và sửa sau vẫn rẻ.
  file: `_acceptance/e2e-main-only/rang/e6.sh`
  severity: medium
  Đề xuất: known-limits

- **luat-cham.json stops at the round-2 commit, so the newest commit is not covered**
  Người dùng thấy gì: Bản ghi kiểm xem có chạm luật sản phẩm chưa tính đến commit mới nhất. Người dùng cuối không thấy gì khác đi.
  Căn cứ: Commit mới chỉ đổi tài liệu và một tập lệnh kiểm, không chạm luật sản phẩm nào, nên nguy cơ rất thấp và chạy quét lại lúc nào cũng được.
  file: `_acceptance/e2e-main-only/luat-cham.json`
  severity: low
  Đề xuất: known-limits

- **two_way.py reads the live rulesets with unchecked gh calls instead of the checked reader rules.py already has (r2)**
  Người dùng thấy gì: Nếu việc đọc luật nhánh từ GitHub lỗi (mất mạng, hết quyền), bộ kiểm vẫn đỏ nhưng báo sai nguyên nhân: nói là bản thử hỏng thay vì nói không đọc được GitHub. Người chạy có thể mất thời gian đi tìm sai chỗ.
  Căn cứ: Không có kết quả xanh giả và không mất dữ liệu; chỉ thông báo lỗi gây hiểu nhầm, chạy lại khi mạng ổn là hết, và bộ kiểm này chỉ dùng nội bộ lúc chấm.
  file: `_acceptance/e2e-main-only/rang/two_way.py`
  severity: low
  Đề xuất: known-limits

- **Job e2e giữ các bước chỉ dành cho PR, nay không bao giờ chạy, và vẫn lưu cache trên main mà không ai đọc lại (r1)**
  Người dùng thấy gì: Mỗi lần gộp vào nhánh chính vẫn ghi thêm một bản lưu tạm không ai dùng lại, và người đọc quy trình có thể hiểu nhầm cách dùng lại lượt xanh. Không ảnh hưởng đến việc gộp hay kết quả kiểm.
  Căn cứ: Hậu quả nhẹ, chỉ lãng phí chút dung lượng và gây khó hiểu cho người đọc; không mất dữ liệu, không ảnh hưởng người dùng, dọn sau rẻ và đã được hợp đồng ghi là việc riêng.
  file: `.github/workflows/ci.yml`
  severity: low
  Đề xuất: known-limits

- **Chú thích BEHIND_CHECK trong github_setup.py không còn đúng với e2e (r1)**
  Người dùng thấy gì: Lời giải thích trong công cụ cài đặt GitHub mô tả sai cách bài kiểm trình duyệt bị bỏ qua. Người đọc có thể hiểu sai rủi ro, nhưng hành vi thật không đổi.
  Căn cứ: Chỉ là lời chú thích sai, không gây mất hay lộ dữ liệu cho người dùng; sửa sau rất rẻ, chỉ cần đổi một đoạn chữ.
  file: `tools/github_setup.py`
  severity: low
  Đề xuất: known-limits

- **Shape 5: claims a whole class of filters is absent but checks only a fixed word list (r1)**
  Người dùng thấy gì: Phép kiểm xác nhận bộ bài trình duyệt không bị lọc chỉ dò một số từ khoá quen thuộc, nên cách lọc viết khác đi có thể lọt mà vẫn báo xanh. Hiện chưa có lọc nào như vậy.
  Căn cứ: Hiện không có bài nào bị bỏ sót nên người dùng chưa chịu hậu quả; rủi ro chỉ xuất hiện nếu ai đó sau này cố tình lọc theo cách lạ, và nâng cấp phép kiểm sau này không đắt.
  file: `_acceptance/e2e-main-only/rang/suite.py`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
