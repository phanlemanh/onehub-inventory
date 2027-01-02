---
type: entity
title: Listing (Hàng)
links: [ontology/entities/Listing.yaml, db/migrations/013_bang_can_chao.sql]
sources: [onehub-quy-hang/CONTEXT.md, "https://dd.reso.org/DD2.1/Property/StandardStatus/"]
summary: một lần chào trên một căn
---

# Listing (Hàng)

## Definition

Một lần chào bán hay cho thuê của sàn trên một căn. Ứng với tài nguyên `Property` của RESO. Đây là «Hàng», không phải
«Tin» (tin là của Invest).

## Rules

Sáu trạng thái chuẩn là tập con hợp lệ của `StandardStatus` trong DD 2.1. Sàn thêm nhãn riêng neo vào sáu giá trị này,
không thêm giá trị thứ bảy. Đã bán bắt buộc giá chốt và ngày bán; Ngừng hẳn bắt buộc lý do.

Trong một sàn, một căn có nhiều nhất một lần chào đang mở (Chưa đủ để rao, Đang bán, Đang giao dịch, Tạm ngừng); lần
chào Đã bán hay Ngừng hẳn ở lại làm lần chào cũ của căn (`one-open-listing-per-unit`, chủ kho chốt Hỏi-5 ở Cổng Phạm vi
hàng 3b).

Điều kiện phí (`feeInclusion`, hàng 19): Giá chào đã gồm thuế phí của sàn (Bao phí) hay chưa (Không bao phí); riêng của
ta, RESO không có. Bảng hàng tính Về tay từ Giá chào, Điều kiện phí và thuế phí của sàn
([fee-schedule](fee-schedule.md)); trang khách không đọc cả hai.

Người giữ căn (`listAgentKey`, RESO `ListAgentKey`, hàng 10): một thành viên của chính sàn, hay trống — «chưa ai giữ»; tên sàn
gọi người ấy chép kèm (`listAgentFullName`). Đưa lên Đang bán cần `activateListing`: Đầu chủ với căn mình giữ hoặc chưa ai
giữ, Trưởng nhóm toàn sàn (`keeper-activates`).

Sửa thông tin của lần chào đang mở (hàng 3g): pháp lý, nội thất, tài chính, tình trạng sử dụng sửa từng phần trên ô của
Bảng hàng (bốn cột, chủ kho chọn lối C) hoặc nhiều phần một lần ở hộp «Sửa» của hồ sơ căn — cùng một thay đổi `details`,
cùng ô `updateListing`, mỗi lần sửa tính là vừa xác nhận với chủ nhà. Pháp lý, tài chính tối đa 200 ký tự (chỉ kiểm phần
vừa đổi); lần chào đã bán hay ngừng giữ nguyên. Giá trị trường riêng của sàn sửa trên ô theo kiểu, máy chủ kiểm bằng
`checkCustomValue` của lớp riêng.

Giá trị riêng của thuộc tính căn (hàng 3h, `own-value-beats-catalog`): diện tích, tầng, phòng ngủ, hướng, loại hình có
thể là giá trị riêng của lần chào, cùng tên RESO với căn của danh mục; mỗi giá trị nhớ nguồn (`AttributeSource`: sàn gõ
hay nhập từ tệp). Không có giá trị riêng thì theo danh mục; sàn gõ thắng tệp, tệp thắng danh mục; danh mục không bao
giờ đè giá trị riêng và sàn không sửa danh mục. Loại căn vẫn suy từ phòng ngủ hiệu lực. Ghi qua `/api/v1`
(`unitAttributes`), khoá phiên bản như hàng 4; tin Đã bán hay Ngừng hẳn giữ nguyên. Diện tích và Phòng ngủ sửa trên ô và
dán theo cùng luật đọc (từ hàng DT-8, «1.250» là 1.250 m² ở mọi ô diện tích, còn dấu chấm ra từ 10.000 m² thì từ
chối); hồ sơ căn sửa cả năm trường một lần, «Lấy lại» xoá giá trị riêng. Căn thấp tầng có thêm tám giá trị riêng về đất và đường, cùng
luật nguồn (hàng DT-8, `land-road.ts`, `db/migrations/059`). Nhập tệp ghi nguồn «tệp»
([0054](../decisions/0054-tin-rao-giu-gia-tri-rieng.md)). Bản xem trước của nhập tệp và bước ghi dùng một luật «giá trị
có vừa không» (`attributeFits`): giá trị tệp không vừa (diện tích 0, phòng ngủ vượt giới hạn số) thì bản xem trước hỏi
người, không hiện là giữ rồi rơi mất khi ghi. «Gắn sang căn khác» từ chối căn đã có lần chào đang mở, kể cả căn chờ
khớp đã khớp vào căn ấy. Đọc lại lần nhập cũ đọc và ghi qua cửa chung bằng quyền của người đã nhập; người nhập không còn
quyền xem thì lần nhập để nguyên và được đếm.

