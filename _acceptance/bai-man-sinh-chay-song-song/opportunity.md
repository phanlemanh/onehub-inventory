---
schema_version: 1
slug: bai-man-sinh-chay-song-song
feature: Bộ kiểm sinh từ sổ màn thôi chạy một chuỗi nối đuôi trên một tiến trình, để bộ bài trình duyệt chung trên máy chính về dưới 24 phút
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: CM-2
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng CM-2 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/cum-may-1.md#2c2c6ea822c1b1b3b663005afbba7dd745ec0a10` — chưa có trang: mã CM2
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Bộ kiểm sinh từ sổ màn thôi chạy một chuỗi nối đuôi trên một tiến trình, để bộ bài trình duyệt chung trên máy chính về dưới 24 phút

Vì sao: Một lượt chấm dài trung vị 38 phút và bộ bài trình duyệt chung chiếm khoảng bốn phần năm: 30,6 phút trên máy chính ngày 15/12. Trong 86 giờ của đợt studio khoá chấm bị giữ 51 % thời gian. Buổi đo 14/12 trên máy phụ (12 nhân) thấy một phần ba đồng hồ là mười một nhân chờ một nhân chạy 269 bài nối đuôi, chuỗi 408 giây của bản «hãm CPU» trong bộ kiểm sinh từ sổ màn. Bản vá thử cắt chuỗi ấy ra bốn tệp bài theo nhóm màn: 1585 giây còn 1222 giây (−23 %), không bài nào đỏ, tập bài không đổi. Số trên máy chính chưa đo: 24 phút là số máy phụ nhân 1,16. Chủ kho ngày 2026-12-16, về thứ tự làm việc này trước rồi tới hàng danh sách đường dẫn kèm bản tách: «Đồng ý thứ tự». Hàng này sửa cùng tệp với CM-5 nên đứng trên CM-5

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Trên cùng một commit: bộ bài trình duyệt chung chạy trên máy chính từ 24 phút trở xuống, tập bài trước và sau bằng nhau, không bài nào đỏ; một bài gác đỏ khi có màn trong sổ không thuộc nhóm nào hay thuộc hai nhóm; bài «hãm CPU» xanh ba lượt liền; không bài nào bị bỏ hay nới; số giây của hai cách nằm trong hồ sơ» chưa?
- Kết quả nào là SỐNG: [đề xuất] Trên cùng một commit: bộ bài trình duyệt chung chạy trên máy chính từ 24 phút trở xuống, tập bài trước và sau bằng nhau, không bài nào đỏ; một bài gác đỏ khi có màn trong sổ không thuộc nhóm nào hay thuộc hai nhóm; bài «hãm CPU» xanh ba lượt liền; không bài nào bị bỏ hay nới; số giây của hai cách nằm trong hồ sơ
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Trên cùng một commit: bộ bài trình duyệt chung chạy trên máy chính từ 24 phút trở xuống, tập bài trước và sau bằng nhau, không bài nào đỏ; một bài gác đỏ khi có màn trong sổ không thuộc nhóm nào hay thuộc hai nhóm; bài «hãm CPU» xanh ba lượt liền; không bài nào bị bỏ hay nới; số giây của hai cách nằm trong hồ sơ» khi hết timebox
- Timebox: [đề xuất] 2026-12-27 (mốc Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức)

## Cổng Đáng

Máy hỏi trong phiên sắp mốc lộ trình của Mac Studio (`local_e0d5d6d8-9fad-4581-b85b-b7f235e21fe3`): «Anh cho ghi «build» cả 30 việc, hay chỉ 7 việc của hai mốc «Bản thử» và «Đưa hàng vào» trước?», kèm bảng 30 việc có CM-2. Chủ kho trả lời lúc 2026-12-22T01:30:23Z: «Build cả 30».
