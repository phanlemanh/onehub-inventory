# Thiết kế: canh «một khối, một kiểu» (NQ-B)

## Cách làm

1. **Khung hồ sơ nhớ nhiều phần.** `record-panel.tsx` hôm nay giữ một `leaveRef`; mỗi lần vẽ, nơi gọi sau ghi đè nơi gọi trước,
   kể cả bằng `null` (`listing-record-edit.tsx:342`). Đổi thành một bảng theo khoá của từng nơi gọi. `useRecordLeave` giữ
   nguyên chữ ký. Rời hồ sơ: có nơi nào `dirty` thì hỏi một lần bằng câu của nơi đầu tiên; bỏ thì chạy `onLeave` của mọi nơi.
   `useRecordAsk` cho bỏ trống phần lời hỏi (khung đã cho phép, kiểu dữ liệu thì chưa): khi ấy dùng lời của nơi đang gõ dở.
   Khung hôm nay chỉ nhớ con trỏ ở thân ngăn, nên «Ở lại» từ ô lời nhắn ở đáy ngăn không trả được con trỏ về; vùng nhớ mở rộng ra
   cả đáy ngăn.
   **Việc mở đè cũng qua lời hỏi.** Các hàm mở bản nháp, ngăn gửi và hồ sơ hôm nay ghi thẳng địa chỉ trang, nên khung đổi ruột mà
   không hỏi. Đổi: chúng đi qua lời hỏi của khung đang gắn, bằng câu của chính nơi đang gõ. Chỗ nào đi thẳng thì có một dòng lý do:
   vừa lưu xong bản nháp (căn, Liên hệ); căn vừa bị xoá; ngăn gửi mở bằng địa chỉ mà chưa tích căn nào; «Mở hồ sơ» trong bản nháp
   căn. «Mở hồ sơ» là một thành phần dùng ở hai nơi (`OpenRecordLink`). Trong bản nháp nó đi thẳng như hôm nay: mã căn vừa gõ đã
   tính là chữ, nên hỏi ở đây là lần nào cũng hỏi; NQ-C xét cùng cách tính «đã gõ» của bản nháp. Ở dòng thêm cuối lưới nó hỏi, vì
   lúc ấy hồ sơ bên cạnh có thể đang gõ dở. Nơi gọi nói rõ mình thuộc loại nào, nên dòng lý do chỉ gắn vào nhánh của bản nháp. Bản nháp đang mở mà bấm «Thêm căn» lần nữa hay Enter mã khác ở
   dòng thêm thì không gì bị thay, nên không hỏi (`them-can-tren-luoi`, đã ký). «Ghi cuộc gọi» ở chân hồ sơ (`call-footer.tsx`) và
   lần chào khác của căn (`listing-record-edit.tsx`) hỏi bằng `useRecordAsk`.
2. **Sửa nhanh giá** (`quick-edit.tsx`): `useLeaveAsk(true)` như ngăn kết quả cuộc gọi của NQ-A. «Đã gõ» là chữ trong ô khác
   chữ lúc mở. «Lưu» khi giá như cũ (viết khác mà cùng giá trị), và ngăn đã khoá vì căn vừa bán, thì đóng ngay, không hỏi. Ngăn đổi
   trạng thái không có ô gõ nên không đổi.
3. **Chủ nhà** (`owner-part.tsx`): `useRecordAsk` cho «Thôi» và «Sửa» ở chủ nhà khác; `useRecordLeave` cho đường đóng hồ sơ.
   «Đã gõ» khi ghi: tên hay số khác rỗng; khi sửa: tên hay dãy số khác lúc mở, bỏ qua ô số trống mới thêm. «Vai» không tính.
   «Sửa» phải hỏi trước khi lấy số: hôm nay nó lấy số trước, nên chọn «Ở lại» vẫn để lại một dấu xem số. «Ghi chủ nhà» lúc đang
   sửa không làm mất gì (hai khung cùng mở), nên không hỏi. Sửa kèm một lỗi cùng chỗ: khi máy chủ báo một chủ nhà đã xoá dữ liệu,
   mã đóng khung sửa của bất kỳ ai; nay chỉ đóng khi đúng người ấy đang được sửa. «Dùng bản mới» khi hai người cùng sửa là lựa chọn
   có chủ ý, không hỏi. Esc vẫn đóng cả hồ sơ như hôm nay, nay hỏi trước.
