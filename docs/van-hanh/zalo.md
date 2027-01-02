# Dịch vụ nối Zalo của sàn

> **Đã xoay mật khẩu vai đăng nhập?** Mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập» của [xoay-khoa.md](xoay-khoa.md)
> thắng mọi câu của sổ này về lùi bản. Đọc nó trước khi lùi bản.

Dịch vụ giữ kết nối Zalo của từng sàn và báo trạng thái về sản phẩm
([quyết định 0093](../../wiki/decisions/0093-zalo-cua-san.md)). Nó chạy trên một máy bật suốt ngày đêm; trong đợt chạy thử
là Mac mini. Khi mở cho nhiều sàn, máy chạy dịch vụ nằm ở Việt Nam. Dịch vụ chỉ gọi ra ngoài, không mở cổng nào, không có
chuỗi nối cơ sở dữ liệu. Nó đưa tin chủ nhà nhắn tới vào Hộp thư, và chỉ gửi một tin khi sản phẩm giao đúng một việc do một
người bấm ([quyết định 0101](../../wiki/decisions/0101-hop-thu-zalo.md)); nó không tự gửi lại lần nào.

Sổ này không ghi giá trị khoá, tên người dùng của máy hay địa chỉ mạng. Hai vai:

- **Chủ kho**: tạo và giữ khoá, quét mã. Không ai làm thay hai việc này.
- **Máy**: phiên Claude làm mọi bước còn lại.

## Khi nào dùng

- Cài dịch vụ lần đầu, hay cài lại trên máy khác.
- Màn «Zalo của sàn» báo dịch vụ không phản hồi.
- Đổi khoá, theo hạn hoặc vì nghi lộ.

## Cần có trước

- Một số Zalo riêng của sàn. Số ấy **chưa nối ở hệ thống nào khác**: mỗi số chỉ giữ được một kết nối kiểu này, nối thêm chỗ
  thứ hai thì hai bên đá nhau ra.
- **Ở bản thật: các hàng hoàn thiện phần Zalo (ZL-9, ZL-10 và phần còn lại do giám sát giữ) đã vào `main`, và buổi thử với
  Zalo thật đã đạt.** Trước lúc ấy chưa đặt `MESSAGING_SERVICE_KEY` ở bản thật. Các hàng đã ký chưa đủ để đặt khoá; hỏi giám
  sát trước khi đặt. Buổi thử chạy trên sàn do máy dựng ở máy chủ kho, không cần khoá của môi trường nào.
- **Ở bản thử: đặt được khoá từ ngày 3/1/2027, chỉ để thử và chỉ nhắn người nhà.** Đây là ngoại lệ, không áp cho bản thật.
  Ngày 2/1/2027, được hỏi «Cho bản thử nối Zalo trước khi ZL-10 xong không?», chủ kho trả lời: «Cho, chỉ người nhà». Câu ấy
  mở riêng cho bản thử điều đã ký ngày 1/1/2027, rằng ZL-10 xong trước khi nối Zalo thật. Khi mở, ZL-9, ZL-10 và phần còn lại
  do giám sát giữ đều chưa vào `main`. Giữ đúng mục «Giới hạn khi thử ở bản thử». Thử ở bản thử không thay cho buổi thử mà bản
  thật đòi.
- Bản sản phẩm đã có màn «Zalo của sàn», và môi trường của nó có `MESSAGING_SERVICE_KEY`.
- Máy có Node 24 (`node --version`) và lệnh `git`.

Mọi thứ của dịch vụ nằm trong một thư mục ngoài kho làm việc:

| Đường dẫn                | Là gì                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------- |
| `~/zalo-san/kho`         | Bản sao kho riêng cho dịch vụ, để việc chấm bài đổi nhánh không đụng tới nó           |
| `~/zalo-san/bien.env`    | Năm biến của dịch vụ, chỉ chủ máy đọc được                                            |
| `~/zalo-san/du-lieu`     | Tên của bản dịch vụ này và tệp chìa phiên đã mã hoá. **Không chép sang máy khác**     |
| `~/zalo-san/nhat-ky.log` | Nhật ký: mỗi dòng một sự kiện và giờ, không có chìa phiên, nội dung tin hay tên người |

## Giới hạn khi thử ở bản thử

- **Nối ở một sàn không phải sàn mẫu.** Danh bạ của sàn mẫu không dùng để nhắn tin thật. Người quét mã tự xem
  tên sàn trước khi bấm **Nối Zalo**.
