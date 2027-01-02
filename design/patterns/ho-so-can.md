---
nhom: ho-so-can
doi_tuong: Phần màn trình hồ sơ một căn cạnh Bảng hàng (ngăn hồ sơ) và toàn màn trên điện thoại.
khuon:
  ten: RecordPanel
  nhap: "@/components/candidate/record-panel"
nhan_dien:
  - "src/modules/listings/ui/listing-record.tsx"
  - "src/modules/listings/ui/listing-record-full.tsx"
  - "src/modules/listings/ui/record-parts/**/*.tsx"
mau_dang_chay:
  tep: "src/modules/listings/ui/listing-record-full.tsx"
khe_bat_buoc: [title, body]
cam_ngoai_khuon: [Sheet, Dialog, DataGrid]
ngoai_le:
  - tep: "src/modules/listings/ui/record-parts/claim.tsx"
    khoi: RecordPanel
    ly_do: "phần con đặt trong khe của RecordPanel do listing-record.tsx dựng; thu hẹp nhan_dien là hàng riêng (#370); chủ kho 19/12: «18d E17: cho ngoại lệ ba tệp, mở hàng riêng»"
  - tep: "src/modules/listings/ui/record-parts/claim.test.tsx"
    khoi: RecordPanel
    ly_do: "phần con đặt trong khe của RecordPanel do listing-record.tsx dựng; thu hẹp nhan_dien là hàng riêng (#370); chủ kho 19/12: «18d E17: cho ngoại lệ ba tệp, mở hàng riêng»"
  - tep: "src/modules/listings/ui/record-parts/keeper-change.tsx"
    khoi: RecordPanel
    ly_do: "phần con đặt trong khe của RecordPanel do listing-record.tsx dựng; thu hẹp nhan_dien là hàng riêng (#370); chủ kho 19/12: «18d E17: cho ngoại lệ ba tệp, mở hàng riêng»"
  - tep: "src/modules/listings/ui/record-parts/draft-place-fields.tsx"
    khoi: RecordPanel
    ly_do: "phần con: ba ô Dự án, Toà, Căn đặt trong khe draft-unit của RecordPanel, bản nháp «Căn mới»; thu hẹp nhan_dien là hàng riêng (#370); chủ kho 23/12: «Cho qua bốn phần»"
  - tep: "src/modules/listings/ui/record-parts/draft-place-line.tsx"
    khoi: RecordPanel
    ly_do: "phần con: dòng Vị trí đặt trong khe draft-unit của RecordPanel và trong hộp «Gắn sang căn khác»; thu hẹp nhan_dien là hàng riêng (#370); chủ kho 23/12: «Cho qua bốn phần»"
  - tep: "src/modules/listings/ui/record-parts/draft-suggest-list.tsx"
    khoi: RecordPanel
    ly_do: "phần con: danh sách gợi ý của ô «Căn» đặt trong khe draft-unit của RecordPanel, dùng chung với dòng thêm và hộp «Gắn sang căn khác»; thu hẹp nhan_dien là hàng riêng (#370); chủ kho 23/12: «Cho qua bốn phần»"
  - tep: "src/modules/listings/ui/record-parts/draft-open-unit.tsx"
    khoi: RecordPanel
    ly_do: "phần con: lối đi tiếp của căn đã có tin đặt trong khe draft-unit của RecordPanel, dùng chung với dòng thêm; thu hẹp nhan_dien là hàng riêng (#370); chủ kho 23/12: «Cho qua bốn phần»"
  - tep: "src/modules/listings/ui/record-parts/record-gone.tsx"
    khoi: RecordPanel
    ly_do: "phần con: lời báo khi căn đang mở không còn đọc được, là thân mà listing-list-record.tsx đưa vào khung chung (ListRecord vẽ RecordPanel); thu hẹp nhan_dien là hàng riêng (#370); chủ kho 28/12: «Cho hai tệp này», lúc 15:53:10"
  - tep: "src/modules/listings/ui/record-parts/record-unread.tsx"
    khoi: RecordPanel
    ly_do: "phần con: lời báo khi hồ sơ của căn chưa đọc được, đặt trong khe record-unread của hồ sơ và trong chế độ gọi (call-mode.tsx), đều trong khung chung (ListRecord vẽ RecordPanel); thu hẹp nhan_dien là hàng riêng (#370); chủ kho 28/12: «Cho hai tệp này», lúc 15:53:10"
