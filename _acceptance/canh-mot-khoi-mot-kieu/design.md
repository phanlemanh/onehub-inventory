# Thiết kế: canh «một khối, một kiểu» (NQ-B)

## Cách làm

1. **Khung hồ sơ nhớ nhiều phần.** `record-panel.tsx` hôm nay giữ một `leaveRef`; mỗi lần vẽ, nơi gọi sau ghi đè nơi gọi trước,
   kể cả bằng `null` (`listing-record-edit.tsx:342`). Đổi thành một bảng theo khoá của từng nơi gọi. `useRecordLeave` giữ
   nguyên chữ ký. Rời hồ sơ: có nơi nào `dirty` thì hỏi một lần bằng câu của nơi đầu tiên; bỏ thì chạy `onLeave` của mọi nơi.
2. **Sửa nhanh giá** (`quick-edit.tsx`): `useLeaveAsk(true)` như ngăn kết quả cuộc gọi của NQ-A. «Đã gõ» là chữ trong ô khác
   chữ lúc mở. Ngăn đổi trạng thái không có ô gõ nên không đổi.
3. **Chủ nhà** (`owner-part.tsx`): `useRecordAsk` cho «Thôi», «Sửa» và «Ghi chủ nhà»; `useRecordLeave` cho đường đóng hồ sơ.
   «Đã gõ» khi ghi: tên hay số khác rỗng; khi sửa: tên hay dãy số khác lúc mở, bỏ qua ô số trống mới thêm. «Vai» không tính.
4. **Lời nhắn** (`copy-panel.tsx`, `inventory-send.tsx`): nhớ câu đã chép bằng «Chép tất cả»; «đã gõ» là lời nhắn khác câu mẫu
   và khác câu đã chép. Chép bị trình duyệt chặn thì chưa tính là đã chép. `useRecordLeave` gọi trong một thành phần con ở đáy
   ngăn, vì `useCopyPanel` chạy ngoài khung hồ sơ. Mở căn khác trên lưới đi qua lời hỏi của khung. «Bỏ chọn» và «Gửi cho khách» lần nữa nằm ngoài ngăn, nên
   `inventory-send.tsx` hỏi bằng `useLeaveAsk`.
5. **Câu chữ** lấy nguyên từ `FRAME_COPY.discard`; không thêm câu mới.
6. **Phép canh** nằm trong `tests/mot-khoi-mot-kieu/`: một bộ đọc cây cú pháp (gói `typescript` đã có), năm bài, một tệp dữ
   liệu khai. Bài trong `tests/` tự chạy theo bộ bài hiện có, không sửa `Makefile` hay CI.

   | Phép canh | Đọc gì | Đỏ khi |
   |---|---|---|
   | ô gõ | mọi `Input`, `Textarea` và họ hàng, trừ ô chỉ đọc và ô tệp | ô không nối phép hỏi, không có dòng «nơi giữ», không có dòng miễn |
   | nút khoá | mọi thuộc tính `disabled`, `busy` của `Button` | biểu thức đọc tên ngoài nhóm bận mà không có dòng khai |
   | nút đầu màn | trình duyệt thật ở 1440, chỗ `page-header-action`; và danh sách tệp truyền nút vào đầu màn | cao khác 28, có biểu tượng, hay màn chưa vào phép đo |
   | thiết lập khối | mọi khối của `src/components/candidate` và `templates` dùng ở từ hai tệp | dùng một mình, thiếu một mình, gộp không đọc được, dòng khai thừa |
   | ngày | `toLocaleDateString`, `Intl.DateTimeFormat`, ghép `getDate`/tháng hay cắt chuỗi ngày rồi nối bằng `/` | ngoài `src/lib/format` mà không có dòng khai |

   Phép canh ô gõ xét từng ô: lần các tên trong `value` của ô và các tên trong biểu thức `dirty` truyền cho phép hỏi, qua
   biến và hàm cùng tệp; hai tập không gặp nhau thì ô chưa nối. Ô trong `FormDialog` coi là đã nối vì hộp ấy tự hỏi. Giới hạn: máy
   biết chữ có vào điều kiện, không biết điều kiện đúng; phần đúng do E1–E4 giữ.

   Dòng «nơi giữ» được kiểm: tệp giữ phải thật sự nhập thành phần ấy và tự nó đã nối phép hỏi.
7. **Dữ liệu khai** có hai loại tách nhau: `lyDo` (kiểu riêng có lý do, ở lại lâu dài) và `no` (nợ, mang mã hàng sẽ trả). Số dòng nợ
   được ghim bằng 6; muốn thêm thì phải sửa số ấy trong cùng thay đổi, nên người soát thấy.