- **Không mời kết bạn.**
- **Chỉ nhắn người nhà. Không khách thật, không tệp thật.** Nói trước với người nhận: đây là bản thử, có thể nhận vài
  tin lạ.
- **So Hộp thư với điện thoại của người nhà** sau mỗi lượt nhắn, đừng chỉ tin màn hình.
- **Bấm «Ngắt» trước khi dùng số ấy ở nơi khác**, rồi chờ nhật ký có dòng `key-removed`: mỗi số chỉ giữ được một kết nối.

## Các bước

### 1. Lấy mã và thư viện

- **Ở đâu:** máy chạy dịch vụ.
- **Gõ hay bấm:** `mkdir -p -m 700 ~/zalo-san`, rồi `git clone https://github.com/phanlemanh/onehub-inventory.git
~/zalo-san/kho`, rồi `npm ci --prefix ~/zalo-san/kho/services/zalo`.
- **Đạt khi:** lệnh cuối in `added … packages` và không có dòng `ERR!`.
- **Đỏ thì:** báo sai bản Node — cài Node 24 rồi chạy lại lệnh cuối.

### 2. Tạo hai khoá (chỉ chủ kho)

- **Ở đâu:** Terminal của máy chạy dịch vụ. Chỉ chủ kho chạy, cả hai lối dưới đây.
- **Gõ hay bấm, lối khuyên dùng:** thay địa chỉ ở dòng cuối bằng địa chỉ https của sản phẩm, rồi chạy cả khối. Lệnh tự tạo hai
  chuỗi và ghi thẳng vào `~/zalo-san/bien.env`, không hiện chuỗi nào. Tệp đã có thì lệnh từ chối, không ghi đè.

  ```bash
  bash -c '
  umask 077
  set -o noclobber
  dung() { echo "DỪNG: $1"; exit 1; }
  tep="$HOME/zalo-san/bien.env"
  case "$1" in *"<"* | *[[:space:]]*) dung "chưa thay địa chỉ sản phẩm" ;; https://?*) ;; *) dung "địa chỉ phải bắt đầu bằng https://" ;; esac
  [ -d "$HOME/zalo-san" ] || dung "chưa có thư mục zalo-san, làm bước 1 trước"
  [ -e "$tep" ] && dung "bien.env đã có, không ghi đè"
  mot=$(openssl rand -base64 32) && hai=$(openssl rand -base64 32) || dung "không tạo được chuỗi, chưa ghi gì"
  [ ${#mot} -eq 44 ] && [ ${#hai} -eq 44 ] && [ "$mot" != "$hai" ] || dung "chuỗi tạo ra sai, chưa ghi gì"
  printf "MESSAGING_PRODUCT_URL=%s\nMESSAGING_SERVICE_KEY=%s\nZALO_SESSION_KEY=%s\nZALO_DATA_DIR=%s\nPRODUCT_BYPASS_SECRET=\n" \
    "$1" "$mot" "$hai" "$HOME/zalo-san/du-lieu" > "$tep" || dung "không ghi được bien.env"
  echo "ĐẠT: đã ghi năm dòng vào bien.env"
  ' ghi-bien "https://<địa chỉ sản phẩm>"
  ```

- **Lối làm tay,** khi lệnh trên không chạy được hay khi đổi một khoá đang dùng: chạy `openssl rand -base64 32` hai lần, được
  hai chuỗi khác nhau. Mở tệp `~/zalo-san/bien.env` bằng trình soạn thảo, ghi năm dòng dưới đây, dán chuỗi thứ nhất sau
  `MESSAGING_SERVICE_KEY=` và chuỗi thứ hai sau `ZALO_SESSION_KEY=`. Lưu rồi chạy `chmod 600 ~/zalo-san/bien.env`.

  ```text
  MESSAGING_PRODUCT_URL=<địa chỉ https của sản phẩm>
  MESSAGING_SERVICE_KEY=
  ZALO_SESSION_KEY=
  ZALO_DATA_DIR=<đường dẫn đầy đủ tới thư mục du-lieu>
  PRODUCT_BYPASS_SECRET=
  ```

  `PRODUCT_BYPASS_SECRET` để trống, trừ khi bản thử bật lớp bảo vệ của Vercel. Đừng dán khoá vào chat, issue hay kho.