4. **Lời nhắn** (`copy-panel.tsx`, `inventory-send.tsx`): nhớ câu đã chép bằng «Chép tất cả»; «đã gõ» là lời nhắn khác câu mẫu
   và khác câu đã chép. Chép bị trình duyệt chặn thì chưa tính là đã chép. `useRecordLeave` gọi trong một thành phần con ở đáy
   ngăn, vì `useCopyPanel` chạy ngoài khung hồ sơ. Mở căn khác trên lưới đi qua lời hỏi của khung. «Bỏ chọn» và «Gửi cho khách» lần
   nữa nằm ngoài ngăn, nên `inventory-send.tsx` hỏi bằng `useLeaveAsk`. Lời nhắn nằm ngoài ngăn, nên chọn «Bỏ thay đổi» phải xoá
   luôn nó; không xoá thì lần bấm sau lại hỏi về câu đã bỏ.
5. **Trạng thái Gọi** (`call-mode.tsx`): đưa giá chốt và ngày chốt vào điều kiện «đã nhập». Hôm nay người dùng không thấy gì đổi,
   vì hai ô ấy chỉ hiện khi đã chọn kết quả, mà đã chọn thì đang hỏi. Nhận lối khuyên ở Hỏi-1 rồi NQ-C bỏ phần «đã chọn» thì thiếu
   hai ô ấy là mất chữ không hỏi.
6. **Câu chữ** lấy nguyên từ `FRAME_COPY.discard`; không thêm câu mới.
7. **Phép canh** nằm trong `tests/mot-khoi-mot-kieu/`: một bộ đọc cây cú pháp (gói `typescript` đã có), bốn bài canh, một bài giữ sổ nợ, một tệp dữ
   liệu khai. Tên khối và tên hàm riêng của kho chỉ nằm ở tệp ấy, không nằm trong bộ đọc. Bài trong `tests/` tự chạy theo bộ bài hiện có, không sửa `Makefile` hay CI.

   | Phép canh | Đọc gì | Đỏ khi |
   |---|---|---|
   | ô gõ | mọi `Input`, `Textarea` và họ hàng, trừ ô chỉ đọc và ô tệp | ô không nối phép hỏi (kể cả ô trong hộp thoại đã tắt câu hỏi), không có dòng «nơi giữ», không có dòng miễn |
   | mở đè hồ sơ (cùng bài với ô gõ) | mọi chỗ nhắc tới hàm mở, đóng địa chỉ hồ sơ và hàm vào trạng thái Gọi, kể cả truyền hàm theo tên («Thêm căn khác» trong «…») hay đổi tên lúc xuất lại (`row-pick.tsx`); và chỗ ghi thẳng tham số địa chỉ của hồ sơ | đi vòng qua lời hỏi mà không có dòng lý do |
   | nút khoá | mọi thuộc tính `disabled`, `busy` của `Button` | biểu thức đọc tên ngoài nhóm bận mà không có dòng khai |
   | nút đầu màn | trình duyệt thật ở 1440, đã đăng nhập, chỗ `page-header-action`; và danh sách tệp truyền nút vào đầu màn, trừ trang mẫu `src/app/(app)/proto/**` | cao khác 28, có biểu tượng, hay màn chưa vào phép đo |
   | ngày | `toLocaleDateString`, `Intl.DateTimeFormat`, ghép `getDate`/tháng hay cắt chuỗi ngày rồi nối bằng `/`; trong tệp màn, cắt chuỗi ngày rồi hiện thẳng | ngoài `src/lib/format` mà không có dòng khai |

   Phép canh ô gõ xét từng ô: lần chữ trong `value` của ô tới biểu thức `dirty` truyền cho phép hỏi, theo trọn đường thuộc tính
   (`draft.closePrice`, không phải chỉ tên gốc `draft`), qua biến, hàm, tham số của `map` và vỏ hộp thoại cùng tệp; không gặp nhau
   thì ô chưa nối. Ô trong `FormDialog` coi là đã nối vì hộp ấy tự hỏi, trừ khi hộp đặt `askBeforeDiscard` thành `false`. Giới hạn:
   máy biết chữ có vào điều kiện, không biết điều kiện đúng; phần đúng do E1–E4 giữ.

   Thành phần chỉ bọc ô, còn chữ nằm ở tệp khác, thì khai một dòng «nơi giữ» nêu tệp giữ và chữ tương ứng ở tệp ấy. Máy kiểm cả
   hai: tệp giữ thật sự dựng thành phần ấy, và chữ ấy có trong điều kiện «đã gõ» của tệp giữ. Bản nháp căn bắt mọi cú gõ ở thân bản
   nháp, nên mọi ô bên trong tính là đã nối.

   Năm mươi sáu ô ngày 24/12: 14 trong hộp thoại đang hỏi; 21 ở nơi đã nối; 6 ở bốn nơi hàng này nối; 15 miễn có lý do. Mười lăm
   ô miễn: 2 ô đăng nhập; 3 ô lọc và ô tìm; 4 ô sửa trên lưới (luật 03/12: bấm ngoài là lưu, Esc là bỏ); 2 ô Thuế phí và 2 ô Nạp
   tệp (trọn trang, không có lối đóng); 1 ô mã căn ở dòng thêm (chữ ở lại trong ô); 1 ô phần trăm phí môi giới ở bảng tính (số tính
   thử, không lưu ở đâu). Ô chọn dự án dùng thêm ở Nạp tệp nên có thêm một dòng miễn cho nơi ấy.
