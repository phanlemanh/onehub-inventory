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

Khung (chủ kho 29/11, chốt lối A rồi «Nhận» khuôn bản nháp và luật trường T1–T10, LUAT G-2911-112): «Thêm căn» mở
ngăn hồ sơ ở dạng BẢN NHÁP — một trạng thái của khuôn hồ sơ căn, không còn hộp giữa màn. Đầu ngăn «Căn mới» + nhãn «Bản
nháp», chỉ còn Đóng; tóm tắt của hồ sơ (trạng thái trái, giá phải, dòng «dự án · loại hình») tự điền khi chọn căn; phần
«Căn» có dòng «Mã căn» là ô có gợi ý và, khi đã chọn, các dòng đọc của căn (toà, tầng, diện tích…) ngay dưới ô; phần «Lần
chào đang mở» có hai dòng «Đầu chủ», «Giá chào»; đáy đúng một nút «Thêm căn». Đóng bản nháp đã gõ thì hộp xác nhận X1 của
kho hỏi «Bỏ bản nháp này?». Trạng thái bản nháp của khung, luật trường T1–T10 và khối ô có gợi ý là của lát chuẩn hoá
«khuôn Tạo mới và luật trường» (dãy K, sau VP10 lát 2); hàng 12 DÙNG chúng, không dựng chúng.

1. **Tra mã căn** (một luật, hai chỗ dùng: bản nháp và «Gắn sang căn khác»): gõ mã → máy chủ tra bằng luật tra mã đã có
   (`src/modules/catalog/resolve.ts`: mã riêng của sàn → mã gốc của Danh mục → bộ đọc toà · tầng · trục) và trả các căn
   khớp kèm toà, tầng, mã căn, diện tích và Loại hình theo Danh mục, cùng căn chờ khớp đang dùng của sàn có đúng mã ấy.
   Mỗi kết quả nói căn đã có lần chào đang mở trong sàn hay chưa. Một căn → chọn sẵn; nhiều căn (một mã ở ba toà) →
   người chọn trong danh sách gợi ý; không có → lối «Tạo căn tay» với mã điền sẵn. Cửa đọc mới:
   `GET /api/v1/catalog/units?code=` (thao tác `readCatalog`, đã có).
2. **Thêm căn**: bản nháp nhận ba giá trị — mã căn (ô có gợi ý), người giữ căn (Đầu chủ: chính mình, hiện như chữ đọc
   kèm một dòng mô tả; Trưởng nhóm: ô chọn Đầu chủ ở đúng dòng ấy), giá chào (không bắt buộc, kiểm bằng luật giá của hàng
   4). «Thêm căn» → `POST /api/v1/listings` gọi `createListings` của `src/modules/listings/create.ts` trong `withCompany`,
   trạng thái «Chưa đủ để rao», không có lần nhập. Xong: cùng ngăn thành hồ sơ của căn (tóm tắt đứng yên, các phần đầy
   dần), Bảng hàng có dòng mới. Hỏi-1 (Cổng Phạm vi) quyết số giá trị.
3. **Tạo căn tay**: hai dòng thêm trong phần «Căn» — toà, căn (chữ, không bắt buộc). Lưu → một dòng
   `company_pending_units` (mã giữ nguyên văn, ≤80 ký tự) và một lần chào trên căn chờ ấy, cùng một giao dịch; mã trùng
   căn chờ đang dùng của sàn thì dùng lại căn chờ ấy. Danh mục không đổi dòng nào. Diện tích, phòng ngủ, hướng… của căn
   chờ là giá trị riêng của tin rao, sửa trong hồ sơ theo luật 3h (không có chỗ lưu thứ hai trên căn chờ).
4. **Từ chối**: căn (hay căn chờ) đã có lần chào đang mở trong sàn → «<mã căn> đã có tin đang mở» kèm «Mở hồ sơ» ngay dưới
   ô mã; không gì được ghi. Máy chủ kiểm lại lúc ghi (hai người thêm cùng lúc: người sau nhận câu ấy, mã 409).
5. **Gắn sang căn khác**: lệnh trong «…» đầu hồ sơ căn mở ô tìm mã căn (cùng luật tra, cùng khối ô có gợi ý), chọn căn Y →
   `PATCH /api/v1/listings/<id>` `{ field: "unit", upi }` của 3h. Tin đang trỏ một căn chờ gắn được sang căn của Danh
   mục: liên kết căn chờ đóng (`open = false`), liên kết căn mở, căn chờ giữ nguyên (vẫn khớp được về sau). Lưới không có
   lệnh này (luật AC-10 của 3h). «Thêm căn khác» cũng nằm trong «…» đầu hồ sơ (khe `record-more`, chủ là hàng 12).
