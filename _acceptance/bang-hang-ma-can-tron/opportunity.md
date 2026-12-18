---
schema_version: 1
slug: bang-hang-ma-can-tron
feature: Đầu chủ đọc và gõ trọn một mã căn — căn hộ hay thấp tầng, căn danh mục hay căn chờ khớp — ở cột Căn, ô lọc Căn và ô tìm, và ra đúng căn ấy
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: BH-2
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng BH-2 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/bo-cuc-bang-hang.md#405b9a2bff57c286d6f7402459af98e054d1e72c` — chưa có trang: mã MC1, mã MC2, mã MC3, mã MC4
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ đọc và gõ trọn một mã căn — căn hộ hay thấp tầng, căn danh mục hay căn chờ khớp — ở cột Căn, ô lọc Căn và ô tìm, và ra đúng căn ấy

Vì sao: Chủ kho 16/12 được hỏi «Chốt mã căn trọn ở cột Căn, Đường là cột riêng?», trả lời «Chốt như bản thử». NT-G đo cùng ngày: gõ mã đầy đủ ở ô lọc Căn hay ô tìm thì không ra căn gắn thẳng vào danh mục, có sẵn trên main và căn hộ cũng vậy, vì căn danh mục chỉ mang số căn còn căn chờ khớp mang mã của sàn

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: cột Căn hiện trọn mã với cả bốn loại căn; gõ mã đầy đủ ở ô lọc Căn và ở ô tìm đều ra đúng căn; gõ số căn trần vẫn ra, đường dẫn và góc nhìn cũ lọc bằng số căn trần vẫn chạy; thẻ điện thoại và hồ sơ căn không lặp toà hay dãy đã có trong mã; nhập lại cùng mã thì tin cũ và tin mới hiện một kiểu; ở 1440 cột Về tay vẫn nằm trong khung nhìn đầu như hàng Thuế phí đã hứa» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: cột Căn hiện trọn mã với cả bốn loại căn; gõ mã đầy đủ ở ô lọc Căn và ở ô tìm đều ra đúng căn; gõ số căn trần vẫn ra, đường dẫn và góc nhìn cũ lọc bằng số căn trần vẫn chạy; thẻ điện thoại và hồ sơ căn không lặp toà hay dãy đã có trong mã; nhập lại cùng mã thì tin cũ và tin mới hiện một kiểu; ở 1440 cột Về tay vẫn nằm trong khung nhìn đầu như hàng Thuế phí đã hứa
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: cột Căn hiện trọn mã với cả bốn loại căn; gõ mã đầy đủ ở ô lọc Căn và ở ô tìm đều ra đúng căn; gõ số căn trần vẫn ra, đường dẫn và góc nhìn cũ lọc bằng số căn trần vẫn chạy; thẻ điện thoại và hồ sơ căn không lặp toà hay dãy đã có trong mã; nhập lại cùng mã thì tin cũ và tin mới hiện một kiểu; ở 1440 cột Về tay vẫn nằm trong khung nhìn đầu như hàng Thuế phí đã hứa» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