Thêm một căn bằng tay (hàng 12, `createListing`, `POST /api/v1/listings`): «Thêm căn» ở đầu Bảng hàng mở bản nháp
trong ngăn hồ sơ; người gõ mã căn, chọn căn của danh mục, căn chờ khớp của sàn hay tạo căn tay từ mã đã gõ, rồi «Lưu
căn». Một giao dịch `withCompany` ghi căn chờ (nếu có) và lần chào; căn đã có lần chào đang mở bị từ chối với câu «<mã>
đã có tin đang mở». Đầu chủ thêm cho chính mình, Trưởng nhóm chọn được người giữ, không chọn thì là chính mình. Lần chào
đã đóng gần nhất của căn có thể «Lấy lại thông tin» cho lần chào mới
([0068](../decisions/0068-listings-depends-on-company-config.md), [0070](../decisions/0070-ban-nhap-them-can.md)).

Sẵn sàng bán (hàng 15, `readyToList`): lần chào Chưa đủ để rao hay Tạm ngừng đủ điều kiện lên Đang bán khi có mã căn,
giá chào, pháp lý và hiện trạng (`READY_CONDITIONS`); chữ trống hay chỉ dấu cách tính là thiếu; ảnh không đổi kết quả.
Hồ sơ căn hiện nhãn «Sẵn sàng bán» hay «Chưa sẵn sàng bán» kèm điều thiếu cho mọi vai, nút «Đưa lên Đang bán» chỉ khi đủ
và người có `activateListing`. Máy chủ kiểm lại cùng luật khi nút ghi (`via: "record-ready"`) và trả 400
`listing-not-ready` kèm danh sách thiếu.

**Luật đã chốt ngày 23/12/2026, phần mềm chưa theo** ([0099](../decisions/0099-luat-nha-da-chua-hinh-thanh.md)): Hiện trạng (`occupantType`) nói ai đang ở, khác với nhà đã xây xong và nghiệm
thu hay chưa. Pháp lý cũng là chuyện riêng: chưa có sổ không có nghĩa là chưa hình thành. Nhà chưa hình thành thì hỏi ngày dự kiến nhận nhà,
không hỏi Hiện trạng. Hôm nay chưa có ô nào ghi tình trạng xây, và Sẵn sàng bán vẫn đòi Hiện trạng ở mọi căn; hàng `DTH7` sẽ đổi.

Xoá căn (hàng 18b, `removeListing`): người giữ căn hay Trưởng nhóm xoá một căn tạo nhầm. Dòng còn, kèm ai xoá và lúc
nào; luật đọc giấu nó khỏi mọi màn. Căn Đã bán, Đã cho thuê hay đã gửi trong một link không xoá được; căn trong một tin gửi khách qua Zalo của sàn đang
đi, đã đi hay chưa rõ cũng vậy (hàng ZL-8, migration 086). Một link gửi khách
không nhận căn đã xoá, kể cả khi lần gửi và lần xoá chạy cùng lúc. Thêm một dòng mang sẵn dấu xoá bị từ chối: chỉ hàm
`app.remove_listing` đặt dấu ấy. Căn đã xoá ở lại với người giữ nó lúc xoá: bàn giao và hoàn tác bàn giao của hàng 18a
bỏ qua nó, danh sách bàn giao không đếm nó (migration 048).

