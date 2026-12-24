---
type: entity
title: Subdivision (Dự án)
links: [ontology/entities/Subdivision.yaml, wiki/decisions/0089-nguon-du-an-vnre.md]
sources:
  [
    "_acceptance/danh-muc-can-nhu-onehub-invest/contract.md",
    "_acceptance/danh-muc-du-an-vnre/contract.md",
    "https://dd.reso.org/DD2.1/",
  ]
summary: dự án, gốc của danh mục dùng chung
---

# Subdivision (Dự án)

## Definition

Gốc của danh mục dùng chung, RESO `SubdivisionName`. Mọi sàn đọc, không sàn nào sửa; không có `company_id`. Lưu ở `catalog_nodes` với `node_type = project`, như `asset_nodes` của onehub-invest.

## Rules

Dự án không có cha.

Dự án đến từ tệp của kho hoặc từ danh sách của VNRE; bảng `catalog_project_sources` ghi nguồn, phường, chủ đầu tư và số toà. Những
trường ấy là của màn nội bộ, không ra trang khách. Dự án VNRE thôi liệt (`missingAt`) không bị xoá: căn giữ nguyên dự án, sàn đang dùng
vẫn chọn được, sàn chưa dùng thì thôi được gợi ý.

## Where in the code

`src/modules/catalog/`, bảng trong `db/migrations/007_danh_muc_nhu_invest.sql` và `db/migrations/069_nguon_du_an.sql`; lệnh nạp
`db/scripts/nap-du-an-vnre.ts`; luật «sàn nào được chọn dự án nào» ở `src/modules/company-config/projects.ts`.

## History

Thêm ở hàng 7d (danh mục căn lưu như onehub-invest), 12/11/2026.

Hàng DT-11, 23/12/2026: thêm nguồn VNRE và năm trường của nó.