nhan_viec: Đầu chủ mở một căn cạnh Bảng hàng, đọc đủ thông tin của căn và lần chào, sửa cả hồ sơ một lần, xác nhận và xem lịch sử
---

Phần màn Hồ sơ căn trong màn Bảng hàng (`inventory`). Khung là `RecordPanel` (VP10 lát 1), ruột theo `solution-crm-4`
(Cổng Phạm vi hàng 3b). Tệp này là chủ của thứ tự phần và chỗ nút trong hồ sơ căn (VP10 lát 2, giám sát G-2911-42): hàng
nào thêm vào hồ sơ căn thì điền đúng khe của mình ở đây, không tự chọn chỗ, cỡ hay kiểu nút.

## Triết lý

Một căn một hồ sơ, đọc từ trên xuống: thấy căn (ảnh), biết giá và tình trạng, làm việc thường ngày với lần chào, rồi tới
thứ ít dùng; lịch sử luôn cuối. Việc của cả hồ sơ ở đầu hồ sơ (đi lại, «…») và đầu thân (một «Sửa»); việc của một phần ở
đầu chính phần ấy, bên phải tên phần; bước kế với một người ở đáy. Không phần nào tự nổi lên đầu, không nút thứ hai cho cùng
một việc.

## Thứ tự phần

Thứ tự chủ kho duyệt ngày 2026-11-29 ở Cổng Phạm vi VP10 lát 2 (Hỏi-1, «duyệt», nhận khuyến nghị; sổ `d-20261129T072856Z-16`). Mã đọc thứ tự từ `record-parts/order.ts`; bài đo đối chiếu hai
nơi.

| #   | Phần                                          | `data-slot`                                     | Tệp khe                                        | Hàng điền            |
| --- | --------------------------------------------- | ----------------------------------------------- | ---------------------------------------------- | -------------------- |
| 1   | Ảnh bìa và dải ảnh                            | `record-photos`                                 | `record-parts/photos.tsx`                      | 15                   |
| 2   | Tóm tắt: trạng thái, giá chào, nơi            | `record-summary`; sửa nhanh `record-quick-edit` | khung; sửa nhanh `record-parts/quick-edit.tsx` | 3, 3h; sửa nhanh: 3d |
| 3   | Về tay tính theo mức nào                      | `record-net`                                    | `record-parts/net.tsx`                         | 19b                  |
| 4   | Xác nhận lúc · mức đủ thông tin · «Còn thiếu» | `listing-confirmation`, `listing-completeness`  | khung; nút `record-parts/ready.tsx`            | 3b; nút: 15          |
| 5   | Căn (thuộc tính của căn)                      | `listing-unit`                                  | khung                                          | 3b, 3h, 3e           |
| 6   | Lần chào đang mở                              | `listing-offer`                                 | khung; nút `record-parts/confirm.tsx`          | 3g; nút: 3c          |
| 7   | Hình ảnh (hai ngăn Gửi được, Nội bộ)          | `record-photo-manager`                          | `record-parts/photo-manager.tsx`               | 15                   |
| 8   | Các lần chào của căn                          | `listings-of-unit`                              | khung                                          | 3b                   |
| 9   | Chủ nhà                                       | `record-owner`                                  | `record-parts/owner.tsx`                       | 13 `so-chu-nha`      |
| 10  | Lịch sử                                       | `listing-history`                               | `record-parts/history.tsx`                     | 3c                   |

## Khe