Nhận căn và đổi người giữ (hàng 18d, `claimListing`, `changeListAgent`): Đầu chủ nhận một căn chưa ai giữ cho mình;
Trưởng nhóm đổi người giữ sang một Đầu chủ đang làm hay về «Chưa ai giữ», kèm người giữ mình đã thấy, nên một hộp cũ không
ghi đè người giữ mới. Căn đã bán, đã cho thuê hay ngừng hẳn giữ người giữ cũ. Hai người cùng nhận thì người sau nhận
`taken` kèm tên người trước. Vai API không đổi thẳng được cột người giữ (trigger `listing_keeper_guard`): chỉ hai hàm của
migration 054 đổi. Mỗi lần đổi thật ghi một việc `KeeperChanged` (mã người, không tên) vào Lịch sử của căn.

Giá gõ tay (hàng `gia-chua-ro-don-vi`, `typed-price-with-two-readings-refused`, `big-price-change-asks`): số có cả dấu chấm lẫn
dấu phẩy giữa các nhóm ba chữ số, như «4.650.000,500», có hai cách hiểu nên không ô nào nhận; chữ đã gõ còn nguyên và nơi ấy
nói chưa hiểu; ô «thực nhận» của cuộc gọi: [owner-call](owner-call.md). Hồ sơ căn đọc lại giá ngay dưới ô; giá chào lệch quá 20% so với giá đang giữ thì hỏi lại với
giá cũ và giá mới, chưa trả lời thì chưa lưu phần nào.

## Where in the code

`src/modules/listings/`: luật sửa giá và trạng thái ở `edit-rules.ts`, cổng lưu ở `save-door.ts`, sửa trên ô của Bảng hàng ở
`ui/use-listing-cell-edit.tsx`. Bảng `listings`, `listing_units` ở `db/migrations/013_bang_can_chao.sql`; đọc ở
`inventory-read.ts`, ghi ở `listings-http.ts` (`PATCH /api/v1/listings/[id]`), cổng lưu của trình duyệt ở
`ui/http-save-door.ts`. Hàng 3g: hộp «Sửa» ở `ui/listing-details-edit.tsx`, bốn cột ở `ui/detail-cells.ts`, đọc giá trị
gõ hay dán của trường riêng ở `custom-rules.ts`; một luật đọc kết cục ghi ở `src/lib/write-failure.ts`. Hàng 3h: giá
trị hiệu lực và luật đọc ở `unit-attributes.ts`, ô thuộc tính ở `ui/attribute-cells.ts`, dấu khác danh mục ở
`ui/attribute-differs-mark.tsx`, hộp «Sửa» của khối căn ở `ui/unit-attributes-edit.tsx`, dán ở `ui/listing-paste.ts`,
ghi giá trị tệp ở `create.ts` (`setFileValues`), đọc lại lần nhập cũ ở `src/modules/imports/reread.ts`; cột ở
`db/migrations/020_tin_rao_gia_tri_rieng.sql`. Hàng 15: luật Sẵn sàng bán ở `ready.ts` (xuất qua `index.ts`, dùng được ở
trình duyệt), nhãn và nút ở `ui/record-parts/ready.tsx`; ảnh của căn ở [listing-photo](listing-photo.md). Hàng 18b: lệnh
xoá căn ở `remove.ts` (`DELETE /api/v1/listings/[id]`), mục «…» ở `ui/record-parts/more.tsx`; hàm `app.remove_listing` và
luật đọc ở `db/migrations/044_sua_go_xoa_du_lieu.sql`, chặn dấu xoá khi thêm và chặn link vào căn đã xoá ở
`db/migrations/045_tra_lien_he_da_go.sql`.
Hàng 18d: nhận căn và đổi người giữ ở `keeper.ts` (`POST /api/v1/listings/[id]/claim`,
`PATCH` và `GET /api/v1/listings/[id]/list-agent`); nút ở `ui/record-parts/claim.tsx`, hộp ở
`ui/record-parts/keeper-change.tsx`, câu chữ ở `ui/record-parts/keeper-copy.ts`; hai hàm, trigger và loại việc mới ở
`db/migrations/054_nhan_can_doi_nguoi_giu.sql`.

## History

Lấy từ từ vựng của Quỹ hàng khi dựng kho, 09/11/2026.

Hàng 9e, 12/11/2026: bảng quyền có dòng nháp `removeListing` — «Xoá căn» là gỡ khỏi danh sách, giữ dấu vết (sửa đổi của [0016](../decisions/0016-permission-model.md)).

