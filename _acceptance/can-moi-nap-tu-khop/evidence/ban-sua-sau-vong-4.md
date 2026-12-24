# Bản sửa sau vòng 4: đo trước khi xin mở vòng 5

Đo ngày 24/12/2026, 20:09–21:06, trên Studio, một Postgres riêng. Ba cây: nhánh chính `5e3b64e12`; bản đã chấm ở vòng 4, đã trộn nhánh
chính (`e9e24ad47`); bản sửa, là cùng cây ấy cộng bản vá chưa commit. Bài đo của bảng và bộ quét không nằm trong kho; các cảnh nó tìm ra
là ca của E3.

## Gốc lỗi

Mỗi lần nạp đang mở nhớ những dòng nó còn phải ghi, để căn khác không chiếm nhà của dòng ấy. Bản đã chấm sót ba chỗ:

- hoàn tác một lần nạp bỏ dở không hỏi phần nhớ ấy khi khớp căn đang chờ (vòng 4, t3);
- ghi một dòng ngừng chào cũng không hỏi, vì tưởng tin vừa ghi luôn là tin đang mở;
- phần nhớ chỉ có căn đã có lúc mở tệp. Căn mà người khác tạo ra sau đó, hay bị rút rồi nạp lại, thì không thấy.

Bản sửa cho hai cửa đầu cùng hỏi, và nhớ theo mã căn.

## Bảng cửa: số tin có thật trên số tin đã hứa

Tệp 201 dòng, việc xảy ra giữa hai lô. «Sẵn»: căn có trước lúc mở tệp. «Sau»: căn có sau lúc ấy.

| Việc giữa hai lô, trên đúng căn dòng sau cần | Nhánh chính | Đã chấm | Bản sửa |
| --- | --- | --- | --- |
| Hoàn tác lần nạp bỏ dở, sẵn | 200/200 | **200/201** | 201/201 |
| Hoàn tác lần nạp bỏ dở, sau | 200/201 | 200/201 | 201/201 |
| Hoàn tác trả căn về dự án cũ, sẵn | 200/201 | 201/201 | 201/201 |
| Hoàn tác trả căn về dự án cũ, sau | 200/201 | 200/201 | 201/201 |
| Gán dự án bằng tay, sẵn | 200/201 | 201/201 | 201/201 |
| Gán dự án bằng tay, sau | 200/201 | 200/201 | 201/201 |
| Nối dự án, sau | 200/201 | 200/201 | 201/201 |
| Tệp khác ghi căn ấy là ngừng chào (6 ô) | 200/201 | 200/201 | 201/201 |
| Hai mã của nhà đều mới (4 ô) | 201/201 | **200/201** | 201/201 |
| Bấm «Khớp với danh mục» hay nạp danh mục (4 ô) | 200/201 | 200/201 | 200/201 |

Ở cảnh «một căn khác được khớp vào nhà dòng sau cần», ba cây như nhau ở cả 18 ô: gán tay, nối dự án, hoàn tác trả căn về dự án cũ, nút
khớp và nạp danh mục đều 200/201 (10 ô); các ô còn lại đủ 201. Ô nối dự án khi căn có sẵn không dựng được: tệp nói dự án khác nên không
hứa dòng ấy.

Hai mã một nhà cùng lô, dòng đầu ngừng chào, dòng sau đang bán: tin đang bán khớp ngay trên bản sửa, như bản đã chấm.

## Quét cảnh ngẫu nhiên

Hạt giống 20261224, lô rút còn hai dòng, dồn trọng số vào các cảnh khó; tỷ lệ dưới đây không phải tần suất ngoài đời. 485 cảnh chạy được
trên cả ba cây (nhánh chính 520, đã chấm 491, bản sửa 485).

| | Nhánh chính | Đã chấm | Bản sửa |
| --- | --- | --- | --- |
| Dòng đã hứa mà không có tin | 195 | 165 | 109 |
| Trong đó ở tệp đang đo | 155 | 125 | 69 |
| Tổng tin ghi được | 1.615 | 1.694 | 1.779 |
| Cảnh ghi ít tin hơn nhánh chính | | 13 | 0 |
| Cảnh có hai tin mở trên một nhà | 0 | 0 | 0 |

