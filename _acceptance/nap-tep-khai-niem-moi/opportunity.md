---
schema_version: 1
slug: nap-tep-khai-niem-moi
feature: Ontology có các khái niệm của lần nhập và của thấp tầng, đối chiếu RESO, để các hàng Nạp tệp và thấp tầng dùng tên và kiểu sinh ra thay vì tự đặt
owner: phanlemanh@gmail.com
stage: discovery              # discovery | decided | archived
decision:         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-F
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-F của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca` — chưa có trang: mã ON1, mã ON2, mã ON3
Mốc: chưa gắn — việc này chưa thuộc mốc nào của kế hoạch; gắn nó vào một mốc, hoặc ghi vì sao chưa.

Ontology có các khái niệm của lần nhập và của thấp tầng, đối chiếu RESO, để các hàng Nạp tệp và thấp tầng dùng tên và kiểu sinh ra thay vì tự đặt

Vì sao: Bốn chỗ sửa cho đúng chuẩn của bản giải pháp chủ kho nhận («Nhận cả hai», 09/12): từ mới vào glossary và nhãn, không mượn tên RESO sai nghĩa. Chủ kho 09/12 «Mở thấp tầng trong MVP»: các khái niệm thấp tầng vào lõi, không còn là trường riêng của sàn. Đổi ontology nên chủ kho soi

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Glossary, nhãn và thực thể có: vùng làm việc của sàn, bối cảnh lần nhập, nguồn bổ sung (mở rộng nguồn giá trị của tin ở 3h), hoàn thiện, vị trí lô, số tầng theo RESO Stories (Hỏi-4; câu giao ghi StoriesTotal), ngày nhận hàng theo RESO ListingContractDate nếu đối chiếu khớp nghĩa, loại hình thấp tầng (liền kề, song lập, tứ lập, shophouse, đơn lập — Hỏi-5) đối chiếu RESO PropertySubType; khái niệm RESO không có thì glossary ghi là của ta; giá gốc hợp đồng không dùng OriginalListPrice, hoàn thiện không dùng Furnished; make gen sinh kiểu mới, make ontology xanh; không đổi bảng hay màn nào» chưa?
- Kết quả nào là SỐNG: [đề xuất] Glossary, nhãn và thực thể có: vùng làm việc của sàn, bối cảnh lần nhập, nguồn bổ sung (mở rộng nguồn giá trị của tin ở 3h), hoàn thiện, vị trí lô, số tầng theo RESO Stories (Hỏi-4; câu giao ghi StoriesTotal), ngày nhận hàng theo RESO ListingContractDate nếu đối chiếu khớp nghĩa, loại hình thấp tầng (liền kề, song lập, tứ lập, shophouse, đơn lập — Hỏi-5) đối chiếu RESO PropertySubType; khái niệm RESO không có thì glossary ghi là của ta; giá gốc hợp đồng không dùng OriginalListPrice, hoàn thiện không dùng Furnished; make gen sinh kiểu mới, make ontology xanh; không đổi bảng hay màn nào
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Glossary, nhãn và thực thể có: vùng làm việc của sàn, bối cảnh lần nhập, nguồn bổ sung (mở rộng nguồn giá trị của tin ở 3h), hoàn thiện, vị trí lô, số tầng theo RESO Stories (Hỏi-4; câu giao ghi StoriesTotal), ngày nhận hàng theo RESO ListingContractDate nếu đối chiếu khớp nghĩa, loại hình thấp tầng (liền kề, song lập, tứ lập, shophouse, đơn lập — Hỏi-5) đối chiếu RESO PropertySubType; khái niệm RESO không có thì glossary ghi là của ta; giá gốc hợp đồng không dùng OriginalListPrice, hoàn thiện không dùng Furnished; make gen sinh kiểu mới, make ontology xanh; không đổi bảng hay màn nào» khi hết timebox
- Timebox: hết ngày 2026-12-13 — NT-G và NT-D chờ hàng này; giám sát đợt đặt mốc NT-F vào `main` trước hết ngày 13/12.
- Câu trả lời Hỏi-4 và Hỏi-5 ở Cổng Phạm vi sửa đồng thời ba dòng ngưỡng trên nếu khác khuyến nghị.
