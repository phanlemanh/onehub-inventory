# Thêm căn (hàng 12 `them-can`) — thiết kế

Hàng 12 của `docs/plan/lo-trinh.json` (V2 «thêm căn bằng cách gõ mã căn», V3 «tạo căn tay khi danh mục chưa có» của
`docs/plan/pham-vi-mvp-dot-1.md`). Ô cơ hội `_acceptance/them-can/opportunity.md` đã quyết «build» (Manh Phan, 15/11).
Dựng trên hàng 10 (Bảng hàng dữ liệu thật), 7e (căn chờ khớp), 11 (cửa tạo lần chào ở máy chủ) và 3h (giá trị riêng
của tin rao, cửa «gắn sang căn khác»). Sổ lựa chọn: `_acceptance/them-can/decisions.jsonl`.

## Việc của hàng

Đầu chủ (hay Trưởng nhóm thay một Đầu chủ) đưa MỘT căn vào Bảng hàng mà không qua tệp: gõ mã căn, thấy đúng căn của
Danh mục, lưu — có một lần chào mới «Chưa đủ để rao» và hồ sơ căn mở ra để điền tiếp. Danh mục chưa có căn ấy thì tạo
căn tay: một căn chờ khớp của sàn giữ nguyên mã đã gõ, tự khớp vào Danh mục khi Danh mục có căn ấy (hàng 7e). Cùng ô tìm
mã căn ấy phục vụ nút «Gắn sang căn khác» trong hồ sơ căn mà hàng 3h hoãn sang đây.

## Cách làm

1. **Ô tìm mã căn** (một khối, hai chỗ dùng): gõ mã → máy chủ tra bằng luật tra mã đã có (`src/modules/catalog/resolve.ts`:
   mã riêng của sàn → mã gốc của Danh mục → bộ đọc toà · tầng · trục) và trả các căn khớp kèm toà, tầng, mã căn, diện tích
   và Loại hình theo Danh mục, cùng căn chờ khớp đang dùng của sàn có đúng mã ấy. Mỗi kết quả nói căn đã có lần chào đang
   mở trong sàn hay chưa. Một căn → chọn sẵn; nhiều căn (một mã ở ba toà) → người chọn; không có → lối «Tạo căn tay» với mã
   điền sẵn. Cửa đọc mới: `GET /api/v1/catalog/units?code=` (thao tác `readCatalog`, đã có).
2. **Thêm căn**: hộp thêm có ba ô — mã căn (ô tìm), người giữ căn (Đầu chủ: chính mình, khoá; Trưởng nhóm: chọn Đầu
   chủ, như màn nhập của hàng 11), giá chào (không bắt buộc, kiểm bằng luật giá của hàng 4). Lưu → `POST /api/v1/listings`
   gọi `createListings` của `src/modules/listings/create.ts` trong `withCompany`, trạng thái «Chưa đủ để rao», không có lần
   nhập. Xong: hộp đóng, Bảng hàng có dòng mới, hồ sơ căn mới mở. Hỏi-1 (Cổng Phạm vi) quyết số ô.
3. **Tạo căn tay**: hai ô thêm — toà, căn (chữ, không bắt buộc). Lưu → một dòng `company_pending_units` (mã giữ nguyên văn,
   ≤80 ký tự) và một lần chào trên căn chờ ấy, cùng một giao dịch; mã trùng căn chờ đang dùng của sàn thì dùng lại căn chờ
   ấy. Danh mục không đổi dòng nào. Diện tích, phòng ngủ, hướng… của căn chờ là giá trị riêng của tin rao, sửa trong hồ sơ
   theo luật 3h (không có chỗ lưu thứ hai trên căn chờ).
4. **Từ chối**: căn (hay căn chờ) đã có lần chào đang mở trong sàn → «<mã căn> đã có tin đang mở» kèm «Mở hồ sơ»; không
   gì được ghi. Máy chủ kiểm lại lúc ghi (hai người thêm cùng lúc: người sau nhận câu ấy, mã 409).
5. **Gắn sang căn khác**: lệnh trong «…» đầu hồ sơ căn mở ô tìm mã căn (cùng khối), chọn căn Y → `PATCH /api/v1/listings/<id>`
   `{ field: "unit", upi }` của 3h. Tin đang trỏ một căn chờ gắn được sang căn của Danh mục: liên kết căn chờ đóng (`open =
false`), liên kết căn mở, căn chờ giữ nguyên (vẫn khớp được về sau). Lưới không có lệnh này (luật AC-10 của 3h).
6. **Quyền**: Đầu chủ thêm cho mình (`createListing: own`), Trưởng nhóm cho cả sàn; tạo căn chờ cần `addCompanyLayer`
   (hai vai ấy có). Đầu khách, Quản trị sàn không thấy nút (bộ nút theo quyền của hàng 9e) và cửa trả 403. Không migration.
