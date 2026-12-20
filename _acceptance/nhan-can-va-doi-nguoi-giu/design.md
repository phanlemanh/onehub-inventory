# Thiết kế: nhan-can-va-doi-nguoi-giu (hàng 18d)

Nháp soạn trước khi mở hàng, đọc mã ở đỉnh `99b6a6c9e` (nhánh NT-G sau chữ ký Cổng Bằng chứng). Khi mở hàng, so lại
với `origin/main` lúc ấy: PR 337 (NT-G) và các PR vào trước có thể dời số dòng nêu dưới đây.

## Hôm nay đã có gì, còn thiếu gì

- Người giữ căn là hai cột `listings.list_agent_user_id` và `list_agent_full_name` (013), khoá ngoài tới thành viên cùng
  sàn, hai cột cùng rỗng hay cùng có (`listings_keeper_named`).
- Ghi người giữ hôm nay có ba đường:
  - thêm căn: `add-listing.ts`, Đầu chủ giữ chính mình, Trưởng nhóm chọn một Đầu chủ;
  - nạp tệp: `import_runs.list_agent_user_id not null`;
  - bàn giao người đã khoá và hoàn tác: `app.member_hand_over`, `app.member_hand_over_undo` (038, sửa ở 039, 042, 048),
    hàm của vai danh tính, sau khoá tư vấn `thanh-vien:<sàn>`.

  Không đường nào đặt người giữ về rỗng. Căn chưa ai giữ chỉ có ở dữ liệu trước hàng 10 và ở bộ mẫu (`tests/db/can-mau.ts`).
- Lỗ quyền hôm nay: vai API có `update` trên cả bảng `listings` (013), luật sửa chỉ đòi `updateListing` toàn sàn. Đầu
  khách gọi thẳng `update listings set list_agent_user_id = …` dưới vai API là đổi được người giữ. Không lời gọi API nào
  mở đường ấy, nhưng câu giao đòi «mỗi việc có dòng quyền», nên hàng này đóng nó ở cơ sở dữ liệu.
- Mười thao tác «của tôi» tính theo người giữ căn: `recordOwnerCall`, `activateListing`, `addListingPhoto`,
  `updateListingPhoto`, `removeListingPhoto`, `viewInternalPhotos`, `viewOwnerPhone`, `addListingOwner`,
  `removeListingOwner`, `removeListing`. Ai nhận hay được đổi sang một căn là có ngay mười quyền ấy trên căn đó, gồm cả
  mở số chủ nhà (Hỏi-2).
- Đáy hồ sơ căn (`listing-record.tsx`): người giữ căn Đang bán có «Ghi cuộc gọi», người khác có «Hỏi đầu chủ · <tên>».
  Căn chưa ai giữ có một dòng chữ nhạt «Căn chưa có đầu chủ giữ», không nút (hàng 3h, C2).
- Lịch sử của căn (`listing_events`, 030) có năm loại việc. Người giữ là `not-an-event` trong `events.ts`, vì hàng 3c để
  nó ra ngoài. Mỗi việc mang vai và mã người làm, không tên.

## Cách làm đã chọn

### Nhận căn

- Cửa: `POST /api/v1/listings/[id]/claim`, không thân. Cửa chung mở với `claimListing`, rồi trong cùng `withCompany`:
  `select * from app.claim_listing($1)`, rồi ghi một việc vào Lịch sử của căn bằng `recordListingEvents`.
- Hàm `app.claim_listing(p_id uuid) returns table (code text, keeper_name text)`, chủ là `quy_hang_identity`, theo năm điều
  của giám sát ở 18b:
  - sàn lấy từ phiên;
  - `search_path` cố định, tên bảng đủ schema;
  - chỉ vai API gọi được;
  - gọi chéo sàn không đổi gì;
  - không SQL động.

  Thứ tự trong hàm: khoá dòng thành viên của người gọi `for share` (chưa khoá, có vai Đầu chủ), rồi dòng `listings`
  `for update`. Mã trả về:
  - `ok`: người gọi thành người giữ, `version` + 1;
  - `taken`: đã có người giữ; trả kèm tên người giữ;
  - `closed`: Đã bán, Đã cho thuê hay Ngừng hẳn (theo Hỏi-6);
  - `not-found`: không ở sàn của phiên, hay đã xoá;
  - `forbidden`.
