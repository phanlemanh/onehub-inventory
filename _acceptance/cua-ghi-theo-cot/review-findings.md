# Review findings: cua-ghi-theo-cot (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Column-privilege scan reports REFERENCES grants, but the shape check forbids declaring them**
  Người dùng thấy gì: Nếu sau này có người cấp quyền tham chiếu theo cột cho vai API, bài kiểm sẽ báo đỏ mà không có cách khai hợp lệ để làm nó xanh. Hiện không có quyền nào như vậy nên người dùng không bị ảnh hưởng.
  Căn cứ: Hiện chưa có quyền nào như thế được cấp nên không ai gặp, và nếu xảy ra thì bài kiểm đỏ ngay chứ không để lọt lặng lẽ; ghi lại là đủ.
  file: `tests/db/bang-quyen.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Check that A's unit link stays unchanged can never fail: every write is rolled back**
  Người dùng thấy gì: Một phép kiểm phụ về việc căn của tin sàn A giữ nguyên không bao giờ đỏ được, nhưng phép đếm dòng đổi và ca qua API vẫn chặn được việc sàn khác đổi căn của tin. Người dùng không bị ảnh hưởng.
  Căn cứ: Việc chặn sàn khác đổi căn vẫn được bảo vệ bởi hai phép kiểm khác nên không có rủi ro mất hay lộ dữ liệu; phần thừa chỉ làm lời mô tả đo hơi quá lời.
  file: `tests/db/bang-quyen.db.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