Hàng 3b, 13/11/2026: thêm năm trường của lần chào — `furnished` và `occupantType` theo giá trị RESO, `legalStatus` và
`financing` chữ tự do (riêng của ta), `originalEntryTimestamp` để xếp các lần chào của căn; thêm luật một lần chào mở
trên một căn. Cơ sở dữ liệu chưa có bảng lần chào: cột đi cùng bảng ở hàng 10. Hồ sơ:
`_acceptance/ho-so-du-thong-tin/`.

Hàng 4, 13/11/2026: sửa Giá chào và Trạng thái trên ô của Bảng hàng. Mười hai lối chuyển trạng thái; Đã bán và Ngừng hẳn là nấc cuối, Đã bán khoá cả giá; Ngừng hẳn hỏi Lý do ngừng (ba lý do, khái niệm riêng). Mọi lần sửa đi qua một cổng lưu bốn kết cục; hôm nay ghi vào dữ liệu mẫu trong bộ nhớ, hàng 10 cắm đường ghi thật.

Hàng 5, 15/11/2026: dán một vùng từ Excel vào Bảng hàng — mỗi ô đọc bằng luật sửa trên ô của hàng 4, bản xem trước nói ô
nào đổi, ô nào bị bỏ và vì sao; áp một lần qua cùng cổng lưu, hoàn tác một lần. Hồ sơ: `_acceptance/dan-tu-excel/`,
quyết định [0040](../decisions/0040-dan-qua-ban-xem-truoc.md).

Hàng 3e, 13/11/2026: hồ sơ căn có nút «Hỏi đầu chủ» (người giữ căn) và «Báo sai thông tin» (thuộc tính danh mục). Ai giữ căn
chưa có trong mô hình: tới hàng 10 dùng dữ liệu mẫu `sampleKeeperOf` (`src/modules/listings/sample.ts`); hai tin soạn ở
`src/modules/listings/messages.ts`.

Hàng 2b, 14/11/2026: dưới 768 px Bảng hàng hiện mỗi lần chào thành thẻ căn ở dáng ngang (ô ảnh, mã căn và giá, nơi và
trạng thái, diện tích và phòng ngủ) — cùng `ListingCard` của đầu hồ sơ; chạm thẻ mở hồ sơ toàn màn, lùi về đúng chỗ.
Không sửa trên thẻ (hàng 3d). Hồ sơ: `_acceptance/bang-hang-the-dien-thoai/`.

Hàng 2d, 14/11/2026: Bảng hàng đi theo địa lý — cột thứ hai có mỗi dự án một nhóm (phân khu lồng toà), đọc từ chính
các dòng của bảng và chỗ đứng của toà trong danh mục; chọn một nơi chỉ thay lọc Dự án, Toà (danh sách tên khớp trọn),
giữ lọc khác; địa chỉ mang `?place=<nơi>`. Không thêm trường hay luật của lần chào. Quyết định
[0036](../decisions/0036-mot-trang-thai-loc-theo-dia-ly.md); hồ sơ `_acceptance/bang-hang-theo-dia-ly/`.

Hàng 10, 16/11/2026: Bảng hàng trên dữ liệu thật — hai bảng của sàn, đọc theo sàn đang đăng nhập (lưới, hồ sơ, ô ⌘K, cây
địa lý từ một lần đọc), ghi qua `/api/v1` theo bảng quyền, xung đột trả bản hiện tại, hoàn tác chỉ trường đã đổi; sửa Điều
kiện phí trên ô; người giữ căn thật trên hồ sơ. Quyết định [0039](../decisions/0039-bang-hang-tren-du-lieu-that.md); hồ sơ
`_acceptance/bang-hang-du-lieu-that/`.

Hàng 3g, 17/11/2026: sửa bốn phần của lần chào trên ô và trong hồ sơ căn; sửa giá trị trường riêng trên ô và dán; kết cục ghi
«phiên hết hạn» và «máy chủ lỗi» thay vì «không đủ quyền» ([sua-thong-tin-can](../../_acceptance/sua-thong-tin-can/contract.md)).

Hàng 3h, 27/11/2026 (bản bấm được): năm giá trị riêng của thuộc tính căn kèm nguồn, luật `own-value-beats-catalog`, ô
`vong_doi.rieng.sua_thuoc_tinh_can`. Hồ sơ: `_acceptance/tin-rao-giu-gia-tri-rieng/`.