8. **Dữ liệu khai** có hai loại tách nhau: `lyDo` (kiểu riêng có lý do, ở lại lâu dài) và `no` (nợ, mang mã hàng sẽ trả). Số dòng nợ
   được ghim bằng 5; muốn thêm thì phải sửa số ấy trong cùng thay đổi, nên người soát thấy.
9. **Sổ.** Một dòng `one-block-one-look` trong `design/decisions.yaml` trỏ các bài; một mục ngắn trong `design/behaviors.md`.
   `leave-unsaved-asks` và `submit-not-disabled` thêm bài quét vào chỗ «check».

## Số đếm lại ngày 24/12 trên bản chính

| Việc | Nháp 20/12 | Nay |
|---|---|---|
| Ô gõ chữ | — | 56 ô ở 28 tệp; đếm bằng cây cú pháp và bằng cách đọc chữ, hai số khớp |
| Chỗ gõ rồi đóng là mất | 4 | 4, thêm ba lối mất chữ trong đó (đổi sang chủ nhà khác, «Bỏ chọn», «Gửi cho khách» lần nữa) và lối mở đè ở mục dưới |
| Chỗ hỏi thừa | 2 | 2 |
| Nút có điều kiện khoá | 44 | 46: 31 chỉ đọc tên bận, 15 phải xét tay |
| Nút khoá sai luật | 3 | 0: ba nút của bản nháp đều có lý do đúng |
| Nút đầu màn lệch | 3 cao, 1 dấu cộng | 2 cao; dấu cộng đã hết |
| Khối dùng từ hai tệp | 18 | 19 |
| Thiết lập phải khai (đã bỏ khỏi hàng) | 18 | 20: 15 dùng một mình, 5 thiếu một mình |
| Ngày viết ngoài hàm chung | 1 | 3: Nhật ký quản trị, câu báo yêu cầu xoá ở Liên hệ, danh sách lần nạp gần đây |

Mười lăm nút phải xét, đều có lý do đúng: 2 nút trước/sau của hồ sơ (hết danh sách); 1 nút thêm khoản phí (chờ tải, có lý do); 2 nút
đang đọc tệp; 1 nút chuẩn bị ảnh; 1 nút trang tệp quá giới hạn (có câu); 2 nút của phần còn thiếu khi kết quả đã chọn chỉ ghi cuộc gọi (có câu); 2 nút
đang bận dưới tên khác; 1 nút «Hôm nay» khi mất mạng (chữ nút đổi); «Lưu thay đổi» của góc nhìn (chỉ hiện khi đã đổi); «Chép tất cả»
(hết căn thì ngăn ghi số căn là 0, quá 30 thì có câu nói mức tối đa); «Gửi cho khách» (quá 30 hay không căn nào gửi được, dải chọn nói rõ). 31 + 15 = 46, không dòng nợ.

