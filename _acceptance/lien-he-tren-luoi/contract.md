---
schema_version: 1
feature: Đầu chủ và Đầu khách mở màn Liên hệ và thấy liên hệ của sàn trên Lưới, thêm, sửa, gỡ được liên hệ và gộp được hai liên hệ trùng, theo quyền của vai
slug: lien-he-tren-luoi
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [contacts]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-08
design_doc: _acceptance/lien-he-tren-luoi/design.md
---

# Acceptance Contract: lien-he-tren-luoi

## Context

Hàng 13a của lộ trình (nhóm giữ tươi, đợt MVP 1). Hàng dựng màn Liên hệ (`/contacts`) theo khuôn Lưới, mở năm thao tác
liên hệ của bảng quyền (`viewContacts`, `createContact`, `updateContact`, `removeContact`, `mergeContacts`, ô theo Hỏi-6
của hàng 9e), thêm migration `028` (cột gỡ, gộp, phiên bản của `contacts`; bảng dấu mở số trên màn Liên hệ; hàm đặc quyền
`app.contact_phones`) và bảy lệnh `/api/v1/contacts`. Hàng có migration mới và đổi mô hình dữ liệu (phán quyết G-0712-5).

Thiết kế: `_acceptance/lien-he-tren-luoi/design.md`. Luật sản phẩm chạm: SP-1 (cột, bảng, hàm mới của sàn), SP-4 (số và tên
của liên hệ không ra trang khách).

«Của mình» = liên hệ người ấy phụ trách (`owner_member`, RESO OwnerMemberKey; mặc định là người tạo, chủ kho duyệt 07/12
«Duyệt cả gói», sổ d-25). «Được thấy số» = theo Hỏi-1, Hỏi-2 (khuyến nghị D, R1): người được sửa liên hệ ấy, hoặc được xem
số chủ nhà của một căn đang gắn liên hệ ấy.

## Criteria

- **AC-1 — Danh sách liên hệ của sàn trên Lưới.** (cross-layer) Given sàn có 12 liên hệ, trong đó một đã gỡ và một đã bị
  gộp · When Đầu chủ, Đầu khách, Trưởng nhóm mở `/contacts` · Then đúng một lệnh GET `/api/v1/contacts`; lưới «Liên hệ»
  có 10 dòng, cột Tên liên hệ, Loại liên hệ, Số liên hệ, Chủ nhà căn, Người phụ trách, Nguồn liên hệ, Ngày tạo; ô Số chỉ
  «•••• ••• 0xx»; liên hệ đã gỡ hay đã gộp không có dòng; gõ «nguyen» vào ô lọc dưới «Tên liên hệ» giữ đúng các dòng có
  «Nguyễn»; vùng không có ô tìm riêng; chân bảng ghi số dòng. Cột thứ hai của App Shell có «Tất cả liên hệ» rồi nhóm «Theo
  loại» (Chủ bán, Chủ cho thuê, Người mua, Người thuê), một kiểu mục, không số; bấm «Người mua» mở lưới đã lọc đúng các dòng
  có loại Người mua và dòng đường dẫn «Liên hệ › Người mua»; mục đang mở sáng lên.