- **Đạt khi:** lối khuyên dùng in `ĐẠT`; ở cả hai lối, `ls -l ~/zalo-san/bien.env` hiện `-rw-------`.
- **Đỏ thì:** lệnh in `DỪNG: <lý do>` — sửa đúng chỗ ấy rồi chạy lại; `bien.env đã có` thì đừng xoá tệp, hỏi giám sát.
  Lỡ dán khoá vào nơi khác — bỏ chuỗi ấy, tạo chuỗi mới.

### 3. Đặt khoá chung cho sản phẩm (chỉ chủ kho)

> **Ở bản thật, chưa làm bước này khi các hàng Zalo chưa vào `main` hết hay buổi thử với Zalo thật chưa đạt** (mục «Cần có
> trước»): có khoá thì lần đưa bản kế tiếp mở cửa cho dịch vụ. Chạy `make dat-khoa` để đặt khoá khác mà lệnh hỏi tới
> `production · MESSAGING_SERVICE_KEY` thì bấm Enter để bỏ qua.
>
> Ở bản thử thì làm được, trong mục «Giới hạn khi thử ở bản thử». Luôn gõ kèm `ENV=staging`: thiếu nó, lệnh hỏi cả bản thật.

- **Ở đâu:** máy của chủ kho, trong bản sao của kho.
- **Lấy chuỗi thứ nhất mà không hiện nó:** chép vào bảng tạm bằng một trong hai lệnh, đừng gửi chuỗi qua tin nhắn hay tệp.
  Dịch vụ chạy trên chính máy của chủ kho:

  ```bash
  sed -n 's/^MESSAGING_SERVICE_KEY=//p' ~/zalo-san/bien.env | tr -d '\n' | pbcopy
  ```

  Dịch vụ chạy trên máy khác: gõ ở máy của chủ kho, thay tên máy trước khi chạy.

  ```bash
  ssh "<tên máy chạy dịch vụ>" "sed -n 's/^MESSAGING_SERVICE_KEY=//p' ~/zalo-san/bien.env" | tr -d '\n' | pbcopy
  ```

- **Gõ hay bấm:** `make dat-khoa ENV=staging`, dán chuỗi thứ nhất khi lệnh hỏi `MESSAGING_SERVICE_KEY`, Enter ở mọi câu
  khác. Xong thì chạy `pbcopy < /dev/null` để xoá bảng tạm. Khoá tới bản đang chạy ở lần đưa bản kế tiếp.
  Chuỗi thứ hai không rời máy chạy dịch vụ.
- **Đạt khi:** lệnh in `dat-khoa staging: đặt MESSAGING_SERVICE_KEY` và `dat-khoa staging: xong`.
- **Đỏ thì:** `ngắn hơn 32 ký tự` hay `có khoảng trắng` — dán lại trọn chuỗi.

### 4. Cho dịch vụ chạy cùng máy

- **Ở đâu:** máy chạy dịch vụ.
- **Gõ hay bấm:** ba lệnh, lần lượt:

  ```bash
  sed -e "s|__NODE__|$(command -v node)|" -e "s|__HOME__|$HOME|g" ~/zalo-san/kho/ops/zalo/center.onehub.inventory.zalo.plist > ~/Library/LaunchAgents/center.onehub.inventory.zalo.plist
  ```

  ```bash
  launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/center.onehub.inventory.zalo.plist
  ```

  ```bash
  tail -n 5 ~/zalo-san/nhat-ky.log
  ```

  Từ đây máy tự chạy dịch vụ khi khởi động lại, và chạy lại khi nó dừng.

- **Đạt khi:** nhật ký có dòng `"event":"started"` và sau 10 giây không có `door-refused` hay `product-unreachable`.
- **Đỏ thì:** xem bảng «Đỏ thì làm gì».

### 5. Quét mã (chỉ chủ kho)

- **Ở đâu:** sản phẩm, đăng nhập Quản trị sàn, **Cài đặt › Zalo của sàn**.
- **Gõ hay bấm:** bấm **Nối Zalo**, mở Zalo trên điện thoại giữ số của sàn, quét mã rồi bấm Đăng nhập trên điện thoại.
- **Đạt khi:** hộp mã tự đóng, màn hiện «Đã nối» và tên trên Zalo.
- **Đỏ thì:** sau khoảng 20 giây hộp báo dịch vụ chưa chạy — làm lại bước 4.

## Xem, dừng và cập nhật

