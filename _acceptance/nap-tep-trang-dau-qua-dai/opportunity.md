---
schema_version: 1
slug: nap-tep-trang-dau-qua-dai
feature: Đầu chủ nạp một bảng tính có trang đầu rất dài mà các căn nằm ở trang khác, và vẫn chọn được trang có căn thay vì cả tệp bị từ chối; khi một trang quá dài, câu báo nói đúng trang nào và ngưỡng nào
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-I
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-I của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca`
Mốc: Đưa hàng vào: sàn đưa quỹ hàng vào sản phẩm, lên bản thử rồi bản chính thức để các sàn dùng chính thức — 25/12/2026.

Đầu chủ nạp một bảng tính có trang đầu rất dài mà các căn nằm ở trang khác, và vẫn chọn được trang có căn thay vì cả tệp bị từ chối; khi một trang quá dài, câu báo nói đúng trang nào và ngưỡng nào

Vì sao: Lượt soi của NT-A (mục Ngoài-14) thấy phép đếm sớm của tệp xlsx chỉ đếm trang đầu và từ chối cả tệp khi trang ấy quá 50.000 dòng, dù NT-A đã cho chọn trang khác; câu báo lại nói «hơn 5.000 dòng», sai với ngưỡng vừa áp. Chủ kho chọn «mở hợp đồng mới» cho mục này khi ký Cổng Bằng chứng của NT-A ngày 2026-12-11

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: trang đầu quá dài không làm cả tệp bị từ chối khi tệp còn trang khác vừa ngưỡng; trang quá dài hiện trong danh sách trang với tên và số dòng nhưng không chọn được, kèm lý do; câu báo nói đúng ngưỡng đang áp; tệp không có trang nào vừa ngưỡng vẫn bị từ chối rõ ràng như hôm nay; tệp lớn vẫn được từ chối mà không đọc trọn, màn không treo» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: trang đầu quá dài không làm cả tệp bị từ chối khi tệp còn trang khác vừa ngưỡng; trang quá dài hiện trong danh sách trang với tên và số dòng nhưng không chọn được, kèm lý do; câu báo nói đúng ngưỡng đang áp; tệp không có trang nào vừa ngưỡng vẫn bị từ chối rõ ràng như hôm nay; tệp lớn vẫn được từ chối mà không đọc trọn, màn không treo
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: trang đầu quá dài không làm cả tệp bị từ chối khi tệp còn trang khác vừa ngưỡng; trang quá dài hiện trong danh sách trang với tên và số dòng nhưng không chọn được, kèm lý do; câu báo nói đúng ngưỡng đang áp; tệp không có trang nào vừa ngưỡng vẫn bị từ chối rõ ràng như hôm nay; tệp lớn vẫn được từ chối mà không đọc trọn, màn không treo» khi hết timebox
- Timebox: [đề xuất] 2026-12-25 (mốc Đưa hàng vào: sàn đưa quỹ hàng vào sản phẩm, lên bản thử rồi bản chính thức để các sàn dùng chính thức)

## Cổng Đáng

Máy hỏi trong phiên sắp mốc lộ trình của Mac Studio (`local_e0d5d6d8-9fad-4581-b85b-b7f235e21fe3`): «Anh cho ghi «build» cả 30 việc, hay chỉ 7 việc của hai mốc «Bản thử» và «Đưa hàng vào» trước?», kèm bảng 30 việc có NT-I. Chủ kho trả lời lúc 2026-12-22T01:30:23Z: «Build cả 30».
