---
schema_version: 1
slug: noi-zalo-cua-san
feature: Quản trị sàn nối Zalo của sàn bằng quét mã, thấy kết nối còn sống hay đã mất, và ngắt được
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build   # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22   # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: ZL-1
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng ZL-1 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/zalo-1.md#981cc36aede0037559182937b75f55ccfe89015f` — chưa có trang: mã KN1, mã KN2, mã KN3
Mốc: chưa gắn — việc này chưa thuộc mốc nào của kế hoạch; gắn nó vào một mốc, hoặc ghi vì sao chưa.

Quản trị sàn nối Zalo của sàn bằng quét mã, thấy kết nối còn sống hay đã mất, và ngắt được

Vì sao: Chủ kho 2026-12-08: «Số Zalo của sàn», và «Dựng chạy thử nghiệm với môi trường hiện nay, khi đi vào quy mô trên nhiều sàn thì hạ tầng máy chủ hoàn toàn ở Việt Nam.» Mọi hàng sau của đợt đứng trên kết nối này, và rủi ro kỹ thuật của lối nối không chính thức nằm cả ở đây nên làm trước

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Trên bản thử, với một số Zalo thử: quét mã xong thì trạng thái thành «đã nối» và một tin nhắn tới số ấy được ghi nhận trong vòng một phút; dịch vụ bị dừng rồi chạy lại thì tự nối lại, không phải quét lại; phiên bị Zalo thu hồi thì trạng thái thành «hết phiên» và Quản trị sàn thấy lời báo ngay trong sản phẩm; chỉ Quản trị sàn thấy nút nối và ngắt; chìa phiên được mã hoá, không nằm trong bảng dữ liệu của sàn, không hiện trong nhật ký; sàn này không đọc được kết nối của sàn khác; không dòng mã nào tự gửi tin» chưa?
- Kết quả nào là SỐNG: [đề xuất] Trên bản thử, với một số Zalo thử: quét mã xong thì trạng thái thành «đã nối» và một tin nhắn tới số ấy được ghi nhận trong vòng một phút; dịch vụ bị dừng rồi chạy lại thì tự nối lại, không phải quét lại; phiên bị Zalo thu hồi thì trạng thái thành «hết phiên» và Quản trị sàn thấy lời báo ngay trong sản phẩm; chỉ Quản trị sàn thấy nút nối và ngắt; chìa phiên được mã hoá, không nằm trong bảng dữ liệu của sàn, không hiện trong nhật ký; sàn này không đọc được kết nối của sàn khác; không dòng mã nào tự gửi tin
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Trên bản thử, với một số Zalo thử: quét mã xong thì trạng thái thành «đã nối» và một tin nhắn tới số ấy được ghi nhận trong vòng một phút; dịch vụ bị dừng rồi chạy lại thì tự nối lại, không phải quét lại; phiên bị Zalo thu hồi thì trạng thái thành «hết phiên» và Quản trị sàn thấy lời báo ngay trong sản phẩm; chỉ Quản trị sàn thấy nút nối và ngắt; chìa phiên được mã hoá, không nằm trong bảng dữ liệu của sàn, không hiện trong nhật ký; sàn này không đọc được kết nối của sàn khác; không dòng mã nào tự gửi tin» khi hết timebox
- Timebox: [đề xuất] một tuần sau khi gộp