| Việc        | Lệnh trên máy chạy dịch vụ                                                                           |
| ----------- | ---------------------------------------------------------------------------------------------------- |
| Xem nhật ký | `tail -f ~/zalo-san/nhat-ky.log`                                                                     |
| Dừng        | `launchctl bootout gui/$(id -u)/center.onehub.inventory.zalo`                                        |
| Chạy lại    | `launchctl kickstart -k gui/$(id -u)/center.onehub.inventory.zalo`                                   |
| Lấy bản mới | `git -C ~/zalo-san/kho pull --ff-only && npm ci --prefix ~/zalo-san/kho/services/zalo`, rồi chạy lại |

Dừng hay chạy lại không làm mất phiên: dịch vụ tự nối lại, không cần quét mã. Tin đang gửi dở lúc ấy hiện «Chưa rõ tin đã đi
chưa» trong Hộp thư; người gửi xem Zalo của sàn trên điện thoại rồi tự quyết.

### Bản có Hộp thư: sản phẩm trước, dịch vụ sau

1. Đưa bản sản phẩm mới lên trước, theo cách đưa bản thường lệ. Dịch vụ cũ vẫn chạy được với sản phẩm mới.
2. Trên máy chạy dịch vụ: **Lấy bản mới**, rồi **Chạy lại** (bảng trên).
3. **Đạt khi:** nhật ký có `connected` rồi `caught-up`; mở Hộp thư không còn dòng báo mất kết nối.

Giữa bước 1 và bước 2, màn «Zalo của sàn» vẫn ghi «Đã nối» nhưng Hộp thư báo Zalo của sàn mất kết nối và chưa gửi được: sản phẩm
chưa biết dịch vụ cũ đang giữ số nào. Không mất gì; làm xong bước 2 là hết. Làm ngược thứ tự cũng không hỏng: dịch vụ mới đứng
yên như bản cũ cho tới khi sản phẩm mới lên.

### Bản có lời mời kết bạn: dịch vụ trước, sản phẩm sau

Ngược với «Bản có Hộp thư». Bản sản phẩm này mang di trú 073: từ đó mỗi lần tìm, kể cả tìm từ Hộp thư, ghi lại điều Zalo nói về quan hệ.
Dịch vụ của bản Hộp thư không hỏi quan hệ khi tìm từ Hộp thư, nên nếu nó còn chạy thì mỗi lần tìm như thế xoá điều Zalo
từng nói (đã mời, chưa kết bạn) và ghi «chưa rõ». Riêng «đã là bạn» được giữ.

1. Trên máy chạy dịch vụ: **Lấy bản mới**, rồi **Chạy lại** (bảng trên).
2. **Đạt khi:** nhật ký có `started` rồi `connected`, và `git -C ~/zalo-san/kho rev-parse HEAD` in đúng bản sắp đưa lên, hay bản mới hơn.
3. Đưa bản sản phẩm lên theo cách thường lệ; di trú 073 chạy ở bước này.

Giữa bước 2 và bước 3 không mất gì: sản phẩm cũ vẫn tìm và nhắn tin như trước với dịch vụ mới, chỉ là chưa có nút mời.

- **Lỡ đưa sản phẩm lên trước:** làm bước 1 và 2 ngay. Chủ nhà nào được tìm từ Hộp thư trong lúc ấy có thể hiện «chưa rõ»; tìm lại là
  đúng. Lời mời gửi từ sản phẩm vẫn khoá đủ 30 ngày; lời mời gửi thẳng từ điện thoại của sàn thì phải tìm lại mới biết.
- **Phải lùi bản:** lùi sản phẩm được, giữ nguyên dịch vụ mới. Đừng lùi dịch vụ về bản cũ khi cơ sở dữ liệu đã có 073.

## Đổi khoá

**`MESSAGING_SERVICE_KEY`** — làm liền một lượt, trong lúc ấy màn báo mất kết nối nhưng phiên Zalo còn nguyên:

1. Chủ kho tạo chuỗi mới và đặt cho sản phẩm (bước 3), rồi đưa lại bản.
2. Chủ kho thay chuỗi trong `~/zalo-san/bien.env`, rồi chạy lại dịch vụ. Màn trở về «Đã nối» trong một phút.

**`ZALO_SESSION_KEY`** — tệp chìa phiên cũ không mở được bằng khoá mới, nên phải quét lại mã:

