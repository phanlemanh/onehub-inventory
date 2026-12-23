---
type: entity
title: Subdivision (Dự án)
links: [ontology/entities/Subdivision.yaml]
sources: ["_acceptance/danh-muc-can-nhu-onehub-invest/contract.md", "https://dd.reso.org/DD2.1/"]
summary: dự án, gốc của danh mục dùng chung
---

# Subdivision (Dự án)

## Definition

Gốc của danh mục dùng chung, RESO `SubdivisionName`. Mọi sàn đọc, không sàn nào sửa; không có `company_id`. Lưu ở `catalog_nodes` với `node_type = project`, như `asset_nodes` của onehub-invest.

**Luật đã chốt ngày 23/12/2026** ([0097](../decisions/0097-luat-xep-cap-du-an.md), câu 1, 2 và 6): một tên là dự án khi có quyết định đầu tư riêng, hoặc do
chủ đầu tư khác đứng tên mở bán, kể cả khi nằm trong dự án khác. Tên chỉ gom nhiều dự án (như Ocean Park) là khu lớn, chỉ để tìm và lọc.
Chưa đủ căn cứ thì để là dự án riêng của sàn, giữ chữ sàn gõ. Câu «Dự án không có cha» ở mục Rules vẫn đúng với phần mềm hôm nay, và
sẽ đổi khi mục chờ `DTH4` được dựng. Dự án riêng của sàn đã có trong phần mềm; khu lớn và dự án mẹ thì chưa.

## Rules

Dự án không có cha.

## Where in the code

`src/modules/catalog/`, bảng trong `db/migrations/007_danh_muc_nhu_invest.sql`.

## History

Thêm ở hàng 7d (danh mục căn lưu như onehub-invest), 12/11/2026.

Luật, 23/12/2026: ghi luật xếp cấp dự án ([0097](../decisions/0097-luat-xep-cap-du-an.md)) vào trang này. Mô hình và mã chưa đổi.