7. **Mô hình nghiệp vụ**: thêm cửa API cho `createListing`; thuật ngữ `Catalog` (Danh mục) vào glossary; lưới vòng đời —
   PendingUnit «thêm» = `addCompanyLayer`, Unit «thêm» = «không» (Hỏi-3).
8. **Cảnh báo trùng trước khi tạo căn tay** (chủ kho, 29/11 «Đưa vào hàng 12»): tra mã không ra căn nào thì máy chủ trả
   tới 5 căn «gần đúng» — căn của Danh mục và căn chờ đang dùng của sàn có mã, sau khi chuẩn hoá (chữ hoa, bỏ khoảng
   trắng, chấm, gạch), cách mã đã gõ đúng một ký tự (thêm, bớt, thay hay đổi chỗ hai ký tự liền nhau). Hộp hiện «Có phải
   căn này?» với các căn ấy (chọn được như kết quả thường) và lối phụ «Không phải — tạo căn tay». Đây là cảnh báo, không
   chặn: người vẫn tạo được căn tay. Luật «gần đúng» sống một chỗ cạnh luật tra mã (`src/modules/catalog`).
9. **Lấy lại thông tin lần chào trước**: căn (hay căn chờ) đã chọn có lần chào đã đóng trong sàn («Đã bán», «Đã rút») thì
   hộp hiện «Lần chào trước: <trạng thái> <ngày>» và ô đánh dấu «Lấy lại thông tin lần chào trước», mặc định bật, kèm danh
   sách đúng các giá trị sẽ lấy: giá chào (điền vào ô giá, sửa được), bốn chi tiết của 3g (pháp lý, nội thất, tài chính,
   tình trạng sử dụng), giá trị trường riêng của sàn, và giá trị riêng của tin rao theo 3h (diện tích, tầng, phòng ngủ,
   hướng, loại hình). Lần đã đóng gần nhất được dùng; lần ấy không đổi gì (luật `details-locked-when-closed`). Tắt ô đánh
   dấu → lần chào mới trống như thường. Không lấy: trạng thái (luôn «Chưa đủ để rao»), người giữ (chọn trong hộp), ảnh
   (chưa có kho ảnh tới hàng 15), chủ nhà (chưa có tới hàng 13 — hàng ấy vào sau thì nối), lịch sử (sổ của 3c).
10. **Lưu xong, hồ sơ mở và phần «Còn thiếu» liệt đúng lần chào vừa thêm**: phần «Sẵn sàng bán / Còn thiếu» nằm ở đúng
    chỗ khuôn hồ sơ căn đã duyệt đặt (phần thứ tư, sau ảnh bìa, tóm tắt, Về tay — `design/patterns/ho-so-can.md` của
    VP10 lát 2); luật là của hàng 15, bấm một mục dùng hành vi 3h đã có. Hàng 12 không thêm vùng, không dời phần, không
    viết luật: phần của hàng 12 chỉ là một bài kiểm nối (lần chào vừa thêm, kể cả giá trị lấy lại, đi qua luật hàng 15 ra
    đúng danh sách). Hàng 15 chưa vào main lúc hàng 12 chấm thì ghi «chờ nối», hàng 15 nối khi vào; hàng 12 không chờ.