6. **Quyền**: Đầu chủ thêm cho mình (`createListing: own`), Trưởng nhóm cho cả sàn; tạo căn chờ cần `addCompanyLayer`
   (hai vai ấy có). Đầu khách, Quản trị sàn không thấy nút (bộ nút theo quyền của hàng 9e) và cửa trả 403. Không migration.
7. **Mô hình nghiệp vụ**: thêm cửa API cho `createListing`; thuật ngữ `Catalog` (Danh mục) vào glossary; lưới vòng đời —
   PendingUnit «thêm» = `addCompanyLayer`, Unit «thêm» = «không» (Hỏi-2).
8. **Cảnh báo trùng trước khi tạo căn tay** (chủ kho, 29/11 «Đưa vào hàng 12»): tra mã không ra căn nào thì máy chủ trả
   tới 5 căn «gần đúng» — căn của Danh mục và căn chờ đang dùng của sàn có mã, sau khi chuẩn hoá (chữ hoa, bỏ khoảng
   trắng, chấm, gạch), cách mã đã gõ đúng một ký tự (thêm, bớt, thay hay đổi chỗ hai ký tự liền nhau). «Có phải căn này?»
   là một NHÓM có tiêu đề trong chính danh sách gợi ý của ô mã (không hộp riêng), chọn được như kết quả thường; dòng cuối
   nhóm là lối phụ «Không phải — tạo căn tay». Đây là cảnh báo, không chặn. Luật «gần đúng» sống một chỗ cạnh luật tra
   mã (`src/modules/catalog`).
9. **Lấy lại thông tin lần chào trước**: căn (hay căn chờ) đã chọn có lần chào đã đóng trong sàn («Đã bán», «Đã rút») thì
   phần «Các lần chào» của bản nháp hiện lần ấy và ô đánh dấu «Lấy lại thông tin lần chào trước» — bật sẵn khi lần ấy là «Đã
   rút», tắt sẵn khi là «Đã bán» (chủ kho, Cổng 1.5, 29/11); khi ô bật, giá chào điền sẵn vào ô giá (sửa được). Lưu thì lấy bốn chi tiết của 3g (pháp lý, nội thất, tài chính, tình trạng sử dụng), giá
   trị trường riêng của sàn, và giá trị riêng của tin rao theo 3h (diện tích, tầng, phòng ngủ, hướng, loại hình) của lần
   đã đóng gần nhất; lần ấy không đổi gì (luật `details-locked-when-closed`). Tắt ô đánh dấu → lần chào mới trống như
   thường. Không lấy: trạng thái (luôn «Chưa đủ để rao»), người giữ, ảnh (kho ảnh hàng 15), chủ nhà (hàng 13 — hàng nào
   vào sau thì nối), lịch sử (sổ của 3c). Phần 8 là của khung: ô đánh dấu đi qua một khe mà lát chuẩn hoá mở trong phần
   8 (chủ khe là hàng 12), không dựng thẳng vào tệp khung.
10. **Lưu xong, phần «Còn thiếu» liệt đúng lần chào vừa thêm**: phần «Sẵn sàng bán / Còn thiếu» nằm ở đúng chỗ khuôn hồ sơ
    căn đã duyệt đặt (phần thứ tư); luật là của hàng 15, bấm một mục dùng hành vi 3h đã có. Hàng 12 không thêm vùng,
    không dời phần, không viết luật: phần của hàng 12 chỉ là một bài kiểm nối. Hàng 15 chưa vào main lúc hàng 12 chấm thì
    ghi «chờ nối», hàng 15 nối khi vào; hàng 12 không chờ.

Ràng buộc gộp: phần mã chạm `src/modules/listings/**` chờ 3h (#137, đã vào main). Phần màn (bản nháp, ô có gợi ý, «…» đầu
hồ sơ) chờ VP10 lát 2 và lát chuẩn hoá «Tạo mới» vào main. Bản bấm được của Cổng Phạm vi: `/proto/tao-moi-a` (lối A theo
luật trường); `/proto/them-can` là bản hộp cũ, giữ để đối chiếu.

## Luật sản phẩm

- SP-1: mọi đọc ghi qua `withCompany`; căn chờ và lần chào mới mang khoá sàn; bài cách ly thêm ca «sàn B không thấy căn
  chờ và tin sàn A vừa thêm, không gắn được tin sàn A».
- SP-3: không chạm. SP-4: không chạm trang khách — lần chào mới «Chưa đủ để rao» không gửi được.

## Xem trước rồi ghi (G-2811-101)

