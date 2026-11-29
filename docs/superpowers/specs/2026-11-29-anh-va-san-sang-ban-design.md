# Ảnh và Sẵn sàng bán — thiết kế (hàng 15)

Hồ sơ: `_acceptance/anh-va-san-sang-ban/`. Ô cơ hội đã ký «build» (Manh Phan, 15/11/2026). Hạng T3 (bảng mới, quyền, kho
ảnh). Dựng trên hàng 10 (Bảng hàng dữ liệu thật), 3b (hồ sơ căn đầy đủ), 3g (sửa pháp lý, tình trạng sử dụng). Hàng 16
(gửi link) đứng trên hàng này: link chỉ mang căn Sẵn sàng bán và ảnh ngăn Gửi được.

## Mục tiêu

Đầu chủ giữ ảnh của căn ở hồ sơ căn thay vì trong Zalo cá nhân: tải lên, xem, đặt ảnh bìa, gỡ. Căn chỉ thành Đang bán
(«Sẵn sàng bán») khi đủ điều kiện, và luật ấy là một luật ở máy chủ cho mọi cửa vào Đang bán — để hàng 16 tin được rằng
căn Đang bán là căn gửi được.

## Lời chủ kho đã có (không hỏi lại)

27/11, tại phiên BH, nguyên văn «Theo A cộng C» (LUAT đợt nen, mục «Hàng 15 … lời chủ kho trước Cổng Phạm vi»):

- (A) ảnh bìa và dải ảnh nhỏ ở đầu ngăn chi tiết để xem; bấm thì mở xem toàn màn, vuốt qua lại;
- (C) mục «Hình ảnh» ở thân ngăn để quản lý theo quyền; Nội bộ chỉ Đầu chủ giữ căn và Trưởng nhóm thấy, chặn ở dữ liệu;
- căn chưa có ảnh: ô thấp «Chưa có ảnh» (kèm «Tải ảnh» khi có quyền), không đẩy số liệu xuống;
- thẻ điện thoại hiện ảnh bìa vào ô xám đang chờ; lưới KHÔNG thêm cột ảnh ở MVP.

## Hiện trạng trong mã

- Chưa có ảnh ở đâu cả. `UnitSummary` (`src/modules/listings/ui/listing-record.tsx`) đã có chỗ `photo` / `noPhoto`; thẻ
  điện thoại đã chừa ô xám.
- Chưa có luật Sẵn sàng bán. Chưa đủ để rao → Đang bán chỉ kiểm quyền `activateListing` (`edit-rules.ts`,
  `listings-http.ts`). `completeness()` (`record.ts`) đếm năm phần để hiện «Mức đủ thông tin» — nó không phải điều kiện
  lên bán và hàng này không đổi nó.
- Danh bạ (Unit, Stack) chưa có ảnh hay mặt bằng.

## Phương án

### 1. Ảnh thuộc căn của sàn (Hỏi-6)

Bảng `unit_photos` có `company_id`, trỏ căn của sàn: `upi` (căn danh mục) hoặc `pending_unit_id` (căn chờ khớp), đúng một
trong hai. Mọi lần chào của sàn trên căn ấy cùng thấy một bộ ảnh; chào lại lần 2 không phải tải lại. Sổ đỏ chụp ở ngăn Nội
bộ là giấy của căn, không của lần chào. Lệch RESO (`Media` gắn `Property`) có chủ ý, như Quỹ hàng ADR-0014 — ghi ở glossary.
Lối khác: gắn ảnh vào lần chào (`listing_id`) — đơn giản hơn một cột, nhưng chào lại thì mất ảnh.

Căn chờ khớp được khớp vào căn danh mục (hàng `matchPendingUnits`) thì ảnh đi theo, nối sau ảnh của căn đích; căn đích đã có
bìa thì giữ bìa của nó; vượt 30 ảnh vẫn giữ đủ (giới hạn chỉ chặn lần tải mới): một câu UPDATE trong cùng giao dịch
khớp — có bài kiểm. «Gắn sang căn khác» (hàng 12) KHÔNG mang ảnh theo: ảnh là ảnh của căn cũ.

