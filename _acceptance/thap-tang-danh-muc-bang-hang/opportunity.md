---
schema_version: 1
slug: thap-tang-danh-muc-bang-hang
feature: Đầu chủ thấy dãy và căn thấp tầng của dự án trong danh mục, lọc Bảng hàng theo phân khu và dãy, và căn chờ khớp thấp tầng tự khớp vào danh mục khi danh mục có căn ấy
owner: phanlemanh@gmail.com
stage: discovery              # discovery | decided | archived
decision:         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-G
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-G của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca` — chưa có trang: mã TT1, mã TT2, mã TT3
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ thấy dãy và căn thấp tầng của dự án trong danh mục, lọc Bảng hàng theo phân khu và dãy, và căn chờ khớp thấp tầng tự khớp vào danh mục khi danh mục có căn ấy

Vì sao: MỞ LẠI mục hoãn H6. Chủ kho 09/12: «Mở thấp tầng trong MVP». Điều kiện mở lại của H6 («có sàn cần bán thấp tầng trong đợt đang mở») đã đủ: tệp thật đầu tiên của sàn là thấp tầng toàn bộ. Không có hàng này thì sàn nạp được tệp nhưng mọi căn là căn chờ khớp và Bảng hàng không lọc theo dãy. Thay phần «MVP chỉ làm căn hộ» của ADR-0020 bằng trang quyết định 0076

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: danh mục dùng chung có dãy và căn thấp tầng, mã dạng dãy-số không có tầng; Bảng hàng lọc theo phân khu và dãy; căn chờ khớp thấp tầng khớp vào danh mục mà sàn không phải nhập lại; căn hộ đang có không đổi; bộ kiểm cách ly vẫn xanh» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: danh mục dùng chung có dãy và căn thấp tầng, mã dạng dãy-số không có tầng; Bảng hàng lọc theo phân khu và dãy; căn chờ khớp thấp tầng khớp vào danh mục mà sàn không phải nhập lại; căn hộ đang có không đổi; bộ kiểm cách ly vẫn xanh
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: danh mục dùng chung có dãy và căn thấp tầng, mã dạng dãy-số không có tầng; Bảng hàng lọc theo phân khu và dãy; căn chờ khớp thấp tầng khớp vào danh mục mà sàn không phải nhập lại; căn hộ đang có không đổi; bộ kiểm cách ly vẫn xanh» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)
