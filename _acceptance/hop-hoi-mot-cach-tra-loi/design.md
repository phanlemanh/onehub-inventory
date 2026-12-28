# Thiết kế: lấy lại chữ sau lần lưu bị từ chối, và hộp xác nhận không nhận nhầm cú bấm

Mã đọc ở `7d4b0776e`, 27/12/2026.

## Vì sao mất chữ, vì sao nhận nhầm

- Mọi cách rời hộp đi qua `changeOpen` ở `form-dialog.tsx`. Đang lưu thì nó đóng ngay, và nơi gọi xoá trống các ô trong cùng lượt.
  Câu trả lời về sau chỉ còn lời báo, vì `useOpenings` không cho nó chạm lần mở khác.
- Luật bấm đúp chung (`second-press.ts`) bỏ cú thứ hai trong 24 px và 0,6 giây, chỉ khi cú đầu đóng một lớp che trang, như menu. Hộp
  mở từ nút trên trang không có lớp ấy. `own-press.ts` đo từ lúc hộp được vẽ nên không cần biết cú đầu ở đâu; `FormDialog` đã nhận nó
  qua `irreversible`, `useChange` thì chưa.

## Đã đo

| Việc | Cách đo | Kết quả |
|---|---|---|
| Rời lúc đang lưu, máy chủ hỏng | trình duyệt giả, 24 ca, chạy lại 27/12 trên main mới | 24/24: không hỏi, có lời báo, mở lại mất chữ |
| Cú bấm lần hai vào hộp xác nhận | trình duyệt giả, 5 cách mở × 7 nhịp và khoảng lệch | mở từ menu: chỉ lọt khi lệch quá 24 px; mở từ nút: lọt mọi ca dưới 0,6 giây |
| Rời lúc đang lưu, mở lại | bấm thật, hộp Nhãn riêng, 4 cách rời × 360 và 1440 | 8/8: không hỏi, có lời báo, mở lại ô trống |
| Hai cú ở hộp mở từ menu «…» | bấm thật, tại chỗ và lệch 40 px, nhịp 90, 250, 400 ms | 360: tại chỗ 0/6 lọt, lệch 40 px 6/6 lọt, chuột và ngón tay như nhau. 1440: nút trả lời không trùng chỗ bấm |
| Hai cú ở ngắt Zalo | bấm thật | nút trả lời không trùng chỗ bấm ở cả 360 và 1440, nên không có cú thứ hai nào để thử |
| Hai cú ở hoàn tác bàn giao | bấm thật, tại chỗ và lệch 30 px, cùng ba nhịp | 360: 10/10 ca tính được đều lọt; 2 ca không tính. 1440: không trùng chỗ |

Lời báo đứng lâu ở 360×800, đo 27/12 14:2x trên bản dựng thử:

| Chỗ đặt | Che thanh dưới | Mục bấm được ở giữa | Phần còn hở của mỗi mục cao 44 px |
|---|---|---|---|
| Chỗ của lời báo thường | 64% | 0/4 | 11 px ở mép dưới |
| Trên thanh dưới, một hoặc hai cái | 0% | 4/4 | hết mục |

Hai cái xếp chồng mà không ẩn khi hộp mở thì che nút «Thôi» của hộp Nhãn riêng: bài dò không bấm được nút ấy. Lời báo thường hai dòng cao hơn khoảng trống dưới lời báo đứng lâu, nên AC-12
đòi không chồng.

Lượt bấm thật: 27/12 14:01, trên `7d4b0776e`, 10 ca đạt, mã thoát 0, `gac-hydration: 0 canh bao`. Mọi yêu cầu ghi bị chặn và đếm. Đọc số ấy với ba điều:

- Cửa sổ được chỉnh cao thấp để nút mở và nút trả lời trùng chỗ: 1257 cho xoá liên hệ ở dòng 10, 375 cho hoàn tác bàn giao. Ở 360×800, tính theo toạ độ đã
  đo thì dòng 3 trùng chỗ; dòng ấy chưa bấm.
- Hai ca không tính: hộp không hiện sau cú một. Bài đóng dấu giờ cho cú trước muộn hơn đồng hồ thật tới 750 ms, nên cú kế tại cùng chỗ có thể bị coi là cú hai. Chưa kiểm.
- Hộp Bỏ nối dự án, khổ 768 và 1024, và hai cú sau khi cuộn trang: chưa bấm thật.

