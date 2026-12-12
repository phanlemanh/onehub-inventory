---
type: entity
title: OwnerFloorPrice (Giá đáy chủ nói)
links:
  [
    ontology/entities/OwnerFloorPrice.yaml,
    ontology/entities/Listing.yaml,
    ontology/entities/OwnerCall.yaml,
  ]
sources:
  [
    "_acceptance/can-cu-tra-gia/contract.md",
    "docs/superpowers/specs/2026-12-12-can-cu-tra-gia-design.md",
    "docs/superpowers/plans/2026-12-12-can-cu-tra-gia.md",
  ]
---

# OwnerFloorPrice (Giá đáy chủ nói)

## Definition

Một lần chủ nhà nói giá thấp nhất mình chịu bán căn, quy về tay, kèm ngày nói, người ghi và cuộc gọi đã ghi nó. Đầu chủ
gõ nó vào ô «Giá đáy mới» của tab «So giá» trong trạng thái Gọi, và nó lưu cùng lần «Lưu cuộc gọi». Không phải giá chào
của căn (`Listing.listPrice`): giá đáy không đổi giá trị nào của căn, không tăng phiên bản, không thêm việc nào vào sổ
việc. Là lớp «nguồn»: không ra khỏi sàn, không lưu trên máy.

## Rules

- Số nguyên đồng từ 1 triệu tới 1.000 tỷ, về tay; kiểm ở yêu cầu và ở bảng.
- Ngày nói là ngày của cuộc gọi theo lịch Việt Nam (UTC+7), không theo múi giờ của máy.
- Chỉ thêm cùng lần lưu cuộc gọi, trong cùng giao dịch, không bao giờ kèm «Không nghe máy»; phần nào của lần lưu bị từ
  chối thì không dòng giá đáy nào được ghi.
- Chỉ người được xem số chủ nhà của căn (người giữ căn, Trưởng nhóm) đọc được; luật hàng của bảng giữ cùng điều ấy,
  nên một câu đọc quên lọc vẫn không trả giá đáy. Người khác gọi cửa đọc nhận 403 không kèm số.
- Vai ứng dụng chỉ đọc và thêm; nói giá khác là một dòng mới. Căn bị xoá thì giá đáy xoá theo; xoá theo yêu cầu của chủ
  nhà làm ở tầng quản trị (giới hạn đã biết của hàng 14b).
- Thuộc module `contacts`, cạnh số chủ nhà; `listings` ghi nó cùng cuộc gọi qua hàm `contacts` mở ra.

## Where in the code

- Bảng, luật hàng theo sàn và theo ô xem số chủ nhà: `db/migrations/036_gia_day_chu_noi.sql`.
- Đọc và thêm: `src/modules/contacts/floor-prices.ts`; cửa đọc `GET /api/v1/listings/{id}/floor-prices`.
- Lần lưu cùng cuộc gọi: `src/modules/listings/floor-price-write.ts`, `src/modules/listings/listings-http.ts`.
- Tab «So giá»: `src/modules/listings/ui/record-parts/compare-tab.tsx`, `floor-field.tsx`.
- Bài thử: `tests/db/can-cu-tra-gia.db.test.ts`, `tests/can-cu-tra-gia-man.test.tsx`,
  `tests/can-cu-tra-gia-ra-ngoai.test.ts`, `tests/e2e/can-cu-tra-gia.spec.ts`, `tests/e2e-db/can-cu-tra-gia.spec.ts`.
- Quyết định: [0080](../decisions/0080-gia-day-bang-rieng-thuoc-contacts.md).

## History

- 2026-12-12 — hàng 14b `can-cu-tra-gia` thêm khái niệm, bảng và tab «So giá» của trạng thái Gọi.
