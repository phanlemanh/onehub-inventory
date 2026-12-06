# Thiết kế — hàng 13 `so-chu-nha`: số chủ nhà trên hồ sơ căn

Câu giao: «Đầu chủ ghi và mở số chủ nhà trên hồ sơ căn, và gỡ được chủ nhà ghi nhầm khỏi căn». Hạng T3. Khe: phần 9
«Chủ nhà» của khuôn hồ sơ căn (`design/patterns/ho-so-can.md`, dòng khe «Đầu phần 9»).

## 1. Điều phải giữ (từ `bat_khi` của hàng)

- Số chủ nhà ghi vào **liên hệ**, không ghi vào căn hay lần chào: bảng `listings` không thêm cột nào.
- Một người có nhiều căn là **một liên hệ**: cùng một số trong một sàn luôn trỏ về một liên hệ (một số chỉ thuộc một người
  trong sàn — trang tri thức Liên hệ).
- Vòng đời chủ nhà của căn, ghi đích danh vế nào ở hàng nào:
  - ghi chủ nhà (tạo liên hệ hoặc gắn liên hệ có sẵn, rồi gắn vào lần chào) — **hàng này**;
  - xem tên, mở số — **hàng này**;
  - gỡ chủ nhà ghi nhầm khỏi căn (bỏ gắn, liên hệ vẫn còn) — **hàng này**;
  - sửa tên và số — sửa liên hệ, **hàng 13a**; xoá dữ liệu cá nhân — **hàng 18b**; đưa số từ tệp — **hàng 11b**.

## 2. Dữ liệu

Một migration mới (số kế tiếp còn trống trên `main` lúc viết; các nhánh đang mở đã giữ 022–025, nên lấy **026**), theo
`/new-migration`:

| Bảng | Cột chính | Quy tắc dòng |
|---|---|---|
| `contacts` | `id`, `company_id`, `full_name`, `contact_types`, `phones` (chữ số đã chuẩn hoá, nối bằng «, »), `phone_key` (số đầu, duy nhất theo sàn), `created_by`, `created_at` | đọc: liên hệ đang gắn vào một lần chào mà người xem được xem số; thêm: người có quyền ghi chủ nhà |
| `listing_owners` | `id`, `company_id`, `contact_id`, `listing_id`, `contact_type` (`Seller` \| `Landlord`), `created_by`, `created_at`, `removed_at`, `removed_by` | đọc và gỡ: theo ô `viewOwnerPhone` / `removeListingOwner`; thêm: theo `addListingOwner`; một liên hệ gắn một lần vào một lần chào (khi chưa gỡ) |
| `owner_phone_reveals` | `id`, `company_id`, `listing_id`, `contact_id`, `user_id`, `revealed_at` | thêm: chính người mở số; đọc: không ai qua vai API ở hàng này (màn đọc nhật ký ngoài phạm vi; quyền tối thiểu). **Không cột nào giữ số.** |

- Cả ba bảng có `company_id`, ép RLS, cấp quyền chỉ cho vai API (SP-1). Ba ca mới trong bộ cách ly.
- «Của mình» = `listings.list_agent_user_id` = người đang xem. Luật dòng gọi một hàm đọc của bảng lần chào,
  `app.listing_kept_by_me(listing_id)`, không viết lại phép so ở bảng của mô-đun khác.
- Tìm liên hệ theo số (để một người một liên hệ khi số đã có ở căn người khác giữ, mà người ghi không đọc được liên hệ
  ấy): hàm đặc quyền hẹp `app.contact_for_phone(phone)` — chỉ trả **mã** liên hệ, chỉ cho người có quyền ghi chủ nhà.
  Đây là hàm đặc quyền thứ 12 của kho, cần lời chủ kho (Hỏi-3).
- Chuẩn hoá số: bỏ khoảng trắng, chấm, gạch; `+84`/`84` đầu thành `0`; phải đúng 10 chữ số bắt đầu bằng `0`. Hiện:
  `0900 000 012`. Một luật, ở `contacts` (an toàn trong trình duyệt), dùng chung cho ô nhập và máy chủ.

## 3. Cửa ghi và đọc (chỉ `/api/v1`)

