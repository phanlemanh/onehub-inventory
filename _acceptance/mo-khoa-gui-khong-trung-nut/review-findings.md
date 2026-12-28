# Review findings: mo-khoa-gui-khong-trung-nut (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **`paths` của E7, E1, E4 và E9 thiếu các tệp bài kiểm mà chính lệnh đo nạp vào, nên bằng chứng cũ không bị báo cũ khi các tệp ấy đổi**
  Người dùng thấy gì: Người dùng chưa gặp gì khác. Rủi ro là về sau phần kiểm thử bị đổi mà kết quả nghiệm thu cũ vẫn được coi là còn đúng, nên một lỗi mới có thể lọt qua mà không ai đo lại.
  Căn cứ: Không đụng màn hình hay dữ liệu của người dùng, chỉ làm yếu việc phát hiện kết quả nghiệm thu đã cũ, nên ghi là hạn chế đã biết.
  file: `_acceptance/mo-khoa-gui-khong-trung-nut/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Thay đổi cách đo thời gian trong bài của hàng NQ-B đi kèm hàng này mà hợp đồng không khai và không phép đo nào của hồ sơ chạy**
  Người dùng thấy gì: Người dùng không thấy gì khác. Một cách đo của tính năng khác đã đổi kèm theo đợt này mà không được khai, và đợt nghiệm thu này không chạy lại nó.
  Căn cứ: Không đổi sản phẩm và không đụng dữ liệu; chỉ cần người ký biết có phần đi kèm chưa được khai và chưa được đợt này chứng minh.
  file: `tests/e2e/mot-khoi-mot-kieu.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): AC-3 hứa ở mọi bề rộng và cỡ chữ, phép đo chỉ có bốn khổ điện thoại, chữ thường**
  Người dùng thấy gì: Trên màn rộng hoặc khi phóng to chữ, chưa có gì tự kiểm rằng nút xác nhận cuộc gọi không hiện đúng chỗ nút «Đóng» vừa đứng. Nếu sau này chỗ đó hỏng, bấm lại có thể ghi một cuộc gọi chưa ai gọi mà không bị phát hiện.
  Căn cứ: Hiện chưa thấy lỗi nào cho người dùng, nhưng nếu hỏng thì dòng ghi cuộc gọi không gỡ được, nên người ký cần biết phần này mới chỉ được đo trên điện thoại cỡ chữ thường.
  file: `tests/e2e/mo-khoa-cho-bam.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): ca «break» của khung tin ghim chuỗi chung của cả hai assertion**
  Người dùng thấy gì: Người dùng không thấy gì khác. Phần tự kiểm rằng không có số điện thoại đầy đủ nào lọt ra trong tin cũ chưa chứng minh chắc chắn là nó đọc tới được các tin ấy.
  Căn cứ: Chưa có số nào bị lộ; đây là độ chặt của một phép tự kiểm liên quan riêng tư, sửa sau được mà không đổi sản phẩm.
  file: `tests/e2e/hop-thu.spec.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/4 lỗi rơi vào file không bộ đo nào phủ (_acceptance/mo-khoa-gui-khong-trung-nut/evals.yaml, tests/e2e/mot-khoi-mot-kieu.spec.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