1. Bấm **Ngắt** trên màn, chờ nhật ký có dòng `key-removed`, rồi dừng dịch vụ.
2. Đổi tên thư mục `~/zalo-san/du-lieu` thành `~/zalo-san/du-lieu-cu`.
3. Chủ kho thay chuỗi trong `~/zalo-san/bien.env`. Chạy lại dịch vụ rồi quét mã.
4. Nối xong thì chủ kho xoá thư mục `du-lieu-cu`.

## Chuyển sang máy khác

Bấm **Ngắt** trên màn, chờ dòng `key-removed`, dừng dịch vụ ở máy cũ. Cài ở máy mới từ bước 1 rồi quét mã. Không chép thư
mục `du-lieu`: hai máy cùng giữ một phiên thì đá nhau ra khỏi Zalo.

**Máy cũ hỏng, hay mất thư mục `du-lieu`:** cài lại từ bước 1. Dịch vụ mới không có chìa phiên cũ nên màn vẫn báo «Dịch vụ
nối Zalo không phản hồi» dù dịch vụ đang chạy. Bấm **Ngắt** trên màn, rồi **Nối Zalo** và quét mã.

## Đỏ thì làm gì

| Thấy gì                                                | Nghĩa là                                               | Làm gì                                                             |
| ------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------ |
| Nhật ký ghi tên một biến rồi dịch vụ chạy lại liên tục | Biến ấy thiếu, ngắn hay sai dạng                       | Chủ kho sửa đúng biến ấy trong `bien.env`                          |
| `another process of the service uses this folder`      | Có hai dịch vụ trên cùng thư mục                       | Dừng bản chạy tay, giữ bản do máy tự chạy                          |
| `door-refused`                                         | Khoá hai bên khác nhau, hay bản đang chạy chưa có khoá | Làm lại bước 3 rồi đưa lại bản                                     |
| `door-refused` ở bản thử, khoá đã đúng                 | Lớp bảo vệ bản thử của Vercel chặn trước sản phẩm      | Chủ kho đặt `PRODUCT_BYPASS_SECRET` trong `bien.env`               |
| `product-unreachable`, không kèm `code`                | Không gọi được sản phẩm                                | Kiểm mạng và `MESSAGING_PRODUCT_URL`; dịch vụ tự thử lại           |
| `product-unreachable` kèm `code`                       | Sản phẩm có trả lời, nhưng từ chối hay hỏng            | Không phải mạng. 400: hai bên khác bản; 5xx: xem nhật ký sản phẩm  |
| Màn báo «không phản hồi», nhật ký không có dòng đỏ nào | Dịch vụ chạy trên thư mục `du-lieu` mới, không có chìa | Bấm **Ngắt**, rồi **Nối Zalo** và quét mã                          |
| `login-timeout`, `login-failed`                        | Mạng tới Zalo chập chờn                                | Chờ; dịch vụ tự thử lại, chậm nhất 10 giây một lần                 |
| `code-ended` kèm `fault`                               | Nối không thành; `fault` nói vì sao (bảng dưới)        | Bấm **Lấy mã mới**; lặp lại thì đọc `fault`                        |
| `message-unreadable`                                   | Có tin tới mà dịch vụ không đọc được                   | Zalo có thể đã đổi cách gửi: báo đội phát triển                    |
| `expired`, màn báo «Hết phiên»                         | Zalo đã kết thúc phiên, hoặc số được mở ở nơi khác     | Quét lại mã. Đừng mở số ấy bằng Zalo trên máy tính hay trình duyệt |
| `key-unreadable`                                       | Tệp chìa phiên hỏng                                    | Quét lại mã                                                        |
| `self-closed`                                          | Mất liên lạc với sản phẩm quá 75 giây nên tự đóng      | Không cần làm gì: có mạng lại thì tự nối                           |

Dòng nhật ký không ghi lời lỗi, vì lời lỗi của thư viện có thể chứa phiên hay nội dung tin. `fault` là một trong các chữ này,
kèm `code` khi có số:

| `fault`   | Nghĩa là                                                                           |
| --------- | ---------------------------------------------------------------------------------- |
| `network` | Không tới được Zalo                                                                |
| `answer`  | Zalo trả lời khác thường: `code` là mã trạng thái, hoặc câu trả lời không đọc được |
| `zalo`    | Zalo báo lỗi của chính nó, `code` là số Zalo đưa                                   |
| `closed`  | Kết nối đóng ngay lúc đang mở, `code` là mã đóng                                   |
| `timeout` | Quá 20 giây không có trả lời                                                       |
| `other`   | Không thuộc các loại trên                                                          |

