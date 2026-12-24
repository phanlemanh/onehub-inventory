---
type: decision
title: Lịch sử của căn giữ chữ trạng thái gốc của tệp nạp
links:
  [
    wiki/decisions/0057-lich-su-tin-rao.md,
    wiki/entities/listing-event.md,
    ontology/entities/ListingEvent.yaml,
    src/modules/listings/events.ts,
    src/modules/listings/create.ts,
  ]
sources:
  [
    "user, 2026-12-22 (Cổng Phạm vi hàng NT-S: «Hỏi-4: lịch sử của căn; duyệt hay sửa: duyệt»; Cổng Kế hoạch «duyệt»)",
    "user, 2026-12-23 («NT-S: duyệt lối A và câu AC-3 mới trong thẻ thay thế»: chỉ nhận cụm trong danh sách đóng)",
    _acceptance/nap-tep-trang-thai-da-giao-dich/contract.md,
    _acceptance/nap-tep-trang-thai-da-giao-dich/design.md,
  ]
---

# 0100 Lịch sử của căn giữ chữ trạng thái gốc của tệp nạp

## Status

Accepted, 2026-12-22, ở hàng NT-S. Là ngoại lệ của quyết định 0057; phần còn lại của 0057 giữ nguyên.

## Context

Tệp của sàn ghi «Đã cọc», «Đang thuê», «Đã bán» ở cột trạng thái, còn căn mới nạp chỉ nhận được bốn trạng thái. Người trả
lời một lần cho cả nhóm, và sau đó không màn nào cho biết tệp đã ghi gì. Quyết định 0057 lại chỉ cho lịch sử ghi «đã đổi»
với chữ tự do, vì chữ tự do có thể mang tên hay số điện thoại.

## Decision

- Việc «Tạo lần chào» của căn tạo từ một lần nhập mang thêm `statusWritten`, là chữ trạng thái như tệp ghi. Chỉ việc tạo có
  khoá này; đổi trạng thái về sau vẫn ghi cũ → mới bằng mã.
- Chỉ ghi khi chữ khác tên trạng thái căn nhận và mỗi phần của ô là đúng một cụm trong danh sách đóng các chữ trạng thái
  (`src/modules/imports/status-written.ts`). Ô có chữ khác, số hay tên thì không ghi gì.
- Lối bị loại: ghi mọi ô, trừ ô đoán là có tên người. Hai vòng chấm và một người đọc độc lập đều tìm ra cách viết tên còn
  lọt; danh sách tên không bao giờ đủ, còn danh sách chữ trạng thái thì đọc hết được.
- Module nạp tệp quyết định ghi hay không, vì danh sách chữ trạng thái và cột của tệp nằm ở đó. Luật của lịch sử chỉ nhận chữ đã qua cửa ấy.
- Lối bị loại: chép vào trường «Ghi chú» của sàn. Sàn chưa có trường ấy thì không thấy chữ gốc.

## Consequences

- Người của sàn đọc được tệp đã ghi gì kể cả sau khi đã trả lời câu hỏi. Khách không đọc được: trang khách không đọc lịch sử.
- Sổ chỉ thêm, nên chữ đã ghi thì không sửa được; nó mất cùng lần chào khi hoàn tác lần nhập.
- Ô có lời thêm, như «Đang bán, view sông», không có chữ gốc ở lịch sử; chữ ấy chỉ còn trong tệp của sàn.
- Căn nạp trước hàng này không có chữ gốc ở lịch sử, và không được bù.
- Muốn giữ thêm một chữ tự do khác thì cần một quyết định mới, không nới khoá này.
