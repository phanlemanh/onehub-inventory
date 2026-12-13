# Review findings: nang-kit-3-8-0

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The high-tier settings change shares a pull request with 32 other files**
  Người dùng thấy gì: Thay đổi cài đặt máy nằm chung một PR với nhiều tệp khác, trái quy tắc nên đi riêng. Chủ kho vẫn là người quyết định gộp nên không có thay đổi nào tự đi vào mà không được duyệt.
  Căn cứ: Hậu quả nhẹ vì chủ kho vẫn tự tay gộp và đã có tiền lệ cùng kiểu; chỉ cần ghi lại câu trả lời của chủ kho, không mất dữ liệu.
  file: `.claude/settings.json`
  severity: low
  Đề xuất: known-limits

- **ci-run pickRun may pick a run that the CI concurrency group cancelled, so E11 shows a hard red instead of exit 2 (not finished)**
  Người dùng thấy gì: Khi kiểm tra kết quả CI sau khi đẩy nhánh, công cụ có thể báo đỏ nhầm trong lúc lần chạy thật chưa xong. Chạy lại sau khi CI kết thúc sẽ cho kết quả đúng.
  Căn cứ: Hậu quả nhẹ: chỉ báo đỏ giả tạm thời, không che giấu lỗi thật, và người dùng chạy lại là hết.
  file: `_acceptance/nang-kit-3-8-0/rang/ci-run.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 3 (a relation between values reduced to one value): E14 compares the scan's record count with the count it passed in**
  Người dùng thấy gì: Phép kiểm số hồ sơ được quét có thể không bao giờ báo đỏ khi quét sót một hồ sơ trên cây thật. Một hồ sơ bị bỏ qua có thể không bị phát hiện bởi phép đo này.
  Căn cứ: Hậu quả vừa: có thể bỏ lọt một hồ sơ không được quét mà không báo, nhưng các kiểm tra khác vẫn chạy và sửa sau cũng không đắt.
  file: `_acceptance/nang-kit-3-8-0/rang/dot-and-scope.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 3 (a relation between values reduced to one value): E7 checks that the number of cards built equals the list the cards were built from**
  Người dùng thấy gì: Việc đếm số thẻ đã dựng luôn khớp vì so một danh sách với chính nó, nên không cảnh báo thêm được gì. Việc so từng thẻ vẫn chạy bình thường.
  Căn cứ: Hậu quả nhẹ vì phép so từng thẻ thật vẫn có hiệu lực; chỉ là một lớp đếm thừa không bảo vệ gì.
  file: `_acceptance/nang-kit-3-8-0/rang/signed-cards.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture in the reader's format): E11 ci-run builds the gh run list output by hand**
  Người dùng thấy gì: Bài thử của công cụ đọc kết quả CI dùng dữ liệu giả tự viết nên chưa chứng minh nó đọc đúng dữ liệu thật của GitHub. Nếu định dạng thật khác, lỗi chỉ lộ ra khi chạy thật sau khi đẩy.
  Căn cứ: Hậu quả nhẹ vì lỗi nếu có chỉ làm công cụ báo đỏ và lộ ra ngay khi chạy thật, không mất dữ liệu.
  file: `_acceptance/nang-kit-3-8-0/rang/two-way.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 6 (hard-coded root): settings.measure reads the base from repoRoot() and ignores the root argument**
  Người dùng thấy gì: Công cụ so cài đặt có thể so nhầm cây nếu sau này ai đó gọi nó với một thư mục khác. Hiện chưa có trường hợp nào xảy ra.
  Căn cứ: Chưa gây hậu quả thật với người dùng và chỉ xuất hiện nếu đổi cách gọi, nên chi phí sửa không đáng ngay.
  file: `_acceptance/nang-kit-3-8-0/rang/settings.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
