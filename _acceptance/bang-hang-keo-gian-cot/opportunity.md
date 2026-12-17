---
schema_version: 1
slug: bang-hang-keo-gian-cot
feature: Đầu chủ kéo mép cột của Bảng hàng để giãn hay thu một cột, và trả về bề rộng mặc định khi cần
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: BH-5
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng BH-5 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/bo-cuc-bang-hang.md#405b9a2bff57c286d6f7402459af98e054d1e72c` — chưa có trang: mã KG1, mã KG2
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Đầu chủ kéo mép cột của Bảng hàng để giãn hay thu một cột, và trả về bề rộng mặc định khi cần

Vì sao: Chủ kho 16/12: «với data grid thường cho người dùng kéo giãn các cột?»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: kéo được mép cột bằng chuột và bằng bàn phím; có lối trả một cột và mọi cột về mặc định; bề rộng đã kéo còn sau khi tải lại trang; cột đứng yên không bị kéo tới mức che hết bảng; chưa kéo thì mọi bề rộng như trước, cột Về tay vẫn trong khung nhìn đầu ở 1440; design/behaviors.md mục Bề rộng cột sửa theo» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: kéo được mép cột bằng chuột và bằng bàn phím; có lối trả một cột và mọi cột về mặc định; bề rộng đã kéo còn sau khi tải lại trang; cột đứng yên không bị kéo tới mức che hết bảng; chưa kéo thì mọi bề rộng như trước, cột Về tay vẫn trong khung nhìn đầu ở 1440; design/behaviors.md mục Bề rộng cột sửa theo
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: kéo được mép cột bằng chuột và bằng bàn phím; có lối trả một cột và mọi cột về mặc định; bề rộng đã kéo còn sau khi tải lại trang; cột đứng yên không bị kéo tới mức che hết bảng; chưa kéo thì mọi bề rộng như trước, cột Về tay vẫn trong khung nhìn đầu ở 1440; design/behaviors.md mục Bề rộng cột sửa theo» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
