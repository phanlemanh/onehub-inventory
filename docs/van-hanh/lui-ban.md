# Lùi bản

> **Đã xoay mật khẩu vai đăng nhập?** Mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md)
> thắng mọi câu của sổ này về lùi bản và về việc bản đang chạy có yên không. Đọc nó trước khi lùi bản, và khi một lượt
> đưa bản lên đỏ lúc vừa xoay.

Trỏ tên miền của một môi trường về một bản đã chạy tốt, do người vận hành nêu đích danh, rồi kiểm lại. Lùi bản chỉ đổi mã đang phục vụ; cơ sở
dữ liệu giữ nguyên, nên mọi migration đã áp vẫn còn — luật migration (mục «Cần có trước» của [dua-ban-len.md](dua-ban-len.md)) bảo
đảm bản trước chạy được trên cơ sở dữ liệu ấy. Ngoại lệ là mật khẩu vai đăng nhập: vừa xoay nó thì đọc mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md) trước
khi lùi. Mục lục và bảng biến: [README.md](README.md).

> **Lùi về bản trước hàng DT-5 (dự án sàn tự tạo, migration 061)?** Bản thật `a668d8b89` là một bản như thế. Dữ liệu không
> sai, nhưng ở bản cũ nút «Khớp với danh mục» hỏng cho **cả sàn**: chỉ cần một căn chờ khớp mang dự án sàn tự tạo mà mã
> khớp danh mục là cả lượt khớp báo lỗi. Gán dự án cho căn chờ ấy cũng báo lỗi.
>
> - **Đã thử tới đâu:** 29/12/2026, ứng dụng `a668d8b89` trên cơ sở dữ liệu mẫu đã nâng: cả hai việc trả mã 500, nhật ký
>   máy chủ ghi `violates check constraint "company_pending_units_one_project"`. Ứng dụng `26e7b28ff` thì khớp được.
> - **Biết trước có mấy căn:** Supabase › dự án của môi trường › SQL Editor, câu chỉ đọc
>   `select count(*) from company_pending_units where pending_subdivision_id is not null and retired_at is null;`. Ra `0` thì
>   ngoại lệ này không chạm ai.
> - **Buộc phải lùi:** dặn các sàn tạm ngừng khớp căn và gán dự án. Không sửa cơ sở dữ liệu bằng tay. Lên lại bản có DT-5 là
>   hết, không phải làm lại gì. Lý do: quyết định [0091](../../wiki/decisions/0091-du-an-cho-khop.md).

> **Lùi về bản chưa có việc nhận căn và đổi người giữ (hàng 18d, migration 054)?** Bản thật `a668d8b89` lên ngày 18/12/2026
> là một bản như thế. Bản cũ không vẽ được dòng «đổi người giữ» trong lịch sử của căn: căn nào từng có người nhận hay
> được đổi người giữ trên bản mới thì mở hồ sơ ở bản cũ sẽ ra trang lỗi. Dữ liệu không mất.
>
> - **Đã thử tới đâu:** 29/12/2026 đã mở cả ứng dụng `a668d8b89` trên cơ sở dữ liệu mẫu nâng lên `bcce9bece`: hồ sơ căn từng
>   đổi người giữ báo `TypeError: DETAIL[e.kind] is not a function` (bản dựng thật rút gọn tên: `Z[e.kind] is not a
function`), và trang lỗi thay **cả vùng Bảng hàng**, không chỉ hồ sơ. Các màn khác của bản ấy mở được, trừ ngoại lệ ở hai khối ngay trên và ngay dưới khối này. Đo trên dữ liệu mẫu ở máy
>   dev, chưa đo trên Supabase và Vercel.
> - **Nhận ra:** sau khi lùi, hồ sơ một căn hiện «Màn này chưa hiện được», bấm «Thử lại» vẫn vậy, còn căn chưa từng đổi
>   người giữ mở bình thường. Sức khoẻ vẫn trả `"ok":true`, nên kiểm nhanh không thấy lỗi này.
> - **Biết trước có mấy tin:** Supabase › dự án của môi trường › SQL Editor, câu chỉ đọc
>   `select count(distinct listing_id) from listing_events where kind = 'KeeperChanged';`. Ra `0` thì ngoại lệ này không chạm
>   ai. Lịch sử gộp mọi tin của cùng một căn, nên tin khác của căn ấy cũng vướng dù không được đếm.
> - **Buộc phải lùi:** bản mới còn dùng được phần lớn thì sửa rồi đưa bản mới lên, đừng lùi. Bản mới hỏng nặng thì vẫn lùi
>   theo các bước dưới, rồi dặn các sàn: căn nào ra trang lỗi thì chưa mở hồ sơ, chờ bản mới. Lên lại bản có hàng 18d là
>   mở được, không phải làm lại gì. Không xoá hay sửa dòng nào trong `listing_events` để chữa.
> - **Nhẹ hơn, cùng lần lùi:** cuộc gọi có kết quả mới thêm sau 18/12 (như «đã nói chuyện») vẫn còn trong lịch sử, nhưng bản
>   cũ để trống phần kết quả.

