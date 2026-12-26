# Đổi vai: đối chiếu trước khi ký

Viết ngày 26/12/2026, sau vòng chấm hai. Mã được chấm ở `7fe4110d0`; nhánh chính ở `26e7b28ff`. Không dòng mã sản phẩm nào đổi sau vòng chấm.

## 1. Hai mục trong hợp đồng: đã dựng lại trên trình duyệt thật

Cùng một bài chạy ở nhánh chính và ở nhánh của hàng, Postgres thật, màn rộng 1440, 12:35 ngày 26/12. Bài lưu ở `tai-hien-401-404.spec.ts.txt`; mỗi bên chín cảnh.

| Quản trị làm gì | Nhánh chính hôm nay nói | Hàng này nói | Lý do thật |
|---|---|---|---|
| Bấm «Mở khoá» khi phiên đã hết hạn | «Chưa lưu được. Máy chủ đang gặp lỗi… Bạn bấm «Thử lại»…», trên dải báo không có nút ấy | «Chưa mở lại được [Tên] R — máy chủ báo lỗi. Thử lại sau ít phút.» | Phải đăng nhập lại |
| Đổi vai người vừa bị gỡ, hộp còn mở | «Chưa lưu được. Máy chủ đang gặp lỗi…» | Y như nhánh chính | Người ấy không còn trong sàn |
| Đổi vai người vừa bị gỡ, đã đóng hộp | Không nói gì | «Chưa đổi được vai của [Tên] R — máy chủ báo lỗi. Thử lại sau ít phút.» | Người ấy không còn trong sàn |
| Đổi vai khi phiên hết hạn, hộp còn mở | «Chưa lưu được. Máy chủ đang gặp lỗi…» | Y như nhánh chính | Phải đăng nhập lại |
| Đổi vai khi phiên hết hạn, đã đóng hộp | Không nói gì | «Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại…», đúng lý do | Phải đăng nhập lại |

- Cả hai lỗi có từ trước hàng này. Hàng này không làm chỗ nào xấu đi.
- Máy chủ từ chối đúng ở mọi cảnh (401 hoặc 404). Không gì bị ghi sai; sai ở lý do nói với người dùng.
- Dòng của người vừa bị gỡ còn nằm trong danh sách tới khi tải lại trang, ở cả hai bên.
- Lỗi rộng hơn hai mục đã nêu: ba hộp «Khoá», «Gỡ khỏi sàn» và «Mời thành viên» cũng nói máy chủ gặp lỗi khi phiên hết hạn, giống nhau ở cả hai bên. Muốn chữa thì chữa cả năm chỗ một lần, ở một hàng riêng.

## 2. Mười một mục ngoài hợp đồng: mục nào còn đúng ở bản đã chấm

Máy chép chín mục của vòng một sang mà không xem lại. Bốn mục đã sửa trước vòng hai, một mục đã sửa một nửa, hai mục trùng mục khác.

| Mục | Ở bản đã chấm | Căn cứ |
|---|---|---|
| Ngoài-1 (chọn lại vai cũ rồi đóng, không hỏi) | Còn | đọc mã; vòng một đã dựng lại |
| Ngoài-2 (bài kiểm của «Mở khoá» thiếu hai ô) | Còn | `tests/hop-doi-vai.test.tsx`, phần «mở khoá» |
| Ngoài-3 (dải báo hiện ở màn khác) | Đã sửa | bài «the answer comes after the person left the screen»; phép phá `dai-theo-sang-man-khac` đỏ đúng lời |
| Ngoài-4 (người vừa bị gỡ, câu báo sai lý do) | Còn, trùng mục trong hợp đồng thứ hai | phần 1 ở trên |
| Ngoài-5 (dải báo không gỡ được, kể cả sau khi lưu xong) | Đã sửa | cùng bài với Ngoài-3; bài «the next save of this one ends without it» |
| Ngoài-6 (chọn lại vai cũ rồi đóng) | Còn, trùng Ngoài-1 | như Ngoài-1 |
| Ngoài-7 (đè mất lời nhắc «Chưa lưu được» của việc khác) | Đã sửa | năm ca «other work not saved keeps its banner»; phép phá `de-loi-nhac-chua-luu` đỏ đúng lời |
| Ngoài-8 (một phép phá không tạo đúng lỗi nó mang tên) | Đã sửa | phép phá `moi-409-la-quan-tri-cuoi` nay đỏ với «câu báo sai lý do» |
| Ngoài-9 (bài không xáo thứ tự vai đang có) | Đã sửa | `members-http.test.ts`, bài «takes the roles seen and held in any order» |
| Ngoài-10 (khoá của bài cũ không xem thứ tự dòng) | Sửa một nửa: thứ tự đã kiểm, vị trí cả khối trong tệp thì chưa | `thanh-vien-khoa-bai.test.ts` |
| Ngoài-11 (mẫu tự kiểm của công cụ chấm viết tay) | Còn | `rang/nem.mjs` |

