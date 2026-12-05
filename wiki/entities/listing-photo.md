---
type: entity
title: ListingPhoto (Ảnh của căn)
links: [ontology/entities/ListingPhoto.yaml, wiki/decisions/0064-noi-giu-anh-cua-can.md]
sources: ["_acceptance/anh-va-san-sang-ban/design.md", "https://dd.reso.org/DD2.1/"]
summary: một ảnh của lần chào, ngăn Gửi được hay Nội bộ
---

# ListingPhoto (Ảnh của căn)

## Definition

Một ảnh của một lần chào (`Listing`) trong một sàn, theo RESO `Media`: mã ảnh (`MediaKey`), thứ tự (`Order`), ảnh bìa
(`PreferredPhotoYN`), loại tệp, rộng, cao. Ảnh nằm ở một trong hai ngăn theo `Media.Permission`: Gửi được (`Public`, được
gửi cho khách) hay Nội bộ (`Private`, chỉ người giữ căn và trưởng nhóm thấy). Máy chủ giữ một bản lớn và một bản nhỏ đã gỡ
mọi thông tin ẩn, không giữ bản gốc.

## Rules

- Ảnh và lần chào cùng một sàn.
- Mỗi lần chào có đúng một ảnh bìa còn hiệu lực khi đã có ảnh Gửi được; ảnh Nội bộ không bao giờ là bìa.
- JPEG, PNG, WebP theo byte đầu; tối đa 30 ảnh Gửi được và 20 ảnh Nội bộ mỗi lần chào, 20 ảnh mỗi lần chọn.
- Thêm, đổi bìa, chuyển ngăn, xoá và hoàn tác: `manageListingPhotos` (ListAgent căn mình giữ, TeamLead toàn sàn). Xem ngăn
  Nội bộ: `viewInternalPhotos` (cùng phạm vi). Xem ngăn Gửi được: `viewListings`.
- Ảnh Nội bộ không bao giờ tới trang khách (SP-4); dữ liệu ảnh công khai chỉ có thứ tự, rộng, cao.
- Xoá là đánh dấu ai và lúc nào; «Hoàn tác» bỏ dấu; byte giữ 30 ngày rồi xoá hẳn.

## Where in the code

Mô-đun `src/modules/listings/` giữ thực thể này (`architecture/modules.yaml`); kiểu sinh ở `src/generated/ontology.ts`.
Bảng, luật ảnh, máy chủ ảnh và cửa `/api/v1` đến ở các việc sau của kế hoạch
`docs/superpowers/plans/2026-12-05-anh-va-san-sang-ban.md`.

## History

Khai ngày 05/12/2026 (hàng lộ trình 15, `_acceptance/anh-va-san-sang-ban/`). Nơi giữ byte: trang quyết định 0064.