- 8 cảnh bản sửa hứa nhiều hơn nhánh chính một dòng rồi mất đúng dòng ấy; số tin ghi được không ít hơn. Bản đã chấm cũng vậy ở 2 trong 8
  cảnh. Bốn cảnh có bấm nút khớp (34, 154, 192, 297), bốn cảnh kia một tệp khác chào đúng mã ấy (187, 306, 460, 473).
- Tính theo từng lần nạp thì thêm cảnh 144: tệp đang đo đủ tin trên bản sửa, thiếu một trên nhánh chính; tệp thứ hai thì ngược lại, hứa một
  mà không có. Tổng theo cảnh che mất nó.
- 98 cảnh cả nhánh chính lẫn bản sửa cùng mất dòng. Xếp theo thao tác của cảnh, chưa mở dữ liệu từng cảnh: 84 cảnh một tệp khác chào một
  mã của nhà ấy, 14 cảnh có bấm nút khớp.
- Đính chính 24/12, 21:14: bản đầu của trang này ghi 232, 203 và 148 dòng mất, 106 cảnh cùng mất. Phép đếm ấy tính cả lần nạp mà cảnh đã
  hoàn tác, vốn phải còn 0 tin. Số tin ghi được và bảng gỡ từng phần không đổi.
- Lỗi dụng cụ: 7 cảnh ở nhánh chính, 2 ở mỗi cây kia; tệp dựng ra bị từ chối, không phải kết quả. Ở bảng cửa cũng vậy: nhóm «tệp khác ghi
  căn ấy là ngừng chào» có hai ô của nhánh chính và một ô của bản đã chấm mà một lần gọi bị từ chối (`blocked-cells`). Bản sửa không bị ô nào.

Bộ quét có thấy lỗi không: gỡ lần lượt tám phần của bản sửa, chạy lại cùng chuỗi cảnh. Phần nào gỡ ra cũng làm mất thêm dòng: hoàn tác 3
cảnh, ghi lô 4, đặt chỗ 28, mã mới 12, tra mã 51, chừa nhà 35, căn bị rút 20, gán tay 2. Cửa «hoàn tác trả căn về dự án cũ» không có trong
bộ quét, chỉ có ca riêng giữ. Người gán dự án trong bộ quét luôn là Đầu chủ: hạn chế Quản trị sàn không nằm trong 485 cảnh này. Bộ quét chạy trước `1e8fc0b68` và chưa chạy lại ở bản được chấm.

## Ca của hợp đồng và bài cũ, trên bản sửa

E3 64 ca, các ca E1, E2, E4, E5, E7, E8 20 ca, năm tệp bài đã ký dùng cùng các cửa 191 ca: tất cả xanh. E6 xanh: 407 câu mỗi lô nhiều hơn
nhánh chính, trần 450.

## Tệp mới 5.000 dòng

Mỗi số một lần chạy. «Cạnh»: sàn đang có một tệp 5.000 mã khác mở rồi bỏ.

| | Nhánh chính | Đã chấm | Bản sửa |
| --- | --- | --- | --- |
| Ghi đủ 25 lô | 45,1 giây | 60,1 | 56,6 |
| Ghi đủ 25 lô, cạnh | 46,9 | 61,8 | 60,0 |
| Lô chậm nhất | 2,1 | 2,9 | 2,8 |
| Lô chậm nhất, cạnh | 2,8 | 3,4 | 3,0 |
| Xem trước rồi mở | 26,2 | 28,2 | 26,6 |
| Xem trước rồi mở, cạnh | 25,7 | 32,6 | 32,1 |
| Cột nhớ lúc mở | 264 byte | 264 byte | 17 KB |

Bản sửa không chậm hơn bản đã chấm. So với nhánh chính, tự khớp làm ghi cả tệp lâu hơn 25 % ở lượt này; lượt sáng 24/12 trên Mini M6-01 là
12 %. Chênh giữa hai lượt chưa giải thích được, phải đo lại lúc máy yên.