### 2. Hai ngăn: Gửi được · Nội bộ (Hỏi-3)

- **Gửi được** — ảnh căn để gửi khách; ảnh bìa chọn trong ngăn này.
- **Nội bộ** — sổ, hợp đồng, giấy tờ chủ nhà. Không bao giờ ra trang khách (SP-4), không là ảnh bìa.
- «Từ danh mục» (ngăn thứ ba của Quỹ hàng) chưa có gì để hiện vì Danh bạ chưa có ảnh; mở lại khi Danh bạ có mặt bằng.

Chuyển một ảnh giữa hai ngăn: có, vì chụp nhầm sổ vào Gửi được là ca thật. Chuyển SANG Gửi được hỏi xác nhận một chạm «Ảnh
này sẽ gửi được cho khách» — đó là bước duy nhất đưa giấy tờ tới trang khách (phản biện P0-2a). Chuyển sang Nội bộ không hỏi.

### 3. Ai thấy, ai làm gì (Hỏi-3)

| Việc                          | Đầu chủ giữ căn | Trưởng nhóm | Đầu chủ khác, Đầu khách | Quản trị sàn (không vai khác) |
| ----------------------------- | --------------- | ----------- | ----------------------- | ----------------------------- |
| Xem ngăn Gửi được             | có              | có          | có                      | có (chỉ đọc, như Bảng hàng)   |
| Xem ngăn Nội bộ               | có              | có          | không                   | không                         |
| Tải, gỡ, đặt bìa, chuyển ngăn | có              | có          | không                   | không                         |
| Bấm «Sẵn sàng bán»            | có              | có          | không                   | không                         |

«Giữ căn» = là Đầu chủ của lần chào mở mới nhất trên căn, còn vai Đầu chủ. Căn chưa ai giữ (hay lần chào mới nhất đã đóng):
Nội bộ chỉ Trưởng nhóm thấy; Đầu chủ nào cũng tải được vào Gửi được, như own scope của `activateListing` (phản biện
P0-2b). Đổi người giữ thì người cũ mất Nội bộ ngay lần đọc kế. Luật xem Nội bộ sống ở MỘT hàm cơ sở dữ liệu `app.can_see_unit_internal(...)`, luật theo
dòng của bảng ảnh và byte dựa vào nó; mô-đun có bản TypeScript cùng bảng ca để giao diện ẩn nút (bảng ca viết trước,
một tệp JSON hai bên cùng đọc). Hành động mới trong `ontology/actions.yaml`: `viewUnitPhotos`, `viewInternalPhotos`,
`manageUnitPhotos` — scope `{ ListAgent: own, TeamLead: company }` cho hai cái sau.

### 4. Nơi giữ byte (Hỏi-1, khó đảo)

Theo Quỹ hàng ADR-0014, chép phần dùng được:

- Bản thật: Supabase Storage của chính hai dự án Supabase đang có (`onehub-inventory-thu`, `onehub-inventory`), bucket
  riêng tư `unit-photos`, đường `<company_id>/<photo_id>/<original|thumb>`. Máy chủ đọc dòng ảnh qua `withCompany` (luật
  theo dòng quyết ai thấy) rồi mới ký link GET sống 60 giây; ngăn Nội bộ trả `Cache-Control: private, no-store`.
- Khoá hẹp nhất: khoá S3 của Storage (chỉ chạm Storage). Chủ kho tạo khoá và bucket, đặt bằng `make dat-khoa`; máy không
  giữ giá trị. Chỉ một tệp của mô-đun đọc khoá; bài quét đỏ khi tệp khác đọc.
- Máy dev, CI, lượt chấm: byte trong bảng `unit_photo_files` (cùng luật theo dòng) — không cần khoá. Bản thật thiếu khoá
  thì mục ảnh báo «Kho ảnh chưa sẵn sàng» và phần còn lại của hồ sơ chạy bình thường.
