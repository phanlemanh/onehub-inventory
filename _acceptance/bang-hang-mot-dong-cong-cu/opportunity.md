---
schema_version: 1
slug: bang-hang-mot-dong-cong-cu
feature: "Đầu chủ thấy trên Bảng hàng chỉ một dòng công cụ: trạng thái gọn trong một nút, Góc nhìn và Hiển thị đứng cạnh nhau, và đường kẻ ở cạnh trên của bảng"
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: BH-4
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng BH-4 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/bo-cuc-bang-hang.md#405b9a2bff57c286d6f7402459af98e054d1e72c` — chưa có trang: mã CC1, mã CC2, mã CC3
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ thấy trên Bảng hàng chỉ một dòng công cụ: trạng thái gọn trong một nút, Góc nhìn và Hiển thị đứng cạnh nhau, và đường kẻ ở cạnh trên của bảng

Vì sao: Chủ kho 16/12: «Trạng thái, Góc nhìn, Hiển thị tôi nghĩ có nên gom lại cùng nhóm? Và làm thế nào nó ngắn tránh dài thành nhiều dòng như hiện nay?», rồi chốt: «Gọn một nút, và như trong ảnh thì tôi cảm giác thiếu border, bổ sung border như cạnh dưới»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: ở 1024 và 1440 công cụ trên bảng đứng một dòng; sáu trạng thái ở trong một nút, cùng một trạng thái lọc với ô lọc Trạng thái và mở lại đúng từ đường dẫn; nhóm theo toà, ẩn hiện cột nằm trong Hiển thị; góc nhìn đã lưu mở, lưu, đổi tên, xoá như trước; bảng có đường kẻ ở cạnh trên như cạnh dưới; điện thoại đủ các việc ấy; ở 1440 cột Về tay vẫn nằm trong khung nhìn đầu» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: ở 1024 và 1440 công cụ trên bảng đứng một dòng; sáu trạng thái ở trong một nút, cùng một trạng thái lọc với ô lọc Trạng thái và mở lại đúng từ đường dẫn; nhóm theo toà, ẩn hiện cột nằm trong Hiển thị; góc nhìn đã lưu mở, lưu, đổi tên, xoá như trước; bảng có đường kẻ ở cạnh trên như cạnh dưới; điện thoại đủ các việc ấy; ở 1440 cột Về tay vẫn nằm trong khung nhìn đầu
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: ở 1024 và 1440 công cụ trên bảng đứng một dòng; sáu trạng thái ở trong một nút, cùng một trạng thái lọc với ô lọc Trạng thái và mở lại đúng từ đường dẫn; nhóm theo toà, ẩn hiện cột nằm trong Hiển thị; góc nhìn đã lưu mở, lưu, đổi tên, xoá như trước; bảng có đường kẻ ở cạnh trên như cạnh dưới; điện thoại đủ các việc ấy; ở 1440 cột Về tay vẫn nằm trong khung nhìn đầu» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