- **AC-2 — Số đủ chỉ tới người được thấy.** (cross-layer) Given liên hệ L do Đầu chủ P tạo, gắn chủ nhà căn X do P giữ ·
  When P, Trưởng nhóm, Đầu chủ Q, Đầu khách mở hồ sơ L, và mỗi người đọc `contacts` dưới vai API · Then câu trả lời của GET
  và trang chỉ có ba số cuối; P và Trưởng nhóm thấy «Hiện số», bấm thì đúng một POST `…/reveal`, số đủ là đường gọi
  `tel:`, `contact_phone_reveals` thêm một dòng không mang số; Q và Đầu khách không có «Hiện số», gọi thẳng `…/reveal` trả
  403; dưới vai API không ai đọc được cột `phones`, `phone_key`; số đủ không vào địa chỉ, `localStorage`,
  `sessionStorage`, nhật ký máy chủ; đóng rồi mở lại hồ sơ thì số che lại. Thêm hai người: R là Đầu chủ giữ căn X
  nhưng không tạo L — R thấy «Hiện số» (cờ `canReveal` của GET), bấm thì đúng một POST `…/reveal` và nhận số; liên hệ M do
  Đầu khách K tạo rồi được ghi làm chủ nhà căn Y do Đầu chủ khác giữ — K theo lời chủ kho ở Hỏi-2 (lối khuyên: K không
  còn «Hiện số», «Sửa» không mở ô số, gọi thẳng `…/reveal` và PATCH có `phones` trả 403), ở cả ba lớp.
- **AC-3 — Thêm liên hệ.** (cross-layer) Given Đầu khách ở màn Liên hệ · When «Thêm liên hệ» → hồ sơ nháp → gõ «[Tên]
  Khách 01», chọn Người mua, gõ «0900 000 031» và một số thứ hai «+84 900 000 032», «Email liên hệ» «khach01@example.com»,
  «Nguồn liên hệ» Được giới thiệu, «Ghi chú liên hệ» một dòng → «Lưu» · Then đúng một POST; một liên hệ mới của sàn với hai
  số chuẩn hoá, email, nguồn, ghi chú như đã gõ, `created_by` và `owner_member` là Đầu khách; để trống email, nguồn, ghi
  chú cũng lưu được; email «khong co a cong» báo lỗi dưới ô email, ghi chú quá 1000 ký tự báo lỗi dưới ô ghi chú; dòng mới hiện trong lưới, hồ sơ của nó mở ở dạng đọc,
  thông báo «Đã thêm [Tên] Khách 01.»; gõ số «090» hay để trống tên thì lỗi dưới đúng ô, không lệnh
  nào gửi, chữ giữ nguyên; số đã thuộc liên hệ đang dùng của sàn thì 409 và dưới ô số «Số này đã là của <tên>.» với đường
  mở liên hệ ấy, không liên hệ nào thêm.
- **AC-4 — Sửa liên hệ.** (cross-layer) Given liên hệ L của P đang gắn chủ nhà căn X · When P đổi tên L trên ô của lưới
  (1440 px), rồi mở hồ sơ → «Sửa» → thêm loại Chủ cho thuê, đổi số đầu → «Lưu»; và Trưởng nhóm sửa L cùng lúc từ một bản
  cũ · Then mỗi lần lưu đúng một PATCH mang `version`; sửa tên mà không đụng ô số thì PATCH không mang `phones` và số trong cột không đổi; `version` tăng 1, `updated_by`, `updated_at` đặt; tên mới hiện ở lưới
  và ở phần «Chủ nhà» của hồ sơ căn X; «Hoàn tác» trả giá trị cũ; lần lưu từ bản cũ trả 409 và màn hiện «<tên người> vừa
  sửa liên hệ này.» với «Giữ bản của tôi», «Dùng bản mới»; số trùng với liên hệ khác trả 409 `number-taken`; ghi chủ nhà
  căn khác với số mới gắn đúng L. Người phụ trách: trong «Sửa» của Trưởng nhóm có ô «Người phụ trách» chọn một thành viên
  của sàn; lưu thì `owner_member` đổi, dòng sang «của» người mới (người mới thấy «Sửa», P thôi thấy); «Sửa» của P không có
  ô ấy, PATCH của P mang `ownerMember` trả 403 và không dòng nào đổi; `created_by` không bao giờ đổi.