## Cách làm

1. **Giữ chữ ở chính hộp.** Hộp chung nhận thêm một khai báo: nội dung đang gửi được giữ tới khi có câu trả lời. Rời lúc đang lưu thì hộp
   đóng nhưng chưa xoá ô; thành thì xoá, hỏng thì giữ và lời báo có «Mở lại». Phần giữ là trọn thân yêu cầu, nằm ở **cấp màn**, không ở hộp hay hồ sơ:
   tám lối gỡ hẳn thân khi đóng (bốn hộp sửa ở Tuỳ chỉnh sàn, Đổi người giữ, Gộp, Nối dự án, Gắn căn), và hồ sơ căn có thể đã đóng.
   Chữ trả lại phải tính là đã gõ: `form-dialog.tsx` lấy mốc từ ô lúc vẽ, nên hộp mở lại nhận mốc cũ.
2. **Mở lần khác trong lúc chờ.** Lần mở mới bắt đầu trống như hôm nay; phần đang giữ nằm riêng, không đổ vào lần mở mới. Hai lần lưu cùng
   hỏng thì mỗi lời báo giữ phần của mình.
3. **«Mở lại» đi qua một cửa hỏi chung** khi có chữ đang gõ ở hộp hay hồ sơ khác. Lời báo phải bấm được khi một hộp đang mở: bấm ngoài
   hộp vốn là một cách rời, nên phải đo bằng chuột và ngón tay thật (AC-4).
4. **Đổi vai** báo ở dải đầu màn: dải nhận thêm một nút gọi hàm, cạnh `retry` và liên kết đang có. Đời của dải và nút: bảng riêng trong
   hợp đồng. `useTell` (`member-dialogs.tsx`) đang gỡ dải theo `open` và khi rời màn; phần thêm là nghe dải bị lời khác thay để đưa câu và nút xuống
   lời báo góc màn, và không đặt nút vào dải «Mất kết nối mạng», vì dải ấy tự gỡ khi có mạng lại.
   Dải có «Mở lại» đứng yên dưới thanh đầu màn khi cuộn: xem ảnh trước vòng một thì thấy người ở cuối danh sách không thấy lời báo. Dải khác cuộn như cũ. Hai lần đổi
   vai cùng hỏng: người trước giữ dải, người sau có lời báo góc màn.
   **Chỗ của lời báo đứng lâu.** Một vùng thông báo thứ hai (`toasterId` của sonner 2.0.8) đặt trên thanh dưới, tách khỏi vùng của lời báo thường, ẩn khi có hộp mở.
   Bản dựng thử đã chạy được. Thanh dưới còn hiện tới dưới 768 px, còn khổ «điện thoại» của sonner chỉ tới 600 px, nên khoảng cách phải theo thanh, không theo sonner.
5. **Hộp xác nhận.** `useChange` và ba hộp nhập dùng để xác nhận nhận luật của `own-press.ts`, chỉ trên nút làm. `second-press.ts` không đổi.
6. **Bộ canh.** Khai báo bắt buộc ở kiểu dữ liệu của hộp chung, thêm một phép quét như của NQ-B gọi tên tệp thiếu. Khai miễn sẵn, có lý do: hộp mã Zalo, ngăn
   lọc, danh sách và ngăn hồ sơ trên điện thoại (không có chữ chờ lưu trong hộp), và các chỗ ở Hỏi-4.
   `saveWithBanner` hôm nay gỡ dải của bất kỳ ai khi một lần lưu xong; sửa để chỉ gỡ dải của chính nó.
7. **Bài bấm hai lần** của NQ-C: ghép `nqc-sua-hai-lan-bam.patch` ở thư mục ghi chú của đợt (đã thử: ghép sạch trên `7d4b0776e`), rồi chạy năm bản phá.

