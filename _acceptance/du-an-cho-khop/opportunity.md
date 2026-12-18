---
schema_version: 1
slug: du-an-cho-khop
feature: Đầu chủ chọn dự án của căn, hoặc gõ tên dự án mà danh mục chưa có, và về sau khớp một lần là mọi căn của dự án ấy vào đúng chỗ
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: DT-5
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng DT-5 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/dung-thu-1512.md#859d506e254f439774a61676481ba9d6ca1fbf88` — chưa có trang: mã DA1, mã DA2, mã DA3, mã DA4
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ chọn dự án của căn, hoặc gõ tên dự án mà danh mục chưa có, và về sau khớp một lần là mọi căn của dự án ấy vào đúng chỗ

Vì sao: Issue #327 mục 2, chủ kho nêu 15/12: không nhập được dự án, cũng không sửa được dự án. Căn chờ khớp chỉ giữ chữ toà và số căn nên căn tạo tay luôn có «Dự án —»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: ô Dự án tìm trong danh mục, gõ sai dấu vẫn ra; chưa có thì dùng chữ vừa gõ sau câu «Có phải dự án này?», và thành dự án chờ khớp của riêng sàn; người sau chọn lại được, không sinh cách viết thứ hai; căn chờ khớp mang dự án ấy trên Bảng hàng và hồ sơ; khớp một lần thì mọi căn chuyển theo; chữ của sàn thành tên gọi riêng để lần nạp tệp sau nhận ra; sàn khác không thấy; bộ kiểm cách ly xanh» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: ô Dự án tìm trong danh mục, gõ sai dấu vẫn ra; chưa có thì dùng chữ vừa gõ sau câu «Có phải dự án này?», và thành dự án chờ khớp của riêng sàn; người sau chọn lại được, không sinh cách viết thứ hai; căn chờ khớp mang dự án ấy trên Bảng hàng và hồ sơ; khớp một lần thì mọi căn chuyển theo; chữ của sàn thành tên gọi riêng để lần nạp tệp sau nhận ra; sàn khác không thấy; bộ kiểm cách ly xanh
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: ô Dự án tìm trong danh mục, gõ sai dấu vẫn ra; chưa có thì dùng chữ vừa gõ sau câu «Có phải dự án này?», và thành dự án chờ khớp của riêng sàn; người sau chọn lại được, không sinh cách viết thứ hai; căn chờ khớp mang dự án ấy trên Bảng hàng và hồ sơ; khớp một lần thì mọi căn chuyển theo; chữ của sàn thành tên gọi riêng để lần nạp tệp sau nhận ra; sàn khác không thấy; bộ kiểm cách ly xanh» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
