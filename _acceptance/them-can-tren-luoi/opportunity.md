---
schema_version: 1
slug: them-can-tren-luoi
feature: "Đầu chủ thêm căn ngay trên Bảng hàng như Sheet ở máy tính: gõ mã vào dòng trống cuối bảng (ô mã có gợi ý, Enter rồi xuống dòng kế), hoặc dán nhiều dòng dưới đáy bảng qua bước xem trước"
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build           # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-06T15:11:27Z       # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 12b
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 12b của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`

Đầu chủ thêm căn ngay trên Bảng hàng như Sheet ở máy tính: gõ mã vào dòng trống cuối bảng (ô mã có gợi ý, Enter rồi xuống dòng kế), hoặc dán nhiều dòng dưới đáy bảng qua bước xem trước

Vì sao: Chủ kho 2026-11-29 tại phiên hàng 12 «Thêm căn» chọn «Tách hàng mới» (sổ đợt G-2911-96). Hàng 5 «Dán từ Excel» để lối dán dưới đáy bảng cho hàng 12 (`_acceptance/dan-tu-excel/contract.md`: bảng thao tác «để hàng 12 — dán dưới đáy bảng không thêm căn», mục Never và mục Out of scope «Thêm căn bằng dán dưới đáy bảng»), mà theo giám sát đợt, hợp đồng hàng 12 chỉ nhận hộp «Thêm căn» nên lối thêm kiểu Sheet chưa có hàng nào làm chủ

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Gõ mã có trong danh mục vào dòng trống cuối Bảng hàng thì ô mã gợi ý, Enter thêm căn qua đúng cửa thêm và luật tra mã của hàng 12, rồi con trỏ xuống dòng trống kế; mã không có trong danh mục thì mở ngăn bản nháp của hàng 12, không tạo căn lặng lẽ; dán nhiều dòng dưới đáy bảng mở bước xem trước như hàng 5 và hàng 11 (dòng nào thêm, dòng nào lỗi và vì sao) và chỉ ghi khi người bấm áp; vai không có quyền thêm căn không thấy dòng trống và không dán thêm được; lối ở điện thoại do Cổng Phạm vi chọn» chưa?
- Kết quả nào là SỐNG: [đề xuất] Gõ mã có trong danh mục vào dòng trống cuối Bảng hàng thì ô mã gợi ý, Enter thêm căn qua đúng cửa thêm và luật tra mã của hàng 12, rồi con trỏ xuống dòng trống kế; mã không có trong danh mục thì mở ngăn bản nháp của hàng 12, không tạo căn lặng lẽ; dán nhiều dòng dưới đáy bảng mở bước xem trước như hàng 5 và hàng 11 (dòng nào thêm, dòng nào lỗi và vì sao) và chỉ ghi khi người bấm áp; vai không có quyền thêm căn không thấy dòng trống và không dán thêm được; lối ở điện thoại do Cổng Phạm vi chọn
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Gõ mã có trong danh mục vào dòng trống cuối Bảng hàng thì ô mã gợi ý, Enter thêm căn qua đúng cửa thêm và luật tra mã của hàng 12, rồi con trỏ xuống dòng trống kế; mã không có trong danh mục thì mở ngăn bản nháp của hàng 12, không tạo căn lặng lẽ; dán nhiều dòng dưới đáy bảng mở bước xem trước như hàng 5 và hàng 11 (dòng nào thêm, dòng nào lỗi và vì sao) và chỉ ghi khi người bấm áp; vai không có quyền thêm căn không thấy dòng trống và không dán thêm được; lối ở điện thoại do Cổng Phạm vi chọn» khi hết timebox
- Timebox: …
