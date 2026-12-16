# Bước kiểm tên miền chờ tên miền sang bản mới — thiết kế

Hồ sơ: `_acceptance/cho-ten-mien-doi-ban/`. Hạng T3 (`tools/**`). Không có giao diện.

## Lỗi

`make deploy` gắn tên miền bằng `vercel promote`, rồi bước `kiem-nhanh-ten-mien` đọc sức khoẻ của tên miền đúng một lần.
Vercel in «Success» khi đã ghi việc gắn; nơi trả lời người dùng nhận việc ấy trễ hơn một chút. Đọc quá sớm thì tên miền
còn trả bản cũ, bước đỏ, lệnh lùi tên miền về bản cũ, dù bản mới đã qua `kiem-nhanh` ở địa chỉ riêng.

## Đo

Nguồn: nhật ký mọi lượt Deploy trên GitHub từ 28/11 tới 16/12/2026. Cột «sau» là khoảng từ dòng `gan-ten-mien đạt` (hay dòng
«Success», lấy dòng muộn hơn) tới dòng kết quả của `kiem-nhanh-ten-mien`.

| Lượt (lần chạy) | Môi trường | Sau    | Kết quả                                              |
| --------------- | ---------- | ------ | ---------------------------------------------------- |
| 46115643718 (2) | staging    | 0,48 s | đạt                                                  |
| 49677461271 (1) | staging    | 0,51 s | ĐỎ, còn commit cũ                                    |
| 49405331524 (1) | staging    | 0,53 s | ĐỎ, còn commit cũ                                    |
| 49405331524 (2) | staging    | 0,53 s | đạt                                                  |
| 46148231117 (1) | staging    | 0,55 s | đạt                                                  |
| 46259947010 (1) | production | 0,95 s | đạt                                                  |
| 49684047644 (1) | staging    | 0,98 s | ĐỎ, không nối được cơ sở dữ liệu (vừa xoay mật khẩu) |
| 46259947010 (1) | staging    | 1,08 s | đạt                                                  |
| 48286458967 (1) | staging    | 1,15 s | đạt                                                  |
| 49677461271 (2) | staging    | 1,20 s | đạt                                                  |
| 46115643718 (3) | production | 1,30 s | đạt                                                  |

Ba lượt đỏ trên mười một. Lần đỏ muộn nhất đọc sau 0,98 giây; bốn lần đọc muộn hơn thế đều đạt. Sau `vercel rollback` ba lần đọc cách khoảng
2,4 tới 2,6 giây đều thấy đúng bản. Giới hạn của số đo: mỗi lượt chỉ đọc một lần, nên chỉ biết độ trễ lớn hơn 0,98 giây ở một lượt, không biết
đúng là bao nhiêu. Tài liệu Vercel không nêu con số. Vì thế lệnh mới in ra số giây và số lần đọc của mỗi lượt phải chờ.

Lượt 49684047644 (16/12, 00:34 UTC) là ca nặng nhất, xảy ra thật: lượt vừa đặt mật khẩu mới, bản cũ và bản mới cùng commit a5544c9. Bản mới
đạt `kiem-nhanh` ở địa chỉ riêng; 0,98 giây sau khi gắn, tên miền trả «không nối được cơ sở dữ liệu»; lệnh lùi về bản cũ và bản ấy đỏ đúng lý do
đó. Bản thử mất kết nối từ lúc lùi. Nhật ký không ghi bản nào đã trả câu đỏ đầu tiên; suy ra là bản cũ, vì bản mới vừa nối được.

## Cách sửa

1. `kiemNhanh` trả thêm `health` (thân sức khoẻ đã đúng khuôn bốn khoá) ở mọi kết quả sau bước kiểm khuôn. Thứ tự kiểm và
   mọi lý do giữ nguyên, nên `make smoke`, `make rollback` và lần kiểm sau khi tự lùi vẫn đọc đúng một lần.
2. Hàm mới `kiemNhanhTenMien` trong `len-ban.mjs` gọi `kiemNhanh`. Đỏ thì chỉ đọc lại khi câu trả lời là của **bản cũ**:
   commit đúng bằng commit của bản giữ tên miền ngay trước khi gắn, `env` đúng môi trường, và một trong hai:
   - bản cũ khoẻ (`ok` true, `vai` là `dat`) và commit ấy khác commit đang đưa lên;
   - bản cũ không nối được cơ sở dữ liệu (`ok` false, `vai` đúng câu «không nối được cơ sở dữ liệu») — Hỏi-1.
3. Commit của bản cũ tra theo đúng mã `before.id` trong danh sách bản của Vercel, như `rollBack` đang làm, và chỉ tra khi
   câu trả lời có thể là của bản cũ. Lượt xanh không thêm lệnh `vercel` nào. Không tra được thì đỏ ngay như hôm nay,
   kể cả khi câu trả lời là «không nối được cơ sở dữ liệu» với đúng commit đang đưa lên.
