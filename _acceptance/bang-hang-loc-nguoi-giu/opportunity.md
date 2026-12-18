---
schema_version: 1
slug: bang-hang-loc-nguoi-giu
feature: Đầu chủ lọc Bảng hàng theo người giữ, hoặc xem cột «Người giữ», để tìm ngay các căn «Chưa ai giữ» mà không phải mở từng hồ sơ
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-18T14:05:00Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: BH-6
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng BH-6 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/bo-cuc-bang-hang.md#405b9a2bff57c286d6f7402459af98e054d1e72c`
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ lọc Bảng hàng theo người giữ, hoặc xem cột «Người giữ», để tìm ngay các căn «Chưa ai giữ» mà không phải mở từng hồ sơ

Vì sao: Cổng Phạm vi của hàng 18d, Hỏi-7: chủ kho trả lời «duyệt» ngày 18/12 (commit 7f9df7445 trên nhánh claude/18d-nhan-can-doi-nguoi-giu, decisions.jsonl mục 19), nhận khuyến nghị cắt bốn việc ra hàng sau và mở một hàng cho lọc «Chưa ai giữ» trên Bảng hàng. 18d cho Đầu chủ nhận căn chưa ai giữ, nhưng chưa có lối tìm những căn ấy trên bảng

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: chọn lọc «Chưa ai giữ» thì bảng chỉ còn căn chưa ai giữ, kể cả khi đã có lọc khác; lọc theo một người giữ cụ thể; lọc nằm trên địa chỉ trang để gửi và tải lại được; mỗi vai chỉ thấy căn vai ấy vốn được xem; nhãn lấy từ ontology/labels.yaml» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: chọn lọc «Chưa ai giữ» thì bảng chỉ còn căn chưa ai giữ, kể cả khi đã có lọc khác; lọc theo một người giữ cụ thể; lọc nằm trên địa chỉ trang để gửi và tải lại được; mỗi vai chỉ thấy căn vai ấy vốn được xem; nhãn lấy từ ontology/labels.yaml
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: chọn lọc «Chưa ai giữ» thì bảng chỉ còn căn chưa ai giữ, kể cả khi đã có lọc khác; lọc theo một người giữ cụ thể; lọc nằm trên địa chỉ trang để gửi và tải lại được; mỗi vai chỉ thấy căn vai ấy vốn được xem; nhãn lấy từ ontology/labels.yaml» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, khoảng 14:00Z, trong phiên giám sát đợt `studio`, trả lời sau khi PR #360 đưa hàng BH-6 vào lộ trình mà chưa gắn mốc: «BH6 đưa vào mốc». Sổ đợt ghi lời ấy lúc 14:05Z. Giám sát ghi lời ấy là `build` cho BH-6 và đưa hàng vào mốc Ra mắt 21/12.