- Không giữ bản ảnh trên máy người dùng (chưa có ngoại tuyến).

Lối khác: byte trong Postgres cả ở bản thật — không khoá mới, nhưng phình đĩa 8 GB của gói và bản sao lưu.

### 5. Tải lên

- Kéo thả, chọn tệp, dán (Ctrl+V) trên máy tính; chọn ảnh hoặc chụp trên điện thoại (Hỏi-5). Chia sẻ thẳng từ app Zalo vào
  căn để sau: cần cài ứng dụng lên màn hình chính.
- Vercel chặn thân yêu cầu trên 4,5 MB (Quỹ hàng gặp: ảnh trên 4,5 MB bị chặn mà không báo). Nên trình duyệt thu nhỏ trước
  khi gửi: cạnh dài ≤ 2048 px, JPEG/WebP ≤ 2 MB, cộng bản nhẹ 480 px; mỗi ảnh một yêu cầu.
- Máy chủ xét byte đầu tệp (JPEG, PNG, WebP), không xét đuôi tên; sai loại hay quá cỡ thì từ chối từng tệp kèm tên tệp,
  tệp khác trong lô vẫn vào. Không ảnh nào hỏng im lặng: mỗi tệp kết thúc ở «đã lưu» hoặc «không lưu — lý do».
- Tối đa 30 ảnh mỗi ngăn mỗi căn, chặn lần tải mới (nói ra khi chạm). Các con số 2048 px, 30 ảnh, link 60 giây là Hỏi-8.
- Nhiều tệp tải song song: máy chủ xếp thứ tự và chọn bìa trong một giao dịch có khoá trên căn, nên ba ảnh cùng lúc vào
  căn trống ra đúng một bìa và thứ tự không trùng.

### 6. Ảnh bìa, thứ tự, gỡ

- Ảnh Gửi được đầu tiên tự thành ảnh bìa. «Đặt làm ảnh bìa» đổi bìa. Gỡ ảnh bìa thì ảnh Gửi được kế tiếp thành bìa.
- Thứ tự = lúc tải lên, ảnh bìa đứng đầu. Không kéo đổi thứ tự ở bản đầu (Hỏi-4).
- «Gỡ ảnh» hỏi xác nhận; gỡ là xoá hẳn byte (bản gốc và bản nhẹ), giữ dòng ảnh đánh dấu đã gỡ và người, lúc gỡ — không còn
  hiện ở đâu. Không có thùng rác (Hỏi-1 gộp: đây là xoá dữ liệu).

### 7. Sẵn sàng bán (Hỏi-2)

Luật thuần trong `src/modules/listings/index.ts`: `readyToList(listing) → { ready, missing[] }`. Điều kiện:

1. có giá chào (`ListPrice`);
2. có điều kiện phí (`FeeInclusion`: Bao phí hay Không bao phí);
3. có pháp lý (`legalStatus`, chữ không rỗng);
4. có tình trạng sử dụng (`occupantType`).

Căn cứ: lộ trình hàng 15 «pháp lý và tình trạng sử dụng mà điều kiện Sẵn sàng bán đòi thì điền ở hàng 3g»; Quỹ hàng
`san-sang-ban` AC-2 (giá, điều kiện phí, pháp lý, tình trạng sử dụng). Mã căn luôn có (lần chào nào cũng gắn căn).

Luật giữ đúng khi đang bán (cùng Hỏi-2): lần chào Đang bán mà lệnh sửa xoá một điều kiện thì bị từ chối `not-ready`, căn
giữ nguyên — không tự lùi trạng thái âm thầm. Căn đã Đang bán từ trước hàng này mà thiếu điều kiện: không lùi; thẻ Cổng
Bằng chứng báo số căn như vậy trên bản thử và bản thật (đọc chỉ).

Ảnh: KHÔNG đòi (khuyến nghị Hỏi-2). Quỹ hàng chặn khi thiếu ảnh thì mọi căn chuyển từ Sheet kẹt ngay bước đầu và phải gỡ
lại (`anh-khong-chan-ban`). Căn Đang bán chưa có ảnh vẫn hiện «Chưa có ảnh» ở hồ sơ.