Dòng `task-claimed`, `task-started`, `task-ended` là một việc đi từ lúc nhận tới lúc xong. `kind` nói loại: `send-text` là gửi một
tin, `find-user` là «Tìm trên Zalo», `ask-friend` là gửi lời mời kết bạn, `read-profile` là đọc số của người vừa nhắn. Zalo trả lời bằng một mã số lỗi thì dòng `task-ended`
kèm `code`. Chỉ `task-started` mới nghĩa là Zalo đã được gọi.

Dòng `friendship` là điều Zalo trả lời về quan hệ với người vừa tìm: ba số `isFriend`, `isRequested`, `isRequesting`, ghi nguyên như
Zalo trả. `isRequested` bằng 1 là sàn đã mời: thư viện không giải nghĩa, lần thử thật lúc 21:40 ngày 25/12/2026 của hàng ZL-4 cho biết.
`isRequesting` bằng 1 là người ấy mời sàn: suy ra từ đó, chưa thấy với Zalo thật.
Suy ra sai thì với người đã mời sàn, màn có thể ghi «Zalo của sàn đã mời, đang chờ trả lời.» và không cho nút mời, tới khi có người bấm đồng ý trên điện thoại.
Không gì tự gửi.
Dòng `friendship` chỉ có `fault` là `timeout`: Zalo trả lời quá lâu, dịch vụ chờ nhiều nhất 5 giây. Người ấy vẫn được tìm thấy; quan hệ
coi như Zalo không nói rõ.

| Thấy gì trong Hộp thư                   | Nghĩa là                                                                      | Làm gì                                                                                                               |
| --------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| «Chưa đi: Zalo từ chối tin này.»        | Zalo trả lời không, bằng một mã đã biết chắc là không đi; hiện chưa có mã nào | Đọc `code` của `task-ended`; nhiều tin liền thì ngừng gửi, báo đội                                                   |
| «Chưa rõ tin đã đi chưa.»               | Đã gọi Zalo mà không có trả lời đọc được, hoặc Zalo trả một mã số lỗi         | Xem Zalo của sàn trên điện thoại trước khi gửi lại; `task-ended` có `code` thì báo đội, nhiều tin liền thì ngừng gửi |
| «Có tin từ người chưa nhận ra» đứng mãi | Người ấy chưa được nối với chủ nhà nào; giữ 30 ngày rồi xoá                   | Đầu chủ gõ tên chủ nhà rồi bấm «Tìm trên Zalo»                                                                       |
| Dòng báo mất kết nối, có thể thiếu tin  | Đứt từ 60 giây trở lên trong 24 giờ qua                                       | Xem Zalo trên điện thoại trong khoảng giờ ấy                                                                         |

## Lần thử thật của Hộp thư

Chủ kho làm một lần, khoảng 10 phút, với hai điện thoại: một giữ số Zalo thử của sàn, một giữ số thứ hai đóng vai chủ nhà. Máy
mở bài thử; chủ kho quét mã, nhắn từ điện thoại thứ hai và bấm «Gửi».

Trình duyệt mở một thẻ hướng dẫn, nói từng việc phải làm. Số điện thoại thứ hai chỉ nằm trong lần thử và bị xoá khi xong. Nhật ký
thử chỉ có tên bước, giờ, nguồn, thư viện và bản mã.

Năm điều đọc từ mã thư viện. Lần thử ngày 25/12/2026 đã đối chứng ba điều với Zalo thật; hai điều còn lại chưa đo. Thiết kế đã
chọn nhánh an toàn cho từng điều:

