# Thiết kế: cach-ly-don-nhan-dai — bài cách ly hai lượt tự dọn cơ sở nháp nhãn dài của chính nó

Hàng của dãy C, đợt «studio», giám sát duyệt ở yêu cầu C-20 (2026-12-14T14:22Z). Mức T2. Vùng: chỉ
`tests/db/cach-ly-hai-luot.db.test.ts` và `_acceptance/cach-ly-don-nhan-dai/**`.

## Vấn đề

Ngày 08/12 trên Postgres làn C còn một cơ sở nháp tên `cach_ly_` + 55 chữ `a` (63 ký tự). Nó làm hai việc hỏng:

1. Lượt ghim lại `repin-20261208T113134Z-36805` của hồ sơ `migrate-doc-so-duoi-tai` đỏ ở E2: ca `ten-co-so-nhap`
   kiểm «không còn cơ sở nào mang nhãn dài» bằng tiền tố `cach_ly_` + 20 chữ `a`, và cơ sở sót của một lượt trước khớp
   tiền tố ấy (sổ `migrate-doc-so-duoi-tai#d-20261208T122038Z-36`).
2. Giám sát phải xoá tay nó lúc 14:11Z (ghi chú làn C `lan-c-cach-ly-don-nhan-dai-dong-so.md`).

Gốc: ca nhãn dài của bài cách ly hai lượt dùng một nhãn cố định (`"a".repeat(60)`), và ca ấy không xoá cơ sở mang nhãn đó
khi bộ chạy không từ chối nhãn. Chiều đỏ của `migrate-doc-so-duoi-tai/rang/chay.sh` chạy chính bài này trên bộ chạy của
commit gốc — bộ chạy ấy chưa biết từ chối nhãn dài, Postgres cắt tên `cach_ly_<60 a>_lanh` còn 63 ký tự, rồi lượt bị
dừng giữa chừng không dọn. Bước `afterAll` chỉ dọn tiền tố `cach_ly_t<pid>`; nhãn dài không mang tiền tố đó. Ca
`nhan-vua-dai` (nhãn 25 chữ `b`) cùng dáng: nhãn cố định, không dọn.

Rà cả họ trong tệp (luật 0056: lỗi lặp dáng thì quét cả lớp):

| Ca | Cơ sở nó có thể tạo | Ai dọn hôm nay |
|---|---|---|
| E1 hai lượt không nhãn | `cach_ly_p<pid>_*` | chỉ bẫy dọn của bộ chạy |
| E2 bước 1, không nhãn, bị dừng | `cach_ly_p<pid>_*` | chỉ bẫy dọn của bộ chạy |
| E2 bước 2, nhãn `t<pid>` | `cach_ly_t<pid>_*` | `afterAll` |
| E2 bước 3, nhãn 60 `a` | `cach_ly_` + 55 `a` (bị cắt) | **không ai** |
| E3 dừng giữa chừng, bản bỏ bẫy | `cach_ly_p<pid>_*` | chính ca (`dropForce` theo tiền tố) |
| E4, co-so-sot, so-phien | `cach_ly_t<pid>{d,s,k}_lanh` | chính ca (`finally`) + `afterAll` |
| nhan-vua-dai, nhãn 25 `b` | `cach_ly_<25 b>_*` | **không ai** |

Và một lỗi cùng họ ở chiều ngược: `afterAll` lọc bằng `LIKE 'cach_ly_t<pid>%'` — lượt có pid `123` khớp cả cơ sở
`cach_ly_t1234_lanh` của tiến trình pid `1234` đang chạy trên cùng làn và xoá nó `with (force)`; ký tự `_` trong mẫu
`LIKE` lại khớp mọi ký tự.

## Cách sửa (chỉ trong tệp bài)

1. **Nhãn dài mang dấu của tiến trình.** Nhãn của bước 3 E2 thành `t<pid>` + chữ `a` đủ 60 ký tự; nhãn của
   `nhan-vua-dai` thành `t<pid>` + chữ `b` đủ 25 ký tự. Độ dài giữ nguyên nên điều hai ca đo không đổi. Tiền tố kiểm
   «còn cơ sở mang nhãn dài» mang dấu đó, nên cơ sở sót của một lượt khác không làm ca đỏ.
