---
schema_version: 1
slug: dat-va-duong-thap-tang
feature: Đầu chủ nhập và xem diện tích đất, kích thước lô và đường trước nhà của căn thấp tầng
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: DT-8
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng DT-8 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/dung-thu-1512.md#859d506e254f439774a61676481ba9d6ca1fbf88` — chưa có trang: mã DD1, mã DD2, mã DD3
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ nhập và xem diện tích đất, kích thước lô và đường trước nhà của căn thấp tầng

Vì sao: Issue #327 mục 4, chủ kho nêu 15/12: thấp tầng là nhà liền thổ, gắn với đường, hình dạng và diện tích đất, nhưng mọi căn chỉ có một ô «Diện tích»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: căn thấp tầng có diện tích đất, diện tích xây dựng, mặt tiền, chiều sâu, hình dạng lô, loại đường, độ rộng và số mặt thoáng, nhập và xem ở Thêm căn và hồ sơ; ô «Diện tích» giữ nghĩa cũ; giá trị riêng của tin kèm nguồn và đứng trên giá trị danh mục như các trường của hàng 3h; đường của dãy áp cho mọi căn trong dãy, căn chỉ ghi khi khác; căn hộ không đổi; bộ kiểm cách ly xanh» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: căn thấp tầng có diện tích đất, diện tích xây dựng, mặt tiền, chiều sâu, hình dạng lô, loại đường, độ rộng và số mặt thoáng, nhập và xem ở Thêm căn và hồ sơ; ô «Diện tích» giữ nghĩa cũ; giá trị riêng của tin kèm nguồn và đứng trên giá trị danh mục như các trường của hàng 3h; đường của dãy áp cho mọi căn trong dãy, căn chỉ ghi khi khác; căn hộ không đổi; bộ kiểm cách ly xanh
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: căn thấp tầng có diện tích đất, diện tích xây dựng, mặt tiền, chiều sâu, hình dạng lô, loại đường, độ rộng và số mặt thoáng, nhập và xem ở Thêm căn và hồ sơ; ô «Diện tích» giữ nghĩa cũ; giá trị riêng của tin kèm nguồn và đứng trên giá trị danh mục như các trường của hàng 3h; đường của dãy áp cho mọi căn trong dãy, căn chỉ ghi khi khác; căn hộ không đổi; bộ kiểm cách ly xanh» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
