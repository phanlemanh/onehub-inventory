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
- Chỉ ghi khi chữ khác tên trạng thái căn nhận. Không ghi ba loại ô: ô mà luật che thấy có dữ liệu người; ô viết
  lại một tên hay số đã bị che ở bất kỳ ô nào của tệp, kể cả cột khác; và ô mang lỗi công thức. So theo đoạn chữ mà luật che đã thay, không theo cả ô: phần chữ quanh tên khác đi vẫn bị
  giữ. Luật che là nơi duy nhất nhận ra tên; mã khác hỏi nó đã thay đoạn nào.
- Module nạp tệp quyết định ghi hay không, vì luật che và cả tệp nằm ở đó. Luật của lịch sử chỉ nhận chữ đã qua cửa ấy.
- Lối bị loại: chép vào trường «Ghi chú» của sàn. Sàn chưa có trường ấy thì không thấy chữ gốc.

## Consequences

- Người của sàn đọc được tệp đã ghi gì kể cả sau khi đã trả lời câu hỏi. Khách không đọc được: trang khách không đọc lịch sử.
- Sổ chỉ thêm, nên chữ đã ghi thì không sửa được; nó mất cùng lần chào khi hoàn tác lần nhập.
- Căn nạp trước hàng này không có chữ gốc ở lịch sử, và không được bù.
- Muốn giữ thêm một chữ tự do khác thì cần một quyết định mới, không nới khoá này.
