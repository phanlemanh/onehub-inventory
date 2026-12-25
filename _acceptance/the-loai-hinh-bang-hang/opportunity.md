---
schema_version: 1
slug: the-loai-hinh-bang-hang
feature: Đầu chủ chia Bảng hàng theo thẻ loại hình và mỗi thẻ hiện bộ cột hợp với loại ấy
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-22T00:00:00Z
prototype:
  base_commit:
  disposition:
lo_trinh_ma: BHH2
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng BHH2 của lộ trình, đợt `bo-cuc-bang-hang`, mã phạm vi LH1, LH2, mốc 31/12. Hàng này còn nằm ở nhánh lộ trình
`docs/lo-trinh-nt-v`, chưa vào nhánh chính; tệp lộ trình trên nhánh chính vẫn ghi BHH2 là mục chờ.

Đầu chủ giữ cả căn hộ lẫn nhà phố, biệt thự thì mọi loại nằm lẫn trong một bảng. Cột chỉ có nghĩa với một loại (Tầng) để
trống ở loại kia. Chủ kho hỏi từ 15:24 ngày 16/12: «nếu trong trường hợp cả dữ liệu căn hộ và nhà phố, biệt thự thì dữ lệu bên
dưới tôi chưa rõ sẽ như thế nào» (`docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/loi-chu-kho.md`).

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] bấm một thẻ có ra đúng căn của loại ấy với bộ cột của nó, và mở lại được từ đường dẫn không?
- Kết quả nào là SỐNG: [đề xuất] phần «Tối thiểu» của hàng BHH2: bốn thẻ; thẻ và ô lọc cột Loại hình là một trạng thái; căn chưa
  rõ loại hình vẫn thấy ở Tất cả; góc nhìn đã lưu vẫn mở được; ở 1440 cột Về tay trong khung nhìn đầu ở mọi thẻ; điện thoại chọn
  được loại hình; không thêm số đếm ở cột thứ hai
- Kết quả nào là CHẾT: [đề xuất] thiếu một điều trên khi hết timebox
- Timebox: [đề xuất] 2026-12-31

## Cổng Đáng

Chủ kho đã trả lời trước khi ô này được mở. Máy chép lại từ trường `vi_sao` của hàng, không quyết thay:

- 22/12/2026, khi được hỏi có mở hàng này ngay sau hàng 3i không: «Mở, sau 3i». Giờ không được ghi nên `decided_at` chỉ đúng tới ngày.
- 25/12/2026, khi được hỏi xếp vào mốc nào: «Vào mốc 31/12».

Hai câu này là lời mở hàng và chọn mốc. Phạm vi chưa được duyệt.