Phép so thiết lập khối chung đã bỏ khỏi hàng ngày 24/12; số dưới đây giữ lại làm đầu vào cho NQ-D. Hai mươi thiết lập phải khai: Bảng hàng 11 trên khung lưới (khoá cột đầu, góc nhìn mở đầu, lọc ở dòng công cụ, cột ẩn sẵn, lọc từ
địa chỉ chưa áp, nút góc nhìn, nhóm dòng, tên nhóm trống, dòng thêm, danh sách điện thoại, dấu trong ô); ngăn đáy 2 (mở từ cạnh,
nơi trả con trỏ); hộp thoại 1 (huy hiệu cạnh tên); danh sách khung 1 (nút cạnh tên). Thiếu một mình: Nạp tệp 4 (đổi bề rộng cột,
thử lại, lý do trống, việc ở đầu; màn này chỉ dùng khung lưới lúc đang chờ nên không cần); ô theo kiểu 1 (loại giao dịch, ở bản nháp
căn).

## Lối mất chữ vì việc khác mở đè, thử ngày 24/12

Thử bằng bài tạm ngoài kho, dựng khối thật của sản phẩm (khung hồ sơ, hồ sơ căn đủ phần, ngăn gửi khách, lưới Bảng hàng, màn Liên hệ).
Ca đối chứng «đóng bằng ×» hỏi đúng ở mọi nơi vốn đã nối.

| Đang gõ ở | Bấm | Hôm nay |
|---|---|---|
| Hồ sơ căn đang sửa, trạng thái Gọi | «Thêm căn», dòng thêm ở cuối lưới, «Gửi cho khách» | không hỏi, chữ mất |
| Bản nháp căn | «Gửi cho khách» | không hỏi, chữ mất |
| Phần Chủ nhà | ×, Esc, «Thôi», căn sau, «Sửa» ở chủ nhà khác | không hỏi, chữ mất (hai trong bốn chỗ hàng này sửa) |
| Phần Chủ nhà | «Ghi cuộc gọi», lần chào khác của căn | không hỏi, chữ mất; «Thôi» quay lại cũng không còn |
| Phần Chủ nhà, đang sửa một người | «Hiện số» của người khác vừa bị xoá dữ liệu | khung đang sửa bị đóng, chữ mất |
| Phần Chủ nhà, đang sửa một người | «Ghi chủ nhà» | hai khung cùng mở, chữ còn |
| Ngăn gửi khách | «Thêm căn» | ngăn đóng, mở lại thì lời nhắn về câu mẫu |
| Liên hệ đang sửa | «Thêm liên hệ» | không hỏi, chữ mất |
| Hồ sơ đang mở, có ô đang gõ | đổi trạng thái lọc của Bảng hàng | hồ sơ vẫn mở, ruột dựng lại, chữ mất |
| Hồ sơ đang mở trên điện thoại | xoay từ 390 sang 844 | khung đổi kiểu, ruột dựng lại, chữ mất |

Hai dòng cuối để ra hàng riêng, các dòng trên nằm trong hàng này. Hai dòng cuối khác gốc: người dùng không định rời nên hỏi là sai,
phải giữ chữ khi ruột bị dựng lại. Việc ấy chạm khoá của lưới và cách khung đổi kiểu theo khổ, nên thành hàng riêng NQ-E.
Bấm tiêu đề cột, bỏ ghim cột và gõ ô lọc thì ruột giữ nguyên.

## Hai phép canh chờ công cụ chung

**So thiết lập khối chung.** Chủ kho bỏ khỏi hàng ngày 24/12. Đặc tả 0038 của design assembly (duyệt 20/12) giữ việc ấy cho mọi kho, và
đòi lời chủ kho cho từng ngoại lệ, trong khi hàng này định để máy soạn 20 dòng lý do. Dựng cả hai là hai luật cho một việc.

**Kê «Màn cùng khối».** Nó đổi luật trình cổng của mọi hàng về sau, nằm ở `tools/proof_gate/**`, và không dùng chung mã với bốn phép canh
còn lại. Design assembly đã viết trang đề nghị cho kit làm đúng việc ấy ở Cổng Phạm vi (đề nghị D1); lệnh kể chỗ dùng mà nó cần có từ
0.144.0, kho này đang ở 0.142.0. Kit chưa nhận. Tự dựng ở đây thì nhanh hơn nhưng là bản thứ hai.

Vì vậy khuyên một hàng NQ-D nhận cả hai phép khi công cụ có, thay vì tự dựng (Hỏi-3). Phạm vi tối thiểu của hàng trong lộ trình thiếu
hai phần cho tới lúc ấy.

