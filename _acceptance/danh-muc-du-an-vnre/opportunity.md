---
schema_version: 1
slug: danh-muc-du-an-vnre
feature: Đầu chủ chọn được dự án từ danh mục dự án của VNRE, và dự án sàn đã tự tạo được nối với danh mục một lần là mọi căn của nó chuyển theo
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: DT-11
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng DT-11 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/dung-thu-1512.md#859d506e254f439774a61676481ba9d6ca1fbf88` — chưa có trang: mã DA3, mã DA4
Mốc: Đưa hàng vào: sàn đưa quỹ hàng vào sản phẩm, lên bản thử rồi bản chính thức để các sàn dùng chính thức — 25/12/2026.

Đầu chủ chọn được dự án từ danh mục dự án của VNRE, và dự án sàn đã tự tạo được nối với danh mục một lần là mọi căn của nó chuyển theo

Vì sao: Lời chủ kho 19/12 tại Cổng Phạm vi của DT-5: «chừa một lối cho https://vnre.io/docs tôi sẽ nhanh chóng đưa API của danh mục dự án để sàn có thể chọn trước nếu không có mới tạo mới». Danh mục bản chính thức ngày 19/12 có 0 dự án

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Mở khi VNRE có cửa trả danh sách dự án. Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: dự án của VNRE nạp vào danh mục dùng chung kèm mã của VNRE, chạy lại không sinh dự án trùng; ô Dự án của DT-5 thấy dự án mới mà không phải sửa màn; một dự án sàn tự tạo nối với một dự án của danh mục một lần thì mọi căn chuyển theo, nối nhầm có đường chữa; tên sàn đã tạo được giữ làm tên gọi riêng để lần nạp tệp sau nhận ra; VNRE hỏng hay hết hạn mức thì ô Dự án vẫn chạy; sàn khác không thấy; bộ kiểm cách ly xanh» chưa?
- Kết quả nào là SỐNG: [đề xuất] Mở khi VNRE có cửa trả danh sách dự án. Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: dự án của VNRE nạp vào danh mục dùng chung kèm mã của VNRE, chạy lại không sinh dự án trùng; ô Dự án của DT-5 thấy dự án mới mà không phải sửa màn; một dự án sàn tự tạo nối với một dự án của danh mục một lần thì mọi căn chuyển theo, nối nhầm có đường chữa; tên sàn đã tạo được giữ làm tên gọi riêng để lần nạp tệp sau nhận ra; VNRE hỏng hay hết hạn mức thì ô Dự án vẫn chạy; sàn khác không thấy; bộ kiểm cách ly xanh
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Mở khi VNRE có cửa trả danh sách dự án. Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: dự án của VNRE nạp vào danh mục dùng chung kèm mã của VNRE, chạy lại không sinh dự án trùng; ô Dự án của DT-5 thấy dự án mới mà không phải sửa màn; một dự án sàn tự tạo nối với một dự án của danh mục một lần thì mọi căn chuyển theo, nối nhầm có đường chữa; tên sàn đã tạo được giữ làm tên gọi riêng để lần nạp tệp sau nhận ra; VNRE hỏng hay hết hạn mức thì ô Dự án vẫn chạy; sàn khác không thấy; bộ kiểm cách ly xanh» khi hết timebox
- Timebox: [đề xuất] 2026-12-25 (mốc Đưa hàng vào: sàn đưa quỹ hàng vào sản phẩm, lên bản thử rồi bản chính thức để các sàn dùng chính thức)

## Cổng Đáng

Máy hỏi trong phiên sắp mốc lộ trình của Mac Studio (`local_e0d5d6d8-9fad-4581-b85b-b7f235e21fe3`): «Anh cho ghi «build» cả 30 việc, hay chỉ 7 việc của hai mốc «Bản thử» và «Đưa hàng vào» trước?», kèm bảng 30 việc có DT-11. Chủ kho trả lời lúc 2026-12-22T01:30:23Z: «Build cả 30». Điều kiện mở của hàng đã đủ: ngày 2026-12-22 `GET /v1/projects` của VNRE trả danh sách 706 dự án, có phân trang và tìm theo tên.