- **AC-5 — Gỡ liên hệ.** (cross-layer) Given liên hệ L của P không là chủ nhà căn nào, và liên hệ M của P đang là chủ nhà
  hai căn · When P «…» của L → «Xoá liên hệ» (cuối, chữ đỏ; với M là mục cuối không đỏ vì mở lời báo chặn) → hộp xác nhận chung «Bạn chắc muốn xoá liên hệ?» nêu «[Tên]
  rời danh sách Liên hệ; sàn vẫn ghi ai xoá và lúc nào.» → «Xoá liên hệ»; rồi làm y vậy với M · Then L: đúng một DELETE,
  dòng rời lưới, tiêu điểm sang dòng kế, `removed_at`, `removed_by` đặt, dòng ở lại trong bảng; ghi lại
  số của L ở hồ sơ căn tạo liên hệ mới. M: hộp thay bằng «[Tên] đang là chủ nhà của 2 căn. Gỡ khỏi căn ở hồ sơ căn trước.»
  không có nút xoá, gọi thẳng DELETE trả 409 `still-owner`, M còn nguyên; «Thôi» không gửi gì.
- **AC-6 — Gộp hai liên hệ trùng.** (cross-layer) Given A «[Tên] Chủ 01» (số 0900000041, chủ nhà căn X, Chủ bán) và B
  «[Tên] Chủ 01 cũ» (số 0900000042, chủ nhà căn Y, Người mua) · When Trưởng nhóm «…» của A → «Gộp với…» → chọn B → xem
  trước → «Gộp liên hệ» · Then đúng một POST `…/A/merge`; còn một dòng A với tên của A, số 0900000041 rồi 0900000042, loại
  Chủ bán và Người mua, chủ nhà của X và Y; B mang `merged_into = A`, `removed_at`, `removed_by`; dòng chủ nhà cũ của Y
  mang lúc gỡ, dòng mới trỏ A; ghi chủ nhà căn Z với số 0900000042 gắn A; gộp A với chính nó, với liên hệ đã gỡ hay khác
  sàn bị từ chối, không dòng nào đổi; hộp xem trước nói «Không hoàn tác được».
- **AC-7 — Ai làm được gì, ở cả ba lớp.** (cross-layer) Given năm người: Đầu chủ P, Đầu chủ Q, Đầu khách K, Trưởng nhóm T,
  Quản trị sàn S; liên hệ của P và của K · When mỗi người mở màn, mở «…» của từng dòng, gọi bảy lệnh qua API và ghi
  `contacts` dưới vai API · Then khớp ô Hỏi-6 của 9e: P, Q, K, T thấy lưới và «Thêm liên hệ»; «Sửa», «Xoá liên hệ» chỉ ở
  dòng của mình với P, Q, K, ở mọi dòng với T; «Gộp với…» chỉ T; S thấy «Không đủ quyền», không dòng, không số đếm, sáu
  lệnh trả 403, đọc `contacts` 0 dòng; lệnh ngoài ô trả 403 và không dòng nào đổi; bảng vai × màn × nút sinh lại khớp.
- **AC-8 — Sàn khác không chạm được, công khai không có quyền (SP-1, SP-4).** (cross-layer) Given sàn A và sàn B · When người
  của B đọc, thêm, sửa `contacts`, `contact_phone_reveals` của A dưới vai API, gọi bảy lệnh với mã liên hệ của A, gọi
  `app.contact_phones` với mã của A; và quét trang khách · Then 0 dòng đọc được, không dòng nào đổi, API trả 404, hàm trả
  rỗng; bộ cách ly có ca mới đạt, bản phá thử bỏ điều kiện sàn ở luật đọc `contact_phone_reveals` làm ca đỏ nêu tên bảng;
  `anon`, `authenticated`, `service_role` không có quyền nào trên bảng và hàm mới; không tệp nào ở `src/app/s/**`,
  `src/modules/sharing/**` nhập mô-đun liên hệ.