Một luật, mọi cửa (AGENTS.md: «Every business rule should live in exactly one place»): cửa ghi của máy chủ
(`PATCH /api/v1/listings/[id]`, trình sửa ô Trạng thái ở Bảng hàng, nút «Sẵn sàng bán», nhập tệp) đều gọi `readyToList`
trước khi cho vào Đang bán. Thiếu thì từ chối với mã `not-ready` và danh sách thiếu. Nhập tệp: dòng tệp ghi «Đang bán» mà
thiếu thì giữ Chưa đủ để rao kèm dấu cần người — đúng đường hàng 11 đã có cho nấc không cho đi.

Nút «Sẵn sàng bán» ở hồ sơ căn của lần chào Chưa đủ để rao (và Tạm giữ — cũng vào Đang bán được theo bảng nấc), chỉ hiện
cho người có `activateListing` trên căn ấy. Bấm: thiếu → danh sách «Còn thiếu» liệt đúng điều thiếu, mỗi điều trỏ tới ô sửa
trong hồ sơ; đủ → đúng một lệnh đổi trạng thái. Đổi căn thì danh sách «Còn thiếu» của căn trước biến mất (lỗi Quỹ hàng).

### 8. Cửa ra cho trang khách (SP-4)

Hàm `publicPhotosOf(company, unit)` ở `server.ts` trả ảnh Gửi được (link ký), không bao giờ Nội bộ — dựng từ luật che,
không lọc ở giao diện. Hàng 16 dùng nó; hàng này có bài kiểm trên chính hàm ấy.

## Thứ tự và phụ thuộc

