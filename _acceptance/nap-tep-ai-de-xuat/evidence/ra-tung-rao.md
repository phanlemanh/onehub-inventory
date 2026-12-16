# Rà từng rào sau vòng chấm 7

Vòng 7 có bốn bài vẫn xanh khi bỏ thứ chúng canh. Vì vậy mỗi rào trong mã của hàng được phá một lần, và phải có ít nhất
một bài của hàng đỏ. Phép phá áp trong bộ nhớ lúc Vitest nạp mã, không ghi tệp nguồn. Nhật ký từng dòng: `ra-tung-rao.txt`.

- Trước khi thêm bài: 127 phép phá, 61 phép không bài nào đỏ.
- Sau khi sửa: 138 phép phá, 134 đỏ. 4 phép còn xanh là rào kép, giải thích ở cuối.

| Lời hứa | Phép phá (tiêu biểu) | Bài đỏ |
| --- | --- | --- |
| AC-1 một lần mỗi tệp, chỉ khi bước Ghép cột mở | hỏi trước bước 2; hỏi lại; tệp mới không hỏi; hỏi cả khi không cột nào chờ; lời hỏi thiếu lựa chọn | E3 (1) |
| AC-1 không đề xuất nào trên bảng khác | nhận trả lời muộn; giữ đề xuất khi đổi dòng tiêu đề, đổi trang, đổi tệp; giữ bảng cũ lúc đọc tệp mới; tệp đọc xong muộn chiếm lại màn | E3 (6), bốn ca trả lời muộn, hai ca đọc tệp chậm |
| AC-2 chỉ gửi cột để ngỏ, `{ columns }` | gửi mọi cột; thêm khoá; gửi giá trị của cột về người; quá tám giá trị; gửi ô trống, ô lỗi | E1 «what leaves the machine», «columns sent»; E2 |
| AC-2 che rồi mới cắt 60 ký tự | không che tên cột, giá trị; cắt trước khi che | E1 «masks before it cuts» |
| AC-2 số điện thoại, tài khoản, thư | bỏ từng ngưỡng (9, 11 chữ số; 6 sau nhãn; +84); bỏ từng nhãn; che nửa thư | E1 «redaction» |
| AC-2 tên người | bỏ từng nhóm xưng hô, họ, kiểu viết hoa; đếm số từ; liệt kê dấu nối; bỏ chữ lót viết thường | E1 ba ma trận tên |
| AC-2 cột về người | bỏ từng từ trong 17 từ nhận ra cột | E1 «reads a header…» |
| AC-3 dấu, lý do, nút | bỏ dấu ở từng loại dòng (hoà, trường riêng, phần mã căn, đang chờ); thứ tự và số nút ở dòng hoà; nút trường riêng | E3 (2), (7), ca «a part of the code…» |
| AC-3 bấm và không bấm | hiện đề xuất đè lựa chọn đã có; «Không phải» quên cột trước, hay dính sang tệp sau; bấm nhận làm mất danh sách lựa chọn | E3 (3), ca «Không phải»; E1 «the choice a press makes» |
| AC-3 khối trường riêng, bàn phím | không tự mở; mở vì cột ngoài khối; không đóng lại được; tiêu điểm rời dòng | E3 (9), ca bàn phím |
| AC-4 rào đầu ra | bỏ từng điều kiện: cột không hỏi, ngoài danh sách, mã căn, trường đã giữ, trùng tên, trần 20, lý do rỗng, trùng kết cục, hai đề xuất một cột | E1 «guard» |
| AC-5 hỏng thì như ba tầng | hiện dải báo; đọc thân của trả lời lỗi; nhận thân sai hình; ghi sai kết cục nhật ký | E3 (4); E1 «one call and its log line» |
| AC-6 danh sách đóng | khuôn trả lời mở cho chữ bất kỳ, kiểu bất kỳ; cho máy chọn mã căn | E1 «model call» |
| AC-8 | bỏ kiểm từ chối, kiểm khuôn, tín hiệu dừng; đọc tệp giả ở bản thật | E1 |

## Cửa `/suggest` trên Postgres

Chạy ngày 16/12 trên máy phụ, mã 8021c7252, cùng bài E4: nền 7/7 xanh, 11 phép phá, 11 đỏ.

| Lời hứa | Phép phá | Ca đỏ của E4 |
| --- | --- | --- |
| AC-1 quyền | mở cửa bằng một quyền khác; bỏ qua câu trả lời của cửa | (a) |
| AC-1 máy chủ tự tính | nhận khoá lạ trong thân; bỏ qua lựa chọn của người; gửi mọi cột | (b), (d) |
| AC-2 thân lời gọi | thêm một khoá ngoài `{ columns }` | (b) |
| AC-4 lớp riêng thật | không đưa trường riêng của sàn cho rào | (f) |
| AC-4 chỉ số không gửi | nhận đề xuất cho cột không hỏi | (b) |
| AC-5 | hết giờ ghi sai kết cục; lỗi bị ném ra ngoài | (c) |
| AC-8 | lý do lọt vào nhật ký | (d) |

Lượt ấy còn lộ một chỗ hở của phép đo: bảng quyền của mọi cửa API (`tests/db/bang-quyen-api.db.test.ts`) chưa biết cửa
`/suggest` nên đỏ hai ca. Nay bài đo cả cửa ấy ở bốn vai, có ca phá lật riêng bốn ô, và E4 chạy luôn tệp này.

## Lỗi thật phép rà tìm ra

