---
type: entity
title: OwnerCall (Cuộc gọi chủ nhà)
links: [ontology/entities/OwnerCall.yaml, ontology/entities/Listing.yaml]
sources:
  [
    "_acceptance/ghi-cuoc-goi/contract.md",
    "docs/superpowers/specs/2026-12-11-ghi-cuoc-goi-design.md",
    "docs/superpowers/plans/2026-12-12-ghi-cuoc-goi.md",
  ]
---

# OwnerCall (Cuộc gọi chủ nhà)

## Definition

Một cuộc gọi Đầu chủ gọi chủ nhà của một căn, lưu một lần từ trạng thái Gọi của hồ sơ căn: kết quả (hạ giá, giữ giá, đã
cọc, sàn mình bán, chủ bán nơi khác, không nghe máy), ghi chú tuỳ chọn tối đa 500 ký tự, người gọi và vai lúc ấy, lúc
lưu. Không phải một việc của sổ việc (`ListingEvent`): sổ việc chỉ thêm và không giữ chữ tự do (quyết định 0057), còn
ghi chú cuộc gọi là chữ tự do có thể nêu thế thương lượng của chủ nhà, nên cuộc gọi có bảng riêng `owner_calls`.

## Rules

- Một lần lưu, một giao dịch: thay đổi của căn, việc trong sổ việc và đúng một dòng cuộc gọi; phần nào bị từ chối thì
  không bảng nào được ghi.
- «Không nghe máy» chỉ thêm dòng cuộc gọi: không đổi giá trị nào của căn, không đổi lúc xác nhận, không tăng phiên bản,
  không mang mục thông tin.
- Chỉ Đầu chủ đang giữ căn «Đang bán» lưu được cuộc gọi; cơ sở dữ liệu kiểm lại cùng luật khi thêm.
- Ghi chú chỉ trả về cho người được xem số chủ nhà của căn (người giữ căn, Trưởng nhóm); người khác thấy dòng cuộc gọi
  không có ghi chú. Lọc ở câu đọc trên máy chủ.
- Cách ly theo sàn; vai ứng dụng chỉ đọc và thêm. Không có khoá chỉ-thêm cứng như sổ việc, để yêu cầu xoá dữ liệu cá
  nhân còn đường làm ở tầng quản trị.
- Gỡ một lần nhập giữ lại căn đã có cuộc gọi và nêu tên nó; cuộc gọi còn nguyên (Hỏi-8 của hàng 14a).
- Bảng quyền có thao tác riêng «Ghi cuộc gọi chủ nhà» (`recordOwnerCall`, chỉ Đầu chủ, trên căn mình giữ; migration
  035). Cuộc gọi vẫn lưu cùng lần lưu của căn; luật hàng của 034 là chốt ghi, ô quyền chỉ cho bảng quyền khớp quyền thật.
  Đọc cuộc gọi đi theo «Xem căn».

## Where in the code

- Bảng, luật hàng theo sàn, quyền: `db/migrations/034_cuoc_goi_chu_nha.sql`.
- Ghi và đọc: `src/modules/listings/owner-calls.ts`; lần lưu: `src/modules/listings/listings-http.ts`.
- Trạng thái Gọi: `src/modules/listings/ui/record-parts/call-mode.tsx` (kèm `call-calc.tsx`, `call-missing.tsx`); khuôn:
  `design/patterns/ho-so-can.md` (mục «Gọi»).
- Quyết định: [0079](../decisions/0079-ghi-cuoc-goi-bang-rieng.md).
- Bài thử: `tests/db/ghi-cuoc-goi.db.test.ts`, `tests/ghi-cuoc-goi-man.test.tsx`, `tests/e2e/ghi-cuoc-goi.spec.ts`,
  `tests/e2e-db/ghi-cuoc-goi.spec.ts`.

## History

- 2026-12-12 — hàng 14a `ghi-cuoc-goi` thêm khái niệm, bảng và trạng thái Gọi của hồ sơ căn.
- 2026-12-12 — sau Cổng Bằng chứng: thêm thao tác `recordOwnerCall` và ô quyền (migration 035) để bảng quyền khai đúng
  quyền ghi và đọc bảng `owner_calls` mà 034 cấp; bài kiểm `bang-quyen` đòi điều đó.