- Hai người cùng nhận: dòng khoá `for update` xếp hai giao dịch nối nhau; người sau đọc người giữ mới và nhận `taken`. Không
  cần `version` trong lời gọi: điều kiện thật là «chưa ai giữ», một lần sửa giá xen giữa không làm hỏng việc nhận.

### Đổi người giữ

- Cửa: `PATCH /api/v1/listings/[id]/list-agent`, thân `{ from: uuid | null, to: uuid | null }`. `from` là người giữ người
  bấm đang thấy; `to` rỗng là «Chưa ai giữ» (Hỏi-1).
- Hàm `app.change_list_agent(p_id uuid, p_from uuid, p_to uuid) returns table (code text, keeper_name text)`, cùng năm
  điều. Thứ tự khoá: thành viên nhận `for share`, rồi dòng `listings` `for update`. Đây cũng là thứ tự của bàn giao 18a
  (thành viên trước, căn sau), nên hai việc không khoá chéo nhau. Mã trả về:
  - `ok`;
  - `changed`: người giữ hiện khác `p_from`; trả kèm tên người giữ hiện tại;
  - `closed`, `not-found`, `forbidden`;
  - `recipient-locked`, `recipient-not-list-agent`, `not-member`: cùng tên mã với bàn giao 18a.

  Chọn đúng người đang giữ thì trả `ok`, không ghi gì, không tăng `version`.
- Người chọn được: `app.import_list_agents()` (019, sửa ở 038), qua cửa `GET /api/v1/imports/list-agents` mà hộp thêm căn
  đang dùng. Hàm trả mọi Đầu chủ chưa khoá của sàn cho người có `importListings` toàn sàn (Trưởng nhóm), nên không cần hàm
  mới.

### Chặn sửa thẳng

- Trigger `app.listing_keeper_guard()` `before update of list_agent_user_id, list_agent_full_name on listings`: từ chối
  (42501) khi một trong hai cột đổi mà người chạy câu lệnh là vai API `quy_hang_app`. Cùng khuôn `listing_remove_guard`
  (044), khác ở chỗ chặn đúng vai API thay vì «mọi vai trừ chủ hàm»:
  - bàn giao và hoàn tác 18a chạy dưới chủ hàm nên vẫn qua; hai hàm mới cũng vậy;
  - thêm căn và nạp tệp là `insert`, không đụng trigger `update`;
  - khoảng mười bài kiểm đang đặt người giữ bằng `update` dưới vai chủ bảng (`tests/e2e-db/hom-nay`, `lien-he`,
    `san-sang-ban`, `so-chu-nha`, `sua-go-xoa-du-lieu`, `tests/db/can-cu-tra-gia`, `khoa-ban-giao*`). Chặn cả chủ bảng
    thì phải sửa chúng; chặn đúng vai API thì chúng giữ nguyên.

  Lỗ cần đóng chỉ có ở vai API. Vai danh tính không có quyền ghi bảng ngoài các hàm của nó, còn chủ bảng là người chạy
  migration, không người dùng nào đi qua nó: bất biến 1 của AGENTS.md đặt mọi truy vấn của sản phẩm dưới một vai không sở
  hữu bảng. Chặn rộng như 044 thì phải viết lại mười bài kiểm của các hàng khác. E8 có một ca ghi trước rằng chủ bảng vẫn đổi
  được, để phạm vi hẹp là điều đo được, không phải điều ngầm.

### Lịch sử

- Thêm một loại việc `KeeperChanged` vào `ListingEvent.kind` và vào check của `listing_events`. `change` mang
  `{ from: <mã người> | null, to: <mã người> | null, via: "claim" | "change" }`. Theo quyết định 0057, mã người không phải
  tên.
- Màn đọc (Hỏi-3, lối khuyên): «Nhận căn» khi `via = claim`, «Đổi người giữ» khi `via = change`. Dòng dưới là vai người
  làm và lúc làm, như mọi việc; không hiện tên người giữ cũ hay mới. Người giữ hiện tại đọc ở đáy hồ sơ.
- Bàn giao 18a vẫn không ghi vào lịch sử từng căn (ngoài phạm vi ở 18a, giữ nguyên).

### Màn

- Đáy hồ sơ: căn đang mở chưa ai giữ, người xem có `claimListing` → nút chính «Nhận căn» thay dòng chữ nhạt (Hỏi-5). Vai
  khác giữ dòng chữ nhạt như hôm nay.
