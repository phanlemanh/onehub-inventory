# Giới hạn đã biết, đọc cùng thẻ Cổng Bằng chứng

**Phép so bản mẫu với bản dựng từ đầu không đọc:**

- rewrite rule, publication, event trigger, extended statistics, comment, security label, operator, cast, collation, text search, foreign server, thân aggregate, kiểu lưu và statistics target của cột, kế thừa và phân mảnh, replica identity, giá trị hiện tại của sequence, large object; ở dòng nạp sẵn là cột ngày giờ và cột mã ngẫu nhiên. Chưa migration nào dùng các loại vật ấy (soát 24/12). Đáng canh nhất: rule và publication.
- Ở cấp cơ sở dữ liệu: giới hạn số kết nối, cờ cho kết nối, cờ mẫu, comment, security label, subscription.
- Vai của cụm chỉ so trong một lượt; không thấy vai `quy_hang_*` được cấp cho vai ngoài nhóm.
- «Đổi chủ của hàm» không có chiều đỏ tách riêng, vì đổi chủ kéo theo danh sách quyền.

**Khi có migration loại lạ:**

- Migration đặt cấu hình hay quyền cấp cơ sở dữ liệu, hoặc nạp dòng trỏ tới mã ngẫu nhiên của dòng cha: lượt cách ly đỏ và nêu tên.
- Migration lỗi ở cơ sở so mẫu: lượt vẫn đỏ, nhưng lời báo chỉ vào các tệp phá mà không nêu nguyên nhân.
- Danh sách 13 loại vật trong bộ chạy chỉ bài kiểm đọc; thêm loại mới mà quên khai thì bài không báo. Hôm nay hai danh sách trùng nhau.

**Về phép đo:**

- Không phép nào trong E1 tới E10 có đối chứng mã cũ của kit (`evidence-report.md` ghi cả mười là `n-a`). Chiều đỏ của mỗi phép nằm trong chính phép ấy.
- E1, chiều đỏ: chắc chắn với bộ đệm ống mặc định 64 KiB, tức máy Linux trang nhớ 4 KiB như CI của GitHub. Máy có bộ đệm từ 256 KiB thì chiều đỏ có lúc không đỏ (phiên soát đo 11 trên 600 lượt). Bộ chạy đã sửa không bị ảnh hưởng. Phiên soát còn ghi một lần hụt trong 300 ở một lượt thử viết khác dạng, chưa giải thích được; lệnh của lượt ấy có lỗi, và chạy lại gần dạng ấy 6.000 lần thì không hụt lần nào.
- E10 không đòi hai ca có hạn giờ phải đạt, và không ghi mã thoát của vitest. Lượt chấm vòng 3 trên Mac Studio (24/12, 23:53:54 tới 00:03:14) có 27 trên 27 ca đạt, 200 lần sao không lần nào bị từ chối; ca đối chứng 62,9 giây (trần 150), ca hai lượt cùng lúc 75,1 giây (trần 240). Ở lượt ấy máy chưa quá tải: tải một phút cao nhất 14,5 trên máy 14 lõi. Vòng 1 máy bận hơn, tải tới 33,9: ca đối chứng 91,1 giây, hai lượt cùng lúc 90,2 giây. Mức tải lúc xảy ra ca 309,9 giây không dựng lại được y hệt.
- `bai.sh` chọn ca theo tên và chỉ đọc mã thoát của vitest. Nếu sau này đổi tên ca mà quên đổi trong tệp ấy, E1, E2, E4 tới E7 vẫn báo đạt dù không chạy ca nào. Lệnh cũ cũng vậy. Ở vòng 3 đủ ca đã chạy: E1 3, E2 1, E4 2, E5 8, E6 5, E7 2.
- 200 lần sao của E10 nằm trong khoảng 12 giây đầu của lượt cách ly dài 294 giây, không trải suốt lượt.
- E10 cho qua ca cách ly tự bỏ qua lúc chạy mà không in tên.
- E9 không nhận ra hạn giờ viết bằng phép tính, và ca bị tắt bằng `skipIf` hay `runIf`. Hôm nay có một nhóm ba ca như vậy, `describe.skipIf(RED)` trong `tests/db/cach-ly-hai-luot.db.test.ts`, có sẵn trên nhánh chính; nhóm ấy chỉ tắt khi chạy chiều đỏ (`HUONG=do`), và ở vòng 3 cả ba ca đã chạy và đạt.
- «Không chạy trên mẫu cũ» do E5 chứng, không phải E3.
- Ca «a killed run» (bản mẫu vừa tạo thì bị ngắt) không nằm trong bộ lọc của E1 tới E10; lượt trọn `tests/db` đo nó, và luồng tải thứ tư của E10 ở vòng 3 cũng đã chạy trọn tệp bài ấy, thoát 0.
- Khoá tạo vai chỉ giữ giữa các tiến trình của tệp bài mới; tệp `tests/db` khác mở cùng lúc trên Postgres mới vẫn có thể trùng khoá vai. Có sẵn từ trước hàng này.
