---
schema_version: 1
slug: xoa-du-lieu-khong-sot
feature: Trưởng nhóm xoá dữ liệu cá nhân của một người theo yêu cầu, và sau đó tên và số của người ấy không còn sót ở liên hệ đã gỡ nào — kể cả khi câu trả lời của lần xoá bị mất trên đường về, hay hai số của người ấy trùng ba chữ số cuối
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T01:35:52Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 18e
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 18e của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/phat-sinh-1612.md#903c339b0d28c3f9432af4b4549837f25564524f` — chưa có trang: mã XD1, mã XD2
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Trưởng nhóm xoá dữ liệu cá nhân của một người theo yêu cầu, và sau đó tên và số của người ấy không còn sót ở liên hệ đã gỡ nào — kể cả khi câu trả lời của lần xoá bị mất trên đường về, hay hai số của người ấy trùng ba chữ số cuối

Vì sao: Lời ký Cổng Bằng chứng của hàng 18b ngày 16/12 (sổ 18b dòng 227): «Ngoài-6: mở hợp đồng mới; […] đếm số: nhận, sửa cùng hàng của Ngoài-6». Sổ 18b dòng 217: «Chạm dữ liệu cá nhân, luật 0056 không cho vào giới hạn đã biết»; cái giá khi chưa có hàng này: «tên và số ở một liên hệ đã gỡ có thể nằm lại tới khi có người gõ đúng số». Chủ kho 17/12: «Đồng ý cách cắt»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Máy chủ đã xoá xong mà câu trả lời mất trên đường về, rồi Trưởng nhóm bấm «Thôi» hay tải lại trang: màn vẫn nhắc mọi liên hệ đã gỡ mang cùng số, qua một hàm trả mọi liên hệ đã gỡ của một số; bảng «mọi đường qua một yêu cầu» của bài kiểm có hàng câu trả lời bị mất và mọi ô xanh; hai số của một người trùng ba chữ số cuối không bị coi là một, lời nhắc không sót số nào; hàm mới chỉ trả liên hệ của sàn đang đăng nhập và theo bảng quyền» chưa?
- Kết quả nào là SỐNG: [đề xuất] Máy chủ đã xoá xong mà câu trả lời mất trên đường về, rồi Trưởng nhóm bấm «Thôi» hay tải lại trang: màn vẫn nhắc mọi liên hệ đã gỡ mang cùng số, qua một hàm trả mọi liên hệ đã gỡ của một số; bảng «mọi đường qua một yêu cầu» của bài kiểm có hàng câu trả lời bị mất và mọi ô xanh; hai số của một người trùng ba chữ số cuối không bị coi là một, lời nhắc không sót số nào; hàm mới chỉ trả liên hệ của sàn đang đăng nhập và theo bảng quyền
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Máy chủ đã xoá xong mà câu trả lời mất trên đường về, rồi Trưởng nhóm bấm «Thôi» hay tải lại trang: màn vẫn nhắc mọi liên hệ đã gỡ mang cùng số, qua một hàm trả mọi liên hệ đã gỡ của một số; bảng «mọi đường qua một yêu cầu» của bài kiểm có hàng câu trả lời bị mất và mọi ô xanh; hai số của một người trùng ba chữ số cuối không bị coi là một, lời nhắc không sót số nào; hàm mới chỉ trả liên hệ của sàn đang đăng nhập và theo bảng quyền» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)
