---
type: decision
title: Kết quả cuộc gọi chủ nhà theo trạng thái của căn
links:
  [
    wiki/entities/owner-call.md,
    ontology/entities/OwnerCall.yaml,
    db/migrations/056_cuoc_goi_moi_trang_thai.sql,
    src/modules/listings/owner-call.ts,
    src/modules/listings/save-door.ts,
    src/modules/listings/listings-http.ts,
    src/modules/listings/ui/record-parts/call-mode-rules.ts,
    design/patterns/ho-so-can.md,
  ]
sources:
  [
    _acceptance/ghi-cuoc-goi-moi-trang-thai/contract.md,
    docs/superpowers/specs/2026-12-18-ghi-cuoc-goi-moi-trang-thai-design.md,
    docs/superpowers/plans/2026-12-19-ghi-cuoc-goi-moi-trang-thai.md,
    "_acceptance/ghi-cuoc-goi-moi-trang-thai/decisions.jsonl",
  ]
---

# 0087 Kết quả cuộc gọi chủ nhà theo trạng thái của căn

## Status

Accepted, 2026-12-19. Chủ kho duyệt Cổng Phạm vi của hồ sơ `ghi-cuoc-goi-moi-trang-thai` (hàng DT-2) và kế hoạch thi công
ở Cổng 1.5 («Hỏi-1.5: theo khuyến nghị; duyệt kế hoạch»).

Bổ sung 2026-12-28 bởi [quyết định 0110](0110-hom-nay-mo-ho-so-trong-khung-chung.md): Hôm nay không còn bốn lựa chọn riêng. Cuộc gọi
ghi ở đó đi qua cửa cuộc gọi như ở hồ sơ căn, nên dòng nói về danh sách Hôm nay dưới Consequences đã hết hiệu lực.

## Context

Hàng 14a cho Đầu chủ ghi cuộc gọi chủ nhà, nhưng chỉ trên căn «Đang bán» và chỉ với sáu kết quả của căn đang chào. Đầu chủ
vẫn gọi chủ nhà của căn chưa đủ để rao, đang giao dịch, tạm ngừng, đã bán hay đã ngừng: những cuộc gọi ấy không có chỗ ghi,
và việc chủ nhà nói (tạm ngừng, bán lại, cọc bể) phải sửa tay ở nơi khác.

## Decision

- Người giữ căn ghi cuộc gọi ở mọi trạng thái. Mỗi trạng thái có tập kết quả riêng, một bảng duy nhất
  (`OUTCOMES_BY_STATUS`, `src/modules/listings/owner-call.ts`); màn, cửa ghi và bài kiểm cùng đọc nó.
- Kết quả đổi căn đi đúng một bước của vòng đời (`canMove`). Bốn kết quả chỉ ghi (đã nói chuyện, không nghe máy, vẫn ngừng,
  chủ muốn bán lại) chỉ thêm dòng cuộc gọi kèm ghi chú: không đổi căn, phiên bản hay lúc xác nhận, không mang mục trả lời
  hay giá đáy.
- Máy chủ từ chối kết quả ngoài tập của trạng thái trước khi ghi gì (`callParts`, `save-door.ts`). «Đã đủ thông tin» và
  «Chủ bán lại» chỉ đưa căn lên Đang bán khi căn đủ để rao sau khi ghép phần cuộc gọi mang theo, cùng luật `readyToList`
  của nút «Đưa lên Đang bán»; «Chủ bán lại» tính là đã xác nhận với chủ nhà.
- Bảng `owner_calls` nhận thêm tám kết quả (migration 056). Bảng không kiểm trạng thái: luật nghiệp vụ sống một chỗ, ở mã;
  bảng vẫn buộc đúng người, vai Đầu chủ và người giữ căn.
- Căn Đang bán giữ hàng phím H · G · B · K của hàng 14 và thêm hàng thứ hai phím 4–6 (phím 1–3 là ba lối của B); trạng
  thái khác một hàng, phím số.

## Consequences

- Cuộc gọi cũ đọc như cũ: sáu kết quả của hàng 14a giữ mã và nhãn.
- Danh sách Hôm nay vẫn bốn lựa chọn của hàng 14 và vẫn ghi qua thay đổi của căn (`writes: "change"`); hồ sơ căn ghi qua
  cửa cuộc gọi (`writes: "call"`).
- Thêm một trạng thái hay một bước vòng đời thì phải thêm dòng của nó vào bảng kết quả; bài kiểm đòi mỗi bước có ít nhất
  một kết quả.

## Alternatives

- Cho mọi kết quả ở mọi trạng thái, để máy chủ báo lỗi khi không hợp: bỏ, vì Đầu chủ thấy nút không dùng được.
- Kiểm trạng thái ngay trong cơ sở dữ liệu: bỏ, vì luật vòng đời đã sống ở `edit-rules.ts`; hai chỗ giữ một luật sẽ lệch.