| Lệnh | Thao tác | Trả |
|---|---|---|
| `GET /api/v1/listings/{id}/owners` | `viewOwnerPhone` | chủ nhà còn gắn: tên, vai, **ba số cuối**; `mine` (căn mình giữ); không bao giờ trả số đủ |
| `POST /api/v1/listings/{id}/owners` | `addListingOwner` | `{fullName, phone, contactType}` → gắn liên hệ có sẵn theo số, hoặc tạo mới; `linkedExisting` + tên đã lưu |
| `POST /api/v1/listings/{id}/owners/{ownerId}/reveal` | `viewOwnerPhone` | số đủ của liên hệ; **cùng giao dịch** ghi một dòng `owner_phone_reveals` |
| `DELETE /api/v1/listings/{id}/owners/{ownerId}` | `removeListingOwner` | đặt `removed_at`, `removed_by`; liên hệ giữ nguyên |

- Cả bốn qua `actionDoor` rồi `withCompany`; quyền thật nằm ở luật dòng của cơ sở dữ liệu (ô `app.permissions` thêm bởi
  migration), cửa TypeScript chỉ là lớp trước.
- Nhật ký máy chủ ghi việc (ai, căn nào, lúc nào, kết quả), không ghi tên hay số.
- Mô-đun `contacts` có thêm `server.ts` (phụ thuộc `identity` để có `withCompany`) và `ui` (cửa trình duyệt
  `OwnerDoor`, như cửa ảnh của hàng 15). Khe «Chủ nhà» nằm trong `listings/ui`, nên `listings` khai phụ thuộc `contacts`
  — đổi `architecture/modules.yaml` và một trang quyết định. Không vòng: `contacts` không phụ thuộc `listings`.
- Trang dữ liệu mẫu (không cơ sở dữ liệu, ngoài bản thật) cho mượn một cửa mẫu dựng từ `buildSampleContacts`, để bản bấm
  được và bài trình duyệt không cơ sở dữ liệu thấy phần này; bản thật luôn đi `/api/v1`.

## 4. Mô hình nghiệp vụ (đổi `ontology/`, chủ kho soi)

- `ontology/actions.yaml`: thêm `addListingOwner`, `removeListingOwner`; `viewOwnerPhone` chuyển `live` với cửa api và db.
  Ô vai theo Hỏi-1.
- `ListingOwner`: thêm `createdBy`, `removedAt`, `removedBy`; luật «một liên hệ một lần trên một lần chào»; vòng đời `them`,
  `xem`, `go` trỏ thao tác. `Contact`: luật «một số một liên hệ trong sàn».
- Thực thể mới `OwnerPhoneReveal` (dấu mở số). Nhãn mới: việc «Ghi chủ nhà», «Hiện số», «Gỡ khỏi căn»; trường «Tên chủ nhà», «Số chủ nhà»; tên phần «Chủ nhà của
  căn» (chữ «Chủ nhà» trơn là tên khác của Chủ bán và Chủ thuê trong bảng nhãn, nên không làm tên chính được); thực thể
  «Dấu mở số».

## 5. Màn — phần 9 «Chủ nhà»

- Phần chỉ hiện với người được xem số của căn ấy (Hỏi-1). Người khác: phần không để lại dấu.
- Đầu phần: một nút viền «Ghi chủ nhà» (khi được ghi). Ghi, mở số, gỡ theo lần chào đang xem, mới hay cũ: chủ nhà ghi nhầm
  ở lần chào cũ vẫn gỡ được.
- Mỗi chủ nhà một dòng: tên · vai (Chủ bán / Chủ cho thuê) · số che `•••• ••• 012`; cuối dòng «…» «Việc với <tên>» gồm
  «Hiện số» rồi «Gỡ khỏi căn» (chữ đỏ, cuối) — luật «…» vì chỗ ấy có một việc xoá (Hỏi-1, lối R1).
- «Hiện số»: số đủ thay chỗ số che, là đường gọi (`tel:`); giữ tới khi đóng hồ sơ hay đổi lần chào; không lưu trên máy,
  không vào địa chỉ.
- «Ghi chủ nhà»: ba ô tại chỗ trong phần 9 (Tên chủ nhà, Số chủ nhà, Vai — mặc định Chủ bán); đầu phần đổi thành «Thôi» và
  «Lưu» (nút viền) — Hỏi-2, lối A. Lưu xong: thông báo «Đã ghi chủ nhà <tên>.» có «Hoàn tác». Số đã có ở liên hệ của sàn:
  dòng mới mang tên đã lưu, kèm một dòng «Số này đã có trong liên hệ của sàn, căn gắn với <tên>.»
