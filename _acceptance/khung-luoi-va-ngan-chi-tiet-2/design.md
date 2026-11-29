# Thiết kế — khung-luoi-va-ngan-chi-tiet-2 (VP10 lát 2)

Việc phụ VP10 lát 2 của đợt `dieu-phoi-nen`, dãy K. Hàng này có hai phần:

- **(A) Khuôn hồ sơ căn.** Bốn hàng đang mở song song — 3c «Lịch sử của căn», 19b «Lịch sử mức Thuế phí», 12 «Thêm căn»,
  15 «Ảnh và Sẵn sàng bán» — cùng thêm vào hồ sơ căn, mà kho chưa có khuôn cho phần màn ấy (sổ màn kê theo trang; hồ sơ
  căn là một vùng trong màn Bảng hàng). Chủ kho quyết «Chuẩn hoá đi trước» (G-2911-42): hàng này làm tệp họ
  `design/patterns/ho-so-can.md`, các khe có tên trong mã thật và một ảnh gộp «hồ sơ căn sau bốn hàng»; bốn hàng sau
  mỗi hàng chỉ điền đúng một tệp khe của mình. Hàng này dựng KHE, không dựng nội dung của bốn hàng.
- **(B) Câu nút và D1, D2, D4.** Mười câu nút chủ kho ĐÃ trả lời ở Cổng Phạm vi lát 1 (27/11/2026 09:05Z, «duyệt»,
  dòng sổ `khung-luoi-va-ngan-chi-tiet#d-20261127T090502Z-29`: «nhận cả mười khuyến nghị»); D1, D2, D4 chủ kho duyệt
  («Duyệt cả bốn nhóm», G-2711-18). Lời giao ghi các câu (a)–(f) «chưa quyết» là lệch sổ — hàng này KHÔNG hỏi lại; nó ghi
  luật vào sổ hành vi và dựng phần chạm hồ sơ căn.

Nguồn: `LUAT.md` của đợt (G-2711-14…21, G-2911-39…42), sổ `trinh/doi-chieu-man.md` mục 29/11, bản nháp của phiên 3c
(nhánh `claude/lich-su-cua-can-a8301a` @`4c6653a7`: `design/patterns/ho-so-can.md`, `proto/ho-so-bon-hang.html` —
chủ kho đã xem, chưa chốt thứ tự), hợp đồng của bốn hàng, `_acceptance/khung-luoi-va-ngan-chi-tiet/{contract,design}.md`
(lát 1), `design/behaviors.md` mục «Bộ nút theo quyền», các trang `nut-thieu-sot`, `nut-toan-ung-dung` (27/11).

## Lời chủ kho đã có — mười câu nút (27/11, Cổng Phạm vi lát 1, «duyệt»)

Nguyên văn dòng sổ `d-20261127T090502Z-29` (decided_by Manh Phan): «Chủ kho nhận cả mười khuyến nghị ở Cổng Phạm vi:
Hỏi-1 mỗi khung nhìn một nút chính, ngăn là khung nhìn riêng; Hỏi-2 «động từ đúng việc + danh từ», giữ «Mời người»; Hỏi-3
nút thêm cuối hàng đầu trang trên điện thoại; Hỏi-4 ghi năm chỗ ngoài mô hình vào bản đồ chỗ đặt, thanh chọn nhiều dòng sau
MVP; Hỏi-5 nút tắt và đổi chữ «Đang lưu…»; Hỏi-6 tiêu điểm vào tên căn, chưa phím tắt Trước/Sau; Hỏi-7 chỉ hình cả khi ngăn
ghim, dựng ở lát 1; Hỏi-8 chặn bỏ ghim cột Căn, lát 2; Hỏi-9 hai nút lưu xuống hàng riêng, lát 2; Hỏi-10 nhận nút đóng ở góc
vào kho, làm tay.»