21 phép phá nằm ở `phep-pha-truoc-vong-2.txt`. Chúng chạy ở `b1cec0663`; từ đó tới bản đã chấm, tệp của hàng và bài đo không đổi dòng nào.

## 3. Những điều khác nên biết trước khi ký

**Câu mới trên màn, chưa có trong bản phác đã duyệt ở Cổng Phạm vi** (giám sát đã duyệt chữ):

- «Chưa đổi được vai của [Tên]. Mở lại «Đổi vai» để xem vai đang có rồi chọn lại.»
- «Chưa đổi được vai của [Tên] — máy chủ báo lỗi. Thử lại sau ít phút.»
- «Mất kết nối mạng, không rõ vai của [Tên] đã đổi hay chưa. Mở lại «Đổi vai» để xem vai đang có.»
- «Mất kết nối mạng, không rõ [Tên] đã được mở khoá hay chưa. Xem lại danh sách Thành viên rồi hãy thử lại.»
- «Chưa mở lại được [Tên] — máy chủ báo lỗi. Thử lại sau ít phút.»

**Giới hạn còn lại:**

- Lần lưu đầu đã vào mà mất câu trả lời, người bấm chọn thêm vai rồi mới «Thử lại» thì bị báo «vừa được người khác đổi», dù chính họ đổi. Hộp hiện đúng vai đang có.
- Mất mạng khi hộp còn mở thì hộp vẫn nói máy chủ gặp lỗi, như trước hàng này.
- Mạng rớt ngay sau một lời từ chối trên dải báo thì lời ấy bị thay và không trở về.
- «Mở khoá» bị từ chối vì mất quyền thì trang tải lại, lời báo có thể mất cùng lúc.
- Hai câu từ chối có sẵn của «Mở khoá» không nêu tên người, và một câu bảo «Đóng hộp» dù không có hộp.
- Bấm «Lưu», đóng rồi mở lại hộp ngay, lần lưu đầu thành công thì hộp đang mở tự đóng. Các ô vai khoá trong lúc đang lưu nên không mất lựa chọn nào.
- Hộp «Mời thành viên» dùng chung bộ ô vai nhưng chưa khoá ô trong lúc đang gửi.
- Khe hẹp kể ở OOS-5 (người đã gỡ được mời lại đúng lúc đang đổi vai): phiên soát đọc lại mã và không dựng ra được. Hợp đồng kể dư, chiều an toàn.

**Phép đo và bài cũ:**

- Vòng chấm không đo được bảy lệnh trên mã cũ, vì bài đo là tệp mới. Chiều đỏ của chúng nằm ở 21 phép phá.
- Ba tệp bài cũ gửi thêm bộ vai đã thấy; không câu `expect` nào bị bớt. Hai tệp gọi thêm thẳng hàm cơ sở dữ liệu, vì cửa mới nay trả lời trước hàm.
- `moi-nguoi.db.test.ts` là tệp khoá từng chữ. Hàng này sửa đúng 21 dòng theo ngoại lệ giám sát cho (G-2612-1).
- Ca `loc-loi-thuong.spec.ts:157` (thanh lọc, không thuộc hàng) đỏ một lần khi máy tải khoảng 30, rồi xanh 6/6 và xanh trong vòng hai. Chưa rõ nguyên nhân.
- Đường nền của vòng hai: Mini M6, trên `26e7b28ff`, xong 10:51 ngày 26/12, mã 0.

**Khi gộp:**

- Từ điển nghiệp vụ thêm luật `roles-saved-over-what-was-seen` ở `ontology/entities/Member.yaml`; mô tả PR phải nêu.
- Hàng NQ-B (`64865cbae`) đụng cùng tệp `member-dialogs.tsx`. Hàng vào sau phải ghép tay và giữ cả hai.
