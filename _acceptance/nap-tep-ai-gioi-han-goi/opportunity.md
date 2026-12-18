---
schema_version: 1
slug: nap-tep-ai-gioi-han-goi
feature: "Đầu chủ dùng đề xuất nghĩa cột của AI trên bản chạy thật: một sàn không gọi được AI quá số lần đã định, một tệp quá nhiều cột không gửi quá số cột đã định ra nhà cung cấp AI, đề xuất trường riêng không bị bỏ oan vì trần 20 trường, và khoá AI có đường vào bản thử và bản chính thức"
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Phan Le Manh
decided_at: 2026-12-17T00:28:31Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-K
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-K của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/phat-sinh-1612.md#903c339b0d28c3f9432af4b4549837f25564524f` — chưa có trang: mã GA1, mã GA2, mã GA3, mã GA4
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ dùng đề xuất nghĩa cột của AI trên bản chạy thật: một sàn không gọi được AI quá số lần đã định, một tệp quá nhiều cột không gửi quá số cột đã định ra nhà cung cấp AI, đề xuất trường riêng không bị bỏ oan vì trần 20 trường, và khoá AI có đường vào bản thử và bản chính thức

Vì sao: Mục «Chưa có» của quyết định 0082 của NT-E: cửa POST /api/v1/imports/suggest chưa giới hạn số lần gọi và chưa có trần số cột gửi đi. Chủ kho chốt theo khuyến nghị ngày 15/12 (sổ NT-E d-20261214T215042Z-43): làm thành một hàng riêng, phải xong trước khi bật tính năng cho công ty khách thật. Lượt cắt 17/12 (chủ kho: «Đồng ý cách cắt») thêm hai việc mà lời ký Cổng Bằng chứng của NT-E ngày 16/12 gửi sang hàng này: «trần 20 trường: nhận ở bản này, sửa trong NT-K trước khi bật AI» (sổ NT-E dòng 139), và nối khoá AI vào đường đưa bản lên (sổ NT-E dòng 132: «nối khoá nằm trong hàng NT-K»)

## Ngưỡng chết / ngưỡng UAT

Máy đề xuất từ câu giao và mốc của hàng; chủ kho sửa hay giữ ở Cổng Phạm vi.

- Câu hỏi phép đo trả lời: bật AI cho một công ty khách thật thì số tiền AI có trần không, và sàn có mất đề xuất nào oan không?
- Kết quả nào là SỐNG: chủ kho tự đặt được khoá AI theo sổ tay; sàn gọi quá giới hạn vẫn nạp được tệp bằng ba tầng không AI,
  sàn khác không bị ảnh hưởng; tệp nhiều cột không gửi quá trần; sàn còn chỗ trường riêng thì không mất đề xuất.
- Kết quả nào là CHẾT: một sàn gọi AI được không giới hạn, hoặc chạm giới hạn thì không nạp được tệp, hoặc không có đường nào
  đưa khoá AI vào bản thử và bản chính thức ngoài việc sửa mã.
- Timebox: tới mốc Ra mắt 21/12/2026.
