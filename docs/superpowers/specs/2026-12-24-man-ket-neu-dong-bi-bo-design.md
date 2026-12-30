# Màn kết của lần nạp nêu dòng đã hứa mà không được thêm — thiết kế

Ngày 24/12/2026 · hồ sơ `_acceptance/man-ket-neu-dong-bi-bo/` · dãy K đợt studio · gốc: câu 249, chủ kho gõ «Nhận hạn chế» ở phiên dãy U
lúc 13:57 cho lối mở thêm hàng này. Đọc trên mã `a31396589` (hàng `can-moi-nap-tu-khop`, chưa vào main).

## Vấn đề

Bước Xem trước hứa «12 dòng sẽ thêm». Bấm Áp thì máy đọc lại cả tệp: số dòng sẽ thêm đã đổi thì máy dừng, chưa ghi gì, và cho xem trước lại.
Qua cửa ấy rồi, tệp được ghi theo từng lô 200 dòng, và mỗi lô lại được đánh dấu theo dữ liệu lúc đó. Dữ liệu đổi trong lúc các lô đang ghi thì
một dòng đã hứa có thể bị bỏ. Hiếm hơn: hai thay đổi bù nhau trước khi bấm Áp (một căn vừa có tin, một căn khác vừa đóng tin) giữ nguyên các con số,
nên máy không dừng. Màn kết chỉ nói «Đã thêm 10 dòng»: người nạp phải tự trừ, và không biết hai dòng nào, vì sao.

| Lý do lúc ghi                                   | Ví dụ                                                                                  |
| ----------------------------------------------- | -------------------------------------------------------------------------------------- |
| Căn đã được một dòng khác của chính tệp này lấy | giữa hai lô, Quản trị sàn đặt dự án làm hai mã của tệp thành một căn                   |
| Căn đã có tin rao đang mở từ ngoài tệp          | người khác vừa đăng căn ấy khi tệp đang ghi                                            |
| Mã nay trỏ nhiều căn                            | danh mục vừa thêm một căn cùng mã                                                      |
| Mã nay đang ở một dự án khác                    | người khác vừa đặt dự án cho căn chờ ấy                                                |
| Lý do hiếm khác                                 | mã dạng ngày «8-May» đang là căn chờ thì bị gỡ; tin đã lấy căn bị hoàn tác ngay sau đó |

Ví dụ thứ nhất có thật: ca «known limit» trong `tests/db/can-moi-nap-tu-khop.db.test.ts` của dãy U (`6764d33cc`), chủ kho nhận làm hạn chế lúc
13:57. Bài quét của dãy U gặp 296 cảnh thiếu tin ở cả bản cũ lẫn bản mới; đó là cảnh máy sinh ngẫu nhiên, không phải tỉ lệ ở tệp thật.

## Phạm vi

Gồm: màn kết của Nạp tệp và hộp dán vào Bảng hàng nêu từng dòng đã hứa mà không được thêm, kèm số dòng, mã và lý do.

Không làm: đổi dòng nào được ghi, hay cách khớp căn. Hàng này chỉ nói ra điều đã xảy ra.

## Người nạp thấy gì

Màn kết của Nạp tệp, ngay dưới «Đã thêm 10 dòng»:

> 2 dòng chưa thêm được, dù lúc xem trước máy báo sẽ thêm:
>
> Dòng 4 · LK09-01 · Căn này đã lấy ở dòng 1 của tệp.
> Dòng 9 · S2.03-1208 · Căn này đã có tin rao đang mở.
>
> Số dòng đếm từ dòng ngay dưới tiêu đề, không tính dòng trống. Các dòng này không đổi tin nào đang có. Muốn cập nhật, bạn mở căn ấy trong
> Bảng hàng để sửa.

