---
schema_version: 1
slug: go-thanh-vien
feature: Quản trị sàn gỡ được một thành viên khỏi sàn, và sau khi gỡ không căn hay khách nào còn đứng tên người ấy
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T01:35:52Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 18c
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 18c của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Quản trị sàn gỡ được một thành viên khỏi sàn, và sau khi gỡ không căn hay khách nào còn đứng tên người ấy

Vì sao: Chủ kho 2026-12-13 ở Cổng Phạm vi của hàng 18a gõ «duyệt hay sửa: duyệt», nhận khuyến nghị Hỏi-1: «Cắt phạm vi: vòng này làm lõi N8 (khoá, mở khoá, bàn giao trọn căn và khách, hoàn tác); ba việc thêm — gỡ thành viên khỏi sàn, Đầu chủ nhận căn chưa ai giữ, Trưởng nhóm đổi người giữ căn thường ngày — thành hàng mới 18c trong cùng mốc 21/12.» (_acceptance/khoa-nguoi-ban-giao/decisions.jsonl, dòng Hỏi-1). Ba việc này do Cổng Phạm vi hàng 10 (Hỏi-4) và hàng 1t ngày 2026-11-15 dồn về 18a. Lượt cắt 17/12 (chủ kho: «Đồng ý cách cắt») tách hàng này làm hai: hàng này giữ việc gỡ thành viên, hai việc về người giữ căn sang 18d

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: Quản trị sàn gỡ được một thành viên khỏi sàn; sau khi gỡ một người, không căn hay khách nào còn đứng tên người ấy; gỡ thành viên có dòng quyền trong bảng quyền, nút đi qua bộ nút theo quyền của hàng 9e» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: Quản trị sàn gỡ được một thành viên khỏi sàn; sau khi gỡ một người, không căn hay khách nào còn đứng tên người ấy; gỡ thành viên có dòng quyền trong bảng quyền, nút đi qua bộ nút theo quyền của hàng 9e
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: Quản trị sàn gỡ được một thành viên khỏi sàn; sau khi gỡ một người, không căn hay khách nào còn đứng tên người ấy; gỡ thành viên có dòng quyền trong bảng quyền, nút đi qua bộ nút theo quyền của hàng 9e» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)
