---
type: entity
title: ListingOwner (Chủ của hàng)
links: [ontology/entities/ListingOwner.yaml, wiki/decisions/0103-giao-va-quyen-hop-thu.md]
sources: ["_acceptance/khai-lien-ket-chao-can/design.md", "https://dd.reso.org/DD2.1/"]
summary: chủ của một lần chào, theo vai
---

# ListingOwner (Chủ của hàng)

## Definition

Một liên hệ là chủ của một lần chào, theo vai bên bán (`Seller`) hay bên cho thuê (`Landlord`), trong một sàn. Đây là
cách quan hệ `Contact owns Listing` được lưu. Riêng của ta: RESO `ContactListings` là danh sách lần chào môi giới gửi cho
một liên hệ xem, nghĩa khác.

## Rules

Liên kết, liên hệ và lần chào cùng một sàn. Vai chỉ là bên bán hay bên cho thuê; người mua, người thuê không phải chủ.

Tên và số là của liên hệ, không của liên kết: sửa chủ nhà ngay ở hồ sơ căn là sửa liên hệ (`updateContact`), nên đổi ở mọi
căn người ấy làm chủ. Khi tên và số của liên hệ được xoá theo yêu cầu, liên kết ở lại với người thêm và lúc thêm; hồ sơ
căn đọc «Xoá theo yêu cầu» ở chỗ tên và không còn số để mở. Ghi chú cuộc gọi của căn không đổi theo, vì sổ cuộc gọi chỉ
thêm được dòng mới.

Khi hai liên hệ được gộp, liên kết còn nhớ căn ấy là của bên nào trước lần gộp (`side`). Hộp thư cần điều này để không coi
người bên này là chủ căn của bên kia. Để trống khi không ai nói chắc được, hay khi cả hai bên cùng làm chủ căn ấy. Không màn
nào hiện nó.

## Where in the code

`src/modules/contacts/` — kiểu sinh ở `src/generated/ontology.ts`, dữ liệu mẫu và bộ kiểm ở `sample.ts`. Phần chủ nhà của hồ
sơ căn: `src/modules/contacts/ui/owner-part.tsx`.

## History

Khai ngày 11/11/2026 (hàng lộ trình 1j, `_acceptance/khai-lien-ket-chao-can/`); trước đó là kiểu viết tay `OwnerLink`.
Ngày 16/12/2026 (hàng 18b, `_acceptance/sua-go-xoa-du-lieu/`): sửa được chủ nhà ở hồ sơ căn, và xoá tên, số theo yêu cầu
mà liên kết vẫn ở lại.
Ngày 24/12/2026 (hàng ZL-3, `_acceptance/hop-thu-giao-va-quyen/`, quyết định 0103): thêm bên trước lần gộp
(`db/migrations/074_giao_va_quyen_hop_thu.sql`).
