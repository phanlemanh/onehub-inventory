---
type: entity
title: Contact (Liên hệ)
links: [ontology/entities/Contact.yaml]
sources: [onehub-quy-hang/CONTEXT.md, "https://dd.reso.org/DD2.1/Contacts/"]
summary: một người làm việc với sàn
---

# Contact (Liên hệ)

## Definition

Một người làm việc với sàn: một người, nhiều số, một hay nhiều loại liên hệ, một người giữ. Ứng với tài nguyên `Contacts`
của RESO; DD 2.1 vẫn dùng tên số nhiều.

## Rules

Chủ nhà, người mua, người thuê là loại của liên hệ, không phải bản ghi riêng.

Số điện thoại nằm ở liên hệ (thuộc tính `phones`, dữ liệu cá nhân), không nằm ở căn hay lần chào: đổi số một lần thì
mọi căn của người đó thấy số mới ([0020](../decisions/0020-linked-sample-data-ocean-park.md)). Nhiều số của một người
nối bằng `", "` trong một chuỗi, vì ontology chưa có kiểu danh sách.

Từ hàng 13a: một liên hệ có một người phụ trách (`ownerMemberKey`, RESO OwnerMemberKey), mặc định là người thêm; chỉ người
được sửa liên hệ cả sàn mới bàn giao. «Của mình» trong bảng quyền là liên hệ mình phụ trách. Danh sách chỉ mang ba số cuối;
số đủ chỉ qua hàm `app.contact_phones`, cho người được sửa liên hệ ấy và người được xem số chủ nhà của căn gắn liên hệ ấy.
Liên hệ đang là chủ nhà một căn mà người phụ trách không được xem số chủ nhà thì người ấy thôi thấy, thôi sửa số và tên
(Hỏi-2 lối R1). Gỡ giữ dòng; liên hệ còn là chủ nhà một căn thì không gỡ được. Gộp B vào A giữ A, B trỏ về A (`mergedInto`).
Một số thuộc một liên hệ đang dùng.

## Where in the code

`src/modules/contacts/` — dữ liệu mẫu (`sample.ts`), luật nhập (`contacts.ts`, `phone.ts`), các lệnh `/api/v1/contacts`
(`contacts-http.ts`); lớp dữ liệu ở `db/migrations/022_chu_nha_cua_can.sql` và `db/migrations/028_lien_he_tren_luoi.sql`.

## History

Thêm `phones` cùng dữ liệu mẫu Ocean Park, 11/11/2026 (hàng lộ trình 1, `_acceptance/du-lieu-mau/`).

Lấy từ từ vựng của Quỹ hàng khi dựng kho, 09/11/2026. Bỏ luật giữ thông tin chủ nhà trong công ty cho MVP, xem [0014](../decisions/0014-mvp-product-rules.md).

Hàng 9e, 12/11/2026: bảng quyền có sáu dòng nháp cho liên hệ (xem, thêm, sửa, xoá, gộp, xoá tên và số theo yêu cầu), ô theo thông lệ CRM; chưa có cửa nào (hồ sơ `_acceptance/bo-nut-theo-quyen/`, sửa đổi của [0016](../decisions/0016-permission-model.md)).

Hàng 13a `lien-he-tren-luoi`, 07/12/2026: màn Liên hệ — người phụ trách, email, nguồn liên hệ, ghi chú, lần sửa đánh số,
gỡ, gộp; năm thao tác liên hệ chạy thật; vai API thôi đọc thẳng số (`_acceptance/lien-he-tren-luoi/`).