| Câu (mã đợt) | Lời đã chốt | Ghi sổ hành vi | Dựng ở |
| ------------ | ----------- | -------------- | ------ |
| (a) Hỏi-1 | Mỗi khung nhìn một nút chính; ngăn là khung nhìn riêng | lát này | lát này — trong ngăn hồ sơ (AC-7) |
| (b) Hỏi-2 | «Động từ đúng việc + danh từ», giữ «Mời người» | lát này | không cần dựng (màn đã đúng) |
| (c) Hỏi-3 | Nút thêm cuối hàng đầu trang trên điện thoại | lát này | lát 3 (Tuỳ chỉnh của sàn đang rơi xuống trái) |
| (d) Hỏi-4 | Năm chỗ ngoài mô hình vào bản đồ chỗ đặt; thanh chọn nhiều dòng sau MVP | lát này | không cần dựng (VP12 máy giữ) |
| (e) Hỏi-5 | Nút tắt và đổi chữ «Đang lưu…» | lát này | lát 3 (mọi nút lưu); bốn hàng theo luật khi dựng nút của mình |
| (f) Hỏi-6 | Tiêu điểm vào tên căn; chưa phím tắt Trước/Sau | lát này | lát này — khung ngăn (AC-8) |
| Hỏi-7 | Chỉ hình cả khi ngăn ghim | đã ở lát 1 | đã dựng ở lát 1 |
| Hỏi-8 | Chặn bỏ ghim cột Căn | lát này | lát 3 |
| Hỏi-9 | Hai nút lưu xuống hàng riêng (điện thoại) | lát này | lát 3 |
| Hỏi-10 | Nút đóng ở góc vào kho, làm tay | đã ở lát 1 | đã dựng ở lát 1 |

## Cắt lát (trần 12 tiêu chí của kit)

(A) cần khoảng chín tiêu chí; dựng hết phần còn lại của (B) — D1, D2, D4, (c), (e), Hỏi-8, Hỏi-9 — thêm khoảng bảy. Cộng
lại quá trần, nên cắt:

| Lát | Slug | Phạm vi | Vì sao ở đây |
| --- | ---- | ------- | ------------ |
| Lát này | `khung-luoi-va-ngan-chi-tiet-2` | (A) trọn; (a) và (f) trong ngăn hồ sơ; mười luật nút ghi vào sổ hành vi | Bốn hàng cần ngay khuôn, chỗ nút và luật để cắm vào hồ sơ căn mà không tự chọn; (f) là điều 3h đang chờ (C7) |
| Lát sau | `khung-luoi-va-ngan-chi-tiet-3` | D1, D2, D4, dựng (c), (e), Hỏi-8, Hỏi-9 | Chạm lưới, đầu màn, nút lưu — không chạm hồ sơ căn, không chặn bốn hàng |

Lát sau không có câu hỏi nào cho chủ kho (mọi lời đã có); giám sát xếp nó theo danh sách tệp.

## (A) Khuôn hồ sơ căn

### Thứ tự phần (khuyến nghị — Hỏi-1)

Đọc từ trên xuống: thấy căn (ảnh), biết giá và tình trạng, làm việc thường ngày với lần chào, rồi mới tới thứ ít dùng;
lịch sử luôn cuối. Bản nháp 3c có tám phần; hàng này thêm hai phần mà bản nháp thiếu: mục «Hình ảnh» của hàng 15 (chủ kho
chọn «Theo A cộng C» 27/11: ảnh bìa và dải ảnh ở đầu, mục «Hình ảnh» quản lý theo quyền) và chỗ dành cho sổ chủ nhà.

