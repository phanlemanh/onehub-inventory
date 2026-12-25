# Thiết kế: bộ kiểm cách ly không đỏ oan

Hàng `cach-ly-khong-do-oan`, dãy C soạn 24/12/2026. Chẩn đoán, số đo và phác thảo đầu là của dãy U.

## Vấn đề

Bộ kiểm cách ly (`db/scripts/cach-ly.sh`) canh luật SP-1: sàn này không đọc, không ghi được dữ liệu của sàn kia. Nó dựng nhiều
cơ sở nháp, phá từng chỗ bảo vệ trên từng cơ sở, rồi đòi bộ ca SQL đỏ đúng câu đã ghim. Bộ kiểm này đang đỏ vì hai lý do không
liên quan gì tới cách ly:

1. **Cái ống.** Nó tra tên ca vừa in trong danh sách bằng `printf … | grep -q` dưới `pipefail`. `grep` thấy dòng khớp là thoát;
   `printf` còn đang ghi thì chết, cả ống thành «không có». Dãy U đo trên main: 3 lượt đỏ trong 60, cả ba báo «ca không có trong
   danh sách» cho ca có trong danh sách.
2. **Hết giờ.** Mỗi lượt dựng 53 cơ sở, mỗi cơ sở áp lại mọi migration từ đầu. Việc này chiếm khoảng 76% giờ của một lượt trên CI, và
   mỗi migration hay mỗi tệp phá mới lại cộng thêm. Ca đối chứng đã chạy 309,9 giây trên trần 300 khi Studio chạy `tests/db` bốn luồng.

## Cách sửa

1. Tra tên ca bằng phép khớp ngay trong bash, không qua ống. Tiền lệ: `db/scripts/migrate.sh`.
2. Áp migration một lần vào cơ sở sạch, sao nó thành một **cơ sở mẫu**, rồi mỗi bản phá là một bản sao của mẫu
   (`create database … template …`) thay vì một lần áp lại mọi migration.

Thứ tự mới trong một lượt:

| Bước | Hôm nay | Sau khi sửa |
|---|---|---|
| Cơ sở sạch `…_lanh` | áp migration hai lần | như cũ |
| Cơ sở mẫu `…_mau` | chưa có | sao từ `…_lanh` ngay sau bước trên, trước khi bộ ca chạm vào nó; không ai ghi vào mẫu |
| Cơ sở phiên đăng nhập `…_dang_nhap` | áp migration thật, ở gần cuối | vẫn áp migration thật, chỉ dời việc dựng lên trước các bản phá để làm vật so; các ca phiên đăng nhập vẫn chạy và in ở chỗ cũ |
| So mẫu với `…_dang_nhap` | chưa có | mỗi lượt đều so; giống thì không in gì, lệch thì dừng, đỏ, nêu tên |
| 51 bản phá | mỗi bản áp lại mọi migration | mỗi bản sao từ mẫu |

## Vì sao bài canh không yếu đi

1. **Cùng ca, cùng tệp phá, cùng câu ghim.** Đầu ra của bộ chạy cũ và mới phải trùng từng dòng trên cùng một cây (AC-3).
   Dãy U đã thử trên M6-01: 3.367 dòng, không dòng nào khác. Đó là bản thử, chưa có các bước canh dưới đây; AC-3 đo lại trên bản thật.
2. **Mỗi lượt tự chứng mẫu còn đúng.** Mỗi lượt vẫn áp migration thật vào cơ sở phiên đăng nhập. Bộ chạy so mẫu với cơ sở ấy:
   mười ba loại vật kê ở AC-5, kể cả nội dung các dòng do migration nạp, vì bảng quyền `app.permissions` là dữ liệu chứ không phải cấu trúc.
   Lệch một chỗ thì dừng trước khi chạy bản phá đầu tiên (AC-5). Đây là chỗ chặt hơn nháp của dãy U, vốn chỉ so trong một bài kiểm riêng.
3. **Thứ bản sao không mang theo thì bị canh.** Postgres không chép quyền và cấu hình gắn ở cấp cơ sở dữ liệu. Hôm nay không migration
   nào đặt hai thứ ấy, kể cả migration của #399 và DT-11 (đã tìm trong cả ba cây ngày 24/12). Mai có thì lượt đỏ và nêu tên (AC-6).
   Vai thì ngược lại: của cả cụm, mọi cơ sở dùng chung. Migration 008 cấp lại `quy_hang_app` cho `quy_hang_login` mỗi lần áp, nên cách cũ vô
   tình đặt lại vai này 53 lần một lượt; cách mới còn hai. Hôm nay không yếu đi: các tệp phá đụng vai đều chạy trong giao dịch cuộn lại ở bước vai
   đăng nhập, không tệp nào của bước sao đụng vai (đã đối chiếu). Để giữ điều đó, bộ chạy chụp thuộc tính, cấu hình và quan hệ thành viên của các
   vai `quy_hang_*` trước bản phá đầu và sau bản phá cuối; khác nhau thì đỏ, nêu tên vai. Không chụp mật khẩu, vì bài khác đặt lại mật khẩu của
   vai đăng nhập.
4. **Không có đường lùi im lặng.** Migration lỗi thì không có mẫu, và mọi bản phá báo «không dựng được bản phá» như hôm nay (AC-7).
5. **Không nới hạn, không bớt ca, không sửa khẳng định** (AC-9).

**Một điều có đổi, nêu ở Hỏi-1:** khi hai lượt chạy cùng lúc, hôm nay mỗi lượt áp trọn bộ migration 53 lần nên hai bên chồng nhau gần như
suốt lượt. Sau khi sửa mỗi lượt chỉ áp hai lần. Hai lượt vẫn chồng nhau ở đoạn đầu, và điều ca ấy đòi (không lượt nào xoá cơ sở của lượt
kia) vẫn đo nguyên; nhưng nếu có lỗi hiếm chỉ lộ khi hai bộ migration chạy chồng rất nhiều lần thì cơ hội gặp nó ít đi.

## Lối đã loại

| Lối | Vì sao loại |
|---|---|
| Nới hạn 300 và 480 giây | Mỗi migration mới lại ăn dần; giấu bệnh |
| Chạy nhiều bản phá cùng lúc | Không bớt việc, tranh thêm lõi đúng lúc máy đang tải |
| Cho bài chạy một phần bộ ca | Hẹp lại câu «các ca khác vẫn xanh»; có cửa để chạy thiếu mà trông như đủ |
| Gộp mọi migration vào một phiên psql | Phải sửa `migrate.sh`, là lệnh đưa bản lên máy thật |

## Điểm cần giữ khi viết mã

- Mẫu và mọi bản sao đi qua `fresh_db`: giữ trần 63 ký tự, lời từ chối cơ sở đang có phiên, và việc dọn khi bị ngắt.
- `…_lanh` vẫn là cơ sở đầu tiên: các bài hai lượt chờ đúng tên ấy.
- Postgres từ chối sao một cơ sở đang có phiên, sau khi tự đợi vài giây. Dãy U thử 30 lần ngay sau khi đóng phiên, không lần nào bị từ
  chối; lúc tải nặng thì AC-10 đo 200 lần. Bị từ chối thì lượt đỏ với lời của Postgres, không thử lại im lặng.
- Không chạm phần đầu tệp tới `set -uo pipefail`, `CA_SQL`, `CA_LENH`, `pha_thu_tep`, `pha_thu_ghim`, dòng `TEN_TOI_DA=63` và hai dòng
  `trap`: phép đo của hồ sơ đã ký neo vào đó.
- Mã viết trên cây đã có #399 và DT-11, vì cả hai đang đổi `cach-ly.sh`.
