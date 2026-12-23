# Sửa sau chữ ký

Chủ kho đã ký Cổng Bằng chứng của hồ sơ này (19/12). Hồ sơ được ghim lại cho PR #344 trên gốc DT-5a `5a9fa755` (đỉnh #381 đã chấm ĐẠT, 20/12 07:20Z; lượt ghim đầu trên `87323d38` dừng giữa chừng vì #381 đổi đỉnh)
(#381, đã gồm main `8b421ff0`), trước khi DT-5a vào main, theo luật đợt «đổi mã hay bài của hồ sơ đã ký thì ghi ở đây
và ghim lại cùng lượt». Căn cứ: giám sát G, 20/12 (luật 44, sửa cách chạy); dòng sổ `decisions.jsonl` ngày 20/12 loại
`fix`, bước `sau-ky`.

## Ghim lại, 2026-12-20

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `evals.yaml` E8 `paths`: thêm `src/modules/metrics/**` ngay sau `src/modules/sharing/**` | Không: E8 chạy thêm khi mã đo đổi | G 20/12, luật 44 |
| `rang/chay.sh` `CACH_LY_CA` 69 → 70 và dòng chú thích trên nó | Không: số ca cách ly ghim đúng cây đã gộp | G 20/12, luật 44 |
| `rang/chay.sh` `e9_cach_ly`: dòng đếm ca đổi `source <(sed …)` thành `eval "$(sed …)"` | Không: E9 đếm đúng dưới bash 3.2 của máy phụ | G 20/12, đồng ý kèm điều kiện chạy cả hai bash |

## Số ca cách ly trên cây đã gộp

Đếm tay từng dòng của ba mảng trong `db/scripts/cach-ly.sh`, mỗi dòng đúng một ca: `CA_SQL` 52, `CA_LENH` 14,
`CA_DANG_NHAP` 4, tổng **70**. DT-5a (migration 062) chỉ đổi một chính sách trong `db/tests/cach-ly.sql`, không thêm ca.

Dòng đếm của `e9_cach_ly`, chạy nguyên văn trên cây đã gộp:

| Bash ngoài và trong | Dòng mới (`eval`) | Dòng cũ (`source <(…)`) |
| --- | --- | --- |
| `/bin/bash` 3.2.57 | 70 | 0 |
| `/opt/homebrew/bin/bash` 5.3.20 | 70 | 70 |

Phần chạy bộ cách ly của E9 trên DB do lượt ghim lại chạy ở máy phụ.

## Ghim lại cho hàng ZL-1 (PR #399), 2026-12-22

Bảng quyền API nay dựng thêm cửa Zalo của sàn, nên bài đọc `paths` của E8 đòi canh `src/modules/messaging/**`. Số ca cách
ly cũng đã tăng ở nhánh chính và ở hàng này. Hồ sơ ghim lại trên cây đã gộp main `6d751a4f`.

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `evals.yaml` E8 `paths`: thêm `src/modules/messaging/**` ngay sau `src/modules/metrics/**` | Không: E8 chạy thêm khi mã Zalo đổi | Studio đồng ý lúc 14:26 ngày 22/12 (07:26Z), G chuyển lời |
| `rang/chay.sh` `CACH_LY_CA` 70 → 80 và dòng chú thích trên nó | Không: số ca cách ly ghim đúng cây đã gộp | Studio đồng ý ngày 22/12, G chuyển lời; điều kiện: số lấy từ dòng cuối của lượt chạy thật, nêu tên từng ca thêm |

Dòng cuối của `bash db/scripts/cach-ly.sh` chạy thật trên cây đã gộp, ngay trước lượt ghim: `cach-ly: 80 ca đạt, vai
quy_hang_app, nối bằng quy_hang_login`. Mười ca thêm kể từ 70, đều thuộc mảng `CA_SQL` (52 → 62):

| Ca | Từ hàng |
| --- | --- |
| `du-an-cho-theo-san` | DT-5 (#377) |
| `ghi-cuoc-goi-Talked`, `ghi-cuoc-goi-OwnerPaused`, `ghi-cuoc-goi-DetailsCompleted`, `ghi-cuoc-goi-DepositFell`, `ghi-cuoc-goi-OwnerResumed`, `ghi-cuoc-goi-StillPaused`, `ghi-cuoc-goi-OwnerChangedMind`, `ghi-cuoc-goi-WantsToRelist` | DT-2 và DT-3 (#390) |
| `zalo-theo-san` | ZL-1 (#399) |

## Ghim lại cho hàng ZL-1 (PR #399) sau khi NT-D vào nhánh chính, 2026-12-23

Hồ sơ ghim lại trên cây đã gộp main `fc61af88`, mang #414 và NT-D (#410).

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `rang/chay.sh` `CACH_LY_CA` 80 → 81 và dòng chú thích trên nó | Không: số ca cách ly ghim đúng cây đã gộp | Theo điều kiện Studio đã đồng ý ngày 22/12: chỉ tăng, số lấy từ dòng cuối của lượt chạy thật, mọi ca xanh, nêu tên ca thêm |

Dòng cuối của `bash db/scripts/cach-ly.sh` chạy thật trên cây đã gộp, ngay trước lượt ghim: `cach-ly: 81 ca đạt, vai
quy_hang_app, nối bằng quy_hang_login`. Một ca thêm kể từ 80, thuộc mảng `CA_SQL` (62 → 63): `vung-lam-viec-theo-san`, từ
hàng NT-D (#410).

### Neo lại hai ca phá của E7, 2026-12-23

Làn ghim trên `091e7d4bc` đỏ ở đúng E7: phần đo thật đạt, hai ca phá không còn bám đúng chỗ. NT-D viết lại câu lệnh hoàn
tác trong `src/modules/imports/store.ts`: một mẫu chữ không còn gặp, một mẫu chỉ còn gặp ở câu lệnh khác.

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `rang/chay.sh` `NOT_EXISTS`, `BY_ID`, `BY_RAW_CODE`: chữ của câu lệnh hoàn tác mới | Không: chỉ là chỗ đặt ca phá | Giám sát G cho phép ngày 23/12 (G-1912-519), đúng ba dòng |

Điều phải đỏ không đổi: vẫn hai ca phá ấy, với lời «company B changed: » và «undo differs: »; ngưỡng và bài giữ nguyên.
