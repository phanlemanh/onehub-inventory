---
schema_version: 1
slug: bang-hang-cot-trai-gap
feature: Đầu chủ mở, gập từng dự án và phân khu ở cột trái của Bảng hàng để tới đúng toà hay dãy mà không phải cuộn qua mọi toà của sàn
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: BH-1
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng BH-1 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/bo-cuc-bang-hang.md#405b9a2bff57c286d6f7402459af98e054d1e72c` — chưa có trang: mã CT1, mã CT2, mã CT3
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ mở, gập từng dự án và phân khu ở cột trái của Bảng hàng để tới đúng toà hay dãy mà không phải cuộn qua mọi toà của sàn

Vì sao: Chủ kho 16/12: «nếu một dự án như [Tên dự án] có thể cột sẽ rất dài». Hỏi dừng ở phân khu hay giữ toà và cho gập, chủ kho chọn: «dùng lại pnpm dlx shadcn@latest add @reui/c-sidebar-2 nhưng cho gập, không cần ô search vì trùng với header»; vạch ở mép cột: «Cho kéo luôn». Tệp thật đầu tiên của sàn có khoảng 1.500 căn thấp tầng, nhiều dãy, nên cột hôm nay sẽ dài ngay khi nạp

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: cột trái giữ ba tầng dự án, phân khu, toà hay dãy; gập và mở được bằng chuột và bàn phím; mở trang từ đường dẫn thì nhánh của nơi đang chọn mở sẵn; không có ô tìm trong cột, không mục nào mang số; vạch ở mép cột bấm thì gập, kéo thì đổi bề rộng, trong khoảng đã có; ngăn cột trái trên điện thoại làm như máy tính; đường dẫn và góc nhìn cũ vẫn mở đúng nơi» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: cột trái giữ ba tầng dự án, phân khu, toà hay dãy; gập và mở được bằng chuột và bàn phím; mở trang từ đường dẫn thì nhánh của nơi đang chọn mở sẵn; không có ô tìm trong cột, không mục nào mang số; vạch ở mép cột bấm thì gập, kéo thì đổi bề rộng, trong khoảng đã có; ngăn cột trái trên điện thoại làm như máy tính; đường dẫn và góc nhìn cũ vẫn mở đúng nơi
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: cột trái giữ ba tầng dự án, phân khu, toà hay dãy; gập và mở được bằng chuột và bàn phím; mở trang từ đường dẫn thì nhánh của nơi đang chọn mở sẵn; không có ô tìm trong cột, không mục nào mang số; vạch ở mép cột bấm thì gập, kéo thì đổi bề rộng, trong khoảng đã có; ngăn cột trái trên điện thoại làm như máy tính; đường dẫn và góc nhìn cũ vẫn mở đúng nơi» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
