---
schema_version: 1
slug: don-mot-khoi-mot-kieu
feature: Người dùng gặp cùng một việc ở màn nào cũng thấy cùng một kiểu nút, cùng chỗ lưu và cùng cách trình bày
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NQ-C
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NQ-C của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/phat-sinh-1612.md#903c339b0d28c3f9432af4b4549837f25564524f`
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Người dùng gặp cùng một việc ở màn nào cũng thấy cùng một kiểu nút, cùng chỗ lưu và cùng cách trình bày

Vì sao: Soát nhất quán giao diện 19/12/2026. Chủ kho trả lời báo cáo: «Nhận cả ba», trong đó nhận các kiểu ở dòng «Khuyên» làm chuẩn cho hàng này

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Theo báo cáo: một khối «chọn một» chung, mục đang chọn tô nhạt (chỗ 3); nút đầu màn cùng cỡ, không dấu cộng (4); đáy bản nháp tạo mới của Liên hệ một nút trọn bề ngang, lúc sửa vẫn giữ «Thôi» và «Lưu» (5); chỗ lưu chủ nhà ở đầu phần bên phải (6); trang Cài đặt rộng hết (7); số điện thoại bấm được thì xanh, gạch chân (9); dòng nhãn và giá trị của Đã gửi theo khối của hồ sơ (10); màn trống một kiểu (11); sáu chỗ nhỏ còn lại của báo cáo. Ba chỗ hàng BH-7 để lại: Căn chờ khớp có tình trạng (chờ khớp, đã khớp) mà chưa có nút lọc nhanh «Trạng thái» như Bảng hàng; nút đầu màn ở màn không phải bảng (Thành viên, Thuế phí) theo cùng cỡ, chỉ có chữ; nút ở màn trống của Đã gửi. Thêm một chỗ tìm ra ở NQ-A: trạng thái Gọi của hồ sơ căn (call-mode.tsx) hỏi «Bỏ thay đổi?» khi mới chỉ chọn kết quả, chưa gõ chữ nào; luật leave-unsaved-asks chỉ hỏi khi có chữ đã gõ» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Theo báo cáo: một khối «chọn một» chung, mục đang chọn tô nhạt (chỗ 3); nút đầu màn cùng cỡ, không dấu cộng (4); đáy bản nháp tạo mới của Liên hệ một nút trọn bề ngang, lúc sửa vẫn giữ «Thôi» và «Lưu» (5); chỗ lưu chủ nhà ở đầu phần bên phải (6); trang Cài đặt rộng hết (7); số điện thoại bấm được thì xanh, gạch chân (9); dòng nhãn và giá trị của Đã gửi theo khối của hồ sơ (10); màn trống một kiểu (11); sáu chỗ nhỏ còn lại của báo cáo. Ba chỗ hàng BH-7 để lại: Căn chờ khớp có tình trạng (chờ khớp, đã khớp) mà chưa có nút lọc nhanh «Trạng thái» như Bảng hàng; nút đầu màn ở màn không phải bảng (Thành viên, Thuế phí) theo cùng cỡ, chỉ có chữ; nút ở màn trống của Đã gửi. Thêm một chỗ tìm ra ở NQ-A: trạng thái Gọi của hồ sơ căn (call-mode.tsx) hỏi «Bỏ thay đổi?» khi mới chỉ chọn kết quả, chưa gõ chữ nào; luật leave-unsaved-asks chỉ hỏi khi có chữ đã gõ
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Theo báo cáo: một khối «chọn một» chung, mục đang chọn tô nhạt (chỗ 3); nút đầu màn cùng cỡ, không dấu cộng (4); đáy bản nháp tạo mới của Liên hệ một nút trọn bề ngang, lúc sửa vẫn giữ «Thôi» và «Lưu» (5); chỗ lưu chủ nhà ở đầu phần bên phải (6); trang Cài đặt rộng hết (7); số điện thoại bấm được thì xanh, gạch chân (9); dòng nhãn và giá trị của Đã gửi theo khối của hồ sơ (10); màn trống một kiểu (11); sáu chỗ nhỏ còn lại của báo cáo. Ba chỗ hàng BH-7 để lại: Căn chờ khớp có tình trạng (chờ khớp, đã khớp) mà chưa có nút lọc nhanh «Trạng thái» như Bảng hàng; nút đầu màn ở màn không phải bảng (Thành viên, Thuế phí) theo cùng cỡ, chỉ có chữ; nút ở màn trống của Đã gửi. Thêm một chỗ tìm ra ở NQ-A: trạng thái Gọi của hồ sơ căn (call-mode.tsx) hỏi «Bỏ thay đổi?» khi mới chỉ chọn kết quả, chưa gõ chữ nào; luật leave-unsaved-asks chỉ hỏi khi có chữ đã gõ» khi hết timebox
- Timebox: [đề xuất] 2026-12-27 (mốc Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức)

## Cổng Đáng

Máy hỏi trong phiên sắp mốc lộ trình của Mac Studio (`local_e0d5d6d8-9fad-4581-b85b-b7f235e21fe3`): «Anh cho ghi «build» cả 30 việc, hay chỉ 7 việc của hai mốc «Bản thử» và «Đưa hàng vào» trước?», kèm bảng 30 việc có NQ-C. Chủ kho trả lời lúc 2026-12-22T01:30:23Z: «Build cả 30».