| Chỗ        | Khe                                                                                        | Hàng     | Ví dụ                                                          |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | -------------------------------------------------------------- |
| Đầu hồ sơ  | đi lại: Chép đường dẫn, Ghim, Trước, Sau, Đóng                                             | 3, VP10  | chỉ hình, có tên đọc và chữ gợi ý                              |
| Đầu hồ sơ  | `record-more` — «…» cho việc của cả bản ghi                                                | 12       | «Gắn sang căn khác»                                            |
| Đầu thân   | `record-edit` — một «Sửa» cho cả hồ sơ                                                     | VP10-4   | «Sửa»; căn khoá thì dòng lý do `record-edit-locked`            |
| Đầu phần 4 | `record-ready` — nút theo trạng thái                                                       | 15       | «Sẵn sàng bán» khi Chưa đủ để rao hay Tạm giữ                  |
| Đầu phần 5 | nút của phần                                                                               | 3e       | «Báo sai thông tin»                                            |
| Đầu phần 6 | `record-confirm` — nút của phần                                                            | 3c       | «Đã xác nhận với chủ nhà»                                      |
| Đáy hồ sơ  | `record-footer` — đúng một nút                                                             | 3e, 14   | «Hỏi đầu chủ»; «Ghi cuộc gọi» cho người giữ căn                |
| Đáy hồ sơ  | `record-footer` — căn đang mở chưa ai giữ (`RECORD_KEEPER.Foot`)                           | 18d      | «Nhận căn» cho người có `claimListing`; vai khác giữ dòng nhạt |
| Đầu hồ sơ  | `record-more` — mục trước «Xoá căn»; hộp `keeper-change` (`RECORD_KEEPER.ChangeBox`)       | 18d      | «Đổi người giữ…»: chọn Đầu chủ đang làm hay «Chưa ai giữ»      |
| Phần 2     | `record-quick-edit` — sửa giá và trạng thái tại chỗ                                        | 3d       | điện thoại: đổi giá, đổi trạng thái theo luật sửa trên ô       |
| Đầu phần 9 | nút của phần Chủ nhà                                                                       | 13       | ghi số chủ nhà; gỡ chủ nhà ghi nhầm (theo luật «…»)            |
| Phần 3     | `record-net` — dòng chữ, không nút; đọc `view.netBasis` do trang Bảng hàng ghép (tuỳ chọn) | 19b      | «Về tay … · theo mức từ <ngày>: …», kèm «mức cũ»               |
| Cả thân    | `record-call-mode` — trạng thái Gọi, từ 768: mở từ đáy hồ sơ hay từ một dòng của Hôm nay   | 14a, 14b | kết quả, «Tính giá», «Còn thiếu», «Lịch sử», «So giá», ghi chú |

Luật của khe:

- Mỗi khe nội dung là một tệp riêng dưới `src/modules/listings/ui/record-parts/`. Hàng điền khe chỉ sửa tệp của mình;
  khung không biết nội dung khe. Khe rỗng không để lại tiêu đề, vạch hay khoảng trống.
- Mỗi khe nhận cùng một bộ đầu vào (`RecordPartProps`); dữ liệu riêng của khe đọc qua cửa công khai của mô-đun chủ dữ liệu.
  Bộ đầu vào có người giữ căn nhìn từ người đang xem (`keeper`, máy chủ tính sẵn; vắng ở màn mẫu): nút chỉ dành cho người
  giữ căn khai `mine = keeper?.kind === "viewer"` (G-2911-142).
  Chữ của khe đến qua `words` (`RecordWords`): bảng thuần mã khái niệm → chữ, trang dựng bằng `label()` giữ nhãn riêng của
  sàn; chữ có biến thể cho thuê nằm thêm ở khoá `lease:<mã>`. Màn mẫu không truyền bảng: khe cần chữ thì không vẽ gì
  (G-3011-27).
- Nút đầu phần đi qua khối đầu phần chung (`RECORD_SECTION_HEADER`): 44 px trên điện thoại, 28 px từ 768 px.
- Một nút chính trong ngăn (chủ kho 27/11: «mỗi khung nhìn một nút chính, ngăn là khung nhìn riêng»): nút xanh đặc chỉ ở
  đáy; mọi nút đầu phần là nút viền, kể cả «Sẵn sàng bán».
- «…» đầu hồ sơ: chỉ khi vai đang xem có ít nhất một việc; đứng trước «Chép đường dẫn», tên đọc «Việc với <mã căn>».
- Mở hồ sơ thì tiêu điểm vào tên căn (chủ kho 27/11: «tiêu điểm vào tên căn, chưa phím tắt Trước/Sau»).
- Điện thoại (dưới 768 px), luật đếm số nút — không xét chữ có vừa hay không: đầu phần có từ hai nút thì mọi nút xuống
  một hàng ngay dưới tên phần, mỗi nút 44 px, tên phần giữ một dòng; một nút thì giữ cạnh tên như máy tính. Từ VP10-4 phần
  «Căn» còn một nút («Báo sai thông tin») nên giữ cạnh tên. (Lối X, chủ kho duyệt ngày 2026-11-29 ở Hỏi-2, «duyệt», nhận khuyến nghị; sổ `d-20261129T072856Z-16`.)
