# Thiết kế: Lịch sử của căn (hàng 3c `lich-su-cua-can`)

Ngày 2026-11-29 · dãy C của đợt `dieu-phoi-nen` · hạng T3 (lộ trình) · dựng trên `main` sau khi hàng 3h (PR #137) gộp.

## 1. Việc và người

Đầu chủ mở hồ sơ căn và thấy lịch sử của căn: tạo lần chào, đổi giá, đổi trạng thái, đổi thông tin, xác nhận với chủ
nhà; mỗi việc kèm **vai** người làm và **lúc** làm. Hàng 18b («xoá dữ liệu cá nhân mà lịch sử vẫn đúng») giả định sổ này
đã có. Ngưỡng nghiệm thu là `bat_khi` của hàng 3c (ô cơ hội `_acceptance/lich-su-cua-can/opportunity.md`, chủ kho ký
Cổng Đáng 2026-11-12).

## 2. Hiện trạng (đo trên `main` d14549be)

- Không có bảng sự kiện, không cột `updated_by`. Bảng `listings` (migration 013) giữ trạng thái hiện tại, `version`,
  `last_confirmed_at`, `original_entry_timestamp`.
- **Một cửa ghi cho mọi lần sửa**: `PATCH /api/v1/listings/{id}` → `listings-http.ts` `change` (đọc bản cũ `for update`,
  `applyChange` thuần ở `save-door.ts`, một câu `update` cả hàng), trong `withCompany`. Bản cũ và bản mới cùng có trong tay.
- **Tạo lần chào chỉ qua Nhập Excel**: `createListings` (`create.ts`) do `writeBatch` của `imports` gọi, trong `withCompany`.
  Hoàn tác lần nhập xoá lần chào còn `version = 1`.
- `applyChange` đặt `lastConfirmedAt = lúc sửa` cho MỌI lần sửa (giá, phí, trạng thái, thông tin, trường riêng): «xác nhận»
  hôm nay là «sửa lần cuối». Không có thao tác xác nhận riêng.
- Cửa hành động trả `userId` và phạm vi, chưa trả mã vai; `app.member_roles()` đọc được vai trong cùng giao dịch.
- Hàng 3h (chưa gộp) thêm năm giá trị riêng của Tin rao (diện tích, tầng, phòng ngủ, hướng, loại hình) kèm nguồn
  (sàn gõ · tệp · Danh bạ), sửa qua cùng cửa ghi.

Quỹ hàng (commit `1729b11f`) có sẵn khuôn: ADR-0008 «sổ sự kiện chỉ thêm, năm loại `created · details_changed ·
price_changed · status_changed · owner_confirmed`, ghi người và vai lúc làm»; hồ sơ căn hiện dòng mới trước, giá và trạng
thái «cũ → mới», người làm là «Bạn» hoặc tên vai, điện thoại gọn ba việc kèm «Xem cả N việc»/«Thu gọn», bốn trạng thái tải.

## 3. Phương án

**Sổ ghi thêm cạnh bảng trạng thái** — không chuyển kho sang nguồn sự kiện. Bảng `listings` vẫn là nguồn sự thật của
giá trị; bảng mới `listing_events` là sổ chỉ thêm, ghi CÙNG GIAO DỊCH với thay đổi (thay đổi lỡ thì sổ lỡ, sổ lỡ thì thay
đổi lỡ). Loại phương án «gấp bảng từ sự kiện» như Quỹ hàng: đổi cả mô hình ghi của hàng 4, 5, 3g, 10, 11, 3h đã ký — ngoài
phạm vi một hàng.

### 3.1 Khái niệm mới (ontology)

- Thực thể `ListingEvent` (nhãn «Việc trong lịch sử»; khu nhãn «Lịch sử»): `companyId` (bắt buộc), `listingId`, `kind`,
  `change` (json), `actorUserId`, `actorRoles` (danh sách mã vai lúc làm), `occurredAt`.
- `kind` — năm giá trị, tên riêng của kho (RESO không định nghĩa sổ sự kiện): `Created` · `PriceChanged` ·
  `StatusChanged` · `DetailsChanged` · `OwnerConfirmed`.
- Luật: `events-append-only` (không sửa, không xoá; ngoại lệ: lần chào bị gỡ bằng hoàn tác lần nhập thì việc của nó đi
  theo) · `event-with-change` (sổ ghi cùng giao dịch với thay đổi, một luật một chỗ) · `event-carries-role-not-name`.

### 3.2 Lược đồ (migration 022, G cấp 29/11)

`listing_events(company_id, id, listing_id → listings on delete cascade, seq bigserial, kind, change jsonb, actor_user_id,
actor_roles text[], occurred_at)`. Ép luật theo dòng; đọc khi `company_id` là sàn hiện tại và `app.allowed('viewListings')`;
thêm khi cùng sàn, `actor_user_id = app.user_id` và lần chào thuộc sàn; KHÔNG cấp `update`, `delete`, `truncate` cho vai
ứng dụng; trigger từ chối `update` ở mọi vai và `delete` trừ khi đến từ xoá dây chuyền của `listings`. Ca mới trong bộ cách
ly `db/tests/cach-ly.sql` và bản phá thử.

### 3.3 Một chỗ quyết «thay đổi nào thành việc gì»

Hàm thuần `eventsOf(before, after, change)` trong `src/modules/listings` (cửa `index.ts`) trả các việc của một lần sửa;
hàm máy chủ `recordListingEvents(client, …)` (cửa `server.ts`) ghi chúng. Hai nơi gọi:

| Đường ghi                                                  | Việc ghi         | Chi tiết trong `change`                                                     |
| ---------------------------------------------------------- | ---------------- | --------------------------------------------------------------------------- |
| `createListings` (Nhập Excel; sau này hàng 12 tạo căn tay) | `Created`        | giá, trạng thái lúc tạo, mã lần nhập                                        |
| PATCH `listPrice`, `feeInclusion`                          | `PriceChanged`   | giá cũ → mới; điều kiện phí cũ → mới                                        |
| PATCH `standardStatus`                                     | `StatusChanged`  | nấc cũ → mới; giá chốt + ngày, hoặc lý do rút                               |
| PATCH `details`, `customField`, (3h) năm thuộc tính        | `DetailsChanged` | từng trường đổi: cũ → mới (3h: kèm nguồn); chữ tự do chỉ tên trường (Hỏi-6) |
| Thao tác xác nhận (Hỏi-1)                                  | `OwnerConfirmed` | —                                                                           |

Lần sửa bị từ chối (403, 409, 400) hay giao dịch rơi: không ghi gì. Hoàn tác trên ô và dán nhiều ô: mỗi lệnh gửi lên là một
việc (hoàn tác hiện thành việc ngược lại; sổ không xoá việc cũ). Lần sửa không đổi giá trị nào: không ghi. Vai lúc làm đọc
bằng `app.member_roles()` trong cùng giao dịch (không thêm vai vào cửa hành động).

### 3.4 Đọc và hiện

- `GET /api/v1/listings/{id}/events` (cửa `viewListings`, trong `withCompany`): việc của căn chứa lần chào ấy (mọi lần chào của căn trong sàn), mới nhất trước, tối đa 500. Lần chào sàn khác hay không có: 404 như nhau.
- Hồ sơ căn: mục «Lịch sử» là mục cuối của `ListingRecordFull`, theo **căn** (Hỏi-5): một dòng thời gian gộp việc của mọi
  lần chào của căn, mỗi dòng mang «Lần chào n» khi căn có hơn một lần chào; lần chào chưa gắn căn chỉ có việc của nó. Mỗi dòng: việc · chi tiết («2,1 tỷ → 2,05 tỷ», «Đang bán → Đang giao
  dịch») · người làm («Bạn» nếu là người đang xem, ngược lại tên vai đầu tiên theo thứ tự Đầu chủ, Trưởng nhóm, Đầu khách,
  Quản trị sàn) · lúc làm (dd/mm/yyyy hh:mm). Không hiện tên người, số điện thoại.
- Máy tính (từ 768 px): hiện cả danh sách. Điện thoại: ba việc gần nhất; nhiều hơn ba thì nút «Xem cả N việc» ⇄ «Thu gọn».
- Bốn trạng thái của vùng: đang tải (khung chờ ba dòng) · cần mạng (trình duyệt báo ngoại tuyến) · không tải được kèm
  «Thử lại» · đã tải. Vùng lỗi không chặn phần còn lại của hồ sơ (tải riêng, sau khi hồ sơ đã hiện).
- Chữ hiện lấy từ `ontology/labels.yaml` (khái niệm mới: `ListingEvent`, năm `kind`, «Xem cả N việc», «Thu gọn», ba câu
  trạng thái).

### 3.5 Vế loại trừ

- KHÔNG vào lịch sử: mở hay xem hồ sơ, chép liên kết, «Hỏi đầu chủ» và «Báo sai thông tin» (người tự gửi, SP-3), góc nhìn
  đã lưu, lần nhập không tạo lần chào nào, lần sửa bị từ chối, lần sửa không đổi giá trị, giá trị trường riêng do chính lần
  nhập ghi lúc tạo (gộp vào `Created`), người đứng tin (chưa có thao tác đổi), ảnh (hàng 15), liên hệ chủ nhà (hàng 18/18b).
- Dữ liệu cá nhân: sổ chỉ giữ mã người làm (để nói «Bạn») và mã vai; không tên, không số điện thoại, không dữ liệu chủ nhà.
  Chữ tự do (Pháp lý, Tài chính, trường riêng kiểu chữ) có thể chứa tên, số điện thoại: sổ chỉ ghi tên trường «đã đổi»,
  không giữ chữ (Hỏi-6) — sổ chỉ thêm không bao giờ giữ thứ hàng 18b phải xoá.
- Ai thấy gì: theo Hỏi-2. Lịch sử là phần nội bộ: không bao giờ ra trang khách (SP-4) — trang chia sẻ dựng từ luật ẩn, sổ
  không nằm trong luật ấy.

### 3.6 Phần của hàng 3h

Vào lịch sử ngay khi 3h ở trên main: việc đổi năm thuộc tính riêng của Tin rao và «lấy lại theo Danh bạ» (chi tiết ghi nguồn
cũ → mới). Chờ 3h: toàn bộ mã của hàng này (cùng vùng `src/modules/listings/**`); 3h chưa vào main lúc viết mã thì G
quyết. Lệnh «Gắn sang căn khác» (hàng 12 nhận) gọi cùng `recordListingEvents` với `DetailsChanged` — hàng 12 làm.

## 4. Câu hỏi cho chủ kho (Cổng Phạm vi)

- **Hỏi-1 · Xác nhận với chủ nhà.** Khuyên: thêm một thao tác «Đã xác nhận với chủ nhà» trong hồ sơ (vai có quyền sửa lần
  chào), ghi việc `OwnerConfirmed` và đặt «Xác nhận lúc». Sửa giá, trạng thái, thông tin vẫn đặt «Xác nhận lúc» như luật
  hàng 4 đã ký, nhưng lịch sử ghi đúng việc đã làm. Lối khác: không thêm nút — lịch sử không bao giờ có dòng «xác nhận»
  (câu giao của hàng thiếu một việc).
- **Hỏi-2 · Ai thấy lịch sử.** Khuyên: mọi vai mở được hồ sơ căn (Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn chỉ đọc).
  Lối khác: chỉ Đầu chủ và Trưởng nhóm — Đầu khách không thấy giá cũ.
- **Hỏi-3 · Lần chào có trước hàng này.** Khuyên: không dựng lại việc cũ; mục Lịch sử nói «Việc trước ngày dd/mm/yyyy chưa
  được ghi» ở cuối danh sách. Lối khác: ghi bù một dòng «Tạo lần chào» từ lần nhập (người nhập có, vai lúc ấy không có).
- **Hỏi-4 · Dáng vùng Lịch sử** — ba lối ReUI, ảnh cạnh nhau trên trang cổng. Khuyên A.
- **Hỏi-5 · Theo căn hay theo lần chào.** Khuyên theo căn (câu giao «lịch sử của căn»): căn bán lại vẫn thấy giá cũ của lần
  chào trước. Lối khác: theo lần chào đang xem — gọn hơn, như Quỹ hàng.
- **Hỏi-6 · Chữ tự do trong sổ.** Khuyên chỉ ghi tên trường «Pháp lý: đã đổi». Lối khác: ghi đủ chữ cũ → mới — đọc được
  hơn, nhưng sổ không xoá được giữ dữ liệu cá nhân (đụng hàng 18b). Khó đảo: chữ đã ghi thì không gỡ khỏi sổ.
- **Hỏi-7 · Điều kiện phí.** Khuyên đổi phí là «Đổi giá» (giá kèm điều kiện phí). Lối khác: «Đổi thông tin».

## Đặc tả UX

<!-- ux-spec:start -->

### Kiểm kê màn

| Màn                                                                          | Vai                                                        | Việc này chạm gì                                                          |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------- |
| Bảng hàng — hồ sơ căn (`inventory`, ngăn hồ sơ và hồ sơ toàn màn điện thoại) | Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn (theo Hỏi-2) | thêm mục «Lịch sử» cuối hồ sơ; thêm nút «Đã xác nhận với chủ nhà» (Hỏi-1) |

### Khuôn IA đã chọn + căn cứ

Mục cuối của hồ sơ căn theo khuôn `solution-crm-4` đã chọn ở hàng 3b; không màn mới. Khối trong mục: Timeline của ReUI
(`@reui/timeline`, chưa cài trong kho). Ba lối: **A** `c-timeline-4` (biểu tượng theo loại việc trong nút, chữ việc đậm, chi
tiết dưới, lúc làm và vai dòng cuối) · **B** `c-timeline-7` (chấm màu theo loại, lúc làm chữ nhỏ trên, một câu «Đổi giá
2,1 tỷ → 2,05 tỷ») · **C** danh sách không đường kẻ như Quỹ hàng (việc trái, lúc làm phải). Khuyên A: năm loại việc nhận ra
bằng mắt khi lướt, hợp khung hẹp 28–50% của ngăn hồ sơ.

### Bảng trạng thái

| Vùng         | Trạng thái                   | Hiện gì                                                                                 |
| ------------ | ---------------------------- | --------------------------------------------------------------------------------------- |
| Lịch sử      | đang tải                     | khung chờ ba dòng; phần còn lại của hồ sơ dùng được                                     |
| Lịch sử      | cần mạng                     | «Lịch sử cần mạng để tải»                                                               |
| Lịch sử      | không tải được               | «Không tải được lịch sử» + nút «Thử lại»                                                |
| Lịch sử      | đã tải, có việc              | danh sách mới trước; điện thoại ba dòng + «Xem cả N việc» khi nhiều hơn ba              |
| Lịch sử      | đã tải, lần chào có trước sổ | danh sách (có thể rỗng) + «Việc trước ngày … chưa được ghi» (Hỏi-3)                     |
| Nút xác nhận | lưu được / lỗi               | thông báo «Đã ghi xác nhận với chủ nhà»; lỗi theo luật ghi hỏng chung (`write-failure`) |

### Thẻ việc

Đầu chủ mở hồ sơ căn → cuộn tới «Lịch sử» → đọc ai (vai) làm gì, lúc nào; gọi chủ nhà xong → bấm «Đã xác nhận với chủ nhà».
<!-- ux-spec:end -->

## 5. Kiểm

Bài thuần cho `eventsOf` (ma trận đủ: mỗi `change.field` × có đổi/không đổi); bài DB trên dãy C (`DB_LANE=c DB_PORT=5572`):
ghi cùng giao dịch, từ chối không ghi, cách ly hai sàn, chỉ thêm, hoàn tác lần nhập; bài HTTP cho GET; bài giao diện bốn
khổ (360, 768, 1024, 1440) sáng tối; bộ cách ly `make cach-ly` xanh.