Hàng 3h, 28/11/2026 (dựng): cột thật và cửa ghi (migration 020), nhập tệp và đọc lại lần nhập cũ, căn chờ khớp, sửa và
dán trên ô, thân hồ sơ căn bốn nhóm A–D, dòng lý do thay nút bị chặn
([0054](../decisions/0054-tin-rao-giu-gia-tri-rieng.md)).

Hàng 3h, 28/11/2026 (lượt chấm 1–2): đọc lại lần nhập cũ chạy qua `withCompany` bằng quyền người đã nhập; chỉ bước liệt kê
lần nhập chưa đọc dùng quyền chủ, là quyết định của chủ kho ở Cổng Bằng chứng (SP-1). Bản xem trước và bước ghi chung luật
`attributeFits`; «Gắn sang căn khác» đếm cả căn chờ khớp. Sổ: `_acceptance/tin-rao-giu-gia-tri-rieng/decisions.jsonl`.

Hàng 3c, 29/11/2026: mỗi lần chào có lịch sử — [ListingEvent](listing-event.md), sổ chỉ thêm ghi cùng giao dịch với mỗi
lần tạo, đổi giá, đổi trạng thái, đổi thông tin, đổi căn và xác nhận với chủ nhà. Bảng lần chào vẫn là nguồn giá trị.
Hồ sơ: `_acceptance/lich-su-cua-can/`, quyết định [0057](../decisions/0057-lich-su-tin-rao.md).

Hàng 15, 05/12/2026: luật Sẵn sàng bán (`readyToList`) một chỗ cho nút và máy chủ; nhãn «Sẵn sàng bán» / «Chưa sẵn sàng bán»
cùng nút «Đưa lên Đang bán» ở phần 4 của hồ sơ căn; ảnh của căn ([listing-photo](listing-photo.md)).

Hàng 12, 06/12/2026: thêm một căn bằng tay từ Bảng hàng — bản nháp trong ngăn hồ sơ, nhóm «Có phải căn này?», lấy lại
lần chào trước, «Gắn sang căn khác» bật trên màn thật. Sổ: `_acceptance/them-can/decisions.jsonl`.

Hàng NT-F, 10/12/2026: thêm `stories`, `finishLevel`, `lotPosition`, `lowRiseType` (giá trị riêng của sàn, mỗi cái
kèm nguồn), `listingContractDate` (ngày sàn nhận căn để chào, RESO `ListingContractDate`) và `purchaseContractPrice`
(giá trên hợp đồng mua bán gốc của chủ — của ta, không phải RESO `OriginalListPrice`). Chín thuộc tính nguồn nhận thêm
giá trị `Supplemented` («Máy bổ sung»); bảng `listings` chỉ nhận nó từ NT-D, và thứ hạng của nó so với `Typed`, `File`
do NT-D đặt. Chưa thao tác nào ghi mười thuộc tính mới (`not_set: later` trong tệp thực thể).

Hàng 18b `sua-go-xoa-du-lieu`, 14/12/2026: xoá căn tạo nhầm chạy thật, giữ dấu vết; căn đã bán, đã cho thuê hay đã gửi
không xoá được (`_acceptance/sua-go-xoa-du-lieu/`).

Hàng 18d `nhan-can-va-doi-nguoi-giu`, 18/12/2026: Đầu chủ nhận căn chưa ai giữ, Trưởng nhóm đổi người giữ hay để «Chưa
ai giữ»; quyền theo người giữ đi theo người giữ mới (`_acceptance/nhan-can-va-doi-nguoi-giu/`).

Luật, 23/12/2026: ghi luật nhà đã, chưa hình thành ([0099](../decisions/0099-luat-nha-da-chua-hinh-thanh.md)) vào trang này. Mô hình và mã chưa đổi.

Hàng 3i `bang-hang-du-cot`, 24/12/2026: Loại hình, Tầng, Hướng là cột của Bảng hàng, đứng sau Phòng ngủ, hiện giá trị như hồ
sơ căn (giá trị riêng, rồi danh mục), có dấu khi khác danh mục. Ô Loại hình giữ mã chuẩn RESO, chữ lấy từ nhãn của sàn, nên góc
nhìn đã lưu không hỏng khi sàn đổi chữ. Tầng chỉ thuộc căn hộ: đổi sang loại không có tầng thì ô trống và khoá kèm lý do, còn
giá trị cũ vẫn giữ trong tin rao và hiện lại khi về căn hộ. Dán một khối thì Loại hình ghi trước Tầng
(`_acceptance/bang-hang-du-cot/`).

