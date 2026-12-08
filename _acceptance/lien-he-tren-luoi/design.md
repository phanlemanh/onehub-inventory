# Thiết kế — hàng 13a `lien-he-tren-luoi`: Liên hệ trên Lưới

Hàng 13a của lộ trình (nhóm giữ tươi, đợt MVP 1, hạng T3), đứng sau hàng 13 «Sổ chủ nhà» (PR #187). Câu giao: Đầu chủ và
Đầu khách mở màn Liên hệ và thấy liên hệ của sàn trên Lưới, thêm, sửa, gỡ được liên hệ và gộp được hai liên hệ trùng, theo
quyền của vai. Ô Cổng Đáng: build (chủ kho, 15/11). Phán quyết G-0712-5 của giám sát cho hàng chạm thêm migration, cửa
`/api/v1/contacts`, mô hình và sổ màn; thanh bên (`src/app/(app)/nav.ts`) đi qua yêu cầu riêng.

## 1. Điều phải giữ

Từ `bat_khi` của hàng và các cổng đã ký:

- Màn mở cho vai có quyền xem liên hệ; vai khác thấy «Không đủ quyền» (states.md).
- Danh sách là Lưới chung của họ Lưới, lọc ở ô dưới tiêu đề cột (hàng 2e), không ô tìm riêng.
- Vòng đời đủ trên màn: xem, thêm, sửa, gỡ, gộp hai bản ghi của cùng một người; nút đi qua bộ nút theo quyền của hàng 9e,
  ô quyền đúng Hỏi-6 của 9e.
- Gỡ: liên hệ rời danh sách, còn ghi ai gỡ và lúc nào (quyết định 0016).
- Xoá dữ liệu cá nhân theo yêu cầu: hàng 18b, không làm ở đây.
- Bốn khổ 360, 414, 1024, 1440, sáng và tối.
- Số chủ nhà là tài sản của đầu chủ (trang tri thức Liên hệ); Đầu khách và Quản trị sàn không xem số chủ (Cổng Phạm vi 1t,
  15/11); hàng 13 giữ số ở lớp dữ liệu, không chỉ ở lớp API (Hỏi-3 của hàng 13, 05/12).

Ô quyền (Hỏi-6 của hàng 9e, chép từ `ontology/actions.yaml`):

| Thao tác | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| `viewContacts` — xem | cả sàn | cả sàn | cả sàn | — |
| `createContact` — thêm | cả sàn | cả sàn | cả sàn | — |
| `updateContact` — sửa | của mình | của mình | cả sàn | — |
| `removeContact` — gỡ | của mình | của mình | cả sàn | — |
| `mergeContacts` — gộp | — | — | cả sàn | — |

«Của mình» = liên hệ người ấy phụ trách (`owner_member`, RESO OwnerMemberKey). Người phụ trách mặc định là người tạo;
Trưởng nhóm đổi được trong «Sửa»; đổi hàng loạt khi bàn giao là của hàng 18a. Liên hệ do hàng 13 tạo khi ghi chủ nhà do
người ghi phụ trách. Chủ kho duyệt 07/12 («Duyệt cả gói», sổ d-25) sau rà sót bốn chiều so với RESO Contacts, Follow Up
Boss và Luật 91/2025.

## 2. Dữ liệu — migration `028` (G-0712-5)

Không sửa `022` (luật 3). Migration mới, tạo bằng `/new-migration`:

1. **Cột mới của `contacts`:** `version` (số nguyên, bắt đầu 1, mỗi lần sửa tăng 1 — chặn hai người sửa đè nhau),
   `updated_at`, `updated_by`, `removed_at`, `removed_by` (gỡ, cặp cùng có hay cùng vắng), `merged_into` (liên hệ giữ lại
   khi gộp, cùng sàn, kéo theo `removed_at`), `phone_tail` (ba số cuối của số đầu, cột sinh từ `phone_key`),
   `owner_member` (thành viên của cùng sàn, bắt buộc, mặc định `created_by`; dòng cũ của hàng 13 lấy `created_by`),
   `email` (tối đa 254, rỗng được), `lead_source` (một trong sáu mã, rỗng được), `notes` (tối đa 1000, rỗng được).
2. **Một số một liên hệ đang dùng:** ràng buộc duy nhất `(company_id, phone_key)` đổi thành chỉ mục duy nhất cùng tên
   trên liên hệ chưa gỡ — số của liên hệ đã gỡ ghi lại được thành liên hệ mới. Cửa ghi còn kiểm mọi số của liên hệ (không
   chỉ số đầu) với mọi liên hệ đang dùng của sàn.
3. **Số không ra khỏi lớp dữ liệu cho người không được thấy** (Hỏi-1): vai API thôi đọc thẳng `phones` và `phone_key`;
   các cột khác đọc như thường, `phone_tail` thay cho số trong mọi danh sách. Số đủ chỉ qua hàm đặc quyền mới
   `app.contact_phones(contact)`: trả số khi người gọi được sửa liên hệ ấy (`updateContact` của mình hay cả sàn), hoặc
   được xem số chủ nhà của một căn đang gắn liên hệ ấy (luật của hàng 13). Lệnh «Hiện số» của hàng 13 đổi sang hàm này,
   cùng kết quả.
4. **Dấu mở số trên màn Liên hệ** (Hỏi-2, lối R1): bảng `contact_phone_reveals` (người, liên hệ, lúc; không cột mang số),
   như `owner_phone_reveals` của hàng 13 — vai API chỉ thêm, không ai đọc.
5. **Luật theo dòng:** đọc liên hệ khi có `viewContacts` (giữ thêm luật cũ của hàng 13); thêm khi có `createContact` hay
   `addListingOwner`, người thêm là người của phiên; sửa liên hệ chưa gỡ theo `updateContact` («của mình» so
   `owner_member` với người của phiên); đổi `owner_member` chỉ khi `updateContact` cả sàn; gỡ theo `removeContact`
   (chỉ đặt `removed_at`, `removed_by` = người của phiên); gộp theo `mergeContacts`. Một trigger chặn đổi `id`,
   `company_id`, `created_by`, `created_at` và mọi lần sửa một liên hệ đã gỡ.
6. **Tra theo số** `app.contact_for_phone` (hàm của hàng 13) tìm trong mọi số của liên hệ chưa gỡ; số thuộc liên hệ đã
   bị gộp trả liên hệ giữ lại. Ghi chủ nhà ở hồ sơ căn vì thế gắn đúng người sau khi gộp. Cùng hàm trả lời lệnh tra một
   người bằng số đủ của màn Liên hệ (AC-11): chỉ trả mã, không trả số, không ghi dấu mở số.
7. **Bảng quyền:** năm thao tác `viewContacts`, `createContact`, `updateContact`, `removeContact`, `mergeContacts` vào
   `app.permissions` theo ô ở mục 1; `eraseContactPersonalData` giữ `planned` (18b).
8. Cấp quyền chỉ cho vai API; `anon`, `authenticated`, `service_role` không có quyền nào trên bảng và hàm mới. Bộ cách ly
   thêm ca cho `contact_phone_reveals` và cho các cột, luật mới của `contacts`.

## 3. Cửa ghi và đọc (`/api/v1/contacts`, cửa ghi duy nhất)

Mỗi lệnh nêu thao tác của bảng quyền, mở cửa chung của mô-đun danh tính rồi `withCompany`, như `owners-http.ts`. Nhật ký
ghi thao tác, người, mã liên hệ, kết quả — không tên, không số.

| Lệnh | Thao tác | Trả |
|---|---|---|
| `POST /api/v1/contacts/lookup` | `viewContacts` | thân `{ phone }`; mã liên hệ đang dùng giữ số ấy, hoặc rỗng; không số nào trong câu trả lời; quá 30 lần một phút của một người → 429 |
| `GET /api/v1/contacts` | `viewContacts` | liên hệ chưa gỡ: mã, tên, loại, ba số cuối, người tạo, người phụ trách, email, nguồn liên hệ, ghi chú, ngày tạo, `mine`, `canReveal` (người đọc được hiện số theo Hỏi-2), `canEdit`, `version`, số căn đang là chủ nhà |
| `POST /api/v1/contacts` | `createContact` | 201 liên hệ mới; số đã thuộc liên hệ đang dùng → 409 `number-taken` kèm mã và tên liên hệ ấy |
| `PATCH /api/v1/contacts/[id]` | `updateContact` | 200 liên hệ đã sửa; không gửi `phones` thì số giữ nguyên; `ownerMember` chỉ nhận từ người có `updateContact` cả sàn, người khác → 403; `version` cũ → 409 `conflict` kèm bản hiện tại và tên người sửa sau cùng (`updated_by` đọc qua cửa thành viên); số trùng → 409 `number-taken` |
| `POST /api/v1/contacts/[id]/reveal` | (hàm `app.contact_phones`) | các số đủ, ghi một dấu trong cùng giao dịch |
| `DELETE /api/v1/contacts/[id]` | `removeContact` | 204; đang là chủ nhà của căn → 409 `still-owner` kèm số căn |
| `POST /api/v1/contacts/[id]/merge` | `mergeContacts` | 200 liên hệ giữ lại; thân `{ from, version }` |

Gộp B vào A (một giao dịch): A giữ tên, người phụ trách của A; email, nguồn của A, A trống thì lấy của B; ghi chú nối A rồi B; số của A rồi số của B
chưa có ở A; loại là hợp hai bên; mỗi lần chào B đang
là chủ nhà được gỡ khỏi B (người gộp, lúc gộp) và gắn A (trừ lần chào A đã là chủ nhà); B mang `merged_into = A`,
`removed_at`, `removed_by`. Gộp liên hệ với chính nó, với liên hệ đã gỡ hay khác sàn → 404/400.

## 4. Mô hình nghiệp vụ (đổi `ontology/`, người soát ở PR)

- `ontology/actions.yaml`: năm thao tác liên hệ `planned` → `live`, thêm `doors` api và db; ô giữ nguyên.
- `ontology/entities/Contact.yaml`: thuộc tính mới `phoneTail`, `version`, `removedAt`, `removedBy`, `mergedInto`,
  `email` (RESO Email), `leadSource` (RESO LeadSource, sáu giá trị của sàn mình: Được giới thiệu, Zalo, Facebook, Trang
  tin đăng, Đi tuyến, Khác), `notes` (RESO Notes); `ownerMemberKey` có sẵn thành người phụ trách;
  luật mới «gỡ giữ dòng», «gộp trỏ liên hệ giữ lại»; luật `one-number-one-contact` sửa thành «trong các liên hệ đang dùng».
  Thực thể mới `ContactPhoneReveal`.
- `design/screens.yaml`: màn `contacts` `planned` → `built`. `design/structure.yaml`: năm dòng Liên hệ × việc theo lời
  chủ kho ở Hỏi-3.
- `ontology/labels.yaml` chỉ thêm nhãn (luật 25).

## 5. Màn — `/contacts`

- Khung: `PageHeader` «Liên hệ» với «Thêm liên hệ» (nút chính, đầu màn, theo bảng «Bộ nút theo quyền»), rồi một
  `DataRegion`. Không khai thẻ điện thoại: thân vùng là bảng ở mọi khổ (luoi.md).
- Cột: Tên liên hệ (chữ mở hồ sơ) · Loại liên hệ · Số liên hệ (`•••• ••• 012`) · Chủ nhà căn (số căn) · Người phụ trách ·
  Nguồn liên hệ · Ngày tạo. Lọc ở ô dưới tiêu đề, theo kiểu cột. Ô lọc của «Số liên hệ» nhận thêm số đủ: gõ đủ mười số (mọi
  dạng `phone.ts` đọc được) thì màn hỏi `POST …/lookup`, giữ dòng của liên hệ giữ số ấy và ô Số của dòng ấy hiện đúng chữ
  vừa gõ; gõ ít hơn thì lọc ba số cuối như cũ (AC-11).
- Cột thứ hai của App Shell (lối A, chủ kho duyệt 07/12): «Tất cả liên hệ», rồi nhóm «Theo loại» bốn mục; mục loại mở
  `/contacts?loai=<loại>`, màn mở lưới đã lọc cột Loại và dòng đường dẫn «Liên hệ › <loại>». Dòng `nav.ts` và chữ của cột
  thứ hai đi qua `cham-tep`; ảnh `anh/cot2-*.jpg` vẽ thêm cột thứ hai trên màn thật.
- Hồ sơ liên hệ (ngăn cạnh bảng, toàn màn trên điện thoại): tên, loại, số che với «Hiện số» khi được, các căn đang là chủ
  nhà (đường mở về Bảng hàng), email, người phụ trách, nguồn liên hệ, ghi chú, người tạo, ngày tạo. Một «Sửa» cho cả hồ sơ, «Thôi / Lưu» ở đáy (lối A của hồ sơ căn).
- «…» của dòng và của hồ sơ: «Sửa», «Gộp với…» (Trưởng nhóm), rồi «Xoá liên hệ» cuối, chữ đỏ, qua hộp xác nhận chung.
- Thêm: hồ sơ nháp mở trong ngăn (`?them=1`, như thêm căn): Tên, Loại, Số (thêm được số thứ hai) bắt buộc; Email liên hệ,
  Nguồn liên hệ, Ghi chú liên hệ không bắt buộc. «Sửa» của Trưởng nhóm thêm ô Người phụ trách (chọn một thành viên của sàn).
- Gộp: «Gộp với…» mở hộp chọn liên hệ kia (gõ tên hay ba số cuối), rồi xem trước kết quả, nút «Gộp liên hệ».
- Nguồn dữ liệu: có cơ sở dữ liệu thì đọc qua cửa máy chủ của mô-đun; không có (dev, trang mẫu) thì dữ liệu mẫu `MAU`
  của `src/modules/contacts/sample.ts`, `?role=` chỉ trên sàn mẫu — như Bảng hàng.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: thanh bên «Liên hệ» → lưới liên hệ của sàn → lọc ô «Tên liên hệ» → bấm tên → hồ sơ liên hệ → «Sửa» → đổi số → «Lưu»
  (điểm ra: hồ sơ đọc lại, thông báo «Đã lưu» có «Hoàn tác»). Thêm: «Thêm liên hệ» → hồ sơ nháp → «Lưu» → dòng mới đầu
  lưới, hồ sơ của nó mở. Gộp (Trưởng nhóm): «…» → «Gộp với…» → chọn → xem trước → «Gộp liên hệ» → còn một dòng.
- Biên: sàn chưa có liên hệ (trống, có «Thêm liên hệ»); Quản trị sàn («Không đủ quyền»); dòng của người khác (không «Sửa»,
  không «Xoá liên hệ»); số đã thuộc liên hệ khác (lỗi dưới ô số kèm đường mở liên hệ ấy); liên hệ đang là chủ nhà (không
  gỡ được, câu nói vì sao); hai người sửa cùng lúc (xung đột).
- Lỗi & quay lại: số sai → lỗi dưới ô, chữ giữ nguyên; lưu hỏng hay mất mạng → băng «chưa lưu được» có «Thử lại», chữ
  giữ nguyên; xoá liên hệ đi qua hộp xác nhận chung của bộ nút (luật «Bộ nút theo quyền»: việc xoá luôn hỏi trước, không
  hoàn tác ở thông báo); gộp không hoàn tác — hộp gộp nói trước.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Contact (contacts) | Đầu chủ, Đầu khách, Trưởng nhóm xem và giữ sạch danh sách người sàn làm việc cùng: thêm, sửa, gỡ, gộp trùng | thanh bên / hồ sơ liên hệ cạnh bảng; Bảng hàng (căn liên hệ là chủ nhà) |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-contacts-loading | contacts | dưới 1 giây không gì; từ 1 giây khung xương đúng bố cục lưới, đầu vùng chỉ tên vùng | chờ |
| ST-contacts-empty | contacts | «Sàn chưa có liên hệ nào. Liên hệ là người sàn làm việc cùng: chủ nhà, khách mua, khách thuê.» và nút «Thêm liên hệ» khi được thêm | thêm liên hệ |
| ST-contacts-error | contacts | câu ba phần của lưới chung «Vùng này chưa tải được. …» có «Thử lại» | thử lại |
| ST-contacts-no-results | contacts | câu của lưới chung «Không có dòng nào khớp» và «Xoá lọc» | xoá lọc |
| ST-contacts-forbidden | contacts | «Không đủ quyền» của khung, không dòng, không số đếm | về Hôm nay |
| ST-contacts-partial | contacts | dòng đọc được vẫn dùng; một dòng nói phần nào chưa đọc được | thử lại phần hỏng |
| ST-contacts-long-text | contacts | tên dài cắt «…» trong ô, đọc đủ khi rê và trong hồ sơ | mở hồ sơ |
| ST-contacts-record-draft | contacts | hồ sơ nháp trong ngăn: Tên, Loại, Số, Email liên hệ, Nguồn liên hệ, Ghi chú liên hệ; «Thôi / Lưu» ở đáy | lưu hoặc thôi |
| ST-contacts-record-edit | contacts | hồ sơ đang sửa: các trường mở ô (Trưởng nhóm thêm Người phụ trách), lỗi dưới ô | lưu hoặc thôi |
| ST-contacts-conflict | contacts | «[Tên người] vừa sửa liên hệ này.» kèm bản mới và hai lối «Giữ bản của tôi», «Dùng bản mới» | chọn lối |
| ST-contacts-offline | contacts | ở chân hộp lưu: «Chưa lưu được vì mất kết nối mạng» và «Phần bạn đang nhập vẫn còn; khi có mạng lại, bạn bấm «Thử lại».», có nút «Thử lại»; phần đang nhập giữ nguyên | thử lại |
| ST-contacts-merge | contacts | hộp gộp: chọn liên hệ kia, xem trước tên, số, loại, căn sau khi gộp; «Gộp liên hệ» | gộp hoặc thôi |
| ST-contacts-still-owner | contacts | hộp xác nhận thay bằng câu «Chưa xoá được [Tên]: đang là chủ nhà của 2 căn. Gỡ người này ở hồ sơ từng căn trước, rồi xoá liên hệ.» | mở căn |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Tên bắt buộc, tối đa 100 ký tự («Cần tên liên hệ.»). Loại: chọn ít nhất một trong Chủ bán, Chủ cho thuê, Người mua,
  Người thuê. Số: luật của `phone.ts` (khoảng trắng, chấm, gạch, `+84`), ít nhất một số, tối đa năm; lỗi «Số cần 10 chữ
  số, bắt đầu bằng 0 hoặc +84.»; số trùng: «Số này đã là của [Tên].» với đường mở liên hệ ấy. Email liên hệ: rỗng được, có thì dạng
  `ten@mien.vn`, tối đa 254. Nguồn liên hệ: rỗng («Chưa rõ») hoặc một trong sáu. Ghi chú liên hệ: tối đa 1000 ký tự.
- Sửa tên trên ô theo luật «Sửa dữ liệu» (từ 768 px, Enter ghi, Esc huỷ, có «Hoàn tác»); loại và số sửa trong hồ sơ.
- Lưu đảo được thì làm ngay (thêm, sửa); xoá và gộp hỏi trước (luật «Lưu» và «Bộ nút theo quyền»).
- Vào trạng thái sửa thì hiện số trước, để một dấu như «Hiện số»: số được sửa phải thấy được (design-pass, phát hiện 2).
- Ai không được xem số của một liên hệ thì cũng không thấy lối sửa nó (ô tên, «Sửa» trong hồ sơ và trong «…»): người phụ
  trách liên hệ đang là chủ căn người khác giữ chỉ đọc (Hỏi-2; máy chủ vẫn chặn đổi tên và số).
- Số đủ không vào địa chỉ, `localStorage`, `sessionStorage`; đóng rồi mở lại hồ sơ thì số che lại.
- Dưới 768 px: hồ sơ toàn màn; nút 44 px; «…» luôn thấy ở mép phải.

### 5. Xuất xứ component

| Component | Nấc | Vì sao (1 dòng) |
|---|---|---|
| `DataRegion`, `RegionHeader` (candidate) | dùng | khuôn Lưới; giữ sẵn bảy trạng thái vùng |
| `PageHeader` (templates) | dùng | nút thêm ở đầu màn theo bảng bộ nút |
| `PermittedAction`, `RowActions`, `RecordActions` (candidate, identity/ui) | dùng | bộ nút theo quyền 9e |
| `RecordView`, `RecordField` (candidate) | dùng | hồ sơ cạnh bảng, sửa trong ngăn |
| `useChange`, `notify` (candidate, templates) | dùng | luật lưu, hoàn tác, xung đột, mất mạng |
| `CellEditor` qua `RegionCellEdit` | dùng | sửa tên trên ô |
| Hộp gộp | ghép | `FormDialog` (candidate) + `Combobox` (ui); kho chưa có hộp chọn bản ghi — Hỏi-3 nêu lối |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: khuôn Lưới của kho nhận diện `src/app/(app)/contacts/` và lộ trình ghi «dựng theo khuôn ấy»; hồ sơ cạnh bảng là
luật «Mở hồ sơ cạnh bảng» — không tra thêm.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ, Đầu khách, Trưởng nhóm |
| Việc chính | Xem, lọc, thêm, sửa liên hệ của sàn; Trưởng nhóm gộp liên hệ trùng |
| Tần suất | mỗi ngày (xem, lọc); mỗi tuần (thêm, sửa, gộp) |
| Số bản ghi | vài trăm tới vài nghìn mỗi sàn |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## 6. Câu chỉ chủ kho trả lời (lên Cổng Phạm vi)

- **Hỏi-1 — Số của liên hệ giữ ở lớp nào khi cả ba vai đọc được danh sách.** Lối **D** (khuyên): lớp dữ liệu chỉ cho đọc ba
  số cuối; số đủ qua một hàm đặc quyền mới cho người được sửa liên hệ và người được xem số chủ nhà của căn — cùng cách
  Hỏi-3 của hàng 13 đã chọn. Lối **A**: lớp dữ liệu cho đọc số, lớp API che; giá: Đầu khách đọc được số chủ nhà ở lớp dữ
  liệu, trái lựa chọn của hàng 13.
- **Hỏi-2 — Ai thấy và sửa số đủ trên màn Liên hệ.** Lối **R1** (khuyên): người được sửa liên hệ ấy (người phụ trách, Trưởng
  nhóm) và người được xem số chủ nhà của một căn gắn liên hệ ấy; «Hiện số» trong hồ sơ, mỗi lần một dấu như hàng 13; bấm
  «Sửa» cũng hiện số trước và để một dấu (ảnh `anh/sua-*.jpg`). Kèm một chốt: liên hệ đang là chủ nhà của một căn mà người
  tạo không được xem số chủ nhà (ví dụ Đầu khách tạo khách mua, rồi Đầu chủ ghi chính số ấy làm chủ nhà căn mình giữ) thì
  người phụ trách thôi thấy số và thôi sửa số, tên của liên hệ ấy; chỉ người được xem số chủ nhà của căn và Trưởng nhóm còn
  thấy, còn sửa — để không mở lại lời chủ kho ở Cổng Phạm vi 1t «Đầu khách không xem số chủ». Lối **R2**: màn Liên hệ chỉ
  ba số cuối cho mọi người, số đủ chỉ ở hồ sơ căn; «Sửa» không mở ô số (đổi số ở hồ sơ căn); giá: người phụ trách một liên hệ
  khách không xem lại được số của chính mình. Không có chốt thì R1 để Đầu khách đọc số chủ nhà — máy không khuyên lối ấy.
- **Hỏi-3 — Chỗ của năm việc và của màn** (trình bằng ảnh cạnh nhau trên bản bấm được): mục «Liên hệ» ở thanh bên (lối
  khuyên: sau «Đã gửi», trước «Thành viên»); thêm ở hồ sơ nháp trong ngăn (như thêm căn); sửa trong ngăn một «Sửa»; gỡ và
  gộp ở «…» của dòng và của hồ sơ. Máy ghi đúng lời chủ kho vào `design/structure.yaml`.
  Ảnh hai lối mục thanh bên: lối **A** (khuyên) sau «Đã gửi» `anh/cho-dat-a-*.jpg`; lối **B** trước «Đã gửi»
  `anh/cho-dat-b-*.jpg`. Giá chung của cả hai: ở 360 thanh đáy năm mục làm «Bảng hàng» xuống hai dòng — dãy I xếp dòng
  `nav.ts` sau khi chủ kho chọn.
- **Hỏi-4 — Gỡ liên hệ đang là chủ nhà của căn.** Lối **C** (khuyên): chặn, câu nói số căn và đường mở căn; gỡ khỏi căn
  trước ở hồ sơ căn. Lối **K**: cho gỡ, căn vẫn ghi người ấy là chủ nhà; giá: hồ sơ căn hiện chủ nhà không còn trong
  danh sách Liên hệ.

## 7. Ngoài phạm vi

- Xoá tên và số theo yêu cầu (18b); lưu khách từ Đã gửi (18); số từ tệp (11b).
- Luật «một chủ một đầu chủ» (cắt ở MVP, L2): `ownerMemberKey` nay là người phụ trách, chỉ quyết «của mình»; không chặn ai
  ghi người ấy làm chủ nhà. Cơ hội, Lead, Dòng thời gian của Quỹ hàng (cắt ở MVP, L2).
- Màn đọc nhật ký mở số (19a đọc cả hai sổ mở số); tách lại một lần gộp; lấy lại liên hệ đã gỡ nhầm (đề nghị 18b).
- Đổi người phụ trách hàng loạt (18a); trường riêng cho liên hệ (hàng mới sau IA-1); trạng thái liên hệ, địa chỉ, ngày sinh,
  người giới thiệu; sửa nhiều liên hệ một lần; góc nhìn đã lưu; tìm ở ⌘K; xuất danh bạ (không làm).
- Thẻ điện thoại của màn Liên hệ (luoi.md: màn chưa khai thẻ giữ bảng ở mọi khổ).