- «…» đầu hồ sơ: mục «Đổi người giữ…» cho người có `changeListAgent`, đứng trước mục xoá. Mở hộp: một `Select` Đầu chủ
  (người đang giữ đánh dấu «đang giữ»), mục cuối «Chưa ai giữ»; nút «Đổi người giữ» và «Thôi».
- Căn đã bán, ngừng hẳn: không nút nhận, không mục đổi.

## Câu hỏi chỉ người có (lên thẻ Cổng Phạm vi)

- Hỏi-1 · Căn chưa ai giữ từ đâu ra: khuyên cho Trưởng nhóm chọn «Chưa ai giữ» trong hộp đổi người giữ.
- Hỏi-2 · Nhận căn không qua duyệt và có ngay quyền của người giữ, kể cả mở số chủ nhà: khuyên chấp nhận.
- Hỏi-3 · Lịch sử ghi gì: khuyên một việc, không tên người.
- Hỏi-4 · Liên hệ chủ nhà có đi theo căn không: khuyên không.
- Hỏi-5 · Nút «Nhận căn» đặt ở đâu: khuyên đáy hồ sơ.
- Hỏi-6 · Căn đã đóng có đổi người giữ không: khuyên chỉ căn đang mở.
- Hỏi-7 · Cắt bốn việc ra hàng sau: lọc hay cột «Người giữ» trên Bảng hàng, Đầu chủ tự trả căn, nhận hay đổi nhiều căn
  một lần, ghi Nhật ký quản trị. Khuyên cắt cả bốn và mở ngay một hàng cho lọc «Chưa ai giữ»; giá: tới khi hàng ấy xong,
  Đầu chủ tìm căn chưa ai giữ bằng cách mở từng hồ sơ.

Khuyến nghị, lối khác và giá của từng câu: `decisions.jsonl` của hồ sơ.

## Vùng tệp đề xuất

- Mới:
  - `src/modules/listings/keeper.ts`, `keeper.test.ts`: hai cửa, ánh xạ mã;
  - `src/app/api/v1/listings/[id]/claim/route.ts`, `src/app/api/v1/listings/[id]/list-agent/route.ts`;
  - `src/modules/listings/ui/record-parts/claim.tsx`, `keeper-change.tsx`, `keeper-copy.ts`;
  - `db/migrations/054_nhan_can_doi_nguoi_giu.sql`;
  - `tests/db/nhan-can-doi-nguoi-giu.db.test.ts`;
  - `tests/e2e-db/nhan-can-doi-nguoi-giu.spec.ts`, `tests/e2e/nhan-can-doi-nguoi-giu.spec.ts`.
- Sửa:
  - `src/modules/listings/ui/record-parts/more.tsx` (mục «Đổi người giữ…»), `order.ts` nếu đáy cần khe mới;
  - `src/modules/listings/ui/listing-record.tsx` (chỗ đáy chọn giữa nút nhận và dòng chữ nhạt);
  - `src/modules/listings/events.ts`, `ui/history-copy.ts`, `ui/record-parts/history.tsx`;
  - `ontology/actions.yaml`, `ontology/entities/Listing.yaml`, `ontology/entities/ListingEvent.yaml`,
    `ontology/labels.yaml`;
  - `design/screens/inventory.yaml`, `design/patterns/ho-so-can.md`, `design/behaviors.md`;
  - `tests/vong-doi-thao-tac.test.ts` (hai ô), `tests/db/bang-quyen.db.test.ts`, `tests/e2e-db/bang-hang-that.spec.ts`
    (một kỳ vọng, có tên ở Notes của hợp đồng);
  - `wiki/entities/listing.md`.

## Đặc tả UX

### 1. Luồng

- Suôn sẻ, nhận căn: Bảng hàng → mở hồ sơ căn chưa ai giữ → «Nhận căn» ở đáy → thông báo, đáy thành việc của người giữ
  (điểm ra: hồ sơ vẫn mở).
- Suôn sẻ, đổi người giữ: hồ sơ căn → «…» → «Đổi người giữ…» → chọn Đầu chủ → «Đổi người giữ» → thông báo, đáy hiện
  «Hỏi đầu chủ · <tên mới>» (điểm ra: hồ sơ vẫn mở).
- Biên:
  - người khác vừa nhận trước;
  - người giữ vừa bị đổi từ chỗ khác;
  - người được chọn vừa bị khoá;
  - sàn không còn Đầu chủ nào đang làm: hộp chỉ còn «Chưa ai giữ»;
  - căn vừa bị xoá.