| # | Phần | Khe (`data-slot`) | Hàng điền | Đã có trên main hay 3h |
| - | ---- | ----------------- | --------- | ---------------------- |
| 1 | Ảnh bìa và dải ảnh | `record-photos` | 15 | chưa |
| 2 | Tóm tắt: trạng thái, giá chào, nơi | `record-summary` | 3, 3h | có |
| 3 | Về tay tính theo mức nào | `record-net` | 19b | chưa |
| 4 | Xác nhận · mức đủ · «Còn thiếu» · «Sẵn sàng bán» | `listing-confirmation`, `listing-completeness`, khe nút `record-ready` | 3b, 15 | phần chữ có; nút chưa |
| 5 | Căn — thuộc tính | `listing-unit` | 3b, 3h, 3e | có |
| 6 | Lần chào đang mở — «Sửa», «Đã xác nhận với chủ nhà» | `listing-offer`, khe nút `record-confirm` | 3g, 3c | «Sửa» có; nút xác nhận chưa |
| 7 | Hình ảnh — quản lý hai ngăn Gửi được / Nội bộ | `record-photo-manager` | 15 | chưa |
| 8 | Các lần chào của căn | `listings-of-unit` | 3b | có |
| 9 | Chủ nhà (dành chỗ) | `record-owner` | hàng sau (sổ chủ nhà) | chưa |
| 10 | Lịch sử | `listing-history` | 3c | chưa |
| Đầu | Chép đường dẫn, Ghim, Trước, Sau, Đóng + «…» (Gắn sang căn khác) | khe `record-more` | 12 | đi lại có; «…» chưa |
| Đáy | Đúng một nút: «Hỏi đầu chủ» (người không giữ căn) | `record-footer` | 3e (hàng 14 thêm «Ghi cuộc gọi» cho người giữ) | có |

Lối khác cho Hỏi-1 (có ảnh): «Hình ảnh» ngay sau «Căn» (ảnh thuộc căn). Giá nếu chọn: «Lần chào đang mở» — chỗ Đầu chủ
sửa nhiều nhất — tụt xuống dưới hai ngăn ảnh, trên điện thoại phải cuộn thêm khoảng một màn.

### Khe trong mã

- Mỗi khe nội dung là MỘT tệp riêng dưới `src/modules/listings/ui/record-parts/` (`photos.tsx`, `net.tsx`, `ready.tsx`,
  `confirm.tsx`, `photo-manager.tsx`, `owner.tsx`, `history.tsx`, `more.tsx`). Hàng này tạo đủ tám tệp, mỗi tệp trả về
  rỗng (`null`) và mang một dòng chú thích nói hàng nào điền. Hàng điền khe chỉ sửa tệp của mình.
- Khung (`listing-record-full.tsx`, `listing-record.tsx`) gọi các khe theo thứ tự của bảng trên, đọc từ MỘT danh sách
  (`record-parts/order.ts`) mà bài đo đối chiếu với bảng của tệp họ. Khung không biết nội dung khe.
- Mỗi khe nhận cùng một bộ đầu vào (`RecordPartProps`: lần chào đang xem, căn, trạng thái, người giữ, lần chào mới nhất
  hay không) — không khe nào tự đọc lại dữ liệu khung đã có. Khe cần dữ liệu riêng (ảnh, mức Thuế phí, lịch sử) tự gọi
  cửa đọc của mô-đun mình qua cửa công khai; phụ thuộc mô-đun mới (ảnh, Thuế phí) là việc của hàng điền khe và ghi ở
  `architecture/modules.yaml` của hàng ấy.
- Khe rỗng không để lại gì: không tiêu đề, không vạch, không khoảng trống. Hồ sơ hôm nay (chưa hàng nào điền) trông như
  trên main.
- Khe nút đầu phần (`record-ready` ở phần 4, `record-confirm` ở phần 6) KHÔNG trả một nút dựng sẵn: nó trả MÔ TẢ việc
  (chữ, biểu tượng, việc của bảng quyền, hàm bấm, đang làm hay không). Khối đầu phần chung (`RECORD_SECTION_HEADER`) tự vẽ
  nút từ mô tả ấy — luôn nút viền, 44 px trên điện thoại, 28 px từ 768 px, «Đang lưu…» khi đang làm (câu (e)). Hàng điền
  khe không chọn được kiểu nút, nên luật một nút chính giữ được cả sau khi bốn hàng gộp (phản biện F1).
- Phần đứng thay (ảnh giả, «Gắn sang căn khác» giả, hai nút giả) chỉ sống ở trang thử `/proto/ho-so-can` — trang thử của
  kho đã trả «không có» ở bản thật (`NODE_ENV === "production"`); bài trình duyệt và ảnh Cổng Bằng chứng chụp ở đó, cạnh
  ảnh hồ sơ thật với khe rỗng.
- Khe «…» đầu hồ sơ (`record-more`) nhận danh sách việc của cả bản ghi; vai đang xem không có việc nào thì không có «…»;
  có thì «…» đứng trước «Chép đường dẫn», tên đọc «Việc với <mã căn>» (luật «…»), đầu hồ sơ vẫn một dòng ở 320 px.

