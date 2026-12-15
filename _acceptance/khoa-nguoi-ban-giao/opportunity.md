---
schema_version: 1
slug: khoa-nguoi-ban-giao
feature: "Quản trị sàn khoá người đã nghỉ và Trưởng nhóm bàn giao căn, khách của người đó cho người khác, không còn căn hay khách nào bỏ trống; thêm ba việc: gỡ thành viên khỏi sàn, Đầu chủ nhận căn chưa ai giữ, và Trưởng nhóm đổi người giữ căn trong lúc làm việc thường ngày"
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Phan Le Manh
decided_at: 2026-12-13T20:23:06Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 18a
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 18a của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e` · `wiki/chu-de/nguoi-dung-va-vai.md#51a98d814aadfe53626d41f42b5584775806e346`
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Quản trị sàn khoá người đã nghỉ và Trưởng nhóm bàn giao căn, khách của người đó cho người khác, không còn căn hay khách nào bỏ trống; thêm ba việc: gỡ thành viên khỏi sàn, Đầu chủ nhận căn chưa ai giữ, và Trưởng nhóm đổi người giữ căn trong lúc làm việc thường ngày

Vì sao: Quyết định 0016: chủ sàn cần dữ liệu ở lại khi nhân viên rời đi. Cổng Phạm vi của hàng 10 ngày 2026-11-15 (Hỏi-4): chủ kho chọn để việc Đầu chủ nhận một căn chưa ai giữ về hàng này và mở rộng hàng thành «giao và bàn giao căn». Cổng Phạm vi của hàng 1t cùng ngày, bảng vòng đời đã duyệt: nhận căn, đổi người giữ căn, khoá và gỡ thành viên đều trỏ về hàng này

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Giao và bàn giao căn: Đầu chủ nhận được một căn chưa ai giữ («nhận căn») và thành người giữ căn ấy; Trưởng nhóm đổi được người giữ căn trong lúc làm việc thường ngày, không chỉ khi có người nghỉ; khoá thành viên và gỡ thành viên khỏi sàn mỗi việc có dòng quyền trong bảng quyền (hôm nay chưa có); nhận căn và đổi người giữ căn cũng là thao tác có tên trong bảng quyền, nút đi qua bộ nút theo quyền của hàng 9e; sau khi khoá hay gỡ một người và bàn giao xong, không căn hay khách nào còn đứng tên người ấy» chưa?
- Kết quả nào là SỐNG: [đề xuất] Giao và bàn giao căn: Đầu chủ nhận được một căn chưa ai giữ («nhận căn») và thành người giữ căn ấy; Trưởng nhóm đổi được người giữ căn trong lúc làm việc thường ngày, không chỉ khi có người nghỉ; khoá thành viên và gỡ thành viên khỏi sàn mỗi việc có dòng quyền trong bảng quyền (hôm nay chưa có); nhận căn và đổi người giữ căn cũng là thao tác có tên trong bảng quyền, nút đi qua bộ nút theo quyền của hàng 9e; sau khi khoá hay gỡ một người và bàn giao xong, không căn hay khách nào còn đứng tên người ấy
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Giao và bàn giao căn: Đầu chủ nhận được một căn chưa ai giữ («nhận căn») và thành người giữ căn ấy; Trưởng nhóm đổi được người giữ căn trong lúc làm việc thường ngày, không chỉ khi có người nghỉ; khoá thành viên và gỡ thành viên khỏi sàn mỗi việc có dòng quyền trong bảng quyền (hôm nay chưa có); nhận căn và đổi người giữ căn cũng là thao tác có tên trong bảng quyền, nút đi qua bộ nút theo quyền của hàng 9e; sau khi khoá hay gỡ một người và bàn giao xong, không căn hay khách nào còn đứng tên người ấy» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)