4. Trần: 16 lần đọc, cách 2 giây, tức 30 giây chờ (`TEN_MIEN_LAN`, `TEN_MIEN_CHO_MS`). Một lần đọc tự hết giờ sau 15 giây và hết
   giờ là đỏ ngay, nên trường hợp xấu nhất dưới 5 phút, trong giới hạn 30 phút của job. Hết trần: đỏ, lùi như hôm nay; lý do có đuôi
   «— tên miền chưa sang bản mới sau 16 lần đọc, <x> giây».
5. Lượt phải chờ mà xanh in một dòng ở stderr: `kiem-nhanh-ten-mien đọc lại: tên miền sang bản mới sau <n> lần đọc, <x>
giây`. Các dòng bước ở stdout không đổi. `<x>` ở cả hai dòng là giờ thật từ lúc bắt đầu lần đọc đầu tới khi lần đọc cuối xong, một chữ số lẻ,
   nên dùng được làm số đo để xem lại trần.
6. Sổ tay `dua-ban-len.md` có hai hàng cho hai kiểu hết trần. Bản cũ còn khoẻ: đọc dòng lùi bản, chạy lại. Mất kết nối: coi như sự cố, vì lệnh đã
   lùi về chính bản không nối được; đừng lùi tiếp, chạy lại `make deploy` ngay.

## Vì sao có Hỏi-1

Sổ xoay khoá (`docs/van-hanh/xoay-khoa.md`, bước 4) dặn đưa lại thẻ phát hành **đang chạy**: bản cũ và bản mới cùng commit.
Từ khi `vai-dang-nhap` đặt mật khẩu mới, bản cũ không nối được cơ sở dữ liệu. Nếu tên miền còn trả bản cũ lúc ấy, lệnh không
thấy «commit cũ» mà thấy `ok: false`. Chỉ chờ khi thấy commit cũ thì đúng ca này vẫn đỏ giả, và lệnh lùi về bản không nối
được: sự cố thật. Câu giao việc lại dặn «ok false phải đỏ ngay», nên chủ kho quyết.

Ca này đã xảy ra ở lượt 49684047644. Không có cách nhận ra chắc chắn bản nào đang trả lời khi hai bản cùng commit: trang sức khoẻ có đúng bốn khoá và cả bốn
giống nhau. Dấu duy nhất là bản mới vừa nối được cơ sở dữ liệu ở địa chỉ riêng vài giây trước, nên câu «không nối được» nhiều khả năng của bản cũ.

Chờ ở ca này không che lỗi thật: hết 30 giây vẫn đỏ và lùi như hôm nay. Khi hai bản khác commit, bản mới trả `ok: false`
vẫn đỏ ở lần đọc đầu.

## Cách khác đã loại

- Ngủ cố định vài giây rồi đọc một lần: chậm mọi lượt, vẫn đỏ giả khi trễ hơn, không nói được tên miền đang ở đâu.
- Đọc lại mọi lỗi: che lỗi thật của bản mới tới 30 giây trên tên miền có người dùng.
- Đọc sức khoẻ tên miền ngay trước khi gắn để biết commit cũ: mọi lượt thêm một lần đọc, và khi tên miền lúc ấy không trả lời thì cũng không
  biết bản cũ. Đổi lại không cần danh sách của Vercel. Tra theo mã bản dùng đúng cách lệnh tự lùi đang dùng.
- Đợi bằng `vercel inspect` của tên miền: đọc sổ của Vercel, không đọc nơi trả lời người dùng; chính sổ ấy đã ghi «Success».
- Thêm mã bản dựng vào trang sức khoẻ để phân biệt hai bản cùng commit: đổi bốn khoá công khai của trang ấy, việc riêng.

## Giới hạn

- Hai bản cùng commit mà bản cũ còn khoẻ (xoay `AUTH_SECRET`, `RESEND_API_KEY`): lần đọc đầu xanh dù có thể là câu trả lời
  của bản cũ. Có từ trước vòng này; bản mới đã qua `kiem-nhanh` ở địa chỉ riêng.
- Bản cũ đang có lỗi khác (cửa từ chối vai, chưa cấu hình, sai khuôn): đỏ ở lần đọc đầu như câu giao việc, nên lượt đưa bản để sửa đúng lỗi
  ấy còn có thể đỏ giả một lần.
- Hết 30 giây ở ca mất kết nối, lệnh vẫn lùi về bản giữ mật khẩu cũ như hôm nay, tức về bản chắc chắn mất kết nối. Câu giao việc dặn giữ luật lùi;
  thôi lùi ở ca ấy là một hàng riêng (OOS-3).
- `make rollback` và lần kiểm sau khi tự lùi cũng đọc một lần ngay sau `vercel rollback`. Không sửa ở vòng này.
