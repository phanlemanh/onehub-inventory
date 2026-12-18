# Đo tệp nhập 5.000 dòng, mọi dòng là căn thấp tầng chờ khớp (16/12/2026)

Phép đo theo yêu cầu của giám sát đợt, không phải eval. Đo trên Mac mini lúc máy có việc khác chạy chung, qua đúng cửa
`/api/v1/imports`, vai API và luật theo dòng thật. 5.000 dòng là mức tối đa sản phẩm nhận (`ROW_LIMIT`). Hai phía cùng tệp và
danh mục có cùng số căn; `main` ở `83c534241` chưa có căn thấp tầng trong danh mục nên căn chờ của nó không khớp gì.

Cột «Ước trên bản thật» là phép tính, không phải số đo: giây đo được cộng số câu × 2 ms đường mạng mỗi câu. Hạn mặc định của
Vercel là 300 giây một yêu cầu; kho không đặt `maxDuration`.

| Lượt xem trước | Giây đo | Số câu | Ước trên bản thật |
| --- | --- | --- | --- |
| `main`, mọi lượt | 10,4 | 10.021 | 30 giây |
| Trước khi sửa, lượt đầu khớp cả tệp | không đo ở 5.000 dòng | — | khoảng 40 phút, suy từ đà tăng của hai cỡ dưới |
| Chỉ đổi câu ghi sang khoá chính, lượt đầu | 23,2 | 25.023 | 73 giây |
| Mã hiện nay, lượt đầu khớp cả 5.000 căn | 17,8 | 20.024 | 58 giây |
| Mã hiện nay, các lượt sau | 9,0 | 10.023 | 29 giây |
| Mã hiện nay, căn đã gán dự án mà danh mục chưa có căn, mọi lượt | 11,5–11,8 | 25.020–25.023 | 62 giây |

Đo trước khi sửa ở hai cỡ nhỏ: 400 dòng 17,3 giây, 800 dòng 63,4 giây; cùng cỡ ấy sau khi đổi sang khoá chính: 2,0 và 3,8 giây.

Mỗi lô áp 200 dòng (24 lô đầu; lô cuối): `main` 2,0–2,5; 3,0 giây. Mã hiện nay, căn đã khớp từ lúc xem trước: 2,0–2,5; 3,0.
Mã hiện nay, vừa khớp vừa áp: 2,4–2,9; 3,5. Không lô nào gần hạn 300 giây.

Giám sát chốt ngày 16/12: giữ mã này. Tra mã theo tập cho cả lượt nhập là một hàng sau đợt, vì `main` cũng đã gửi 10.021 câu cho
một tệp.

## Cho thẻ Cổng 2, bằng lời thường

- Tệp tối đa 5.000 dòng toàn căn thấp tầng chờ khớp: lần xem trước đầu ước khoảng một phút, trước khi sửa là khoảng 40 phút
  (con số sau là suy ra). Hôm nay cùng tệp ấy ước nửa phút.
- Xem trước đã khớp luôn các căn chờ có mã trong tệp, đã gán dự án và có trong danh mục. Bỏ lần nhập thì chúng vẫn khớp.
  Như vậy là đúng vì kết quả chỉ phụ thuộc mã, dự án đã gán và danh mục, trùng với kết quả của nút khớp; giá và các ô khác
  của tệp không ảnh hưởng. Màn nhập không báo; thấy được ở danh sách căn chờ khớp trong màn Tuỳ chỉnh của sàn.
