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

## Hàng ZL-1 (PR #399), 2026-12-22 — chưa ghim lại

Bảng quyền API nay dựng thêm cửa Zalo của sàn, nên bài đọc `paths` của E8 đòi canh `src/modules/messaging/**`. Hồ sơ phải
ghim lại một lần, sát lúc #399 gộp; số ca đếm lại trên cây đã gộp trước khi ghim.

| Chỗ | Người dùng thấy khác gì | Phép |
| --- | --- | --- |
| `evals.yaml` E8 `paths`: thêm `src/modules/messaging/**` ngay sau `src/modules/metrics/**` | Không: E8 chạy thêm khi mã Zalo đổi | Studio đồng ý lúc 14:26 ngày 22/12 (07:26Z), G chuyển lời |

Còn lại cho lượt ghim ấy, chưa sửa: `CACH_LY_CA` ở `rang/chay.sh` vẫn là 70, trong khi nhánh chính đã có 79 ca trước hàng
này và ZL-1 thêm một ca (`zalo-theo-san`). Đếm trên cây đã gộp rồi mới sửa, có lời đồng ý riêng.
