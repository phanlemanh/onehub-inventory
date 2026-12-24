---
schema_version: 1
slug: hop-thu-giao-va-quyen
feature: Trưởng nhóm thấy cuộc trò chuyện chưa giao, giao cho một người, và mỗi vai chỉ thấy đúng phần của mình trong Hộp thư
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Phan Le Manh
decided_at: 2026-12-24T10:37:15Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: ZL-3
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng ZL-3 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/zalo-1.md#981cc36aede0037559182937b75f55ccfe89015f` — chưa có trang: mã HT5, mã HT6, mã HT7
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Trưởng nhóm thấy cuộc trò chuyện chưa giao, giao cho một người, và mỗi vai chỉ thấy đúng phần của mình trong Hộp thư

Vì sao: Chủ kho 2026-12-08: «Tài khoản zalo là tài khoản chung của sàn và phân quyền theo lời khuyên». Bảng quyền khuyến nghị ở docs/zalo-inbox/phan-tich.md mục 4. Quyền là lớp khó đảo nên tách khỏi hàng ZL-2

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: đã đạt «Đầu chủ chỉ có «Của tôi»; Trưởng nhóm và Quản trị sàn có thêm «Chưa giao» và «Tất cả»; Đầu khách không vào Hộp thư; cuộc mới mặc định giao cho người giữ căn của chủ nhà ấy; Trưởng nhóm giao lại được và người nhận đọc được cả lịch sử; số lạ nhắn tới vào «Chưa giao» và lưu được thành liên hệ; bàn giao căn thì cuộc trò chuyện đi theo người nhận căn; hai người cùng mở một cuộc thì mỗi người thấy lời báo; mỗi việc (xem, trả lời, ghi chú, giao lại) có dòng trong bảng quyền và máy chủ chặn đúng theo dòng ấy, không chỉ ẩn nút» chưa?
- Kết quả nào là SỐNG: Đầu chủ chỉ có «Của tôi»; Trưởng nhóm và Quản trị sàn có thêm «Chưa giao» và «Tất cả»; Đầu khách không vào Hộp thư; cuộc mới mặc định giao cho người giữ căn của chủ nhà ấy; Trưởng nhóm giao lại được và người nhận đọc được cả lịch sử; số lạ nhắn tới vào «Chưa giao» và lưu được thành liên hệ; bàn giao căn thì cuộc trò chuyện đi theo người nhận căn; hai người cùng mở một cuộc thì mỗi người thấy lời báo; mỗi việc (xem, trả lời, ghi chú, giao lại) có dòng trong bảng quyền và máy chủ chặn đúng theo dòng ấy, không chỉ ẩn nút
- Kết quả nào là CHẾT: chưa đạt «Đầu chủ chỉ có «Của tôi»; Trưởng nhóm và Quản trị sàn có thêm «Chưa giao» và «Tất cả»; Đầu khách không vào Hộp thư; cuộc mới mặc định giao cho người giữ căn của chủ nhà ấy; Trưởng nhóm giao lại được và người nhận đọc được cả lịch sử; số lạ nhắn tới vào «Chưa giao» và lưu được thành liên hệ; bàn giao căn thì cuộc trò chuyện đi theo người nhận căn; hai người cùng mở một cuộc thì mỗi người thấy lời báo; mỗi việc (xem, trả lời, ghi chú, giao lại) có dòng trong bảng quyền và máy chủ chặn đúng theo dòng ấy, không chỉ ẩn nút» khi hết timebox
- Timebox:

## Lời chủ kho ở Cổng Đáng

2026-12-24, lúc 17:37, tại phiên soạn hồ sơ, trả lời chung cho hai thẻ. Nguyên văn: «ZL-3 và ZL-5: có làm, duyệt phạm vi, không đổi câu nào».

Lời ấy quyết có làm hàng ZL-3 và duyệt phạm vi. Nó không nhắc các dòng ngưỡng ở trên, nên lúc ấy các dòng này còn là đề xuất của máy.

## Lời chủ kho ở Cổng Kế hoạch

2026-12-24, lúc 21:26, tại phiên soạn hồ sơ, trả lời chung cho hai thẻ. Nguyên văn: «ZL-3 và ZL-5: duyệt kế hoạch, nhận, không đổi câu nào».

Lời ấy duyệt kế hoạch hàng ZL-3 và các dòng ngưỡng ở trên như máy đề xuất. Nó cũng nhận hai câu hỏi của thẻ ZL-3 theo lối máy khuyên: hộp «Lưu thành liên hệ» bắt chọn loại liên hệ, không điền sẵn; và sau khi sàn đổi số Zalo, người từng bị Trưởng nhóm gạt nhắn lại được khi Zalo chỉ ra họ bằng đúng số đã gọi. Hạn để trống theo đúng thẻ, tới khi chủ kho chia lại mốc.
