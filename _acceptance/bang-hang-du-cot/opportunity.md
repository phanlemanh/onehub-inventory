---
schema_version: 1
slug: bang-hang-du-cot
feature: Đầu chủ thấy Loại hình, Tầng và Hướng của căn thành cột trên Bảng hàng và sửa nhanh được ngay trên ô
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-10T00:00:00Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 3i
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 3i của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca`
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Đầu chủ thấy Loại hình, Tầng và Hướng của căn thành cột trên Bảng hàng và sửa nhanh được ngay trên ô

Vì sao: Trả lời hẹn treo của hàng 3h: Cổng Phạm vi 3h (Hỏi-9, 2026-11-27) hoãn ba cột này tới hàng «Bảng hàng đủ cột», nhưng lộ trình chưa từng có hàng tên ấy. Chủ kho 2026-12-10 tại phiên dãy P, khi thấy Bảng hàng thiếu Dự án và Loại hình: «Đồng ý, mở hàng ấy sau NT-D»; tại phiên giám sát cùng ngày: «Đưa hàng «Bảng hàng đủ cột» vào lộ trình». Giá trị đã có sẵn: từ hàng 3h tin rao giữ Loại hình, Tầng, Hướng làm giá trị riêng, và lần nạp tệp ghi chúng với nguồn «nhập từ tệp»; hôm nay chúng chỉ hiện trong chi tiết căn

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: Bảng hàng có ba cột Loại hình, Tầng, Hướng đọc giá trị riêng của tin rao; ô khác Danh bạ có dấu như các ô của hàng 3h; sửa nhanh trên ô ở máy tính và trong chi tiết căn ở mọi cỡ màn theo luật chỗ sửa 2026-11-17; không thêm số đếm ở cột thứ hai» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: Bảng hàng có ba cột Loại hình, Tầng, Hướng đọc giá trị riêng của tin rao; ô khác Danh bạ có dấu như các ô của hàng 3h; sửa nhanh trên ô ở máy tính và trong chi tiết căn ở mọi cỡ màn theo luật chỗ sửa 2026-11-17; không thêm số đếm ở cột thứ hai
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: Bảng hàng có ba cột Loại hình, Tầng, Hướng đọc giá trị riêng của tin rao; ô khác Danh bạ có dấu như các ô của hàng 3h; sửa nhanh trên ô ở máy tính và trong chi tiết căn ở mọi cỡ màn theo luật chỗ sửa 2026-11-17; không thêm số đếm ở cột thứ hai» khi hết timebox
- Timebox: [đề xuất] 2026-12-27 (mốc Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức)

## Cổng Đáng

Chủ kho đã trả lời trước khi ô này được mở. Máy chép lại, không quyết thay:

- 10/12/2026, tại phiên dãy P: «Đồng ý, mở hàng ấy sau NT-D».
- 10/12/2026, tại phiên giám sát: «Đưa hàng «Bảng hàng đủ cột» vào lộ trình».

Nguồn: trường `vi_sao` của hàng 3i trong `docs/plan/lo-trinh.json`. Giờ duyệt không được ghi nên `decided_at` chỉ đúng tới
ngày. NT-D vào nhánh chính ngày 23/12/2026 (`fc61af886`), nên điều kiện đã đủ.
