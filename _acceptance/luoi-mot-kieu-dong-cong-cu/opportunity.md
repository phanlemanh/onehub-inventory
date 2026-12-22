---
schema_version: 1
slug: luoi-mot-kieu-dong-cong-cu
feature: "Người dùng thấy mọi bảng của ứng dụng có cùng một dòng công cụ: bên trái là thứ lọc dòng, bên phải là «Hiển thị» rồi «Toàn màn hình», không bảng nào còn nút «Cột» riêng; và kéo giãn được cột ở mọi bảng"
owner: phanlemanh@gmail.com
stage: discovery              # discovery | decided | archived
decision:         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: BH-7
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng BH-7 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/bo-cuc-bang-hang.md#405b9a2bff57c286d6f7402459af98e054d1e72c`
Mốc: chưa gắn — việc này chưa thuộc mốc nào của kế hoạch; mốc do Hỏi-1 của Cổng Phạm vi quyết.

Người dùng thấy mọi bảng của ứng dụng có cùng một dòng công cụ: bên trái là thứ lọc dòng, bên phải là «Hiển thị» rồi «Toàn màn hình», không bảng nào còn nút «Cột» riêng; và kéo giãn được cột ở mọi bảng

Vì sao: Chủ kho 19/12, khi xem bản chạy có BH-4: «Tôi thấy logic đang không nhất quán cần xem lại IA hoặc bố cục sắp xếp ví dụ như bảng hàng thì "hiển thị", Liên hệ thì "Cột" lúc bên trái lúc bên phải. Thống nhất hết về một nguyên tắc và nằm bên phải.»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] mọi bảng của ứng dụng (hôm nay tám) đã có cùng một dòng công cụ, và bảng sau này lệch kiểu thì máy có báo không?
- Kết quả nào là SỐNG: [đề xuất] mọi bảng (hôm nay tám) cùng một kiểu; ẩn hiện cột và nhóm dòng chỉ nằm trong «Hiển thị» ở bên phải; một phép kiểm máy đỏ khi một bảng lệch kiểu; `design/behaviors.md` ghi nguyên tắc thành một câu
- Kết quả nào là CHẾT: [đề xuất] còn một bảng có nút «Cột» riêng hay công cụ xem đứng bên trái, hoặc chỉ sửa được bằng cách chỉnh từng màn
- Timebox: hàng đầu tiên sau ra mắt 21/12/2026 (chủ kho duyệt ở Cổng Phạm vi 19/12, nhận khuyến nghị của Hỏi-1)

## Cổng Đáng

Chưa có chữ «build» riêng cho hàng này. Căn cứ để soạn là lời giao trực tiếp của chủ kho trong phiên này ngày 2026-12-19:
«Thống nhất hết về một nguyên tắc và nằm bên phải.» Giám sát đợt mở hàng từ lời ấy (G-1912-71). Chữ duyệt ở Cổng Phạm vi
xác nhận luôn việc đáng làm; máy để trống ô quyết định phía trên.
