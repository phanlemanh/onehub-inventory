---
schema_version: 1
slug: so-do-bo-nguoi-da-khoa
feature: Lệnh số đo đợt bỏ Sheet không đếm người đã nghỉ và bị khoá vào mẫu số thành viên, để tỉ lệ người có việc ở sàn từng khoá người không bị kéo thấp
owner: phanlemanh@gmail.com
stage: discovery              # discovery | decided | archived
decision:         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 20b
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 20b của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`
Mốc: chưa gắn — việc này chưa thuộc mốc nào của kế hoạch; gắn nó vào một mốc, hoặc ghi vì sao chưa.

Lệnh số đo đợt bỏ Sheet không đếm người đã nghỉ và bị khoá vào mẫu số thành viên, để tỉ lệ người có việc ở sàn từng khoá người không bị kéo thấp

Vì sao: Cổng Bằng chứng của hàng 20 ngày 17/12 (sổ `_acceptance/so-do-dot-bo-sheet/decisions.jsonl`, PR #339), chủ kho chọn «Ngoài-1: mở hợp đồng mới» và «Ngoài-3: mở hợp đồng mới», hai mục cùng một lỗi: mẫu số «thành viên» của tỉ lệ «người có việc từ 3 ngày ở tuần hai» đếm cả người đã bị khoá, khác cách các phần khác trong kho định nghĩa thành viên (`tools/so-do/so-do.mjs`). Cái giá khi chưa có hàng này: tỉ lệ ở sàn từng khoá người đọc thấp hơn thực tế

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Mẫu số thành viên của lệnh không gồm người đã bị khoá, theo đúng định nghĩa thành viên đang dùng ở phần khác của kho; một ca kiểm trên dữ liệu mẫu có một người bị khoá cho đáp án khác khi bỏ điều kiện lọc; các ca kiểm hiện có của hàng 20 vẫn xanh; lệnh vẫn chỉ đọc và chỉ in số tổng hợp» chưa?
- Kết quả nào là SỐNG: [đề xuất] Mẫu số thành viên của lệnh không gồm người đã bị khoá, theo đúng định nghĩa thành viên đang dùng ở phần khác của kho; một ca kiểm trên dữ liệu mẫu có một người bị khoá cho đáp án khác khi bỏ điều kiện lọc; các ca kiểm hiện có của hàng 20 vẫn xanh; lệnh vẫn chỉ đọc và chỉ in số tổng hợp
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Mẫu số thành viên của lệnh không gồm người đã bị khoá, theo đúng định nghĩa thành viên đang dùng ở phần khác của kho; một ca kiểm trên dữ liệu mẫu có một người bị khoá cho đáp án khác khi bỏ điều kiện lọc; các ca kiểm hiện có của hàng 20 vẫn xanh; lệnh vẫn chỉ đọc và chỉ in số tổng hợp» khi hết timebox
- Timebox: …
