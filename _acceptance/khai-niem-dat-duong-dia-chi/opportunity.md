---
schema_version: 1
slug: khai-niem-dat-duong-dia-chi
feature: Ontology và từ điển có khái niệm dự án chờ khớp, đất, đường, địa chỉ và bộ trường theo loại hình, đối chiếu RESO, để các hàng sau dùng tên và kiểu sinh ra thay vì tự đặt
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-17T22:30:10Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: DT-4
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng DT-4 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/dung-thu-1512.md#859d506e254f439774a61676481ba9d6ca1fbf88` — chưa có trang: mã MH1, mã MH2, mã MH3, mã MH4, mã MH5
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Ontology và từ điển có khái niệm dự án chờ khớp, đất, đường, địa chỉ và bộ trường theo loại hình, đối chiếu RESO, để các hàng sau dùng tên và kiểu sinh ra thay vì tự đặt

Vì sao: Issue #327 mục 2 tới 5: mô hình chưa có diện tích đất, tên đường, địa chỉ, dự án chờ khớp, và mọi loại hình dùng chung một bộ trường. Lời chủ kho 16/12 về Đường ở đợt bo-cuc-bang-hang cần cùng khái niệm tên đường

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: từ điển, nhãn và thực thể có dự án chờ khớp của sàn; đất (diện tích đất theo RESO LotSizeArea, diện tích xây dựng, mặt tiền, chiều sâu, hình dạng lô); đường (tên đường theo RESO StreetName, loại đường, độ rộng, số mặt thoáng); địa chỉ là một tên gọi của căn; bộ trường của từng loại hình khai một lần; khái niệm RESO không có thì ghi là của ta, và không dùng lại tên RESO cho nghĩa khác (FrontageLength, RoadFrontageType); make gen sinh kiểu mới, make ontology xanh; không đổi bảng hay màn nào» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: từ điển, nhãn và thực thể có dự án chờ khớp của sàn; đất (diện tích đất theo RESO LotSizeArea, diện tích xây dựng, mặt tiền, chiều sâu, hình dạng lô); đường (tên đường theo RESO StreetName, loại đường, độ rộng, số mặt thoáng); địa chỉ là một tên gọi của căn; bộ trường của từng loại hình khai một lần; khái niệm RESO không có thì ghi là của ta, và không dùng lại tên RESO cho nghĩa khác (FrontageLength, RoadFrontageType); make gen sinh kiểu mới, make ontology xanh; không đổi bảng hay màn nào
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: từ điển, nhãn và thực thể có dự án chờ khớp của sàn; đất (diện tích đất theo RESO LotSizeArea, diện tích xây dựng, mặt tiền, chiều sâu, hình dạng lô); đường (tên đường theo RESO StreetName, loại đường, độ rộng, số mặt thoáng); địa chỉ là một tên gọi của căn; bộ trường của từng loại hình khai một lần; khái niệm RESO không có thì ghi là của ta, và không dùng lại tên RESO cho nghĩa khác (FrontageLength, RoadFrontageType); make gen sinh kiểu mới, make ontology xanh; không đổi bảng hay màn nào» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)

## Cổng Đáng

Chủ kho ngày 2026-12-18, trong phiên giám sát đợt `studio`, trả lời câu «Duyệt cách chia và Cổng Đáng «build» cho cả 13 hàng, hay ép cả 13 vào 21/12?» (sổ đợt `h-20261217T222022Z-148`): «Ép cả 13 vào 21/12». Giám sát ghi lời ấy là `build` cho cả 13 hàng BH và DT.
