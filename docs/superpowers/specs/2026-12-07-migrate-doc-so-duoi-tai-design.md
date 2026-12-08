# Thiết kế: hai lượt kiểm cách ly trên một dãy không còn dùng chung cơ sở nháp (migrate-doc-so-duoi-tai)

Ngày: 2026-12-07 · Dãy C · Hạng T3 (chạm `db/**`) · PR #216 · Hồ sơ `_acceptance/migrate-doc-so-duoi-tai/`

## Vấn đề

Ca `ap-hai-lan` của bộ kiểm cách ly (`db/scripts/cach-ly.sh`) đỏ ở lượt chấm 5 của hàng 19b (`lich-su-muc-thue-phi`):
lần áp migration thứ hai áp lại `015_vai_danh_tinh_tam_quyen_tao.sql` và Postgres trả `duplicate key value violates
unique constraint "schema_migrations_pkey"`. PR #216 chẩn đoán đó là phép đọc sổ `printf | grep -qxF` dưới `pipefail`
(grep thoát sớm, printf chết vì ống đóng, tệp đã áp bị coi là chưa áp) và đổi sang here-string.

## Tự kiểm chẩn đoán (2026-12-07, máy 14 nhân, tải 23)

| Phép thử                                                                                                  | Kết quả                                                                                             |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Ống cũ, sổ 20 000 dòng (hơn bộ đệm ống 64KB), tệp đầu sổ                                                  | trượt 20/20 lần; here-string 20/20 đúng                                                             |
| Ống cũ, sổ 25 dòng, tệp đầu sổ, 3000 lần ở tải 23                                                         | trượt 0/3000                                                                                        |
| `printf` của bash ghi sổ 26 dòng, đầu đọc chờ sẵn                                                         | một lần ghi 806 byte                                                                                |
| Đầu đọc lấy 40 byte rồi đóng ống, 200 lần                                                                 | bên ghi chết vì ống đóng 0/200                                                                      |
| `docker exec … psql` đọc 26 dòng, 300 lần                                                                 | thiếu dòng 0/300                                                                                    |
| Hai lượt cùng tên cơ sở nháp: lượt sau `drop … with (force)` rồi áp lại trong lúc lượt trước chạy lần hai | lần hai đỏ 3/3, đúng `duplicate key … schema_migrations_pkey`, kể cả khi đã có here-string của #216 |

Log thật (`r5-l8-1-20261206215705.log` của 19b) khớp hàng cuối: lần hai áp lại tệp THỨ 18, nghĩa là sổ lúc đọc chỉ có 17
dòng đầu — một lượt khác vừa xoá và đang áp lại đúng cơ sở ấy. Ống chỉ trượt khi sổ dài hơn 64KB (khoảng 1800
migration), nên nó không phải gốc của lần đỏ này.

## Gốc thật

`cach-ly.sh` đặt tên mọi cơ sở nháp từ nhãn `CACH_LY_NHAN`. Nhãn trống (lệnh E8 của 19b, `db/scripts/ci-db.sh`, chạy tay)
thì mọi lượt dùng chung `cach_ly_lanh` và `cach_ly_pha_*`. `fresh_db` thấy cơ sở đã có thì `drop database … with (force)`:
nó cắt mọi phiên của lượt đang chạy rồi dựng lại từ đầu. Hồ sơ `cach-ly-dang-xem-chi-ghi` (sổ d-20261112T151750Z-13) đã gặp
cùng lỗi và thêm nhãn, nhưng chỉ bài kiểm gắn nhãn; lượt không gắn nhãn vẫn đụng nhau.

## Cách sửa (giám sát duyệt ở yêu cầu C-1, 2026-12-07T05:07Z)

1. **Nhãn riêng mỗi lượt.** `CACH_LY_NHAN` trống thì `nhan="p$$"` — cùng khuôn nhãn bài kiểm đã dùng (`p<pid>`), nên tên
   dài nhất (`cach_ly_p<pid>_pha_<tệp phá dài nhất>`) vẫn dưới 63 ký tự. `CACH_LY_NHAN` đã đặt thì giữ nguyên hành vi cũ.
   Lối «bắt buộc nhãn» (nhãn trống thì thoát 2) bị loại vì ràng buộc: `db/scripts/ci-db.sh:154` gọi `cach-ly.sh` không
   nhãn (tệp ngoài vùng hàng), và dòng hướng dẫn `DB_LANE=n bash db/scripts/cach-ly.sh` nằm ở phần đầu tệp mà C-1 điều 1
   cấm sửa. Hệ quả cần nói: C-1 viết «khi CACH_LY_NHAN đã đặt (CI, ci-db.sh)» nhưng `ci-db.sh` chạy không nhãn, nên ở CI tên
   cơ sở nháp đổi từ `cach_ly_lanh` sang `cach_ly_p<pid>_lanh` (Postgres của CI là thùng mới mỗi lần, không ai đọc tên cũ).
