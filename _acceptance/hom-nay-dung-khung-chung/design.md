# Thiết kế — hom-nay-dung-khung-chung

Trên máy tính, «Ghi cuộc gọi» và «Nhắn» ở Hôm nay mở trong đúng khung hồ sơ căn mà Bảng hàng đang dùng. Mọi cuộc gọi vào lịch sử của
căn. Điện thoại giữ ngăn đáy.

## Vì sao đã lệch

- **Quyết định đã có và đã nêu tên Hôm nay.** 0024 (12/11): một khung bên phải cho cả ứng dụng, không lớp mờ, không chồng hai ngăn, không
  màn nào dựng ngăn riêng.
- **Màn không có đường đúng để đi.** Khung hồ sơ chỉ mở được qua `DataRegion`, tức qua lưới. Hôm nay là danh sách khung, và họ Trang chủ cấm
  `DataRegion`. Hàng 14 thiếu mối nối nên dựng một ngăn trượt từ phải.
- **Lần duyệt thay không nêu số quyết định cũ** (sổ `hom-nay`, dòng `d-20261209T052414Z-50`, tin đợt G-0912-50), tệp họ màn chép lại thành luật, và rào chỉ nhìn tệp màn nên
  không thấy ngăn nằm trong khối dùng chung. Bốn hàng sau dựng tiếp lên đó.

Vì vậy chữa ở gốc là **làm mối nối còn thiếu**, rồi cho rào thấy mọi chỗ mở ngăn phải; sơn lại ngăn cũ cho giống thì lần sau lại lệch.

## Cách làm

1. **Mối nối.** `ListRecord` (`src/components/candidate/list-record.tsx`) đặt khung hồ sơ có sẵn cạnh một danh sách không phải lưới. Nó không vẽ
   khung nào của riêng nó: dùng nguyên `RecordPanel`, địa chỉ `?record=`, hộp hỏi «Bỏ thay đổi?», «Trước», «Sau», ghim và kéo rộng.
   `ListingListRecord` (mô-đun `listings`) đặt hồ sơ căn vào đó, đúng bộ phần, chữ và cửa lưu của Bảng hàng (`useRecordEdit` tách ra từ lưới).
2. **Ghi cuộc gọi.** Từ 768, nút ở dòng mở hồ sơ của căn thẳng ở chế độ gọi. Lưu xong thì khung đóng và người làm tiếp dòng kế.
3. **Nhắn.** Từ 768, ô nhắn đứng trong chính khung ấy, thay chỗ hồ sơ. Ruột ngăn của ZL-5 giữ nguyên.
4. **Một cách lưu.** Ngăn đáy của điện thoại và chế độ gọi cùng gửi một thứ: một cuộc gọi của căn (`sheetCall`, `call-mode-rules.ts`). Ba đường lưu cũ
   của ngăn (giá, chủ xác nhận, trạng thái) bị gỡ.
5. **Dáng chọn lúc bấm, giữ tới khi đóng.** Đổi bề rộng cửa sổ giữa chừng không đổi thứ đang mở, nên không mất chữ. Tải lại trang thì chọn lại dáng theo bề
   rộng lúc ấy: cuộc gọi điện thoại đang giữ mở tiếp trong ngăn đáy ở điện thoại, trong hồ sơ của căn ở cửa sổ từ 768, với kết quả đã chọn.
6. **Dưới 800.** Chế độ gọi mở trong khung ở mọi bề rộng của danh sách khi cửa sổ từ 768; khung rộng 320 như ở 800. Hết ngăn phải thứ hai của
   Bảng hàng.
7. **Ngăn đáy.** Còn một cạnh. Không cao hơn màn: phần giữa cuộn, tên và nút luôn thấy.
8. **Rào.** `tests/behavior-guard.test.ts` đọc mọi tệp của ứng dụng và đỏ ở bất kỳ ngăn nào mở từ mép phải ngoài khung hồ sơ: đặt cạnh phải, đi vòng
   qua một thành phần bọc, đổi tên khi nhập, ghim bằng class hoặc style, nằm trong một lớp phủ của cùng tệp, hay viết trong tệp kiểu.