| Lý do                    | Câu trên màn                                                     |
| ------------------------ | ---------------------------------------------------------------- |
| Dòng khác của tệp đã lấy | Căn này đã lấy ở dòng 1 của tệp. (hộp dán: «của khối dán»)       |
| Đã có tin từ ngoài tệp   | Căn này đã có tin rao đang mở.                                   |
| Mã trỏ nhiều căn         | Mã này nay trỏ nhiều căn. Bạn gõ đủ mã toà rồi nạp lại dòng này. |
| Mã đang ở dự án khác     | Mã này đang ở một dự án khác nên dòng này chưa thành căn mới.    |
| Lý do khác               | Máy chưa rõ vì sao. Bạn nạp lại riêng dòng này để xem lý do.     |

- Câu «Muốn cập nhật, bạn mở căn ấy…» chỉ hiện khi có ít nhất một dòng thuộc hai lý do đầu; các lý do sau đã tự nói phải làm gì hay vì sao.
- Tệp gộp nhiều trang thì câu về số dòng thêm «qua các trang đã gộp». Mã đứng cạnh số để người nạp tìm trong Excel.
- Máy đọc danh sách không được thì tin vẫn giữ, và màn nói: «Máy chưa đọc được đủ danh sách dòng chưa thêm. Bạn nạp lại tệp này để thấy dòng
  nào còn thiếu.»
- Mã là chữ của ô mã căn trong tệp. Tệp ghép mã từ Toà, Tầng, Căn thì hiện mã đã ghép.
- Danh sách hiện đủ mọi dòng trong một vùng cuộn, không cắt bớt: cắt thì lại có dòng bị bỏ mà không ai nói.
- Không có dòng nào bị bỏ thì màn y như hôm nay.

Hộp dán vào Bảng hàng: hôm nay áp xong thì hộp đóng và có thông báo «Đã thêm 5 căn» kèm «Hoàn tác» trong vài giây. Có dòng bị bỏ thì hộp ở
lại, đổi thành kết quả: tiêu đề «Đã thêm 5 căn», câu và danh sách như trên, nút «Đóng». Bấm «Đóng» rồi thông báo kèm «Hoàn tác» mới hiện và
lưới mới đọc lại dòng. Như vậy đọc danh sách lâu không làm mất «Hoàn tác», và hộp không bao giờ nói «Đã thêm 5 căn» sau khi đã hoàn tác. Không
dòng nào bị bỏ thì hộp vẫn tự đóng như hôm nay.

## Căn thuộc tệp của người khác

Mọi trường hợp «đã có tin từ ngoài tệp» dùng đúng một câu: «Căn này đã có tin rao đang mở.» Câu ấy bước Xem trước đã nói cho mọi người nạp.
Màn không nói tin của ai, từ tệp nào, giá bao nhiêu, và cũng không nói đó là «của người khác» hay «của lần nạp trước». Câu trả lời của máy chủ
cũng không mang các điều ấy, nên không ai đọc được chúng bằng cách xem gói dữ liệu.

## Cách làm

- Lúc bấm Áp, màn chụp lại danh sách dòng đã hứa. Mỗi lô gửi kèm số các dòng đã hứa của lô ấy; máy chủ chỉ xét đúng các dòng này, nên dòng
  Xem trước đã báo không thêm thì không ai tra và không hiện. Người nạp có bấm gì thêm khi đang ghi thì danh sách đã chụp không đổi.
- Tệp mới `left-out.ts` chỉ đọc, chạy sau khi lô ghi xong, dưới quyền của người nạp: dòng đã hứa nào của lô không có tin (`listingIdOf`).
- Lý do lấy theo ô mã căn trong bản ghi lần nạp (`import_runs.kept`, viết cùng lượt với lô): «trùng căn», «nhiều căn», «dự án khác». Ô mã không
  có mục nào thì máy đánh dấu lại đúng dòng ấy: căn đang có tin mở của chính lần nạp này thì gọi số dòng, có tin mở khác thì «đã có tin rao
  đang mở». Còn lại là lý do khác. Các ô diện tích, hướng, tầng có mục riêng trong bản ghi; chúng không phải lý do của dòng.
- Việc đánh dấu lại nằm trong một điểm lưu rồi quay lui, để không khớp hay sửa căn nào. Phần đọc này lỗi thì quay về điểm lưu, lô đã ghi vẫn
  giữ, và câu trả lời nói là chưa đọc được danh sách.