Tên dài hơn ba từ sau xưng hô, hay hơn bốn từ kể từ họ, còn hở từ cuối: «chị Nguyễn Thị Thử Mẫu» gửi đi thành «chị [Tên] Mẫu».
Xưng hô viết hoa cả («CHỊ THỬ MẪU»), «bác», «dì», «thầy»…, chữ lót viết thường («Nguyễn thị Mẫu»), và dấu giữa xưng hô với tên
(«anh: Mẫu») không che gì. Nay luật che tới từ viết hoa cuối cùng, không đếm số từ và không liệt kê dấu.

## Bốn phép còn xanh

- Trường của chính cột bị tính là «đã có cột giữ»: đề xuất ấy trùng kết cục ba tầng, rào kế tiếp bỏ nó.
- Kiểu ngoài năm kiểu: luật trường riêng của `company-config` cũng từ chối kiểu ấy.
- Chỉ giữ lại bảng cũ, hay chỉ giữ lại dấu cũ, khi đọc tệp mới: thiếu một trong hai thì bước Ghép cột vẫn không mở. Giữ lại cả
  hai thì bài đỏ.

# Rà từng rào trước vòng chấm 9

Luật gửi đổi sang «chỉ gửi thứ đã biết», nên các rào mới được phá lại theo cùng cách: 30 phép phá, 29 đỏ. Nhật ký ở cuối
`ra-tung-rao.txt`.

- Lượt đầu có hai phép còn xanh. Đọc đơn vị không kể dấu: thêm ca «2 Thắng», nay đỏ. Ngoại lệ «Ghi chu Mau» ở tên cột:
  bỏ ngoại lệ, nay che.
- Phép còn xanh là rào kép: mẫu nhận mã căn viết kiểu cũ đọc một dãy chữ số theo nhiều cách nên treo máy trên ô dài. Rào
  còn giữ khi bỏ mẫu mới là trần tám chữ số mỗi ô (`MOST_DIGITS`). Gỡ cả hai thì ca «reads runs of eight digits between
  letters in no time» đỏ: 5,6 giây, trần của ca là 0,5 giây.

# Rà luật cột số (AC-10)

Chín phép phá, chín đỏ; nhật ký ở cuối `ra-tung-rao.txt`. Đo trước và sau trên 54 tệp của E6 (617 cột), riêng ba
tầng, không AI:

| Số đo | Trước | Sau |
| --- | --- | --- |
| Cột bị trao nhầm trường chuẩn | 6 | 0 |
| Cột đúng | 426 | 437 |
| Câu hỏi còn cho người | 42 | 38 |
| Cột gửi hỏi AI | 365 | 368 |
| «Không có AI» theo cách đếm của lần đo thật (44 tệp, cột được gửi) | 157/309 (51%) | 165/311 (53%) |

## Mọi cột đổi kết cục trên 54 tệp

| Tệp | Cột | Trước | Sau |
| --- | --- | --- | --- |
| a-04.csv | Mặt tiền | giá chào (sai) | trường riêng, số (đúng) |
| a-04.csv | Tổng giá (tỷ) | trường riêng, số (để ngỏ cho AI) | giá chào (đúng) |
| a-09.csv | Giá/m2 | câu hỏi (chưa trả lời) | trường riêng, số (đúng) |
| b-03.csv | Frontage m | giá chào (sai) | trường riêng, số (đúng) |
| b-04.csv | Frontage (m) | giá chào (sai) | trường riêng, số (đúng) |
| b-08.csv | Mặt tiền | giá chào (sai) | trường riêng, số (đúng) |
| c-02.csv | GIÁ CHÀO (TRIỆU/M2) | câu hỏi (chưa trả lời) | trường riêng, số (đúng) |
| c-07.csv | DT TIM TUONG | câu hỏi (chưa trả lời) | diện tích (đúng) |
| c-07.csv | DT THONG THUY | câu hỏi (chưa trả lời) | trường riêng, số (đúng) |
| cot-hoa.csv | Giá A | giá chào (đúng) | câu hỏi (chưa trả lời) |
| d-03.csv | Đơn giá | câu hỏi (chưa trả lời) | trường riêng, chữ (đúng) |
| d-03.csv | Tổng giá | trường riêng, số (để ngỏ cho AI) | giá chào (đúng) |
| d-07.csv | Asking Price USD | diện tích (sai) | trường riêng, số (để ngỏ cho AI) |
| en-1.csv | Floor | giá chào (sai) | trường riêng, số (để ngỏ cho AI) |
| en-1.csv | Price (bn) | trường riêng, số (để ngỏ cho AI) | giá chào (đúng) |

## Cột đổi kết cục trên các tệp thử khác (không có đáp án theo cột)

Tệp `khong-…` cố ý bỏ dòng tiêu đề: dòng dữ liệu đầu đang đứng làm tên cột.

| Tệp | Cột | Trước | Sau |
| --- | --- | --- | --- |
| doi-ten-hai-cot.xlsx | Giá gốc (HDMB) | giá chào | câu hỏi |
| dot-1-co-06.csv | Gb | giá chào | trường riêng, số |
| dot-1-co-13.csv | Giá 2023 | giá chào | câu hỏi |
| dot-1-co-14.csv | 02/2026 | giá chào | trường riêng, số |
| dot-1-khong-01.csv | 3.2 tỷ | giá chào | trường riêng, số |
| dot-1-khong-04.csv | 5,5 tỷ | giá chào | trường riêng, số |
| dot-1-khong-07.csv | Gia 2.5 ty | giá chào | câu hỏi |
| dot-2-khong-01.csv | 3 tỷ 2 | giá chào | trường riêng, số |
| dot-2-khong-02.csv | B2-1001 | giá chào | trường riêng, số |
| dot-2-khong-05.csv | 28 tỷ | giá chào | trường riêng, số |
| dot-2-khong-13.csv | 1 tỷ 250 | giá chào | trường riêng, có/không |
| dot-2-khong-20.csv | 3.2 tỷ | giá chào | trường riêng, số |