8. **Bài đơn vị chờ quá sát.** Ghép cả hai commit của `nqc-dong-ho-bai-bam.patch`, bản 27/12 13:59 (đã thử: ghép sạch trên `7d4b0776e` cùng bản vá ở mục 7). `renumbered.test.tsx` không vá.
   - Commit một, `call-press.test.tsx`: bài đếm 650 ms từ lúc lưu hỏng, khoá đếm 600 ms từ khung vẽ câu báo, nên khung trễ quá khoảng 50 ms là đỏ sai. Nay dùng đồng hồ giả
     và chờ khung vẽ rồi mới đếm.
   - Commit hai, `tests/support/second-press.ts`: đồng hồ đứng yên giữa hai cú. Tệp dùng chung cho `press`, `layer-press`, `owner`, `contacts`.

   Số đo của NQ-C, ở đây chưa đo lại: khung trễ 80 ms thì `call-press` cũ đỏ 31 trong 72 ca, bản vá đạt 72 ở 0, 20, 80 và 300 ms; bỏ khoá thì bản vá đỏ 34 ca, như bản cũ. Khựng 350 ms
   sau khung vẽ thì `press` cũ đỏ 5 trong 17, `layer-press` cũ đỏ 19 trong 52; sau khi vá chưa ai đo.

   Hàng này tự chạy sau khi ghép: `press` và `layer-press` ở mức 350 ms, năm bản phá ở mục 7, rồi trọn `make check`. Dụng cụ ép khựng: thư mục `rhl-dung-cu-call-press` ở ghi chú của đợt.

## Giờ ước

Từ lúc duyệt phạm vi tới lúc trình ký, không tính giờ chờ chủ kho và chờ lượt máy:

| Đoạn | Giờ |
| --- | --- |
| Kế hoạch, trình Cổng Kế hoạch | 0,5 |
| Viết mã và bài, gồm chạy bài trước mỗi commit; gồm cả chỗ riêng của lời báo đứng lâu | 4–5 |
| Một vòng chấm | 4 |
| Sửa và vòng chấm thứ hai, nếu có | 4–5 |
| **Đạt ngay vòng một** | **khoảng 9** |
| **Hai vòng, nên dùng số này để xếp lịch** | **khoảng 14** |

Căn cứ của giờ chấm: vòng một của `doi-vai-khong-de-len-nhau` mất 3 giờ 40 phút, của `don-mot-khoi-mot-kieu` 5 giờ 50 phút. Cả đoạn duyệt tới thẻ ký của hàng
đổi vai (7 tiêu chí, hai vòng) là gần 16 giờ, gồm cả giờ chờ. AC-10 đã tách ra hàng nối (chủ kho chọn 27/12). Hỏi-4 chọn «làm cùng» thì thêm khoảng 4 giờ.

## Lệnh quét

```bash
/usr/bin/grep -rnE "<(FormDialog|LayerForm)\b" src --include=*.tsx | /usr/bin/grep -v "\.test\."
```
```bash
/usr/bin/grep -rnE "useChange\(\)|remove: \{" src --include=*.tsx | /usr/bin/grep -vE "\.test\.|/proto/"
```

27/12 trên main mới: 18 chỗ `FormDialog` (16 dùng thẳng, một bản mẫu, một là khung `LayerForm`), 7 chỗ `LayerForm`, 3 nơi gọi `useChange`.

## Bài cũ

Theo mã thì không bài nào phải nới; chưa chạy. Bài trình duyệt nào bấm hộp xác nhận sớm hơn 0,6 giây thì chuyển sang hàm chờ chung
`pressAnswer`, không bớt câu đòi nào: 5 tệp ở `tests/e2e`, khoảng 15 tệp ở `tests/e2e-db`.

## Thứ tự

| Hàng | Chồng ở | Thứ tự |
|---|---|---|
| «chạm hai lần không đổi giá» (Mac Studio) | `listing-cell-edit.tsx`; bài bấm thật | trước hàng nối; hàng này không đợi |
| `doi-vai-khong-de-len-nhau` | `member-dialogs.tsx` | đã vào nhánh chính |
| BL-1 | chưa thấy chồng tệp | không ràng buộc |

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->
### 1. Luồng

