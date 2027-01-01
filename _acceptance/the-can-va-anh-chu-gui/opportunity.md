---
schema_version: 1
slug: the-can-va-anh-chu-gui
feature: Đầu chủ kèm thẻ căn vào tin nhắn và đưa ảnh chủ nhà gửi vào ảnh của căn
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build   # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z   # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: ZL-7
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng ZL-7 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/zalo-1.md#981cc36aede0037559182937b75f55ccfe89015f` — chưa có trang: mã HT8, mã Z4
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Đầu chủ kèm thẻ căn vào tin nhắn và đưa ảnh chủ nhà gửi vào ảnh của căn

Vì sao: Chủ kho 2026-12-08: «Có, vào ảnh Nội bộ». Thẻ căn và ảnh là hai chiều nối cuộc trò chuyện với căn: thẻ đi ra chỉ mang phần gửi được, ảnh đi vào thì vào nhóm Nội bộ trước

## Cổng Đáng

Chép lại lời đã có, không phải lời mới: chủ kho trả lời «Build cả 30» lúc 2026-12-22T01:30:23Z ở phiên của Mac Studio, bảng 30 việc có
ZL-7. Nguyên văn câu hỏi và câu trả lời: `_acceptance/danh-muc-du-an-vnre/opportunity.md`; tin chuyển lời nêu tên ZL-1 tới ZL-8:
https://github.com/phanlemanh/onehub-inventory/issues/243#issuecomment-7933153363. Chưa đọc bản ghi gốc của phiên ấy. Lời này chỉ là
Cổng Đáng, không phải lời duyệt phạm vi.

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Thẻ căn kèm vào tin chỉ mang phần gửi được, dựng từ luật che, không lấy từ dữ liệu nội bộ; ảnh chủ nhà gửi có nút đưa vào ảnh của căn, chọn được căn khi chủ nhà có nhiều căn; ảnh vào nhóm Nội bộ và chỉ sang «Gửi được» khi người phụ trách chuyển; ảnh đã đưa mang dấu và không đưa trùng; ảnh hỏng hay quá cỡ thì nói rõ; ảnh vào rồi thì điều kiện Sẵn sàng bán của căn tính lại như ảnh tải tay» chưa?
- Kết quả nào là SỐNG: [đề xuất] Thẻ căn kèm vào tin chỉ mang phần gửi được, dựng từ luật che, không lấy từ dữ liệu nội bộ; ảnh chủ nhà gửi có nút đưa vào ảnh của căn, chọn được căn khi chủ nhà có nhiều căn; ảnh vào nhóm Nội bộ và chỉ sang «Gửi được» khi người phụ trách chuyển; ảnh đã đưa mang dấu và không đưa trùng; ảnh hỏng hay quá cỡ thì nói rõ; ảnh vào rồi thì điều kiện Sẵn sàng bán của căn tính lại như ảnh tải tay
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Thẻ căn kèm vào tin chỉ mang phần gửi được, dựng từ luật che, không lấy từ dữ liệu nội bộ; ảnh chủ nhà gửi có nút đưa vào ảnh của căn, chọn được căn khi chủ nhà có nhiều căn; ảnh vào nhóm Nội bộ và chỉ sang «Gửi được» khi người phụ trách chuyển; ảnh đã đưa mang dấu và không đưa trùng; ảnh hỏng hay quá cỡ thì nói rõ; ảnh vào rồi thì điều kiện Sẵn sàng bán của căn tính lại như ảnh tải tay» khi hết timebox
- Timebox: [đề xuất] 2026-12-27 (mốc Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức)
