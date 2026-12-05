---
schema_version: 1
slug: trong-chan-khung-chu-trinh-duyet
feature: "Quản trị sàn và Đầu chủ gặp danh sách trống, chân khung, ô chọn tệp và câu lỗi nói đúng lời sản phẩm: trống thì biết vì sao và thêm ở đâu, nút lưu ở cuối khung bên phải ở mọi khổ, không chữ nào của trình duyệt lọt lên màn"
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build   # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-04T23:14:33Z   # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: VP13
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng VP13 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`

Quản trị sàn và Đầu chủ gặp danh sách trống, chân khung, ô chọn tệp và câu lỗi nói đúng lời sản phẩm: trống thì biết vì sao và thêm ở đâu, nút lưu ở cuối khung bên phải ở mọi khổ, không chữ nào của trình duyệt lọt lên màn

Vì sao: Audit sổ thiết kế so với màn thật ngày 2026-12-04 (trang «Lệch hệ design 04/12», https://claude.ai/artifact/Tr3GrQQvpCHu4Una9hdEXz): 6 trong 11 điểm lệch không hàng chuẩn hoá nào gánh, nằm ở Lớp của sàn, Nạp tệp và Thành viên, ngoài vùng tệp của VP12, VP10-3, VP10-4, VP11-2, VP11-3. Chủ kho 2026-12-04: «Mở hàng mới». Lệch theo sổ: trống mời «Tải lại» (empty-state-actions), «Lưu» của Thuế phí sang trái ở 360 px (commit-place-by-container), «Choose File · No file chosen» trên Nạp tệp (labels), ô Email trống báo «chưa đúng khuôn» (error-copy). Hai việc sổ chưa có quyết định, chọn ở Cổng Phạm vi: cột thứ hai khi màn không có mục con, trang «Không tìm thấy trang» trong App Shell. Xếp sau VP12. Chủ kho 2026-12-04 duyệt gom các quyết định còn chờ: «Duyệt cả theo khuyên»: hàng nhận thêm hai chỗ sửa: nút gửi trong hộp mời của Thành viên đổi chữ đầu khác «Mời» (nút mở giữ «Mời người»), và nút trình đơn, nút tìm ở thanh trên, nút đầu màn trên điện thoại lên 44 px (phép đo ở VP12). Lời khuyên cho hai câu của Cổng Phạm vi: màn một trang không có cột thứ hai (IA-3, trang https://claude.ai/artifact/Hup3nqkNqR3EUmCSFHXyUa); trang «Không tìm thấy trang» nằm trong App Shell (trang https://claude.ai/artifact/GJALkFWNHP4zYgMmuq6mBZ). Audit lượt hai 2026-12-04 (cùng trang https://claude.ai/artifact/Tr3GrQQvpCHu4Una9hdEXz): ở Thuế phí, bấm «Thêm khoản» thì dòng mới viền đỏ và hiện «Đặt tên cho khoản.» ngay, trái errors-after-input (lỗi chỉ hiện sau khi gửi), câu lỗi không gắn vào ô; vùng thông báo đọc «Notifications alt+T» (labels). Chủ kho 2026-12-04: «Ghi vào hai hàng»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Ở 360, 414, 1024, 1440, sáng và tối: danh sách trống của Lớp của sàn nói vì sao trống và cách thêm, không nút «Tải lại» khi không có lỗi; nút lưu của chân khung (Thuế phí) ở cuối bên phải mọi khổ; ô chọn tệp của Nạp tệp không hiện chữ nào của trình duyệt, chữ lấy từ từ điển nhãn; ô bắt buộc để trống báo «chưa gõ», khác câu sai khuôn; cột thứ hai và trang «Không tìm thấy trang» theo lối chủ kho chọn ở Cổng Phạm vi; mỗi điều có một bài đo trên màn đỏ khi phá, và dòng sổ thiết kế của nó trỏ tới bài đo ấy; nút gửi trong hộp mời của Thành viên không bắt đầu bằng «Mời», chữ lấy từ bảng nhãn, nút mở vẫn là «Mời người»; ở 360 và 414 nút trình đơn, nút tìm và nút đầu màn cao và rộng ít nhất 44 px; ở Thuế phí, bấm «Thêm khoản» không làm dòng mới báo lỗi trước khi bấm «Lưu», và câu lỗi khi có được gắn vào ô để trình đọc màn hình đọc; vùng thông báo có tên đọc lấy từ bảng nhãn, không còn «Notifications alt+T»» chưa?
- Kết quả nào là SỐNG: [đề xuất] Ở 360, 414, 1024, 1440, sáng và tối: danh sách trống của Lớp của sàn nói vì sao trống và cách thêm, không nút «Tải lại» khi không có lỗi; nút lưu của chân khung (Thuế phí) ở cuối bên phải mọi khổ; ô chọn tệp của Nạp tệp không hiện chữ nào của trình duyệt, chữ lấy từ từ điển nhãn; ô bắt buộc để trống báo «chưa gõ», khác câu sai khuôn; cột thứ hai và trang «Không tìm thấy trang» theo lối chủ kho chọn ở Cổng Phạm vi; mỗi điều có một bài đo trên màn đỏ khi phá, và dòng sổ thiết kế của nó trỏ tới bài đo ấy; nút gửi trong hộp mời của Thành viên không bắt đầu bằng «Mời», chữ lấy từ bảng nhãn, nút mở vẫn là «Mời người»; ở 360 và 414 nút trình đơn, nút tìm và nút đầu màn cao và rộng ít nhất 44 px; ở Thuế phí, bấm «Thêm khoản» không làm dòng mới báo lỗi trước khi bấm «Lưu», và câu lỗi khi có được gắn vào ô để trình đọc màn hình đọc; vùng thông báo có tên đọc lấy từ bảng nhãn, không còn «Notifications alt+T»
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Ở 360, 414, 1024, 1440, sáng và tối: danh sách trống của Lớp của sàn nói vì sao trống và cách thêm, không nút «Tải lại» khi không có lỗi; nút lưu của chân khung (Thuế phí) ở cuối bên phải mọi khổ; ô chọn tệp của Nạp tệp không hiện chữ nào của trình duyệt, chữ lấy từ từ điển nhãn; ô bắt buộc để trống báo «chưa gõ», khác câu sai khuôn; cột thứ hai và trang «Không tìm thấy trang» theo lối chủ kho chọn ở Cổng Phạm vi; mỗi điều có một bài đo trên màn đỏ khi phá, và dòng sổ thiết kế của nó trỏ tới bài đo ấy; nút gửi trong hộp mời của Thành viên không bắt đầu bằng «Mời», chữ lấy từ bảng nhãn, nút mở vẫn là «Mời người»; ở 360 và 414 nút trình đơn, nút tìm và nút đầu màn cao và rộng ít nhất 44 px; ở Thuế phí, bấm «Thêm khoản» không làm dòng mới báo lỗi trước khi bấm «Lưu», và câu lỗi khi có được gắn vào ô để trình đọc màn hình đọc; vùng thông báo có tên đọc lấy từ bảng nhãn, không còn «Notifications alt+T»» khi hết timebox
- Timebox: …
