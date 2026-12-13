---
schema_version: 1
slug: sua-go-xoa-du-lieu
feature: Đầu chủ sửa được liên hệ và gỡ căn tạo nhầm, còn yêu cầu xoá dữ liệu cá nhân của một người được xử lý xong mà lịch sử vẫn đúng
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Phan Le Manh
decided_at: 2026-12-13T20:54:40Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 18b
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 18b của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e` · `wiki/chu-de/lien-he.md#e42a0ae3eb85d1a28c18575c1a1545af316e9767`
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ sửa được liên hệ và gỡ căn tạo nhầm, còn yêu cầu xoá dữ liệu cá nhân của một người được xử lý xong mà lịch sử vẫn đúng

Vì sao: Quyết định 0016 và Nghị định 356 Điều 5: sửa và xoá theo yêu cầu có thời hạn; đứng sau hàng 13a để phủ cả chủ nhà lẫn khách

## Ngưỡng chết / ngưỡng UAT

Máy đề xuất từ câu giao và mốc của hàng; chủ kho sửa hay giữ ở Cổng Đáng.

- Câu hỏi phép đo trả lời: một yêu cầu xoá dữ liệu cá nhân của một người, và một căn tạo nhầm, có được người của sàn tự
  xử lý xong trong sản phẩm mà lịch sử căn vẫn đúng không?
- Kết quả nào là SỐNG: trên sàn đầu tiên, Trưởng nhóm xử lý một yêu cầu xoá trong một lần bấm, sau đó không còn tên hay
  số của người ấy trong dữ liệu sàn mà lịch sử các căn người ấy làm chủ vẫn đủ việc; Đầu chủ tự xoá được căn mình tạo nhầm
  mà không nhờ người vận hành sửa dữ liệu.
- Kết quả nào là CHẾT: một yêu cầu xoá phải nhờ người vận hành chạy lệnh tay, hoặc xoá xong lịch sử căn mất việc, hoặc căn
  tạo nhầm vẫn hiện ở Bảng hàng hay Hôm nay.
- Timebox: tới mốc Ra mắt 21/12/2026.