- Ảnh đầu hồ sơ: điện thoại tràn hết bề ngang hồ sơ; máy tính nằm trong lề của thân.
- Sửa nhanh ở phần tóm tắt (hàng 3d `sua-nhanh-tren-dien-thoai`): đổi giá chào và đổi trạng thái ngay trên hai giá trị ấy của
  phần 2, theo cùng luật với sửa trên ô (hàng 4); không thêm nút chính, không thêm phần, không đổi thứ tự. Khe chỉ được
  khai ở đây; cách chạm và hộp sửa do hàng 3d quyết ở Cổng Phạm vi của nó.
- Chủ nhà (hàng 13 `so-chu-nha`): ghi và mở số chủ nhà trong phần 9; «Gỡ chủ nhà ghi nhầm» là việc xoá nên theo luật «…»
  (đứng cuối, chữ đỏ, qua hộp xác nhận).
- Lưu chủ nhà (hàng NQ-F `mot-cho-luu-lien-he-va-chu-nha`, chủ kho «Duyệt cả hai» 2026-12-31): ghi mới và sửa chung một chỗ
  lưu, «Thôi» và «Lưu» ở đầu phần 9; mỗi lúc một việc. Enter trong ô là «Lưu», Esc là «Thôi» và hồ sơ ở lại. Đáy hồ sơ vẫn của
  hồ sơ căn.
- Người Zalo của chủ nhà (hàng ZL-4 `so-co-zalo-va-ket-ban`): một khối ngay dưới dòng số trong phần 9, do trang mượn từ mô-đun
  Hộp thư. Chỉ hỏi Zalo khi người bấm «Tìm trên Zalo» trong «…» hay dưới ô số đang ghi; «Gửi lời mời» là nút phụ, không phải nút
  chính của ngăn. Chưa biết gì thì khối không chiếm chỗ.
- Một phần dựng ngoài khe (thêm thẳng một phần vào tệp khung thay vì tệp khe của mình) là lỗi: bước chấm khuôn đỏ.

## Sửa

Trạng thái thứ ba của khuôn (VP10-4, chủ kho chốt lối A ngày 2026-12-04): cả hồ sơ sửa tại chỗ, không hộp «Sửa» theo phần.

- Đầu thân có một nút viền «Sửa» (`record-edit`), qua quyền `updateListing`; căn Đã bán hay Ngừng hẳn thì một dòng lý do
  (`record-edit-locked`) đứng chỗ nút. Đầu phần 5 và 6 không có «Sửa».
- Bấm «Sửa»: giá chào (phần 2), năm thuộc tính của căn (phần 5) và bốn chi tiết lần chào (phần 6) thành ô tại chỗ theo luật
  trường T1–T10 (`RecordField`), cùng thứ tự với hồ sơ đọc; Toà, Dự án, Loại căn vẫn là chữ đọc. Tiêu điểm vào ô giá chào;
  «Còn thiếu: <dòng>» vào trạng thái này với tiêu điểm ở ô của dòng ấy.
- Riêng căn chờ khớp, dòng Dự án thành ô chọn dự án (`ProjectField`, hàng DT-5) khi người xem vừa sửa được lần chào vừa gán
  được dự án (`assignPendingUnitProject`); đi chung một lần «Lưu». Dự án của căn danh mục và căn đã khớp vẫn là chữ đọc. Dự
  án do sàn tạo có dòng phụ «Sàn tự tạo» dưới tên, ở cả lúc đọc.
- Đáy: «Thôi» (nút viền) và «Lưu» (nút chính), thay chỗ nút đáy của hồ sơ đọc. «Lưu» gửi một thay đổi `record` gồm các phần
  đã đổi, một lần ghi; Ctrl/Cmd+Enter cũng là «Lưu». Lỗi một ô ngay dưới ô; lỗi cả lần lưu một dòng ngay trên hai nút; chữ
  đã gõ giữ nguyên.
- Rời khi còn ô đã đổi (Đóng, Esc, Trước, Sau, mở căn khác, «Thôi»): hỏi «Bỏ thay đổi?» với «Bỏ thay đổi» và «Ở lại».

Tệp: `listing-record-edit.tsx` (trạng thái sửa), khung `listing-record-full.tsx` gọi nó; không phải khe của hàng nào.

## Nháp

Trạng thái thứ hai của khuôn (VP10-4, chủ kho chốt lối A ngày 2026-11-29 và 2026-12-04): một căn mới được tạo ngay trong ngăn
hồ sơ, không phải một hộp hay một màn khác. «Thêm căn» ở đầu Bảng hàng mở ngăn ở trạng thái này, địa chỉ `?them=1`.

