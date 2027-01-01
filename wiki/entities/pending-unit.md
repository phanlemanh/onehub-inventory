---
type: entity
title: PendingUnit (Căn chờ khớp)
links:
  [
    ontology/entities/PendingUnit.yaml,
    wiki/decisions/0029-cau-hinh-san-dua-vao-danh-tinh-va-danh-muc.md,
    wiki/decisions/0091-du-an-cho-khop.md,
    wiki/decisions/0092-boi-canh-lan-nhap-va-may-bo-sung.md,
    wiki/decisions/0095-mot-vi-tri-mot-can.md,
  ]
sources:
  [
    "_acceptance/lop-rieng-cua-san/contract.md",
    "_acceptance/danh-muc-can-nhu-onehub-invest/de-xuat-nhap-la-luc-anh-xa.md",
    "_acceptance/thap-tang-danh-muc-bang-hang/contract.md",
    "_acceptance/du-an-cho-khop/contract.md",
    "_acceptance/ten-du-an-can-cho-ra-mat/contract.md",
    "_acceptance/nap-tep-boi-canh-va-bo-sung/contract.md",
    "_acceptance/them-can-theo-vi-tri/contract.md",
    "_acceptance/can-moi-nap-tu-khop/contract.md",
  ]
summary: căn chờ khớp với danh mục
---

# PendingUnit (Căn chờ khớp)

## Definition

Căn sàn có mà danh mục chung chưa có, giữ nguyên mã sàn gõ; dùng được ngay.

## Rules

Tra mã trong sàn đi bốn nguồn: mã riêng → mã gốc → bộ đọc 8 dạng → căn chờ khớp. Khớp: tra danh mục trên mã của căn chờ, ra đúng một căn thì ghi khoá căn; không ra hay ra nhiều thì vẫn chờ. Danh mục chung không đổi dòng nào; khoá căn luôn trỏ căn có thật.

Thêm căn bằng tay (hàng 12): mã không có trong danh mục thì «Tạo căn tay» thêm một căn chờ khớp của sàn mang mã giữ
nguyên văn (cắt khoảng trắng hai đầu), toà và căn đã gõ, cùng giao dịch với lần chào. Một tin đang trỏ căn chờ gắn được
sang căn của danh mục; dòng liên kết căn chờ đóng lại, căn chờ còn nguyên
([0069](../decisions/0069-gan-tin-can-cho-sang-can-danh-muc.md)).

Tạo từ vị trí (hàng DT-6, [0095](../decisions/0095-mot-vi-tri-mot-can.md)): bản nháp hỏi dự án, toà hay dãy, số căn; dự án và số
căn bắt buộc, toà thì không. Cửa thêm tra đúng vị trí ấy trong danh mục và trong căn chờ của sàn trước, nên một vị trí không sinh
căn chờ thứ hai dù mã gõ khác (`src/modules/listings/unit-place-read.ts`). Đoạn «Thêm căn bằng tay» ở trên còn đúng cho dán nhiều
dòng và cho lời gọi không kèm dự án.

Ở Bảng hàng, căn chờ hiện bằng mã và chữ toà của sàn. Đã khớp thì nó mượn của căn danh mục năm thuộc tính (hàng 3h), tên
dự án và tên phân khu, và tên toà khi tệp không ghi toà; mã và chữ toà của sàn vẫn thắng. Căn chưa khớp
mà đã gán dự án thì hiện tên dự án ấy ở mọi chỗ đọc bảng hàng, gồm cây Dự án và bản chép cho khách (hàng DT-5a); chưa gán thì
cột Dự án trống (`src/modules/listings/inventory-read.ts`). Căn có dự án mà không có tên toà được đếm ở mục của dự án trên cây
(`src/modules/listings/ui/geo-tree.ts`).

