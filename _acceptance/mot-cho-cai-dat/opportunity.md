---
schema_version: 1
slug: mot-cho-cai-dat
feature: "Nhân viên sàn tìm mọi cài đặt ở một mục cuối dải biểu tượng: cột thứ hai có nhóm của mình và nhóm của sàn (Thành viên, Nhãn riêng, Trường riêng, Từ điển giá trị, Căn chờ khớp, Nạp tệp, Mẫu nhập, Thuế phí), dải biểu tượng chỉ còn màn làm việc"
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build   # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-07T02:28:24Z   # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: IA-1
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng IA-1 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`
Mốc: Bỏ Sheet: Đầu chủ làm trọn việc hằng ngày trên Bảng hàng — 14/12/2026.

Nhân viên sàn tìm mọi cài đặt ở một mục cuối dải biểu tượng: cột thứ hai có nhóm của mình và nhóm của sàn (Thành viên, Nhãn riêng, Trường riêng, Từ điển giá trị, Căn chờ khớp, Nạp tệp, Mẫu nhập, Thuế phí), dải biểu tượng chỉ còn màn làm việc

Vì sao: Chủ kho 2026-12-04 muốn «gom setting về một nơi, bao gồm cá nhân và workspace»; phiên IA toàn ứng dụng so với mẫu Verve CRM của ReUI (trang https://claude.ai/artifact/GJALkFWNHP4zYgMmuq6mBZ) khuyên lối A: một mục cài đặt cuối dải, cột thứ hai hai nhóm đầu nhóm là tên người và tên sàn, menu tài khoản dẫn tắt vào nhóm của người; Chủ kho 2026-12-04 duyệt gom các quyết định còn chờ: «Duyệt cả theo khuyên». Lật hai điều ghi ngày 2026-11-17 ở hàng 1y: P3 (nhóm có tiêu đề ở cột thứ hai, khi ấy khuyên bỏ) và phần «không lấy hồ sơ» của A4; giữ khuôn App Shell của 1y và lối A của Cổng Phạm vi 7e (mỗi phần một bảng riêng). Bảng nhãn chưa có chữ cho tên mục chung: thêm vào `ontology/labels.yaml` là đổi nghĩa nghiệp vụ, nêu ở PR; «Tuỳ chỉnh của sàn» đã cấm chữ «Cài đặt sàn» (Hỏi-5 của 7e). Đứng sau VP10-4 vì «Nạp tệp» vào Tuỳ chỉnh của sàn ở hàng ấy

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Ở 360, 414, 1024, 1440, sáng và tối, theo từng vai: dải biểu tượng có Hôm nay, Bảng hàng, Đã gửi và một mục cài đặt cuối dải; cột thứ hai của mục ấy có hai nhóm, đầu nhóm là tên người và tên sàn, một kiểu mục, không số; Thành viên và mọi phần của Tuỳ chỉnh của sàn mở từ nhóm tên sàn, mỗi phần một địa chỉ, địa chỉ cũ chuyển tiếp tới địa chỉ mới; mỗi mục chỉ hiện với vai có quyền; menu tài khoản dẫn tắt vào nhóm của người và vẫn giữ Giao diện; tên mục lấy từ bảng nhãn, không dùng «Cài đặt sàn»» chưa?
- Kết quả nào là SỐNG: [đề xuất] Ở 360, 414, 1024, 1440, sáng và tối, theo từng vai: dải biểu tượng có Hôm nay, Bảng hàng, Đã gửi và một mục cài đặt cuối dải; cột thứ hai của mục ấy có hai nhóm, đầu nhóm là tên người và tên sàn, một kiểu mục, không số; Thành viên và mọi phần của Tuỳ chỉnh của sàn mở từ nhóm tên sàn, mỗi phần một địa chỉ, địa chỉ cũ chuyển tiếp tới địa chỉ mới; mỗi mục chỉ hiện với vai có quyền; menu tài khoản dẫn tắt vào nhóm của người và vẫn giữ Giao diện; tên mục lấy từ bảng nhãn, không dùng «Cài đặt sàn»
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Ở 360, 414, 1024, 1440, sáng và tối, theo từng vai: dải biểu tượng có Hôm nay, Bảng hàng, Đã gửi và một mục cài đặt cuối dải; cột thứ hai của mục ấy có hai nhóm, đầu nhóm là tên người và tên sàn, một kiểu mục, không số; Thành viên và mọi phần của Tuỳ chỉnh của sàn mở từ nhóm tên sàn, mỗi phần một địa chỉ, địa chỉ cũ chuyển tiếp tới địa chỉ mới; mỗi mục chỉ hiện với vai có quyền; menu tài khoản dẫn tắt vào nhóm của người và vẫn giữ Giao diện; tên mục lấy từ bảng nhãn, không dùng «Cài đặt sàn»» khi hết timebox
- Timebox: [đề xuất] 2026-12-14 (mốc Bỏ Sheet: Đầu chủ làm trọn việc hằng ngày trên Bảng hàng)
