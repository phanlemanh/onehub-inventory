# Review findings: bo-thu-dang-nhap-duoi-tran (round 1)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **make bai-do không chạy lại được bài cơ sở dữ liệu đỏ từ một lượt CI thật: lệnh vitest mang đường dẫn tuyệt đối của máy chạy CI**
  Người dùng thấy gì: Khi một lượt kiểm tra trên mạng đỏ ở phần bài cơ sở dữ liệu, lệnh chạy lại ở máy dãy sẽ không tìm thấy bài nào để chạy. Người dùng thấy bài vẫn đỏ dù đã sửa, phải tự chạy tay.
  Căn cứ: Chỉ ảnh hưởng người làm kho khi chạy lại bài đỏ, không mất dữ liệu và không đến tay khách; có đường chạy tay thay thế, nhưng làm hỏng đúng lời hứa một lệnh chạy lại bài đỏ nên nên sửa trong một việc riêng.
  file: `tools/rerun_red/red_list.mjs`
  severity: medium
  Đề xuất: new-contract

- **Một công cụ còn đọc việc e2e-db (ci-that.mjs) bị gãy sau khi tách việc, dù chú thích trong ci.yml khẳng định mọi chỗ đọc vẫn giữ được**
  Người dùng thấy gì: Phép kiểm tra cũ của hàng trước (có Postgres trên CI) sẽ báo đỏ nếu chạy lại trên các lượt mới, dù sản phẩm không có lỗi. Người kiểm sẽ thấy báo động giả.
  Căn cứ: Không ảnh hưởng người dùng cuối hay dữ liệu, chỉ gây nhiễu khi chạy lại phép kiểm cũ; sửa rẻ nhưng thuộc hồ sơ khác nên tách việc riêng.
  file: `db/scripts/ci-that.mjs`
  severity: medium
  Đề xuất: new-contract

- **Việc tổng e2e-db mang if: always() nên đỏ cả khi quick đỏ hoặc lượt bị huỷ; trước đây việc ấy chỉ bị bỏ qua**
  Người dùng thấy gì: Khi bước kiểm nhanh đã đỏ, sẽ có thêm một dấu đỏ nữa ở bộ thử có đăng nhập. Người xem thấy thêm một dấu đỏ trùng ý, không có lỗi mới.
  Căn cứ: Chỉ là nhiễu hiển thị, không mất dữ liệu, không sai kết quả; hành vi này khớp điều đã ký nên ghi lại là hạn chế đã biết.
  file: `.github/workflows/ci.yml`
  severity: low
  Đề xuất: known-limits

- **Tên tệp, đích make, tên việc CI, định danh và dòng log mới đặt bằng tiếng Việt, trái luật «English, always» của AGENTS.md**
  Người dùng thấy gì: Một số tên tệp và dòng thông báo của công cụ nội bộ viết bằng tiếng Việt không dấu thay vì tiếng Anh. Khách hàng không thấy gì, chỉ người làm kho thấy.
  Căn cứ: Chỉ là quy ước đặt tên, không đổi cách sản phẩm chạy; kho đã có nhiều tiền lệ, và đổi tên sau này tốn công lớn hơn nhiều so với hậu quả.
  file: `db/scripts/bai-do.sh`
  severity: low
  Đề xuất: known-limits

- **bai-do: database-test reruns from a CI run name the runner's absolute path, so they never select a test on a lane**
  Người dùng thấy gì: Khi một lượt kiểm tra trên mạng đỏ ở phần bài cơ sở dữ liệu, lệnh chạy lại ở máy dãy không chọn được bài nào và báo vẫn đỏ. Người dùng không chạy lại được bài đỏ bằng một lệnh như đã hứa.
  Căn cứ: Chỉ ảnh hưởng người làm kho, không mất dữ liệu, có thể chạy tay thay thế; nhưng phá lời hứa chính của hàng nên nên sửa trong một việc riêng sớm.
  file: `tools/rerun_red/red_list.mjs`
  severity: high
  Đề xuất: new-contract

- **bai-do says there are no red tests for a red run whose failed part left no red test in a report (unreadable reports are skipped without a word)**
  Người dùng thấy gì: Khi một phần bị quá giờ hoặc không để lại báo cáo, lệnh chạy lại có thể báo là không có bài đỏ trong khi lượt vẫn đỏ. Người dùng có thể tưởng không cần làm gì.
  Căn cứ: Gây hiểu nhầm nhưng lượt CI vẫn hiện đỏ nên không lọt lỗi ra sản phẩm; người dùng tự nhận ra khi xem lượt, sửa vừa phải.
  file: `db/scripts/bai-do.sh`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): báo cáo Vitest viết tay có `location.line: 12`, trường mà Vitest của kho không ghi ra**
  Người dùng thấy gì: Dòng số hiển thị trong lệnh chạy lại bài vitest đỏ có thể hiện 0 thay vì số dòng thật. Người dùng vẫn chạy lại đúng tệp, chỉ thiếu số dòng.
  Căn cứ: Hậu quả nhẹ, chỉ thiếu thông tin phụ, không mất dữ liệu và không sai bài chạy lại; ghi lại là hạn chế đã biết.
  file: `tests/rerun-red.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (bản chép tay thay cho nguồn): E10 tự giữ một bản chép danh sách chữ Inventory thay vì đọc danh sách của bài ghim**
  Người dùng thấy gì: Nếu sau này thêm một chữ vào danh sách cấm, phép kiểm của hàng này có thể vẫn quét theo danh sách cũ. Hiện hai danh sách đang trùng nhau nên chưa có hậu quả.
  Căn cứ: Chưa gây hại gì và chỉ có thể lệch khi có người sửa danh sách sau này; phép kiểm đó chạy lại được nên không mất dữ liệu.
  file: `_acceptance/bo-thu-dang-nhap-duoi-tran/rang/khong-noi.mjs`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