- **AC-9 — Màn đúng khuôn Lưới ở bốn khổ.** Given `/contacts` ở 360, 414, 1024, 1440, sáng và tối · When màn ở các trạng
  thái của bảng trạng thái (đang tải, trống, lỗi, không khớp lọc, không đủ quyền, một phần hỏng, chữ dài, hồ sơ nháp, đang
  sửa, xung đột, mất mạng, hộp gộp, hộp xoá) · Then mỗi trạng thái hiện đúng câu của bảng; «Thêm liên hệ» ở đầu màn cạnh
  tiêu đề; «…» ghim cột cuối; hồ sơ là ngăn từ 768 px, toàn màn dưới 768 px; nút 44 px dưới 768 px; axe không vi phạm ở
  sáng và tối; bước chấm khuôn không in dòng lệch cho `src/app/(app)/contacts/**`; tệp chứng minh màn đạt mặt so với màn
  mẫu Bảng hàng; mọi chữ lấy từ bảng nhãn.
- **AC-11 — Tra một người bằng số đủ.** (cross-layer) Given liên hệ L của Đầu chủ P với số «0900 000 031», và Đầu khách
  K không được thấy số của L · When K gõ «0900 000 031» (hay «0900000031», «+84 900 000 031») vào ô lọc dưới «Số liên hệ»
  · Then đúng một POST `/api/v1/contacts/lookup` mang số trong thân, trả mã của L, không mang số nào; lưới còn đúng dòng
  L, ô Số của dòng ấy hiện đúng chữ K vừa gõ, không dòng nào khác hiện số đủ; số không có ở liên hệ đang dùng nào thì
  lưới «Không có liên hệ nào khớp lọc.»; gõ ba số cuối «031» vẫn lọc theo ba số cuối như cũ, không gửi lệnh tra; số đủ
  không vào địa chỉ, nhật ký máy chủ; tra không ghi dấu mở số; người không có `viewContacts` gọi thẳng trả 403; quá 30 lần
  tra một phút của một người trả 429.
- **AC-10 — Mô hình, bảng quyền và sổ màn khai đủ.** Given `ontology/`, `design/` · When `make ontology`, `make gen`, các
  bài bảng quyền và bài sổ màn chạy · Then năm thao tác liên hệ là `live` với cửa api và db, ô giữ nguyên; `Contact` có
  `phoneTail`, `version`, `removedAt`, `removedBy`, `mergedInto`, `email`, `leadSource` (sáu giá trị), `notes`, và
  `ownerMemberKey` dùng làm người phụ trách, cùng luật một số một liên hệ đang dùng; `ContactPhoneReveal`
  có trong mô hình; ô cơ sở dữ liệu của bảng quyền khớp từng dòng; màn `contacts` là `built`; năm dòng Liên hệ × việc của
  `design/structure.yaml` mang lời chủ kho ở Hỏi-3; `eraseContactPersonalData` vẫn `planned`.

## Coverage

Quét bằng morphological-scan (preset entity-feature, rồi test-matrix cho quyền).

- Trục vòng đời của liên hệ: xem | thêm | sửa | gỡ | gộp | xoá dữ liệu cá nhân [thước CE: `vong_doi` của
  `ontology/entities/Contact.yaml`] → AC-1 | AC-3 | AC-4 | AC-5 | AC-6 | Never (18b).
- Trục số: hiện ba số cuối | hiện số đủ | ghi mới | ghi trùng | sai khuôn | sau gộp → AC-1 | AC-2 | AC-3 | AC-3, AC-4 |
  AC-3 | AC-6.
- Trục vai × việc: 5 người (P, Q, K, T, S) × 7 lệnh × 3 lớp (màn, API, dữ liệu) → AC-7, AC-11.
- Trục của mình / người khác: dòng mình phụ trách | dòng người khác phụ trách | dòng mình thêm mà người khác phụ trách →
  AC-7, AC-4.
- Trục trường của liên hệ (RESO Contacts, Follow Up Boss): tên | loại | số | email | nguồn liên hệ | ghi chú | người phụ trách
  → AC-3, AC-4 (mỗi trường); trạng thái, địa chỉ, ngày sinh, người giới thiệu → Out of scope.