Bản nháp là bước xem trước: mọi giá trị bản nháp đã nhận phải được ghi hoặc giữ có lý do. Ma trận viết trước, mỗi ô một dòng
so với bản ghi đọc lại:

| Giá trị bản nháp nhận        | Ghi vào                                                                                                  | Giữ có lý do khi                                       |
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

- Suôn sẻ: Bảng hàng → «Thêm căn» (đầu màn) → ngăn hồ sơ mở ở dạng bản nháp, con trỏ ở ô mã → gõ mã → một căn khớp, chọn
  sẵn; tóm tắt và các dòng đọc của phần «Căn» tự điền → (Trưởng nhóm chọn Đầu chủ) → giá chào → «Thêm căn» → cùng ngăn
  thành hồ sơ của căn mới, dòng mới trên Bảng hàng (điểm ra: hồ sơ căn mới, ngăn không đổi chỗ).
- Biên: một mã ở nhiều toà → danh sách gợi ý để chọn; căn đã có tin mở → từ chối kèm «Mở hồ sơ»; không khớp → nhóm «Có
  phải căn này?» trong danh sách gợi ý, dòng cuối «Không phải — tạo căn tay» với mã điền sẵn; mã trùng căn chờ của sàn →
  kết quả là căn chờ ấy (nhãn «căn chờ khớp»); căn có lần chào đã đóng → phần «Các lần chào» với ô «Lấy lại thông tin lần
  chào trước» bật sẵn.
- Sau khi lưu: cùng ngăn, tóm tắt đứng yên, các phần đầy dần; phần «Còn thiếu» của khuôn hồ sơ (luật hàng 15) liệt đúng
  lần chào vừa thêm; «Thêm căn khác» trong «…» đầu hồ sơ.
- Lỗi & quay lại: mất mạng hay máy chủ lỗi khi tìm → «Chưa tìm được» + Thử lại, chữ đã gõ còn nguyên; lỗi một giá trị →
  dưới ô, thẳng cột giá trị; lỗi khi lưu → một dòng ngay trên nút đáy + Thử lại, mọi ô giữ nguyên; Đóng hay Esc khi chưa gõ
  gì → đóng ngay; đã gõ → hộp X1 «Bỏ bản nháp này?».

### 2. Kiểm kê màn

| Màn                                  | MỘT việc của màn                       | Vào từ / ra tới                                |
| ------------------------------------ | -------------------------------------- | ---------------------------------------------- |
| Inventory (inventory)                | Thêm một căn vào Bảng hàng bằng mã căn | nút «Thêm căn» ở đầu màn / ngăn hồ sơ bản nháp |
| Hồ sơ căn (inventory, ngăn chi tiết) | Bản nháp thành hồ sơ; gắn tin sang căn | bản nháp / hồ sơ của căn mới; «…» đầu hồ sơ    |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                       | Màn       | Hiển thị gì                                                                     | Người làm gì tiếp      |
| -------------------------------- | --------- | ------------------------------------------------------------------------------- | ---------------------- |
| ST-inventory-them-can-trong      | inventory | Bản nháp «Căn mới», ô mã trống với chữ gợi ý; tóm tắt chỉ có trạng thái         | gõ mã                  |
| ST-inventory-them-can-dang-tim   | inventory | Ô mã giữ chữ; sau 1 giây mới hiện «Đang tìm…» trong danh sách gợi ý             | chờ / gõ tiếp          |
| ST-inventory-them-can-mot-can    | inventory | Căn chọn sẵn; tóm tắt «dự án · loại hình»; dòng đọc toà, tầng, diện tích dưới ô | điền giá, «Thêm căn»   |
| ST-inventory-them-can-nhieu-can  | inventory | Danh sách gợi ý có các căn khớp, chưa chọn                                      | chọn một căn           |
| ST-inventory-them-can-da-co-tin  | inventory | «<mã> đã có tin đang mở» + «Mở hồ sơ» dưới ô mã; «Thêm căn» tắt                 | mở hồ sơ / gõ mã khác  |
| ST-inventory-them-can-khong-thay | inventory | Danh sách gợi ý: «Danh mục chưa có căn <mã>» + «Tạo căn tay»                    | tạo căn tay / sửa mã   |
| ST-inventory-them-can-gan-dung   | inventory | Nhóm «Có phải căn này?» trong danh sách gợi ý + dòng «Không phải — tạo căn tay» | chọn căn / tạo căn tay |
| ST-inventory-them-can-lan-truoc  | inventory | Phần «Các lần chào»: lần đã đóng + ô «Lấy lại thông tin lần chào trước» bật     | giữ / tắt, «Thêm căn»  |
| ST-inventory-them-can-can-tay    | inventory | Phần «Căn»: mã (điền sẵn), toà, căn; giá chào                                   | «Thêm căn»             |
| ST-inventory-them-can-dang-luu   | inventory | Nút «Đang thêm…», ô khoá                                                        | chờ                    |
| ST-inventory-them-can-loi        | inventory | Dòng lỗi ngay trên nút đáy + «Thử lại»; lỗi giá dưới ô; mọi ô giữ nguyên        | thử lại / đóng         |
| ST-inventory-them-can-can-mang   | inventory | «Cần mạng để thêm căn», «Thêm căn» tắt                                          | nối mạng               |
| ST-inventory-them-can-bo-nhap    | inventory | Hộp X1 «Bạn chắc muốn bỏ bản nháp?» với «Bỏ bản nháp» và «Thôi»                 | bỏ / ở lại             |
| ST-inventory-gan-can-chon        | inventory | Ô tìm trong hồ sơ, căn hiện tại ghi rõ                                          | chọn căn Y             |
| ST-inventory-gan-can-tu-choi     | inventory | «<mã Y> đã có tin đang mở», hồ sơ không đổi                                     | gõ mã khác / huỷ       |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Mã căn: cắt khoảng trắng hai đầu, 1–80 ký tự; tìm sau 250 ms ngừng gõ; Enter chọn gợi ý đang sáng; ↑↓ đi giữa gợi ý.
- Giá chào: luật đọc giá của hàng 4 («4,65 tỷ», «950tr»); sai thì câu lỗi của hàng 4 ngay dưới ô.
- Toà, căn (căn tay): tối đa 80 ký tự mỗi ô.
- Bố cục trường theo luật trường T1–T10 của lát chuẩn hoá: nhãn trái cột 96 px dưới 768 px, 112 px từ 768 px; ô rộng hết
  cột giá trị; số theo vi-VN («110,4 m²»).