9. **Đọc lại trang.** Hồ sơ trên Hôm nay nhận mọi lần đọc sau của trang, như ở Bảng hàng. Lần đọc nào cũng hỏi cả căn đang mở, nên căn vừa rời
   danh sách vẫn được đọc mới và hồ sơ không tự đóng. Lần đọc hỏng thì giữ đúng một căn đang mở như đã đọc trước đó. Căn không còn đọc
   được nữa (đã gỡ, hoặc mất quyền) thì khung nói lý do, không vẽ số liệu nào của căn, và để lại chữ đang gõ cho người dùng chép. Đổi
   người hay đổi sàn thì khung đóng, bỏ hết phần đã đọc.
10. **Chưa đọc được hồ sơ.** Danh sách biết mã căn, giá, trạng thái và phiên bản, đủ để ghi một cuộc gọi. Khung vẫn mở ở chế độ gọi với từng ấy
   thứ; chỗ của phần chi tiết là một câu và nút «Thử lại». Đọc lại được thì chi tiết hiện ra, chữ đang gõ còn nguyên. Máy tính không bao giờ
   mở ngăn đáy, kể cả lúc này.
11. **Lùi và Tới của trình duyệt.** Hồ sơ đang mở chiếm đúng một bước trong lịch sử của trình duyệt, đặt trên bước của danh sách. Lùi thì đóng hồ
   sơ; đóng rồi thì Lùi là rời trang; Tới thì mở lại hồ sơ vừa đóng. Đang gõ dở mà Lùi thì hộp hỏi hiện trước, Lùi lần nữa thì đi. Ứng dụng nghe
   các bước ấy trước bộ định tuyến (`src/instrumentation-client.ts`, `src/components/candidate/page-moves.ts`): trình duyệt gọi các bộ nghe theo thứ
   tự đăng ký, và bộ định tuyến vẽ lại trang ngay khi nghe, nên nghe sau nó thì chữ đã mất.

| Bấm gì | Cửa sổ từ 768 | Điện thoại |
| --- | --- | --- |
| «Ghi cuộc gọi» / «Gọi» ở dòng | hồ sơ căn, chế độ gọi | mở số, quay số, ngăn đáy (như cũ) |
| «Nhắn» ở dòng | ô nhắn trong khung | ngăn đáy (như ZL-5) |
| «Ghi cuộc gọi» ở đáy hồ sơ | chế độ gọi trong khung, mọi bề rộng | ngăn đáy |
| Chưa đọc được hồ sơ của căn | cũng khung ấy, chế độ gọi, một câu và «Thử lại» ở chỗ phần chi tiết; vẫn lưu vào lịch sử | ngăn đáy |

## Chỗ 0024 chưa trả lời, và hàng này giữ gì

| Chỗ | Giữ | Căn cứ |
| --- | --- | --- |
| Điện thoại ghi cuộc gọi, nhắn | ngăn đáy đang chạy | điều 5 của 0024 nói về xem chi tiết; ngăn đáy để ghi đã duyệt ở hàng 14, 14a, ZL-5 |
| Hồ sơ và ô nhắn cùng một căn | một chỗ, mở cái này thì cái kia nhường, có hỏi nếu đang gõ | điều 3: bên phải chỉ có một chỗ |
| Căn vừa rời danh sách lúc hồ sơ đang mở | hồ sơ ở lại tới khi người dùng đóng, cả sau khi trang được đọc lại | không đóng thứ người ta đang làm dở |
| Chưa đọc được hồ sơ của căn | khung vẫn mở, vẫn ghi và lưu được cuộc gọi | điều 1: một khung cho cả ứng dụng, nên không có ngăn dự phòng |

## Dữ liệu và quyền

- Không bảng mới, không cửa máy chủ mới, không migration, không đổi mô hình nghiệp vụ.
- Trang Hôm nay đọc hồ sơ bằng đúng cửa của Bảng hàng (`inventorySource`), rồi chỉ giữ hồ sơ của các căn trong hai khung việc và của căn trên địa
  chỉ (`src/app/(app)/list-units.ts`). Người không được xem Bảng hàng thì khung chỉ có thứ danh sách của họ đã có.
- Số đầy đủ của chủ nhà không có trong thứ trang gửi về. Nó chỉ ra sau khi bấm mở số, và lần mở ấy được ghi như ở Bảng hàng.
- Chữ của hồ sơ lấy từ một chỗ cho cả hai trang (`src/app/(app)/record-words.ts`).
- Lịch sử của căn dày hơn trước, vì cuộc «Không nghe máy» nay cũng vào. Gỡ một lần nhập tệp giữ lại căn đã có cuộc gọi, nên căn từng được gọi từ
  Hôm nay cũng được giữ (luật Hỏi-8 của hàng 14a, không đổi).

