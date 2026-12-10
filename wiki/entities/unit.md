---
type: entity
title: Unit (Căn)
links: [ontology/entities/Unit.yaml]
sources: [onehub-quy-hang/CONTEXT.md, "https://dd.reso.org/DD2.1/Property/"]
summary: căn trong danh mục dùng chung
---

# Unit (Căn)

## Definition

Vật thể trong danh mục dùng chung: dự án → phân khu → toà → trục → căn, khoá `unt_`; tầng là chữ theo RESO `UnitFloorLocation`. Danh mục dùng chung mọi sàn nên căn không có `company_id`.
Trường theo RESO `Property`; RESO không có tài nguyên riêng cho căn.

## Rules

Loại hình chỉ gồm bốn cặp `PropertyType` / `PropertySubType` đã chốt. Khi chuyển mô-đun danh mục cần chốt: toà có ánh xạ
tài nguyên `Building` mới ở DD 2.1 không, và căn cho thuê có dùng `Residential Lease` không.

Căn thấp tầng (hàng NT-F) là cả ngôi nhà: `stories` là số tầng của chính căn (RESO `Stories`, không phải `StoriesTotal` của
toà); `finishLevel` là mức hoàn thiện khi bàn giao (thô, hoàn thiện ngoài, hoàn thiện cơ bản, hoàn thiện đầy đủ);
`lotPosition` là vị trí lô (lô góc, lô giữa, đầu dãy — một giá trị); `lowRiseType` là loại thấp tầng (liền kề, song
lập, tứ lập, shophouse, đơn lập). Ba khái niệm sau là của ta: RESO `Furnished`, `PropertyCondition`, `Duplex`,
`Quadruplex` mang nghĩa khác. Luật `low-rise-type-sub-type`: liền kề và shophouse đi với `PropertySubType` Townhouse,
ba loại còn lại với Single Family Residence; bộ nạp danh mục của hàng NT-G áp luật này. Cả bốn thuộc tính không bắt
buộc.

## Where in the code

`src/modules/catalog/`, bảng `catalog_units` (`db/migrations/007_danh_muc_nhu_invest.sql`).

## History

Lấy từ từ vựng của Quỹ hàng khi dựng kho, 09/11/2026. Hàng 7d (12/11/2026): thêm khoá `unt_`, trục, phân khu; tầng đổi sang chữ. Hàng NT-F (10/12/2026): thêm bốn thuộc tính
thấp tầng và luật ghép loại thấp tầng với loại nhà RESO; chưa có cột trong bảng.