### Nút ở đầu phần trên điện thoại (Hỏi-2)

Đầu phần có hai nút (phần 6: «Đã xác nhận với chủ nhà» + «Sửa»; phần 5: «Sửa» + «Báo sai thông tin») mà chữ không vừa
một dòng với tên phần ở 360 px.

- **Lối X (khuyên):** luật đếm số nút, không xét chữ có vừa hay không — dưới 768 px, đầu phần có từ hai nút thì mọi nút
  xuống một hàng ngay dưới tên phần, mỗi nút ≥ 44 px, tên phần giữ một dòng; một nút thì giữ cạnh tên như máy tính. Áp cả
  cho phần 5 «Căn» («Sửa», «Báo sai thông tin»). Căn cứ: luật «…» đã duyệt nói một hoặc hai việc thường
  thì hiện thẳng — lối Y trái luật ấy.
- **Lối Y:** áp cho mọi phần hai nút — giữ «Sửa», nút kia vào «…» của phần. Giá: thêm một lần bấm cho việc xác nhận — việc hàng 3c muốn Đầu chủ làm thường
  xuyên; trái luật «…».

### Một nút chính trong ngăn hồ sơ (câu (a) đã chốt — không hỏi lại)

Lời chủ kho: «mỗi khung nhìn một nút chính, ngăn là khung nhìn riêng». Áp vào hồ sơ căn: trong ngăn đúng một nút xanh đặc —
nút đáy (bước kế với một người: «Hỏi đầu chủ»; hàng 14 thêm «Ghi cuộc gọi» cho người giữ căn). Mọi nút ở đầu phần là nút
viền. «Thêm căn» của đầu màn và nút đáy ngăn được cùng là nút chính vì ngăn là khung nhìn riêng.

Hệ quả lên bốn hàng (máy suy từ lời đã chốt, ghi trên thẻ để chủ kho thấy):

- 15 — «Sẵn sàng bán» là nút viền ở đầu phần 4. Bản nháp 3c vẽ nó xanh đặc: đổi. Vai Trưởng nhóm thấy cả «Sẵn sàng bán»
  (viền) lẫn «Hỏi đầu chủ» (đặc).
- 3c — «Đã xác nhận với chủ nhà» nút viền ở đầu phần 6 (như bản nháp).
- 12 — «Thêm căn» giữ nút chính của đầu màn; hộp «Thêm căn» là khung nhìn riêng với đúng một nút chính «Thêm»; «Gắn sang căn
  khác» là một việc trong «…» đầu hồ sơ, không phải nút.
- 19b — không nút.

### Tiêu điểm khi mở hồ sơ (câu (f) đã chốt)

Mở hồ sơ thì tiêu điểm vào tên căn ở đầu hồ sơ (đọc được, không bấm nhầm), không vào «Chép đường dẫn» như hôm nay; chưa có
phím tắt Trước/Sau. Đây là C7 của hàng 3h, nay dựng ở khung chung.

## Đặc tả UX

<!-- ux-spec:start -->

### Thẻ việc

Đầu chủ mở một căn cạnh Bảng hàng, đọc đủ thông tin của căn và lần chào, sửa, xác nhận và xem lịch sử — từ một hồ sơ có
thứ tự cố định, dù bốn hàng thêm phần vào nó vào bốn lúc khác nhau.

### Khuôn IA đã chọn + căn cứ

Hồ sơ một bản ghi (record detail) — đầu bản ghi, các mục xếp dọc, thanh dính đáy. Khuôn ruột theo `solution-crm-4`
(Cổng Phạm vi hàng 3b), khung `RecordPanel` (lát 1 VP10). Không tra mẫu mới: khuôn đã chọn và đã ký ở hàng 3b, 3e, VP10.

### Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ mở một căn cạnh Bảng hàng và đọc, sửa, xác nhận trong hồ sơ căn có thứ tự cố định | từ một dòng hay thẻ của Bảng hàng / về dòng ấy khi đóng (Esc, «Đóng») |

