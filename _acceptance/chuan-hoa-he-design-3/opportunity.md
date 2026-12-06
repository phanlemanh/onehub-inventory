---
schema_version: 1
slug: chuan-hoa-he-design-3
feature: Đầu chủ lọc Bảng hàng và thấy ngay đang lọc gì bằng lời thường, xoá hết bộ lọc một lần, mở lại đúng bộ lọc từ đường dẫn, và câu không có kết quả nói rõ các bộ lọc đang bật
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build           # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-06T15:11:27Z       # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: VP11-3
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng VP11-3 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`

Đầu chủ lọc Bảng hàng và thấy ngay đang lọc gì bằng lời thường, xoá hết bộ lọc một lần, mở lại đúng bộ lọc từ đường dẫn, và câu không có kết quả nói rõ các bộ lọc đang bật

Vì sao: Chủ kho 2026-11-27 tại phiên BH: «Duyệt cả ba lối A», phần 3 «Lọc» (sổ đợt mục VP11: giữ hàng ô lọc dưới tiêu đề của hàng 2e; dải «Đang lọc» bằng lời thường có «Xoá tất cả»; tiêu đề cột đang lọc có dấu; mọi bộ lọc vào đường dẫn; lọc số đọc «Từ … đến …» có đơn vị; mọi ô lọc một chiều cao; câu không có kết quả nêu các bộ lọc đang bật; mục trạng thái ở cột thứ hai chỉ đổi cột của nó). Lát 3 của `chuan-hoa-he-design` (`_acceptance/chuan-hoa-he-design/design.md`, «Cắt lát»: lớn nhất, không chặn ai). Lưu ý của giám sát ở sổ đợt: tên người không vào đường dẫn (luật riêng tư của kho), lọc theo người dùng mã mờ. Chủ kho 2026-11-29: «Chuẩn hoá đi trước» (G-2911-42)

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Dải «Đang lọc» hiện mọi bộ lọc đang bật bằng lời thường và «Xoá tất cả» bỏ hết; tiêu đề cột đang lọc có dấu; mở lại đường dẫn thì ra đúng bộ lọc, và đường dẫn không chứa tên người nào; lọc số đọc «Từ … đến …» có đơn vị; mọi ô lọc một chiều cao; câu không có kết quả nêu các bộ lọc đang bật; mục trạng thái ở cột thứ hai chỉ đổi cột của nó, giữ các lọc khác» chưa?
- Kết quả nào là SỐNG: [đề xuất] Dải «Đang lọc» hiện mọi bộ lọc đang bật bằng lời thường và «Xoá tất cả» bỏ hết; tiêu đề cột đang lọc có dấu; mở lại đường dẫn thì ra đúng bộ lọc, và đường dẫn không chứa tên người nào; lọc số đọc «Từ … đến …» có đơn vị; mọi ô lọc một chiều cao; câu không có kết quả nêu các bộ lọc đang bật; mục trạng thái ở cột thứ hai chỉ đổi cột của nó, giữ các lọc khác
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Dải «Đang lọc» hiện mọi bộ lọc đang bật bằng lời thường và «Xoá tất cả» bỏ hết; tiêu đề cột đang lọc có dấu; mở lại đường dẫn thì ra đúng bộ lọc, và đường dẫn không chứa tên người nào; lọc số đọc «Từ … đến …» có đơn vị; mọi ô lọc một chiều cao; câu không có kết quả nêu các bộ lọc đang bật; mục trạng thái ở cột thứ hai chỉ đổi cột của nó, giữ các lọc khác» khi hết timebox
- Timebox: …
