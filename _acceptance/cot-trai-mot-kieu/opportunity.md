---
schema_version: 1
slug: cot-trai-mot-kieu
feature: "Nhân viên sàn mở Bảng hàng, Liên hệ hay Cài đặt và gặp cùng một kiểu cột trái: tên nhóm in hoa, mỗi mục có biểu tượng hoặc chấm màu, thẳng một lề, không ghi số"
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: BH-3
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng BH-3 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/bo-cuc-bang-hang.md#405b9a2bff57c286d6f7402459af98e054d1e72c` — chưa có trang: mã CT4, mã CT5
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Nhân viên sàn mở Bảng hàng, Liên hệ hay Cài đặt và gặp cùng một kiểu cột trái: tên nhóm in hoa, mỗi mục có biểu tượng hoặc chấm màu, thẳng một lề, không ghi số

Vì sao: Chủ kho 16/12: «Tôi không nghĩ bỏ cột trái nên sắp xếp lại để đồng nhất giao diện ở Liên Hệ», tên nhóm «IN HOA» như mẫu Verve, cột trái «Không ghi số». Sau khi nhận ảnh ba màn và được nói tên nhóm in hoa trái hai luật thiết kế, chủ kho trả lời câu «Chốt kiểu cột trái này cho cả ứng dụng?»: «Chốt như bản thử»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: tên nhóm in hoa cỡ 12 px bằng kiểu chữ, không sửa chữ trong ontology/labels.yaml; mục cấp một của ba màn thẳng một lề, có biểu tượng hoặc chấm màu, không vạch dọc, không số; mục vẫn hiện theo quyền như trước; đủ bốn khổ, sáng và tối; design/ia.md luật C-2 ghi cột trái là cách chia chính của màn; design/language.md và design/decisions.yaml ghi ngoại lệ chỉ cho tên nhóm ở cột trái» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: tên nhóm in hoa cỡ 12 px bằng kiểu chữ, không sửa chữ trong ontology/labels.yaml; mục cấp một của ba màn thẳng một lề, có biểu tượng hoặc chấm màu, không vạch dọc, không số; mục vẫn hiện theo quyền như trước; đủ bốn khổ, sáng và tối; design/ia.md luật C-2 ghi cột trái là cách chia chính của màn; design/language.md và design/decisions.yaml ghi ngoại lệ chỉ cho tên nhóm ở cột trái
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: tên nhóm in hoa cỡ 12 px bằng kiểu chữ, không sửa chữ trong ontology/labels.yaml; mục cấp một của ba màn thẳng một lề, có biểu tượng hoặc chấm màu, không vạch dọc, không số; mục vẫn hiện theo quyền như trước; đủ bốn khổ, sáng và tối; design/ia.md luật C-2 ghi cột trái là cách chia chính của màn; design/language.md và design/decisions.yaml ghi ngoại lệ chỉ cho tên nhóm ở cột trái» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