8. **Sổ.** Một dòng `one-block-one-look` trong `design/decisions.yaml` trỏ các bài; một mục ngắn trong `design/behaviors.md`.
   `leave-unsaved-asks` và `submit-not-disabled` thêm bài quét vào chỗ «check».

## Số đếm lại ngày 24/12 trên bản chính

| Việc | Nháp 20/12 | Nay |
|---|---|---|
| Chỗ gõ rồi đóng là mất | 4 | 4, thêm ba lối mất chữ trong đó (đổi sang chủ nhà khác, «Bỏ chọn», «Gửi cho khách» lần nữa) |
| Chỗ hỏi thừa | 2 | 2 |
| Nút có điều kiện khoá | 44 | 46: 31 chỉ đọc tên bận, 15 phải xét tay |
| Nút khoá sai luật | 3 | 3, trong đó «Gửi cho khách» đã ký |
| Nút đầu màn lệch | 3 cao, 1 dấu cộng | 2 cao; dấu cộng đã hết |
| Khối dùng từ hai tệp | 18 | 19 |
| Thiết lập phải khai | 18 | 20: 15 dùng một mình, 5 thiếu một mình |
| Ngày viết ngoài hàm chung | 1 | 2 |

Mười lăm nút phải xét: 3 nút sai luật ở trên; 2 nút trước/sau của hồ sơ (hết danh sách); 1 nút thêm khoản phí (chờ tải, có lý do); 2 nút
đang đọc tệp; 1 nút chuẩn bị ảnh; 1 nút trang tệp quá giới hạn (có câu); 2 nút của phần còn thiếu khi đang khoá lưu; 2 nút
đang bận dưới tên khác; 1 nút «Hôm nay» khi mất mạng (chữ nút đổi). Mười hai nút sau và «Gửi cho khách» là 13 dòng `lyDo`; «Lưu góc nhìn» và «Chép tất cả» là 2 dòng nợ. 31 + 13 + 2 = 46.

Hai mươi thiết lập phải khai: Bảng hàng 11 trên khung lưới (khoá cột đầu, góc nhìn mở đầu, lọc ở dòng công cụ, cột ẩn sẵn, lọc từ
địa chỉ chưa áp, việc chính, nhóm dòng, tên nhóm trống, dòng thêm, danh sách điện thoại, dấu trong ô); ngăn đáy 2 (mở từ cạnh,
nơi trả con trỏ); hộp thoại 1 (huy hiệu cạnh tên); danh sách khung 1 (nút cạnh tên). Thiếu một mình: Nạp tệp 4 (đổi bề rộng cột,
thử lại, lý do trống, việc ở đầu); ô theo kiểu 1 (loại giao dịch, ở bản nháp căn).

## Vì sao tách phép canh «Màn cùng khối»

Nó đổi luật trình cổng của mọi hàng về sau, nằm ở `tools/proof_gate/**`, và không dùng chung mã với năm phép canh kia. Gộp vào thì hợp
đồng thành 11 tiêu chí, quá mục tiêu 8–10, và luật cổng đổi giữa lúc hàng khác đang chờ cổng. Tách thì phạm vi tối thiểu của
hàng trong lộ trình thiếu một phần cho tới khi NQ-D xong; vì vậy đây là câu cho chủ kho.

## Bài cũ đổi theo

| Bài | Đổi gì |
|---|---|
| `tests/sua-nhanh-tren-dien-thoai.test.tsx`, ca AC-6 | gõ rồi «Thôi»: thêm bước hỏi, bỏ rồi mới đóng, vẫn 0 lần ghi |
| `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`, ca AC-1 | ba lối đóng thêm bước hỏi |
| `tests/e2e-db/khung-luoi-3.spec.ts` | xét lại chỗ đóng ngăn giá sau khi gõ |
| `src/modules/contacts/ui/owner-part.test.tsx` | các ca «Thôi» sau khi gõ |
| `tests/e2e/sua-go-xoa-du-lieu.spec.ts`, `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts` | «Thôi» khi đang sửa chủ nhà |
| `tests/chep-cho-khach-ngan.test.tsx`, `tests/inventory-gui-link.test.tsx`, `tests/e2e/chep-cho-khach.spec.ts`, `tests/e2e-db/gui-link.spec.ts` | xét lại chỗ đóng ngăn sau khi sửa lời nhắn |
| `tests/ap-0312/nut-gui.test.tsx` | giữ nguyên tám nút; phép quét mới đứng cạnh, không thay |

Không ca nào bị bỏ hay nới. Ba bài trong `tests/e2e-db/` cần Postgres nên cần lượt máy; E12 chạy cả ba.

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