- Đầu ngăn: «Căn mới» kèm nhãn «Bản nháp»; chỉ còn Đóng (không Chép đường dẫn, Ghim, Trước, Sau, «…»).
- Phần 2 giữ dáng hồ sơ đọc: trạng thái «Chưa đủ để rao» bên trái, giá bên phải.
- Phần 5 «Căn», phần 6 «Lần chào đang mở» và phần 8 «Các lần chào» chỉ hiện dòng do khe nháp trao; khe rỗng thì phần ấy
  không để dấu. Các phần khác không có ở bản nháp.
- Căn danh mục không có: phần 5 có thêm ô Dự án, cùng `ProjectField` và cùng dáng ô mã căn; để trống vẫn lưu được. Căn chờ
  khớp đã có dự án thì dòng ấy là chữ đọc.
- Đáy: đúng một nút chính, do khe `draft-save` trao.
- Đóng hay Esc: chưa gõ gì thì đóng ngay, tiêu điểm về «Thêm căn»; đã gõ thì hỏi «Bỏ bản nháp này?» với «Bỏ bản nháp» và
  «Ở lại».
- Khi khe `draft-save` còn rỗng, bản nháp không mở và đầu Bảng hàng giữ «Nạp tệp» (Hỏi-2): một «Lưu căn» không lưu được
  là đường cụt.

| Chỗ                   | Khe nháp                                                | Tệp khe                        | Hàng |
| --------------------- | ------------------------------------------------------- | ------------------------------ | ---- |
| Phần 5 «Căn»          | `draft-unit` — ô mã căn có gợi ý, rồi dòng của căn chọn | `record-parts/draft-unit.tsx`  | 12   |
| Phần 6 «Lần chào»     | `draft-offer` — đầu chủ, giá chào                       | `record-parts/draft-offer.tsx` | 12   |
| Phần 8 «Các lần chào» | `record-reuse` — «Lấy lại thông tin lần chào trước»     | `record-parts/reuse.tsx`       | 12   |
| Đáy                   | `draft-save` — đúng một nút chính «Lưu căn»             | `record-parts/draft-save.tsx`  | 12   |

Khung chỉ nhập bốn khe nháp qua `record-parts/order.ts` (`RECORD_DRAFT_PARTS`, `RECORD_DRAFT_SAVE`), như mọi khe khác;
trang thử `/proto/ho-so-can` điền phần đứng thay vào cả bốn.

## Gọi

Trạng thái thứ tư của khuôn (hàng 14a `ghi-cuoc-goi`; chủ kho «Chọn A» và «Chọn B» ngày 2026-12-11): người giữ căn ghi
một cuộc gọi chủ nhà ngay trong hồ sơ, bảng vẫn thấy bên cạnh. Đặc tả: `docs/superpowers/specs/2026-12-11-ghi-cuoc-goi-design.md`.

- Mở: nút «Ghi cuộc gọi» của khe `record-footer` (hàng 14), cho người giữ căn ở mọi trạng thái của căn (hàng DT-2
  `ghi-cuoc-goi-moi-trang-thai`, quyết định 0087); hoặc «Ghi cuộc gọi» ở một dòng của Hôm nay, qua `ListingListRecord`
  (quyết định 0110). Cửa sổ từ 768 thì hồ sơ vào trạng thái Gọi ngay trong khung, ở mọi bề rộng của vùng làm việc; điện thoại
  thì mở ngăn kết quả từ đáy, cùng danh sách kết quả của trạng thái ấy. Hai chỗ lưu cùng một thứ: một cuộc gọi của căn.
- Rộng: nhỏ nhất của 768, ba phần năm vùng làm việc, vùng làm việc trừ 480; không dưới 320 (`callWidth`, `record-pin.ts`).
  Rời Gọi thì hồ sơ về độ rộng cũ, nổi hay ghim; cookie ghim không đổi.
- Kết quả theo trạng thái của căn (`callOptions`, bảng ở `owner-call.ts`): căn Đang bán giữ hàng H · G · B · K (ba lối 1–3
  của B) và thêm hàng thứ hai «Chủ tạm ngừng» · «Chủ đổi ý» · «Đã nói chuyện», phím 4–6; trạng thái khác một hàng, phím số
  từ 1, kết quả đổi căn trước rồi kết quả chỉ ghi. Kết quả chỉ ghi mang ghi chú, khoá tab «Còn thiếu» và ô giá đáy kèm lý do.
  «Đã đủ thông tin» và «Chủ bán lại» bị từ chối khi căn chưa đủ để rao: ngăn nói mục còn thiếu bằng chữ của nút «Đưa lên
  Đang bán», giữ mọi ô.