- «Gỡ khỏi căn»: hộp xác nhận chung của kho «Bạn chắc muốn gỡ khỏi căn?» — «Căn này thôi ghi <tên> là chủ nhà; liên hệ của người này vẫn còn.»; nút
  «Gỡ khỏi căn» và «Thôi».

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Bảng hàng → mở một căn mình giữ → phần «Chủ nhà» → «Ghi chủ nhà» → gõ tên, số, chọn vai → «Lưu» → dòng chủ nhà
  với số che (điểm ra: dòng mới trong phần). Gọi: «…» của dòng → «Hiện số» → bấm số để gọi.
- Biên: căn chưa có chủ nhà («Chưa ghi chủ nhà»); căn người khác giữ (Đầu chủ không thấy phần); số đã có ở liên hệ khác của
  sàn (gắn liên hệ ấy); cùng người đã là chủ nhà của lần chào này (từ chối); lần chào cũ (xem, không ghi, không gỡ).
- Lỗi & quay lại: số sai → lỗi dưới ô số, chữ đã gõ giữ nguyên; máy chủ lỗi hay mất mạng → một dòng lỗi trong phần, chữ giữ
  nguyên, bấm «Lưu» lại; «Thôi» bỏ ba ô; gỡ nhầm → ghi lại.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ xem và giữ tươi hàng mình giữ; phần «Chủ nhà» của hồ sơ căn để ghi, gọi và gỡ chủ nhà | Bảng hàng / ngăn hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | không đổi (hàng này không đổi Bảng hàng) | chờ |
| ST-inventory-empty | inventory | không đổi | không đổi |
| ST-inventory-error | inventory | không đổi | không đổi |
| ST-inventory-no-results | inventory | không đổi | không đổi |
| ST-inventory-ho-so-dang-tai | inventory | phần «Chủ nhà»: tiêu đề và hai dòng khung xương trong lúc đọc chủ nhà | chờ |
| ST-inventory-ho-so-khe-rong | inventory | người không được xem số: không có phần «Chủ nhà», không vạch, không tiêu đề | dùng «Hỏi đầu chủ» ở đáy |
| ST-inventory-ho-so-khe-da-dien | inventory | phần «Chủ nhà»: mỗi chủ nhà một dòng, số che; hoặc «Chưa ghi chủ nhà»; nút «Ghi chủ nhà» khi được ghi | ghi chủ nhà, mở số, gỡ |
| ST-inventory-ho-so-loi | inventory | phần «Chủ nhà»: «Chưa đọc được chủ nhà.» và «Thử lại» | thử lại |
| ST-inventory-ho-so-khong-quyen | inventory | như khe rỗng: không có phần | — |
| ST-inventory-ho-so-dang-sua | inventory | phần «Chủ nhà» đang ghi: ba ô, đầu phần «Thôi» và «Lưu»; lỗi dưới ô | lưu hoặc thôi |
| ST-inventory-ho-so-sua-loi | inventory | lỗi số dưới ô số; lỗi máy chủ một dòng trên ba ô | sửa rồi lưu lại |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Số: chấp nhận khoảng trắng, chấm, gạch, `+84`; lưu 10 chữ số bắt đầu bằng 0; lỗi «Số chủ nhà cần 10 chữ số, bắt đầu bằng 0.»
- Tên: bắt buộc, tối đa 100 ký tự; lỗi «Cần tên chủ nhà.»
- Phím: mở trạng thái ghi thì tiêu điểm vào ô Tên; Enter trong ô là «Lưu»; Esc là «Thôi»; lưu xong tiêu điểm về «Ghi chủ nhà».
- «Lưu» đang gửi: nút tắt, chữ «Đang lưu…» (luật nút 5). Mất mạng: không gửi gì (AGENTS.md).
- Dưới 768 px: đầu phần có hai nút («Thôi», «Lưu») thì xuống một hàng dưới tên phần, mỗi nút 44 px (lối X, 29/11).
- Số đủ không vào địa chỉ, `localStorage`, `sessionStorage`; mở lại hồ sơ thì số che lại.

### 5. Xuất xứ component

