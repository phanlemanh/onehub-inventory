---
schema_version: 1
slug: nhan-can-va-doi-nguoi-giu
feature: Đầu chủ nhận được một căn chưa ai giữ và thành người giữ căn ấy, còn Trưởng nhóm đổi được người giữ căn trong lúc làm việc thường ngày
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Phan Le Manh
decided_at: 2026-12-17T00:28:31Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 18d
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 18d của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ nhận được một căn chưa ai giữ và thành người giữ căn ấy, còn Trưởng nhóm đổi được người giữ căn trong lúc làm việc thường ngày

Vì sao: Hai trong ba việc mà Cổng Phạm vi của hàng 18a (Hỏi-1, chủ kho 2026-12-13: «duyệt hay sửa: duyệt») đưa sang hàng 18c; trước đó do Cổng Phạm vi hàng 10 (Hỏi-4) và hàng 1t ngày 2026-11-15 dồn về 18a. Lượt cắt 17/12 (chủ kho: «Đồng ý cách cắt») tách chúng khỏi việc gỡ thành viên: khác màn, khác module, nên hai lát chạy song song được

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: Đầu chủ nhận được một căn chưa ai giữ («nhận căn») và thành người giữ căn ấy; Trưởng nhóm đổi được người giữ căn trong lúc làm việc thường ngày, không chỉ khi có người nghỉ; nhận căn và đổi người giữ căn mỗi việc có dòng quyền trong bảng quyền, nút đi qua bộ nút theo quyền của hàng 9e» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: Đầu chủ nhận được một căn chưa ai giữ («nhận căn») và thành người giữ căn ấy; Trưởng nhóm đổi được người giữ căn trong lúc làm việc thường ngày, không chỉ khi có người nghỉ; nhận căn và đổi người giữ căn mỗi việc có dòng quyền trong bảng quyền, nút đi qua bộ nút theo quyền của hàng 9e
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: Đầu chủ nhận được một căn chưa ai giữ («nhận căn») và thành người giữ căn ấy; Trưởng nhóm đổi được người giữ căn trong lúc làm việc thường ngày, không chỉ khi có người nghỉ; nhận căn và đổi người giữ căn mỗi việc có dòng quyền trong bảng quyền, nút đi qua bộ nút theo quyền của hàng 9e» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)
