# Thiết kế — khuon-tao-moi-va-luat-truong (VP10-4, dãy D)

Lát chuẩn hoá thứ tư của họ VP10. Dựng trên khuôn hồ sơ căn VP10-2 đã ở main (@8f71564f, PR #147). Hàng 12 `them-can`
đứng chờ lát này cho ba thứ: bản nháp, ô tìm mã căn, thân hộp «Gắn sang căn khác» (thân hộp dùng luật trường của lát này).
Vì nằm trên đường găng: lát chỉ dựng khung và luật, không dựng nội dung nghiệp vụ của bản nháp.

## Nguồn đã được chủ kho nhận — không hỏi lại

| Lời | Ở đâu | Lát này làm thành |
| --- | --- | --- |
| «tôi muốn tạo một khuôn nhất quán trong luồng "tạo mới": Một Listing, Một contact (sau này), Tạo mới bất kỳ» (29/11) | G-2911-103 | khuôn bản nháp là trạng thái của khuôn hồ sơ, dùng lại được cho hồ sơ khác |
| Lối A: tạo trong ngăn hồ sơ ở dạng bản nháp (29/11) | G-2911-108 | AC-2, AC-3 |
| «Nhận» — bản nháp là một trạng thái của khuôn hồ sơ căn; mười luật trường T1–T10; T5 đã sửa (dòng dưới trạng thái là «dự án · loại hình», thuộc tính căn ở dòng đọc của phần Căn); khe mới ở phần 8 (29/11) | G-2911-112, bản rà TV mục 1, 2c, 4, 5 | AC-1, AC-3..AC-6, AC-9 |
| «Duyệt, tắt sẵn» cho «Lấy lại thông tin lần chào trước» khi lần trước «Đã bán» | hàng 12 | không thuộc lát này: giá trị mặc định do khe của hàng 12 |

## Ba câu cho Cổng Phạm vi (hai câu của lời giao, một câu giám sát thêm ở G-3011-22)

### Hỏi-1 · Ô tìm mã căn: ReUI Autocomplete hay Combobox

Hai khối dựng trên bản bấm được, cùng dữ liệu mẫu, cùng lúc, cùng khung (ảnh cả khung nhìn 1440×900 và 360×780, có Bảng
hàng phía sau): `_acceptance/khuon-tao-moi-va-luat-truong/evidence/ung-vien/`.

| | Lối «gõ tự do, gợi ý bên dưới» (ReUI Autocomplete, `c-autocomplete-8`) | Lối «chọn trong danh sách» (Combobox, `c-combobox-7`) |
| --- | --- | --- |
| Trông | y như ô nhập thường (T5) | ô nhập có mũi tên mở danh sách ở mép phải |
| Mã chưa có trong danh mục | chữ gõ giữ nguyên — hàng 12 tạo căn tay, hàng 12b mở bản nháp từ mã lạ | giá trị phải là một dòng của danh sách; chữ không khớp bị xoá khi rời ô, phải dựng lối riêng cho căn tay |
| Bấm mũi tên mở cả danh sách | không có | có — với hàng nghìn căn của một sàn, danh sách trọn không giúp ai |
| Nhóm «Có phải căn này?» | có tiêu đề nhóm | có tiêu đề nhóm |
| Trên ảnh 1440 | sáu mã, hộp thẳng mép ô | sáu mã, hộp thẳng mép ô, thêm cột dấu chọn — ngang nhau |
| Trên ảnh 360 | đủ sáu mã, dòng phụ gãy hai dòng | bốn mã rồi phải cuộn, dòng phụ gãy ba dòng |

**Khuyên: Autocomplete.** Căn cứ: T5 đã nhận («trông y như ô nhập thường»), và mã chưa có trong danh mục là lối thật của hàng
12 (căn tay) và 12b — Combobox buộc giá trị nằm trong danh sách nên phải vá thêm một lối. Đánh đổi: không có nút mở cả danh
sách để duyệt — người không nhớ mã phải gõ vài ký tự đầu. Đổi sau: rẻ (một khối dưới `src/components/candidate/`).

### Hỏi-2 · Cho sổ lỗi lọt `design/escapes.md` đi đường nhẹ như `wiki/**`, `docs/**`

**Khuyên: có.** Căn cứ: PR #146 (thêm 15 dòng sổ) bị lưới trước-gộp chặn vì sổ không nằm trong danh sách đường nhẹ
(`risk_tiers.t1_skip_globs` của `_acceptance/config.yaml`), nên thêm một dòng lỗi lọt tốn cả một hồ sơ và một cổng; sổ chỉ có
một dòng suốt 20 ngày. Sổ là văn bản ghi nhận, không phải mã chạy; luật «lỗi lọt về thiết kế đóng bằng máy» (G-2911-118) vẫn
đòi phép kiểm đỏ được ở hồ sơ đóng lỗi, không ở dòng sổ. Đánh đổi: một dòng sổ sai lời đi vào main không qua người soi; giám
sát vẫn đọc ở mỗi lượt gộp. Đổi sau: rẻ (một dòng cấu hình). Nếu chủ kho nói không: AC-8 bỏ vế «đường nhẹ», sổ vẫn vào cùng
PR này.

### Hỏi-3 · Luật trường đo trên mọi ô nhập của ngăn và hộp, hay chỉ ô của bản nháp (giám sát G-3011-22)

Luật trường là bề mặt chung, không riêng «Tạo mới». **Khuyên: đo mọi ô** thấy được trong ngăn hồ sơ và trong mọi hộp trên
nhánh chính lúc lát này gộp, kể cả ô của ba hàng gộp trước (19b, 3c, 15); ô lệch thì sửa cho khớp, hoặc ghi ngoại lệ có tên ô
và lý do để chủ kho phê. Căn cứ: nguyên tắc «nhãn theo khung» chỉ giữ được khi mọi ô của khung cùng một luật; đo riêng bản
nháp thì các hộp 3g, 3h, 9 trôi dần mà không bài nào đỏ.

Ước lượng (đọc mã main @8f71564f và ba nhánh 19b, 15, 3c, chỉ đọc):

| Nơi | Ô nhập thấy được | Lệch dự kiến | Việc thêm |
| --- | --- | --- | --- |
| Bảy hộp có sẵn: «Sửa» lần chào (3g), «Sửa» căn (3h), «Báo sai thông tin» (3e), «Hỏi đầu chủ» (3e), «Lưu góc nhìn» (2c), mời và đổi vai (9), lớp của sàn (7e) | khoảng 20 | T3: không hộp nào có vùng chạm 44 px trên điện thoại; T7: không hộp nào ghi «không bắt buộc» | T3 sửa một chỗ trong khung hộp chung; T7 thêm dòng mô tả ở các ô không bắt buộc (dự kiến 6–10 ô, chữ từ bảng nhãn) |
| Hàng 19b (Về tay) | 0 — phần chỉ đọc | — | — |
| Hàng 3c (xác nhận, lịch sử) | 0 — một nút, phần chỉ đọc | — | — |
| Hàng 15 (ảnh) | 1 ô chọn tệp, ẩn, mở bằng nút «Tải ảnh» | không áp (ô không hiện) | một dòng ngoại lệ có tên ô, lý do: ô ẩn của trình duyệt |

Tổng việc thêm: bài luật trường đi qua bảy hộp ở hai khổ (một vòng lặp trong cùng tệp bài) và các chỗ sửa trên — khoảng một
phần tư công của lát; không đổi thứ tự gộp. Lối khác: chỉ đo ô của bản nháp — gọn hơn chừng ấy, nhưng ba luật T3, T7 lệch ở
bảy hộp vẫn còn và không bài nào giữ. Đổi sau: rẻ (thêm hộp vào danh sách đo).

## Máy đã quyết (phủ quyết trước khi gộp nếu khác ý)

1. **Bản nháp là trạng thái của khuôn hồ sơ căn, không phải khuôn riêng** — chủ kho «Nhận» (bản rà TV 1c).
2. **Khe nháp.** Phần 5 «Căn» và phần 6 «Lần chào đang mở» là của khung ở dạng đọc; ở dạng nháp nội dung của chúng là nghiệp
   vụ của hàng 12 (ô mã căn, Đầu chủ, Giá chào), nên khung mở khe nháp, theo luật «khung không biết nội dung khe» của khuôn:

   | Khe | Chỗ | Tệp | Hàng điền |
   | --- | --- | --- | --- |
   | `record-draft-unit` | phần 5 «Căn» ở dạng nháp | `record-parts/draft/unit.tsx` | 12 |
   | `record-draft-offer` | phần 6 «Lần chào đang mở» ở dạng nháp | `record-parts/draft/offer.tsx` | 12 |
   | `record-reuse` | trong phần 8 «Các lần chào», ở dạng nháp khi căn đã chọn có lần chào đã đóng | `record-parts/draft/reuse.tsx` | 12 |
   | `record-draft-submit` | đáy bản nháp — đúng một nút chính | `record-parts/draft/submit.tsx` | 12 |

   Bản rà TV (mục 4) nói «tám thành chín» chỉ tính `record-reuse`; kế hoạch hàng 12 (B1) đòi thêm khe nháp phần 5, 6 và đáy.
   Bốn khe nháp nằm trong thư mục riêng `record-parts/draft/`: khe đọc cũ không đổi.
3. **Bộ đầu vào của khe nháp** (`RecordDraftProps`): bản nháp đang gõ (`ListingDraft`: căn đã chọn, mã đã gõ, Đầu chủ, giá
   đã gõ và giá đã hiểu, ô lấy lại), một hàm sửa bản nháp, và chữ lấy từ bảng chữ chung của khung (`RecordPartProps.words`, fcda76f4 — quy ước G-3011-1, G-3011-27). Khung giữ bản nháp để
   biết «đã gõ gì chưa» (AC-2) và vẽ tóm tắt (AC-3); khe chỉ đọc và sửa qua hàm. Bài học G-2911-140: bộ đầu vào được hàng 12
   cắm thử thật một ca trước lượt chấm (AC-4) — nếu hàng 12 phải mở rộng thì mở rộng kiểu chỉ thêm ngay trong lát này.
4. **Ba trạng thái trong phần máy đọc của tệp khuôn**: `doc` → `ListingRecordFull`; `sua` → hộp của phần (`FormDialog`, nhãn
   trên — T1); `nhap` → `ListingRecordDraft` (mới, `src/modules/listings/ui/listing-record-draft.tsx`). Khoá `khe_bat_buoc:
   [title, body]` của đầu tệp được thay bằng danh sách khe đầy đủ (gốc rễ #12 của PT; lỗi lọt «bộ kiểm khuôn không thấy chỗ
   trống có tên»).
5. **Luật trường thành mã một chỗ**: `src/components/candidate/record-field.tsx` — một dòng nhãn và ô; khung quyết hướng nhãn
   (ngăn: trái, cột 96/112 px; hộp: trên) qua một ngữ cảnh do `RecordPanel` và `FormDialog` đặt, nên khe không tự chọn được
   chỗ nhãn. Ô có gợi ý: `src/components/candidate/suggest-field.tsx` bọc khối chủ kho chọn ở Hỏi-1.
6. **Tên căn bị cắt ở 360 và 375 khi «…» có mặt** (G-3011-7: «1202 · S1.01» cần 101 px, ở 360 có 84 px). Lối khung: dưới 768
   px, khi «…» có mặt thì «Chép đường dẫn» vào trong «…» (cuối danh sách việc, trước việc xoá) thay vì đứng riêng ở đầu — được
   lại 48 px. Lối khác chết: Ghim vốn không có trên điện thoại nên đưa vào «…» không được px nào; Trước/Sau vào «…» bỏ lối
   đi lại một chạm chủ kho chốt 27/11; chữ nhỏ hơn chỉ được ~11 px, vẫn cắt; tên xuống hai dòng phá luật «đầu hồ sơ một dòng» đã ký
   (VP10-2 AC-5); bỏ Trước/Sau phá đầu ngăn chủ kho duyệt 27/11; nút nhỏ hơn 44 px phá luật vùng chạm. «Chép đường dẫn» là
   việc của cả bản ghi nên đúng nghĩa của «…» (tệp khuôn: «“…” cho việc của cả bản ghi»).
7. **`mine` bắt buộc** (G-2911-125 (iii), G-2911-142): `RecordAction.mine: boolean` không còn tuỳ chọn — khe quên khai thì
   kiểm kiểu đỏ (lối `?? false` chết: nó giấu im lặng nút trên căn của chính người dùng khi khe quên khai); `record-slot-action.tsx` và `record-more-menu.tsx` bỏ mặc định `?? true`. Khi `keeper` của hàng 15
   (`RecordPartProps.keeper`, commit ab55cd62) vào main, khung cho hàm `mineOf(props)` để khe khỏi tự suy. Đổi chữ ký này
   báo giám sát trước khi viết mã (lời giao, «Ranh giới»).
8. **Việc xoá trong «…»** (G-3011-17): `RecordMoreMenu` chuyển `destructive` sang khối «…» chung (`RowActions` đã có `danger`):
   đứng cuối, chữ đỏ, qua hộp xác nhận ngắn.
9. **Một nút chính ở đáy bản nháp**; thoát bằng Đóng và Esc, không nút «Thôi» ở đáy (bản rà TV 1d-b); hộp «Bỏ bản nháp này?»
   dùng `useChange` sẵn có (luật X1 «Hành động nguy hiểm»).

## Luật trường — mục «Trường» của `design/behaviors.md`

Nguyên tắc gốc: **nhãn theo khung** — trường trông như chữ đọc của chính khung ấy, để từ đọc sang sửa (hay từ nháp sang đã
lưu) không có gì dời chỗ. Chữ của mười luật lấy nguyên văn bản rà TV mục 2c (T5 theo mục 5). Mỗi luật một phép đo trên màn:

| # | Luật (tóm) | Đo ở đâu | Phá thử → đỏ |
| --- | --- | --- | --- |
| T1 | Ngăn: nhãn trái, cột 96/112 px; hộp: nhãn trên | bản nháp 360/1440; hộp «Sửa» phần 6 | đổi hướng nhãn trong ngăn → `T1 label not left in panel` |
| T2 | Ô chiếm hết cột giá trị | bản nháp | ô `w-40` → `T2 field narrower than value column` |
| T3 | Một chiều cao cho mọi loại ô; ≥ 44 px dưới 768 px | bản nháp 360/1440 | ô gợi ý `h-8` ở 360 → `T3 field under 44px` |
| T4 | Trường chỉ đọc là chữ đọc, không viền, lý do bằng `FieldDescription` | «Đầu chủ» với vai Đầu chủ | ô tắt có viền → `T4 read-only drawn as input` |
| T5 | Ô có gợi ý như ô thường; danh sách là lớp nổi; nhóm có tiêu đề; chọn xong ô chỉ còn giá trị | bản nháp, ô mã căn | danh sách trong thân → `T5 suggestions inside panel body` |
| T6 | Thứ tự theo hồ sơ đọc | bản nháp so hồ sơ đọc | đảo «Đầu chủ», «Giá chào» → `T6 order differs` |
| T7 | Không dấu sao; không bắt buộc ghi «không bắt buộc» | bản nháp | thêm «*» → `T7 asterisk on label` |
| T8 | Lỗi dưới ô, thẳng cột giá trị, giữ chữ | bản nháp, giá «4ty65» | lỗi trong cột nhãn → `T8 error outside value column` |
| T9 | 360: nhãn 96 px, chữ gợi ý và lỗi xuống dòng trong cột giá trị | bản nháp 360 | chữ tràn → `T9 text overflows value column` |
| T10 | Số theo vi-VN | bản nháp, mọi số thấy được | «110.4 m²» → `T10 number not vi-VN` |

Bài: `tests/e2e/luat-truong.spec.ts` (bản bấm được và hộp thật), cờ phá thử theo lối các bài khuôn của VP10-2.

## Ba điều kiện của phép giữ khuôn (lời giao; bài E3 của VP10-2 hỏng đúng ba kiểu trong một đêm)

Mọi phép lát này viết (bài khuôn mở rộng, bài luật trường, bài đầu hồ sơ) chạy xanh ở: (1) bản chép nông `git clone --depth
1` (không đọc lịch sử git); (2) `TZ=UTC` với đồng hồ giả đặt ngày khác ngày chụp mốc (không chữ «x ngày trước» nào trong
khẳng định); (3) sau khi một khe đã điền bằng phần đứng thay (không so ảnh hay chiều cao của khung với mọi khe rỗng ngoài
bài «khe rỗng»). Lát không chụp mốc chiều cao mới. Ba điều kiện chạy bằng một tệp `rang/ba-dieu-kien.sh` (E12).

## Đặc tả UX

<!-- ux-spec:start -->

### 1. Luồng

Bảng hàng → «Thêm căn» (nút của hàng 12) → ngăn hồ sơ mở ở dạng bản nháp → gõ mã căn, chọn trong gợi ý (hay nhóm «Có phải
căn này?») → giá chào → nút đáy (hàng 12) → cùng ngăn thành hồ sơ đọc của căn vừa thêm. Đóng giữa chừng: chưa gõ thì đóng
ngay; đã gõ thì hỏi «Bỏ bản nháp này?».

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ tạo một căn ngay trong ngăn hồ sơ ở dạng bản nháp, rồi đọc nó trong cùng ngăn | từ nút «Thêm căn» ở đầu Bảng hàng / về Bảng hàng khi đóng, hay ở lại hồ sơ đọc sau khi lưu |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-ho-so-dang-tai | inventory | khung chờ của ngăn như hôm nay | chờ |
| ST-inventory-ho-so-khe-rong | inventory | hồ sơ như main, không vết của khe rỗng (khe nháp cũng vậy) | đọc, sửa |
| ST-inventory-ho-so-khe-da-dien | inventory | phần của khe ở đúng chỗ của bảng thứ tự | dùng phần ấy |
| ST-inventory-ho-so-loi | inventory | lời lỗi của ngăn như hôm nay | «Thử lại» |
| ST-inventory-ho-so-khong-quyen | inventory | nút của việc ấy không hiện; không «…» khi không việc nào | đọc |
| ST-inventory-ho-so-khoa | inventory | dòng nhạt nói lý do thay nút | đọc |
| ST-inventory-ho-so-hai-nut-dien-thoai | inventory | hai nút xuống hàng dưới tên phần, mỗi nút 44 px | bấm nút |
| ST-inventory-ho-so-nhap-trong | inventory | «Căn mới» + «Bản nháp», chỉ Đóng; tóm tắt «Chưa đủ để rao», giá «—»; phần 5, 6 là khe nháp; nút đáy tắt | gõ mã căn |
| ST-inventory-ho-so-nhap-da-go | inventory | tóm tắt tự điền khi gõ; dòng đọc của căn dưới ô mã | gõ tiếp, lưu, hay đóng (hỏi «Bỏ bản nháp này?») |
| ST-inventory-ho-so-nhap-goi-y | inventory | lớp gợi ý bám ô mã, nhóm «Có phải căn này?» khi không khớp đúng | chọn một căn |
| ST-inventory-ho-so-nhap-loi | inventory | lỗi dưới ô, thẳng cột giá trị, chữ giữ nguyên | sửa chữ |
| ST-inventory-ho-so-nhap-bo | inventory | hộp «Bỏ bản nháp này?» nói cái gì mất | «Bỏ bản nháp» hay «Thôi» |
<!-- UX-STATE-TABLE>>> -->

Năm trạng thái `ST-inventory-ho-so-nhap-*` là mới; sổ màn `design/screens/inventory.yaml` nhận chúng ở lúc dựng (AC-1).

### 4. Hành vi

Theo `design/behaviors.md`: «Mở hồ sơ cạnh bảng» (ngăn, địa chỉ riêng — bản nháp không ghi `?record=`, vì chưa có bản ghi),
«Kênh thông báo» (lỗi tại chỗ), «Hành động nguy hiểm» (hộp «Bỏ bản nháp này?» mang đúng động từ), mục «Trường» mới.

### 5. Xuất xứ component

`RecordPanel`, `ListingRecordFull` (khung có sẵn), `Section`/đầu phần của khuôn, `useChange` (hộp xác nhận), `Field`,
`Input`, `Select`, `Badge` (kho); ô có gợi ý: khối ReUI chủ kho chọn ở Hỏi-1 (nhập kho, một dòng `design/intake.yaml`).

### 6. Khuôn IA đã chọn + căn cứ

Hồ sơ một bản ghi, trạng thái bản nháp — cùng khuôn đọc (chủ kho «Nhận», bản rà TV 1c). Tham chiếu ngoài: Verve CRM của ReUI
(chủ kho nêu, G-2911-103) — tạo mới mở cùng một ngăn bên phải. Không tra mẫu mới.

### 7. Thẻ việc

Đầu chủ tạo một căn mới ngay trong ngăn hồ sơ, gõ mã căn và giá, lưu xong đọc tiếp trong cùng ngăn — mọi ô nhập theo một bộ
luật, nên tạo mới, sửa và đọc trông cùng một khuôn.

<!-- ux-spec:end -->

## Bản bấm được cho cổng

`/proto/khuon-tao-moi-va-luat-truong?khoi=autocomplete|combobox&luc=go|gan-dung` — bản nháp trong ngăn hồ sơ thật của Bảng
hàng (dữ liệu mẫu, không máy chủ). Đầu ngăn ở dạng nháp còn là mã của bản mẫu (ẩn nút đi lại, gắn nhãn «Bản nháp») vì trạng
thái thật là việc của lát này; hai ô ứng viên là khối ReUI cài bằng CLI, giống byte với bản hàng 12 đã cài, để hai nhánh gộp
không xung đột. Mã đầu ngăn riêng ấy chỉ sống tới Cổng Phạm vi: từ khi dựng (S3), trang thử dựng `ListingRecordDraft` thật
trong `RecordPanel` thật và mọi phép đo E2, E3, E5, E6, E13 chạy trên đó (phản biện F3).

## Trang quyết định

`wiki/decisions/` một trang mới «khuôn Tạo mới: bản nháp là trạng thái của khuôn hồ sơ; luật trường» (số do giám sát cấp).
