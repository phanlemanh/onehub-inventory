# Tốc độ với tệp 5.000 dòng

Đo ngày 2026-12-24, 09:50–10:10, máy Mini M6-01, cùng một bài đo cho ba cây: main `03521dded`, bản chấm ở vòng 3
`dd0cd1df6`, bản sửa `54624fdfb`. Đo trước khi ghép với DT-11, NT-S, NT-H và NT-J. Mỗi số là một lần chạy.

Tệp mới: 5.000 căn thấp tầng, danh mục có đủ. Hai số lô cuối là lô 200 dòng.

| Phép đo | main | Vòng 3 | Bản sửa |
| --- | --- | --- | --- |
| Xem trước rồi mở (hai lần gọi) | 19,9 giây | 19,8 giây | 20,0 giây |
| Ghi đủ 25 lô | 56,6 giây | 63,9 giây | 63,7 giây |
| Lô chậm nhất | 3,0 giây | 3,2 giây | 3,3 giây |
| Số câu ở lô nhiều nhất | 1.854 | 2.262 | 2.262 |

Chèn 2 ms trễ mỗi câu (không đo bản vòng 3):

| Phép đo | main | Bản sửa |
| --- | --- | --- |
| Xem trước rồi mở (hai lần gọi) | 111,5 giây | 111,3 giây |
| Lô chậm nhất | 10,7 giây | 12,8 giây |

Nạp lại tệp ấy, mọi dòng rơi vào căn đã khớp, nên cột `learned` giữ chỗ cho mọi lô sau: 25 lô 26,3 giây ở main, 26,3 ở
vòng 3, 26,6 ở bản sửa; cột `learned` lúc mở lớn từ 264 byte lên 22 KB.

- Tự khớp thêm 408 câu mỗi lô so với main, dưới trần 450 của AC-6. Không trễ: ghi cả tệp lâu hơn 12 %, lô chậm nhất
  lâu hơn 10 %. Mỗi câu trễ 2 ms: lô chậm nhất lâu hơn 20 %. Tệp không có gì mới để khớp thì không chậm thêm.
- Không trễ, giữ chỗ cho lô sau lệch bản vòng 3 không quá 2 % và không thêm câu nào ở tệp mới. Có trễ thì chưa tách
  được phần của giữ chỗ, vì bản vòng 3 không đo ở ca ấy; số câu hai bản bằng nhau ở ca không trễ.
- Lúc mở tệp chậm sẵn trên main: khoảng 10.000 câu mỗi lần gọi, vì từng mã căn được tra riêng.
