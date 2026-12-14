# Review findings: cach-ly-don-nhan-dai (round 3)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E3 red direction 2 checks only what likePrefix returns, not that namesLike and sessionsLike use it, so the round-2 high fault can come back without any eval going red**
  Người dùng thấy gì: Một lỗi cũ có thể quay lại mà không phép kiểm nào báo đỏ: bài dọn có thể xoá nhầm cơ sở nháp của một lượt chạy khác cùng làn. Lỗi này chỉ xảy ra với bài kiểm thử, không chạm dữ liệu của khách.
  Căn cứ: Hậu quả nhẹ vì chỉ ảnh hưởng cơ sở nháp tạm của bài kiểm thử, không mất dữ liệu thật, và người vận hành xoá lại hoặc chạy lại được; sửa sau cũng không đắt.
  file: `tests/db/cach-ly-hai-luot.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 và 3 (đo chỉ dẫn thay vì đầu ra, và chỉ so một chuỗi trong khi lời hứa là quan hệ): E3 chỉ so chuỗi mà likePrefix trả về, không đo namesLike/sessionsLike thật sự liệt kê và đếm theo tiền tố đúng nghĩa đen**
  Người dùng thấy gì: Phép kiểm chỉ so một chuỗi viết sẵn chứ không chạy thật trên cơ sở dữ liệu, nên không chứng minh được bài dọn không bắt nhầm cơ sở nháp của lượt khác có tiền tố dài hơn. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm bài kiểm thử kém chắc chắn hơn, không mất hay lộ dữ liệu của khách, và có thể bổ sung sau với chi phí thấp.
  file: `tests/db/cach-ly-hai-luot.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (nói cả lớp ký tự nhưng chỉ kiểm một điểm): likePrefix hứa thoát ba ký tự `_`, `%`, `\`, nhưng chỉ một đầu vào có `_` được kiểm**
  Người dùng thấy gì: Bài kiểm thử chỉ thử một ký tự đặc biệt trong ba ký tự được hứa, nên nếu sau này ai bỏ xử lý hai ký tự còn lại thì không ai biết. Thực tế tên cơ sở nháp không chứa hai ký tự đó nên không có ảnh hưởng.
  Căn cứ: Không có hậu quả thực tế vì tên cơ sở nháp không bao giờ chứa hai ký tự này, nên chấp nhận và ghi vết là đủ, không đáng mở việc.
  file: `tests/db/cach-ly-hai-luot.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **chay.sh đặt `trap don EXIT` trước khi giữ khoá, lệch mẫu của hồ sơ anh em; nhánh usage và lượt đang chờ khoá sẽ xoá khoá của lượt khác (r2 · tệp đã đổi)**
  Người dùng thấy gì: Chạy bộ đo sai cách hoặc dừng nó lúc đang chờ có thể xoá khoá của một lượt đo khác đang chạy, làm lượt đó hỏng hoặc chạy chồng. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ ảnh hưởng công cụ nghiệm thu nội bộ, không mất dữ liệu người dùng, chạy lại lượt đo là xong.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **chay.sh không xoá HUONG, CACH_LY_SH, TESTS_DIR, MIGRATIONS_DIR khỏi môi trường người gọi, trong khi tệp bài và bộ chạy đọc chúng. Chiều xanh có thể chạy sai bộ chạy hoặc bỏ qua ca mà vẫn đạt (r2 · tệp đã đổi)**
  Người dùng thấy gì: Nếu máy người chạy còn sót các biến cấu hình cũ, lượt đo có thể báo đạt dù chạy sai bộ chạy hoặc bỏ qua ca. Kết quả nghiệm thu có thể xanh giả.
  Căn cứ: Chỉ xảy ra khi môi trường người chạy bị lẫn, không đụng dữ liệu người dùng, và thêm một dòng làm sạch sau này rất rẻ.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Chiều đỏ 2 của E1 coi lỗi kết nối là 'cơ sở đã bị xoá' nên báo đạt khi không đo được gì (r2 · tệp đã đổi)**
  Người dùng thấy gì: Nếu cơ sở dữ liệu đo bị chết giữa chừng, phép đo vẫn có thể báo đạt dù chẳng đo được gì. Người dùng sản phẩm không thấy gì.
  Căn cứ: Chỉ làm bộ đo kém tin cậy ở chiều đỏ trong tình huống hiếm, không mất dữ liệu, chạy lại là phát hiện.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **E2 chiều xanh có thể đạt khi bài không chạy tới bộ chạy (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phép đo dọn dẹp có thể báo đạt khi bài chưa hề chạy tới chỗ tạo cơ sở. Chỉ ảnh hưởng độ tin cậy của lần nghiệm thu.
  Căn cứ: Hậu quả chỉ là một lần nghiệm thu xanh giả hiếm gặp, không đụng người dùng hay dữ liệu, và dễ phát hiện khi chạy lại.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Bước 3 của ten-co-so-nhap coi hết giờ chờ là 'không bị từ chối' (r2 · tệp đã đổi)**
  Người dùng thấy gì: Khi máy quá chậm, bài có thể báo bộ chạy hỏng dù nó chạy đúng. Chỉ làm lượt kiểm tra đỏ oan, không ảnh hưởng người dùng.
  Căn cứ: Đỏ giả chỉ xuất hiện lúc máy tải nặng, chạy lại là qua, không mất dữ liệu.
  file: `tests/db/cach-ly-hai-luot.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 3 (presence of a string where the promise is a relation): E4's green side greps case names, not that each case passed (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phép đo có thể coi một ca bị bỏ qua là đã đạt vì chỉ tìm tên ca. Nghiệm thu có thể xanh dù một ca không chạy.
  Căn cứ: Chỉ làm bộ đo lỏng hơn mức hứa, không động tới dữ liệu hay người dùng, sửa sau rẻ.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion alone): E2's green side passes on 'no new names' without checking that the cases created any databases (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phép đo dọn dẹp có thể báo đạt chỉ vì không có gì được tạo, chứ không phải vì dọn đúng. Người dùng sản phẩm không ảnh hưởng.
  Căn cứ: Chỉ có thể cho một lần nghiệm thu xanh giả hiếm, không mất dữ liệu, chạy lại và đối chiếu được.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion with no pinned cause): E1's second red side treats any non-zero exit of `cong-cu co` as 'database deleted' (r2 · tệp đã đổi)**
  Người dùng thấy gì: Lỗi kết nối có thể bị đọc nhầm thành việc cơ sở đã bị xoá, nên chiều đỏ báo đúng dù không đo được gì. Chỉ ảnh hưởng độ tin cậy của lần nghiệm thu.
  Căn cứ: Hậu quả nhẹ, chỉ ở công cụ đo nội bộ, không mất dữ liệu người dùng và chạy lại là thấy.
  file: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
