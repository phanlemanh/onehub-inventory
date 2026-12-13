---
schema_version: 1
slug: luat-cham-va-bai-do-hong
feature: Luật chấm rút từ đợt nen thành một trang quyết định có dòng trỏ trong hướng dẫn kho, và các bài đo của hồ sơ đã ký thôi xanh âm thầm khi kho đổi cấu trúc
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build   # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-07T02:28:24Z   # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: V-2
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng V-2 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nen.md#62f3436c865d314a74eb1b137f40c1cf5f5789dd` — chưa có trang: mã P8
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Luật chấm rút từ đợt nen thành một trang quyết định có dòng trỏ trong hướng dẫn kho, và các bài đo của hồ sơ đã ký thôi xanh âm thầm khi kho đổi cấu trúc

Vì sao: Cùng gói đề xuất sửa ngày 2026-11-28 chủ kho «Duyệt gói» (G-2811-109): ba luật chấm rút từ hàng 11 — hàng «xem trước rồi ghi» phải có tiêu chí so giá trị, lỗi ngoài hợp đồng làm mất dữ liệu hay hở quyền thì chặn vòng, dáng lỗi lặp lần hai thì quét cả lớp — mới là luật của đợt, chưa là luật của kho; và có bài đo hỏng âm thầm khi kho đổi cấu trúc, chỉ lộ khi một làn ghim chạm. Lát 2 của hàng tách đôi (G-2911-7); chủ kho duyệt Cổng Phạm vi ngày 2026-11-29. Đợt xếp lát này sau 12, 19b, 3c, VP10-4 vì chạm cùng tệp. Lúc đóng đợt chưa có trên main. PR chạm hướng dẫn kho nên chủ kho gộp. Phát sinh trong đợt nen, dãy H; chủ kho giữ ở thẻ đóng đợt ngày 2026-12-02: «giữ: cả 14»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Trang quyết định có luật L1–L3, thêm L4 nếu chủ kho chọn, mỗi luật có gốc và cách áp, và hướng dẫn kho thêm đúng một dòng trỏ tới nó; lệnh quét ba lớp bài đo hỏng gọi tên mọi phép cấy trên bản chép; mỗi chỗ sửa có lượt đỏ đi đúng đường của lỗi thật; chạy bài cơ sở dữ liệu thiếu tên dãy thì dừng với câu nói tên biến thiếu; không phép đã ký nào bị bỏ hay hạ kỳ vọng» chưa?
- Kết quả nào là SỐNG: [đề xuất] Trang quyết định có luật L1–L3, thêm L4 nếu chủ kho chọn, mỗi luật có gốc và cách áp, và hướng dẫn kho thêm đúng một dòng trỏ tới nó; lệnh quét ba lớp bài đo hỏng gọi tên mọi phép cấy trên bản chép; mỗi chỗ sửa có lượt đỏ đi đúng đường của lỗi thật; chạy bài cơ sở dữ liệu thiếu tên dãy thì dừng với câu nói tên biến thiếu; không phép đã ký nào bị bỏ hay hạ kỳ vọng
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Trang quyết định có luật L1–L3, thêm L4 nếu chủ kho chọn, mỗi luật có gốc và cách áp, và hướng dẫn kho thêm đúng một dòng trỏ tới nó; lệnh quét ba lớp bài đo hỏng gọi tên mọi phép cấy trên bản chép; mỗi chỗ sửa có lượt đỏ đi đúng đường của lỗi thật; chạy bài cơ sở dữ liệu thiếu tên dãy thì dừng với câu nói tên biến thiếu; không phép đã ký nào bị bỏ hay hạ kỳ vọng» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)