> **Lùi về bản chưa có căn không toà (migration 068) khi danh mục đã có căn thấp tầng?** **Đừng lùi:** ở bản cũ, sàn nào có tin
> trên một căn danh mục không có toà thì **mọi trang** của sàn ấy báo lỗi. Bản thật `a668d8b89` là một bản như thế. Tới
> 29/12/2026 danh mục của kho chưa có căn nào như vậy, nên chưa chạm ai; ngoại lệ bắt đầu có hiệu lực từ lần đầu nạp danh mục
> thấp tầng.
>
> - **Đã thử tới đâu:** 29/12/2026, chèn tay một tin như thế vào cơ sở dữ liệu mẫu: mọi trang trả mã 500, nhật ký máy chủ ghi
>   `Cannot read properties of null (reading 'trim')`. Căn không toà mà chưa có tin nào thì trang vẫn mở.
> - **Biết trước có mấy căn:** cùng SQL Editor, câu chỉ đọc
>   `select count(*) from catalog_units where building_key is null;`. Ra `0` thì lùi được.
> - **Ra khác `0`:** sửa rồi đưa bản mới lên. Không xoá căn danh mục hay tin để lùi.

> **Lùi về bản thử `26e7b28ff`?** Không sập. Cuộc trò chuyện Zalo đã giao cho một người hiện một bong bóng rỗng và dòng «Sàn:
> null». Dữ liệu không sai; lên lại bản mới là hết.

> **Trong lúc đang ở bản cũ, dặn các sàn những việc sau.** Diễn tập 30/12/2026 lùi từ `3e879ac22` về `a668d8b89` trên cơ sở dữ
> liệu mẫu: không mất căn, tin hay liên hệ nào, không nhân đôi dòng nào. Nhưng có việc bản cũ báo xong mà kết quả không đủ,
> và màn không báo gì.
>
> - **Chưa hoàn tác tệp đã nạp ở bản mới.** Căn có từ trước có thể giữ lại dự án và tên khu của tệp ấy, và lên lại bản mới
>   thì không hoàn tác lại được nữa. Chờ lên lại bản mới rồi mới hoàn tác. Lỡ làm: gán lại dự án đúng cho từng căn.
> - **Chưa lưu đè góc nhìn.** Bản cũ bỏ phần cột nó chưa biết. Danh sách mở từ góc nhìn ấy cũng có thể hiện nhiều dòng hơn
>   đúng; đừng lấy số dòng ở bản cũ để làm việc. Lỡ làm: ở bản mới đặt lại lọc, sắp xếp và cột rồi lưu lại góc nhìn.
> - **Chưa đổi dự án của căn chờ, chưa ghi chủ nhà và chưa hoàn tác bàn giao.** Bản cũ báo xong mà ghi thiếu hoặc không đổi
>   gì. Lỡ làm: ở bản mới bỏ trống dự án rồi chọn lại; gỡ chủ nhà khỏi căn rồi ghi lại; đổi người giữ ở từng căn.
> - **Xoá dữ liệu cá nhân thì vẫn làm được.** Tên, số và tin nhắn mất ngay, ảnh không mở được nữa. Tệp ảnh chỉ mất hẳn khi
>   đã lên lại bản mới và lượt dọn chạy xong một lần: chưa trả lời khách là đã xoá hết trước lúc ấy.
> - **Tệp đang nạp dở lúc lùi:** để yên. Lên lại bản mới thì ghi tiếp đủ, không trùng.
> - **Ghi lại giờ lùi và giờ lên lại.** Không màn nào liệt kê các căn đã làm sai trong lúc ấy; hai mốc giờ giúp khoanh vùng.