2. **`fresh_db` không giết lượt khác.** Trước khi xoá một cơ sở nháp sót lại, đếm phiên đang nối vào nó; có phiên khác
   thì thoát 2 với lời nói rõ tên cơ sở và số phiên, không chờ. Lệnh xoá bỏ `with (force)`: nếu một phiên chen vào giữa
   lúc đếm và lúc xoá, Postgres tự từ chối sau tối đa 5 giây thay vì cắt phiên ấy.
3. **Tên quá 63 ký tự thì từ chối.** Postgres cắt im lặng tên dài hơn 63 byte, hai tên khác nhau có thể thành một.
   `fresh_db` từ chối tên như vậy trước khi tạo gì.
4. **Dọn khi kết thúc, kể cả lúc hỏng.** `trap cleanup EXIT` đã có (bash chạy nó cả khi bị SIGTERM/SIGINT, sau khi lệnh
   con đang chạy trả về). `cleanup` giữ `drop … with (force)` — khác `fresh_db` — vì nó chỉ xoá tên trong danh sách dọn của
   chính lượt, mà tên ấy mang nhãn riêng của lượt: phiên còn nối vào đó chỉ có thể là `psql` của chính lượt còn sống trong
   container sau khi lượt bị ngắt. Sửa thứ tự:
   ghi tên vào danh sách dọn ngay trước khi tạo (sau các phép từ chối), để lượt bị ngắt giữa lúc tạo và lúc ghi không
   để sót, và lượt bị từ chối không bao giờ xoá cơ sở của lượt khác.
5. **Bỏ khỏi PR #216** phần here-string ở `migrate.sh`, `khoi-phuc-thu.sh`, `cach-ly.sh` và bài
   `tests/migrate-so-da-ap.test.ts`: số đo nói ống không phải gốc; một PR một mối.

Ràng buộc của giám sát: trong `cach-ly.sh` chỉ sửa phần đặt nhãn, `fresh_db` và `cleanup`; KHÔNG đụng phần đầu tệp đếm số
ca, `CA_SQL`, `CA_LENH`, `pha_thu_tep` — PR #204, #207, #208 đang sửa các khối ấy. Bài kiểm mới nằm trong tệp riêng
`tests/db/cach-ly-hai-luot.db.test.ts` để không chạm tệp kiểm đang có.

## Tiêu chí thứ hai: migrate.sh không quyết «chưa áp» từ một lần đọc sổ thiếu (giám sát, ~05:30Z)

Lượt 6 của 19b: cơ sở `bang_quyen_lsmtp_vai_<pid>` (tên mang pid, không thể chung với lượt khác) đã áp tới `021`; lần gọi
`migrate.sh` thứ hai áp lại `001_nen_cong_ty.sql` và đỏ với `relation "companies" already exists` — lần đọc sổ không thấy
`001`. Lượt 5 cũng khớp «đọc thiếu» (sổ chỉ 17/26 dòng). `done_list=$(pg_cmd …)` đi qua `docker exec -i … psql`; luồng ra
bị cắt hay rỗng mà mã thoát 0 thì `set -e` không bắt, và mọi tệp bị coi là chưa áp. Gốc của lần đọc thiếu chưa dựng lại
được (300 lần thử không thiếu); vòng này chặn hậu quả.

Cách chọn: **đọc sổ kiểu đóng-khi-lỗi, đọc lại khi thiếu** — một câu
`select coalesce(string_agg(name, E'\n' order by name) || E'\n', '') || '#het ' || count(*) from public.schema_migrations`.
Lần đọc trọn khi dòng cuối là `#het <N>` và số tên đọc được bằng `N`. Lần đọc thiếu thì đọc lại, tối đa 3 lần
(`LAN_DOC_SO=3`); lần đọc trọn đầu tiên thắng. Cả 3 lần thiếu thì thoát 1 với «không đọc trọn sổ migration …» và không
áp tệp nào. Đọc lại không che lỗi: phép phát hiện là chính xác (dòng kết thúc và số đếm cùng một câu), nên lần thiếu
thoáng qua thành xanh còn lần thiếu kéo dài vẫn dừng. Phản biện (gap-probe P0 đầu) chỉ ra đóng-khi-lỗi một mình không bớt
lượt đỏ nào.

Hai lối bị loại vì ràng buộc:

- Ghi sổ trước tệp trong cùng giao dịch áp: lần đọc thiếu vẫn đưa tệp đã áp vào hàng áp, `insert` vấp khoá chính, giao
  dịch hoàn lại — đúng kết cục của bản hiện tại (`pg_sql -1` đã hoàn lại nguyên khối), lượt vẫn đỏ.
