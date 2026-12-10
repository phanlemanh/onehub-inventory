---
type: entity
title: PendingUnit (Căn chờ khớp)
links:
  [
    ontology/entities/PendingUnit.yaml,
    wiki/decisions/0029-cau-hinh-san-dua-vao-danh-tinh-va-danh-muc.md,
  ]
sources:
  [
    "_acceptance/lop-rieng-cua-san/contract.md",
    "_acceptance/danh-muc-can-nhu-onehub-invest/de-xuat-nhap-la-luc-anh-xa.md",
  ]
summary: căn chờ khớp với danh mục
---

# PendingUnit (Căn chờ khớp)

## Definition

Căn sàn có mà danh mục chung chưa có, giữ nguyên mã sàn gõ; dùng được ngay.

## Rules

Tra mã trong sàn đi bốn nguồn: mã riêng → mã gốc → bộ đọc 8 dạng → căn chờ khớp. Khớp: tra danh mục trên mã của căn chờ, ra đúng một căn thì ghi khoá căn; không ra hay ra nhiều thì vẫn chờ. Danh mục chung không đổi dòng nào; khoá căn luôn trỏ căn có thật.

Thêm căn bằng tay (hàng 12): mã không có trong danh mục thì «Tạo căn tay» thêm một căn chờ khớp của sàn mang mã giữ
nguyên văn (cắt khoảng trắng hai đầu), toà và căn đã gõ, cùng giao dịch với lần chào. Một tin đang trỏ căn chờ gắn được
sang căn của danh mục; dòng liên kết căn chờ đóng lại, căn chờ còn nguyên
([0069](../decisions/0069-gan-tin-can-cho-sang-can-danh-muc.md)).

Ở Bảng hàng, căn chờ hiện bằng mã và chữ toà của sàn. Đã khớp thì nó mượn của căn danh mục năm thuộc tính (hàng 3h), tên
dự án và tên phân khu, và tên toà khi tệp không ghi toà; mã và chữ toà của sàn vẫn thắng. Căn chưa khớp không mượn gì nên
cột Dự án trống (`src/modules/listings/inventory-read.ts`).

## Where in the code

`src/modules/company-config/`, bảng trong `db/migrations/010_lop_rieng_cua_san.sql`, ghi qua `/api/v1/company-layer`. Màn xem lại và sửa: `/company-layer?part=pending-units` (`src/modules/company-config/ui/`), nút theo bảng quyền như hàng 9e.

## History

Thêm ở hàng 7e (lớp riêng của sàn), 13/11/2026; chủ kho duyệt phạm vi và kế hoạch cùng ngày.

Hàng 12, 06/12/2026: căn chờ khớp tạo từ bản nháp «Thêm căn», qua cửa `addPendingUnit` của company-config
([0068](../decisions/0068-listings-depends-on-company-config.md)).

Hàng can-cho-khop-muon-du-an, 10/12/2026: căn chờ đã khớp mượn tên dự án của danh mục để cột Dự án không trống; chủ kho
chọn giữ chữ toà của sàn (`_acceptance/can-cho-khop-muon-du-an/contract.md`).