## Khi nào dùng

- Bản vừa lên chạy hỏng: trang lỗi, đăng nhập không được, sức khoẻ không trả `"ok":true`.
- Lệnh đưa bản lên báo `lùi bản DỪNG` hay `lùi bản ĐỎ` sau khi đã gắn tên miền: lệnh không tự lùi được, tên miền còn ở
  bản hỏng, và lệnh đã in sẵn danh sách bản để chọn (bước 3).
- Không dùng khi lệnh đưa bản lên đã tự báo `đã lùi về bản trước`: việc ấy đã xong; chỉ cần kiểm như bước 5.
- Vừa xoay mật khẩu vai đăng nhập: đọc mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md) trước — nó nói bản nào còn lùi về
  được, và khi nào không lùi mà chạy lại `make deploy`.

## Cần có trước

- Một máy có `git` và Node 24 (`node --version` in `v24.…`; tải ở nodejs.org, bản 24 LTS).
- `vercel` đúng bản tệp tự động triển khai dùng: gõ `npm install --global vercel@65.9.0`; đạt khi `vercel --version` in
  `65.9.0`. Đỏ thì: `EACCES` — máy cài Node vào thư mục hệ thống; cài Node qua trình quản lý bản (như `nvm`) rồi gõ lại.
- Bản sao của kho này, đã chạy `make setup` một lần. Địa chỉ để sao: trang kho trên GitHub › nút Code › tab HTTPS ›
  bấm biểu tượng chép; rồi gõ `git clone <địa chỉ vừa chép>` và `cd` vào thư mục vừa tạo.
- Một tệp biến ngoài kho cho mỗi môi trường, mỗi dòng dạng `TÊN=giá trị` (không dấu cách quanh `=`), quyền chỉ chủ
  đọc (`chmod 600 <tệp>`), nạp bằng `set -a; source <tệp>; set +a` (bước 2). Tệp có bốn biến `VERCEL_TOKEN`, `VERCEL_ORG_ID`,
  `VERCEL_PROJECT_ID` (dự án của môi trường cần lùi) và `APP_URL` (địa chỉ của môi trường ấy); thêm
  `VERCEL_AUTOMATION_BYPASS_SECRET` nếu dự án bật bảo vệ bản mới. Giá trị lấy từ trình giữ mật khẩu, giống giá trị đã đặt
  ở môi trường GitHub cùng tên.

## Các bước

### 1. Xác nhận bản đang hỏng

- **Ở đâu:** trình duyệt.
- **Gõ hay bấm:** mở `<APP_URL>/api/v1/health` của môi trường (bản thật: `https://inventory.onehub.center/api/v1/health`).
- **Đạt khi:** thấy rõ bản đang hỏng — trang không trả lời, `"ok":false`, hay trang chủ lỗi — và ghi lại 7 ký tự đầu của
  `commit` nếu có.
- **Đỏ thì:** sức khoẻ trả `"ok":true`, `"vai":"dat"` mà người dùng vẫn báo lỗi: lùi bản vẫn được nếu lỗi bắt đầu từ bản
  này; không chắc thì hỏi người giữ kho mã trước khi lùi. Vừa xoay mật khẩu vai đăng nhập: đọc mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md) trước khi
  lùi.

### 2. Nạp biến của môi trường

- **Ở đâu:** máy chủ kho, cửa sổ dòng lệnh, trong thư mục bản sao của kho.
- **Gõ hay bấm:** `git pull` rồi `set -a; source <tệp biến của môi trường>; set +a`.
- **Đạt khi:** lệnh không in gì. Không gõ giá trị nào vào dòng lệnh; không in biến ra màn hình để kiểm.
- **Đỏ thì:** `No such file` — đường tới tệp biến sai; tệp chưa có thì tạo theo «Cần có trước».

