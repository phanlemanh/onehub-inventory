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
- Ba quyền cùng phạm vi (ListAgent căn mình giữ, TeamLead toàn sàn): thêm ảnh `addListingPhoto`; đổi bìa, chuyển ngăn
  `updateListingPhoto`; xoá và hoàn tác `removeListingPhoto`. Xem ngăn Nội bộ: `viewInternalPhotos` (cùng phạm vi). Xem
  ngăn Gửi được: `viewListings`. «Căn mình giữ» ở luật theo dòng là `app.listing_kept_by_me` (migration 022).
- Ảnh xếp theo lúc nó vào ngăn (`placed_at`), không theo lúc thêm: ảnh bìa đứng đầu; ảnh chuyển về Gửi được đứng cuối
  ngăn, ngày thêm giữ nguyên.
- Ảnh Nội bộ không bao giờ tới trang khách (SP-4); dữ liệu ảnh công khai chỉ có thứ tự, rộng, cao và đường đọc ảnh
  (`{order, width, height, href}`), dựng từ luật che, không giấu ở giao diện.
- Xoá là đánh dấu ai và lúc nào; «Hoàn tác» bỏ dấu; byte giữ 30 ngày rồi xoá hẳn.
- Ảnh có thể nhớ nguồn của nó (`sourceKey`, một mã ngẫu nhiên, không nói gì về cuộc trò chuyện). Trong một lần chào, một
  nguồn có nhiều nhất một ảnh đang dùng: thêm lại, hay hoàn tác khi ảnh đã được thêm lại, là `photo-again`.
- Xoá hẳn theo nguồn (`erasedAt`): ảnh Nội bộ đang dùng và ảnh đã gỡ của cả hai ngăn mất hẳn, không hoàn tác, byte dọn ở
  lượt dọn đầu tiên; ảnh Gửi được đang dùng ở lại, trừ khi căn của nó đã bị xoá. Ảnh nào cũng quên nguồn.

## Where in the code

Mô-đun `src/modules/listings/` giữ thực thể này (`architecture/modules.yaml`); kiểu sinh ở `src/generated/ontology.ts`.

- Bảng `listing_photos` và `photo_bytes`, luật theo dòng và quyền: `db/migrations/026_anh_can.sql`; chỗ trong ngăn
  (`placed_at`): `db/migrations/027_anh_can_cho_trong_ngan.sql`.
- Nguồn và xoá hẳn: `db/migrations/080_nguon_anh_the_can_va_anh_chu_gui.sql` (`app.photos_by_source`,
  `app.erase_photos_by_source`); đọc ảnh theo nguồn: `photos-of-source.ts`.
- Luật tệp và gỡ thông tin ẩn: `photos.ts`, `photo-metadata.ts`. Máy chủ ảnh (thêm, đổi bìa, chuyển ngăn, xoá, hoàn tác,
  đọc byte, dọn sau 30 ngày): `photos-server.ts`. Chỗ giữ byte: `photo-store.ts` (Postgres ở máy phát triển, CI và lượt
  chấm) và `photo-store-supabase.ts` (bản thử, bản thật — [0064](../decisions/0064-noi-giu-anh-cua-can.md)).
- Cửa `/api/v1`: `photos-http.ts`, đường ở `src/app/api/v1/listings/[id]/photos/` và `src/app/api/v1/listing-photos/`.
  Byte đọc qua máy chủ với `Cache-Control: private, no-store`.
- Dữ liệu ảnh cho trang khách: `public-photos.ts`. Giao diện: `ui/photos/` và `ui/record-parts/photos.tsx`,
  `ui/record-parts/photo-manager.tsx`.
- Dọn byte quá hạn trên bản thử, bản thật: `make don-anh` (`tools/deploy/don-anh.mjs`).

## History

Khai ngày 05/12/2026 (hàng lộ trình 15, `_acceptance/anh-va-san-sang-ban/`). Nơi giữ byte: trang quyết định 0064.

Cùng ngày, khi dựng: thêm `placed_at` (migration 027) vì bài chấm E5 đòi ảnh chuyển về Gửi được đứng cuối ngăn mà ngày
thêm không đổi; khoá đường đọc của dữ liệu công khai tên `href`, theo hợp đồng.

06/12: quyền quản ảnh `manageListingPhotos` tách làm ba (`addListingPhoto`, `updateListingPhoto`, `removeListingPhoto`) để
máy kiểm vòng đời thấy đủ thêm, đổi, xoá; ai được làm gì không đổi. Giám sát quyết 05/12, chủ kho thấy ở Cổng Bằng chứng
(`_acceptance/anh-va-san-sang-ban/decisions.jsonl`).

07/12: hai migration ảnh mang số 026 và 027 (022 của hàng 13; 024, 025 giữ cho #208, #207 theo phiếu sắp lượt #214), để
không nhánh nào phải đổi số sau khi chấm.

25/12: ảnh nhớ nguồn và xoá hẳn được theo nguồn (hàng ZL-7, `_acceptance/the-can-va-anh-chu-gui/`), nền để đưa ảnh chủ nhà
gửi trong cuộc trò chuyện vào ảnh của căn. Chủ kho cho hai hàm đặc quyền ở Cổng Kế hoạch.
