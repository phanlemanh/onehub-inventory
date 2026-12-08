# Review findings: migrate-doc-so-duoi-tai (round 3)

## Trong hợp đồng

(không có finding nào map được vào AC)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Default per-run pid label means a hard-killed untagged run's scratch databases are never reclaimed, which contradicts the contract's own assumption**
  Người dùng thấy gì: Nếu một lượt kiểm tra bị tắt cưỡng bức giữa chừng, các cơ sở dữ liệu nháp của nó nằm lại trên máy chủ kiểm thử và không lượt sau nào dọn. Chúng chiếm chỗ dần nhưng không ảnh hưởng kết quả kiểm tra.
  Căn cứ: Chỉ làm đầy dần máy chủ kiểm thử dùng chung, không mất dữ liệu thật và người vận hành xoá tay được; hiếm xảy ra nên chưa đáng sửa trong vòng này.
  file: `db/scripts/cach-ly.sh`
  severity: medium
  Đề xuất: known-limits

- **migrate-so-thieu test mixes two default Postgres ports: its own (5581) and the one scratchDb uses (5563)**
  Người dùng thấy gì: Khi chạy bài kiểm tra này tay mà không đặt cổng, hai ca trong cùng tệp có thể nói chuyện với hai máy chủ dữ liệu khác nhau và cho kết quả sai. Trên CI và khi chạy qua bộ chạy chuẩn thì không gặp.
  Căn cứ: Chỉ ảnh hưởng người chạy thủ công thiếu cấu hình, tự thấy ngay và chạy lại được; không chạm dữ liệu người dùng.
  file: `tests/db/migrate-so-thieu.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Scratch databases left by a killed untagged run are never reclaimed, so the contract's SIGKILL assumption is false and the leaks build up unseen**
  Người dùng thấy gì: Các lượt kiểm tra bị dừng đột ngột hoặc dọn không thành công để lại cơ sở dữ liệu nháp trên máy chủ kiểm thử, và việc này không báo lỗi nên khó nhận ra. Chúng tích tụ dần nhưng không làm sai kết quả kiểm tra.
  Căn cứ: Hậu quả nhẹ, chỉ tốn chỗ trên máy chủ kiểm thử và dọn tay được; sửa cho trọn cần thêm cơ chế nhận biết lượt đã chết nên nên ghi lại thành hạn chế đã biết.
  file: `db/scripts/cach-ly.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ma trận viết trước / số assert = số phần tử, mẫu P105): bộ đếm hàng của E2 tăng vô điều kiện nên `expect(rows).toBe(3)` luôn đúng**
  Người dùng thấy gì: Phép đếm số hàng trong bài kiểm tra này luôn cho kết quả đúng nên không chứng minh được gì thêm. Từng hàng vẫn được kiểm riêng nên không có lỗi nào bị bỏ sót hiện nay.
  Căn cứ: Không ảnh hưởng người dùng và không làm lọt lỗi hiện tại; chỉ là một phép kiểm thừa, sửa tốn công hơn lợi ích.
  file: `tests/db/cach-ly-hai-luot.db.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