### 3. Xem danh sách bản và chọn bản để lùi về

- **Ở đâu:** cùng cửa sổ dòng lệnh.
- **Gõ hay bấm:** `make rollback ENV=production` (bản thử: `make rollback ENV=staging`), không kèm `BAN`. Lệnh không
  lùi gì: nó in dòng `rollback production: DỪNG — chưa nêu bản cần lùi về, không đoán`, rồi mỗi bản production sẵn sàng
  một dòng `bản <id> · <url> · commit <7 ký tự> · tạo <giờ UTC>`, mới nhất trước; bản tên miền đang trỏ tới có thêm
  `· tên miền đang ở đây`.
- **Đạt khi:** thấy dòng mang `tên miền đang ở đây` (thường là bản hỏng ghi ở bước 1) và chọn được bản cần lùi về: bản
  đã chạy tốt gần nhất — thường là bản tên miền trỏ tới ngay trước lần đưa bản lên hỏng. Chép `<id>` của bản ấy (dạng
  `dpl_…`). Không chọn bản chỉ vì nó mới nhất hay cùng commit: một bản dựng hỏng chưa từng gắn tên miền cũng nằm trong
  danh sách. Vừa xoay mật khẩu vai đăng nhập: chỉ chọn bản theo mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md).
- **Đỏ thì:** `ĐỎ — không đọc được danh sách bản của Vercel` — xem mục «Đỏ thì làm gì». Không biết bản nào chạy tốt: mở
  vercel.com › dự án › Deployments, so giờ tạo với giờ của lượt đưa bản lên trước (tab Actions trên GitHub), hoặc hỏi
  người giữ kho mã.

### 4. Lùi về bản đã chọn

- **Ở đâu:** cùng cửa sổ dòng lệnh.
- **Gõ hay bấm:** `make rollback ENV=production BAN=<id>` với `<id>` chép ở bước 3.
- **Đạt khi:** dòng cuối là `rollback production: tên miền ở bản <id>, chạy <7 ký tự commit>`, commit khác commit ghi ở
  bước 1. Lệnh chỉ lùi khi `<id>` có trong danh sách và khác bản tên miền đang trỏ tới; sau khi lùi nó đọc lại tên miền
  để chắc tên miền trỏ đúng `<id>`, rồi kiểm sức khoẻ (đúng commit của bản ấy, đúng môi trường, vai nối đạt, lối thử
  của máy dev đóng).
- **Đỏ thì:** xem mục «Đỏ thì làm gì». Bản vừa lùi về cũng hỏng thì làm lại bước 3 và 4 với một bản cũ hơn — trừ khi
  vừa xoay mật khẩu vai đăng nhập: khi ấy đọc mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md) trước.

### 5. Kiểm bằng mắt

- **Ở đâu:** trình duyệt.
- **Gõ hay bấm:** mở lại `<APP_URL>/api/v1/health`, rồi mở trang chủ và đăng nhập.
- **Đạt khi:** `"ok":true`, `"vai":"dat"`, `commit` là bản cũ; đăng nhập được.
- **Đỏ thì:** lùi bản bằng trang Vercel (mục «Đỏ thì làm gì», dòng cuối) và báo người giữ kho mã ngay. Vừa xoay mật khẩu
  vai đăng nhập: chọn bản theo mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md).

### 6. Báo và ghi lại

- **Ở đâu:** GitHub (issue mới) và người giữ kho mã.
- **Gõ hay bấm:** mở một issue: môi trường, commit hỏng, commit đang chạy sau khi lùi, giờ lùi, triệu chứng. Sự cố trên bản
  thật được ghi thành một trang trong `wiki/incidents/` khi sửa xong.
- **Đạt khi:** có issue; lượt đưa bản lên kế tiếp mang bản sửa, đi lại từ đầu theo [dua-ban-len.md](dua-ban-len.md).
- **Đỏ thì:** không đưa lại commit hỏng. Bản thật đang chạy bản cũ hơn bản thử là bình thường cho tới khi có bản sửa. Vừa
  xoay mật khẩu vai đăng nhập mà không lùi được: đưa bản sửa lên theo mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md).

## Đỏ thì làm gì

