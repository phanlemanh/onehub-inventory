# DT-2 — bàn giao sang MacBook (20/12)

Người giao: dãy C, Studio. Người nhận: máy chấm MacBook, cho S4 của DT-2.
G chuyển vòng chấm sang MacBook vì máy chấm bên ấy trống từ 16:15Z tới sáng, còn Studio phải giữ cho E15 của 18d tới
khoảng 17:45Z.

Nhánh: `claude/dt2-ghi-cuoc-goi-moi-trang-thai`. Đỉnh đã thử: `704747281`. Sau `704747281` chỉ có commit thêm tệp này.
Tệp này không nằm trong `paths` của eval nào.

## Cây

- Đỉnh DT-2 trước khi gộp là `5b733ce4c`. Cây thử là DT-2 cộng 18d, gộp sẵn theo lối (c) G định:
  - `239ed95dc` gộp 18d `793c7e2e2` vào `5b733ce4c`;
  - `704747281` gộp 18d `0bd1d4992` vào `239ed95dc`. Bản sửa ấy của U chỉ chạm `_acceptance/nhan-can-va-doi-nguoi-giu/`.
- 18d đã chứa main `b09b79fc1`, #344, DT-7 `aeb35edf5` và #378. **18d chưa vào nhánh chính**, nên 18d gộp trước DT-2.
- Xung đột đã giải khi gộp:
  - `db/tests/cach-ly.sql`: khối «-- 50. Speed samples» của main giữ số 50; khối của DT-2 thành «-- 51. Calls in every
    status…». Mỗi khối nằm trong `begin…rollback` riêng.
  - `db/scripts/cach-ly.sh`: đầu tệp ghi 60 ca và dòng cuối «`cach-ly: 78 ca đạt…`». Số ca tính từ `CA_SQL`.
  - `call-mode-rules.ts` và `call-mode.tsx`: rerere giải.
  - `labels.yaml`, `behaviors.md` và tệp sinh gộp tự động. `make gen` và `make derived` không tạo diff.

## Gốc so để chấm

- Gốc so là `0bd1d4992`, đỉnh 18d đã gộp vào. `git diff 0bd1d4992 704747281`: 48 tệp, +3896/−287. Diff này gồm phần
  của DT-2 cộng chỗ giải xung đột.
- Q gộp main `0c9e523a` trước khi chấm. Khi ấy gốc so là phép gộp của main với 18d, chưa có DT-2.

## Migration

- Một migration mới: `db/migrations/056_cuoc_goi_moi_trang_thai.sql`.
- Main `0c9e523a` dừng ở `055_dat_duong_danh_muc.sql`, nên số 056 chưa ai dùng. Nếu 18d hay BH-6 vào trước mà lấy số 056, đổi số bằng một migration mới, không sửa tệp đã commit.

## Cổng 1 đã duyệt

| Dòng | Lựa chọn |
|---|---|
| `d-20261219T122909Z-14` | Hỏi-1: tên các kết quả mới theo khuyến nghị: Đã nói chuyện, Chủ tạm ngừng, Đã đủ thông tin, Cọc bể, bán lại, Chủ bán lại, Vẫn ngừng, Chủ muốn bán lại. Căn cho thuê có chữ riêng; chủ đổi ý dùng lại nhãn «Chủ đổi ý». |
| `d-20261219T122909Z-15` | Hỏi-2: «Chủ muốn bán lại» ở căn Đã bán hay Ngừng hẳn chỉ ghi lại; mở lần chào mới vẫn qua «Thêm căn». |
| `d-20261219T122909Z-16` | Hỏi-3: trên màn hẹp, bảng kết quả trong hồ sơ ghi mỗi kết quả thành một dòng cuộc gọi, kể cả «Không nghe máy». Hôm nay giữ như hàng 14. |
| `d-20261219T122909Z-17` | Hỏi-4: kết quả chỉ ghi lại thì chỉ mang ghi chú, không mang câu trả lời hay giá đáy. |

## Ngoài đã biết

- Mục `Out of scope` của `contract.md`:
  - hai lời nhắc ở Hôm nay, thuộc hàng DT-3;
  - tự mở lần chào mới;
  - gọi từ danh sách Hôm nay;
  - đổi vai được gọi.
- Known limit E1K: bước kiểm khuôn không soát chữ của `ho-so-can.md` và không đo được `call-mode.tsx`, vì tệp ấy nạp
  động.
- Chữ «Đã đủ thông tin» thay chữ của issue #326, vì nhãn chỉ được dài tối đa 17 ký tự.

## Hồ sơ phải ghim lại

- Các hồ sơ có bài cũ DT-2 đổi, theo `doi-bai-cu.tsv`:
  - `ghi-cuoc-goi` (hàng 14a), gồm `tests/ghi-cuoc-goi-mo-hinh.test.ts`, `tests/ghi-cuoc-goi-man.test.tsx` và
    `tests/db/ghi-cuoc-goi.db.test.ts`;
  - `can-cu-tra-gia`;
  - `ghi-cuoc-goi-hien-ngay`;
  - `hom-nay` (`tests/hom-nay-khe-day.test.tsx`).
- E11 (`bai-cu`) đã chạy xanh các bài ấy ở `704747281`.
- Danh sách đủ do kit tính khi chạy `s4-args`. C chưa chạy bước ấy.

## Trùng tệp với hàng khác