Căn thấp tầng (hàng NT-G): mã dãy-số như `LK05-12` lặp lại giữa các dự án, nên căn chờ thấp tầng chỉ khớp trong dự án
của nó (`subdivisionKey`). Căn chờ chưa có dự án không bao giờ khớp vào căn thấp tầng, kể cả qua nút «Khớp với danh mục»
và kể cả khi mã chỉ có ở một dự án. Căn chờ đã có dự án, kể cả căn hộ, không bao giờ khớp sang căn của dự án khác. Người có quyền khớp chọn nhiều căn chờ rồi «Gán dự án»
(`assignPendingUnitProject`); máy tự khớp ở bốn lúc: bấm nút, gán dự án, một lần nạp tệp mang mã ấy, và sau mỗi lần
nạp danh mục. Căn đã khớp không bị trỏ lại. Lần khớp sau khi nạp danh mục chạy qua vai đăng nhập của ứng dụng, trong `withCompany`, với tư
cách CompanyAdmin sớm nhất của từng sàn; sàn chưa có CompanyAdmin thì bỏ qua và được ghi tên.

Căn chờ đang có lần chào mở không khớp vào căn danh mục cũng đang có lần chào mở (hàng NT-D): nó nhận dự án và chờ tiếp, tới
khi một trong hai lần chào đóng lại. Mọi đường khớp nhiều căn đều hỏi trước (`src/modules/company-config/match-hold.ts`),
vì luật «một căn một lần chào mở» là hai chỉ mục riêng nên cơ sở dữ liệu không tự thấy ca này. Mỗi sàn chỉ một lượt khớp
chạy một lúc: một lô nạp tệp giữ các căn chờ tới khi ghi xong lô ấy. Thêm căn, gán dự án, khớp với danh mục, lưu dự án
trong hồ sơ và «Gắn sang căn khác» thì chờ tới lượt rồi mới báo bận (503 `matches-busy`), không ghi gì khi bị từ chối; sàn khác không bị ảnh hưởng.

Hoàn tác một lần nạp (hàng NT-D) thì dự án, phân khu, nguồn và lần khớp của căn bằng đúng trạng thái nếu lần nạp ấy chưa từng
chạy, còn các lần nạp khác và việc người làm vẫn giữ. Trừ một điều: dự án của căn còn thì lần khớp ở lại, không gỡ và không chọn lại. Dự án do người gán ở lại cùng lần khớp; không người nào gán thì lấy lời
của lần nạp sớm nhất còn hiệu lực; không ai nói thì căn về chờ khớp, tin giữ nguyên (chủ kho chọn 22/12). Căn do các lần nạp đã
hoàn tác tạo mà không còn tin nào thì thôi dùng, trừ căn đã khớp mà dự án trống hoặc do người gán. Mỗi lần nạp ghi lời của nó cho từng căn (`placesAfter` ở
`src/modules/imports/store.ts` tính, `settleUnitPlaces` ở `src/modules/company-config/store.ts` ghi); bài kiểm sinh các chuỗi
việc ngẫu nhiên và so với việc chạy lại chuỗi ấy bỏ lần nạp đã hoàn tác. Hoàn tác một lần đổi dự án ở hồ sơ căn trả lại cả phân khu và nguồn của từng phần
(`src/modules/listings/save-door.ts`).

Căn thấp tầng mới do chính lần nạp tệp tạo ra cũng khớp ngay trong lần ấy (hàng can-moi-nap-tu-khop), không chỉ căn đã chờ từ
trước: danh mục phải có đúng một căn cùng mã trong dự án đã chốt cho tệp, và căn ấy chưa có lần chào mở. Không đủ thì căn chờ và
giữ dự án.

Nhiều căn cùng chỉ một căn danh mục: mỗi lần khớp chỉ xét những căn nó đang cầm. Trong các căn ấy, căn nào đang có lần chào mở thì
nhiều nhất một căn được khớp, các căn còn lại vẫn chờ:

- Căn sàn có trước đi trước. Trong lần nạp tệp, các căn sinh cùng lúc thì căn ở dòng trước đi trước.
- Lần nạp khớp từng lượt 200 dòng, trong lượt thì từng chỗ (dự án, phân khu, và nguồn đã nói từng thứ), theo thứ tự căn đầu tiên
  của mỗi chỗ trong tệp. Căn của lần khớp trước đi trước một căn có từ lâu hơn ở lần khớp sau, hay một căn đang chờ mà tệp không
  nhắc tới.
