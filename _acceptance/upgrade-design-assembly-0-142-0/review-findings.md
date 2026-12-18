## Trong hợp đồng

(không có finding)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Measures leak whole repo clones in the temp folder on every red run: fail() calls process.exit inside try, so finally { clone.remove() } never runs**
  Người dùng thấy gì: Mỗi lần chấm có ca đỏ, máy chấm để lại nhiều bản sao kho trong thư mục tạm, mỗi bản khoảng nửa gigabyte. Người dùng sản phẩm không bị ảnh hưởng, nhưng ổ đĩa máy chấm có thể đầy dần.
  Căn cứ: Chỉ ảnh hưởng máy chấm, không mất hay lộ dữ liệu sản phẩm, và người vận hành tự xoá được các thư mục tạm; sửa rẻ nhưng không đổi kết quả nâng cấp.
  file: `_acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs`
  severity: high
  Đề xuất: known-limits

- **Wiki log line states a decision state change that the record itself rejects (component-manifest from failing to held)**
  Người dùng thấy gì: Nhật ký wiki ghi sai rằng một hàng chuyển từ hỏng sang giữ, trong khi thực tế không đổi. Ai tra nhật ký sau này để hiểu lần nâng cấp sẽ được một câu trả lời sai.
  Căn cứ: Chỉ làm sai một dòng ghi chép nội bộ, không ảnh hưởng người dùng cuối hay dữ liệu, và sửa một dòng rất rẻ nên nên ghi lại để xử lý sau.
  file: `wiki/log/2026-12-12-01-n-ng-c-ng-c-design-assembly-c-a-repo-t-0.md`
  severity: medium
  Đề xuất: known-limits

- **fail() calls process.exit inside try blocks, so finally { clone.remove() } never runs: every red measure leaks a full temp clone of the repo**
  Người dùng thấy gì: Mỗi lần chấm có ca đỏ, máy chấm để lại nhiều bản sao kho trong thư mục tạm. Người dùng sản phẩm không bị ảnh hưởng, nhưng ổ đĩa máy chấm có thể đầy dần.
  Căn cứ: Chỉ ảnh hưởng máy chấm, không mất hay lộ dữ liệu, tự dọn tay được; không đổi kết quả nâng cấp.
  file: `_acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs`
  severity: medium
  Đề xuất: known-limits

- **Wiki log entry says component-manifest moved from FAILING to held, which the record itself measured as false**
  Người dùng thấy gì: Nhật ký wiki nói một hàng đã đổi trạng thái, trong khi phép đo cho thấy không đổi. Người tra lại lịch sử sẽ hiểu sai lần nâng cấp.
  Căn cứ: Chỉ là một dòng ghi chép sai, không ảnh hưởng người dùng hay dữ liệu, sửa rất rẻ.
  file: `wiki/log/2026-12-12-01-n-ng-c-ng-c-design-assembly-c-a-repo-t-0.md`
  severity: low
  Đề xuất: known-limits

- **Shape 2: hand-written fixture for the pictured question; no writer-to-reader round trip and no read through the gate**
  Người dùng thấy gì: Kiểm tra câu hỏi có ảnh chỉ dùng mẫu viết tay, nên nếu phần ghi câu hỏi thật và phần đọc lệch nhau thì phép đo vẫn xanh. Câu hỏi có ảnh thật có thể bị từ chối mà không ai biết trước.
  Căn cứ: Rủi ro chỉ xảy ra khi hồ sơ tham khảo có ảnh được gộp sau này, lúc đó lỗi sẽ lộ ngay và người dùng thử lại được; chưa có câu nào mang khoá mới nên chưa ảnh hưởng ai.
  file: `_acceptance/upgrade-design-assembly-0-142-0/rang/do.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