| Component | Nấc | Vì sao (1 dòng) |
|---|---|---|
| Đầu phần của khuôn hồ sơ (`record-section-header`) | dùng | nút đầu phần là nút viền, 44 px trên điện thoại |
| `DropdownMenu` (ui) cho «…» của dòng | dùng | cùng «…» của hàng 12 và hàng 15 |
| `useChange` (candidate) | dùng | luật lưu: ghi có «Hoàn tác», gỡ qua hộp xác nhận |
| `Input`, `Select` (ui), `RecordField` (candidate) | dùng | luật trường T1–T10 của VP10-4 |
| `Skeleton` (ui) | dùng | trạng thái đang tải |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: phần thêm vào ngăn chi tiết của Bảng hàng; khuôn `ho-so-can` đã chốt chỗ (phần 9) và chỗ nút — không tra thêm.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ giữ căn; Trưởng nhóm |
| Việc chính | Ghi chủ nhà của căn mình giữ, mở số để gọi giữ tươi, gỡ người ghi nhầm |
| Tần suất | mỗi ngày nhiều lần (mở số); ghi và gỡ: mỗi tuần |
| Số bản ghi | một (một căn, một hai chủ nhà) |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## 6. Câu chỉ chủ kho trả lời (lên Cổng Phạm vi)

- **Hỏi-1 — Ai thấy số chủ nhà, và mở số ra sao.** Khuyến nghị từng vai:

  | Vai | Thấy phần «Chủ nhà», mở số | Ghi, gỡ chủ nhà | Căn cứ |
  |---|---|---|---|
  | Đầu chủ — căn mình giữ | có | có | ô `viewOwnerPhone` own; «Số chủ nhà là tài sản của đầu chủ» (trang Liên hệ) |
  | Đầu chủ — căn người khác giữ | không | không | cùng câu: tài sản của đầu chủ, kể cả với đồng nghiệp |
  | Trưởng nhóm | có, mọi căn | có, mọi căn | ô `viewOwnerPhone` company; người thay khi đầu chủ vắng |
  | Đầu khách | không | không | Cổng Phạm vi 1t (15/11): Đầu khách không xem số chủ; hỏi qua «Hỏi đầu chủ» |
  | Quản trị sàn | không | không | Cổng Phạm vi 1t: Quản trị sàn không xem số chủ |

  Mở số, lối **R1** (khuyên): số che ba số cuối; «…» của dòng → «Hiện số» → số đủ thành đường gọi. Căn cứ: luật «…»
  (27/11) — chỗ có việc xoá thì cả chỗ dùng «…». Lối **R2**: «Hiện số» là nút ngay cạnh số che (một chạm), «…» chỉ còn
  «Gỡ khỏi căn»; giá: thêm một chỗ nút mới «trong giá trị» vào sổ chỗ nút và luật «…».

- **Hỏi-2 — Ghi chủ nhà ở đâu.** Lối **A** (khuyên): ba ô mở ngay trong phần «Chủ nhà», «Thôi» và «Lưu» là nút viền ở đầu
  phần; căn cứ: khuôn khai «Đầu phần 9 | nút của phần Chủ nhà», nút đầu phần là nút viền, không đổi tệp khung. Lối **B**:
  ba ô trong phần, «Thôi» và «Lưu» ở đáy hồ sơ như trạng thái «Sửa»; giá: đổi khung hồ sơ (dãy khác giữ) và «Lưu» thành nút
  chính thứ hai cho một việc khác «Sửa».

- **Hỏi-3 — Hàm đặc quyền thứ 12.** Khuyên: thêm `app.contact_for_phone`, chỉ trả mã liên hệ, để số đã có ở căn người khác
  giữ vẫn gắn về một liên hệ. Lối khác: cho Đầu chủ và Trưởng nhóm đọc mọi liên hệ của sàn ở cơ sở dữ liệu; giá: số của
  chủ nhà căn người khác giữ chỉ còn được che ở lớp API, không ở lớp dữ liệu.

- **Hỏi-4 — Chỗ của ba việc trong sổ cấu trúc.** Khuyên: ghi, xem số, gỡ chủ nhà đều ở ngăn hồ sơ căn (`panel`), phần
  «Chủ nhà», chế độ đọc (xem) và nháp tại chỗ (ghi). Máy ghi đúng lời chủ kho vào `design/structure.yaml`.

## 7. Ngoài phạm vi

- Sửa tên, số, thêm số thứ hai của liên hệ (13a); màn Liên hệ (13a); xoá dữ liệu cá nhân (18b); số từ tệp (11b).
- Đổi người giữ căn khi chủ nhà đã thuộc căn người khác giữ (luật «một chủ một đầu chủ» của Quỹ hàng) — ghi lại để sau.
- Đọc nhật ký mở số trên màn (Trưởng nhóm) — dữ liệu đã có, màn để hàng sau.
- Trang khách: chưa có; hàng này chỉ chứng số không có đường ra (SP-4).