- Quyết trong cùng phiên psql bằng `\gset` + `\if`: psql chạy trong container (`docker exec -i … psql`), nên
  `\i <đường trên máy>` không đọc được tệp; chữ của từng tệp phải nằm ngay trong nhánh `\if` và mọi lần gọi `pg_sql -1`
  phải đổi.

Đo không cần tái hiện gốc: `PSQL` trỏ tới một lệnh bọc chuyển tiếp mọi câu tới Postgres dãy C, chỉ cắt câu trả lời của câu
đọc sổ theo bốn kiểu viết trước (nguyên vẹn; rỗng mọi lần; ba dòng đầu mọi lần; rỗng lần đầu rồi nguyên vẹn).
`migrate.sh` của gốc so áp lại tệp đầu tiên của sổ thật không có trong câu trả lời — `001` với kiểu rỗng, tệp thứ tư với
kiểu ba dòng đầu; bản sửa dừng và không áp gì ở hai kiểu thiếu mọi lần, và xanh ở kiểu thiếu một lần.

### Rà soát `db/scripts/**`: chỗ quyết từ luồng ra của psql

| Chỗ                                                 | Đọc gì               | Đọc thiếu thì sao                                 | Xử lý                                                    |
| --------------------------------------------------- | -------------------- | ------------------------------------------------- | -------------------------------------------------------- |
| `migrate.sh` `done_list`                            | tên migration đã áp  | coi tệp đã áp là chưa áp → áp lại                 | sửa (AC-7)                                               |
| `cach-ly.sh` `fresh_db`                             | cơ sở nháp có chưa   | coi như chưa có → `create database` lỗi → thoát 2 | viết lại cùng AC-4: số phiên đọc không ra số thì thoát 2 |
| `cach-ly.sh` `so_dong`                              | số dòng sổ           | `?` khác số tệp → `HỎNG ap-hai-lan`               | đã đóng-khi-lỗi                                          |
| `cach-ly.sh` đọc ca (`chay_bo_kiem`, vai đăng nhập) | dòng `ok`/`HỎNG`     | ca thiếu → «in ok 0 lần» → HỎNG                   | đã đóng-khi-lỗi                                          |
| `cach-ly-dich.sh` đọc ca                            | dòng `ok`/`HỎNG`     | ca thiếu → HỎNG                                   | không thuộc họ áp migration; báo giám sát                |
| `sao-luu.sh` `server_version_num`                   | số phiên bản máy chủ | không ra số → so lệch                             | không thuộc họ áp migration; báo giám sát                |
| `khoi-phuc-thu.sh` đầu tệp dump                     | dòng phiên bản       | không khớp mẫu → dừng                             | không thuộc họ áp migration; báo giám sát                |

## Đo

Gốc so của mọi chiều đỏ là `git merge-base HEAD origin/main` tính lúc chấm; chiều đỏ chép trọn `db/` của commit ấy vào
thư mục tạm (script và ca cùng một commit). Chiều đỏ chỉ sống trong `rang/chay.sh` của hồ sơ: bài vitest không được đọc
lịch sử git (`tests/ci-ban-sao-nong.test.ts`).

- Hai lượt không nhãn chạy cùng lúc trên dãy C, lượt sau bắt đầu khi cơ sở nháp của lượt trước đã có (đợi theo sự kiện,
  không ngủ cố định): trên gốc so lượt trước đỏ với dấu ghim (`terminating connection`, `does not exist`, `duplicate key`),
  và lượt đối chứng bản gốc chạy một mình thì xanh; sau sửa cả hai xanh trọn bộ.
- Ma trận tên: nhãn trống → `cach_ly_p<pid>_lanh`; nhãn đặt → `cach_ly_<nhãn>_lanh` như cũ; nhãn làm tên quá 63 → từ chối.
- Ngắt lượt bằng SIGTERM gửi tới pid của lượt lúc `pg_stat_activity` có phiên trên cơ sở của lượt → không còn cơ sở nào
  mang nhãn của lượt và không còn phiên nào trên đó; lặp 3 lần; chiều đỏ là bản sao bỏ dòng `trap`.
- `migrate.sh` qua lệnh bọc `PSQL` với bốn kiểu câu trả lời của câu đọc sổ (mục «Tiêu chí thứ hai»).
- Cơ sở nháp đang có phiên khác nối → lượt thoát 2 trong vòng 20 giây, phiên kia còn sống, cơ sở còn nguyên.

## Ngoài phạm vi (ghi ở hợp đồng)

- Tìm gốc của lần đọc sổ thiếu ở lượt 5 và 6 của 19b: vòng này chặn hậu quả (tiêu chí thứ hai), không dựng lại gốc.
- Phép đọc sổ bằng ống khi sổ dài hơn 64KB: thật nhưng cần khoảng 1800 migration; không sửa ở vòng này.

## Không phải đặc tả UX

Việc chạm công cụ kiểm cơ sở dữ liệu, không có màn nào.
