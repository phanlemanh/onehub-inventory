# Review findings: cach-ly-don-nhan-dai (round 3)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **chay.sh removes the record lock on every exit, even when this run never held it (differs from the sibling rig)**
  Người dùng thấy gì: Nếu hai lượt chấm chạy gần nhau, một lượt thoát sớm có thể gỡ khoá của lượt kia. Hai lượt khi đó dùng chung thư mục tạm và có thể làm hỏng kết quả của nhau giữa vòng chấm. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ ảnh hưởng công cụ chấm nội bộ, không mất dữ liệu thật, chạy lại vòng chấm là hết, và hiếm khi hai lượt chạy trùng nhau.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **E1's second red check counts any failure of `co`, including a lost connection, as 'database deleted' and passes**
  Người dùng thấy gì: Nếu cơ sở dữ liệu thử nghiệm chết giữa chừng, một phép kiểm của giàn chấm vẫn báo đạt dù chưa đo được gì. Kết quả chấm có thể xanh giả, nhưng sản phẩm thật không bị đụng tới.
  Căn cứ: Chỉ làm một phép kiểm nội bộ có thể xanh giả khi hạ tầng thử chết, không động tới dữ liệu người dùng, và vòng 2 đã chấp nhận ghi vết.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **The lock trap removes a lock this run never took, and a SIGTERM leaves the lock and container behind for up to 30 minutes**
  Người dùng thấy gì: Khi một lượt chấm bị dừng cứng, khoá và cơ sở dữ liệu thử còn sót tới 30 phút và có thể làm lượt chấm sau chờ quá hạn. Đây chỉ là sự cố của khâu chấm, không phải của người dùng sản phẩm.
  Căn cứ: Hậu quả là chậm hoặc đỏ giả ở khâu chấm, không mất dữ liệu thật, chạy lại sau khi khoá hết hạn là tự khỏi.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **E2's green side ignores the vitest exit and never checks that the cases reached the runner**
  Người dùng thấy gì: Nếu bài thử hỏng ngay từ đầu, phép kiểm không phát hiện và vẫn báo xanh vì không có cơ sở dữ liệu nào bị tạo ra. Kết quả chấm có thể xanh giả, sản phẩm thật không bị ảnh hưởng.
  Căn cứ: Chỉ làm kết quả chấm kém chặt, không ảnh hưởng người dùng hay dữ liệu, và có phép kiểm phía đỏ bù một phần.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Step 3 of ten-co-so-nhap reports a 60-second timeout as 'name over 63 not refused', the exact message E4's red side requires**
  Người dùng thấy gì: Trên máy rất chậm, bài thử có thể báo sai lý do thất bại, ghi là không từ chối tên dài trong khi thật ra chỉ hết giờ chờ. Chỉ gây nhầm lẫn khi đọc kết quả chấm.
  Căn cứ: Chỉ xảy ra khi máy quá tải, làm sai lời báo chứ không làm mất dữ liệu, và chạy lại là qua.
  file: `tests/db/cach-ly-hai-luot.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 3, string presence where the promise is a relation: E4's green check greps case names but never checks that each case passed**
  Người dùng thấy gì: Nếu ai đó vô tình tắt một ca thử, phép kiểm vẫn thấy tên ca và báo đạt. Một ca có thể bị bỏ qua mà không ai biết, nhưng sản phẩm thật không bị ảnh hưởng.
  Căn cứ: Chỉ là chỗ lỏng của khâu chấm, cần có người cố ý hoặc vô ý tắt ca mới lộ, không động tới dữ liệu người dùng.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Shape 4, negative assertion with no positive control in the same run: E2's green direction only asserts that no new name appeared**
  Người dùng thấy gì: Phép kiểm chiều xanh chỉ xác nhận không có cơ sở dữ liệu mới, nên nếu bài thử không chạy thì vẫn báo đạt. Kết quả chấm có thể xanh giả, sản phẩm thật không bị ảnh hưởng.
  Căn cứ: Chỉ làm khâu chấm kém chặt, không mất hay lộ dữ liệu, và phía đỏ vẫn chứng minh bài phân biệt được bộ chạy hỏng.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