## Luật sản phẩm

- **SP-1:** giữ. Mọi lần đọc và lưu đi qua cửa có sẵn của Bảng hàng; mã của căn sàn khác trên địa chỉ không mở gì (AC-9).
- **SP-3:** giữ. Mở, đóng, đổi dòng hay đổi bề rộng không gửi tin nào (AC-5, AC-6).

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Hôm nay → «Ghi cuộc gọi» ở một dòng → hồ sơ của căn mở bên phải ở chế độ gọi → phím H, gõ giá → lưu → khung đóng, căn rời danh
  sách, con trỏ ở nút của dòng kế.
- Biên: chủ nhà không nghe máy → phím K, lưu → căn ở nguyên chỗ, lịch sử có thêm một cuộc. Muốn xem thêm về căn trước khi gọi → «Thôi» đưa về
  hồ sơ, không rời Hôm nay.
- Lỗi & quay lại: đang gõ mà bấm dòng khác → «Bỏ thay đổi?» → «Ở lại» giữ nguyên chữ. Lưu hỏng → khung còn mở, chữ còn, câu nói lý do.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Today (today) | Làm việc của ngày với chủ nhà rồi ghi kết quả | Mở sản phẩm / dòng kế, Hộp thư |
| Inventory (inventory) | Tìm, đọc và sửa căn; ghi cuộc gọi ở đáy hồ sơ | thanh bên / hồ sơ căn |

### 3. Bảng trạng thái

Các trạng thái có sẵn của ngăn cũ và của ô nhắn giữ câu chữ, chỉ đổi khung chứa. Hàng này thêm bốn trạng thái có khung hồ sơ trên Hôm nay.

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-today-ho-so-goi | today | Khung bên phải: tên căn, năm dữ kiện, các kết quả của trạng thái ấy, ghi chú, «Thôi», «Lưu cuộc gọi». Danh sách bên trái vẫn bấm được | Chọn, điền, lưu |
| ST-today-ho-so-doc | today | Khung bên phải: hồ sơ căn như ở Bảng hàng, đáy có «Ghi cuộc gọi» | Đọc, sửa, ghi cuộc gọi, đóng |
| ST-today-ho-so-khong-doc-duoc | today | Khung bên phải ở chế độ gọi với giá, trạng thái, các kết quả và ghi chú; dưới đó là câu «Chưa đọc được hồ sơ của căn này. Bạn vẫn ghi và lưu cuộc gọi được.» và nút «Thử lại» | Ghi cuộc gọi và lưu, hoặc «Thử lại» |
| ST-today-ho-so-khong-con | today | Khung nói «Căn này đã được gỡ khỏi kho, hoặc bạn không còn quyền xem.»; đang gõ dở thì có thêm ô chỉ đọc giữ chữ ấy | Chép lại chữ nếu cần, rồi đóng |
| ST-today-goi-bo-thay-doi | today | «Bỏ thay đổi?» với «Bỏ thay đổi» và «Ở lại», trên khung hay trên ngăn đáy | Ở lại, hay bỏ |
| ST-today-goi-con-thieu | today | Câu nói còn thiếu gì; ô thiếu có viền đỏ | Chọn hay điền rồi lưu |
| ST-today-nhan-soan | today | Ô nhắn đứng trong khung bên phải (điện thoại: ngăn đáy), ruột như ZL-5 | Sửa, «Gửi» |
| ST-today-nhan-dang-gui | today | Như ZL-5 | Như ZL-5 |
| ST-today-nhan-cho | today | Như ZL-5 | Như ZL-5 |
| ST-today-nhan-tra-loi | today | Như ZL-5 | Như ZL-5 |
| ST-today-nhan-chua-di | today | Như ZL-5 | Như ZL-5 |
| ST-today-nhan-chua-ro | today | Như ZL-5 | Như ZL-5 |
| ST-today-nhan-mat-noi | today | Như ZL-5 | Như ZL-5 |
| ST-today-nhan-mat-can | today | Như ZL-5 | Như ZL-5 |
| ST-today-nhan-het-phien | today | Như ZL-5 | Như ZL-5 |
| ST-inventory-ho-so-goi | inventory | Như trước; nay cả khi vùng danh sách hẹp dưới 800, khung rộng 320 | Như trước |
| ST-inventory-loading | inventory | Không đổi trong hàng này | Như hôm nay |
| ST-inventory-empty | inventory | Không đổi trong hàng này | Như hôm nay |
| ST-inventory-error | inventory | Không đổi trong hàng này | Như hôm nay |
| ST-inventory-no-results | inventory | Không đổi trong hàng này | Như hôm nay |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Mở ở chế độ gọi thì tiêu điểm ở nhóm kết quả, nên phím kết quả dùng được ngay. Mở để đọc thì tiêu điểm ở tên căn, như Bảng hàng.
- Bấm lại đúng nút của căn đang ghi: không hỏi, chữ còn, tiêu điểm về khung.
- Lưu một cuộc có người nghe: khung đóng, tiêu điểm ở nút của dòng thế chỗ. «Không nghe máy»: tiêu điểm về nút của chính căn ấy.
- Câu trả lời của máy chủ về muộn, khi người dùng đã sang căn khác: chỉ có câu báo; khung, chữ và tiêu điểm đứng yên.
- Đóng khung thì danh sách ở nguyên chỗ đang cuộn. Nút nhận tiêu điểm nằm khuất, hay bị thanh đầu trang che, thì trang cuộn vừa đủ để thấy nó.
- Esc và «Thôi» đưa từ chế độ gọi về hồ sơ. «Đóng», nút Lùi của trình duyệt đóng khung. Nút Tới mở lại hồ sơ vừa đóng.
- Dưới 800 không có nút ghim, vì không đủ chỗ cho cột ghim; khung nổi trên danh sách, danh sách co lại để không dòng nào khuất.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `RecordPanel` | dùng | khung hồ sơ có sẵn, quyết định 0024 |
| `ListRecord` | tạo | mối nối còn thiếu giữa khung ấy và một màn không có lưới; không vẽ khung mới |
| Hồ sơ căn, chế độ gọi | dùng | của hàng 3b, 14a, DT-2, dùng nguyên |
| `BottomSheet` | mở rộng | thêm trần cao; gỡ thiết lập cạnh phải |
| Ô nhắn của ZL-5 | dùng | đổi khung chứa, không đổi ruột |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: quyết định 0024 chọn khuôn này cho cả ứng dụng và nêu tên màn Hôm nay; không có gì để chọn lại.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Ghi kết quả từng cuộc gọi với chủ nhà rồi sang căn kế, không rời danh sách |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | vài chục |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Chữ mới

