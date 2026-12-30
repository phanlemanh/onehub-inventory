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

Từ hàng 18b: Trưởng nhóm xoá tên và số của một người theo yêu cầu của chính người đó (`eraseContactPersonalData`, ô cả
sàn, không hoàn tác). Dòng liên hệ còn, tên và số thành rỗng, kèm ai xoá, lúc nào và ngày nhận yêu cầu; căn và lịch sử
trỏ dòng ấy vẫn đúng, màn hiện «Xoá theo yêu cầu» thay tên. Dòng đã xoá không sửa, gộp hay xoá lại được; chuỗi gộp trỏ về
nó cũng mất tên và số. Liên hệ đã gỡ không còn trên lưới: Trưởng nhóm gõ số đủ vào ô lọc số thì thấy nó, dòng mờ, chỉ có
mục xoá (Hỏi-12). Số chỉ là duy nhất giữa các liên hệ đang dùng, nên xoá một người có thể còn liên hệ đã gỡ mang cùng số:
lệnh xoá trả lại tối đa 50 người ấy mỗi lần, màn mở lần lượt để xoá nốt và chỉ báo xong khi không còn ai; quá 50 người mà
trình duyệt không biết số thì màn nói vẫn còn và bảo gõ lại số. Thêm một dòng mang sẵn dấu xoá bị từ chối: chỉ hàm `app.erase_contact` đặt dấu ấy.

Từ hàng 18e: ngay trong lần xoá, trước khi làm rỗng số, máy chủ đánh dấu «đến hạn xoá» (`eraseDueOn`, chỉ một ngày: ngày
nhận yêu cầu) lên mọi liên hệ đã gỡ còn mang số của người ấy — so đủ cả số, kể cả số chỉ còn ở dòng đã gộp, không so ba số
cuối. Hai yêu cầu cùng đánh dấu một người thì giữ ngày sớm hơn; đánh dấu không đổi lần sửa; xoá người ấy thì dấu rỗng; lần
xoá bị từ chối thì dấu lùi theo. Lưới Liên hệ của Trưởng nhóm đọc dòng đến hạn từ máy chủ: dòng mờ ở đầu lưới kèm một dòng
nhắc, còn nguyên sau «Thôi», sau câu trả lời bị mất và sau khi tải lại trang; vai khác không nhận dòng nào. Hộp xoá nốt mở
từ dòng đến hạn lấy ngày của dấu. Thay câu «còn N số chưa tra» và lối «gõ lại số» của hàng 18b. Tra một số ra mọi liên hệ
đã gỡ mang số ấy, không chỉ người gỡ gần nhất.

## Where in the code

`src/modules/contacts/` — dữ liệu mẫu (`sample.ts`), luật nhập (`contacts.ts`, `phone.ts`), các lệnh `/api/v1/contacts`
(`contacts-http.ts`); lớp dữ liệu ở `db/migrations/022_chu_nha_cua_can.sql` và `db/migrations/028_lien_he_tren_luoi.sql`.
Hàng 18b: lệnh xoá tên và số ở `erase.ts` (`POST /api/v1/contacts/[id]/erase`), hộp ở `ui/erase-dialog.tsx`, tra liên hệ đã
gỡ bằng số ở `contacts-http.ts`; hàm `app.erase_contact` ở `db/migrations/044_sua_go_xoa_du_lieu.sql`, hàm
`app.removed_contact_for_phone` (hàng 18e thay bằng hàm mới, gỡ hàm này) và trigger chặn dấu xoá khi thêm ở
`db/migrations/045_tra_lien_he_da_go.sql`. Hàng 18e: cột `contacts.erase_due_on`, hàm `app.removed_contacts_for_phone`
và `app.mark_same_number_for_erase` ở `db/migrations/049_xoa_du_lieu_khong_sot.sql`; dòng đến hạn ở `contacts-http.ts`
và `ui/contacts-grid.tsx`.

## History

Thêm `phones` cùng dữ liệu mẫu Ocean Park, 11/11/2026 (hàng lộ trình 1, `_acceptance/du-lieu-mau/`).

Lấy từ từ vựng của Quỹ hàng khi dựng kho, 09/11/2026. Bỏ luật giữ thông tin chủ nhà trong công ty cho MVP, xem [0014](../decisions/0014-mvp-product-rules.md).

Hàng 9e, 12/11/2026: bảng quyền có sáu dòng nháp cho liên hệ (xem, thêm, sửa, xoá, gộp, xoá tên và số theo yêu cầu), ô theo thông lệ CRM; chưa có cửa nào (hồ sơ `_acceptance/bo-nut-theo-quyen/`, sửa đổi của [0016](../decisions/0016-permission-model.md)).

Hàng 13a `lien-he-tren-luoi`, 07/12/2026: màn Liên hệ — người phụ trách, email, nguồn liên hệ, ghi chú, lần sửa đánh số,
gỡ, gộp; năm thao tác liên hệ chạy thật; vai API thôi đọc thẳng số (`_acceptance/lien-he-tren-luoi/`).

Hàng 18b `sua-go-xoa-du-lieu`, 14/12/2026: xoá tên và số theo yêu cầu chạy thật, lịch sử căn vẫn đúng; Trưởng nhóm tra liên
hệ đã gỡ bằng số đủ (Hỏi-12) (`_acceptance/sua-go-xoa-du-lieu/`).

Hàng 18e `xoa-du-lieu-khong-sot`, 17/12/2026: dấu đến hạn xoá trên liên hệ đã gỡ cùng số, lưới đọc lại từ máy chủ nên
không còn sót tên hay số khi câu trả lời bị mất, khi tải lại trang hay khi hai số trùng ba chữ số cuối
(`_acceptance/xoa-du-lieu-khong-sot/`).

Hàng ZL-4 `so-co-zalo-va-ket-ban`, 25/12/2026: dấu đến hạn xoá đặt cả trên liên hệ đang giữ cuộc trò chuyện Zalo từng thuộc
người vừa xoá, kể cả khi liên hệ ấy đang dùng và mang số khác ([0102](../decisions/0102-quan-he-zalo.md)).
