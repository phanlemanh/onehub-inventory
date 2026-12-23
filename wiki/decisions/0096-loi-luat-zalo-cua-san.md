---
type: decision
title: SP-3 thêm Zalo của sàn do Quản trị sàn nối, người vẫn bấm gửi
links:
  [
    PRODUCT-INVARIANTS.md,
    AGENTS.md,
    wiki/decisions/0066-viet-lai-sp-3.md,
    docs/tri-thuc/wiki/dot/zalo-1.md,
  ]
sources:
  [
    "user, 2026-12-22 (Cổng Phạm vi và Cổng Kế hoạch loi-luat-zalo-cua-san: «Duyệt cả hai»)",
    _acceptance/loi-luat-zalo-cua-san/contract.md,
  ]
---

# 0096 SP-3 thêm Zalo của sàn do Quản trị sàn nối, người vẫn bấm gửi

## Status

Accepted, 2026-12-22, ở vòng `loi-luat-zalo-cua-san`. Chủ kho, cũng là chủ luật, duyệt lời luật và kế hoạch: «Duyệt cả hai».

## Context

Chủ kho chọn mô hình hộp thư chung ngày 08/12: sàn có một số Zalo chung, Quản trị sàn nối số ấy bằng quét mã. Câu luật ở quyết định
[0066](0066-viet-lai-sp-3.md) chỉ nói tới tài khoản Zalo của chính người dùng, và luật chỉ soi `src/**`, trong khi dịch vụ giữ kết
nối Zalo nằm ở `services/zalo/**`. Hàng nối Zalo của sàn (`noi-zalo-cua-san`) không được đi trước luật.

## Decision

Câu «Vì sao» của SP-3 nay là: «Tin ra ngoài luôn do một người bấm gửi. Người dùng được nối tài khoản Zalo của chính mình để nhắn và
trả lời ngay trong sản phẩm. Quản trị sàn được nối Zalo của sàn để người của sàn cùng nhắn và trả lời ngay trong sản phẩm. Sản phẩm
không tự trả lời và không đăng vào nhóm.»

- **Zalo của sàn** là một số Zalo thường của sàn, nối bằng quét mã. Không phải Zalo OA.
- **Zalo riêng của một người thì chỉ người ấy nhắn.** Hai loại nằm ở hai câu, để câu về Zalo của sàn không mở Zalo riêng cho người
  khác.
- Giữ nguyên: một người bấm gửi, không tự trả lời, không đăng vào nhóm.
- Phạm vi của luật thêm `services/zalo/**`. Tên luật, mức khó đảo, chủ luật và dòng dấu hiệu giữ nguyên.
- Bất biến 2 trong `AGENTS.md` đổi theo, cùng nghĩa.
- Tệp luật đổi trong một commit riêng, lời commit trích nguyên văn lời chủ kho.

## Consequences

- Màn nối Zalo của sàn được vào bản chính sau thay đổi này. Vòng này không thêm mã.
- Gửi hàng loạt: lời luật chưa nói, như từ quyết định 0066. Hàng gửi tin đầu tiên phải hỏi chủ kho.
- Dòng dấu hiệu chỉ bắt lời gọi gửi có chữ «zalo» đứng trước. Hàng gửi tin đầu tiên phải mở rộng nó.
- Hồ sơ `sp-3-viet-lai` giữ nguyên là lịch sử; phép đo của câu luật hiện hành nằm ở `loi-luat-zalo-cua-san`.
