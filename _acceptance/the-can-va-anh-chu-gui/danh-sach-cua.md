# Danh sách ghim sẵn, đối với từng thứ mới của hàng ZL-7

Lần thứ hai một danh sách cửa thiếu cửa mới của hàng (`khoa-ban-giao`, rồi `giao-san-khac`), nên quét cả lớp (quyết định 0056, L3).
Thứ mới của hàng: bốn cửa (`inbox.card`, `photos.picture`, `photos.add`, `photos.ofContact`) và một cửa đổi hình (`inbox.send` có thẻ căn); hai thao tác
(`attachUnitCard`, `addPhotoFromConversation`); hai bảng (`conversation_cards`, `conversation_photos`); mười cột (ba ở
`listing_photos`, bảy ở `conversation_entries`); chín hàm của di trú 080, 081.

## Tìm lại

In mọi tệp có nêu «anh em» cũ mà không nêu thứ mới. Tệp mới hiện ra ở đây phải có một dòng trong bảng dưới.

```bash
tim() { moi="$1"; shift; for cu in "$@"; do grep -rlwE "$cu" tests db/tests; done | sort -u | while read -r f; do grep -qwE "$moi" "$f" || echo "$f"; done; }
tim "conversation_cards|conversation_photos" conversation_entries conversation_viewers messaging_relations number_lookups
tim "unit_card_refusal|photos_by_source|contact_photos_erased" messaging_may_send messaging_refusal messaging_confirm conversation_units
tim "inbox\\.card|photos\\.add|createPhotosHandlers" "inbox\\.send" createInboxHandlers
tim "attachUnitCard|addPhotoFromConversation" sendMessage addInternalNote saveSenderAsContact
```

## Đã thiếu, nay có

| Danh sách | Thiếu gì | Nay |
| --- | --- | --- |
| `tests/db/giao-cua-world.ts`: mọi cửa của Hộp thư | cả nhóm cửa ảnh; `inbox.card` không nhận được mã căn | đủ. `tests/hop-thu-danh-sach-cua.test.ts` đỏ khi một nhóm cửa của mô-đun không có trong danh sách |
| `tests/db/giao-san-khac`: cửa, cột, bảng, hàm với sàn khác | ba cửa, tin có thẻ, hai bảng, mười cột, năm hàm; chỉ đọc di trú 074 đến 079 | đủ, đọc tới 081. Thêm người giữ căn ở cả hai sàn (Đầu chủ và Trưởng nhóm), hỏi cả cặp «cuộc bên này, căn bên kia» |
| `tests/db/giao-cua-tra-loi`: không cửa nào đưa trọn số điện thoại | ba cửa | đủ |
| `tests/e2e-db/giao-san-khac`, `giao-san` (`written`) | ba cửa, tin có thẻ; ba bảng trong dấu «không ghi gì» | đủ |
| `tests/zalo-khong-gui`: tệp chỉ ghi, không nhắn ai | `photos-http`, `photo-store` | đủ |
| `tests/db/nhan-can-doi-nguoi-giu`: thao tác theo người giữ căn | hai thao tác bị câu lọc bỏ qua lặng lẽ | bắt được, và trỏ rõ tới `the-can-anh-cua`, nơi đo đổi người giữ khi có cuộc |
| `tests/db/khoa-ban-giao-scene`: cửa của người bị khoá | hai thao tác | đủ từ r7 |
| `tests/db/xoa-du-lieu-khong-sot`, `ket-ban-khong-sot`: nơi có dữ liệu cá nhân | hai bảng, các cột | đủ từ r7 |
| Từng điều kiện về sàn trong hàm của 080, 081 | không bài nào bỏ đủ từng cái. Bản trước của tệp này còn ghi sai: bỏ riêng một điều kiện của `contact_photos_erased` thì không đổi gì | `tests/db/the-can-anh-hai-san`, chạy trong E5: 20 điều kiện của 12 hàm, bỏ từng cái một. Chín điều kiện không có gì đỡ, bỏ là lộ. Một trong số ấy là điều kiện đầu của `contact_photos_erased`: `conversations.contact_id` không có khoá ngoài, nên bỏ nó thì ảnh của sàn B mất theo người đã xoá ở sàn A. Hai điều kiện còn lại của hàm ấy có khoá `conversation_entries_conversation` đỡ |

Cửa thứ tư, `photos.ofContact` (ảnh của một người, đọc trước khi xoá, sau lưng thao tác `eraseContactPersonalData`), vào sau ba cửa kia
và đã có ở: `giao-cua-world`, `giao-san-khac` (Postgres và trình duyệt), `giao-cua-tra-loi`, `bang-quyen-api`, `permissions.test`,
`sua-go-xoa-du-lieu-mo-hinh.test`, `zalo-khong-gui`.

## Đã có sẵn

`bang-quyen` (cửa theo bảng, hàm), `bang-quyen-api`, `dang-nhap` (chủ hàm), `giao-ai-thay` (cột của vai danh tính; ba dòng chủ kho cho 26/12), `hop-thu.db` (hàm của dịch vụ; một hàm chủ kho cho 26/12), `cach-ly.sql`, `permissions.test`, `permission-table.test`,
`permitted-action.test`, `vai-man-so-man`.

## Không thêm, và vì sao

| Danh sách | Vì sao |
| --- | --- |
| `giao-guong` (sàn kia là một bản y hệt) | đo điều kiện sàn trong hàm của 074 đến 079. Điều kiện của 080, 081 đo từng cái một ở `tests/db/the-can-anh-hai-san`. 081 thay thân `messaging_refusal` mà giữ nguyên điều kiện sàn duy nhất của nó |
| `giao-ma-tran` (tám việc với bảy cuộc) | bảng của ZL-3. Ai kèm thẻ, ai thêm ảnh: `the-can-anh-cua`, mục «who may», viết tay bảy hạng người |
| `giao-chuyen-that` (`empty`), `hop-thu-san` (`stop`) | dọn cảnh; cảnh ấy không có thẻ hay ảnh, và hai bảng mất cùng tin của nó |
| `zalo-cua-san` (cột của bảng `messaging%`) | hàng không thêm cột nào vào các bảng ấy |
| `giao-nguon-so`, `giao-xoa-dua`, `giao-het-han`, `giao-dong-da-don`, `giao-mat-nguoi` | đo số điện thoại và người phụ trách; tên bảng cũ chỉ để dựng cảnh |