- Phím: «Thêm căn» mở bằng nút; con trỏ vào ô mã; Esc như Đóng (hỏi X1 khi đã gõ); Tab đi theo thứ tự dòng. Điện thoại
  360: bản nháp mở toàn màn như hồ sơ, nút «Thêm căn» ở đáy.
- Không ghi khi mất mạng (luật MVP: không ghi khi offline).

### 5. Xuất xứ component

| Component                        | Nấc  | Vì sao                                                                            |
| -------------------------------- | ---- | --------------------------------------------------------------------------------- |
| Ngăn hồ sơ ở trạng thái bản nháp | dùng | RecordPanel của kho (từ sheet-9); trạng thái nháp do lát chuẩn hoá «Tạo mới» dựng |
| Ô có gợi ý (mã căn)              | dùng | khối do lát chuẩn hoá chọn (ReUI Autocomplete hay Combobox); hàng 12 không chọn   |
| Chọn Đầu chủ                     | dùng | `ask-list-agent.tsx` của hàng 11, đặt ở dòng «Đầu chủ» theo T4                    |
| Ô giá                            | dùng | ô giá của sửa trên ô (hàng 4)                                                     |
| Hộp xác nhận «Bỏ bản nháp này?»  | dùng | hộp xác nhận X1 của kho (`useChange`)                                             |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: «Thêm căn» là một lệnh của màn Lưới (bản đồ khuôn `luoi`); bản nháp là một trạng thái của ngăn hồ sơ căn — chủ
kho chốt lối A và «Nhận» khuôn ngày 29/11.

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

- Trạng thái bản nháp của ngăn hồ sơ, luật trường T1–T10 và việc chọn khối ô có gợi ý (Autocomplete hay Combobox): lát
  chuẩn hoá «khuôn Tạo mới và luật trường» (dãy K, sau VP10 lát 2). Hàng 12 dùng chúng.
- Thêm căn kiểu Sheet ở máy tính: dòng trống cuối bảng, dán dưới đáy, nhân bản căn cùng toà (hàng 12b, chủ kho 29/11).
- Lấy ảnh và chủ nhà của lần chào trước (kho ảnh hàng 15, chủ nhà hàng 13 — hàng nào vào sau thì nối); luật «Sẵn sàng bán»
  (hàng 15 làm chủ, hàng 12 chỉ hiện danh sách của nó).
- Thêm nhiều căn một lần (hàng 11 nhập tệp); ghi vào Danh mục chung; sửa căn chờ ở màn thêm (7e có màn lớp riêng); gỡ căn
  tạo nhầm (18b); đưa lên bán (15); khoá giá trị (3h lát B).
