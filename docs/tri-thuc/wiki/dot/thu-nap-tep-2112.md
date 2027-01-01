---
loai: dot
ma: [XN1, XN2, XN3, XN4, GK1, GK2, GK3, GV1, GV2, GV3, GV4, XT1, XT2, XT3, CF1, CF2, CF3, SD1, SD2, SD3, SD4, LT1, LT2, LT3, LT4, AT1, AT2]
nguon: [raw/2026-12-21-thu-nap-tep/trich-nhat-ky.md]
cap_nhat: 2026-12-21
---
# Đợt thu-nap-tep-2112: gói bảy việc sau buổi chủ kho thử Nạp tệp

Sáng 21/12/2026 chủ kho tự đi năm bước Nạp tệp trên bản main 847db93a với một tệp thật của sàn (1.515 dòng), trong lúc máy
ghi nhật ký. Máy tổng hợp, rà lại, rồi phê bình thiết kế từng bước bằng tệp mẫu giả. Lúc 10:40 máy hỏi «Chốt gói bảy đề xuất
cuối để đưa vào lộ trình?» và chủ kho trả lời «Chốt cả gói». Sau đó chủ kho gõ «Yêu cầu GS cắt lượt và đồng bộ cùng với Mac
Studio».

Gói nằm ở mục «Phê bình thiết kế» của nguồn: năm việc giao diện theo từng bước, việc 6 là số trên nút «Tiếp», việc 7 là gốc
dữ liệu. Mọi mã dưới đây là việc phát triển; không có việc vận hành nào.

## Màn Xong (XN) — việc 1

Màn Xong dài khoảng 29 màn hình vì liệt từng căn chờ khớp. Nút duy nhất là «Hoàn tác lần nạp tệp», đứng đúng chỗ của «Tiếp»
và «Áp», gỡ ngay không hỏi. Màn không có lối sang Bảng hàng. Luật X1 của `design/behaviors.md` đã buộc hỏi lại trước một việc
gỡ không đảo được, nên phần hỏi lại không cần chủ kho quyết. «Chốt cả gói» chốt «Mở Bảng hàng» là hành động chính của riêng
màn này; câu `decision:primary-action` cho cả kho vẫn mở. Bảng hàng chưa lọc được theo lần nạp: tin có `import_run_id` nhưng
màn không lọc theo đó.

## Ghép cột (GK) — việc 2

Ô «Gọi cột này là … trên bảng» tích sẵn nên một lần nạp đổi nhãn của cả sàn, và tạo trường riêng mới tới gần trần 20 của
ADR-0018 mà người không thấy. Quay lại bước này thì máy gọi AI lại (6–10 giây mỗi lần).

## Giá trị và mã (GV) — việc 3 và việc 6

Tệp thật hỏi 89 câu trên khoảng 10 màn hình, không tiêu đề, không số đếm, câu của hai cột xen nhau; trả lời xong thì thẻ biến
mất và thẻ dưới trượt vào đúng chỗ con trỏ. Chủ kho ở bước này bảy phút và không trả lời câu nào. Số trên nút «Tiếp» không
khớp số câu còn lại.

## Xem trước (XT) và Chọn tệp (CF) — việc 4 và việc 5

Xem trước đếm theo ô (gần 4.000 ô «Cần người») mà vẫn cho Áp; Đầu chủ chỉ báo thiếu sau khi bấm Áp; ô số điện thoại chủ nhà
mang chữ «Giữ nguyên» dù cột ấy bị bỏ. Ở bước chọn tệp, ô thả không trông như nút, xem nhanh nối dòng bằng dấu chấm, và ô lỗi
Excel «#VALUE!» bày trần không lời giải thích.

## Gốc dữ liệu (SD, LT, AT) — việc 7

- SD: bộ dò số điện thoại trong ô đã tách khỏi NT-C ngày 18/12 thành hàng `nap-tep-so-dien-thoai-trong-o`
  (`_acceptance/nap-tep-doc-dung-gia-tri/tach-bo-do.md`), nhưng hàng ấy chưa vào lộ trình. Số điện thoại trong ô chữ vào tin
  như chữ thường. Hàng này đứng trước mọi hàng cho AI đọc chữ tự do.
- LT: Nạp tệp chưa có khung theo loại hình. Cột «dãy» rơi vào trường riêng theo quyết định tạm 11/12 và 16/12, đã hết điều
  kiện khi NT-G giao; rào chặn AI đề xuất Toà cho cột dãy (`isHouseRowHeader`, `src/modules/imports/suggest.ts`) vẫn đứng.
  Không có chỗ nhận loại thấp tầng bằng chữ môi giới (Liền kề), vị trí lô, đất, đường, giá gốc hợp đồng. Nối với NT-D
  (bối cảnh tệp), DT-7 (bộ trường theo loại hình) và DT-8 (đất và đường).
- AT: ghi chú và cột chữ tự do mang pháp lý, tài chính mà AI không được đọc, vì luật gửi che cả ô thành «[chữ]». Cách mở —
  chỉ che từng mẩu cá nhân thay vì cả ô — là câu dữ liệu cá nhân của chủ kho, KHÔNG nằm trong «Chốt cả gói»; hỏi ở Cổng Phạm
  vi của hàng ấy.

## Chỗ có thể đụng Mac Studio

Hàng 12b dùng hộp dán trong module imports; XN muốn đường dán và đường Nạp tệp báo kết quả và hoàn tác cùng một cách. Bộ lọc
theo lần nạp chạm Bảng hàng. Đã báo Studio trên #243 ngày 21/12 trước khi xếp dãy.
