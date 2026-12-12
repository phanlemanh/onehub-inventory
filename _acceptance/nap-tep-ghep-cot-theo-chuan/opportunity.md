---
schema_version: 1
slug: nap-tep-ghep-cot-theo-chuan
feature: Đầu chủ ghép cột bằng cách trả lời «sản phẩm cần biết gì, lấy từ cột nào» với giá trị ví dụ, máy đã đoán sẵn theo giá trị và cột lạ tự thành trường riêng, nên lần đầu chỉ còn vài câu hỏi
owner: phanlemanh@gmail.com
stage: discovery              # discovery | decided | archived
decision:         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-B
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-B của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca` — chưa có trang: mã GH1, mã GH2, mã GH3, mã GH4, mã GH5, mã GH6
Mốc: chưa gắn — việc này chưa thuộc mốc nào của kế hoạch; gắn nó vào một mốc, hoặc ghi vì sao chưa.

Đầu chủ ghép cột bằng cách trả lời «sản phẩm cần biết gì, lấy từ cột nào» với giá trị ví dụ, máy đã đoán sẵn theo giá trị và cột lạ tự thành trường riêng, nên lần đầu chỉ còn vài câu hỏi

Vì sao: Màn hôm nay nhận ra 3 trên 19 cột của tệp thật và bày 16 câu «Tên cột lạ». Chủ kho chọn lối C trong ba lối bày ghép cột của mẫu bấm được («Chốt như mẫu», 09/12); hai chỗ sót chủ kho nhận («Nhận cả hai»): một thứ nằm ở nhiều cột, và lần sau sàn đổi vài cột

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Bước ghép cột hỏi theo trường chuẩn, khoảng tám dòng, mỗi dòng có giá trị ví dụ; máy đoán cột theo giá trị (giá, phân khu, ngày, chọn một, có/không) khi tên cột không ra; cột hỏng tên lấy tên ở trang khác cùng dạng; cột lõi không có tự thành trường riêng kiểu máy đoán, trong rào ADR-0018 (20 trường, 30 lựa chọn), phần dư giữ chữ gốc và nói rõ; toà, tầng, căn ở ba cột được ghép thành mã căn; mẫu nhập khớp một phần thì chỉ hỏi cột mới; cột hồ sơ chủ nhà vẫn gói riêng, không nhập; trên bộ tệp thử có đáp án tỉ lệ cột đúng đạt ngưỡng trình ở Cổng Phạm vi, không ô nào mất; không dùng AI ở hàng này» chưa?
- Kết quả nào là SỐNG: [đề xuất] Bước ghép cột hỏi theo trường chuẩn, khoảng tám dòng, mỗi dòng có giá trị ví dụ; máy đoán cột theo giá trị (giá, phân khu, ngày, chọn một, có/không) khi tên cột không ra; cột hỏng tên lấy tên ở trang khác cùng dạng; cột lõi không có tự thành trường riêng kiểu máy đoán, trong rào ADR-0018 (20 trường, 30 lựa chọn), phần dư giữ chữ gốc và nói rõ; toà, tầng, căn ở ba cột được ghép thành mã căn; mẫu nhập khớp một phần thì chỉ hỏi cột mới; cột hồ sơ chủ nhà vẫn gói riêng, không nhập; trên bộ tệp thử có đáp án tỉ lệ cột đúng đạt ngưỡng trình ở Cổng Phạm vi, không ô nào mất; không dùng AI ở hàng này
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Bước ghép cột hỏi theo trường chuẩn, khoảng tám dòng, mỗi dòng có giá trị ví dụ; máy đoán cột theo giá trị (giá, phân khu, ngày, chọn một, có/không) khi tên cột không ra; cột hỏng tên lấy tên ở trang khác cùng dạng; cột lõi không có tự thành trường riêng kiểu máy đoán, trong rào ADR-0018 (20 trường, 30 lựa chọn), phần dư giữ chữ gốc và nói rõ; toà, tầng, căn ở ba cột được ghép thành mã căn; mẫu nhập khớp một phần thì chỉ hỏi cột mới; cột hồ sơ chủ nhà vẫn gói riêng, không nhập; trên bộ tệp thử có đáp án tỉ lệ cột đúng đạt ngưỡng trình ở Cổng Phạm vi, không ô nào mất; không dùng AI ở hàng này» khi hết timebox
- Timebox: …
