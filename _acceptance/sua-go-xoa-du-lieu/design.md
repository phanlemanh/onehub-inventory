# Thiết kế — sua-go-xoa-du-lieu (hàng 18b)

Câu giao: «Đầu chủ sửa được liên hệ và gỡ căn tạo nhầm, còn yêu cầu xoá dữ liệu cá nhân của một người được xử lý xong mà
lịch sử vẫn đúng». Mốc Ra mắt 21/12. Căn cứ: quyết định 0016 (xoá tách theo nghĩa; bản sửa hàng 9e chốt ô quyền và chữ
nút), Nghị định 356/2025 Điều 5 (thời hạn sửa và xoá theo yêu cầu — mốc ngày còn «Needs confirmation» ở 0016, chưa đối
chiếu văn bản gốc).

## Hôm nay đã có gì, còn thiếu gì

| Việc | Đã có | Còn thiếu (hàng này) |
| --- | --- | --- |
| Sửa liên hệ | `updateContact` sống từ hàng 13a: «Sửa» trên màn Liên hệ, PATCH có `version` | Ô `sua` của `ListingOwner` trỏ 18b: «The owner's details are edited through the contact.» Ở hồ sơ căn, phần Chủ nhà chỉ có «Gỡ khỏi căn» — Đầu chủ đang làm với căn không sửa được tên, số của chủ nhà tại chỗ |
| Gỡ căn tạo nhầm | Thao tác `removeListing` còn `planned`; nhãn «Xoá căn» đã có; bản giả ở `proto/permitted-actions` | Mọi thứ: cột, luật, lệnh, nút, bên đọc ẩn căn đã xoá |
| Xoá dữ liệu cá nhân theo yêu cầu | Thao tác `eraseContactPersonalData` còn `planned`, ô chỉ Trưởng nhóm; nhãn «Xoá tên và số»; bản giả ở `proto/permitted-actions`; màn `contacts` đã khai nút | Mọi thứ: cách xoá, dấu vết, khoá sau xoá |

## Dữ liệu cá nhân của một liên hệ nằm ở đâu (đọc từ các migration, 14/12)

- Bản chép trực tiếp, chỉ ở `contacts`: `full_name`, `phones`, `phone_key` (và `phone_tail` sinh từ nó), `email`, `notes`.
  `full_name`, `phones`, `phone_key` đều `not null` có khuôn — xoá cần migration nới ràng buộc cho dòng đã xoá.
- Dòng liên hệ đã gộp vào liên hệ khác (`merged_into`) hay đã gỡ vẫn giữ nguyên tên, số, email, ghi chú; `app.contact_for_phone`
  còn tìm theo số của dòng đã gộp (028).
- Chỉ trỏ mã, không chép: `listing_owners`, `owner_phone_reveals`, `contact_phone_reveals`, `admin_events`, `listing_events`
  (sổ lịch sử chỉ ghi giá trị có cấu trúc; chữ tự do ghi `{changed:true}`).
- Chữ tự do có thể tình cờ chứa tên, số của người ấy, không nối mã liên hệ: `owner_calls.note` (≤500 ký tự, 034 cố ý để
  không khoá chỉ-thêm «để yêu cầu xoá dữ liệu cá nhân còn đường làm»), `import_runs.kept` (chữ thô của ô bị giữ lại khi nhập),
  `listings.custom_fields`, `legal_status`, `financing`, `share_link.recipient_name`.

## Cách làm đã chọn

### Xoá tên và số theo yêu cầu

- **Làm rỗng tại chỗ, giữ mã.** Dòng `contacts` ở lại, mã ở lại; tên, mọi số, email, ghi chú thành rỗng; thêm `erased_at`,
  `erased_by`, `erase_requested_on` (ngày nhận yêu cầu). Mọi dòng trỏ mã (chủ nhà của căn, dấu mở số, cuộc gọi, lịch sử)
  không đổi — nên lịch sử căn vẫn đủ việc, đúng người làm, đúng lúc, chỉ không còn tên và số của người đã yêu cầu.
  Căn cứ: 0016 «Xoá dữ liệu cá nhân theo yêu cầu (xoá tên và số, giữ lịch sử)». Lối xoá hẳn dòng chết vì phá «lịch sử vẫn
  đúng» và khoá ngoài của `listing_owners`.