| Điều chưa biết                                           | Hộp thư đang làm                                                                          | Biết nhờ đâu                                                     | Kết quả                                                                       |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Zalo có cho biết số của người vừa nhắn không             | Có thì tự nhận ra; không thì Đầu chủ bấm «Tìm trên Zalo»                                  | Lần thử: bước `matched-by-profile` hay `matched-by-search`       | Không, ba lượt sáng 25/12/2026 đều phải bấm «Tìm trên Zalo»                   |
| Nhắn người chưa là bạn có tới không                      | Zalo trả mã số thì nói «Chưa rõ», không gửi lại                                           | Lần thử, khi hai số chưa kết bạn                                 | Có, 25/12/2026: tin tới điện thoại nhận, hai số chưa kết bạn theo lời chủ kho |
| Nối lại thì Zalo có trả tin đã lỡ không                  | Vẫn nói «có thể thiếu tin» trong 24 giờ                                                   | Lần thử: bước `caught-up-yes` hay `caught-up-no`                 | Có, 25/12/2026, khi mất kết nối 18 giây; chưa thử lâu hơn                     |
| Tìm số không có Zalo hay chặn tìm thì trả gì             | Mọi trả lời không có người đều là «Số này không có Zalo, hoặc người ấy chặn tìm bằng số.» | Dòng `task-ended` loại `find-user` có `code` trong tuần chạy thử | chưa đo                                                                       |
| Mã người dùng có đổi khi sàn đổi sang số Zalo khác không | Coi là có đổi: đổi số thì mỗi chủ nhà là một cuộc mới                                     | Cần số Zalo thứ hai của sàn; lần thử này không trả lời được      | chưa đo                                                                       |

## Lần thử thật của lời mời kết bạn

Chủ kho làm một lần, khoảng 5 phút, trước lượt chấm đầu tiên của hàng ZL-4, vì kết quả có thể làm dịch vụ phải sửa. Máy không tự
tra số thật nào. Trình duyệt mở một thẻ hướng dẫn, nói từng việc và nút phải bấm.

Máy chuẩn bị: cài thư viện (`npm ci --prefix services/zalo`), bật cơ sở dữ liệu thử (`make db-up`), commit mọi tệp, rồi diễn lại bằng
Zalo giả. Phiên Claude làm hàng ZL-4 giữ cả hai lệnh, lệnh diễn lại và lệnh thử thật; lệnh thử thật chỉ chạy khi chủ kho ngồi trước
máy.

**Cần có:**

- Hai điện thoại: một giữ số Zalo thử của sàn, một giữ số Zalo thứ hai đóng vai chủ nhà. Hai số **chưa là bạn, chưa mời nhau**; đã
  là bạn sau lần thử của Hộp thư thì huỷ kết bạn trên điện thoại trước.
- Một số chủ kho biết chắc là không có Zalo.

| Bước | Chủ kho làm                                                                        | Phải thấy                                                                     |
| ---- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 1    | Ở Bảng hàng, gõ số thứ hai vào ô chủ nhà, bấm «Tìm trên Zalo», rồi «Lưu»           | Đúng tên và ảnh của số thứ hai                                                |
| 2    | Ở Liên hệ, mở người ấy, bấm «Kết bạn», đọc lời chào, bấm «Gửi lời mời» **một lần** | Điện thoại thứ hai nhận đúng một lời mời, đúng chữ đã đọc                     |
| 3    | Mở lại người ấy ở Bảng hàng và ở Liên hệ                                           | Cả hai nơi ghi «Đã mời kết bạn», kèm ngày và tên người mời                    |
| 4    | **Chưa bấm đồng ý trên điện thoại.** Bấm «Tìm trên Zalo» lại                       | Màn vẫn ghi «Đã mời kết bạn»; nhật ký có thêm một dòng `friendship`, xem dưới |
| 5    | Trên điện thoại thứ hai, bấm đồng ý. Về sản phẩm, bấm «Tìm trên Zalo» lại          | «Đã là bạn»                                                                   |
| 6    | Tìm số không có Zalo                                                               | Màn nói không thấy                                                            |

**Vì sao có bước 4:** thư viện không nói con số nào nghĩa là «sàn đã mời». Dịch vụ hiểu `isRequested` bằng 1 là sàn đã mời, và
`isRequesting` bằng 1 là người ấy mời sàn; trước lần thử ngày 25/12/2026 dịch vụ hiểu ngược lại. Chỉ lúc điện thoại chưa đồng ý mới phân biệt được, và **chỉ nhật ký cho biết**: trong 30 ngày
đầu màn theo dấu của chính sàn, nên vẫn ghi «Đã mời kết bạn» dù dịch vụ hiểu ngược. Hiểu ngược thì tới ngày 31, tìm lại xong màn hiện
nút «Kết bạn», và chủ nhà có thể bị mời lần hai.

