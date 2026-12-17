---
schema_version: 1
slug: ghi-cuoc-goi-moi-trang-thai
feature: Đầu chủ ghi được cuộc gọi chủ nhà ở căn mình giữ dù căn đang ở trạng thái nào, và chỉ thấy các kết quả hợp với trạng thái ấy, gồm cả lối đưa căn về «Đang bán»
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: DT-2
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng DT-2 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/dung-thu-1512.md#859d506e254f439774a61676481ba9d6ca1fbf88` — chưa có trang: mã VG1, mã VG2, mã VG3, mã VG4, mã VG5
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ ghi được cuộc gọi chủ nhà ở căn mình giữ dù căn đang ở trạng thái nào, và chỉ thấy các kết quả hợp với trạng thái ấy, gồm cả lối đưa căn về «Đang bán»

Vì sao: Issue #326, chủ kho nêu 15/12: ghi cuộc gọi chỉ là ghi thông tin nên trạng thái nào cũng phải ghi được; vòng gọi hiện đang đứt vì mọi bước quay lại «Đang bán» đều không đi qua cuộc gọi

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: người giữ căn ghi được cuộc gọi ở cả sáu trạng thái; hai kết quả chỉ ghi dùng được ở mọi trạng thái và không đổi căn; mỗi kết quả làm đổi căn chỉ hiện ở trạng thái mà bước ấy được phép (STATUS_NEXT), và máy chủ từ chối kết quả không hợp; người không giữ căn vẫn không ghi được; cuộc gọi đã ghi trước đây đọc như cũ; bộ kiểm cách ly xanh» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: người giữ căn ghi được cuộc gọi ở cả sáu trạng thái; hai kết quả chỉ ghi dùng được ở mọi trạng thái và không đổi căn; mỗi kết quả làm đổi căn chỉ hiện ở trạng thái mà bước ấy được phép (STATUS_NEXT), và máy chủ từ chối kết quả không hợp; người không giữ căn vẫn không ghi được; cuộc gọi đã ghi trước đây đọc như cũ; bộ kiểm cách ly xanh
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: người giữ căn ghi được cuộc gọi ở cả sáu trạng thái; hai kết quả chỉ ghi dùng được ở mọi trạng thái và không đổi căn; mỗi kết quả làm đổi căn chỉ hiện ở trạng thái mà bước ấy được phép (STATUS_NEXT), và máy chủ từ chối kết quả không hợp; người không giữ căn vẫn không ghi được; cuộc gọi đã ghi trước đây đọc như cũ; bộ kiểm cách ly xanh» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