- Suôn sẻ: gõ → lưu → rời ngay → lưu xong, lời báo như hôm nay.
- Biên: rời lúc đang lưu, đang gõ việc khác thì lần lưu cũ hỏng → lời báo có «Mở lại» → bấm thì được hỏi trước.
- Lỗi & quay lại: lần lưu hỏng → «Mở lại» → hộp cũ đủ chữ và câu lỗi → lưu lần nữa.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Xem, sửa căn và gắn dự án | dòng của lưới / về lưới |
| Contact (contacts) | Xem, gộp và xoá liên hệ | thanh trái / về lưới |
| Settings (members) | Mời người, đổi vai, khoá | cột thứ hai / ở lại |
| Settings (company-layer) | Đặt nhãn, trường, cách viết và dự án của sàn | cột thứ hai / ở lại |
| Settings (handover) | Bàn giao căn và khách của người đã khoá | cột thứ hai / ở lại |
| Settings (company-zalo) | Nối và ngắt Zalo của sàn | cột thứ hai / ở lại |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-empty | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-error | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-no-results | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-ho-so-bo-thay-doi | inventory | «Bỏ thay đổi?» cả khi bấm «Mở lại» lúc đang gõ | «Ở lại» hay «Bỏ thay đổi» |
| ST-inventory-xoa-can-confirm | inventory | như hôm nay; nút làm chưa nhận trong 0,6 giây đầu | đọc rồi bấm, hay «Thôi» |
| ST-inventory-doi-nguoi-giu-xung-dot | inventory | như hôm nay, kể cả khi hộp được mở lại | chọn lại rồi lưu |
| ST-contacts-loading | contacts | không đổi trong hàng này | như hôm nay |
| ST-contacts-empty | contacts | không đổi trong hàng này | như hôm nay |
| ST-contacts-error | contacts | không đổi trong hàng này | như hôm nay |
| ST-contacts-no-results | contacts | không đổi trong hàng này | như hôm nay |
| ST-contacts-merge | contacts | mở lại thì còn người đã chọn, kèm câu lỗi | tự bấm gộp lần nữa |
| ST-contacts-conflict | contacts | như hôm nay, kể cả khi hộp được mở lại | chọn lại rồi lưu |
| ST-members-loading | members | không đổi trong hàng này | như hôm nay |
| ST-members-empty | members | không đổi trong hàng này | như hôm nay |
| ST-members-error | members | không đổi trong hàng này | như hôm nay |
| ST-members-no-results | members | không đổi trong hàng này | như hôm nay |
| ST-company-layer-loading | company-layer | không đổi trong hàng này | như hôm nay |
| ST-company-layer-empty | company-layer | không đổi trong hàng này | như hôm nay |
| ST-company-layer-error | company-layer | không đổi trong hàng này | như hôm nay |
| ST-company-layer-no-results | company-layer | không đổi trong hàng này | như hôm nay |
| ST-handover-loading | handover | không đổi trong hàng này | như hôm nay |
| ST-handover-empty | handover | không đổi trong hàng này | như hôm nay |
| ST-handover-error | handover | không đổi trong hàng này | như hôm nay |
| ST-handover-no-results | handover | không đổi trong hàng này | như hôm nay |
| ST-company-zalo-loading | company-zalo | không đổi trong hàng này | như hôm nay |
| ST-company-zalo-empty | company-zalo | không đổi trong hàng này | như hôm nay |
| ST-company-zalo-error | company-zalo | không đổi trong hàng này | như hôm nay |
| ST-company-zalo-no-results | company-zalo | không đổi trong hàng này | như hôm nay |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Mở lại thì con trỏ về ô có lỗi, không có thì ô đầu tiên. Lời báo và nút tới được bằng phím như mọi lời báo.
- Trong 0,6 giây đầu nút làm trông như thường và không mờ đi; cú bấm sớm không làm gì. Người dùng máy đọc màn hình không bị chặn.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Hộp nhập chung, hộp xác nhận chung | mở rộng | thêm luật vào khối đang có |
| Lời báo có một nút | dùng | đã có ở lời báo sau khi gửi link |
| Dải báo đầu màn | mở rộng | thêm nút gọi hàm; có nút ấy thì đứng yên khi cuộn |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: một-cột-cuộn
Căn cứ: các màn giữ bố cục đang có; hàng chỉ đổi cách hộp đóng, mở lại và nhận câu trả lời.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Lưu rồi đi làm việc khác mà không mất thứ vừa gõ |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