- Lô gửi lại vì mất câu trả lời đi qua cùng đường đọc. Dữ liệu không đổi giữa hai lần thì danh sách như nhau; có đổi thì lý do là lý do ở lần
  trả lời cuối, và không bao giờ nói căn đang có tin khi không còn tin nào mở.
- Lô không có dòng đã hứa nào bị bỏ chỉ thêm một câu đọc; mỗi lô còn có hai lệnh điểm lưu. Có dòng bị bỏ thì thêm nhiều nhất bằng một lần đánh dấu lại đúng các dòng ấy, cộng ba
  câu cố định; mỗi mã vẫn tra bằng vài câu như mọi chỗ khác của phần nạp tệp.
- Hình của gói trả lời khai một chỗ, máy chủ và màn dùng chung.
- Không sửa `store.ts`, `table.ts`, `mark.ts`.
- `FormDialog` (khung hộp thoại dùng chung) nhận thêm một tham số chữ cho nút đóng. Không truyền thì vẫn là «Thôi», nên các nơi dùng khác không
  đổi. Chữ «Đóng» nằm ở tệp chữ của phần nạp tệp. Esc và chỗ tiêu điểm trở về giữ như cũ. Sổ thành phần do `make gen` sinh lại.

Lối khác đã bỏ:

- `writeBatch` tự trả danh sách: gọn hơn cho câu trả lời đầu, nhưng lô gửi lại không còn lý do để trả, và `store.ts` đang do dãy khác giữ.
- Chỉ nói số dòng thiếu: rẻ nhất, nhưng người có tệp 3.000 dòng vẫn không biết dòng nào.
- Chỉ một câu «đã có tin rao đang mở» cho cả hai lý do đầu: đúng, nhưng người nạp sẽ đi tìm tin của ai đó trong khi nó đến từ dòng 1 của
  chính tệp mình.

## Giới hạn

- Tin đã lấy căn có thể bị hoàn tác ngay sau đó; dòng bị bỏ không tự quay lại, người nạp nạp lại dòng ấy.
- Số dòng không tính dòng trống, nên có thể lệch số của Excel; mã đứng cạnh để tìm.
- Dòng «12 ô giữ chữ gốc của tệp» ở màn kết vẫn lấy số của bước Xem trước như hôm nay.
- Danh sách chỉ hiện ở màn kết và hộp dán ngay lúc ấy. Đóng rồi thì «Lần nạp gần đây» không nêu lại.
- Lần nạp dừng hẳn giữa chừng (mất mạng mà không bấm «Thử lại») không tới màn kết nên không có danh sách.
- Dòng xem trước nói sẽ không thêm mà lúc ghi lại thêm được (tin cũ vừa đóng) không được nêu riêng; nó nằm trong số «Đã thêm».

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Nạp tệp, Xem trước → Áp → màn kết «Đã thêm 12 dòng», không có khối mới (điểm ra: Bảng hàng).
- Biên: có dòng bị bỏ → màn kết thêm khối nêu dòng, mã, lý do; ở Bảng hàng thì hộp dán ở lại nêu cùng danh sách, «Đóng» là xong.
- Lỗi & quay lại: mất mạng giữa chừng → «Thử lại» như hôm nay → danh sách vẫn đủ, không trùng dòng.

### 2. Kiểm kê màn