- Lần khớp sau mỗi lượt chừa ra căn danh mục mà một dòng chưa ghi sẽ đăng tin lên: dòng ở lượt sau, hay dòng của một lần nạp
  khác cùng sàn chưa xong và chưa hoàn tác. Bản xem trước đã hứa dòng ấy có tin, nên căn bị chừa thì chờ. Lần nạp kia bỏ dở, hay
  rốt cuộc dòng ấy không có tin, thì bấm «Khớp với danh mục» là căn được khớp (`awaited` ở `src/modules/imports/store.ts`). Đọc
  tệp, kể cả chỉ xem trước, cũng chừa như vậy.
- Hoàn tác một lần nạp thì các căn đã chờ đúng vì lần nạp ấy được khớp luôn (`left` ở cùng tệp); căn chờ vì lý do khác giữ nguyên.
- Dòng được hứa tin trên một căn đang chờ lúc mở tệp vẫn có tin khi căn khác đã lấy mất căn danh mục. Căn của dòng ấy chỉ được
  khớp sau khi dòng ghi xong, không khớp được thì chờ tiếp. Gán dự án cho căn ấy ở danh sách căn chờ, hoàn tác một lần nạp khác, hay một tệp khác ghi tin lên nó, thì nó chỉ chờ dòng của mình khi căn danh mục đang có tin; còn trống thì khớp ngay. Lần nạp nhớ dòng của mình theo mã, nên căn sinh ra hay được tạo lại sau lúc mở tệp cũng được chờ như vậy (`stillToCome` ở cùng tệp).
- Các căn khác đã có dự án từ trước lần nạp được khớp ngay lúc lần nạp đọc tệp, xếp theo chữ của mã, không theo tuổi.
- Ngoài lần nạp (bấm «Khớp với danh mục», gán dự án, nạp danh mục) thì các căn sinh cùng lúc không có thứ tự hứa trước.
- Hoàn tác không chọn lại căn nào giữ lần khớp khi dự án của căn ấy còn.

Dự án chưa có căn thấp tầng nào trong danh mục thì lần nạp không tra từng căn. «Vừa học cho lần sau» chỉ kể những căn
còn chờ của cả tệp (`placeUnits` và `learnAtEnd` ở `src/modules/imports/store.ts`).

Dự án sàn tự tạo (hàng DT-5): danh mục chưa có dự án thì căn chờ trỏ tới một dự án chờ của sàn (`pendingSubdivisionId`,
[PendingSubdivision](pending-subdivision.md)). Luật `pending-unit-one-project`: một căn mang tối đa một dự án, của danh mục
hoặc sàn tự tạo; chọn cái này thì bỏ cái kia. Căn mang dự án sàn tự tạo không bao giờ tự khớp. Bảng hàng đọc tên dự án theo một thứ tự: của căn danh mục đã
khớp, của danh mục mà căn mang, của sàn tự tạo, rồi trống.

Đổi dự án trong hồ sơ căn (hàng DT-5): một lần «Lưu» của hồ sơ mang thêm dự án, ghi cùng giao dịch với giá và chi tiết, cần cả
quyền sửa tin lẫn quyền gán dự án. Dự án là của căn nên mọi lần chào của căn đổi theo. Căn của danh mục và căn đã khớp thì dự
án khoá lại. Chọn dự án danh mục có đúng mã căn thì căn khớp luôn; căn danh mục ấy đang có tin mở thì cả lần lưu bị từ chối.
Lịch sử ghi «Dự án» đã đổi, không ghi tên (`src/modules/listings/unit-project.ts`).

Căn do nạp tệp mang lại (hàng NT-D): căn chờ mới nhận dự án và phân khu đã chốt cho tệp, mỗi thứ kèm nguồn (`projectSource`,
`complexSource`: sàn gõ, nhập từ tệp, máy bổ sung). Căn chờ đã có mà chưa có dự án thì nhận; căn đang ở dự án khác thì giữ
nguyên và dòng ấy hỏi người. Phân khu chỉ sống cùng dự án: đổi hay bỏ dự án thì phân khu mất theo. Hoàn tác lần nhập trả các
căn nó đã gán về không có dự án, trừ khi người trong sàn đã đổi. Căn chờ nằm trong toà mà sàn đã có căn khớp thì Bảng hàng và hồ sơ
căn cùng hiện phân khu của danh mục; tệp ghi khác thì hồ sơ thêm «tệp ghi: …». Chữ của tệp vẫn nằm nguyên ở căn chờ
(`src/app/(app)/inventory-view.ts`; chủ kho chọn 23/12/2026).

