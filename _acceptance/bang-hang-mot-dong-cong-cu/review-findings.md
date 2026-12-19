# Review findings: bang-hang-mot-dong-cong-cu (round 2)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E6 and E7 do not list the old tests their commands run, so a change to those tests does not mark the evals stale**
  Người dùng thấy gì: Hành vi trên Bảng hàng không bị ảnh hưởng. Chỉ là nếu sau này ai sửa hai bài thử cũ về nhóm theo Toà, ẩn hiện cột và góc nhìn đã lưu, kết quả xanh cũ của hai phép đo có thể vẫn được giữ, nên một lỗi mới có thể lọt qua không bị phát hiện.
  Căn cứ: Nhẹ với người dùng vì không đổi gì họ thấy, chỉ làm lưới kiểm tra lỏng hơn ở một chỗ; tự lộ ra ở lần chạy đầy đủ kế tiếp và sửa sau rất rẻ.
  file: `_acceptance/bang-hang-mot-dong-cong-cu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **The new 'shown unit code' rule is applied only to the inventory read; other places still name a catalog unit by its bare number (r1)**
  Người dùng thấy gì: Khi một thao tác bị từ chối hoặc tranh chấp, thông báo gọi căn bằng số trần như «0501», trong khi lưới và tiêu đề hồ sơ ghi «A-0501». Người dùng có thể thấy hai tên khác nhau cho cùng một căn.
  Căn cứ: Chỉ là chênh lệch cách gọi tên trong thông báo, không mất hay lộ dữ liệu, người dùng vẫn nhận ra căn; nhưng sửa chạm nhiều chỗ đọc dữ liệu nên nên làm thành việc riêng.
  file: `src/modules/listings/listings-http.ts`
  severity: medium
  Đề xuất: new-contract

- **Shape 2 (fixture written by hand in the exact shape the reader expects): the ⌘K low-rise-twins test builds rows with `findBy` by hand (r1)**
  Người dùng thấy gì: Bài thử gợi ý mã căn của hai căn thấp tầng trùng mã dùng dữ liệu tự dựng, nên nếu cách đọc dữ liệu đổi thì bài vẫn xanh dù tính năng có thể hỏng. Người dùng có thể gặp gợi ý ⌘K sai mà không ai được báo trước.
  Căn cứ: Đây là điểm yếu của bài thử chứ không phải lỗi người dùng đang gặp, không mất dữ liệu, và sửa rẻ khi hồ sơ mã căn được mở lại.
  file: `tests/bang-hang-ma-can-tron-goi-y.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Luật mới «mã căn hiện» chỉ được áp ở một đường đọc; các đường khác của listings vẫn trả số căn trần (r1)**
  Người dùng thấy gì: Khi chuyển căn bị lỗi, thông báo có thể ghi số căn ngắn (như «0501») trong khi bảng ghi mã đầy đủ (như «S1.01-0501»). Người dùng thấy hai cách gọi cho cùng một căn.
  Căn cứ: Chỉ là lệch chữ trong thông báo lỗi hiếm gặp, không mất dữ liệu, người dùng vẫn hiểu được căn nào nên sửa sau cũng được.
  file: `src/modules/listings/listings-http.ts`
  severity: medium
  Đề xuất: known-limits

- **Luật lọc chữ của mọi lưới đổi (coi các loại gạch là một) mà design/behaviors.md chưa ghi (r1)**
  Người dùng thấy gì: Ở các lưới khác như Danh bạ, gõ dấu gạch dài hay ngắn giờ đều khớp nhau, nhưng tài liệu hành vi chưa ghi điều này. Người dùng không bị hại, chỉ là tài liệu chưa theo kịp.
  Căn cứ: Hành vi mới còn dễ dùng hơn trước, không mất dữ liệu, chỉ thiếu một dòng ghi chú nên sửa rẻ và không gấp.
  file: `src/components/candidate/grid-view.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 6 (measures a saved snapshot instead of the tree under test): E10 ui-check opens images that no command of the record makes from the graded commit, at paths that do not exist (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phần chấm giao diện sáng và tối dựa trên ảnh chụp cũ hoặc ảnh không có sẵn, chưa chụp từ bản đang chấm. Có thể bỏ sót lỗi hiển thị ở nền tối.
  Căn cứ: Chỉ ảnh hưởng độ tin của lượt chấm giao diện, không ảnh hưởng người dùng trực tiếp, và người quyết có thể tự xem màn thật khi duyệt.
  file: `_acceptance/bang-hang-mot-dong-cong-cu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative check with no positive control): bai-cu-chi-them.sh reports «no line lost» against a base computed at run time, which becomes empty once BH-2 is in main (r1)**
  Người dùng thấy gì: Phép kiểm «không mất dòng bài cũ» của hàng mã căn đã gộp giờ so một tệp với chính nó nên luôn báo đạt. Người dùng không thấy gì, chỉ là một lưới an toàn cũ không còn tác dụng.
  Căn cứ: Hàng đó đã gộp và ký xong, lỗi chỉ làm một phép kiểm lịch sử vô hiệu, sửa tốn công mà không đổi gì cho người dùng.
  file: `_acceptance/bang-hang-ma-can-tron/rang/bai-cu-chi-them.sh`
  severity: low
  Đề xuất: wont-fix

- **Shape 2 (fixture written by hand in the reader's format): E4 accepts the 145-case run on the mini from a hand-typed summary file (r1)**
  Người dùng thấy gì: Một kết quả chạy 145 bài trên máy khác được ghi tay thành tệp tóm tắt, nên sửa số trong tệp vẫn qua phép kiểm. Người dùng không bị ảnh hưởng, chỉ là bằng chứng kém chắc.
  Căn cứ: Không đụng tới sản phẩm người dùng và có rào chặn bản cũ đi kèm, nên rủi ro thấp và chỉ nên ghi nhận.
  file: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
