# Review findings: khai-niem-dat-duong-dia-chi (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E11 (cot-danh-muc.sh) exits 0 when the column matrix comes back empty or incomplete**
  Người dùng thấy gì: Phép kiểm các cột mới của danh mục có thể báo xanh dù không kiểm được cột nào, nếu bước đọc bảng đối chiếu hỏng. Dữ liệu thật của người dùng không bị ảnh hưởng, chỉ là một lần chấm có thể xanh giả.
  Căn cứ: Chỉ làm lần chấm tin cậy kém khi bước đọc hỏng, không làm mất hay lộ dữ liệu của ai, và bài kiểm cột khác của danh mục vẫn chạy song song nên khó lọt lỗi thật.
  file: `_acceptance/khai-niem-dat-duong-dia-chi/rang/cot-danh-muc.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): E4 đọc danh sách PUBLIC_UNIT_FIELDS, mà publicUnit không dựng đầu ra từ danh sách ấy**
  Người dùng thấy gì: Phép kiểm số nhà không lên trang khách chỉ đọc danh sách khai báo, không đọc thứ trang khách thật sự hiện. Nếu sau này ai đó thêm số nhà vào trang khách mà quên sửa danh sách, phép kiểm vẫn xanh.
  Căn cứ: Hàng này không đổi trang khách nên hiện chưa có số nhà lộ ra, nhưng nếu lỗi xảy ra ở hàng sau thì lộ dữ liệu nội bộ cho khách, nên nên ghi rõ giới hạn để các hàng sau phải tự đo đầu ra thật.
  file: `_acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): giới hạn «chỉ phần bộ trường / chỉ dòng mới» của các ngoại lệ AC-8 chỉ được đo trên một tệp**
  Người dùng thấy gì: Hai tệp được phép đổi một phần có thể bị đổi cả phần ngoài phạm vi mà phép kiểm vẫn xanh. Người dùng không thấy gì thay đổi, chỉ là ranh giới của hàng này được giữ lỏng hơn lời hứa.
  Căn cứ: Không ảnh hưởng người dùng cuối và người duyệt thay đổi vẫn thấy được khi đọc bản so sánh, nên rủi ro nhẹ, có thể siết sau mà không tốn nhiều.
  file: `_acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi có mặt trong khi lời hứa là quan hệ): E1 kiểm vòng đời «later trỏ DT-5» bằng tìm chuỗi con trong JSON**
  Người dùng thấy gì: Phép kiểm chỉ tìm chữ DT-5 ở đâu đó trong phần vòng đời của dự án chờ khớp, chưa kiểm từng thao tác đều ghi là để sau. Nếu khai thiếu một thao tác thì phép kiểm vẫn có thể xanh.
  Căn cứ: Chỉ là ghi chú nội bộ cho hàng sau, không đụng tới dữ liệu hay màn nào của người dùng, và hàng DT-5 sẽ phải đọc lại phần này nên sai sót sẽ lộ ra rất sớm.
  file: `_acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: wont-fix

- **Migration 055 uses `add column if not exists`, unlike the pattern in 033 (r1)**
  Người dùng thấy gì: Nếu danh mục đã có sẵn một cột trùng tên nhưng sai kiểu hoặc thiếu ràng buộc, bước cập nhật cơ sở dữ liệu sẽ lặng lẽ bỏ qua thay vì báo lỗi. Với các cột mới này thì chưa có cột nào như vậy, nên người dùng hiện chưa gặp gì.
  Căn cứ: Chỉ là lệch nếp viết so với lần trước, chưa gây sai dữ liệu nào, và chỉ xảy ra nếu có cột trùng tên được thêm tay từ trước, một tình huống rất hiếm.
  file: `db/migrations/055_dat_duong_danh_muc.sql`
  severity: low
  Đề xuất: known-limits

- **E12 (hai-chieu): the line the script prints is longer than the line evals.yaml pins (r1)**
  Người dùng thấy gì: Dòng kết quả của một phép tự kiểm dài hơn dòng đã ghi trong hồ sơ, nên người chấm so từng chữ có thể tưởng nhầm là lệch. Người dùng sản phẩm không thấy gì thay đổi.
  Căn cứ: Chỉ là lệch chữ trong tài liệu chấm, không ảnh hưởng dữ liệu hay màn nào của người dùng, và người chấm tự sửa được trong một dòng.
  file: `_acceptance/khai-niem-dat-duong-dia-chi/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1, đo chỉ dẫn thay vì đầu ra: E4 đọc hằng PUBLIC_UNIT_FIELDS, nhưng hàm dựng trang khách không đọc hằng này (r1)**
  Người dùng thấy gì: Phép kiểm hiện chỉ xem danh sách các trường được phép, chưa xem trang khách thật sự phát ra gì. Nếu sau này ai đó thêm số nhà thẳng vào trang khách mà không sửa danh sách, phép kiểm vẫn báo xanh và số nhà có thể lộ ra khách.
  Căn cứ: Hậu quả nếu xảy ra là lộ dữ liệu nội bộ ra khách và khó rút lại, nhưng hiện chưa có chỗ nào thêm số nhà vào trang khách, và hàng này không được đụng mã trang khách nên cần một việc riêng.
  file: `_acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 4, chỉ có vế âm, thiếu đối chứng dương: E11 chỉ thử giá trị bị từ chối, không thử giá trị hợp lệ được nhận (r1)**
  Người dùng thấy gì: Phép kiểm cột danh mục chỉ thử rằng giá trị sai bị từ chối, chưa thử rằng giá trị đúng được nhận. Một ràng buộc quá chặt, từ chối cả giá trị hợp lệ, vẫn có thể qua mà không ai biết cho tới khi nhập dữ liệu thật.
  Căn cứ: Cột chưa có dữ liệu nhập vào, nên lỗi nếu có sẽ hiện ngay lần nhập đầu tiên và sửa bằng một lần cập nhật sau, không mất dữ liệu.
  file: `_acceptance/khai-niem-dat-duong-dia-chi/rang/cot-danh-muc.sh`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
