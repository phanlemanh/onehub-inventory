---
schema_version: 1
slug: nap-tep-doc-dung-gia-tri
feature: Đầu chủ nạp tệp và thấy giá, ngày và số viết kiểu Việt được đọc đúng, còn giá lệch xa, ô bị Excel đổi thành ngày, số điện thoại hay địa chỉ lọt vào ô khác và mã căn trùng trong tệp đều mang dấu «cần người» ở bản xem trước
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Phan Le Manh
decided_at: 2026-12-17T00:27:57Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-C
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-C của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca` — chưa có trang: mã GT4, mã GT5, mã GT6, mã GT7
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ nạp tệp và thấy giá, ngày và số viết kiểu Việt được đọc đúng, còn giá lệch xa, ô bị Excel đổi thành ngày, số điện thoại hay địa chỉ lọt vào ô khác và mã căn trùng trong tệp đều mang dấu «cần người» ở bản xem trước

Vì sao: Ngày kiểu Việt và số điện thoại lọt ô nằm trong bảy chỗ sót chủ kho nhận ở giải pháp Nạp tệp («Nhận cả hai», 09/12); giải pháp chủ kho chốt «Chốt như mẫu» (09/12). Lượt cắt 17/12 (chủ kho: «Đồng ý cách cắt») tách hàng NT-C làm ba: hàng này giữ phần đọc giá trị không cần hỏi người (GT4–GT7), ít màn nhất nên đi trước; hỏi theo nhóm và từ điển của sàn sang NT-C2, tách ô nhiều nghĩa sang NT-C3

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Giá hiểu là tỷ khi phần lớn giá trị của cột trong 1–100; giá lệch xa và ô bị Excel đổi thành ngày mang dấu cần người, không tự chia; 07/05 đọc là 7 tháng 5, «8,5» là tám phẩy năm; số điện thoại hay địa chỉ lọt vào ô khác được dò theo dạng giá trị và mang dấu cần người; mã căn trùng trong tệp thành một căn hai tin với dấu cần người ở xem trước; không ô nào mất; trên bộ tệp thử có đáp án, mọi ô giá, ngày và số đọc đúng đáp án» chưa?
- Kết quả nào là SỐNG: [đề xuất] Giá hiểu là tỷ khi phần lớn giá trị của cột trong 1–100; giá lệch xa và ô bị Excel đổi thành ngày mang dấu cần người, không tự chia; 07/05 đọc là 7 tháng 5, «8,5» là tám phẩy năm; số điện thoại hay địa chỉ lọt vào ô khác được dò theo dạng giá trị và mang dấu cần người; mã căn trùng trong tệp thành một căn hai tin với dấu cần người ở xem trước; không ô nào mất; trên bộ tệp thử có đáp án, mọi ô giá, ngày và số đọc đúng đáp án
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Giá hiểu là tỷ khi phần lớn giá trị của cột trong 1–100; giá lệch xa và ô bị Excel đổi thành ngày mang dấu cần người, không tự chia; 07/05 đọc là 7 tháng 5, «8,5» là tám phẩy năm; số điện thoại hay địa chỉ lọt vào ô khác được dò theo dạng giá trị và mang dấu cần người; mã căn trùng trong tệp thành một căn hai tin với dấu cần người ở xem trước; không ô nào mất; trên bộ tệp thử có đáp án, mọi ô giá, ngày và số đọc đúng đáp án» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)