| Màn                     | MỘT việc của màn                                                                                    | Vào từ / ra tới                          |
| ----------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| ImportScreen (nhap-tep) | Đưa tệp hàng đang dùng vào Bảng hàng qua năm bước; bước 5 nói đã thêm gì và dòng nào chưa thêm được | Từ App Shell «Nạp tệp» / tới Bảng hàng   |
| Inventory (inventory)   | Xem, lọc và sửa danh sách hàng; dán khối dòng thì xem trước rồi thêm                                | Từ App Shell «Bảng hàng» / tới hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                 | Màn       | Hiển thị gì                                                                                                                                                   | Người làm gì tiếp                    |
| -------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| ST-nhap-tep-chua-chon      | nhap-tep  | Không đổi                                                                                                                                                     | Chọn tệp                             |
| ST-nhap-tep-dang-doc       | nhap-tep  | Không đổi                                                                                                                                                     | Chờ                                  |
| ST-nhap-tep-da-doc         | nhap-tep  | Không đổi ở bốn bước đầu; bước 5 thêm khối nêu dòng chưa thêm được khi có                                                                                     | Mở căn trong Bảng hàng, hay hoàn tác |
| ST-nhap-tep-goi-y-gop      | nhap-tep  | Không đổi                                                                                                                                                     | Gộp hay bỏ qua                       |
| ST-nhap-tep-trang-qua-tran | nhap-tep  | Không đổi                                                                                                                                                     | Chọn trang khác                      |
| ST-nhap-tep-tep-loi        | nhap-tep  | Không đổi                                                                                                                                                     | Chọn tệp khác                        |
| ST-nhap-tep-o-loi          | nhap-tep  | Không đổi                                                                                                                                                     | Tiếp như thường                      |
| ST-nhap-tep-may-doan       | nhap-tep  | Không đổi                                                                                                                                                     | —                                    |
| ST-nhap-tep-may-doan-hong  | nhap-tep  | Không đổi                                                                                                                                                     | —                                    |
| ST-inventory-loading       | inventory | Không đổi                                                                                                                                                     | Chờ                                  |
| ST-inventory-empty         | inventory | Không đổi                                                                                                                                                     | Thêm căn hay nạp tệp                 |
| ST-inventory-error         | inventory | Không đổi                                                                                                                                                     | Thử lại                              |
| ST-inventory-no-results    | inventory | Không đổi                                                                                                                                                     | Bỏ lọc                               |
| ST-inventory-xem-truoc-dan | inventory | Không đổi                                                                                                                                                     | Áp hay thôi                          |
| ST-inventory-da-ap         | inventory | Không dòng nào bị bỏ: như hôm nay. Có: hộp ở lại, «Đã thêm 5 căn», câu và danh sách dòng chưa thêm được, nút «Đóng»; đóng rồi mới có thông báo kèm «Hoàn tác» | Đọc rồi «Đóng», hay hoàn tác         |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Vùng danh sách cuộn trong khối, nhận tiêu điểm để cuộn bằng bàn phím; không làm màn hay hộp rộng ra.
- Màn kết đọc khối mới cho trình đọc màn cùng câu «Đã thêm …».
- Hộp dán chuyển sang kết quả thì tiêu điểm ở nút «Đóng»; Esc cũng đóng.

### 5. Xuất xứ component

| Component                      | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                                                          |
| ------------------------------ | --------------------------------- | ---------------------------------------------------------------------------------------- |
| ImportWizard                   | dùng                              | thêm một khối chữ vào bước 5                                                             |
| FormDialog                     | mở rộng                           | cần chữ «Đóng» cho nút đóng khi việc đã xong; mặc định vẫn «Thôi» nên hộp khác không đổi |
| Danh sách dòng trong vùng cuộn | ghép                              | cùng kiểu danh sách dòng của bước Xem trước                                              |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: bước 5 của luồng năm bước đã có (họ `luong-nhieu-buoc`); hộp dán là ngoại lệ đã khai của họ ấy.

### 7. Thẻ việc

| Trường     | Giá trị                                                                     |
| ---------- | --------------------------------------------------------------------------- |
| Ai dùng    | Đầu chủ, và Trưởng nhóm nạp hộ một Đầu chủ                                  |
| Việc chính | Đưa tệp hàng đang dùng vào Bảng hàng và biết chắc dòng nào chưa vào, vì sao |
| Tần suất   | mỗi tuần                                                                    |
| Số bản ghi | hàng trăm trở lên                                                           |
| Thiết bị   | máy tính                                                                    |

<!-- UX-SPEC-TEMPLATE>>> -->

## Màn cùng khối

`ApplyBatches` là nút Áp chung của Nạp tệp và hộp dán; cả hai nhận danh sách từ đó. Không màn nào khác dùng nó.