- **Nơi hiện liên hệ đã xoá** đọc nhãn «Đã xoá theo yêu cầu» từ `ontology/labels.yaml`, không ghi chữ ấy vào cơ sở dữ liệu.
  Chỉ hai tệp đọc `full_name` (`contacts-http.ts`, `owners-http.ts`) — đổi ở hai chỗ ấy.
- **Cả chuỗi gộp**: mọi dòng có `merged_into` trỏ về liên hệ ấy cũng làm rỗng trong cùng giao dịch.
- **Khoá sau xoá**: liên hệ đã xoá không sửa, không «Hiện số», không gộp, không xoá lần hai (trigger `contact_change_guard`
  nhận thêm nhánh xoá; mọi nhánh khác từ chối khi `erased_at` có).
- **Số được trả lại**: số của người đã xoá đăng ký lại được cho liên hệ mới (chỉ mục duy nhất hiện chỉ tính dòng đang dùng).
- **Quyền**: chỉ Trưởng nhóm, cả sàn — đúng ô Hỏi-6 của hàng 9e. Ba lớp: nút qua bộ nút theo quyền, API 403, trigger.
- **Đi qua một lệnh**: `POST /api/v1/contacts/[id]/erase` mang `version` và `requestedOn`.

### Xoá căn (gỡ căn tạo nhầm)

- **Đặt dấu, không xoá dòng**: `listings.removed_at`, `removed_by`, như `contacts` và `listing_photos`. Căn cứ: 0016 bản sửa
  9e «Xoá là gỡ dòng khỏi danh sách và giữ dấu vết ai xoá, lúc nào — không xoá dòng khỏi cơ sở dữ liệu».
- **Ẩn ở một chỗ**: luật đọc của `listings` cho vai API thêm `removed_at is null`, nên mọi bên đọc (Bảng hàng, Hôm nay, tìm
  căn, chọn gửi, hồ sơ, ảnh, lịch sử, chủ nhà của căn) thôi thấy căn đã xoá mà không sửa từng tệp đọc. Lối thêm điều kiện ở
  12 bên đọc (bảng của tác tử đọc lược đồ) cũng được, nhưng chạm rộng vào `src/modules/listings/**` — vùng của 18a và 14b.
  Hai hàm đặc quyền đọc `listings` (`app.listing_kept_by_me`, `app.contact_phones`) thêm cùng điều kiện trong migration.
- **Trả chỗ của căn**: xoá đặt `listing_units.open = false` (chỉ mục «một lần chào đang mở mỗi căn»), để căn trong danh
  mục nhận được lần chào mới.
- **Quyền**: Đầu chủ với căn mình giữ, Trưởng nhóm cả sàn (ô nháp đã có; hàng này bật thành `live`).
- **Nút**: «Xoá căn» trong «…» ở đầu hồ sơ căn (khe `record-more`, theo `design/patterns/ho-so-can.md`), mục cuối, chữ đỏ,
  hỏi trước bằng hộp xoá chung của bộ nút.
- **Đi qua một lệnh**: `DELETE /api/v1/listings/[id]` mang `version`.

### Sửa chủ nhà từ hồ sơ căn

- Phần Chủ nhà của hồ sơ căn: «…» của từng chủ nhà thêm «Sửa» (trước «Gỡ khỏi căn»), mở hộp sửa tên và số của liên hệ
  ấy, lưu bằng đúng `PATCH /api/v1/contacts/[id]` của hàng 13a. Không lệnh mới, không ô quyền mới (ô theo câu Hỏi-6).

## Câu hỏi chỉ người có (lên thẻ Cổng Phạm vi)

