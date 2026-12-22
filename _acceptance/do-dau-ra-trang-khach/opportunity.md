---
schema_version: 1
slug: do-dau-ra-trang-khach
feature: Phép đo «số nhà không lộ ra trang khách» đọc chính phần trang khách nhận được, nên một trường nội bộ mới lọt ra ngoài thì phép đo đỏ ngay
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build
decided_by: Manh Phan
decided_at: 2026-12-22T02:05:42Z
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: DT-10
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng DT-10 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/dung-thu-1512.md#859d506e254f439774a61676481ba9d6ca1fbf88`
Mốc: chưa gắn — việc này chưa thuộc mốc nào của kế hoạch; gắn nó vào một mốc, hoặc ghi vì sao chưa.

Phép đo «số nhà không lộ ra trang khách» đọc chính phần trang khách nhận được, nên một trường nội bộ mới lọt ra ngoài thì phép đo đỏ ngay

Vì sao: Cổng Bằng chứng của hàng DT-4 (PR #358), mục Ngoài-7: chủ kho chọn «mở hợp đồng mới» ngày 18/12 (decisions.jsonl của _acceptance/khai-niem-dat-duong-dia-chi, mục 30 và 37). Phép đo E4 của DT-4 chỉ đọc hằng PUBLIC_UNIT_FIELDS trong src/modules/sharing/public-unit.ts, còn hàm dựng trang khách không đọc hằng ấy: số nhà lộ ra ở một hàng sau, như DT-8, thì không phép đo nào bắt

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: phép đo dựng phần trang khách thật từ một căn có đủ số nhà, tên đường và trường nội bộ, rồi đọc đầu ra; thêm một trường nội bộ vào đầu ra thì phép đo đỏ, bỏ ra thì xanh; trang khách và bản chép cho khách đều được đo; danh sách trường công khai và hàm dựng là một chỗ, không hai» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: phép đo dựng phần trang khách thật từ một căn có đủ số nhà, tên đường và trường nội bộ, rồi đọc đầu ra; thêm một trường nội bộ vào đầu ra thì phép đo đỏ, bỏ ra thì xanh; trang khách và bản chép cho khách đều được đo; danh sách trường công khai và hàm dựng là một chỗ, không hai
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: phép đo dựng phần trang khách thật từ một căn có đủ số nhà, tên đường và trường nội bộ, rồi đọc đầu ra; thêm một trường nội bộ vào đầu ra thì phép đo đỏ, bỏ ra thì xanh; trang khách và bản chép cho khách đều được đo; danh sách trường công khai và hàm dựng là một chỗ, không hai» khi hết timebox
- Timebox: [đề xuất] 2026-12-27 (mốc «Các hạng mục còn lại»)

## Lời chủ kho ở Cổng Đáng

22/12/2026, tại phiên dãy I, trả lời lần trình gộp Cổng Đáng và Cổng Phạm vi: «Làm, duyệt phạm vi DT-10». Lời trình đã nói chọn làm
cũng là nhận ngưỡng máy đề xuất trên thẻ, hạn 27/12.
