---
schema_version: 1
slug: chuan-hoa-he-design-2
feature: Đầu chủ bấm một lần lên ô là chọn ô; mở hồ sơ bằng mã căn như một liên kết thật hay nút ở ô số thứ tự; ngăn hồ sơ đi theo dòng được bấm, dòng đang mở được tô, ô chọn đi theo, ngăn mở và đổi căn có chuyển động ngắn; sửa Tuỳ chỉnh ngay trong ô, và vai Thành viên hiện màu trung tính
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-04T23:39:43Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: VP11-2
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng VP11-2 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`

Đầu chủ bấm một lần lên ô là chọn ô; mở hồ sơ bằng mã căn như một liên kết thật hay nút ở ô số thứ tự; ngăn hồ sơ đi theo dòng được bấm, dòng đang mở được tô, ô chọn đi theo, ngăn mở và đổi căn có chuyển động ngắn; sửa Tuỳ chỉnh ngay trong ô, và vai Thành viên hiện màu trung tính

Vì sao: Chủ kho 2026-11-27 tại phiên BH: «Duyệt cả ba lối A» (trang chuan-hoa-he-design-2026-11-27.html; sổ đợt mục VP11, G-2711-16: màu trạng thái, bấm ô và dòng, lọc). Lát 1 `chuan-hoa-he-design` đã gộp; hợp đồng lát 1 để lát 2 và lát 3 thành hồ sơ riêng dẫn nguyên văn câu trả lời ở Cổng Phạm vi lát 1 (`_acceptance/chuan-hoa-he-design/design.md`, mục «Cắt lát»). Lát 2: mã căn là liên kết thật, nút mở ở ô số thứ tự, ngăn đi theo dòng đang chọn, Tuỳ chỉnh sửa trong ô, vai Thành viên trung tính — hạng T3 vì chạm src/modules/identity/ui. Chủ kho 2026-11-29: «Chuẩn hoá đi trước» (G-2911-42): chạy song song phần không màn của các hàng hồ sơ căn, sau khi 3h vào nhánh chính; chạm cùng tệp lưới với VP10-2 và VP10-3 nên giám sát xếp thứ tự theo danh sách tệp. Chủ kho 2026-12-04 ở phiên Bảng hàng mở căn (trang https://claude.ai/artifact/FQpYBiTVGQtcdJ2UcZWSVq): «Chọn ô (lối A)» — bấm một lần lên ô là chọn ô, không mở hồ sơ; khi ngăn đang mở, bấm ô của dòng khác thì ngăn chuyển sang căn ấy. Cùng trang, lối A chuyển động (mở mờ dần và trượt 8 px trong 200 ms theo đường cong ReUI, đóng 150 ms; đổi căn thì thân ngăn hiện dần 150 ms dịch 8 px theo hướng đi; tô dòng đang mở, ô chọn theo), chủ kho không gạt; Chủ kho 2026-12-04 duyệt gom các quyết định còn chờ: «Duyệt cả theo khuyên». Audit lượt hai 2026-12-04 (trang https://claude.ai/artifact/Tr3GrQQvpCHu4Una9hdEXz): bút chì hiện khi rê nhưng chữ gợi ý «Bấm Enter để đổi ô này» không bao giờ hiện, trái edit-in-cell. Chủ kho 2026-12-04: «Ghi vào hai hàng»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Mã căn mở đúng căn như một liên kết; nút mở hiện ở ô số thứ tự khi rê; ngăn hồ sơ đi theo dòng đang chọn; Tuỳ chỉnh sửa trong ô theo luật sửa trên ô; vai Thành viên không còn màu riêng; mỗi điều có một bài đỏ khi phá; bấm một lần lên ô chỉ chọn ô; khi ngăn đang mở, bấm ô của dòng khác thì ngăn chuyển sang căn ấy; dòng đang mở được tô và ô chọn đi theo khi bấm «Sau», «Trước»; ngăn mở mờ dần và trượt 8 px trong 200 ms, đóng mờ đi trong 150 ms, đổi căn thì thân ngăn hiện dần trong 150 ms; người tắt chuyển động chỉ thấy mờ hoặc đổi ngay; trên điện thoại hồ sơ toàn màn chỉ mờ, không trượt; rê lên ô sửa được thì chữ gợi ý hiện cạnh bút chì (hôm nay chữ gắn vào bút chì không nhận chuột nên không bao giờ hiện)» chưa?
- Kết quả nào là SỐNG: [đề xuất] Mã căn mở đúng căn như một liên kết; nút mở hiện ở ô số thứ tự khi rê; ngăn hồ sơ đi theo dòng đang chọn; Tuỳ chỉnh sửa trong ô theo luật sửa trên ô; vai Thành viên không còn màu riêng; mỗi điều có một bài đỏ khi phá; bấm một lần lên ô chỉ chọn ô; khi ngăn đang mở, bấm ô của dòng khác thì ngăn chuyển sang căn ấy; dòng đang mở được tô và ô chọn đi theo khi bấm «Sau», «Trước»; ngăn mở mờ dần và trượt 8 px trong 200 ms, đóng mờ đi trong 150 ms, đổi căn thì thân ngăn hiện dần trong 150 ms; người tắt chuyển động chỉ thấy mờ hoặc đổi ngay; trên điện thoại hồ sơ toàn màn chỉ mờ, không trượt; rê lên ô sửa được thì chữ gợi ý hiện cạnh bút chì (hôm nay chữ gắn vào bút chì không nhận chuột nên không bao giờ hiện)
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Mã căn mở đúng căn như một liên kết; nút mở hiện ở ô số thứ tự khi rê; ngăn hồ sơ đi theo dòng đang chọn; Tuỳ chỉnh sửa trong ô theo luật sửa trên ô; vai Thành viên không còn màu riêng; mỗi điều có một bài đỏ khi phá; bấm một lần lên ô chỉ chọn ô; khi ngăn đang mở, bấm ô của dòng khác thì ngăn chuyển sang căn ấy; dòng đang mở được tô và ô chọn đi theo khi bấm «Sau», «Trước»; ngăn mở mờ dần và trượt 8 px trong 200 ms, đóng mờ đi trong 150 ms, đổi căn thì thân ngăn hiện dần trong 150 ms; người tắt chuyển động chỉ thấy mờ hoặc đổi ngay; trên điện thoại hồ sơ toàn màn chỉ mờ, không trượt; rê lên ô sửa được thì chữ gợi ý hiện cạnh bút chì (hôm nay chữ gắn vào bút chì không nhận chuột nên không bao giờ hiện)» khi hết timebox
- Timebox: …