Xem sổ `decisions.jsonl`, các dòng `chi-nguoi`. Tóm tắt: Hỏi-1 xoá những trường nào; Hỏi-2 chữ tự do ở chỗ khác; Hỏi-3
dấu vết và thời hạn; Hỏi-4 liên hệ đang là chủ nhà; Hỏi-5 căn nào được xoá; Hỏi-6 ai sửa chủ nhà từ hồ sơ căn; Hỏi-7 lấy
lại thứ đã xoá nhầm; Hỏi-8 xoá thế nào để lịch sử vẫn đúng (làm rỗng tại chỗ, cả chuỗi gộp, khoá sau xoá); Hỏi-9 giấu căn
đã xoá ở đâu; Hỏi-10 liên hệ đã gỡ xoá bằng lối nào; Hỏi-11 chặn nhập lại số đã xoá và xuất dữ liệu cho chính người ấy.
Mọi lựa chọn về cách xoá dữ liệu cá nhân là của chủ kho; thiết kế viết theo lối khuyên để chủ kho thấy trọn hình.

## Vùng tệp đề xuất (hẹp nhất, để chạy song song 18a)

- `db/migrations/0NN_sua_go_xoa_du_lieu.sql` (một tệp; số đặt lúc gộp, sau 037 của 14b và tệp của 18a), `db/tests/cach-ly.sql`
  (các dòng luật của `contacts`, `listings`), `tests/db/sua-go-xoa-du-lieu.db.test.ts` (mới).
- `src/modules/contacts/erase.ts` (mới), `contacts-http.ts`, `owners-http.ts`, `contact-rows.ts`, `ui/contacts-grid.tsx`
  (`actionsOf`), `ui/erase-dialog.tsx` (mới), `ui/contacts-copy.ts`, `ui/contacts-door.ts`, `ui/owner-part.tsx`,
  `ui/owner-copy.ts`; `src/app/api/v1/contacts/[id]/erase/route.ts` (mới).
- `src/modules/listings/remove.ts` (mới), `src/modules/listings/ui/record-parts/more.tsx`; `src/app/api/v1/listings/[id]/route.ts`
  (thêm DELETE). Không chạm `listings-http.ts` (14b sửa tệp này) — lệnh xoá đứng ở tệp mới.
- `ontology/actions.yaml` (hai dòng), `ontology/entities/{Contact,Listing,ListingOwner}.yaml`, `ontology/labels.yaml`,
  `design/screens/{contacts,inventory}.yaml` (trạng thái), `design/patterns/ho-so-can.md` (một dòng khe), `src/generated/**`
  (sinh lại), `tests/db/bang-quyen.db.test.ts` (số ô — tệp chung với 18a, gộp theo thứ tự).
- Không chạm: `src/modules/identity/**` (18a), `src/modules/sharing/**`, `listings-http.ts`, `inventory-read.ts`,
  `today-read.ts`, `unit-search*.ts`.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ, xoá tên và số: Trưởng nhóm ở Liên hệ → «…» của dòng → «Xoá tên và số» → hộp nêu điều sẽ mất, không hoàn tác
  được, ô «Ngày nhận yêu cầu» (mặc định hôm nay) → «Xoá tên và số» → dòng rời lưới, thông báo «Đã xoá tên và số theo yêu
  cầu.» (điểm ra: lưới Liên hệ).
- Suôn sẻ, xoá căn: Đầu chủ ở hồ sơ căn mình giữ → «…» đầu hồ sơ → «Xoá căn» → hộp «Bạn chắc muốn xoá căn?» → «Xoá căn» →
  hồ sơ đóng, dòng rời Bảng hàng, thông báo «Đã xoá căn <mã căn>.» (điểm ra: Bảng hàng).
- Suôn sẻ, sửa chủ nhà: hồ sơ căn → phần Chủ nhà → «…» của chủ nhà → «Sửa» → đổi tên hay số → «Lưu» → tên mới ở phần Chủ
  nhà.
- Biên: liên hệ đã xoá hiện ở phần Chủ nhà là «Đã xoá theo yêu cầu», không số, không «…»; căn Đã bán, Đã cho thuê không có
  «Xoá căn» (theo Hỏi-5); vai không có ô thì không có mục.
- Lỗi & quay lại: ngày nhận yêu cầu sau hôm nay → lỗi dưới ô, không gửi; bản cũ (409) → «<tên người> vừa sửa …», hộp giữ
  nguyên; mất mạng → một dòng trên hai nút, bấm lại được; «Thôi» không gửi gì.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Contact (contacts) | Trưởng nhóm xoá tên và số của một người theo yêu cầu | thanh bên Liên hệ / lưới Liên hệ |
