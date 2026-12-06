---
type: decision
title: Viết lại SP-3 — người dùng nối Zalo của mình, người vẫn bấm gửi
links:
  [
    PRODUCT-INVARIANTS.md,
    AGENTS.md,
    wiki/decisions/0014-mvp-product-rules.md,
    docs/tri-thuc/wiki/nen/san-pham.md,
  ]
sources:
  [
    "user, 2026-12-06 (sau vòng tư vấn KT-1 về hộp thư Zalo: «Bỏ luật SP-3 và viết lại», rồi «Chạy vòng nghiệm thu»)",
    "user, 2026-12-06 (Cổng Phạm vi sp-3-viet-lai: «duyệt»; Cổng Kế hoạch: «duyệt»)",
    _acceptance/sp-3-viet-lai/contract.md,
  ]
---

# 0066 Viết lại SP-3 — người dùng nối Zalo của mình, người vẫn bấm gửi

## Status

Accepted, 2026-12-06, ở vòng `sp-3-viet-lai`. Chủ kho, cũng là chủ luật, bảo nguyên văn «Bỏ luật SP-3 và viết lại», rồi
duyệt Cổng Phạm vi theo khuyến nghị của ba câu hỏi và duyệt kế hoạch.

## Context

Chủ kho chọn hướng sản phẩm hộp thư Zalo: người dùng nối tài khoản Zalo của chính mình bằng quét mã, rồi nhắn và trả lời
ngay trong Inventory, để giữ mạch quan hệ với đầu chủ.

Luật SP-3 «Người luôn là người bấm gửi» cấm đúng việc ấy. Câu «Vì sao» cũ ghi: không tích hợp gửi qua Zalo cá nhân,
không đăng vào nhóm, không tự trả lời; sản phẩm chỉ mở bảng chia sẻ của thiết bị. Câu bất biến 2 trong `AGENTS.md` nói
cùng ý: «No sending through personal Zalo».

## Decision

Câu «Vì sao» của SP-3 nay là: «Tin ra ngoài luôn do một người bấm gửi. Người dùng được nối tài khoản Zalo của chính mình
để nhắn và trả lời ngay trong sản phẩm. Sản phẩm không tự trả lời và không đăng vào nhóm.»

- Bỏ hai vế: không tích hợp gửi qua Zalo cá nhân; sản phẩm chỉ mở bảng chia sẻ của thiết bị.
- Giữ: không tự trả lời, không đăng vào nhóm. Tri thức nền của sản phẩm nói cùng ý: nhóm Zalo vẫn là kênh của người, máy
  không đăng hộ, không trả lời hộ.
- Giữ nguyên tên luật, mức khó đảo, chủ luật, dòng dấu hiệu và phạm vi. Dòng dấu hiệu không cấm: mọi dòng mã mới chạm cửa
  gửi Zalo, kể cả Zalo OA chính thức, phải có người duyệt ở Cổng Bằng chứng.
- Gửi hàng loạt: lời mới không nói. Hàng hộp thư sẽ quyết khi dựng.
- Bất biến 2 trong `AGENTS.md` đổi theo: «A person always presses send. A member may connect their own Zalo account and
  chat from inside the product. No posting to groups, no automatic replies.»
- Thay đổi tệp luật nằm trong một commit riêng chỉ chạm tệp ấy, lời commit trích nguyên văn lời chủ kho.

## Consequences

- Hộp thư Zalo cá nhân thôi bị luật chặn. Vòng này không dựng hộp thư và không thêm mã; chưa có hàng lộ trình nào cho
  hộp thư.
- Các rào cho hộp thư (vd gửi từng tin, chỉ lưu chat gắn liên hệ, giữ chìa phiên) chủ kho chưa quyết; hàng hộp thư sẽ
  trình chúng.
- Rủi ro của kênh không chính thức đã ghi nhận ở vòng tư vấn; chủ kho chốt nó không ảnh hưởng việc phát triển sản phẩm.
- Mục «Chữ của SP-3» trong phần «Còn mở» của quyết định 0065 (nối OneHub Invest hai chiều) thôi chặn nút «Mở Zalo».
- Các chỗ cũ còn trích lời cũ (ghi chú cạnh nút chia sẻ, `design/behaviors.md`, lộ trình, hồ sơ đã ký) giữ nguyên: nút
  chia sẻ vẫn không gửi gì, người bấm gửi trong ứng dụng của mình.
- Quyết định [0014](0014-mvp-product-rules.md) vẫn đúng: MVP giữ SP-1, SP-3, SP-4.
