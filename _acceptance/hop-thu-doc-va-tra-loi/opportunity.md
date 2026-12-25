---
schema_version: 1
slug: hop-thu-doc-va-tra-loi
feature: Đầu chủ mở Hộp thư, đọc tin chủ nhà của căn mình giữ nhắn tới Zalo của sàn, và tự bấm gửi câu trả lời
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build   # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22   # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: ZL-2
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng ZL-2 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/zalo-1.md#981cc36aede0037559182937b75f55ccfe89015f` — chưa có trang: mã HT1, mã HT2, mã HT3, mã HT4
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Đầu chủ mở Hộp thư, đọc tin chủ nhà của căn mình giữ nhắn tới Zalo của sàn, và tự bấm gửi câu trả lời

Lời Cổng Đáng: chủ kho trả lời «Build cả 30» sáng 22/12/2026 ở phiên của Mac Studio, bảng 30 việc có ZL-2
(https://github.com/phanlemanh/onehub-inventory/pull/243#issuecomment-7933153363, chép lại lời, chưa đọc bản ghi gốc). Chủ kho mở
hàng này bằng «Mở cả hai» lúc 09:24 ngày 24/12/2026 ở phiên giám sát.

Vì sao: Chủ kho 2026-12-08: «Chủ nhà trước», «Lối A» (Hộp thư là một màn riêng), «Ở lại sàn», «Không, tên chỉ trong sổ». Đây là hàng đầu tiên người dùng thấy được hộp thư; ai thấy cuộc nào lấy từ người giữ căn đã có, chưa thêm quyền mới

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Tin chủ nhà nhắn tới hiện trong cuộc trò chuyện của đúng liên hệ theo số điện thoại; Đầu chủ chỉ thấy cuộc của chủ nhà có căn mình giữ; mỗi tin đi là một lần bấm «Gửi» và mang tên người bấm, chủ nhà không thấy tên ấy; tin gửi lỗi nói rõ là chưa đi và không tự gửi lại; đánh dấu Xong thì không gửi gì, chủ nhà nhắn lại thì cuộc tự mở lại; ghi chú nội bộ lưu trong cuộc và không có đường ra ngoài; chưa nối Zalo thì màn nói rõ và chỉ tới người nối được; người nghỉ việc thì cuộc trò chuyện vẫn ở sàn; chạy được ở khổ 360 và giao diện tối» chưa?
- Kết quả nào là SỐNG: [đề xuất] Tin chủ nhà nhắn tới hiện trong cuộc trò chuyện của đúng liên hệ theo số điện thoại; Đầu chủ chỉ thấy cuộc của chủ nhà có căn mình giữ; mỗi tin đi là một lần bấm «Gửi» và mang tên người bấm, chủ nhà không thấy tên ấy; tin gửi lỗi nói rõ là chưa đi và không tự gửi lại; đánh dấu Xong thì không gửi gì, chủ nhà nhắn lại thì cuộc tự mở lại; ghi chú nội bộ lưu trong cuộc và không có đường ra ngoài; chưa nối Zalo thì màn nói rõ và chỉ tới người nối được; người nghỉ việc thì cuộc trò chuyện vẫn ở sàn; chạy được ở khổ 360 và giao diện tối
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Tin chủ nhà nhắn tới hiện trong cuộc trò chuyện của đúng liên hệ theo số điện thoại; Đầu chủ chỉ thấy cuộc của chủ nhà có căn mình giữ; mỗi tin đi là một lần bấm «Gửi» và mang tên người bấm, chủ nhà không thấy tên ấy; tin gửi lỗi nói rõ là chưa đi và không tự gửi lại; đánh dấu Xong thì không gửi gì, chủ nhà nhắn lại thì cuộc tự mở lại; ghi chú nội bộ lưu trong cuộc và không có đường ra ngoài; chưa nối Zalo thì màn nói rõ và chỉ tới người nối được; người nghỉ việc thì cuộc trò chuyện vẫn ở sàn; chạy được ở khổ 360 và giao diện tối» khi hết timebox
- Timebox: [đề xuất] 2026-12-27 (mốc Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức)