## Bài cũ đổi theo

| Bài | Đổi gì |
|---|---|
| `tests/sua-nhanh-tren-dien-thoai.test.tsx`, ca AC-6 «way out» | gõ giá rồi «Thôi»: thêm bước hỏi, bỏ rồi mới đóng, vẫn 0 lần ghi |
| `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`, ca AC-1 ba lối đóng | thêm bước hỏi ở cả ba lối |
| `tests/e2e/sua-go-xoa-du-lieu.spec.ts`, bước gõ tên rồi «Thôi» ở khung sửa chủ nhà | thêm bước hỏi, vẫn 0 lần gửi |
| `src/modules/contacts/ui/owner-part.test.tsx` | chưa có ca nào gõ rồi rời: viết thêm, không sửa ca cũ |

Đã đọc từng ca của các bài còn lại chạm bốn chỗ này (`chep-cho-khach`, `gui-link`, `so-chu-nha`, `khung-luoi-3`, bản có Postgres của
`sua-go-xoa-du-lieu`): không ca nào gõ rồi rời, nên không phải sửa, chỉ chạy lại. Trọn bộ bài lộ thêm ca nào thì ca ấy cũng thêm bước
hỏi và ghi vào sổ. Không ca nào bị bỏ hay nới: E12 đếm số ca và số câu khẳng định của mọi bài cũ mà hàng này sửa.

Phép đo nút đầu màn cần đăng nhập, nên đứng ở `tests/e2e-db/mot-khoi-mot-kieu.spec.ts` và cần Postgres, cùng bốn bài cũ có Postgres
của E12. Bài `tests/e2e-db/luoi-mot-kieu.spec.ts` đã đo bốn màn có lưới (so chúng với nhau); giữ nguyên bài ấy vì PR 403 đang sửa nó.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->
### 1. Luồng

- Suôn sẻ: mở nơi nhập → gõ → «Lưu» hay «Chép tất cả» → đóng, không hỏi.
- Biên: gõ rồi lỡ đóng → «Bỏ thay đổi?» → «Ở lại» về ô đang gõ, hoặc «Bỏ thay đổi» đi tiếp lối vừa bấm.
- Lỗi & quay lại: lưu lỗi thì chữ còn nguyên, đóng thì vẫn hỏi; bị từ chối vì quyền thì đóng ngay.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đọc và sửa một căn, gửi căn cho khách | dòng của lưới / đóng ngăn về lưới |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-ho-so-bo-thay-doi | inventory | «Bỏ thay đổi?» · «Chữ bạn vừa gõ chưa được lưu; bỏ thì mất, ở lại thì còn nguyên.» | «Ở lại» hay «Bỏ thay đổi» |
| ST-inventory-sua-nhanh-gia | inventory | ngăn như hôm nay; đóng khi giá đã đổi thì hộp trên hiện | gõ tiếp, lưu, hay đóng |
| ST-inventory-sua-chu-nha | inventory | phần sửa như hôm nay; rời khi đã đổi thì hộp trên hiện | gõ tiếp, lưu, hay rời |
| ST-inventory-copy-ready | inventory | ngăn như hôm nay; đóng khi lời nhắn chưa chép thì hộp trên hiện | chép, hay đóng |
| ST-inventory-loading | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-empty | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-error | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-no-results | inventory | không đổi trong hàng này | như hôm nay |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Esc ở nơi nhập thì hỏi; Esc ở hộp hỏi là «Ở lại». Con trỏ đầu tiên của hộp ở «Ở lại».
- Chỉ một hộp hỏi mỗi lần rời, dù nhiều phần đang gõ dở.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Hộp «Bỏ thay đổi?» của hồ sơ | dùng | cùng việc, cùng chữ |
| Khung hồ sơ bên cạnh | mở rộng | nhớ nhiều phần đang gõ dở thay vì một |
| Ngăn đáy | dùng | không thêm thiết lập |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: một-cột-cuộn
Căn cứ: các ngăn giữ nguyên bố cục đang có; hàng chỉ thêm câu hỏi, không có khuôn nào để chọn lại.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Sửa giá, ghi chủ nhà, soạn lời nhắn mà không mất chữ khi lỡ đóng |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
