---
schema_version: 1
slug: nap-tep-gia-tri-theo-nhom
feature: Đầu chủ trả lời mỗi nhóm giá trị một lần cho cả cột — các biến thể viết đã được gộp trước khi hỏi — câu trả lời ghi vào từ điển của sàn, và lần nạp sau cùng dạng không bị hỏi lại nhóm nào
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Phan Le Manh
decided_at: 2026-12-17T00:28:31Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-C2
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-C2 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca` — chưa có trang: mã GT1, mã GT2
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ trả lời mỗi nhóm giá trị một lần cho cả cột — các biến thể viết đã được gộp trước khi hỏi — câu trả lời ghi vào từ điển của sàn, và lần nạp sau cùng dạng không bị hỏi lại nhóm nào

Vì sao: Tệp thật có 53 cách viết ở cột pháp lý, 26 ở cột hoàn thiện. Giải pháp chủ kho chốt «Chốt như mẫu» (09/12). Lát giữa của NT-C theo lượt cắt 17/12 (chủ kho: «Đồng ý cách cắt»): phần hỏi người và ghi nhớ của sàn, có màn, tách khỏi phần đọc giá trị để mỗi vòng chấm nhỏ

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Biến thể (hoa thường, dấu cách thừa, chữ thừa) gộp thành một nhóm trước khi hỏi; mỗi nhóm hỏi một lần kèm số ô, câu trả lời áp cho mọi ô của nhóm trong cột; trả lời ghi vào từ điển của sàn, sàn khác không đọc được; lần nạp sau cùng dạng không hỏi lại nhóm nào; không ô nào mất; trên tệp thử theo dạng tệp thật, số câu hỏi giá trị của cột pháp lý và cột hoàn thiện giảm tới ngưỡng trình ở Cổng Phạm vi» chưa?
- Kết quả nào là SỐNG: [đề xuất] Biến thể (hoa thường, dấu cách thừa, chữ thừa) gộp thành một nhóm trước khi hỏi; mỗi nhóm hỏi một lần kèm số ô, câu trả lời áp cho mọi ô của nhóm trong cột; trả lời ghi vào từ điển của sàn, sàn khác không đọc được; lần nạp sau cùng dạng không hỏi lại nhóm nào; không ô nào mất; trên tệp thử theo dạng tệp thật, số câu hỏi giá trị của cột pháp lý và cột hoàn thiện giảm tới ngưỡng trình ở Cổng Phạm vi
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Biến thể (hoa thường, dấu cách thừa, chữ thừa) gộp thành một nhóm trước khi hỏi; mỗi nhóm hỏi một lần kèm số ô, câu trả lời áp cho mọi ô của nhóm trong cột; trả lời ghi vào từ điển của sàn, sàn khác không đọc được; lần nạp sau cùng dạng không hỏi lại nhóm nào; không ô nào mất; trên tệp thử theo dạng tệp thật, số câu hỏi giá trị của cột pháp lý và cột hoàn thiện giảm tới ngưỡng trình ở Cổng Phạm vi» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)