Từ cùng hàng ấy, mỗi dòng của Bảng hàng vẽ từ giá trị căn đang giữ cộng các lần sửa chưa có trả lời (`src/modules/listings/ui/row-edits.ts`);
«Hoàn tác» về giá trị căn đang giữ khi tới lượt lần sửa ấy được gửi, và «Xác nhận lúc» là giờ của máy chủ, kể cả sau Hoàn tác.
Mọi lần ghi từ Bảng hàng nhớ phiên bản căn lúc người dùng bấm, hay lúc mở ô sửa, hộp xem trước, hộp hỏi; người khác đổi căn từ lúc ấy
thì lần ghi là xung đột và không gửi (`src/modules/listings/ui/use-listing-cell-edit.tsx`).

Hàng NQ-C, 25/12/2026 (`_acceptance/don-mot-khoi-mot-kieu/`): rời trạng thái Gọi khi mới chọn một kết quả hay một nhánh cọc thì đi
ngay, vì chọn lại chỉ mất một lần bấm; đã gõ hay đã trả lời một chi tiết còn thiếu thì vẫn hỏi. Bản nháp căn mới hỏi theo thứ còn
trong bản nháp, không theo việc đã từng gõ: xoá hết thì đóng ngay. «Mở hồ sơ» của căn đã có đi thẳng khi bản nháp chỉ mang tên căn
(mã, hay dự án, toà, số căn), có thứ khác thì hỏi trước. Luật ở `src/modules/listings/ui/record-parts/draft-rules.ts`: thêm một ô vào
bản nháp thì phải khai ô ấy là tên căn, là chữ người gõ hay là của màn, không khai thì mã không biên dịch được.

Hàng BL-1, 27/12/2026 (`_acceptance/bam-quay-lai-giu-bo-loc/`): Bảng hàng mở bằng bộ lọc của địa chỉ đang hiện
(`src/modules/listings/ui/addressed-grid.tsx`), nên bấm quay lại thì danh sách, nút lọc và địa chỉ khớp nhau. Sang địa chỉ khác của Bảng
hàng mà lưới không tự ghi thì lưới mở lại (`src/modules/listings/ui/grid-visit.tsx`); đang gõ dở trong hồ sơ thì hỏi trước.

Hàng NQ-E, 01/01/2027 (`_acceptance/giu-chu-khi-ho-so-dung-lai/`): chữ đang gõ trong hồ sơ không mất khi màn đổi quanh nó.

- Chọn trạng thái lọc ngay trên lưới đang mở, không mở lại lưới (`src/modules/listings/ui/inventory-grid.tsx`): hồ sơ, chữ đang gõ và
  cách sắp của góc nhìn đã lưu đều còn.
- Bấm một nơi ở cột thứ hai thì hỏi trước khi bỏ chữ, kể cả khi địa chỉ không đổi (`src/components/candidate/leave-page.ts`).
- Người khác gỡ căn đang mở: số liệu của căn rời màn, khung ở lại nói lý do và giữ chữ để chép
  (`src/modules/listings/ui/record-parts/record-gone.tsx`), chỉ khi trang còn cùng người và cùng sàn. Danh bạ và Đã gửi đóng hồ sơ như cũ.
- Hồ sơ không đổi khung khi một ngăn dưới đáy đang mở; ngăn đóng thì mới đổi (`src/components/candidate/record-panel.tsx`).
- Ngăn ghi cuộc gọi của điện thoại chỉ nghe phím tắt khi nó là lớp trên cùng: dưới một câu hỏi hay một hộp, phím không đổi kết quả
  đã chọn (`src/components/candidate/bottom-sheet.tsx`).

Hàng `gia-chua-ro-don-vi`, 27/12/2026 (`_acceptance/gia-chua-ro-don-vi/`): giá có hai cách hiểu không được lưu từ ô nào; hồ sơ căn
nói máy hiểu giá là bao nhiêu và hỏi lại khi lệch quá 20%.