## Where in the code

`src/modules/company-config/`, bảng trong `db/migrations/010_lop_rieng_cua_san.sql`, ghi qua `/api/v1/company-layer`. Màn xem lại và sửa: `/company-layer?part=pending-units` (`src/modules/company-config/ui/`), nút theo bảng quyền như hàng 9e.

## History

Thêm ở hàng 7e (lớp riêng của sàn), 13/11/2026; chủ kho duyệt phạm vi và kế hoạch cùng ngày.

Hàng 12, 06/12/2026: căn chờ khớp tạo từ bản nháp «Thêm căn», qua cửa `addPendingUnit` của company-config
([0068](../decisions/0068-listings-depends-on-company-config.md)).

Hàng can-cho-khop-muon-du-an, 10/12/2026: căn chờ đã khớp mượn tên dự án của danh mục để cột Dự án không trống; chủ kho
chọn giữ chữ toà của sàn (`_acceptance/can-cho-khop-muon-du-an/contract.md`).

Hàng NT-G (thap-tang-danh-muc-bang-hang), 15/12/2026: căn chờ mang dự án và tự khớp trong dự án ấy; migration
`046_can_cho_khop_du_an.sql`, rồi `047_can_cho_khop_khoa_du_an_don.sql` đổi khoá dự án thành khoá ngoại đơn trỏ
`catalog_nodes.slug` (bảng lớp riêng không có cột tính); lệnh `assignPendingUnitProject` từ chối khoá không phải dự án.

Hàng DT-5 (du-an-cho-khop), 20/12/2026: căn chờ mang được dự án sàn tự tạo; migration `061_du_an_cho_khop.sql`, quyết định
[0091](../decisions/0091-du-an-cho-khop.md).

Hàng DT-5a (ten-du-an-can-cho-ra-mat), 20/12/2026: căn chưa khớp mà đã gán dự án hiện tên dự án; danh mục nhận tệp chỉ có tên
dự án (`db/danh-muc/`), tên và mã đã nạp thì lần nạp sau không đổi. Cùng hàng ấy, migration
`062_can_cho_hoi_quyen_mot_lan.sql` viết lại luật đọc để hỏi quyền một lần cho cả câu thay vì từng dòng: 5.000 căn chờ đọc từ khoảng
560 xuống 90 mili giây tại máy làm việc, ai đọc được gì không đổi.

Hàng NT-D (nap-tep-boi-canh-va-bo-sung), 22/12/2026: căn chờ có phân khu và nguồn của dự án, phân khu; migration
`066_boi_canh_va_vung_lam_viec.sql`, quyết định [0092](../decisions/0092-boi-canh-lan-nhap-va-may-bo-sung.md).

Hàng can-moi-nap-tu-khop, 24/12/2026: căn thấp tầng do lần nạp tệp tạo ra khớp danh mục ngay trong lần nạp ấy; làm nốt lúc «áp
nhập» của lời chủ kho duyệt 14/12 (`_acceptance/can-moi-nap-tu-khop/contract.md`).

Hàng NQ-C, 25/12/2026 (`_acceptance/don-mot-khoi-mot-kieu/`): màn Căn chờ khớp lọc nhanh theo tình trạng bằng cùng khối với nút «Trạng
thái» của Bảng hàng (`src/components/candidate/state-menu.tsx`); lựa chọn nằm ở địa chỉ `?match=waiting` hoặc `?match=matched`, chữ
lạ thì không lọc. Màu của tình trạng đi theo mã, không theo chữ hiện trên màn.

Hàng BL-1, 27/12/2026 (`_acceptance/bam-quay-lai-giu-bo-loc/`): màn đọc lựa chọn từ địa chỉ đang mở (`src/modules/company-config/ui/addressed-layer-screen.tsx`), không từ bản máy chủ đưa lúc
mở trang: bấm quay lại thì trình duyệt trả lại bản cũ ấy, và lựa chọn vừa chọn sẽ mất.