Vùng đổi: ngăn hồ sơ căn (`RecordPanel` + `ListingRecordFull`) — thêm tám khe rỗng theo thứ tự, khe «…» đầu hồ sơ, tiêu
điểm vào tên căn, luật hai nút đầu phần trên điện thoại, một nút chính. Màn Đã gửi dùng cùng ngăn: không đổi gì thấy được.

### Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-ho-so-dang-tai | inventory | khung chờ của ngăn như hôm nay; khe không chờ riêng | chờ |
| ST-inventory-ho-so-khe-rong | inventory | hồ sơ như main, không tiêu đề hay khoảng trống thừa | đọc, sửa như hôm nay |
| ST-inventory-ho-so-khe-da-dien | inventory | phần của khe ở đúng chỗ của bảng thứ tự; khe tự lo chờ và lỗi của mình | dùng phần ấy |
| ST-inventory-ho-so-loi | inventory | lời lỗi của ngăn như hôm nay; không khe nào hiện | «Thử lại» của ngăn |
| ST-inventory-ho-so-khong-quyen | inventory | nút của việc ấy không hiện (bảng quyền); không «…» khi không việc nào | đọc |
| ST-inventory-ho-so-khoa | inventory | dòng nhạt có ổ khoá nói lý do thay nút (chuẩn nút câu 2) | đọc |
| ST-inventory-ho-so-hai-nut-dien-thoai | inventory | hai nút xuống hàng dưới tên phần, mỗi nút 44 px (lối X, chờ Hỏi-2) | bấm nút |
<!-- UX-STATE-TABLE>>> -->

### Khổ

360, 414 (điện thoại: hồ sơ toàn màn, đầu phần hai nút xuống hàng), 1024, 1440 (ngăn nổi, ghim từ 800 px).

<!-- ux-spec:end -->

## Tham chiếu trong kho

- Màn cùng họ đã có: hồ sơ căn hôm nay trên nhánh 3h (ảnh `cong-pham-vi/tham-chieu/3h-ho-so-khac--{1440,360}--sang.png`).
- Khối dùng lại: `RecordPanel` (khung, đầu một dòng, đáy dính), khối đầu phần `Section` + `RECORD_SECTION_HEADER`,
  `PermittedAction`, `DropdownMenu` (cho «…»), `Button` (viền / đặc).
- Làm mới: thư mục khe `record-parts/` và danh sách thứ tự; tệp họ `design/patterns/ho-so-can.md` (kho chưa có tệp họ cho
  hồ sơ căn — sổ màn kê theo trang, G-2911-40).
- Không dựng: khung thẻ trần ở bản mẫu 12, 15, 19b (G-2911-39 điểm 4) — các hàng ấy dùng khối kho khi điền khe.

## Ảnh dựng tĩnh và bản bấm được

Cổng Phạm vi này trình ảnh dựng tĩnh cùng khổ (giám sát G-2911-42 mục 4: Cổng Phạm vi sẵn trước khi 3h gộp; mã chờ #137).
Khi bản bấm được có (sau #137), trang Cổng Bằng chứng đặt ảnh chụp bản bấm được cạnh đúng ảnh tĩnh chủ kho đã duyệt, cùng
khổ, TRƯỚC khi bốn hàng điền khe; lệch thì trình lại một lần ngắn, không để bốn hàng dựng trên ảnh sai.

Mốc so cho «khe rỗng không để vết» (AC-3) chụp trên merge-base của nhánh này với main SAU khi #137 gộp, trước commit dựng
khe đầu tiên; tệp mốc ghi SHA ấy và bài đỏ «baseline not from merge-base» khi SHA lệch (phản biện F4).

## Trang quyết định

`wiki/decisions/0061-khuon-ho-so-can.md` (số do giám sát cấp, G-2911-44): khe một tệp một chỗ, khung vẽ nút từ mô tả việc,
thứ tự đọc từ một danh sách.

## Dựng sau #137

Mã chạm `src/modules/listings/**` và `src/components/candidate/**` chỉ viết sau khi PR #137 (3h) vào main và nhánh này
gộp main. Trước đó chỉ có tệp họ, hồ sơ và trang Cổng Phạm vi.