Mã chạm `src/modules/listings/**` (ngăn hồ sơ, Bảng hàng, cửa ghi) và cần migration mới: chờ 3h (#137) vào main, số
migration do G cấp: hàng này nhận 024. Phần Cổng Phạm vi làm ngay.

## Áp khi dựng thật (G-2911-39, sổ đối chiếu màn của đợt)

- Thứ tự dựng (chủ kho G-2911-42, nguyên văn «Chuẩn hoá đi trước»): sau khi #137 (3h) vào main, làm trước phần không
  màn — nơi lưu ảnh và quyền đọc, luật Sẵn sàng bán, cửa máy chủ, migration 024, bài cách ly. Phần màn trên hồ sơ căn
  (ảnh bìa, dải ảnh, vùng tải ảnh, nút «Sẵn sàng bán», khung «Còn thiếu») chờ VP10 lát 2 `khung-luoi-va-ngan-chi-tiet-2`
  (khuôn hồ sơ căn, dãy K) vào main, rồi cắm vào khe của khuôn ấy. Khuôn hồ sơ căn do VP10 lát 2 làm chủ (thay ý cũ «do
  3c quyết»); câu «mỗi khung nhìn chỉ một nút chính» (chạm nút «Sẵn sàng bán») hỏi chủ kho ở Cổng Phạm vi của VP10 lát 2.
  Bản mẫu của hàng này chỉ để duyệt phạm vi, không chốt chỗ.
- Thẻ căn điện thoại và lớp xem ảnh lớn (ngoài hồ sơ căn): dùng khối có sẵn trong kho; cần khối mới thì hỏi giám sát.
- Hàng này là chủ hai khối mới: vùng tải ảnh và dải ảnh. Dựng thành khối có dòng `design/intake.yaml` (ho_so =
  `anh-va-san-sang-ban`).
- Khung tự vẽ trong bản mẫu (vùng thả nét đứt, ô cảnh báo viền vàng, nền xám của ô «Chưa có ảnh»…) không vào mã thật.
  Ô «Còn thiếu» là cảnh báo trong một phần màn; kho mới có `ScreenBanner` cấp màn — hỏi giám sát trước khi dựng một khối
  cảnh báo mới.

## Ngoài phạm vi

- Gửi link, trang khách (hàng 16) — hàng này chỉ dựng cửa `publicPhotosOf` và bài của nó.
- Ngăn «Từ danh mục», ảnh mặt bằng của Danh bạ.
- Kéo đổi thứ tự (nếu Hỏi-4 giữ khuyến nghị), chia sẻ từ app Zalo, chụp liên tiếp nhiều ảnh trong app.
- Số ảnh tối thiểu do sàn đặt (Quỹ hàng có): chỉ làm khi Hỏi-2 chọn «đòi ảnh».
- Cột ảnh trên lưới (chủ kho 27/11).
- Ảnh khi ngoại tuyến.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Bảng hàng → bấm một căn → ngăn hồ sơ căn mở cạnh bảng → đầu ngăn «Chưa có ảnh · Tải ảnh» → chọn/kéo/dán 3 ảnh
  → từng ảnh hiện «đang tải» rồi vào ngăn Gửi được, ảnh đầu thành ảnh bìa ở đầu ngăn → bấm «Sẵn sàng bán» → căn thành Đang
  bán, nút biến mất, ô Trạng thái trên lưới đổi theo (điểm ra: vẫn ở hồ sơ căn).
- Biên: căn chưa có ảnh; người xem không có quyền (không thấy nút, không thấy ngăn Nội bộ); căn chạm 30 ảnh; Đầu khách
  chỉ thấy ngăn Gửi được; điện thoại: thẻ căn hiện ảnh bìa, hồ sơ toàn màn.
- Lỗi & quay lại: tệp PDF hay HEIC không đọc được → dòng lỗi dưới ô tải kèm tên tệp, ảnh khác vẫn vào; mất mạng giữa
  chừng → ảnh ấy «không lưu — thử lại», nút «Thử lại»; «Sẵn sàng bán» thiếu → danh sách «Còn thiếu», bấm một điều thì nhảy
  tới ô sửa; máy chủ từ chối vì người khác vừa đổi trạng thái → báo và tải lại trạng thái.

### 2. Kiểm kê màn

| Màn                                        | MỘT việc của màn                            | Vào từ / ra tới                         |
| ------------------------------------------ | ------------------------------------------- | --------------------------------------- |
| Inventory (inventory) — ngăn hồ sơ căn     | Xem và quản lý ảnh của căn, đưa căn lên bán | từ một dòng Bảng hàng / về Bảng hàng    |
| Inventory (inventory) — thẻ căn điện thoại | Nhận ra căn bằng ảnh bìa                    | từ danh sách thẻ / tới hồ sơ căn        |
| Xem ảnh toàn màn (lớp phủ)                 | Xem lớn và vuốt qua các ảnh của một ngăn    | từ dải ảnh hay lưới ảnh / đóng về hồ sơ |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                          | Màn       | Hiển thị gì                                                                                                 | Người làm gì tiếp           |
| ----------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------- | --------------------------- |
| ST-inventory-photos-empty           | Inventory | Ô thấp «Chưa có ảnh» ở đầu ngăn; có quyền thì kèm nút «Tải ảnh»                                             | Tải ảnh, hoặc làm việc khác |
| ST-inventory-photos-uploading       | Inventory | Ô ảnh mờ kèm vòng tải và tên tệp trong ngăn đang tải                                                        | Chờ; tải tiếp ảnh khác      |
| ST-inventory-photos-file-error      | Inventory | Dòng lỗi «<tên tệp>: không phải ảnh JPEG, PNG hay WebP» hay «… quá lớn»                                     | Chọn tệp khác               |
| ST-inventory-photos-upload-failed   | Inventory | Ô ảnh «Không lưu được — Thử lại»                                                                            | Thử lại, hoặc gỡ ô          |
| ST-inventory-photos-full            | Inventory | «Ngăn này đã đủ 30 ảnh», nút Tải ảnh tắt kèm lý do                                                          | Gỡ bớt ảnh                  |
| ST-inventory-photos-store-missing   | Inventory | «Kho ảnh chưa sẵn sàng» thay cho mục ảnh; phần còn lại của hồ sơ chạy                                       | Báo quản trị                |
| ST-inventory-photos-internal-hidden | Inventory | Người không được xem Nội bộ: mục «Hình ảnh» chỉ có ngăn Gửi được, không có dấu ngăn thứ hai                 | —                           |
| ST-inventory-ready-missing          | Inventory | Sau «Sẵn sàng bán»: khung «Còn thiếu» liệt từng điều (Giá chào, Điều kiện phí, Pháp lý, Tình trạng sử dụng) | Bấm một điều để tới ô sửa   |
| ST-inventory-ready-done             | Inventory | Trạng thái thành Đang bán, nút «Sẵn sàng bán» biến mất, ô Trạng thái trên lưới đổi theo                     | —                           |
| ST-inventory-ready-rejected         | Inventory | Máy chủ từ chối (người khác vừa đổi): «Trạng thái đã đổi, đã tải lại»                                       | Xem lại rồi bấm lại         |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Tải: nhận nhiều tệp một lần; thu nhỏ trên máy (cạnh dài ≤ 2048 px); mỗi tệp một yêu cầu; tệp sai loại không chặn tệp
  khác.
- Ngăn mặc định khi tải là ngăn đang mở; ngăn Nội bộ chỉ hiện với người được xem.
- Xem toàn màn: phím ← → và Esc; vuốt trên điện thoại; tiêu điểm trả về ảnh vừa mở khi đóng.
- Nút ở đầu mục «Hình ảnh» theo chuẩn nút chỗ 5 (một nút chính «Tải ảnh», lệnh trên từng ảnh ở nút «…»: Đặt làm ảnh bìa ·
  Chuyển sang Nội bộ/Gửi được · Gỡ ảnh).
- Khổ 360–1440, sáng và tối. Điện thoại: dải ảnh nhỏ cuộn ngang, ảnh bìa tỉ lệ 4:3.

### 5. Xuất xứ component

| Component                                                                | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                                |
| ------------------------------------------------------------------------ | --------------------------------- | -------------------------------------------------------------- |
| ReUI `c-file-upload-*` (vùng thả tệp, lưới ảnh có ảnh bìa)               | dùng                              | khối miễn phí đúng việc tải ảnh có ảnh bìa                     |
| ReUI khối «Stock Planner» `solution-inventory-7` (ảnh lớn + dải ảnh nhỏ) | ghép                              | đầu ngăn lối A; Quỹ hàng đã chọn — xem ứng viên ở Cổng Phạm vi |
| shadcn `Tabs` (Gửi được · Nội bộ)                                        | dùng                              | hai ngăn                                                       |
| shadcn `Dialog` (xem toàn màn, xác nhận gỡ)                              | dùng                              | lớp phủ có bẫy tiêu điểm                                       |
| `RecordPanel` / `UnitSummary` (`listing-record.tsx`)                     | mở rộng                           | chỗ `photo` đã chừa sẵn                                        |
| Khung «Còn thiếu»                                                        | ghép (Alert + danh sách liên kết) | không có khối riêng                                            |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: luồng hiển nhiên — ảnh và nút lên bán sống trong hồ sơ căn mở cạnh Bảng hàng (khuôn đã chốt của 3a/3b, ADR-0033
họ màn danh sách khung); không tra thêm.

### 7. Thẻ việc

| Trường     | Giá trị                                                           |
| ---------- | ----------------------------------------------------------------- |
| Ai dùng    | Đầu chủ (Trưởng nhóm cùng quyền; Đầu khách chỉ xem ngăn Gửi được) |
| Việc chính | Đưa ảnh căn từ Zalo vào hồ sơ căn và đưa căn đủ điều kiện lên bán |
| Tần suất   | mỗi ngày nhiều lần                                                |
| Số bản ghi | hàng trăm trở lên (căn); vài chục ảnh mỗi căn                     |
| Thiết bị   | cả hai                                                            |

<!-- UX-SPEC-TEMPLATE>>> -->