- **Đạt khi:** dòng `friendship` của bước 4 có `isFriend` bằng 0, `isRequested` bằng 1 và `isRequesting` bằng 0.
- **Dừng trước khi mời:** ở bước 1 màn không ghi «Chưa kết bạn với Zalo của sàn.», tức còn lời mời cũ đang chờ. Chưa lời mời nào được gửi.
- **Dừng ở bước 2:** Zalo không nhận lời mời, hay không cho biết đã đi chưa. Đừng bấm gửi lại; mã số của Zalo nằm ở dòng lỗi của lệnh.
- **Chưa kết luận:** thiếu một trong ba số, hay chỉ có `fault` — không được coi số thiếu là 0. Bài thử tự dừng, báo đội.
- **Đỏ thì:** ba số khác thế — báo đội trước khi bấm đồng ý ở bước 5; dịch vụ phải sửa rồi thử lại từ đầu.

**Dừng ngay, đừng bấm thêm, khi:** điện thoại nhận lời mời thứ hai, hoặc màn hiện người lạ. Thử lại từ đầu thì huỷ kết bạn, hay thu
hồi lời mời đang chờ, trên điện thoại trước, và máy dựng sàn thử mới.

**Kết quả:** đạt cả sáu bước, 06:47–06:50 ngày 26/12/2026, trên bản `88255cf02`. Lần đầu, tối 25/12/2026, dừng ở bước 4 vì dịch vụ hiểu ngược
hai con số; đã sửa trước lần này. Nhật ký nằm trong hồ sơ của hàng ZL-4.

Nhật ký thử chỉ có tên bước, giờ, nguồn, thư viện, bản mã của sản phẩm, bản mã của dịch vụ, và ba con số ở bước 4. Hai bản mã đọc từ
chính hai chương trình đang chạy; khác nhau, hoặc đổi giữa chừng, thì bài thử tự dừng. Không có số điện thoại, tên hay lời chào.

| Điều chưa biết                                                    | Sản phẩm đang làm                                          | Biết nhờ đâu                                                 | Kết quả                                                                                                     |
| ----------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Con số nào nghĩa là «sàn đã mời»                                  | `isRequested` bằng 1                                       | Bước 4                                                       | `isFriend` 0, `isRequested` 1, `isRequesting` 0, lúc 21:40 ngày 25/12/2026 và lại lúc 06:49 ngày 26/12/2026 |
| Con số nào nghĩa là «người ấy mời sàn»                            | `isRequesting` bằng 1                                      | Cần điện thoại mời sàn trước; sáu bước trên không trả lời    | chưa đo                                                                                                     |
| Số không có Zalo có khác người chặn tìm không                     | Màn nói cả hai khả năng                                    | Bước 6 cho biết một vế; vế kia cần một số đã tắt tìm bằng số | Một vế, 06:50 ngày 26/12/2026: số không có Zalo thì màn nói không thấy; vế người chặn tìm chưa đo           |
| Mời người đã mời sàn trước thì có thành bạn ngay không            | Mã 222 thì ghi «Đã là bạn»                                 | Cần điện thoại mời sàn trước                                 | chưa đo                                                                                                     |
| Lời mời hết hạn sau bao lâu; Zalo cho tìm, mời bao nhiêu lần/ngày | Giữ dấu 30 ngày; cả sàn 100 lần tìm và 20 lời mời một ngày | Dòng `task-ended` có `code` trong tuần chạy thử              | chưa đo                                                                                                     |
| Danh bạ Zalo của sàn đầy (khoảng 1.000 người) thì trả mã nào      | Mã lạ thì màn nói «Chưa rõ», không gửi lại                 | Dòng `task-ended` có `code`                                  | chưa đo                                                                                                     |

Ba mã của lời mời lấy từ ghi chú trong thư viện `zca-js` 2.4.0, chưa đối chứng với Zalo thật: 225 là đã là bạn, 222 là người ấy đã mời
sàn trước, 215 là người ấy có thể đã chặn. Mọi mã khác thành «Chưa rõ lời mời đã đi chưa.» trên màn, và số mã nằm ở dòng `task-ended`,
cạnh `kind` là `ask-friend`. Cùng một mã lạ lặp lại ở nhiều chủ nhà thì ngừng mời và báo đội: có thể danh bạ đã đầy, hoặc sàn mời quá
nhiều.

## Lần thử thật đầu tiên

Trong lần thử, chủ kho mở số của sàn một lần bằng Zalo trên máy tính. Máy ghi mã đóng của dòng `expired` hay `dropped` ngay
sau đó vào bảng dưới: thư viện có thể báo mã khác với mã dịch vụ đang chờ (3000).

| Ngày | Mã đóng khi mở số ở máy tính |
| ---- | ---------------------------- |
|      | chưa đo                      |