- Trục tìm một người: theo tên | theo ba số cuối | theo số đủ | theo loại (cột thứ hai) → AC-1 | AC-1 | AC-11 | AC-1.
- Trục lớp: màn | API | cơ sở dữ liệu | mô hình → AC-1–AC-6, AC-9 | AC-1–AC-8 | AC-2–AC-8 | AC-10.
- Trục liên hệ đang dùng ở chỗ khác: là chủ nhà của căn | không → AC-4 (tên hiện ở hồ sơ căn), AC-5 (chặn gỡ), AC-6 (chủ
  nhà chuyển) | AC-5.
- Trục đồng thời: hai người sửa | hai người thêm cùng số → AC-4 | AC-3 (ràng buộc duy nhất).
- Trục đường ra của số: trang | địa chỉ | bộ nhớ máy | nhật ký | trang khách | vai công khai → AC-2 | AC-2 | AC-2 | AC-2 |
  AC-8 | AC-8.
- Trục khổ × trạng thái: 4 khổ × 13 trạng thái × sáng/tối → AC-9.
- Trục sàn: cùng sàn | sàn khác → AC-7 | AC-8.

## Đường đo

Ngưỡng của ô cơ hội là câu `bat_khi`: «mở được cho vai có quyền xem, vai khác thấy Không đủ quyền» → AC-7; «Lưới chung,
lọc ở ô dưới tiêu đề cột» → AC-1, AC-9; «xem, thêm, sửa, gỡ, gộp» → AC-1, AC-3, AC-4, AC-5, AC-6; «nút đi qua bộ nút theo
quyền, đúng ô bảng quyền» → AC-7, AC-10; «gỡ thì rời danh sách, còn ghi ai gỡ và lúc nào» → AC-5; «xoá dữ liệu cá nhân để
18b» → Out of scope; «đủ bốn khổ» → AC-9.

## Vai × Màn

Chép ô Hỏi-6 của hàng 9e (chủ kho duyệt 12/11); không đổi tiêu chí nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| contacts | được — xem, thêm cả sàn; sửa, xoá liên hệ mình phụ trách; «Hiện số» liên hệ mình phụ trách hay chủ nhà căn mình giữ (AC-1–AC-5, AC-7) | được — xem, thêm cả sàn; sửa, xoá liên hệ mình phụ trách; «Hiện số» liên hệ mình phụ trách (AC-1–AC-5, AC-7) | được — xem, thêm, sửa, xoá, gộp mọi liên hệ; «Hiện số» mọi liên hệ (AC-1–AC-7) | chặn — «Không đủ quyền» (AC-7) |

## Out of scope

- Xoá tên và số theo yêu cầu (hàng 18b); lưu khách từ màn Đã gửi (hàng 18); số liên hệ từ tệp (hàng 11b).
- Luật «một chủ một đầu chủ», Cơ hội, Lead, Dòng thời gian của Quỹ hàng (cắt ở MVP).
- Màn đọc nhật ký mở số (hàng 19a, đọc cả `owner_phone_reveals` và `contact_phone_reveals`); tách lại một lần gộp; lấy lại
  liên hệ đã gỡ nhầm (đề nghị 18b nhận).
- Đổi người phụ trách hàng loạt khi bàn giao (hàng 18a); 13a chỉ có cột và đổi từng liên hệ trong «Sửa» của Trưởng nhóm.
  Luật «một chủ một đầu chủ» vẫn cắt: người phụ trách quyết ai sửa, gỡ, thấy số theo «của mình», không chặn ai ghi người
  ấy làm chủ nhà.
- Trường riêng cho liên hệ (hàng mới xin ở giám sát, sau IA-1); trạng thái liên hệ, địa chỉ, ngày sinh, người giới thiệu;
  sửa nhiều liên hệ một lần; góc nhìn đã lưu của Liên hệ; tìm liên hệ ở ô ⌘K; xuất danh bạ (không làm: số đủ rời sàn).
