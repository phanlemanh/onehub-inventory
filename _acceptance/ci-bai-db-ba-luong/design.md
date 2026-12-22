# Thiết kế: bài Postgres của CI chạy ba luồng

Viết theo `main` `548172936`, ngày 23/12/2026. Không chạm màn nào.

## Kết quả cần có

Phần `cach-ly-bai-db` của CI xong trong một giờ thay vì tới 79 phút, vẫn chạy đủ mọi bài. Hạn 90 phút của CI giữ nguyên.

## Vì sao bây giờ

| Số đo trên CI, 19 lượt ngày 22/12 | |
| --- | --- |
| Cả phần, nhanh nhất và chậm nhất | 44 và 79 phút |
| `bai-db` chia `cach-ly`, cùng lượt, cùng máy | 15,0 tới 18,2 |
| Ba hàng sắp vào thêm khoảng | 6 phút |

Máy GitHub chậm thì phần này sẽ ở khoảng 85 phút. Vượt 90 là đỏ, và mọi PR chờ phần này đều phải chạy lại.

## Cách làm

```text
ci-db.sh chuan-bi cach-ly bai-db            (không đổi lệnh gọi, không đổi workflow)
  │
  ├─ chuan-bi, cach-ly      như hôm nay, trên Postgres của CI
  │
  └─ bai-db                 ở CI: dựng thêm Postgres 2 và 3, chuẩn bị vai đăng nhập trên cả hai
        │
        ├─ nhóm 1   luồng 1 → Postgres CI     ┐
        │           luồng 2 → Postgres 2      ├ xong tệp này tự lấy tệp kế
        │           luồng 3 → Postgres 3      ┘
        ├─ nhóm 2   sáu tệp đo giờ, từng tệp một, Postgres CI
        ├─ một bai-db.json
        └─ gỡ Postgres 2 và 3, kể cả khi đỏ hay bị dừng
```

1. **Chia tệp bằng vitest.** Hai nhóm là hai `projects` trong `vitest.db.config.ts`: nhóm song song ba luồng, nhóm đo giờ một luồng và chỉ bắt đầu
   khi nhóm kia xong. Vẫn một lần gọi vitest, nên vẫn một báo cáo. Đã thử bằng chín tệp giả với vitest 5.1.0.
2. **Giao Postgres cho luồng.** `tests/support/luong-db.ts` chạy trước mỗi tệp, đọc số luồng và đặt lại cả bốn biến mà bài dùng để nối:
   `DB_PORT`, `PSQL`, `PSQL_LOGIN`, `DB_LANE`. Chỉ đổi cổng là chưa đủ: `ci-db.sh` xuất sẵn `PSQL` trỏ Postgres của CI, và nhiều bài gọi script qua
   lệnh ấy. Khi đó hai luồng ghi chung một Postgres, và bài đỏ lúc có lúc không.
3. **Sáu tệp đo giờ chạy riêng:** `bang-hang-that`, `ten-du-an-can-cho`, `nhac-coc-tam-ngung-gia`, `nap-tep-ap-theo-lo`, `khoa-ban-giao`,
   `hoan-tac-lan-nhap-lon`. Chạy cạnh bài khác thì số giờ của chúng đo cả bài bên cạnh. Một bài canh quét `tests/db/`: tệp mới có so giờ mà chưa vào danh
   sách thì đỏ.
4. **Báo cáo riêng cho tệp treo và tệp chết** (`tests/support/bao-luong-db.ts`). Hai điều đã thấy khi thử:
   - luồng bị giết thì vitest thoát mã 1, nhưng `bai-db.json` vẫn ghi `success: true` và ghi tệp ấy `passed`;
   - hạn một ca của vitest không cắt được ca đang đứng trong lệnh con. Phải dừng cả cây tiến trình.
5. **Chỉ bật khi `GITHUB_ACTIONS=true`.** `make ci-db-chia-phan` trên máy của dãy cũng gọi `ci-db.sh`, và hồ sơ đã ký của nó hứa đúng một container.
6. **Dựng Postgres thừa hỏng thì bước đỏ.** Lặng lẽ về một luồng thì CI lại sát hạn mà không ai biết.

## Tệp

| Tệp | Đổi gì |
| --- | --- |
| `db/scripts/ci-db.sh` | dựng, chuẩn bị, gỡ hai Postgres; bật ba luồng ở CI |
| `vitest.db.config.ts` | có danh sách Postgres thì chia nhóm; không có thì y như hôm nay |
| `tests/support/luong-db.ts` (mới) | giao Postgres cho luồng; danh sách tệp đo giờ |
| `tests/support/bao-luong-db.ts` (mới) | nêu tên tệp treo hay chết, làm bước đỏ |
| `tests/luong-db.test.ts` (mới) | chạy vitest thật trên tệp giả |
| `tests/ci-db.test.ts` | chỉ thêm ca |

## Ước tính, chưa đo

| | Trước, đo thật | Sau, ước tính | Sau, nếu mỗi tệp chậm thêm một nửa |
| --- | --- | --- | --- |
| Cả phần, máy chậm nhất | 79 phút | 35 | 46 |
| `bai-db` chia `cach-ly` | 15,0 tới 18,2 | khoảng 7 | khoảng 9,5 |

Trọn `tests/db` của một bản nháp khác đã chạy trên ba Postgres ở máy chấm M6-01 ngày 22/12 trong 27 phút. Máy ấy có 12 nhân, máy GitHub có 4, nên số
ấy chỉ nói rằng các tệp chạy được cạnh nhau, không nói CI sẽ nhanh bao nhiêu. Số thật lấy từ ba lượt CI trên PR của hàng này.

## Lối đã bỏ

- **Tự viết hàng chờ bằng bash:** mỗi tệp một lần gọi vitest thì ra nhiều báo cáo, phải tự ghép lại cho `dem` và `make bai-do`.
- **Thêm một phần CI hay nới hạn 90 phút:** phải sửa workflow. Nới hạn cũng không làm PR nào chờ ít đi.
- **Bốn luồng:** máy GitHub có bốn nhân, và Postgres cũng cần nhân để chạy.

## Rủi ro

| Rủi ro | Xử lý |
| --- | --- |
| Một tệp ngầm dựa vào thứ tự hay vào dữ liệu tệp khác để lại | AC-6 so tập ca trên trọn `tests/db`, và ba lượt CI phải xanh; tệp như vậy chuyển sang nhóm chạy riêng |
| Bốn nhân không gánh nổi ba luồng, hạn giờ một ca bị chạm | ba lượt CI cho biết; không nới hạn giờ, lùi về hai luồng nếu cần và trình lại số |
| Ca tỉ lệ của `hoan-tac-lan-nhap-lon` đỏ sẵn trên CI | không do hàng này; PR 416 chữa. PR 416 phải vào `main` trước ba lượt đo |