`make rollback` không bao giờ tự đoán bản cần lùi về: mọi bản đưa lên đều là một bản production sẵn sàng trên Vercel, dù
đã gắn tên miền hay chưa, nên bản mới nhất, hay bản mang cùng commit, có thể là một bản dựng hỏng chưa từng phục vụ. Mỗi
dòng `DỪNG` dưới đây không đổi gì; làm theo cột bên phải rồi chạy lại.

| Dòng                                                                              | Làm gì                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rollback <ENV>: ĐỎ — thiếu biến <tên>`                                           | Tệp biến thiếu biến ấy, hoặc chưa nạp (bước 2). Bổ sung, nạp lại, chạy lại.                                                                                                                                                                                                                                                                                                                    |
| `rollback <ENV>: ĐỎ — không đọc được danh sách bản của Vercel`                    | `vercel` chưa cài, hoặc `VERCEL_TOKEN` hết hạn hay sai nhóm. Cài lại hay xoay khoá ([xoay-khoa.md](xoay-khoa.md)); gấp thì dùng dòng cuối.                                                                                                                                                                                                                                                     |
| `rollback <ENV>: DỪNG — chưa nêu bản cần lùi về, không đoán`                      | Đúng như bước 3: đọc danh sách in ngay dưới, chọn bản đã chạy tốt gần nhất, gõ `make rollback ENV=<ENV> BAN=<id>` (bước 4). Vừa xoay mật khẩu vai đăng nhập: chỉ chọn bản theo mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md).                                                                                                                             |
| `rollback <ENV>: DỪNG — không thấy bản <id> trong danh sách bản production READY` | `BAN` phải là đúng `<id>` (dạng `dpl_…`) của một dòng trong danh sách in ngay dưới, không phải url. Chép lại `<id>` từ danh sách, chạy lại bước 4.                                                                                                                                                                                                                                             |
| `rollback <ENV>: DỪNG — tên miền đã ở bản <id>, không lùi`                        | Tên miền đã trỏ vào bản ấy. Đọc lại danh sách in ngay dưới, chọn một bản khác đã chạy tốt, chạy lại bước 4. Vừa xoay mật khẩu vai đăng nhập: chỉ chọn bản theo mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md).                                                                                                                                             |
| `rollback <ENV>: DỪNG — không đọc được bản tên miền đang trỏ tới, không lùi`      | Vercel không trả lời về tên miền: thường là `VERCEL_TOKEN` hay `VERCEL_PROJECT_ID` sai dự án, hoặc `APP_URL` sai địa chỉ. Sửa tệp biến, nạp lại, chạy lại; gấp thì dùng dòng cuối.                                                                                                                                                                                                             |
| `rollback <ENV>: ĐỎ — vercel rollback lỗi (mã <n>)`                               | Đọc dòng lỗi của Vercel ngay phía trên. Gấp thì dùng dòng cuối.                                                                                                                                                                                                                                                                                                                                |
| `rollback <ENV>: ĐỎ — tên miền chưa về bản <id> (đang ở <id khác>)`               | Vercel nhận lệnh lùi nhưng tên miền chưa đổi. Chờ một phút rồi chạy lại bước 4; vẫn vậy thì dùng dòng cuối và báo người giữ kho mã.                                                                                                                                                                                                                                                            |
| `rollback <ENV>: kiem-nhanh-ten-mien ĐỎ — <lý do>`                                | Tên miền đã về bản chọn nhưng bản ấy cũng không khoẻ. Đọc lý do như bảng của [dua-ban-len.md](dua-ban-len.md) (dòng `kiem-nhanh`); thường là biến trên Vercel hay cơ sở dữ liệu, không phải mã. Báo người giữ kho mã. Lý do `sức khoẻ ok khác true (vai: …)` ngay sau khi xoay mật khẩu vai đăng nhập: đọc mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md). |
| Lệnh không chạy được ở máy nào                                                    | Ở vercel.com › dự án của môi trường › Deployments: chọn bản «Ready» đã chạy tốt gần nhất › menu ba chấm › Instant Rollback › xác nhận. Rồi làm bước 5. Vừa xoay mật khẩu vai đăng nhập: chỉ chọn bản theo mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md).                                                                                                  |
