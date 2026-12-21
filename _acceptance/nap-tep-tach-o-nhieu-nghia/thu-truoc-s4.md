# Thử trước lượt chấm (luật 42) — nap-tep-tach-o-nhieu-nghia, vòng 1

Đỉnh thử: `65b23094f`. Sau đó chỉ có commit hồ sơ (`cfaad42df` hợp đồng `implemented`, `b62b165c7` thêm E13) — không tệp mã nào đổi.

## Từng eval chạy riêng — Mini M6-01 (`~/do-chap-chon/ntc3-l42-65b23094f-ko-e2e/`)

| Lệnh | Mã | Giây | Lúc | Tải (1/5/15′) |
|---|---|---|---|---|
| «1200 thế giới» lần 1 (`tests/nap-tep-ai-ngau-nhien.test.ts`) | 0 | 7 | 18:28Z | 3.83 4.45 7.49 |
| «1200 thế giới» lần 2 | 0 | 6 | 18:28Z | 3.87 4.43 7.44 |
| E1 | 0 | 0 | 18:28Z | 3.87 4.43 7.44 |
| E2 | 0 | 1 | 18:28Z | 3.87 4.43 7.44 |
| E3 (cùng lệnh E4) | 0 | 2 | 18:28Z | 3.87 4.43 7.44 |
| E5 | 0 | 5 | 18:28Z | 3.96 4.44 7.43 |
| E6 | 0 | 248 | 18:33Z | 16.10 9.38 8.64 |
| E7 | 0 | 37 | 18:33Z | 13.99 9.65 8.78 |
| E8 | 0 | 85 | 18:35Z | 14.56 11.05 9.40 |
| E9 (cùng lệnh E10) | 0 | 23 | 18:35Z | 13.83 11.16 9.49 |
| E11 | 0 | 14 | 18:35Z | 12.31 10.95 9.44 |

«1200 thế giới» ở đỉnh cũ `a968ff78d` (trước hai bản sửa tốc độ): 70 s, đỏ (trần 60 s) — trong `make check` ở M6-01.

## Bộ suite — Mini M6 (`~/do-chap-chon/ntc3-l42-con-65b23094f/`, `ntc3-l42-e2e-65b23094f/`)

| Lệnh | Mã | Giây | Lúc | Tải |
|---|---|---|---|---|
| make check | 0 | 677 | 18:41Z | 17.29 21.34 18.94 (chạy cùng e2e) |
| make e2e | 0 | 2087 | 19:03Z | 11.14 10.68 13.27 — 2457 passed |
| tests/db | 1 | 3616 | 19:41Z | 4.81 5.25 6.16 |
| build | 0 | 17 | 19:42Z | 4.29 5.11 6.09 |

tests/db đỏ đúng một ca: `tests/db/cach-ly.db.test.ts` › «control: an unchanged copy passes with 70 cases» — hết giờ 300 s (482 s) khi máy chạy cùng e2e. Bài đo bộ chạy cách ly; NT-C3 không chạm tệp nào của nó. Chạy lại riêng tệp ấy ở tải thường: xem dòng dưới.

E12 (ui-check) và E13 (khuôn, thêm sau lần thử; thoát 0 ở `b62b165c7` trên Studio) không thuộc lần thử máy.

Chạy lại riêng `tests/db/cach-ly.db.test.ts` ở `65b23094f`, Mini M6, xong 19:49Z, tải 2.87 3.98 5.15: mã 0, 18/18 đạt; ca «control: an unchanged copy passes with 70 cases» 171 s (trần 300 s). Ca đỏ trước đó là hết giờ do tải, không phải lỗi của vật.


# Thử trước lượt chấm (luật 42) — vòng 3

Đỉnh thử: `c0ac5288b`. Mọi phần chạy trên Studio ở cây làm việc của dãy A (DB lane a, cổng 5583), từng việc một;
đợt 2 mở khi eval của DT-3 trên Studio xong (C báo 01:11Z), build và e2e mở khi tải 1′ dưới 16 (G 01:25Z).
Thước đóng băng từ đỉnh này: `evals.yaml`, `rang/`, `chay.sh` không đổi tới lúc xin lượt.

## Đợt 1 — eval từng cái một, rồi make check (Studio)

| Lệnh | Mã | Giây | Lúc | Tải (1/5/15′) |
|---|---|---|---|---|
| «1200 thế giới» lần 1 | 0 | 7 | 01:09Z | 5.23 3.56 4.77 |
| «1200 thế giới» lần 2 | 0 | 7 | 01:09Z | 5.05 3.55 4.76 |
| E1 | 0 | 0 | 01:09Z | 5.05 3.55 4.76 |
| E2 | 0 | 1 | 01:09Z | 5.20 3.61 4.78 |
| E3 (cùng lệnh E4) | 0 | 2 | 01:09Z | 5.20 3.61 4.78 |
| E5 | 0 | 5 | 01:09Z | 5.43 3.68 4.79 |
| E6 | 0 | 191 | 01:12Z | 7.55 5.07 5.12 |
| E7 | 0 | 27 | 01:13Z | 7.98 5.41 5.24 |
| E8 | 0 | 83 | 01:14Z | 7.11 5.76 5.39 |
| E9 (cùng lệnh E10) | 0 | 22 | 01:15Z | 6.55 5.74 5.40 |
| E11 | 0 | 8 | 01:15Z | 6.34 5.71 5.39 |
| E13 (khuôn, `design-floor-khuon --kiem`) | 0 | 1 | 01:15Z | 6.34 5.71 5.39 |
| make check | 0 | 467 | 01:23Z | 24.02 23.35 14.59 |

## Đợt 2 — bộ suite (Studio)

| Lệnh | Mã | Giây | Lúc | Tải |
|---|---|---|---|---|
| tests/db | 0 | 3214 | 02:03Z | 8.74 10.35 10.09 |
| build | 0 | 23 | 02:04Z | 8.59 10.22 10.05 |
| e2e (`playwright test`, worker mặc định) — 2457 passed | 0 | 2127 | 02:39Z | 15.04 13.83 14.73 |

Cây sau cả hai đợt: không tệp theo dõi nào đổi.

## Lần thử trước ở `cff274cda` — đỏ, đã sửa

Studio: «1200 thế giới» ×2 và E1–E13 thoát 0. Mini M6-01 (`~/do-chap-chon/ntc3-l42-cff274cda-suite/`): tests/db 0
(4414 s), build 0, e2e 0 (2457 passed), **make check 2**: `tests/nhap-excel-noi-ghi.test.ts` (canh G-2811-65) đếm 2
lời gọi `markValue` thay vì 3, vì bản sửa vòng 2 (`b25c14878`) viết `(kept ? markWhole : markValue)(…)`. Lỗi của vật,
không phải bàn đo. Sửa ở `c0ac5288b`: hai lời gọi thường, cách đọc ô không đổi; bài canh và cặp phá của nó xanh.