- Với 18d (đã nằm trong cây):
  - `db/scripts/cach-ly.sh`, `db/tests/cach-ly.sql`;
  - `design/behaviors.md`, `design/patterns/ho-so-can.md`;
  - `ontology/labels.yaml`, `src/generated/{labels,ontology}.ts`;
  - `src/modules/listings/index.ts`, `src/modules/listings/ui/listing-record-full.tsx`;
  - `src/modules/listings/ui/record-parts/call-mode{,-copy,-rules}.ts(x)`.
- Với BH-6 (`claude/bh6-bang-hang-loc-nguoi-giu`):
  - `db/tests/cach-ly.sql`;
  - `design/behaviors.md`, `design/patterns/ho-so-can.md`;
  - `ontology/labels.yaml`, `src/generated/{labels,ontology}.ts`.
- Với DT-8 (`claude/dt8-dat-va-duong-thap-tang`):
  - tất cả các tệp chung với 18d, trừ `design/patterns/ho-so-can.md`;
  - thêm `src/modules/listings/{events,listings-http,save-door}.ts`.
  - Contract đã nêu chỗ chồng ở `save-door.ts` và `listings-http.ts`.

## Cổng và hồ sơ

- Cổng Phạm vi duyệt ở `4fb588a04`, Cổng Kế hoạch (1.5) duyệt ở `641b573a8`.
- Contract vẫn `status: approved`. Chưa đổi sang `implemented` và chưa có `thu-truoc-s4.md`.
- DT-2 chưa qua vòng S4 nào.
- Theo tiền lệ #379, DT-2 mang thêm bản sửa bài chập chờn `mo-khoa` (`tests/e2e-db/khoa-ban-giao.spec.ts`), dòng
  `d-20261220T075500Z-26`.
- Giới hạn đã biết: bước kiểm khuôn không đo được `call-mode.tsx` vì tệp ấy nạp động (dòng `d-20261219T140014Z-25`).

## Đã thử xanh

Lần thử theo luật 42 chạy ở `704747281`, trên **Mini M6-01** (`ssh m6-01`), từ 13:12:31Z.

- Worktree: `~/dev/worktrees.noindex/dt2-gop-704`.
- Môi trường: làn DB `c`, cổng 5581, `NO_COLOR=1`, `DATABASE_URL=` để trống, `ANTHROPIC_API_KEY=` để trống.
- Kịch bản `~/thu-42-dt2-m601.sh`, tóm tắt `~/thu42-dt2-704/tong.txt`.
- Mỗi bước ghi log ở `~/thu42-dt2-704/<bước>.log`.

| Bước | Eval | Kết quả | Thời gian |
|---|---|---|---|
| `luat` | E2L | 56/56 | 2″ |
| `man` | E2 | 5/5 | 1″ |
| `db` | E3, E4, E5, E7, E8 | 53/53 | 8″ |
| `bai-cu` | E11 | 32/32 và 160/160 | 25″ |
| `cach-ly` | E10 | «78 ca đạt» | 220″ |
| `khuon` | E1K | thoát 0 | 0″ |
| `make-check` | bộ chung | 426 tệp, 8083 đạt, 3 bỏ qua | 320″ |
| `e2e-db` | E1, E6 | 27 đạt | 65″ |
| `build` | bộ chung | thoát 0 | 14″ |
| `cot-thu-E5` | eval mẫu `cot-thu-hai-chi-noi-chon/E5` | 20 đạt (vitest), 19 đạt (trình duyệt) | 132″ |
| `e2e` | bộ chung `make e2e` | 2469 đạt, 0 hỏng, 0 chập chờn | 35,1′ |
| `ci-thu-E14` | eval mẫu `upgrade-design-assembly-0-7-1/E14` | đang chạy khi đẩy (bắt đầu 13:20Z) | |
| `hai-chieu` | E9 | chưa chạy khi đẩy; chạy sau E14 | |

`make e2e` lần này mất 35,1′ vì chạy chung máy với lượt ghim NT-C2 của A. Kit chặn một bộ ở 30′, nên chạy ở S4 lúc máy
tải nặng có thể bị cắt vì hết giờ.

Các lần trước, chỉ để tham khảo:

- `make e2e` ở `5b733ce4c` trên Mini M6, 10:16–10:46Z: 2430 đạt, 0 hỏng.
- Lần thử ở `239ed95dc` trên Studio bị cắt lúc 11:57Z khi khe `phu` cấp cho 18d, **không tính**.

## Còn mở

- E14 và E9 chưa có kết quả khi đẩy. C gửi kết quả qua G và #243; theo lời Q, C không đẩy thêm lên nhánh này.
- E1U (ui-check) chưa chạy; chấm ở S4.
- Contract `status: implemented` và `thu-truoc-s4.md`: chưa làm.
- Chưa mở PR. Chưa xin s4.
- Thứ tự gộp: 18d vào nhánh chính trước, rồi gộp nhánh chính vào DT-2.

## Ai giữ gì

- S4 của DT-2: máy chấm MacBook.
- E15 và vòng 5 của 18d: dãy U, trên Studio.
- DT-3 (`hom-nay-nhac-coc-va-tam-ngung`): dãy C, trên Studio, chỉ việc nhẹ. Nhánh DT-3 đặt trên đỉnh DT-2.
- Trên M6-01, C còn giữ worktree `dt2-gop-704` và container `onehub-inventory-db-c`. C dọn hai thứ ấy khi lần thử xong.
