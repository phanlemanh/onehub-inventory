---
schema_version: 1
slug: dong-hop-xoa-ca-lop
feature: Trưởng nhóm đóng hộp xoá dữ liệu cá nhân theo bất kỳ cách nào, lúc lần xoá đã xong, bị từ chối hay còn đang đi, và màn luôn báo đúng kết cục rồi đọc lại danh sách người đến hạn
owner: phanlemanh@gmail.com
stage: discovery              # discovery | decided | archived
decision:         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 18f
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 18f của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/phat-sinh-1612.md#903c339b0d28c3f9432af4b4549837f25564524f`
Mốc: chưa gắn — việc này chưa thuộc mốc nào của kế hoạch; gắn nó vào một mốc, hoặc ghi vì sao chưa.

Trưởng nhóm đóng hộp xoá dữ liệu cá nhân theo bất kỳ cách nào, lúc lần xoá đã xong, bị từ chối hay còn đang đi, và màn luôn báo đúng kết cục rồi đọc lại danh sách người đến hạn

Vì sao: Cổng Bằng chứng của hàng 18e ngày 17/12 (sổ `_acceptance/xoa-du-lieu-khong-sot/decisions.jsonl`, PR #340 đã gộp), chủ kho chọn «Ngoài-3: mở hợp đồng mới». Lỗi gốc: câu trả lời của lần xoá bị mất trên đường về mà lần xoá đã xong và không còn ai đến hạn thì màn báo «Chưa xoá» (`src/modules/contacts/ui/contacts-grid.tsx`). Đây là lần thứ tư cùng họ lỗi «đóng hộp xoá» (18e lượt 3, lượt 4, Ngoài-5, Ngoài-6), nên luật L3 của `wiki/decisions/0056-luat-cham-bai-do.md` đòi quét cả lớp bằng bảng viết trước, không sửa thêm một điểm. Cái giá khi chưa có hàng này: Trưởng nhóm thấy «Chưa xoá» dù đã xoá, rồi xoá lại hay báo sai cho khách

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: một bảng viết trước khi sửa, mỗi ô là một cách đóng hộp (Xoá, Thôi, Esc, đóng lúc lần gửi còn treo) ghép với một kết cục câu trả lời (thành công, bị từ chối, mất trên đường về, lỗi máy chủ), có số ô và lệnh tìm lại được; mỗi ô nói lời báo đúng và danh sách người đến hạn được đọc lại; mỗi ô có một bài thử đỏ khi bỏ sửa và xanh khi có; ô câu trả lời mất mà lần xoá đã xong, không còn ai đến hạn, báo «Đã xoá»; các bài 18b và 18e hiện có vẫn xanh, không bài nào bị bỏ hay nới» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: một bảng viết trước khi sửa, mỗi ô là một cách đóng hộp (Xoá, Thôi, Esc, đóng lúc lần gửi còn treo) ghép với một kết cục câu trả lời (thành công, bị từ chối, mất trên đường về, lỗi máy chủ), có số ô và lệnh tìm lại được; mỗi ô nói lời báo đúng và danh sách người đến hạn được đọc lại; mỗi ô có một bài thử đỏ khi bỏ sửa và xanh khi có; ô câu trả lời mất mà lần xoá đã xong, không còn ai đến hạn, báo «Đã xoá»; các bài 18b và 18e hiện có vẫn xanh, không bài nào bị bỏ hay nới
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: một bảng viết trước khi sửa, mỗi ô là một cách đóng hộp (Xoá, Thôi, Esc, đóng lúc lần gửi còn treo) ghép với một kết cục câu trả lời (thành công, bị từ chối, mất trên đường về, lỗi máy chủ), có số ô và lệnh tìm lại được; mỗi ô nói lời báo đúng và danh sách người đến hạn được đọc lại; mỗi ô có một bài thử đỏ khi bỏ sửa và xanh khi có; ô câu trả lời mất mà lần xoá đã xong, không còn ai đến hạn, báo «Đã xoá»; các bài 18b và 18e hiện có vẫn xanh, không bài nào bị bỏ hay nới» khi hết timebox
- Timebox: …