Ràng buộc gộp: phần mã chạm `src/modules/listings/**` (hộp thêm ở Bảng hàng, nút trong hồ sơ, cửa POST) chờ 3h (#137) vào
main rồi gộp main (G-2911-14). Bản bấm được của Cổng Phạm vi là bản mẫu ở `/proto/them-can`, không chạm mô-đun listings.

## Luật sản phẩm

- SP-1: mọi đọc ghi qua `withCompany`; căn chờ và lần chào mới mang khoá sàn; bài cách ly thêm ca «sàn B không thấy căn
  chờ và tin sàn A vừa thêm, không gắn được tin sàn A».
- SP-3: không chạm. SP-4: không chạm trang khách — lần chào mới «Chưa đủ để rao» không gửi được.

## Xem trước rồi ghi (G-2811-101)

Hộp thêm là bước xem trước: mọi giá trị hộp đã nhận phải được ghi hoặc giữ có lý do. Ma trận viết trước, mỗi ô một dòng
so với bản ghi đọc lại:

| Giá trị hộp nhận             | Ghi vào                                                                                                  | Giữ có lý do khi                                       |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Căn đã chọn (upi)            | `listing_units.upi`                                                                                      | —                                                      |
| Căn chờ đã chọn hay vừa tạo  | `listing_pending_units.pending_unit_id`                                                                  | —                                                      |
| Mã căn gõ (căn tay)          | `company_pending_units.raw_code`, nguyên văn sau cắt khoảng trắng hai đầu                                | trùng căn chờ đang dùng → dùng lại, không ghi lại      |
| Toà (căn tay)                | `company_pending_units.building_text`                                                                    | trống → null                                           |
| Căn (căn tay)                | `company_pending_units.unit_text`                                                                        | trống → null                                           |
| Người giữ căn                | `listings.list_agent_user_id`, `list_agent_full_name`                                                    | —                                                      |
| Giá chào                     | `listings.list_price` (đồng)                                                                             | trống → null                                           |
| Trạng thái                   | `listings.standard_status = Incomplete`                                                                  | (không có ô; máy đặt)                                  |
| «Lấy lại lần chào trước» bật | bốn chi tiết 3g, giá trị trường riêng, giá trị riêng 3h của lần chào mới, bằng đúng lần đã đóng gần nhất | tắt → không lấy gì; giá trị lần trước trống → để trống |
| Giá chào lấy từ lần trước    | `listings.list_price` (như giá gõ tay; người sửa được trước khi lưu)                                     | người xoá → null                                       |
| Căn gần đúng đã chọn         | như «Căn đã chọn» / «Căn chờ đã chọn»                                                                    | —                                                      |

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Bảng hàng → «Thêm căn» → gõ mã → một căn khớp, chọn sẵn → (Trưởng nhóm chọn Đầu chủ) → giá chào → «Thêm» →
  hộp đóng, dòng mới trên Bảng hàng, hồ sơ căn mở (điểm ra: hồ sơ căn mới).
- Biên: một mã ở nhiều toà → danh sách để chọn; căn đã có tin mở → từ chối kèm «Mở hồ sơ»; không khớp → «Có phải căn
  này?» với căn gần đúng, rồi lối phụ «Không phải — tạo căn tay» với mã điền sẵn; mã trùng căn chờ của sàn → kết quả là căn
  chờ ấy (nhãn «căn chờ khớp»); căn có lần chào đã đóng → «Lấy lại thông tin lần chào trước» bật sẵn, liệt đúng giá trị sẽ
  lấy.
- Sau khi lưu: hồ sơ căn mới mở; phần «Còn thiếu» của khuôn hồ sơ (luật hàng 15) liệt đúng lần chào vừa thêm.
- Lỗi & quay lại: mất mạng hay máy chủ lỗi khi tìm → «Chưa tìm được» + Thử lại, chữ đã gõ còn nguyên; lỗi khi lưu → hộp
  giữ mọi ô, câu lỗi + Thử lại; Esc hay «Huỷ» đóng hộp, không ghi gì.

### 2. Kiểm kê màn

| Màn                                  | MỘT việc của màn                       | Vào từ / ra tới                           |
| ------------------------------------ | -------------------------------------- | ----------------------------------------- |
| Inventory (inventory)                | Thêm một căn vào Bảng hàng bằng mã căn | nút «Thêm căn» ở đầu vùng / hồ sơ căn mới |
| Hồ sơ căn (inventory, ngăn chi tiết) | Gắn tin sang căn khác                  | «…» đầu hồ sơ / hồ sơ của căn mới         |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                       | Màn       | Hiển thị gì                                                         | Người làm gì tiếp      |
| -------------------------------- | --------- | ------------------------------------------------------------------- | ---------------------- |
| ST-inventory-them-can-trong      | inventory | Ô tìm trống, gợi ý «Gõ mã căn, ví dụ S1.05-12.06»                   | gõ mã                  |
| ST-inventory-them-can-dang-tim   | inventory | Dòng «Đang tìm…» dưới ô, chữ gõ còn                                 | chờ / gõ tiếp          |
| ST-inventory-them-can-mot-can    | inventory | Một căn chọn sẵn: toà · tầng · mã · diện tích · Loại hình           | điền giá, «Thêm»       |
| ST-inventory-them-can-nhieu-can  | inventory | Danh sách các căn khớp, chưa chọn                                   | chọn một căn           |
| ST-inventory-them-can-da-co-tin  | inventory | «<mã> đã có tin đang mở» + «Mở hồ sơ»; nút «Thêm» tắt               | mở hồ sơ / gõ mã khác  |
| ST-inventory-them-can-khong-thay | inventory | «Danh mục chưa có căn <mã>» + «Tạo căn tay»                         | tạo căn tay / sửa mã   |
| ST-inventory-them-can-gan-dung   | inventory | «Có phải căn này?» + các căn gần đúng + «Không phải — tạo căn tay»  | chọn căn / tạo căn tay |
| ST-inventory-them-can-lan-truoc  | inventory | Căn chọn sẵn + «Lần chào trước: …» + ô «Lấy lại…» bật, liệt giá trị | giữ / tắt, «Thêm»      |
| ST-inventory-them-can-can-tay    | inventory | Ba ô mã (điền sẵn), toà, căn + giá chào                             | «Thêm»                 |
| ST-inventory-them-can-dang-luu   | inventory | Nút «Đang thêm…», ô khoá                                            | chờ                    |
| ST-inventory-them-can-loi        | inventory | Câu lỗi + «Thử lại», mọi ô giữ nguyên                               | thử lại / huỷ          |
| ST-inventory-them-can-can-mang   | inventory | «Cần mạng để thêm căn», nút «Thêm» tắt                              | nối mạng               |
| ST-inventory-gan-can-chon        | inventory | Ô tìm trong hồ sơ, căn hiện tại ghi rõ                              | chọn căn Y             |
| ST-inventory-gan-can-tu-choi     | inventory | «<mã Y> đã có tin đang mở», hồ sơ không đổi                         | gõ mã khác / huỷ       |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Mã căn: cắt khoảng trắng hai đầu, 1–80 ký tự; tìm sau 250 ms ngừng gõ; Enter chọn kết quả đang sáng; ↑↓ đi giữa kết quả.
- Giá chào: luật đọc giá của hàng 4 («4,65 tỷ», «950tr»); sai thì câu lỗi của hàng 4 ngay dưới ô.
- Toà, căn (căn tay): tối đa 80 ký tự mỗi ô.
- Phím: «Thêm căn» mở bằng nút; con trỏ vào ô mã; Esc đóng; Tab đi theo thứ tự ô. Điện thoại 360: hộp biểu mẫu của kho như mọi hộp khác ở điện thoại, ô mã ở
  trên, nút «Thêm» dính đáy.
- Không ghi khi mất mạng (luật MVP: không ghi khi offline).

### 5. Xuất xứ component

| Component                               | Nấc  | Vì sao                                                                                   |
| --------------------------------------- | ---- | ---------------------------------------------------------------------------------------- |
| Command (ô tìm + danh sách)             | dùng | đã dùng ở ô ⌘K của thanh trên (`unit-jump.tsx`)                                          |
| FormDialog (hộp biểu mẫu của kho)       | dùng | bậc 1 của quyết định 0023 — hộp hỏi vài trường, giữ chữ khi gửi hỏng, đã duyệt từ hàng 9 |
| Chọn Đầu chủ                            | dùng | `ask-list-agent.tsx` của hàng 11                                                         |
| Ô giá                                   | dùng | ô giá của sửa trên ô (hàng 4)                                                            |
| Ô tìm mã căn (khối mới của listings/ui) | ghép | Command + kết quả căn; một khối cho hộp thêm và «Gắn sang căn khác»                      |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: hộp thêm là một lệnh của màn Lưới (bản đồ khuôn `luoi`), lưu xong mở ngăn chi tiết của dòng mới — đúng khuôn Bảng
hàng + hồ sơ căn đã có; luồng hiển nhiên, không tra mẫu.

### 7. Thẻ việc

| Trường     | Giá trị                                                     |
| ---------- | ----------------------------------------------------------- |
| Ai dùng    | Đầu chủ (Trưởng nhóm thay Đầu chủ)                          |
| Việc chính | Đưa một căn chủ nhà vừa gửi vào Bảng hàng mà không mở Sheet |
| Tần suất   | mỗi ngày nhiều lần                                          |
| Số bản ghi | một                                                         |
| Thiết bị   | cả hai                                                      |

<!-- UX-SPEC-TEMPLATE>>> -->

## Ngoài phạm vi

- Thêm căn kiểu Sheet ở máy tính: dòng trống cuối bảng, dán dưới đáy, nhân bản căn cùng toà (hàng 12b, chủ kho 29/11).
- Lấy ảnh và chủ nhà của lần chào trước (kho ảnh hàng 15, chủ nhà hàng 13 — hàng nào vào sau thì nối); luật «Sẵn sàng bán»
  (hàng 15 làm chủ, hàng 12 chỉ hiện danh sách của nó).
- Thêm nhiều căn một lần (hàng 11 nhập tệp); ghi vào Danh mục chung; sửa căn chờ ở màn thêm (7e có màn lớp riêng); gỡ căn
  tạo nhầm (18b); đưa lên bán (15); khoá giá trị (3h lát B).