2. **Một hàm chọn tên «của chính tệp này»** (`ownNames`, dựa trên vị từ `isOwn`): tên bắt đầu bằng `cach_ly_t<pid>` và
   ký tự kế không phải chữ số, hoặc bắt đầu bằng `cach_ly_p<pid con>_` với pid của một lượt không nhãn chính tệp đã chạy.
   So bằng `startsWith` của JS, không bằng `LIKE`. Mọi lần dọn (`dropOwn`) chọn tên qua đúng hàm này, và ca
   `ten-cua-minh` đo đúng hàm này.
3. **Dọn ở hai chỗ**, cả hai đi qua một hàm `dropOwn`: trong `finally` của hai ca nhãn dài (sau khi đã kiểm), và
   `afterAll` dọn mọi tên `isOwn` — lưới cho bước không nhãn bị dừng và cho ca ném lỗi trước `finally`.
4. **Không bao giờ xoá cơ sở không phải của mình** — cơ sở sót của lượt khác ở lại cho chủ của nó hoặc người dọn
   (cùng luật với `fresh_db` của bộ chạy: «a session on it belongs to another run, and cutting it would fail that run»).

Không sửa `db/scripts/cach-ly.sh`: bộ chạy hiện tại đã từ chối tên quá 63 ký tự và tự dọn khi thoát; cơ sở chỉ sót khi
bài chạy với một bộ chạy khác (chiều đỏ, bản cũ, bản sao bị phá), nên chỉ bài tự bảo vệ được mình.

## Cách đo

Lệnh riêng của hồ sơ: `_acceptance/cach-ly-don-nhan-dai/rang/chay.sh <E>`. Mỗi eval dựng một Postgres dùng-rồi-bỏ của
riêng nó (container `onehub-inventory-db-cldn<pid>`, cổng do Docker cấp, gỡ khi thoát), một eval một lúc dưới khoá thư
mục của hồ sơ — nên mọi tên hiện ra trong lượt là của lượt, và chay.sh xoá chúng không đụng ai. Chiều đỏ chạy một **bản
sao bị phá** của chính tệp bài ở `.acceptance-runs/cach-ly-don-nhan-dai/` (đường nhập đổi sang tuyệt đối, cấu hình
vitest tạm trỏ tới bản sao), mỗi lần phá đúng một chỗ sửa và kiểm lần phá thật sự đổi tệp. Bộ chạy «không từ chối, không
dọn» là bản sao của `db/scripts/cach-ly.sh` với `TEN_TOI_DA=999` và bỏ hai dòng bẫy `trap cleanup EXIT`,
`trap 'exit 143' TERM` — cũng kiểm từng lần thay thật sự đổi tệp.

| Eval | Xanh | Đỏ (bản sao bị phá) | Lời ghim |
|---|---|---|---|
| E1 | đặt sẵn cơ sở `cach_ly_`+55 `a`, chạy ca `ten-co-so-nhap` với bộ chạy thật → thoát 0, cơ sở đặt sẵn còn | (1) nhãn dài về `"a".repeat(60)`; (2) `ownNames` chọn mọi tên có tiền tố → cơ sở đặt sẵn mất | (1) `ten-co-so-nhap: còn cơ sở mang nhãn dài` · (2) `chay.sh E1: bản phá 2 xoá cơ sở không phải của nó — đúng chiều đỏ` |
| E2 | bộ chạy không từ chối không dọn, ca `ten-co-so-nhap` + `nhan-vua-dai`; so danh sách `cach_ly_%` trước/sau → không thêm tên nào | `dropOwn` thành không làm gì; tên mới phải có đủ ba dáng (nhãn dài cắt còn 63, nhãn 25 chữ `b`, lượt không nhãn) | `chay.sh E2: còn cơ sở bài tạo:` |
| E3 | ca `ten-cua-minh`: `ownNames` trên ma trận 11 tên viết trước, ma trận khai đúng 11 dòng | `isOwn` bỏ điều kiện ký tự kế | `ten-cua-minh: nhận nhầm cach_ly_t1234_lanh` |
| E4 | cả tệp với bộ chạy thật → thoát 0 | cả tệp với bộ chạy không từ chối → đỏ | `ten-co-so-nhap: tên quá 63 ký tự không bị từ chối` |

E2 là phép đo chống rò: xanh nghĩa là «sau tệp không còn tên mới», đỏ nghĩa là bản sao bỏ dọn để lại đúng các tên ấy.
Hai chỗ dọn (trong ca và cuối tệp) không đo tách: bản sao chỉ bỏ dọn trong ca vẫn xanh vì `afterAll` bắt được — đó là
thiết kế (lưới), và nêu ra ở Known limits của hợp đồng.

## Đặc tả UX

Không chạm giao diện — sổ: «bỏ đặc-tả-UX».