Một câu duy nhất, viết theo `design:ux-copy` (ổ cắm `decision:plug-content`): sau khi lưu mà căn ở lại danh sách, «Đã lưu cuộc gọi của <căn>. Căn vẫn ở danh sách
để gọi lại.» Câu cũ «Chưa ghi gì — <căn> vẫn ở danh sách để gọi lại.» sai kể từ hàng này, vì cuộc gọi nay được ghi. Mọi chữ khác là chữ
đang chạy của hồ sơ căn, của ngăn đáy hay của ZL-5.

## Cho hàng sau

- **ZL-6** mở hồ sơ ở chế độ gọi với kết quả điền sẵn: mở rộng `start` của `ListingRecordDoor.call` (`CallStart`, nay chỉ có kết quả), không dựng ngăn
  mới.
- Thứ đứng trong khung thay chỗ hồ sơ (`instead`) **rời trang ngay khi bấm đóng**, không đợi khung mờ hết. Trạng thái cần giữ thì giữ ở màn, không
  giữ trong ruột.
- Mã nào cần biết một bước Lùi hay Tới trước khi trang vẽ lại thì dùng `hearMovesFirst` của `page-moves.ts`, không tự nghe `popstate`. Bài kiểm về
  lịch sử của trình duyệt dùng `tests/support/browser-moves.ts`: jsdom gọi các bộ nghe khác thứ tự của trình duyệt thật.
- Màn danh sách khung nào cần hồ sơ (Đã gửi, Thành viên) thì dùng `ListRecord`, với `render` trả hồ sơ của dòng.

## Rủi ro

- Nhiều bài đã ký tả ngăn cũ; bảng câu cũ, câu mới ở `bai-cu-phai-doi.md`.
- Hàng này đứng trên ZL-5 và cùng vào nhánh chính ngay sau nó. ZL-5 lên trước một mình thì người dùng gặp lại ngăn cũ.
