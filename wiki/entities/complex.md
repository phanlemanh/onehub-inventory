---
type: entity
title: Complex (Phân khu)
links: [ontology/entities/Complex.yaml]
sources: ["_acceptance/danh-muc-can-nhu-onehub-invest/contract.md", "https://dd.reso.org/DD2.1/"]
summary: phân khu của một dự án
---

# Complex (Phân khu)

## Definition

Phân khu của một dự án, RESO `Building.ComplexName`. Lưu ở `catalog_nodes` với `node_type = complex`.

**Luật đã chốt ngày 23/12/2026** ([0097](../decisions/0097-luat-xep-cap-du-an.md), câu 4 và 5): phân khu là nhóm toà hoặc nhà trong một dự án, chỉ một cấp; một
toà thuộc nhiều nhóm lồng nhau thì lấy nhóm gần toà nhất. Tên chỉ là đợt mở bán hoặc loại hàng thì là tên gọi khác, không phải phân khu.
Phần mềm đã giữ một cấp; tên gọi khác và việc đưa toà lấy từ VNRE về đúng phân khu nằm ở mục chờ `DTH4`.

## Rules

Cha của phân khu luôn là một dự án; phân khu không làm cha của phân khu (luật `complex-under-project`).

## Where in the code

`src/modules/catalog/`, bảng trong `db/migrations/007_danh_muc_nhu_invest.sql`.

## History

Thêm ở hàng 7d (danh mục căn lưu như onehub-invest), 12/11/2026.

Luật, 23/12/2026: ghi luật xếp cấp dự án ([0097](../decisions/0097-luat-xep-cap-du-an.md)) vào trang này. Mô hình và mã chưa đổi.
