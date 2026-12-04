---
schema_version: 1
slug: may-giu-nut
feature: Mọi nút hiện ra trên mọi màn nằm trong một chỗ có khuôn, cùng chỗ thì cùng cỡ cùng loại, và có tên đọc bằng tiếng Việt — máy đo trên màn đã vẽ, chỗ lệch mới thì đỏ
owner: phanlemanh@gmail.com
stage: discovery              # discovery | decided | archived
decision:         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: VP12
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng VP12 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`

Mọi nút hiện ra trên mọi màn nằm trong một chỗ có khuôn, cùng chỗ thì cùng cỡ cùng loại, và có tên đọc bằng tiếng Việt — máy đo trên màn đã vẽ, chỗ lệch mới thì đỏ

Vì sao: Chủ kho 2026-11-27 tại phiên BH: «Duyệt cả ba» (trang may-giu-nut-2026-11-27.html, ba đề xuất «máy giữ nút»): (1) nút chỉ đặt qua khuôn chỗ, giữ bằng phép đo trên màn đã vẽ, không quét mã nguồn; (2) chữ nút: phép đo đọc tên truy cập của nút; (3) cột «chỗ» của bảng vai × màn do phép đo ghi ra. Sổ đợt G-2711-21: việc công cụ riêng, không nhồi vào VP10, làm sau VP10 lát 2 khi phần nút đã vào nhánh chính. Bản đo thử của phiên BH đọc 302 nút, bắt bốn chỗ lệch đều đã có việc sửa. Chủ kho 2026-11-29: «Chuẩn hoá đi trước» (G-2911-42). Chủ kho 2026-12-04 duyệt gom các quyết định còn chờ: «Duyệt cả theo khuyên»: luật 44 px trên điện thoại áp thêm cho nút trình đơn, nút tìm ở thanh trên và nút đầu màn (audit sổ thiết kế 2026-12-04, mục c); nút mở hộp không trùng chữ đầu với nút gửi trong hộp ấy, với «Mời người» giữ ở nút mở (luật 27/11) và nút gửi của hộp đổi chữ đầu (luật 03/12) — hai lời trước đây chọi nhau, nay đều giữ; chỗ sửa ở VP13

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phép đo đi mọi màn của sổ màn ở bốn khổ, theo từng vai, mở cả ngăn hồ sơ và hộp thoại; đỏ khi một nút nằm ngoài mọi chỗ có khuôn, khi hai nút cùng chỗ khác cỡ hay khác loại, khi nút trên điện thoại dưới 44 px ở chỗ đã duyệt, khi tên đọc của nút rỗng, là chữ giao diện tiếng Anh, nút chỉ hình không có chữ gợi ý, hay «…» không mang tên «Việc với <bản ghi>»; ngoại lệ có một dòng lý do trong sổ màn; chỗ lệch đã biết có danh sách, mỗi chỗ gắn với việc sẽ sửa nó; đỏ khi nút trình đơn, nút tìm ở thanh trên hay nút đầu màn trên điện thoại dưới 44 px; đỏ khi nút mở một hộp trùng chữ đầu với nút gửi trong hộp ấy» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phép đo đi mọi màn của sổ màn ở bốn khổ, theo từng vai, mở cả ngăn hồ sơ và hộp thoại; đỏ khi một nút nằm ngoài mọi chỗ có khuôn, khi hai nút cùng chỗ khác cỡ hay khác loại, khi nút trên điện thoại dưới 44 px ở chỗ đã duyệt, khi tên đọc của nút rỗng, là chữ giao diện tiếng Anh, nút chỉ hình không có chữ gợi ý, hay «…» không mang tên «Việc với <bản ghi>»; ngoại lệ có một dòng lý do trong sổ màn; chỗ lệch đã biết có danh sách, mỗi chỗ gắn với việc sẽ sửa nó; đỏ khi nút trình đơn, nút tìm ở thanh trên hay nút đầu màn trên điện thoại dưới 44 px; đỏ khi nút mở một hộp trùng chữ đầu với nút gửi trong hộp ấy
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phép đo đi mọi màn của sổ màn ở bốn khổ, theo từng vai, mở cả ngăn hồ sơ và hộp thoại; đỏ khi một nút nằm ngoài mọi chỗ có khuôn, khi hai nút cùng chỗ khác cỡ hay khác loại, khi nút trên điện thoại dưới 44 px ở chỗ đã duyệt, khi tên đọc của nút rỗng, là chữ giao diện tiếng Anh, nút chỉ hình không có chữ gợi ý, hay «…» không mang tên «Việc với <bản ghi>»; ngoại lệ có một dòng lý do trong sổ màn; chỗ lệch đã biết có danh sách, mỗi chỗ gắn với việc sẽ sửa nó; đỏ khi nút trình đơn, nút tìm ở thanh trên hay nút đầu màn trên điện thoại dưới 44 px; đỏ khi nút mở một hộp trùng chữ đầu với nút gửi trong hộp ấy» khi hết timebox
- Timebox: …
