---
schema_version: 1
slug: cot-thu-hai-chi-noi-chon
feature: Đầu chủ thấy cột thứ hai của Bảng hàng chỉ có các khu (Tất cả hàng, dự án rồi toà); trạng thái là dải thẻ ngay trên bảng, góc nhìn đã lưu là nút «Góc nhìn» trên thanh công cụ, và nút gập cột thứ hai làm như mẫu Verve
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build           # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-06T15:11:27Z       # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: IA-3
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng IA-3 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`

Đầu chủ thấy cột thứ hai của Bảng hàng chỉ có các khu (Tất cả hàng, dự án rồi toà); trạng thái là dải thẻ ngay trên bảng, góc nhìn đã lưu là nút «Góc nhìn» trên thanh công cụ, và nút gập cột thứ hai làm như mẫu Verve

Vì sao: Chủ kho 2026-12-04 «chưa hài lòng lắm với cột 2»; phiên IA đo (trang https://claude.ai/artifact/Hup3nqkNqR3EUmCSFHXyUa): ở 1440 danh sách của cột cao 884 px trong khung 836 px và có bốn kiểu mục, trái luật «một kiểu mục, không số» chủ kho chốt ở 2c và 2d. Luật cho cả ứng dụng: cột thứ hai chỉ liệt kê nơi chốn (trang của một mục, khu của một bảng); trạng thái, góc nhìn, nhóm, cột ở trên bảng; màn một trang không có cột thứ hai (VP13 chọn ở Cổng Phạm vi). Chủ kho chọn lối B nguyên văn: «Đồng ý với lối B, một điểm nhỏ nữa trong thanh đóng mở cột 2 ở nút đóng mở, tôi thấy inventory đang lỗi nên dùng luôn của verve.» Lật chỗ hiện của 2c (hành vi lưu và mở lại giữ nguyên) và dời sáu lối tắt trạng thái của 2a; giữ 2d. Nút gập đo ở 1440: Inventory vùng bấm 28 × 28, đưa chuột 2 giây không có chữ nhắc, không kéo đổi bề rộng; Verve 28 × 48, chữ nhắc hiện ngay, kéo mép đổi bề rộng. Lỗi chủ kho thấy chưa tái hiện được

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Ở 360, 414, 1024, 1440, sáng và tối: cột thứ hai của Bảng hàng chỉ có «Tất cả hàng» và từng dự án với các toà, một kiểu mục, không số, không phải cuộn với dữ liệu mẫu ở 1440 × 900; dải thẻ trạng thái trên bảng gồm «Tất cả hàng» và sáu trạng thái, không số, cùng một trạng thái lọc với ô lọc Trạng thái, khớp dải «Đang lọc» và mở lại đúng từ đường dẫn; góc nhìn đã lưu mở từ nút «Góc nhìn» trên thanh công cụ, lưu, đổi tên, xoá và sáng khi đang mở như hàng 2c; nút gập cột thứ hai nằm giữa chiều cao ở mép cột, vùng bấm 28 × 48, đưa chuột thì hiện ngay chữ «Gập cột thứ hai» hay «Mở cột thứ hai», kéo mép đổi bề rộng cột, trạng thái gập giữ qua tải lại; lỗi chủ kho thấy được tái hiện và có bài đỏ trước khi sửa; bài cũ của 2c đổi chỗ đo, không bị bỏ» chưa?
- Kết quả nào là SỐNG: [đề xuất] Ở 360, 414, 1024, 1440, sáng và tối: cột thứ hai của Bảng hàng chỉ có «Tất cả hàng» và từng dự án với các toà, một kiểu mục, không số, không phải cuộn với dữ liệu mẫu ở 1440 × 900; dải thẻ trạng thái trên bảng gồm «Tất cả hàng» và sáu trạng thái, không số, cùng một trạng thái lọc với ô lọc Trạng thái, khớp dải «Đang lọc» và mở lại đúng từ đường dẫn; góc nhìn đã lưu mở từ nút «Góc nhìn» trên thanh công cụ, lưu, đổi tên, xoá và sáng khi đang mở như hàng 2c; nút gập cột thứ hai nằm giữa chiều cao ở mép cột, vùng bấm 28 × 48, đưa chuột thì hiện ngay chữ «Gập cột thứ hai» hay «Mở cột thứ hai», kéo mép đổi bề rộng cột, trạng thái gập giữ qua tải lại; lỗi chủ kho thấy được tái hiện và có bài đỏ trước khi sửa; bài cũ của 2c đổi chỗ đo, không bị bỏ
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Ở 360, 414, 1024, 1440, sáng và tối: cột thứ hai của Bảng hàng chỉ có «Tất cả hàng» và từng dự án với các toà, một kiểu mục, không số, không phải cuộn với dữ liệu mẫu ở 1440 × 900; dải thẻ trạng thái trên bảng gồm «Tất cả hàng» và sáu trạng thái, không số, cùng một trạng thái lọc với ô lọc Trạng thái, khớp dải «Đang lọc» và mở lại đúng từ đường dẫn; góc nhìn đã lưu mở từ nút «Góc nhìn» trên thanh công cụ, lưu, đổi tên, xoá và sáng khi đang mở như hàng 2c; nút gập cột thứ hai nằm giữa chiều cao ở mép cột, vùng bấm 28 × 48, đưa chuột thì hiện ngay chữ «Gập cột thứ hai» hay «Mở cột thứ hai», kéo mép đổi bề rộng cột, trạng thái gập giữ qua tải lại; lỗi chủ kho thấy được tái hiện và có bài đỏ trước khi sửa; bài cũ của 2c đổi chỗ đo, không bị bỏ» khi hết timebox
- Timebox: …
