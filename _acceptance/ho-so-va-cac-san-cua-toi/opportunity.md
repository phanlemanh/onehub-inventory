---
schema_version: 1
slug: ho-so-va-cac-san-cua-toi
feature: Nhân viên sàn xem hồ sơ của mình và các sàn mình thuộc, và đổi sàn từ đó, trong nhóm của mình ở mục cài đặt
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build   # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-07T02:28:24Z   # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: IA-2
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng IA-2 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`
Mốc: Bỏ Sheet: Đầu chủ làm trọn việc hằng ngày trên Bảng hàng — 14/12/2026.

Nhân viên sàn xem hồ sơ của mình và các sàn mình thuộc, và đổi sàn từ đó, trong nhóm của mình ở mục cài đặt

Vì sao: Phần cá nhân của lối A (trang https://claude.ai/artifact/GJALkFWNHP4zYgMmuq6mBZ); Chủ kho 2026-12-04 duyệt gom các quyết định còn chờ: «Duyệt cả theo khuyên». Hôm nay phần cá nhân chỉ có «Giao diện» trong menu tài khoản; đổi sàn chỉ ở thanh trên khi thuộc từ hai sàn. Bảng nhãn chưa có chữ cho hồ sơ cá nhân và các sàn của tôi: thêm vào `ontology/labels.yaml`, nêu ở PR. Thông báo để sau MVP

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Ở 360, 414, 1024, 1440, sáng và tối: nhóm của người có hồ sơ (tên, thư), Giao diện và các sàn mình thuộc; đổi sàn từ trang ấy ra đúng sàn và giữ quyền của vai ở sàn mới; người thuộc một sàn vẫn thấy trang, không thấy lối đổi; chữ lấy từ bảng nhãn» chưa?
- Kết quả nào là SỐNG: [đề xuất] Ở 360, 414, 1024, 1440, sáng và tối: nhóm của người có hồ sơ (tên, thư), Giao diện và các sàn mình thuộc; đổi sàn từ trang ấy ra đúng sàn và giữ quyền của vai ở sàn mới; người thuộc một sàn vẫn thấy trang, không thấy lối đổi; chữ lấy từ bảng nhãn
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Ở 360, 414, 1024, 1440, sáng và tối: nhóm của người có hồ sơ (tên, thư), Giao diện và các sàn mình thuộc; đổi sàn từ trang ấy ra đúng sàn và giữ quyền của vai ở sàn mới; người thuộc một sàn vẫn thấy trang, không thấy lối đổi; chữ lấy từ bảng nhãn» khi hết timebox
- Timebox: [đề xuất] 2026-12-14 (mốc Bỏ Sheet: Đầu chủ làm trọn việc hằng ngày trên Bảng hàng)