- Lỗi và quay lại:
  - mất mạng: không gửi gì, một dòng «Chưa gửi được — kiểm tra mạng rồi bấm lại.»;
  - phiên hết: câu đăng nhập lại;
  - lỗi máy chủ: «Chưa nhận được <mã căn>. Bạn thử lại sau.»

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| inventory (hồ sơ căn) | Xem một căn và làm việc kế với nó | Bảng hàng, Hôm nay, đường dẫn / Bảng hàng |
| Hộp «Đổi người giữ» | Chọn người giữ mới của một căn | «…» đầu hồ sơ / hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | như hôm nay | chờ |
| ST-inventory-empty | inventory | như hôm nay | «Thêm căn» |
| ST-inventory-error | inventory | như hôm nay | tải lại |
| ST-inventory-no-results | inventory | như hôm nay | xoá bộ lọc |
| ST-inventory-nhan-can | inventory | đáy hồ sơ căn chưa ai giữ: nút chính «Nhận căn» (Đầu chủ); dòng «Căn chưa có đầu chủ giữ» (vai khác) | bấm «Nhận căn» |
| ST-inventory-nhan-can-tre | inventory | thông báo «<mã căn> vừa được <tên> nhận.»; đáy thành «Hỏi đầu chủ · <tên>» | hỏi người giữ |
| ST-inventory-doi-nguoi-giu | inventory | hộp «Đổi người giữ <mã căn>»: ô chọn Đầu chủ, người đang giữ đánh dấu, mục «Chưa ai giữ» | «Đổi người giữ» hay «Thôi» |
| ST-inventory-doi-nguoi-giu-xung-dot | inventory | trong hộp, một dòng trên hai nút: «<mã căn> vừa được đổi cho <tên>.» | đóng hộp, mở lại |
| ST-inventory-doi-nguoi-giu-tu-choi | inventory | trong hộp, một dòng trên hai nút theo mã: `recipient-locked` «<tên> vừa bị khoá — chọn người khác.»; `recipient-not-list-agent` «<tên> không còn là Đầu chủ — chọn người khác.»; `closed` «<mã căn> đã đóng, không đổi người giữ được.»; `not-found` «<mã căn> không còn trong kho.»; lỗi máy chủ «Chưa đổi được người giữ <mã căn>. Bạn thử lại sau.» | chọn người khác, hay «Thôi» |
| ST-inventory-doi-nguoi-giu-het-dau-chu | inventory | hộp chỉ có mục «Chưa ai giữ», một dòng «Sàn chưa có Đầu chủ nào đang làm.» | «Đổi người giữ» về «Chưa ai giữ», hay «Thôi» |
| ST-inventory-ho-so-khong-quyen | inventory | không nút «Nhận căn», «…» không có «Đổi người giữ…» | — |
| ST-inventory-ho-so-khoa | inventory | căn Đã bán, Ngừng hẳn: không nút nhận, không mục đổi | — |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- «Nhận căn» làm ngay, không hộp xác nhận: Trưởng nhóm đổi lại được bất cứ lúc nào. Trong lúc gửi, nút tắt và đọc
  «Đang lưu…».
- Hộp đổi người giữ: tiêu điểm vào ô chọn; Esc là «Thôi»; nút «Đổi người giữ» tắt khi chọn đúng người đang giữ.
- Bốn khổ 360, 414, 1024, 1440; sáng và tối; hộp trên điện thoại là ngăn dưới đáy (khuôn hộp sẵn có).

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Đáy hồ sơ `record-footer` | dùng | chỗ đúng một nút chính đã có |
| `RowActions` của «…» đầu hồ sơ | dùng | mục việc của cả bản ghi, đã có |
| Hộp đổi người giữ | ghép | khung hộp có sẵn + `Select` + ô Đầu chủ như ô người giữ của bản nháp thêm căn |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: luồng hiển nhiên. Hàng chỉ thêm một nút vào đáy hồ sơ căn và một mục vào «…» đầu hồ sơ của Bảng hàng (lưới +
ngăn hồ sơ), không đổi bố cục.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ (nhận căn); Trưởng nhóm (đổi người giữ) |
| Việc chính | Đưa một căn về đúng người đang lo nó |
| Tần suất | mỗi tuần |
| Số bản ghi | một |
| Thiết bị | cả hai |