- Thứ tự: đầu ngăn năm dữ kiện và dòng «Gọi lần trước»; các hàng kết quả luôn thấy, ngoài tab; hàng tab «Tính
  giá» · «Còn thiếu» (kèm số) · «Lịch sử» · «So giá» (căn bán, hàng 14b); đáy ô ghi chú, «Thôi» và «Lưu cuộc gọi». Đổi tab
  không mất chữ đã gõ.
- Phím: H G B K (căn Đang bán) và phím số của hàng kết quả chọn kết quả khi tiêu điểm ở nhóm kết quả và không gõ chữ; Alt+1/Alt+2 đổi điều kiện phí; Ctrl/Cmd+Enter lưu; Esc rời, hỏi «Bỏ thay
  đổi?» khi đã gõ. Vào Gọi thì tiêu điểm ở nhóm kết quả; rời thì tiêu điểm về nút đã mở.
- Lưu một lần, qua cửa ghi của căn: một dòng cuộc gọi (`OwnerCall`) cùng giao dịch với thay đổi của căn. Lỗi lưu giữ mọi
  ô và nói lý do trên hai nút; không ghi gì vào trình duyệt.

### So giá

Tab thứ tư của trạng thái Gọi (hàng 14b `can-cu-tra-gia`; chủ kho chọn bố cục gọn ngày 2026-12-12). Đặc tả:
`docs/superpowers/specs/2026-12-12-can-cu-tra-gia-design.md`.

- Thứ tự: dải ba số (về tay căn này · giá đáy chủ nói mới nhất kèm ngày và nhãn lệch · mức giữa cùng loại kèm nhãn lệch);
  ô «Giá đáy mới» kèm hai lần nói trước; khối «Cùng loại trong toà» với thanh dải thấp · giữa · cao và danh sách căn.
- Chỉ căn của sàn, cùng khoá toà, cùng số phòng ngủ, Đang bán hay Đang giao dịch, tính theo về tay; căn chưa có số phòng ngủ
  thì liệt cả toà, không dải. Không nút hay chữ nào gợi ý mức giá.
- Ngăn hai cột (từ 640, `compareSide`): bản gọn hai số và thanh dải đứng cạnh «Tính giá»; một cột thì không.
- Hai lần đọc riêng, mỗi lần một lần khi vào Gọi; khối hỏng nói lỗi kèm «Thử lại», khối kia và ô vẫn dùng được. Người không
  được xem số chủ nhà nhận 403: không số, không ô.
- Ô «Giá đáy mới» lưu cùng «Lưu cuộc gọi», một yêu cầu; khoá kèm lý do khi chọn «Không nghe máy»; không ghi gì vào trình
  duyệt.
- Trạng thái: `ho-so-goi-so-gia`, `-tai`, `-trong`, `-mot`, `-loi`, `-khoa` (bảng trạng thái của đặc tả).

Tệp: `record-parts/compare-tab.tsx`, `compare-compact.tsx`, `compare-band.tsx`, `compare-parts.tsx`, `compare-load.ts`,
`compare-copy.ts`, `floor-field.tsx`.

Tệp: `record-parts/call-mode.tsx` (kèm `call-calc.tsx`, `call-missing.tsx`, `call-mode-copy.ts`), khung
`listing-record-full.tsx` nhập nó qua `record-parts/order.ts` (`RECORD_CALL_MODE`) như mọi khe.

## Màn mẫu

Màn: inventory

## Khổ so

360, 414, 1024, 1440

## Mặt so

- Thứ tự phần
- Nút đầu hồ sơ, đầu phần và đáy
- Ảnh
- Trạng thái tải, lỗi, không đủ quyền
- Chữ và nhãn
- Quyền theo vai
- Điện thoại

## Dùng khi

Hồ sơ một bản ghi mở từ một dòng của Bảng hàng: căn và các lần chào của nó.

## Không dùng

Danh sách nhiều dòng (dùng họ Lưới, `design/patterns/luoi.md`). Sửa nhiều trường của hồ sơ là trạng thái sửa của chính
khuôn này (mục «Sửa»), không mở hộp sửa theo phần.

## Ví dụ sai

```tsx
// Nút của một phần đặt ở đáy hồ sơ, xa phần nó sửa; và thành nút chính thứ hai trong ngăn
<RecordPanel footer={<Button>Đã xác nhận với chủ nhà</Button>} />
```