## Lượt thử trước vòng 5, và một lỗi tốc độ của chính bản sửa

Đo đêm 24 rạng 25/12/2026 trên Mini M6-01. Mốc là hàng `bang-hang-du-cot` ở `f5540d765` (nhánh chính `09a07a378` cộng hàng ấy), nên không so
được với cột «Nhánh chính» ở trên, đo trên Studio.

Lượt thử đầu, ở `3f15b7ae2`, đo cảnh trang này từng ghi là chưa đo: sàn đang có một tệp bỏ dở mà cả 5.000 mã đã là căn chờ. Câu tìm các dòng
còn chờ ghi so từng cặp mã với căn. Lô cuối của một tệp 5.000 dòng khác mất khoảng 12 giây; gán dự án, xem trước, mở, ghi và hoàn tác một tệp
nhỏ, làm nối nhau, không xong trong 200 giây. Đã sửa ở `1e8fc0b68`: câu đọc căn theo cả danh sách mã. Một ca đếm số dòng Postgres duyệt giữ
điều này: 8.002.002 dòng với câu cũ, trần 40.000.

| Ghi đủ 25 lô, trung vị ba lần | Mốc | Trước khi sửa câu | `94a99ae1b` |
| --- | --- | --- | --- |
| Một mình | 57,3 giây | 64,6 | 64,7 |
| Cạnh tệp bỏ dở 5.000 căn chờ | 56,9 | 74,3 | 65,7 |
| Lô cuối, cạnh tệp ấy | 3,1 | 11,9 | 3,3 |

Phần lâu hơn mốc, 13 % khi một mình và 15 % khi cạnh tệp bỏ dở, là giá của việc khớp ngay khi nạp. Hai cột đầu đo xen kẽ trong một đoạn;
cột cuối đo sau đó khoảng hai tiếng, cùng máy, máy không làm việc khác.

Mức 25 % đo trên Studio ở mục trước không lặp lại trên Mini M6-01. Ở tệp 5.000 dòng, phần lâu hơn là 7,4 giây khi một mình và 8,8 giây khi cạnh
tệp bỏ dở.

Bốn cửa cùng hỏi câu ấy, cạnh tệp bỏ dở, đo một lần lúc máy đang chạy việc khác: gán 69 mili giây, xem trước 88, mở 179, ghi lô 342, hoàn
tác 38; ở mốc là 43, 61, 107, 165 và 42.

Bước kiểm bản đồ sản phẩm của lượt thử thoát 1 trên Mini M6-01: kịch bản ghi cứng thư mục công cụ của Studio nên không tìm thấy tệp. Chạy lại
ở cùng `94a99ae1b`, trên Studio rồi trên Mini M6-01 với đường dẫn đã sửa, đều thoát 0.

Cùng lượt ở `94a99ae1b`: 57 phép phá đều đỏ đúng câu và cây lành xanh lại, E1–E8 thoát 0 (E3 65 ca), 91 tệp `tests/db` xanh cả 91.
Trình duyệt, cũng ở `94a99ae1b`, không ca nào đỏ: `make e2e` 2.615 xanh, 2.929 bỏ qua; ba tệp `tests/e2e` của vùng nạp tệp 16 xanh, 24 bỏ
qua; 12 trên 84 tệp `tests/e2e-db` 93 xanh, 147 bỏ qua. 72 tệp `tests/e2e-db` còn lại chạy sau vòng 5, xem cuối trang.

Sau vòng 5, ở đúng `b68677103`, trên Mini M6-01 từ 01:53 tới 02:41 ngày 25/12: trọn 84 tệp `tests/e2e-db` ở bốn khổ màn và phần không phiên,
chia chín phần như CI, không bật chạy lại. Chín phần đều thoát 0: 2.674 ca xanh, 0 đỏ, 0 chập chờn, 1.586 bỏ qua; bước đếm giao nhận 416 trên
416. Hai phần `tests/db` của CI không chạy lại, vì đã xanh đủ 91 tệp ở `94a99ae1b`.