| Inventory (inventory) | Đầu chủ xoá căn tạo nhầm và sửa tên, số chủ nhà ngay trong hồ sơ căn | dòng Bảng hàng / Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-contacts-loading | contacts | khung xương lưới như hôm nay | chờ |
| ST-contacts-empty | contacts | câu rỗng của màn Liên hệ (không đổi) | «Thêm liên hệ» |
| ST-contacts-error | contacts | một dòng lỗi của vùng (không đổi) | tải lại |
| ST-contacts-no-results | contacts | câu không khớp bộ lọc (không đổi) | xoá bộ lọc |
| ST-contacts-forbidden | contacts | «Không đủ quyền» (không đổi) | rời màn |
| ST-contacts-conflict | contacts | hộp xoá tên và số gặp bản mới: «<tên người> vừa sửa liên hệ này.» | đóng hộp, mở lại |
| ST-contacts-offline | contacts | hộp xoá giữ nguyên, một dòng «Chưa gửi được — kiểm tra mạng rồi bấm lại.» | bấm lại |
| ST-contacts-erase-confirm | contacts | hộp «Xoá tên và số theo yêu cầu?»: tên, số đuôi, «không hoàn tác được», câu nhắc kiểm ghi chú cuộc gọi (Hỏi-2), ô «Ngày nhận yêu cầu» | «Xoá tên và số» hay «Thôi» |
| ST-contacts-erase-date-error | contacts | lỗi dưới ô ngày: «Ngày nhận yêu cầu không được sau hôm nay.» | sửa ngày |
| ST-inventory-loading | inventory | như hôm nay | chờ |
| ST-inventory-empty | inventory | như hôm nay; xoá căn cuối cùng ra trạng thái này | «Thêm căn» |
| ST-inventory-error | inventory | như hôm nay | tải lại |
| ST-inventory-no-results | inventory | như hôm nay | xoá bộ lọc |
| ST-inventory-ho-so-khong-quyen | inventory | «…» không có «Xoá căn» với người không giữ căn | — |
| ST-inventory-ho-so-khoa | inventory | căn Đã bán, Đã cho thuê: không có «Xoá căn» (theo Hỏi-5) | — |
| ST-inventory-xoa-can-confirm | inventory | hộp «Bạn chắc muốn xoá căn?» «<mã căn> rời Bảng hàng; sàn vẫn ghi ai xoá và lúc nào.» | «Xoá căn» hay «Thôi» |
| ST-inventory-chu-nha-da-xoa | inventory | phần Chủ nhà: «Đã xoá theo yêu cầu», không số, không «…» | «Ghi số chủ nhà» cho người mới |
| ST-inventory-sua-chu-nha | inventory | hộp sửa tên và số của chủ nhà | «Lưu» hay «Thôi» |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Hộp xoá: tiêu điểm vào «Thôi» khi mở (việc không hoàn tác được); Esc là «Thôi»; Enter không tự bấm «Xoá…».
- «Ngày nhận yêu cầu»: ô ngày, mặc định hôm nay theo giờ Việt Nam, không nhận ngày sau hôm nay.
- Bốn khổ 360, 414, 1024, 1440; sáng và tối; hộp xoá trên điện thoại là ngăn dưới đáy của bộ nút (khuôn sẵn có).

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `RowActions` + hộp xoá của `row-actions.tsx` | dùng | luật xoá luôn hỏi trước, đã có |
| Hộp xoá tên và số | ghép | hộp xoá chung + một ô ngày của bộ ô form có sẵn |
| Hộp sửa chủ nhà | ghép | ô tên, ô số của biểu mẫu liên hệ hàng 13a |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: luồng hiển nhiên — hai màn đã dựng theo khuôn này (Liên hệ: lưới + hồ sơ; Bảng hàng: lưới + ngăn hồ sơ); hàng này
chỉ thêm mục vào «…» có sẵn và hai hộp, không đổi bố cục.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ (xoá căn, sửa chủ nhà); Trưởng nhóm (xoá tên và số) |
| Việc chính | Sửa sai và xử lý yêu cầu xoá dữ liệu cá nhân mà lịch sử vẫn đúng |
| Tần suất | hiếm |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