- Danh sách thẻ điện thoại của màn Liên hệ (màn chưa khai thẻ giữ bảng ở mọi khổ).
- Mục «Liên hệ» ở thanh bên và cột thứ hai của nó: chỗ do chủ kho chọn ở Hỏi-3, nội dung cột thứ hai theo lối A đã duyệt
  (07/12); dòng trong `src/app/(app)/nav.ts` và chữ của cột thứ hai đi qua yêu cầu `cham-tep` của đợt (G-0712-5); màn
  nhận `?loai=` từ hôm nay. Tới khi dòng ấy vào, màn mở bằng địa chỉ.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Hàng có migration mới (`028`) và đổi mô hình dữ liệu — chủ kho soi ở PR: năm thao tác liên hệ thành `live`, năm thuộc
  tính mới của `Contact`, thực thể mới `ContactPhoneReveal`, luật «một số một liên hệ» chỉ trên liên hệ đang dùng, hàm đặc
  quyền thứ 13 `app.contact_phones`.
- Tệp ngoài vùng `src/modules/contacts/**`, `src/app/(app)/contacts/**` (G-0712-5): `db/migrations/028_*`, bộ cách ly
  (`db/tests/cach-ly.sql` qua yêu cầu `cham-tep` nếu ca mới phải nằm ở đó), `tests/db/**`, `src/app/api/v1/contacts/**`,
  `ontology/actions.yaml` (năm dòng), `ontology/entities/Contact.yaml`, `ontology/entities/ContactPhoneReveal.yaml`,
  `design/screens.yaml` (dòng `contacts`), `design/structure.yaml`, tệp trục luật 25, các bài bảng quyền đang ghim số thao
  tác và hàm đặc quyền, `src/generated/**` (sinh lại).
- Hàng 13 đổi theo: lệnh «Hiện số» và danh sách chủ nhà đọc số qua `app.contact_phones` và `phone_tail`; bộ bài của hàng 13
  phải còn xanh.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-08:
  - Ngoài-1: Gộp hai liên hệ mỗi bên đã có năm số có thể cho ra một liên hệ mười số. Sau đó người dùng không lưu được chỉnh sửa nào cho liên hệ ấy cho tới khi tự xoá bớt số.
  - Ngoài-3: Hai liên hệ có ghi chú cộng lại quá 1000 ký tự không gộp được và màn chỉ báo lỗi chung chung, không nói lý do.
  - Ngoài-6: Hai liên hệ trùng có ghi chú dài cộng lại quá giới hạn sẽ không bao giờ gộp được từ màn hình, và không có lời giải thích.
  - Ngoài-7: Trong ca hiếm như giao liên hệ cho người đã rời sàn, bấm Lưu không có phản ứng và không báo lý do, người dùng không biết vì sao không lưu được.
  - Ngoài-8: Một bài kiểm thử dùng câu trả lời viết tay nên có thể không bắt được lỗi nếu máy chủ đổi dạng câu trả lời xung đột. Người dùng chưa thấy tác động nào ngay.
  - Ngoài-9: Bài kiểm thử cho liên hệ còn là chủ nhà của căn chưa kiểm câu báo chặn, nên nếu câu ấy mất đi thì bài vẫn xanh.
  - Ngoài-10: Bài kiểm thử hồ sơ của người khác không kiểm có nút Sửa hay không, nên nếu nút này hiện nhầm thì bài vẫn xanh.
  - Ngoài-11: Bài kiểm thử trạng thái không đủ quyền chỉ xem một tên vắng mặt, nên một màn trắng cũng qua được.
  - Ngoài-12: Bài kiểm thử lọc theo số đủ chỉ xác nhận một dòng khác biến mất, nên lọc sót dòng khác vẫn có thể lọt.
